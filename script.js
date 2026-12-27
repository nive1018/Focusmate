
/* =================================
   FOCUSMATE - JAVASCRIPT
   Student Productivity Dashboard
================================= */


/* =================================
   1. GET HTML ELEMENTS
================================= */

// Task elements

const taskInput = document.getElementById("taskInput");
const addTaskBtn = document.getElementById("addTaskBtn");
const taskList = document.getElementById("taskList");
const taskDate = document.getElementById("taskDate");
const taskPriority = document.getElementById("taskPriority");
const taskMessage = document.getElementById("taskMessage");

// Dashboard elements

const dailyProgress = document.getElementById("dailyProgress");
const progressBar = document.getElementById("progressBar");
const completedCount = document.getElementById("completedCount");
const pendingCount = document.getElementById("pendingCount");

// Search elements

const taskSearch = document.getElementById("taskSearch");
const taskFilter = document.getElementById("taskFilter");

// Habit elements

const habitInput = document.getElementById("habitInput");
const addHabitBtn = document.getElementById("addHabitBtn");
const habitList = document.getElementById("habitList");
const habitProgress = document.getElementById("habitProgress");
const habitProgressBar = document.getElementById("habitProgressBar");
const habitCount = document.getElementById("habitCount");

// Timer elements

const timerDisplay = document.getElementById("timerDisplay");
const startTimer = document.getElementById("startTimer");
const pauseTimer = document.getElementById("pauseTimer");
const resetTimer = document.getElementById("resetTimer");

const focusMode = document.getElementById("focusMode");
const shortBreak = document.getElementById("shortBreak");
const longBreak = document.getElementById("longBreak");

// Analytics elements

const weeklyTotal = document.getElementById("weeklyTotal");
const chartBars = document.querySelectorAll(".chart-bar");


/* =================================
   2. LOCAL STORAGE
================================= */

// Load saved tasks

let tasks = JSON.parse(
    localStorage.getItem("focusmateTasks")
) || [];

// Load saved habits

let habits = JSON.parse(
    localStorage.getItem("focusmateHabits")
) || [];


// Save tasks

function saveTasks() {

    localStorage.setItem(
        "focusmateTasks",
        JSON.stringify(tasks)
    );

}


// Save habits

function saveHabits() {

    localStorage.setItem(
        "focusmateHabits",
        JSON.stringify(habits)
    );

}


/* =================================
   3. DISPLAY CURRENT DATE
================================= */

const currentDate = document.getElementById("currentDate");

const today = new Date();

currentDate.textContent = today.toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
});


// Get today's date in YYYY-MM-DD format

function getTodayDate() {

    const date = new Date();

    const year = date.getFullYear();

    const month = String(date.getMonth() + 1).padStart(2, "0");

    const day = String(date.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;

}


/* =================================
   4. TASK MANAGER
================================= */

// Display tasks

function displayTasks(tasksToDisplay = tasks) {

    taskList.innerHTML = "";

    tasksToDisplay.forEach(function(task) {

        const li = document.createElement("li");

        const details = document.createElement("div");

        const name = document.createElement("span");

        name.textContent = task.name;

        if (task.completed) {
            name.classList.add("completed-task");
        }

        details.appendChild(name);

        const info = document.createElement("small");

        info.textContent =
            " | " + (task.date || "No deadline") +
            " | " + task.priority;

        details.appendChild(info);

        li.appendChild(details);


        // Complete button

        const completeBtn = document.createElement("button");

        completeBtn.textContent =
            task.completed ? "Undo" : "Complete";

        completeBtn.className = "btn btn-success btn-sm";

        completeBtn.addEventListener("click", function() {

            task.completed = !task.completed;

            // Record completion date

            task.completedDate = task.completed
                ? getTodayDate()
                : null;

            saveTasks();

            filterTasks();

            updateDashboard();

            updateWeeklyChart();

        });

        li.appendChild(completeBtn);


        // Delete button

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.className = "btn btn-danger btn-sm";

        deleteBtn.addEventListener("click", function() {

            tasks = tasks.filter(function(item) {
                return item.id !== task.id;
            });

            saveTasks();

            filterTasks();

            updateDashboard();

            updateWeeklyChart();

        });

        li.appendChild(deleteBtn);

        taskList.appendChild(li);

    });

    updateDashboard();

}


// Add a new task

function addTask() {

    const taskName = taskInput.value.trim();

    if (taskName === "") {

        taskMessage.innerHTML =
            '<div class="alert alert-warning">Please enter a task!</div>';

        return;

    }

    const newTask = {

        id: Date.now(),

        name: taskName,

        date: taskDate.value,

        priority: taskPriority.value,

        completed: false,

        completedDate: null

    };

    tasks.push(newTask);

    saveTasks();

    taskInput.value = "";

    taskDate.value = "";

    taskPriority.value = "Medium";

    taskMessage.innerHTML =
        '<div class="alert alert-success">Task added successfully!</div>';

    filterTasks();

}


// Add task button

addTaskBtn.addEventListener("click", addTask);


// Enter key to add tasks

taskInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        addTask();
    }

});


