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
            notificationMessage: ''
        }
    },

    watch: {
        notificationMessage(message) {
            if (message) {
                this.$nextTick(() => this.$refs.notificationAcknowledge?.focus());
            }
        }
    },

    mounted() {
        connection.on("ReceiveNotification", (message) => {
            this.notificationMessage = message;
        });
        if (this.Role !== '') this.startConnection();
    },

    updated() {
        lucide.createIcons();
    },

    methods: {
        startConnection() {
            if (connection.state === signalR.HubConnectionState.Disconnected) {
                connection.start().catch(console.error);
            }
        },

        handleLogin(role) {
            localStorage.setItem('ParkingRole', role);
            this.Role = role;
            this.startConnection();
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
