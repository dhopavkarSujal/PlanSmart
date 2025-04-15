document.addEventListener("DOMContentLoaded", function () {
    const calendarGrid = document.getElementById('calendarGrid');
    const monthYear = document.getElementById('monthYear');
    const goalModal = document.getElementById('goalModal');
    const goalInput = document.getElementById('goalInput');
    const saveGoalButton = document.getElementById('saveGoal');
    const closeModalButton = document.getElementById('closeModal');
    
    let currentDate = new Date();

    // Function to display the calendar grid
    function displayCalendar(month, year) {
        const firstDay = new Date(year, month, 1);
        const lastDay = new Date(year, month + 1, 0);
        const daysInMonth = lastDay.getDate();

        const startingDay = firstDay.getDay(); // Day of the week the month starts on

        // Clear the calendar grid
        calendarGrid.innerHTML = '';

        // Fill in the days of the month
        for (let i = 0; i < startingDay; i++) {
            calendarGrid.innerHTML += `<div></div>`; // Empty cells for days before the 1st
        }

        for (let i = 1; i <= daysInMonth; i++) {
            const day = document.createElement('div');
            day.textContent = i;

            // Add a goal if there's one for the day (use localStorage for now)
            const goal = localStorage.getItem(`goal-${month + 1}-${i}`);
            if (goal) {
                day.innerHTML += `<span class="goal">${goal}</span>`;
            }

            // Set up a click event to show the goal setting modal
            day.addEventListener('click', function () {
                goalModal.style.display = 'flex';
                goalInput.value = goal || '';
                goalInput.setAttribute('data-day', i);
                goalInput.setAttribute('data-month', month + 1);
                goalInput.setAttribute('data-year', year);
            });

            calendarGrid.appendChild(day);
        }

        // Update the month and year label
        monthYear.textContent = `${firstDay.toLocaleString('default', { month: 'long' })} ${year}`;
    }

    // Event listener for saving the goal
    saveGoalButton.addEventListener('click', function () {
        const goalText = goalInput.value.trim();
        const day = goalInput.getAttribute('data-day');
        const month = goalInput.getAttribute('data-month');
        const year = goalInput.getAttribute('data-year');

        if (goalText) {
            localStorage.setItem(`goal-${month}-${day}`, goalText); // Store goal
            goalModal.style.display = 'none'; // Close modal
            displayCalendar(month - 1, year); // Refresh calendar
        }
    });

    // Close modal
    closeModalButton.addEventListener('click', function () {
        goalModal.style.display = 'none';
    });

    // Navigation buttons
    document.getElementById('prevMonth').addEventListener('click', function () {
        currentDate.setMonth(currentDate.getMonth() - 1);
        displayCalendar(currentDate.getMonth(), currentDate.getFullYear());
    });

    document.getElementById('nextMonth').addEventListener('click', function () {
        currentDate.setMonth(currentDate.getMonth() + 1);
        displayCalendar(currentDate.getMonth(), currentDate.getFullYear());
    });

    // Initial calendar display
    displayCalendar(currentDate.getMonth(), currentDate.getFullYear());
});
