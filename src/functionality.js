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
    //console.log(timersArray);
    loadTimers();

    //Debug
    //console.log(document.cookie);

    //---EVENTS---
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
        //console.log(dateTime);
        //console.log(dateTime.toISOString());

        console.log(newTimer.id);
        timersArray.push(newTimer);

        countdownList.append(createCountdownCard({
            id: newTimer.id,
            label: newTimer.label,
            endDate: new Date(newTimer.endDate)
        }));

        saveCookie();
        autoDisableMoveButtons();

        feedbackText.textContent = "Success!";
    });

    //---FUNCTIONS---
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
                id: timer.id,
                label: timer.label,
                endDate: new Date(timer.endDate)
            });

            //console.log(new Date(timer.endDate));

            countdownList.append(card);

            autoDisableMoveButtons();
        });
    }

    function saveCookie() {
        document.cookie = `countdowns=${encodeURIComponent(JSON.stringify(timersArray))}; max-age=315576000; path=/; SameSite=Lax`;
    }

    //Creates the HTML architecture for displaying preexisting and newly-created countdowns
    //also embeds countdown data into the HTML elements for future use by countdown.js
    function createCountdownCard(countdownData) {
        const card = document.createElement('div');
        card.classList.add('countdownCard');
        card.dataset.cardId = countdownData.id;

        //Rearrangement Buttons
        const buttonContainer = document.createElement('div');
        buttonContainer.classList.add('cardButtons');

        const moveUpButton = document.createElement('button');
        moveUpButton.textContent = '<';
        moveUpButton.classList.add('moveUp');

        const moveDownButton = document.createElement('button');
        moveDownButton.textContent = '>';
        moveDownButton.classList.add('moveDown');

        //Prevents a bug in some browsers where untyped buttons may cause a form submission
        moveUpButton.type = 'button';
        moveDownButton.type = 'button';

        card.dataset.endDate = countdownData.endDate;
        card.dataset.label = countdownData.label;

        const label = document.createElement('h2');
        label.textContent = countdownData.label;

        const secsRemaining = document.createElement('p');
        secsRemaining.dataset.timerId = countdownData.id;
        secsRemaining.textContent = getSecsRemaining(countdownData.endDate);
        
        card.append(
            buttonContainer,
            label,
            secsRemaining
        );
        buttonContainer.append(
            moveUpButton,
            moveDownButton
        );

        //---CREATECOUNTDOWNCARD EVENTS---
        moveUpButton.addEventListener('click', () => {
            moveTimer(countdownData.id, -1);
        });

        moveDownButton.addEventListener('click', () => {
            moveTimer(countdownData.id, 1);
        });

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
                `[data-timer-id="${timer.id}"]`
            );

            //console.log("Updating Timer " + timer.id);
            if (!secsRemaining) return;
            //console.log("Made it");

            const remaining = getSecsRemaining(new Date(timer.endDate));

            secsRemaining.textContent = formatTime(remaining);
        });
    }

    function formatTime(seconds) {
        //console.log(seconds);
        seconds = Math.max(0, Math.floor(seconds));

        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);
        const remainingSeconds = seconds % 60;

        //console.log(remainingSeconds)

        return `${String(hours).padStart(2, '0')}:` +
            `${String(minutes).padStart(2, '0')}:` +
            `${String(remainingSeconds).padStart(2, '0')}`;
    }

    function moveTimer(timerId, direction) {
        // Find the timer's current position
        const currentIndex = timersArray.findIndex(
            timer => timer.id === timerId
        );

        // Calculate its destination
        const newIndex = currentIndex + direction;

        // Prevent moving beyond the beginning or end of the array
        if (newIndex < 0 || newIndex >= timersArray.length) return;

        // Rearrange the array
        const [timer] = timersArray.splice(currentIndex, 1);
        timersArray.splice(newIndex, 0, timer);

        // Rearrange the HTML to match the array
        timersArray.forEach(timer => {
            const card = Array.from(countdownList.children).find(
                card => card.dataset.cardId === timer.id
            );

            if (card) {
                countdownList.append(card);
            }
        });

        autoDisableMoveButtons();

        // Save the updated order
        saveCookie();
    }

    //Disables buttons if they have hit the beginning/end of the list for visual feedback
    function autoDisableMoveButtons() {
        timersArray.forEach((timer, index) => {
            const card = Array.from(countdownList.children).find(
                card => card.dataset.cardId === String(timer.id)
            );

            if (!card) return;

            card.querySelector('.moveUp').disabled = index === 0;
            card.querySelector('.moveDown').disabled =
                index === timersArray.length - 1;
        });
    }

    //setInterval may be impacted by browser throttling, but our implementation of it accounts for this, as we calculate seconds remaining
    //using the endDate variable
    //However, it should not vary more than 300ms while the tab is in focus, unless the user has some terrible performances issues which are beyond our control
    //Regardless of said performance issues, because of our implementation, timer accuracy is not negatively impacted, only delayed,
    //thus fulfilling one acceptance criteria of the user story Maintain Consistent Countdown Updates 

    //This all allows the tab to be suspended for an undefined amount of time if the user or browser deems necessary without impacting functionality
    //thus fulfilling the other acceptance criteria of the user story Maintain Consistent Countdown Updates 
    updateTimers();
    setInterval(updateTimers, 1000);

    //feedbackText.textContent = "0";
});