const connection = new signalR.HubConnectionBuilder()
  .withUrl("https://nummerplade-gruppegul-c9b3dzhzcgbkefak.swedencentral-01.azurewebsites.net/hubs/notificationHub", {
    accessTokenFactory: () => localStorage.getItem("ParkingToken") ?? "",
  })
  .withAutomaticReconnect()
  .build();
  
const app = Vue.createApp({
    data() {
        return {
            Role: '',
            notificationMessage: '',
            notificationLicensePlate: '',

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

            AddedNumberPlate: null,            
            manuelLicensePlate: '',

            activeParkingsCheck: false,

            baseUrl: 'https://nummerplade-gruppegul-c9b3dzhzcgbkefak.swedencentral-01.azurewebsites.net'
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

    watch: {
        notificationMessage(message) {
            if (message) {
                this.$nextTick(() => this.$refs.notificationLicensePlate?.focus());
            }
        }
    },

    mounted() {
        this.getAllParkings();

        connection.on("ReceiveNotification", (message) => {
            console.log(message);
            this.notificationMessage = message;
            this.getAllParkings();
        });
        connection.start().catch(console.error);
    },

    methods: {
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


        formatParkingDate(value) {

            if (!value) return '-';

            const date = new Date(value);
            if (Number.isNaN(date.getTime())) return '-';

            return new Intl.DateTimeFormat('da-DK', {
                dateStyle: 'medium'
            }).format(date);
        },

        formatParkingTime(value) {
            if (!value) return '-';

            const date = new Date(value);
            if (Number.isNaN(date.getTime())) return '-';

            return new Intl.DateTimeFormat('da-DK', {
                hour: '2-digit',
                minute: '2-digit',
                second: '2-digit',
                hourCycle: 'h23'
            }).format(date);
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


        addParking() {
            const url = `${this.baseUrl}/api/parking`;

            const licensePlateUpperCase = this.manuelLicensePlate.toUpperCase();

            console.log('POST URL:', url);
            console.log('Request body:', {
                licensePlate: licensePlateUpperCase
            });

            axios.post(url, null, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('ParkingToken')}`
                },

                params: {
                    licensePlate: this.manuelLicensePlate
                }
            })
            .then(response => {
                console.log('Parking added:', response.data);
            })
            .catch(error => {
                console.error('Request failed:', error);
            });
        },

        addParkingFromNotification() {
            const url = `${this.baseUrl}/api/parking`;
            const licensePlateUpperCase = this.notificationLicensePlate.toUpperCase();

            axios.post(url, null, {
                headers: {
                    'Authorization': `Bearer ${localStorage.getItem('ParkingToken')}`
                },
                params: {
                    licensePlate: licensePlateUpperCase
                }
            })
            .then(response => {
                console.log('Parking added from notification:', response.data);
                this.notificationLicensePlate = '';
                this.notificationMessage = '';
                this.getAllParkings();
            })
            .catch(error => {
                console.error('Request failed while adding parking from notification:', error);
                const message = error.response?.data;
                this.notificationMessage = typeof message === 'string'
                    ? message
                    : 'Unable to add parking. Please try again.';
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

           // updateR() {
        //         const newRecord = {
        //             id: this.AddedId,
        //             title: this.AddedTitle,
        //             artist: this.AddedArtist,
        //             genre: this.AddedGenre,
        //             year: this.AddedYear,
        //             duration: this.AddedDuration
        //         };

        //         axios.put(`${this.baseUrl}/api/records`, newRecord, {
        //             headers: {
        //                 'Authorization': `Bearer ${localStorage.getItem('MusicToken')}`
        //             }   
        //         })
        //         .then(response => {
        //             console.log('Record updated:', response.data);
        //             this.getAllRecords(); // Refresh the records list after adding
        //         })
        //         .catch(error => {
        //             console.error('Error adding record:', error);
        //         });
        // },

        // deleteParking() {
        //     axios.delete(`${this.baseUrl}/api/parkings/${this.AddedId}`, {
        //         headers: {
        //             'Authorization': `Bearer ${localStorage.getItem('ParkingToken')}`
        //         }
        //     }).then(response => {
        //         console.log('Parking deleted:', response.data);
        //         this.getAllParkings(); // Refresh the parkings list after deletion
        //     })
        //     .catch(error => {
        //         console.error('Error deleting parking:', error);
        //     });
        // },

        // handleLogin(role) {
        //     this.Role = role;
        // },

        // logout() {
        //     localStorage.removeItem('ParkingToken');
        //     this.Role = '';
        // }
    }
})