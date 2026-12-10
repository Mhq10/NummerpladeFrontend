const ParkingList = {
    template:
    `
    <div>

        <!-- Page heading -->
        <div class="text-center mb-5">

            <h1 class="headline mb-3">
                <i data-lucide="circle-parking" aria-hidden="true"></i>
                Welcome to parking administration
            </h1>

            <h4 class="text-muted" >
                Manage and explore the current parking information.
            </h4>

        </div>

        <!-- Get Parking Information -->
        <div class="card shadow-sm mb-4">

            <div class="card-header bg-white">

                <h2 class="h5 mb-0">Actual Parkings</h2>

            </div>

             <div class="card-body">

                <!-- Search fields -->
                <h3 class="h6 mb-3">Search Parkings</h3>

                <div class="row g-3 mb-4">

                    <div class="col-md-3">
                        <input
                            type="text"
                            class="form-control"
                            id="search-Id"
                            placeholder="Search by ID"
                            v-model="searchId">
                    </div>

                    <div class="col-md-3">
                        <input
                            type="text"
                            class="form-control"
                            id="search-LicensePlate"
                            placeholder="Search by License Plate"
                            v-model="searchLicensePlate">
                    </div>

                    <div class="col-md-3">
                        <input
                            type="text"
                            class="form-control"
                            id="search-Make"
                            placeholder="Search by Make"
                            v-model="searchMake">
                    </div>

                    <div class="col-md-3">
                        <input
                            type="text"
                            class="form-control"
                            id="search-Model"
                            placeholder="Search by Model"
                            v-model="searchModel">
                    </div>

                    <div class="col-md-3">
                        <input
                            type="text"
                            class="form-control"
                            id="search-Variant"
                            placeholder="Search by Variant"
                            v-model="searchVariant">
                    </div>

                    <div class="col-md-3">
                        <input
                            type="text"
                            class="form-control"
                            id="search-Color"
                            placeholder="Search by Color"
                            v-model="searchColor">
                    </div>

                    <div class="col-md-3">
                        <input
                            type="text"
                            class="form-control"
                            id="search-chassisType"
                            placeholder="Search by Chassis Type"
                            v-model="searchChassisType">
                    </div>

                    <div class="col-md-3">
                        <input
                            type="text"
                            class="form-control"
                            id="search-entry"
                            placeholder="Search by Entry Time"
                            v-model="searchEntryTime">
                    </div>

                    <div class="col-md-3">
                        <input
                            type="text"
                            class="form-control"
                            id="search-exit"
                            placeholder="Search by Exit Time"
                            v-model="searchExitTime">
                    </div>

                </div>


                <!-- Get parkings button -->
                <div class="d-flex justify-content-between align-items-center mb-3">

                    <p class="text-muted mb-0">
                        View all available parkings.
                    </p>

                    <div>
                        <input type="checkbox" id="activeParkings" v-model="activeParkingsCheck" />
                        <label>Only Active Parkings</label>
                    </div>
                    <div class="d-flex gap-2">

                        <button
                            type="button"
                            class="btn btn-outline-danger"
                            @click="searchExitTime = 'overdue'">
                            Overdue
                        </button>

                        <button
                            type="button"
                            class="btn btn-outline-secondary"
                            id="clearFiltersBtn"
                            @click="clearFilters">
                            <i data-lucide="x" aria-hidden="true"></i>
                            Clear Filters
                        </button>

                    </div>
                </div>


                <!-- Parkings table -->
                <div id="parkingList" v-if="sortedParkings.length > 0" class="table-responsive">

                    <table class="table table-striped table-hover" id="recordsTable">

                        <thead class="table-dark">

                            <tr>
                                <th>Id</th>
                                <th>License Plate</th>
                                <th>Make</th>
                                <th>Model</th>
                                <th>Color</th>
                                <th>Entry Picture</th>
                                <th>Entry Time</th>
                                <th>Exit Time</th>
                            </tr>

                        </thead>

                        <tbody>

                            <tr v-for="parking in sortedParkings" :key="parking.id">

                                <td>{{ parking.id }}</td>

                                <td id="click-licenseplate" class="clickable-cell" @click="filterByCell('searchLicensePlate',
                                parking.car?.licensePlate)">
                                {{ parking.car?.licensePlate}}
                                <button
                                    type="button"
                                    class="info-button"
                                    title="Show car information"
                                    aria-label="Show car information"
                                    @click.stop="openCarInfo(parking.car)">

                                    <i data-lucide="info" aria-hidden="true"></i>
                                </button>
                                </td>

                                <td id="click-make" class="clickable-cell" @click="filterByCell('searchMake',
                                    parking.car?.variant?.model?.make?.name)">
                                    {{ parking.car?.variant?.model?.make?.name }}</td>
                                <td id="click-model" class="clickable-cell" @click="filterByCell('searchModel',
                                    parking.car?.variant?.model?.name)">
                                    {{ parking.car?.variant?.model?.name}}</td>
                                <td id="click-color" class="clickable-cell" @click="filterByCell('searchColor',
                                    parking.car?.color?.name)">
                                    {{ parking.car?.color?.name}}</td>
                                <td>
                                    <template v-if="entryPicturesFor(parking).length">
                                        <button
                                            v-for="(picture, index) in entryPicturesFor(parking)"
                                            :key="parking.id + '-entry-picture-' + index"
                                            type="button"
                                            class="entry-picture-button"
                                            :aria-label="'Open ' + picture.alt"
                                            @click="openEntryPicture(picture)">
                                            <img
                                                :src="picture.src"
                                                :alt="picture.alt"
                                                class="entry-picture-thumbnail">
                                        </button>
                                    </template>
                                    <span v-else class="text-muted">-</span>
                                </td>
                                <td>
                                    <div class="fw-semibold">{{ formatParkingTime(parking.entryTime) }}</div>
                                    <small type="datetime-local" class="text-muted">{{ formatParkingDate(parking.entryTime) }}</small>
                                    
                                </td>
                                <td>
                                    <template v-if="parking.exitTime">
                                        <div class="fw-semibold">{{ formatParkingDate(parking.exitTime) }}</div>
                                        <small class="text-muted">{{ formatParkingTime(parking.exitTime) }}</small>
                                    </template>
                                    

                                    <template v-else-if="getParkingTimer(parking)">
                                            <div v-if="getParkingTimer(parking).state === 'overdue'"
                                            class="parking-badge status-overdue">
                                            


                                            <div>Expired at: {{ getParkingTimer(parking).expiresText }}</div>
                                            <small>OVERDUE {{ getParkingTimer(parking).expiresDate }}</small>


                                            </div>

                                            <div v-else-if="getParkingTimer(parking).state === 'warning'"
                                                class="parking-badge status-warning">
                                                Expires: {{ getParkingTimer(parking).expiresText }}
                                                <small>Left: {{ getParkingTimer(parking).remainingText }}</small>
                                            </div>

                                            <div v-else class="parking-badge status-normal">
                                                Expires: {{ getParkingTimer(parking).expiresText }}
                                            </div>
                                        </template>

                                        <span v-else>Still parked</span>
                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>


                <!-- Empty message -->
                <div v-else class="alert alert-info mb-0">

                    No parkings available.

                </div>

            </div>

        </div>


        <!-- Admin section -->
        <div class="card shadow-sm mb-4">

            <div class="card-header bg-white">

                <h2 class="h5 mb-0">Admin - Manage Parkings</h2>

            </div>

            <div class="card-body">

                <h3 class="h6 mb-3">Parking Information</h3>

                <!-- Input fields -->
                <div class="row g-3">

                    <div class="col-md-4">

                        <label class="form-label">License Plate</label>

                        <input
                            type="text"
                            class="form-control"
                            id="manuel-license-plate"
                            placeholder="License Plate"
                            v-model="manuelLicensePlate">

                    </div>
                </div>

                <hr class="my-4">

                <!-- Admin buttons -->
                <div class="d-flex flex-wrap gap-2">

                    <button
                        type="button"
                        class="btn btn-success"
                        id="addParkingBtn"
                        @click="addParking">
                        <i data-lucide="plus" aria-hidden="true"></i>
                        Add Parking
                    </button>

                    <button
                        type="button"
                        class="btn btn-warning"
                        id="updateParkingBtn"
                        @click="updateParking">
                        <i data-lucide="refresh-cw" aria-hidden="true"></i>
                        Update Parking
                    </button>

                </div>

            </div>

        </div>

        <div
            v-if="selectedEntryPicture"
            class="entry-picture-overlay"
            role="dialog"
            aria-modal="true"
            aria-label="Entry picture preview"
            @click.self="closeEntryPicture">
            <button
                type="button"
                class="entry-picture-close"
                aria-label="Close picture preview"
                @click="closeEntryPicture">
                <span aria-hidden="true">&times;</span>
            </button>
            <img
                :src="selectedEntryPicture.src"
                :alt="selectedEntryPicture.alt"
                class="entry-picture-expanded">
        </div>

        <!-- Car information modal -->
        <div
            v-if="selectedCar"
            class="car-info-overlay"
            @click.self="closeCarInfo">

            <div class="car-info-modal" role="dialog" aria-modal="true">

                <div class="d-flex justify-content-between align-items-center mb-3">
                    <h2 class="h5 mb-0">Car Information</h2>

                    <button
                        type="button"
                        class="btn-close"
                        aria-label="Close"
                        @click="closeCarInfo">
                    </button>
                </div>

                <hr>

                <p><strong>License Plate:</strong> {{ selectedCar.licensePlate }}</p>
                <p><strong>Make:</strong> {{ selectedCar.variant?.model?.make?.name }}</p>
                <p><strong>Model:</strong> {{ selectedCar.variant?.model?.name }}</p>
                <p><strong>Variant:</strong> {{ selectedCar.variant?.name }}</p>
                <p><strong>Color:</strong> {{ selectedCar.color?.name }}</p>
                <p><strong>Chassis Type:</strong> {{ selectedCar.chassisType?.name }}</p>

            </div>
        </div>

    </div>
    `,

    data() {
        return {
            parkings: [],

            searchId: '',
            searchLicensePlate: '',
            searchMake: '',
            searchModel: '',
            searchVariant: '',
            searchColor: '',
            searchChassisType: '',
            searchEntryTime: '',
            searchExitTime: '',

            manuelLicensePlate: '',

            activeParkingsCheck: false,
            now: Date.now(),
            timerInterval: null,

            selectedEntryPicture: null,
            selectedCar: null
        }
    },

    computed: {
        filteredParkings(){
            const matches = (value, search) =>
             !search || String(value ?? '').toLowerCase().includes(search.trim().toLowerCase());

            return this.parkings.filter(parking => {
            if (this.activeParkingsCheck && (parking.exitTime || parking.ExitTime)) {
                  return false;
                 }
                 const entryText = `${parking.entryTime ?? ''} ${this.formatParkingDate(parking.entryTime)}
                 ${this.formatParkingTime(parking.entryTime)}`;
                 const exitText = parking.exitTime
                   ? `${parking.exitTime} ${this.formatParkingDate(parking.exitTime)}
                   ${this.formatParkingTime(parking.exitTime)}`
                   : 'still parked';

                 return matches(parking.id, this.searchId) &&
                   matches(parking.car?.licensePlate, this.searchLicensePlate) &&
                   matches(parking.car?.variant?.model?.make?.name, this.searchMake) &&
                   matches(parking.car?.variant?.model?.name, this.searchModel) &&
                   matches(parking.car?.variant?.name, this.searchVariant) &&
                   matches(parking.car?.color?.name, this.searchColor) &&
                   matches(parking.car?.chassisType?.name, this.searchChassisType) &&
                   matches(entryText, this.searchEntryTime) &&
                   (this.searchExitTime.trim().toLowerCase() === 'overdue'
                   ? this.getParkingTimer(parking)?.state === 'overdue'
                   : matches(exitText, this.searchExitTime));
            });
        },

        sortedParkings() {
            const getEntryTimestamp = parking => {
                const entryTime = parking.entryTime || parking.EntryTime || parking.entry;
                const timestamp = Date.parse(entryTime);
                return Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp;
            };

            return [...this.filteredParkings].sort((first, second) =>
                getEntryTimestamp(second) - getEntryTimestamp(first)
            );
        }
    },

        updated() {
        this.initTooltips();
        this.$nextTick(() => {
            lucide.createIcons();
        });
    },

    mounted() {
        this.getAllParkings();
        this.initTooltips();

        this.timerInterval = setInterval(() => {
            this.now = Date.now();
        }, 1000);

        // The handler must be a named reference so unmounted() can remove it again
        this.onNotification = (message) => {
            console.log(message);
            this.getAllParkings();
        };
        connection.on("ReceiveNotification", this.onNotification);
    },

    unmounted() {
        clearInterval(this.timerInterval);
        connection.off("ReceiveNotification", this.onNotification);
    },

    methods: {
        ...parkingFormat,

        entryPicturesFor(parking) {
            const pictures = parking.entryPictures ?? parking.EntryPictures;
            const pictureList = Array.isArray(pictures)
                ? pictures
                : pictures
                    ? [pictures]
                    : [];

            if (pictureList.length) {
                return pictureList
                    .map((picture, index) => {
                        const src = this.entryPictureSource(picture, parking);
                        return src ? { src, alt: `Entry picture ${index + 1}` } : null;
                    })
                    .filter(Boolean);
            }

            const image = parking.entryImage ?? parking.EntryImage;
            const src = this.entryPictureSource(
                image,
                parking,
                parking.entryImageContentType ?? parking.EntryImageContentType
            );

            return src ? [{ src, alt: 'Entry picture' }] : [];
        },

        entryPictureSource(picture, parking, contentType) {
            if (typeof picture === 'string') {
                if (!picture) return '';
                if (/^(data:|https?:\/\/)/i.test(picture)) return picture;
                if (/^\/.*\.(jpe?g|png|gif|webp)(\?.*)?$/i.test(picture)
                    || /\.(jpe?g|png|gif|webp)(\?.*)?$/i.test(picture)) {
                    return new URL(picture, this.baseUrl).href;
                }

                const imageContentType = contentType
                    ?? parking.entryImageContentType
                    ?? parking.EntryImageContentType
                    ?? 'image/jpeg';
                return `data:${imageContentType};base64,${picture}`;
            }

            if (!picture || typeof picture !== 'object') return '';

            const source = picture.url ?? picture.Url
                ?? picture.imageUrl ?? picture.ImageUrl
                ?? picture.path ?? picture.Path;
            if (typeof source === 'string') {
                return this.entryPictureSource(source, parking, contentType);
            }

            const data = picture.data ?? picture.Data
                ?? picture.imageData ?? picture.ImageData
                ?? picture.base64 ?? picture.Base64;
            if (typeof data !== 'string') return '';

            const imageContentType = picture.contentType
                ?? picture.ContentType
                ?? contentType;
            return this.entryPictureSource(data, parking, imageContentType);
        },

        openEntryPicture(picture) {
            this.selectedEntryPicture = picture;
        },

        closeEntryPicture() {
            this.selectedEntryPicture = null;
        },

        clearFilters() {
            this.searchId = '';
            this.searchLicensePlate = '';
            this.searchMake = '';
            this.searchModel = '';
            this.searchVariant = '';
            this.searchColor = '';
            this.searchChassisType = '';
            this.searchEntryTime = '';
            this.searchExitTime = '';
            this.activeParkingsCheck = false;
        },

        filterByCell(field, value) {
            if (!value) return;
            this.clearFilters();
            this[field] = value;
        },

        parseEntryDate(value) {
                if (!value) return null;
                const timestamp = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? value: `${value}Z`;
                const date = new Date(timestamp);
                return Number.isNaN(date.getTime()) ? null : date;
        },

        formatDuration(totalSeconds) {
                const sec = Math.max(0, Math.floor(totalSeconds));
                const hours = String(Math.floor(sec / 3600)).padStart(2, '0');
                const minutes = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
                const seconds = String(sec % 60).padStart(2, '0');
                return `${hours}:${minutes}:${seconds}`;
        },

        getParkingTimer(parking) {
                if (parking.exitTime) return null;

                const entryDate = this.parseEntryDate(parking.entryTime);
                if (!entryDate) return null;

                const expiresAt = new Date(entryDate.getTime() + 2 * 60 * 60 * 1000);

                const expiresText = expiresAt.toLocaleTimeString('da-DK', {
                    hour: '2-digit',
                    minute: '2-digit'
                });
                const elapsedSeconds = Math.max(0, Math.floor((this.now - entryDate.getTime()) / 1000));
                const limitSeconds = 2 * 60 * 60;
                const warningSeconds = 90 * 60;

                if (elapsedSeconds >= limitSeconds) {
                    return {
                        state: 'overdue', 
                        expiresDate: this.formatParkingDate(expiresAt.toISOString()),
                        expiresText: expiresText,
                        overdueText: this.formatDuration(elapsedSeconds - limitSeconds)
                    };
                }


                if (elapsedSeconds >= warningSeconds) {
                    return {
                        state: 'warning',
                        parkedText: this.formatDuration(elapsedSeconds),
                        remainingText: this.formatDuration(limitSeconds - elapsedSeconds)
                    };
                }

                return {
                    state: 'normal',
                    expiresText: expiresText
                };
        },

        getAllParkings() {
            axios.get(`${this.baseUrl}/api/parking`,{
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('ParkingToken')}`
                },

                params: {
                    Id: this.searchId,
                    LicensePlate: this.searchLicensePlate,
                    Make: this.searchMake,
                    Model: this.searchModel,
                    Variant: this.searchVariant,
                    Color: this.searchColor,
                    ChassisType: this.searchChassisType,
                    EntryTime: this.searchEntryTime,
                    ExitTime: this.searchExitTime.trim().toLowerCase() === 'overdue'
                    ? ''
                    : this.searchExitTime


                }
            })
                .then(response => {
                    this.parkings = response.data;
                })
                .catch(error => {
                    console.error('Error fetching parkings:', error);
                });
        },

        // change
        addParking() {
            const url = `${this.baseUrl}/api/parking`;

            const licensePlate = this.manuelLicensePlate.toUpperCase();

            const formData = new FormData();

            axios.post(url, formData, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('ParkingToken')}`
                },
                params: {
                    licensePlate: licensePlate
                }
            })
            .then(response => {
                console.log('Parking added:', response.data);
            })
            .catch(error => {
                console.error('Request failed:', error);
            });
        },

        updateParking(){
            const url = `${this.baseUrl}/api/parking`;

            const licensePlateUpperCase = this.manuelLicensePlate.toUpperCase();

            console.log('POST URL:', url);
            console.log('Request body:', {
                licensePlate: licensePlateUpperCase
            });

            axios.put(url, null, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('ParkingToken')}`
                },

                params: {
                    licensePlate: this.manuelLicensePlate
                }
            })
            .then(response => {
                console.log('Parking updated:', response.data);
            })
            .catch(error => {
                console.error('Request failed:', error);
            });
        },

        initTooltips() {
            this.$nextTick(() => {
            this.$el.querySelectorAll('[data-bs-toggle="tooltip"]')
                .forEach(element => {
                    bootstrap.Tooltip.getOrCreateInstance(element, {
                        container: 'body'
                    });
                });
            });
        },

        openCarInfo(car) {
            this.selectedCar = car;
        },

        closeCarInfo() {
            this.selectedCar = null;
        },
    }
}