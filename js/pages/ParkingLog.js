const ParkingLog = {
    template:
    `
    <div>

        <div class="text-center mb-5">

            <h1 class="headline mb-3">
                <i data-lucide="history" aria-hidden="true"></i>
                Parking log
            </h1>

            <h4 class="text-muted">
                All registered parkings, newest first.
            </h4>

        </div>

        <div class="card shadow-sm mb-4">

            <div class="card-header bg-white">

                <h2 class="h5 mb-0">Log</h2>

            </div>

            <div class="card-body">

                <div v-if="sortedParkings.length > 0" class="table-responsive">

                    <table class="table table-striped table-hover" id="logTable">

                        <thead class="table-dark">

                            <tr>
                                <th>Id</th>
                                <th>License Plate</th>
                                <th>Entry Time</th>
                                <th>Exit Time</th>
                            </tr>

                        </thead>

                        <tbody>

                            <tr v-for="parking in sortedParkings" :key="parking.id">

                                <td>{{ parking.id }}</td>
                                <td>{{ parking.car?.licensePlate }}</td>
                                <td>
                                    <div class="fw-semibold">{{ formatParkingDate(parking.entryTime) }}</div>
                                    <small class="text-muted">{{ formatParkingTime(parking.entryTime) }}</small>
                                </td>
                                <td>
                                    <template v-if="parking.exitTime">
                                        <div class="fw-semibold">{{ formatParkingDate(parking.exitTime) }}</div>
                                        <small class="text-muted">{{ formatParkingTime(parking.exitTime) }}</small>
                                    </template>
                                    <span v-else>Still parked</span>
                                </td>
                            </tr>

                        </tbody>

                    </table>

                </div>

                <div v-else class="alert alert-info mb-0">

                    No parkings available.

                </div>

            </div>

        </div>

    </div>
    `,

    data() {
        return {
            parkings: []
        }
    },

    computed: {
        sortedParkings() {
            const getEntryTimestamp = parking => {
                const timestamp = Date.parse(parking.entryTime);
                return Number.isNaN(timestamp) ? Number.NEGATIVE_INFINITY : timestamp;
            };

            return [...this.parkings].sort((first, second) =>
                getEntryTimestamp(second) - getEntryTimestamp(first)
            );
        }
    },

    mounted() {
        lucide.createIcons();
        this.getAllParkings();

        this.onNotification = () => this.getAllParkings();
        connection.on("ReceiveNotification", this.onNotification);
    },

    unmounted() {
        connection.off("ReceiveNotification", this.onNotification);
    },

    methods: {
        ...parkingFormat,

        getAllParkings() {
            axios.get(`${this.baseUrl}/api/parking`, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('ParkingToken')}`
                }
            })
                .then(response => {
                    this.parkings = response.data;
                })
                .catch(error => {
                    console.error('Error fetching parkings:', error);
                });
        }
    }
}
