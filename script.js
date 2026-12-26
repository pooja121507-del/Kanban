
window.addEventListener("load", function () {

    const intro = document.getElementById("introScreen");

    setTimeout(function () {
        intro.remove();
    }, 5500);

});

// =========================
// KANBAN LOGIC
// =========================

let input = document.getElementById("taskInput");
let addBtn = document.getElementById("addBtn");
let errorMsg = document.getElementById("errorMsg");

let columns = ["todo", "progress", "done"];

let tasks = JSON.parse(localStorage.getItem("kanbanTasks")) || [];

// SAVE TASKS
function saveTasks() {
    localStorage.setItem("kanbanTasks", JSON.stringify(tasks));
}

// DISPLAY TASKS
function displayTasks() {

    columns.forEach(function (columnId) {

        let list = document.querySelector(
            `#${columnId} .task-list`
        );

        list.innerHTML = "";

    });

    tasks.forEach(function (task) {

        let ticket = document.createElement("div");

        ticket.classList.add("ticket");
        ticket.setAttribute("draggable", "true");
        ticket.dataset.id = task.id;

        let span = document.createElement("span");

        span.classList.add("task-text");
        span.textContent = task.text;

        let actions = document.createElement("div");

        actions.classList.add("task-actions");

        // EDIT BUTTON
        let editBtn = document.createElement("button");

        editBtn.textContent = "Edit";
        editBtn.classList.add("edit-btn");

        editBtn.addEventListener("click", function () {

            let updatedTask = prompt(
                "Edit your task:",
                task.text
            );

            if (
                updatedTask !== null &&
                updatedTask.trim() !== ""
            ) {

                task.text = updatedTask.trim();

                saveTasks();
                displayTasks();

            }

        });

        // MOVE BUTTON
        let moveBtn = document.createElement("button");

        moveBtn.classList.add("move-btn");

        if (task.status === "todo") {

            moveBtn.textContent = "Move →";

        } else if (task.status === "progress") {

            moveBtn.textContent = "Complete ✓";

        } else {

            moveBtn.textContent = "Restart ↺";

        }

        moveBtn.addEventListener("click", function () {

            let currentIndex = columns.indexOf(task.status);

            let nextIndex =
                (currentIndex + 1) % columns.length;

            task.status = columns[nextIndex];

            saveTasks();
            displayTasks();

        });

        // DELETE BUTTON
        let deleteBtn = document.createElement("button");

        deleteBtn.textContent = "Delete";
        deleteBtn.classList.add("delete-btn");

        deleteBtn.addEventListener("click", function () {

            tasks = tasks.filter(function (item) {

                return item.id !== task.id;

            });

            saveTasks();
            displayTasks();

        });

        // ADD BUTTONS TO ACTIONS
        actions.appendChild(editBtn);
        actions.appendChild(moveBtn);
        actions.appendChild(deleteBtn);

        // ADD CONTENT TO TICKET
        ticket.appendChild(span);
        ticket.appendChild(actions);

        document.querySelector(
            `#${task.status} .task-list`
        ).appendChild(ticket);

        // DRAG START
        ticket.addEventListener("dragstart", function (event) {

            event.dataTransfer.setData(
                "text/plain",
                String(task.id)
            );

            event.dataTransfer.effectAllowed = "move";

            ticket.classList.add("dragging");

        });

        // DRAG END
        ticket.addEventListener("dragend", function () {

            ticket.classList.remove("dragging");

        });

    });

    // UPDATE COLUMN COUNTS
    columns.forEach(function (columnId) {

        let count = tasks.filter(function (task) {

            return task.status === columnId;

        }).length;

        document.querySelector(
            `#${columnId} .count`
        ).textContent = count;

    });

}

// =========================
// ADD TASK
// =========================

function addTask() {

    let taskText = input.value.trim();

    // EMPTY INPUT VALIDATION
    if (taskText === "") {

        errorMsg.textContent = "Please enter a task!";

        return;

    }

    errorMsg.textContent = "";

    let newTask = {

        id: Date.now() + Math.random(),
        text: taskText,
        status: "todo"

    };

    tasks.push(newTask);

    saveTasks();
    displayTasks();

    input.value = "";
    input.focus();

}

// ADD BUTTON CLICK
addBtn.addEventListener("click", addTask);

// ENTER KEY
input.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        addTask();

    }

});

// CLEAR ERROR WHEN USER STARTS TYPING
input.addEventListener("input", function () {

    errorMsg.textContent = "";

});

// =========================
// DRAG AND DROP
// =========================

columns.forEach(function (columnId) {

    let list = document.querySelector(
        `#${columnId} .task-list`
    );

    // DRAG OVER
    list.addEventListener("dragover", function (event) {

        event.preventDefault();

        list.classList.add("drag-over");

    });

    // DRAG LEAVE
    list.addEventListener("dragleave", function () {

        list.classList.remove("drag-over");

    });

    // DROP TASK
    list.addEventListener("drop", function (event) {

        event.preventDefault();

        list.classList.remove("drag-over");

        let id = Number(
            event.dataTransfer.getData("text/plain")
        );

        let selectedTask = tasks.find(function (task) {

            return task.id === id;

        });

        if (selectedTask) {

            selectedTask.status = columnId;

            saveTasks();
            displayTasks();

        }

    });

});

// INITIAL DISPLAY
displayTasks();
