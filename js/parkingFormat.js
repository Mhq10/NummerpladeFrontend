const parkingFormat = {
    formatParkingDate(dateString) {

    if (!dateString) return '';

    const date = new Date(dateString);

    return date.toLocaleDateString('da-DK', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
    },

    formatParkingTime(dateString) {
        if (!dateString) return '';

        const date = new Date(dateString);

        return date.toLocaleTimeString('da-DK', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
}
