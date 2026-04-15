const taskCounter = document.getElementById("taskCounter");
const taskModal = document.getElementById("taskModal");
const taskForm = document.getElementById("taskForm");
const cancelBtn = document.getElementById("cancel");

const taskTitleInput = document.getElementById("taskTitle");
const taskDescriptionInput = document.getElementById("taskDescription");
const taskPriorityInput = document.getElementById("taskPriority");
const taskDueDateInput = document.getElementById("taskDueDate");
const priorityFilter = document.getElementById("priorityFilter");

const addTaskButtons = document.querySelectorAll(".add-task");
const modalHeading = document.querySelector(".modal-content h2");
const saveBtn = taskForm.querySelector('button[type="submit"]');

const columnLists = {
  todo: document.querySelector("#todo .task-list"),
  inprogress: document.querySelector("#inprogress .task-list"),
  done: document.querySelector("#done .task-list")
};

let tasks = [];
let currentColumn = null;
let editingTaskId = null;
let nextTaskId = 1;

function updateTaskCounter() {
  taskCounter.textContent = String(tasks.length);
}

function openModal(columnId) {
  currentColumn = columnId;
  taskModal.classList.remove("hidden");
}

function closeModal() {
  taskModal.classList.add("hidden");
  taskForm.reset();
  currentColumn = null;
  editingTaskId = null;
  modalHeading.textContent = "Add Task";
  saveBtn.textContent = "Save";
}

function getTaskById(taskId) {
  return tasks.find(function (task) {
    return task.id === taskId;
  });
}

function createTaskCard(taskObj) {
  const li = document.createElement("li");
  li.classList.add("task-card");
  li.setAttribute("data-task-id", taskObj.id);

  const titleEl = document.createElement("h3");
  titleEl.classList.add("task-title");
  titleEl.textContent = taskObj.title;

  const descEl = document.createElement("p");
  descEl.classList.add("task-description");
  if (taskObj.description && taskObj.description.trim() !== "") {
    descEl.textContent = taskObj.description;
  } else {
    descEl.textContent = "No description";
  }

  const metaWrapper = document.createElement("div");
  metaWrapper.classList.add("task-meta");

  const priorityBadge = document.createElement("span");
  priorityBadge.classList.add("priority-badge");
  priorityBadge.classList.add(taskObj.priority.toLowerCase());
  priorityBadge.textContent = taskObj.priority;

  const dueDateEl = document.createElement("span");
  dueDateEl.classList.add("task-due-date");
  if (taskObj.dueDate && taskObj.dueDate !== "") {
    dueDateEl.textContent = "Due: " + taskObj.dueDate;
  } else {
    dueDateEl.textContent = "Due: None";
  }

  metaWrapper.appendChild(priorityBadge);
  metaWrapper.appendChild(dueDateEl);

  const buttonWrapper = document.createElement("div");
  buttonWrapper.classList.add("task-actions");

  const editBtn = document.createElement("button");
  editBtn.setAttribute("type", "button");
  editBtn.setAttribute("data-action", "edit");
  editBtn.classList.add("edit-btn");
  editBtn.textContent = "Edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.setAttribute("type", "button");
  deleteBtn.setAttribute("data-action", "delete");
  deleteBtn.classList.add("delete-btn");
  deleteBtn.textContent = "Delete";

  buttonWrapper.appendChild(editBtn);
  buttonWrapper.appendChild(deleteBtn);

  li.appendChild(titleEl);
  li.appendChild(descEl);
  li.appendChild(metaWrapper);
  li.appendChild(buttonWrapper);

  return li;
}

function addTask(columnId, taskObj) {
  tasks.push(taskObj);

  const taskCard = createTaskCard(taskObj);
  columnLists[columnId].appendChild(taskCard);

  updateTaskCounter();
  applyPriorityFilter();
}

