const connection = new signalR.HubConnectionBuilder()
  .withUrl("https://nummerplade-gruppegul-c9b3dzhzcgbkefak.swedencentral-01.azurewebsites.net/hubs/notificationHub", {
    accessTokenFactory: () => localStorage.getItem("ParkingToken") ?? "",
  })
  .withAutomaticReconnect()
  .build();

const app = Vue.createApp({
    data() {
        return {
            Role: localStorage.getItem('ParkingToken') ? (localStorage.getItem('ParkingRole') ?? '') : '',
            notificationMessage: '',
            notificationLicensePlate: ''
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
        connection.on("ReceiveNotification", (message) => {
            const normalizedMessage = typeof message === 'string'
                ? message.trimStart().toLowerCase()
                : '';

            if (
                normalizedMessage.startsWith('scan failed:') ||
                normalizedMessage.startsWith('error occurred:')
            ) {
                this.notificationMessage = message;
            }
        });
        if (this.Role !== '') this.startConnection();
    },

    updated() {
        this.$nextTick(() => {
            lucide.createIcons();
            });
        },

    methods: {
        handleLogin(role) {
            this.Role = role;
            localStorage.setItem('ParkingRole', role);
            this.startConnection();
            },
            
        startConnection() {
            if (connection.state === signalR.HubConnectionState.Disconnected) {
                connection.start().catch(console.error);
            }
        },

        confirmCloseNotification() {
            const confirmed = window.confirm(
                'Are you sure you want to close without registering licence plate?'
            );

            if (confirmed) {
                this.notificationLicensePlate = '';
                this.notificationMessage = '';
            }
        },

        addParkingFromNotification() {
            const url = `${this.baseUrl}/api/parking`;
            const licensePlate = this.notificationLicensePlate.toUpperCase();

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
                console.log('Parking added from notification:', response.data);
                this.notificationLicensePlate = '';
                this.notificationMessage = '';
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

        logout() {
            localStorage.removeItem('ParkingToken');
            localStorage.removeItem('ParkingRole');
            this.Role = '';
            connection.stop();
            this.$router.push('/');
        }
    }
})

app.config.globalProperties.baseUrl = 'https://nummerplade-gruppegul-c9b3dzhzcgbkefak.swedencentral-01.azurewebsites.net';
