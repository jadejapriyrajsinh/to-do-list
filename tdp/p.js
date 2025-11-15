document.addEventListener('DOMContentLoaded', function() {
    const taskInput = document.getElementById('task-input');
    const addBtn = document.getElementById('add-btn');
    const taskList = document.getElementById('task-list');
    const daySelect = document.getElementById('day-select');
    const taskDateInput = document.getElementById('task-date');
    const taskTimeInput = document.getElementById('task-time');

    let currentDay = daySelect.value;
    let countdownIntervals = {};

    // Modal elements
    const aboutLink = document.getElementById('about-link');
    const copyrightLink = document.getElementById('copyright-link');
    const contactLink = document.getElementById('contact-link');
    const registerLink = document.getElementById('register-link');
    const aboutModal = document.getElementById('about-modal');
    const copyrightModal = document.getElementById('copyright-modal');
    const contactModal = document.getElementById('contact-modal');
    const registerModal = document.getElementById('register-modal');
    const closeBtns = document.querySelectorAll('.close-btn');
    const registerForm = document.getElementById('register-form');

    // Load tasks for current day
    loadTasks();

    // Add task event
    addBtn.addEventListener('click', addTask);
    taskInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            addTask();
        }
    });

    // Day change event
    daySelect.addEventListener('change', function() {
        currentDay = this.value;
        loadTasks();
    });

    // Modal event listeners
    aboutLink.addEventListener('click', function(e) {
        e.preventDefault();
        aboutModal.style.display = 'flex';
    });

    copyrightLink.addEventListener('click', function(e) {
        e.preventDefault();
        copyrightModal.style.display = 'flex';
    });

    contactLink.addEventListener('click', function(e) {
        e.preventDefault();
        contactModal.style.display = 'flex';
    });

    registerLink.addEventListener('click', function(e) {
        e.preventDefault();
        registerModal.style.display = 'flex';
    });

    // Close modal events
    closeBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            this.closest('.modal').style.display = 'none';
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', function(e) {
        if (e.target.classList.contains('modal')) {
            e.target.style.display = 'none';
        }
    });

    // Register form submission
    registerForm.addEventListener('submit', function(e) {
        e.preventDefault();
        alert('Registration successful! (This is a demo)');
        registerModal.style.display = 'none';
        registerForm.reset();
    });

    // Quick start dropdown event listener
    const quickStartSelect = document.getElementById('quick-start-select');
    quickStartSelect.addEventListener('change', function() {
        const selectedValue = this.value;
        if (selectedValue) {
            let taskText;
            if (selectedValue === 'custom') {
                taskText = prompt('Enter your custom task:');
                if (!taskText || taskText.trim() === '') {
                    this.value = '';
                    return;
                }
                taskText = taskText.trim();
            } else {
                taskText = this.options[this.selectedIndex].text;
            }
            const taskDate = prompt('Enter date (YYYY-MM-DD):');
            const taskTime = prompt('Enter time (HH:MM):');

            if (taskDate && taskTime) {
                const deadline = `${taskDate}T${taskTime}`;
                const taskItem = createTaskElement(taskText, false, [], deadline);
                taskList.appendChild(taskItem);
                saveTasks();
            }
            // Reset dropdown
            this.value = '';
        }
    });

    function addTask() {
        const taskText = taskInput.value.trim();
        const taskDate = taskDateInput.value;
        const taskTime = taskTimeInput.value;
        if (taskText === '') return;

        const deadline = taskDate && taskTime ? `${taskDate}T${taskTime}` : taskTime;
        const taskItem = createTaskElement(taskText, false, [], deadline);
        taskList.appendChild(taskItem);
        saveTasks();
        taskInput.value = '';
        taskDateInput.value = '';
        taskTimeInput.value = '';
    }

    function createTaskElement(text, completed, subtasks = [], time = '') {
        const li = document.createElement('li');
        li.className = 'task-item';
        if (completed) li.classList.add('completed');

        const taskContainer = document.createElement('div');
        taskContainer.className = 'task-container';

        const span = document.createElement('span');
        span.className = 'task-text';
        span.textContent = text;
        span.addEventListener('click', toggleTask);

        const timeSpan = document.createElement('span');
        timeSpan.className = 'task-time';
        timeSpan.textContent = time ? `Due: ${time}` : '';

        const countdownSpan = document.createElement('span');
        countdownSpan.className = 'countdown';
        taskContainer.appendChild(countdownSpan);

        if (time) {
            startCountdown(time, countdownSpan, li);
        }

        const subtaskBtn = document.createElement('button');
        subtaskBtn.className = 'subtask-btn';
        subtaskBtn.textContent = 'Add Subtask';
        subtaskBtn.addEventListener('click', function(e) {
            e.stopPropagation();
            addSubtask(li);
        });

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-btn';
        deleteBtn.textContent = 'Delete';
        deleteBtn.addEventListener('click', deleteTask);

        taskContainer.appendChild(span);
        taskContainer.appendChild(timeSpan);
        taskContainer.appendChild(countdownSpan);
        taskContainer.appendChild(subtaskBtn);
        taskContainer.appendChild(deleteBtn);

        const subtaskList = document.createElement('ul');
        subtaskList.className = 'subtask-list';
        subtasks.forEach(subtask => {
            const subtaskItem = createSubtaskElement(subtask.text, subtask.completed, subtask.time);
            subtaskList.appendChild(subtaskItem);
        });

        li.appendChild(taskContainer);
        li.appendChild(subtaskList);

        return li;
    }

    function createSubtaskElement(text, completed, time = '') {
        const li = document.createElement('li');
        li.className = 'subtask-item';
        if (completed) li.classList.add('completed');

        const span = document.createElement('span');
        span.className = 'subtask-text';
        span.textContent = text;
        span.addEventListener('click', toggleSubtask);

        const countdownSpan = document.createElement('span');
        countdownSpan.className = 'countdown';
        li.appendChild(countdownSpan);

        if (time) {
            startCountdown(time, countdownSpan, li);
        }

        const deleteBtn = document.createElement('button');
        deleteBtn.className = 'delete-subtask-btn';
        deleteBtn.textContent = '×';
        deleteBtn.addEventListener('click', deleteSubtask);

        li.appendChild(span);
        li.appendChild(countdownSpan);
        li.appendChild(deleteBtn);

        return li;
    }

    function addSubtask(taskItem) {
        const subtaskText = prompt('Enter subtask:');
        if (subtaskText && subtaskText.trim() !== '') {
            const subtaskTime = prompt('Enter time for subtask (HH:MM or leave empty):');
            const subtaskList = taskItem.querySelector('.subtask-list');
            const subtaskItem = createSubtaskElement(subtaskText.trim(), false, subtaskTime);
            subtaskList.appendChild(subtaskItem);
            saveTasks();
        }
    }

    function toggleTask(e) {
        const li = e.target.closest('.task-item');
        li.classList.toggle('completed');
        if (li.classList.contains('completed')) {
            playCompletionAudio();
        }
        saveTasks();
    }

    function playCompletionAudio() {
        const utterance = new SpeechSynthesisUtterance('Task is completed');
        window.speechSynthesis.speak(utterance);
    }

    function playExpirationAudio() {
        const utterance = new SpeechSynthesisUtterance('Task is expired');
        window.speechSynthesis.speak(utterance);
    }

    function toggleSubtask(e) {
        const li = e.target.parentElement;
        li.classList.toggle('completed');
        saveTasks();
    }

    function deleteTask(e) {
        const li = e.target.closest('.task-item');
        taskList.removeChild(li);
        saveTasks();
    }

    function deleteSubtask(e) {
        const li = e.target.parentElement;
        li.parentElement.removeChild(li);
        saveTasks();
    }

    function saveTasks() {
        const tasks = [];
        document.querySelectorAll('.task-item').forEach(item => {
            const subtasks = [];
            item.querySelectorAll('.subtask-item').forEach(subitem => {
                subtasks.push({
                    text: subitem.querySelector('.subtask-text').textContent,
                    completed: subitem.classList.contains('completed'),
                    time: subitem.querySelector('.countdown').textContent
                });
            });
            const time = item.querySelector('.task-time').textContent.replace('Due: ', '');
            tasks.push({
                text: item.querySelector('.task-text').textContent,
                completed: item.classList.contains('completed'),
                subtasks: subtasks,
                time: time
            });
        });
        const allTasks = JSON.parse(localStorage.getItem('weeklyTasks')) || {};
        allTasks[currentDay] = tasks;
        localStorage.setItem('weeklyTasks', JSON.stringify(allTasks));
    }

    function startCountdown(time, countdownSpan, taskItem) {
        let deadline;

        if (time.includes('T')) {
            // Full date-time string
            deadline = new Date(time);
        } else {
            // Only time, assume today
            const [hours, minutes] = time.split(':').map(Number);
            const now = new Date();
            deadline = new Date();
            deadline.setHours(hours, minutes, 0, 0);

            // If deadline has passed today, set for tomorrow
            if (deadline < now) {
                deadline.setDate(deadline.getDate() + 1);
            }
        }

        const intervalId = setInterval(() => {
            const now = new Date();
            const timeLeft = deadline - now;

            if (timeLeft <= 0) {
                countdownSpan.textContent = 'EXPIRED';
                countdownSpan.classList.add('expired');
                playExpirationAudio();
                clearInterval(intervalId);
                return;
            }

            const daysLeft = Math.floor(timeLeft / (1000 * 60 * 60 * 24));
            const hoursLeft = Math.floor((timeLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutesLeft = Math.floor((timeLeft % (1000 * 60 * 60)) / (1000 * 60));
            const secondsLeft = Math.floor((timeLeft % (1000 * 60)) / 1000);

            if (daysLeft > 0) {
                countdownSpan.textContent = `${daysLeft}d ${hoursLeft.toString().padStart(2, '0')}:${minutesLeft.toString().padStart(2, '0')}:${secondsLeft.toString().padStart(2, '0')}`;
            } else {
                countdownSpan.textContent = `${hoursLeft.toString().padStart(2, '0')}:${minutesLeft.toString().padStart(2, '0')}:${secondsLeft.toString().padStart(2, '0')}`;
            }
        }, 1000);

        countdownIntervals[taskItem] = intervalId;
    }

    function loadTasks() {
        // Clear existing intervals
        Object.values(countdownIntervals).forEach(clearInterval);
        countdownIntervals = {};

        const allTasks = JSON.parse(localStorage.getItem('weeklyTasks')) || {};
        const tasks = allTasks[currentDay] || [];
        taskList.innerHTML = '';
        tasks.forEach(task => {
            const taskItem = createTaskElement(task.text, task.completed, task.subtasks, task.time);
            taskList.appendChild(taskItem);
        });
    }
});