function deleteTask(taskId) {
  const taskCard = document.querySelector('[data-task-id="' + taskId + '"]');
  if (!taskCard) {
    return;
  }

  taskCard.classList.add("fade-out");

  taskCard.addEventListener("animationend", function () {
    tasks = tasks.filter(function (task) {
      return task.id !== taskId;
    });

    taskCard.remove();
    updateTaskCounter();
    applyPriorityFilter();
  }, { once: true });
}

function editTask(taskId) {
  const task = getTaskById(taskId);
  if (!task) {
    return;
  }

  editingTaskId = taskId;
  currentColumn = task.columnId;

  taskTitleInput.value = task.title;
  taskDescriptionInput.value = task.description;
  taskPriorityInput.value = task.priority;
  taskDueDateInput.value = task.dueDate;

  modalHeading.textContent = "Edit Task";
  saveBtn.textContent = "Update";
  taskModal.classList.remove("hidden");
}

function updateTask(taskId, updatedData) {
  const taskIndex = tasks.findIndex(function (task) {
    return task.id === taskId;
  });

  if (taskIndex === -1) {
    return;
  }

  const oldTask = tasks[taskIndex];
  const updatedTask = {
    id: oldTask.id,
    title: updatedData.title,
    description: updatedData.description,
    priority: updatedData.priority,
    dueDate: updatedData.dueDate,
    columnId: updatedData.columnId
  };

  tasks[taskIndex] = updatedTask;

  const oldCard = document.querySelector('[data-task-id="' + taskId + '"]');
  if (!oldCard) {
    updateTaskCounter();
    applyPriorityFilter();
    return;
  }

  const newCard = createTaskCard(updatedTask);

  if (oldTask.columnId === updatedTask.columnId) {
    oldCard.parentNode.replaceChild(newCard, oldCard);
  } else {
    oldCard.remove();
    columnLists[updatedTask.columnId].appendChild(newCard);
  }

  updateTaskCounter();
  applyPriorityFilter();
}

function applyPriorityFilter() {
  const selectedPriority = priorityFilter.value;
  const allCards = document.querySelectorAll(".task-card");

  allCards.forEach(function (card) {
    const taskId = Number(card.getAttribute("data-task-id"));
    const task = getTaskById(taskId);

    if (!task) {
      return;
    }

    if (selectedPriority === "All" || task.priority === selectedPriority) {
      card.style.display = "";
    } else {
      card.style.display = "none";
    }
  });
}

addTaskButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const section = button.parentElement;
    openModal(section.id);
  });
});

cancelBtn.addEventListener("click", function () {
  closeModal();
});

taskModal.addEventListener("click", function (event) {
  if (event.target === taskModal) {
    closeModal();
  }
});

taskForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const title = taskTitleInput.value.trim();
  const description = taskDescriptionInput.value.trim();
  const priority = taskPriorityInput.value;
  const dueDate = taskDueDateInput.value;

  if (title === "") {
    return;
  }

  if (editingTaskId !== null) {
    updateTask(editingTaskId, {
      title: title,
      description: description,
      priority: priority,
      dueDate: dueDate,
      columnId: currentColumn
    });
  } else {
    const taskObj = {
      id: nextTaskId,
      title: title,
      description: description,
      priority: priority,
      dueDate: dueDate,
      columnId: currentColumn
    };

    nextTaskId += 1;
    addTask(currentColumn, taskObj);
  }

  closeModal();
});

priorityFilter.addEventListener("change", function () {
  applyPriorityFilter();
});

Object.keys(columnLists).forEach(function (columnId) {
  columnLists[columnId].addEventListener("click", function (event) {
    const actionBtn = event.target.closest("button");
    if (!actionBtn) {
      return;
    }

    const action = actionBtn.getAttribute("data-action");
    const card = actionBtn.closest(".task-card");
    if (!card) {
      return;
    }

    const taskId = Number(card.getAttribute("data-task-id"));

    if (action === "edit") {
      editTask(taskId);
    } else if (action === "delete") {
      deleteTask(taskId);
    }
  });
});

updateTaskCounter();