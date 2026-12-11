import re
import threading
import time
from collections import Counter, deque

import requests
import cv2
from fast_alpr import ALPR
from picamera2 import Picamera2

ENTER_OR_EXIT = True         # BOOL som skifter mellem Indkørsel (True = POST) og Udkørsel (False = PUT)
URL = "https://nummerplade-gruppegul-c9b3dzhzcgbkefak.swedencentral-01.azurewebsites.net/api/parking"
ERRORURL = "https://nummerplade-gruppegul-c9b3dzhzcgbkefak.swedencentral-01.azurewebsites.net/api/parking/error"
SHOW_PREVIEW = False         # Koster CPU og griller Raspberry Pi; slå kun til ved fejlsøgning
CAPTURE_SIZE = (1280, 720)   
CAMERA_FPS = 10              
ROI = None                   

SEND_IMAGE_ON_EXIT = False   # Sæt til True hvis PUT (udkørsel) også skal have et billede med
JPEG_QUALITY = 80

IDLE_INTERVAL = 0.5          # Sek. mellem analyser når ingen bil er i billedet (~2 fps)
ACTIVE_INTERVAL = 0.2        # Sek. mellem analyser når en plade er set for nylig (~5 fps)
ACTIVE_HOLD = 2.0            # Så længe forbliver vi i aktiv tilstand efter sidste læsning

MIN_OCR_CONF = 0.85          # Hvor høj konfidens skal OCR være, før aflæsningen tæller med i afstemningen
MIN_DET_CONF = 0.5           # Hvor høj konfidens skal detektion af plade være, før OCR køres
VOTE_WINDOW = 10             # Hvor mange aflæsninger der skal tages med i afstemningen for at validere en plade
MIN_VOTES = 5                # Hvor mange aflæsninger af samme plade der skal til, før den valideres
MIN_MARGIN = 3               # Minimums forskel i antal aflæsninger mellem de to mest stemte plader
RESET_AFTER_SECONDS = 3.0    # Tid uden gyldig læsning før "bilen er væk"
MAX_ATTEMPTS = 50            # Antal analyserede frames fra første aflæsning, før der sendes fejl
PLATE_PATTERN = re.compile(r"^[A-Z]{2}\d{5}$")

alpr = ALPR(
    detector_model="yolo-v9-t-256-license-plate-end2end",  # Model, som genkender nummerplader i billeder
    detector_conf_thresh=MIN_DET_CONF,
    detector_providers=["CPUExecutionProvider"],
    ocr_model="cct-xs-v1-global-model",                    
    ocr_providers=["CPUExecutionProvider"],
)

cam = Picamera2()
cam.configure(
    cam.create_preview_configuration(
        main={"size": CAPTURE_SIZE, "format": "RGB888"},
        controls={"FrameRate": CAMERA_FPS},
        buffer_count=2,
    )
)
cam.start()
time.sleep(1)

session = requests.Session()
_recent_reads: deque[str | None] = deque(maxlen=VOTE_WINDOW)
_last_seen = 0.0
_last_reported: str | None = None
_counting = False            # True fra første aflæsning til pladen er valideret
_attempts = 0
_error_sent = False          # Så fejlen kun sendes én gang pr. bil
# Bedste billede pr. aflæst plade: plade -> (ocr_konfidens, frame)
_best_snaps: dict[str, tuple[float, object]] = {}


def _mean(value) -> float:
    if isinstance(value, (list, tuple)):
        return sum(value) / len(value) if value else 0.0
    return float(value or 0.0)


def _crop(frame):
    if ROI is None:
        return frame
    h, w = frame.shape[:2]
    x1, y1, x2, y2 = ROI
    return frame[int(y1 * h):int(y2 * h), int(x1 * w):int(x2 * w)]


def _read_single_frame(frame) -> tuple[str, float] | None:
    """Returnerer (plade, ocr_konfidens) for den bedste aflæsning, ellers None."""
    best_text, best_conf = None, 0.0
    for result in alpr.predict(_crop(frame)):
        if result.ocr is None or not result.ocr.text:
            continue
        if _mean(result.detection.confidence) < MIN_DET_CONF:
            continue
        ocr_conf = _mean(result.ocr.confidence)
        if ocr_conf < MIN_OCR_CONF:
            continue
        text = "".join(ch for ch in result.ocr.text.upper() if ch.isalnum())
        if PLATE_PATTERN.match(text) and ocr_conf > best_conf:
            best_text, best_conf = text, ocr_conf
    if best_text is None:
        return None
    return best_text, best_conf


