document.addEventListener("DOMContentLoaded", async function () {
    const newCountdownForm = document.getElementById('new-countdown-form');
    const feedbackText = document.getElementById('feedbackText');
    const countdownList = document.getElementById('countdownList');
    //feedbackText.textContent = "-1";

    /*
    let timersArray = [
        {
            id: 1,
            label: "Final Exam",
            endDate: "2027-01-15T14:00:00.000Z"
        },
        {
            id: 2,
            label: "Project Deadline",
            endDate: "2027-02-01T17:00:00.000Z"
        },
    ];

    timersArray.push(loadCookie());
    */
    let timersArray = loadCookie();
    loadTimers();

    //Debug
    //console.log(document.cookie);

    //create timersArray
    function loadCookie() {
    const cookie = document.cookie
            .split('; ')
            .find(row => row.startsWith('countdowns='));

        if (!cookie) {
            return [];
        }

        try {
            return JSON.parse(
                decodeURIComponent(cookie.split('=').slice(1).join('='))
            );
        }
        catch {
            return [];
        }
    }

    /*
    timersArray.forEach(timer => {
        countdownList.append(createCountdownCard({
            label: timer.label,
            endDate: new Date(timer.endDate)
        }));
    });
    */

    function loadTimers() {
    timersArray.forEach(timer => {
            const card = createCountdownCard({
                label: timer.label,
                endDate: new Date(timer.endDate)
            });

            //console.log(new Date(timer.endDate));

            countdownList.append(card);
        });
    }

    //Listens to the New Countdown Form submit button, collects the form's data, verifies it is formatted correctly
    //and passes the data off to be rendered in HTML and saved to the browser
    newCountdownForm.addEventListener('submit', async event => {
        //feedbackText.textContent = "1";
        //Uncertain if calling this is necessary since the form has no action attached. Consider testing and removing?
        event.preventDefault();

        const formData = {
            //Trimming for the off chance the user left whitespace in the boxes
            label: document.getElementById('countdownLabel').value.trim(),
            date: document.getElementById('countdownDate').value.trim(),
            time: document.getElementById('countdownTime').value.trim(),
        };

        //dateTime = new Date(formData.date + "T" + formData.time + "Z");
        //Z is UTC timezone, ommitting to accept local time.
        try {
             dateTime = new Date(formData.date + "T" + formData.time);
        }
        catch {}

        if (isNaN(dateTime.getTime())) {
            feedbackText.textContent = "ERROR: Your date/time did not match the format.";
            return 1;
        }

        const newTimer = {
            id: crypto.randomUUID(),
            label: formData.label,
            endDate: dateTime.toISOString()
        };
        console.log(dateTime);
        console.log(dateTime.toISOString());

        timersArray.push(newTimer);

        countdownList.append(createCountdownCard({
            id: newTimer.id,
            label: newTimer.label,
            endDate: new Date(newTimer.endDate)
        }));

        saveCookie();

        feedbackText.textContent = "Success!";
    });

    function saveCookie() {
        document.cookie = `countdowns=${encodeURIComponent(JSON.stringify(timersArray))}; max-age=315576000; path=/; SameSite=Lax`;
    }

    //Creates the HTML architecture for displaying preexisting and newly-created countdowns
    //also embeds countdown data into the HTML elements for future use by countdown.js
    function createCountdownCard(countdownData) {
        const card = document.createElement('div');
        card.classList.add('countdownCard');
        card.dataset.cardId = countdownData.id;

        card.dataset.endDate = countdownData.endDate;
        card.dataset.label = countdownData.label;

        const label = document.createElement('h2');
        label.textContent = countdownData.label;

        const secsRemaining = document.createElement('p');
        secsRemaining.dataset.timerId = countdownData.id;
        secsRemaining.textContent = getSecsRemaining(countdownData.endDate);

        card.append(
            label,
            secsRemaining,
        );

        return card;
    }

    //Gets the number of seconds remaining between the current time and the original (countdown endDate) time
    function getSecsRemaining(originalDateTime) {
        //console.log("Current time:", new Date());

        //TODO: Convert to/from UTC, is currently out of sync
        return Math.floor((originalDateTime - new Date()) / 1000);
    }

    function updateTimers() {
        timersArray.forEach(timer => {
            const secsRemaining = document.querySelector(
                `[data-timer-id="${timer.id}"] p`
            );

            if (!secsRemaining) return;

            const remaining = getSecsRemaining(new Date(timer.endDate));

            secsRemaining.textContent = formatTime(remaining);
        });
    }

    function formatTime(seconds) {
        seconds = Math.max(0, Math.floor(seconds));

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;

        return `${String(hours).padStart(2, '0')}:` +
            `${String(minutes).padStart(2, '0')}:` +
            `${String(remainingSeconds).padStart(2, '0')}`;
    }

    //setInterval may be impacted by browser throttling, but our implementation of it accounts for this, as we calculate seconds remaining
    //using the endDate variable
    //However, it should not vary more than 300ms while the tab is in focus, unless the user has some terrible performances issues which are beyond our control
    //Regardless of said performance issues, because of our implementation, timer accuracy is not negatively impacted, only delayed,
    //thus fulfilling one acceptance criteria of the user story Maintain Consistent Countdown Updates 

    //This all allows the tab to be suspended for an undefined amount of time if the user or browser deems necessary without impacting functionality
    //thus fulfilling the other acceptance criteria of the user story Maintain Consistent Countdown Updates 
    setInterval(updateTimers, 1000);

    //feedbackText.textContent = "0";
});