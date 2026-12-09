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
                            class="btn btn-outline-secondary"
                            id="clearFiltersBtn"
                            @click="clearFilters">
                            <i data-lucide="x" aria-hidden="true"></i>
                            Clear Filters
                        </button>
                    </div>
                </div>


                <!-- Parkings table -->
                <div v-if="sortedParkings.length > 0" class="table-responsive">

                    <table class="table table-striped table-hover" id="recordsTable">

                        <thead class="table-dark">

                            <tr>
                                <th>Id</th>
                                <th>License Plate</th>
                                <th>Make</th>
                                <th>Model</th>
                                <th>Color</th>
                                <th>Entry Time</th>
                                <th>Exit Time</th>
                            </tr>

                        </thead>

                        <tbody>

                            <tr v-for="parking in sortedParkings" :key="parking.id">

                                <td>{{ parking.id }}</td>
                                <td class="clickable-cell" @click="filterByCell('searchLicensePlate',
                                parking.car?.licensePlate)">
                                {{ parking.car?.licensePlate}}</td>
                                <td class="clickable-cell" @click="filterByCell('searchMake',
                                    parking.car?.variant?.model?.make?.name)">
                                    {{ parking.car?.variant?.model?.make?.name }}</td>
                                <td class="clickable-cell" @click="filterByCell('searchModel',
                                    parking.car?.variant?.model?.name)">
                                    {{ parking.car?.variant?.model?.name}}</td>
                                <td class="clickable-cell" @click="filterByCell('searchColor',
                                    parking.car?.color?.name)">
                                    {{ parking.car?.color?.name}}</td>
                                <td>
                                    <div class="fw-semibold">{{ formatParkingDate(parking.entryTime) }}</div>
                                    <small class="text-muted">{{ formatParkingTime(parking.entryTime) }}</small>
                                </td>
                                <td>
                                    <template v-if="parking.exitTime">
                                        <div class="fw-semibold">{{ formatParkingDate(parking.exitTime) }}</div>
                                        <small class="text-muted">{{ formatParkingTime(parking.exitTime) }}</small>
                                    </template>
                                    

                                    <template v-else-if="getParkingTimer(parking)">
                                            <div v-if="getParkingTimer(parking).state === 'overdue'"
                                            class="parking-badge status-overdue">
                                            <div>OVERDUE +{{ getParkingTimer(parking).overdueText }}</div>
                                            <small>Expired at: {{ getParkingTimer(parking).expiresText }}</small>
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
            timerInterval: null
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
                   matches(exitText, this.searchExitTime);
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

    mounted() {
        lucide.createIcons();
        this.getAllParkings();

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
                const utcString = /Z|[+-]\d{2}:\d{2}$/.test(value) ? value : `${value}Z`;
                const date = new Date(utcString);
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

                const rawEntry = new Date(parking.entryTime);
                const expiresAt = new Date(rawEntry.getTime() + 2 * 60 * 60 * 1000);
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
                    ExitTime: this.searchExitTime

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
        }
    }
}