def _stable_plate() -> str | None:
    counts = Counter(p for p in _recent_reads if p)
    if not counts:
        return None
    ranked = counts.most_common(2)
    top_plate, top_count = ranked[0]
    second_count = ranked[1][1] if len(ranked) > 1 else 0
    if top_count >= MIN_VOTES and top_count - second_count >= MIN_MARGIN:
        return top_plate
    return None


def _post_plate(plate: str, frame=None) -> None:
    name = "POST" if ENTER_OR_EXIT else "PUT"
    try:
        kwargs = {"params": {"licensePlate": plate}, "timeout": 10}
        if frame is not None and (ENTER_OR_EXIT or SEND_IMAGE_ON_EXIT):
            ok, buf = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, JPEG_QUALITY])
            if ok:
                kwargs["files"] = {"image": ("plate.jpg", buf.tobytes(), "image/jpeg")}
        method = session.post if ENTER_OR_EXIT else session.put
        r = method(URL, **kwargs)
        print(r.status_code, r.url, flush=True)
    except requests.RequestException as e:
        print(f"{name} fejlede: {e}", flush=True)


def _post_error(message: str) -> None:
    try:
        r = session.post(f"{ERRORURL}", params={"message": message}, timeout=5)
        print(r.status_code, r.url, flush=True)
    except requests.RequestException as e:
        print(f"Fejlmelding fejlede: {e}", flush=True)


def main():
    global _last_seen, _last_reported, _counting, _attempts, _error_sent
    try:
        while True:
            loop_start = time.monotonic()
            frame = cam.capture_array()

            result = _read_single_frame(frame)
            if result:
                single, conf = result
                _recent_reads.append(single)
                _last_seen = loop_start
                # Behold kun billedet med højest konfidens for denne plade
                if single not in _best_snaps or conf > _best_snaps[single][0]:
                    _best_snaps[single] = (conf, frame)
                if not _counting and not _last_reported and not _error_sent:
                    _counting, _attempts = True, 0      # første aflæsning: start optælling
                    print(f"Første registrering: {single}", flush=True)
            else:
                _recent_reads.append(None)

            if _counting:
                _attempts += 1                           # tæl hver analyseret frame
                print(f"Optælling: {_attempts}/{MAX_ATTEMPTS}", flush=True)

            plate = _stable_plate()
            if plate and plate != _last_reported:
                print(f"LicensePlate: {plate}", flush=True)
                _last_reported = plate
                _counting, _attempts = False, 0          # valideret: stop optælling
                snap = _best_snaps.get(plate)
                image = snap[1] if snap else frame
                threading.Thread(target=_post_plate, args=(plate, image), daemon=True).start()
            elif _counting and _attempts >= MAX_ATTEMPTS:
                print("Manual registration required", flush=True)
                _counting, _error_sent = False, True
                threading.Thread(
                    target=_post_error,
                    args=("Manual registration required",),
                    daemon=True,
                ).start()
            elif not _counting and (_last_reported or _best_snaps or _error_sent) and loop_start - _last_seen >= RESET_AFTER_SECONDS:
                 _last_reported = None
                 _attempts, _error_sent = 0, False
                 _recent_reads.clear()
                 _best_snaps.clear()
            active = _counting or loop_start - _last_seen < ACTIVE_HOLD
            interval = ACTIVE_INTERVAL if active else IDLE_INTERVAL
            wait = max(0.0, interval - (time.monotonic() - loop_start))

            if SHOW_PREVIEW:
                small = cv2.resize(frame, (640, 360))
                cv2.putText(small, plate or "-", (15, 40), cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 255, 0), 2)
                cv2.imshow("Nummerplade", small)
                if cv2.waitKey(max(1, int(wait * 1000))) & 0xFF == ord("q"):
                    break
            else:
                time.sleep(wait)
    finally:
        cam.stop()
        if SHOW_PREVIEW:
            cv2.destroyAllWindows()


if __name__ == "__main__":
    main()