/* =================================
   5. DASHBOARD STATISTICS
================================= */

function updateDashboard() {

    const completed = tasks.filter(function(task) {
        return task.completed;
    }).length;

    const pending = tasks.length - completed;

    const progress = tasks.length === 0
        ? 0
        : Math.round((completed / tasks.length) * 100);

    completedCount.textContent = completed;

    pendingCount.textContent = pending;

    dailyProgress.textContent = progress + "%";

    progressBar.style.width = progress + "%";

    progressBar.setAttribute("aria-valuenow", progress);

}


/* =================================
   6. SEARCH AND FILTER TASKS
================================= */

function filterTasks() {

    const searchText = taskSearch.value.toLowerCase().trim();

    const filterValue = taskFilter.value;

    const filteredTasks = tasks.filter(function(task) {

        const matchesSearch = task.name
            .toLowerCase()
            .includes(searchText);

        const matchesFilter =
            filterValue === "All" ||
            (filterValue === "Completed" && task.completed) ||
            (filterValue === "Pending" && !task.completed);

        return matchesSearch && matchesFilter;

    });

    displayTasks(filteredTasks);

}


// Search event

taskSearch.addEventListener("input", filterTasks);


// Filter event

taskFilter.addEventListener("change", filterTasks);


/* =================================
   7. FOCUS TIMER
================================= */

let timerSeconds = 25 * 60;

let timerInterval = null;


// Display timer

function updateTimerDisplay() {

    const minutes = Math.floor(timerSeconds / 60);

    const seconds = timerSeconds % 60;

    timerDisplay.textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");

}


// Select timer mode

function setTimer(minutes) {

    clearInterval(timerInterval);

    timerInterval = null;

    timerSeconds = minutes * 60;

    updateTimerDisplay();

}


// Focus mode

focusMode.addEventListener("click", function() {

    setTimer(25);

});


// Short break

shortBreak.addEventListener("click", function() {

    setTimer(5);

});


// Long break

longBreak.addEventListener("click", function() {

    setTimer(15);

});


// Start timer

startTimer.addEventListener("click", function() {

    if (timerInterval !== null || timerSeconds <= 0) {
        return;
    }

    timerInterval = setInterval(function() {

        timerSeconds--;

        updateTimerDisplay();

        if (timerSeconds <= 0) {

            clearInterval(timerInterval);

            timerInterval = null;

            alert("Time is up! Great work!");

        }

    }, 1000);

});


// Pause timer

pauseTimer.addEventListener("click", function() {

    clearInterval(timerInterval);

    timerInterval = null;

});


// Reset timer

resetTimer.addEventListener("click", function() {

    setTimer(25);

});


/* =================================
   8. HABIT TRACKER
================================= */

// Display habits

