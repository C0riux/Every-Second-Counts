//Functions used within functionality.js are copied here upon every commit that alters functionality.js
//and new functions that can be tested are added to the exports

//Not all functions can be tested due to their reliance on input to/from HTML elements
//Such functions are instead tested manually

function getSecsRemaining(originalDateTime) {
    return Math.floor((originalDateTime - new Date()) / 1000);
}

function formatTime(seconds, format = "standard") {
    seconds = Math.max(0, Math.floor(seconds));

    const days = Math.floor(seconds / 86400);
    const hours = Math.floor((seconds % 86400) / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const remainingSeconds = seconds % 60;

    switch (format) {
        case 'days':
            return days;
        case 'hours':
            return Math.floor(seconds / 3600);
        case 'minutes':
            return Math.floor(seconds / 60);
        case 'seconds':
            return seconds;
        case 'standard':
        default:
            return `${String(days).padStart(2, '0')}:` +
                `${String(hours).padStart(2, '0')}:` +
                `${String(minutes).padStart(2, '0')}:` +
                `${String(remainingSeconds).padStart(2, '0')}`;
    }
}

module.exports = {getSecsRemaining, formatTime};