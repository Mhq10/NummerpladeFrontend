const parseParkingDate = value => {
    if (!value) return null;

    const timestamp = /(?:Z|[+-]\d{2}:\d{2})$/i.test(value)
        ? value
        : `${value}Z`;

    const date = new Date(timestamp);
    return Number.isNaN(date.getTime()) ? null : date;
};

const parkingFormat = {
    formatParkingDate(dateString) {
        const date = parseParkingDate(dateString);
        if (!date) return '';

        return date.toLocaleDateString('da-DK', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        });
    },

    formatParkingTime(dateString) {
        const date = parseParkingDate(dateString);
        if (!date) return '';

        return date.toLocaleTimeString('da-DK', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }
};