function displayHabits() {

    habitList.innerHTML = "";

    habits.forEach(function(habit) {

        const li = document.createElement("li");

        const name = document.createElement("span");

        name.textContent = habit.name;

        if (habit.completedDate === getTodayDate()) {
            name.classList.add("completed-task");
        }

        li.appendChild(name);


        // Complete habit button

        const completeBtn = document.createElement("button");

        const isCompleted = habit.completedDate === getTodayDate();

        completeBtn.textContent =
            isCompleted ? "Undo" : "Mark Done";

        completeBtn.className = "btn btn-success btn-sm";

        completeBtn.addEventListener("click", function() {

            if (habit.completedDate === getTodayDate()) {

                habit.completedDate = null;

            } else {

                habit.completedDate = getTodayDate();

            }

            saveHabits();

            displayHabits();

        });

        li.appendChild(completeBtn);


        // Delete habit button

        const deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";

        deleteBtn.className = "btn btn-danger btn-sm";

        deleteBtn.addEventListener("click", function() {

            habits = habits.filter(function(item) {
                return item.id !== habit.id;
            });

            saveHabits();

            displayHabits();

        });

        li.appendChild(deleteBtn);

        habitList.appendChild(li);

    });

    updateHabitProgress();

}


// Add a new habit

function addHabit() {

    const habitName = habitInput.value.trim();

    if (habitName === "") {

        alert("Please enter a habit!");

        return;

    }

    const newHabit = {

        id: Date.now(),

        name: habitName,

        completedDate: null

    };

    habits.push(newHabit);

    saveHabits();

    displayHabits();

    habitInput.value = "";

}


// Add habit button

addHabitBtn.addEventListener("click", addHabit);


// Enter key to add habits

habitInput.addEventListener("keydown", function(event) {

    if (event.key === "Enter") {
        addHabit();
    }

});


/* =================================
   9. HABIT PROGRESS
================================= */

function updateHabitProgress() {

    const completedHabits = habits.filter(function(habit) {

        return habit.completedDate === getTodayDate();

    }).length;

    const totalHabits = habits.length;

    const progress = totalHabits === 0
        ? 0
        : Math.round((completedHabits / totalHabits) * 100);

    habitProgress.textContent = progress + "%";

    habitProgressBar.style.width = progress + "%";

    habitCount.textContent =
        completedHabits + " of " + totalHabits + " habits completed";

}


/* =================================
   10. WEEKLY PRODUCTIVITY CHART
================================= */

function updateWeeklyChart() {

    const todayDate = new Date();

    const currentDay = todayDate.getDay();

    // Find the Sunday of this week

    const weekStart = new Date(todayDate);

    weekStart.setDate(todayDate.getDate() - currentDay);

    weekStart.setHours(0, 0, 0, 0);

    const dailyCounts = [0, 0, 0, 0, 0, 0, 0];


    // Count completed tasks for each day

    tasks.forEach(function(task) {

        if (!task.completedDate) {
            return;
        }

        const completedDate = new Date(
            task.completedDate + "T00:00:00"
        );

        if (
            completedDate >= weekStart &&
            completedDate <= todayDate
        ) {

            const day = completedDate.getDay();

            dailyCounts[day]++;

        }

    });


    const maximum = Math.max(1, ...dailyCounts);

    const total = dailyCounts.reduce(function(sum, count) {
        return sum + count;
    }, 0);

    weeklyTotal.textContent = total;


    // Update chart bars

    chartBars.forEach(function(bar) {

        const day = Number(bar.dataset.day);

        const height = (dailyCounts[day] / maximum) * 100;

        bar.style.height = height + "%";

        bar.title = dailyCounts[day] + " tasks completed";

    });

}


/* =================================
   11. BOOTSTRAP WELCOME MODAL
================================= */

const welcomeModalElement = document.getElementById("welcomeModal");

if (
    welcomeModalElement &&
    !sessionStorage.getItem("focusmateWelcome")
) {

    const welcomeModal = new bootstrap.Modal(welcomeModalElement);

    welcomeModal.show();

    sessionStorage.setItem("focusmateWelcome", "shown");

}


/* =================================
   12. INITIALISE DASHBOARD
================================= */

// Display saved tasks

displayTasks();

// Display saved habits

displayHabits();

// Display initial timer

updateTimerDisplay();

// Display weekly chart

updateWeeklyChart();


/* =================================
   END OF FOCUSMATE JAVASCRIPT
================================= */
