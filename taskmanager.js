const taskCounter =document.getElementById("taskCounter");
const taskModal =document.getElementById("taskModal");
const taskForm =document.getElementById("taskForm");
const cancelBtn =document.getElementById("cancel");
const modalTitle=document.getElementById("modalTitle");
const saveTaskBtn=document.getElementById("saveTaskBtn");

const taskTitleInput =document.getElementById("taskTitle");
const taskDescriptionInput =document.getElementById("taskDescription");
const taskPriorityInput =document.getElementById("taskPriority");
const taskDueDateInput = document.getElementById("taskDueDate");
const priorityFilter = document.getElementById("priorityFilter");
const clearDoneBtn=document.getElementById("clearDone");

const addTaskButtons =document.querySelectorAll(".add-task");

const columnLists ={
  todo: document.querySelector("#todo .task-list"),
  inprogress: document.querySelector("#inprogress .task-list"),
  done: document.querySelector("#done .task-list")
};

let tasks = [];
let currentColumn = null;
let editingTaskId = null;
let nextTaskId = 1;

function updateTaskCounter() {
  taskCounter.textContent =String(tasks.length);
}

function openModal(columnId) {
  currentColumn =columnId;
  taskModal.classList.remove("hidden");
}

function closeModal() {
  taskModal.classList.add("hidden");
  taskForm.reset();
  currentColumn =null;
  editingTaskId =null;
  modalTitle.textContent ="Add Task";
  saveTaskBtn.textContent ="Save";
}

function getTaskById(taskId) {
  return tasks.find(function (task) {
    return task.id ===taskId;
  });
}

function createTaskCard(taskObj) {
  const li =document.createElement("li");
  li.classList.add("task-card");
  li.setAttribute("data-id", taskObj.id);

  const titleEl =document.createElement("h3");
  titleEl.classList.add("task-title");
  titleEl.textContent =taskObj.title;

  const descEl =document.createElement("p");
  descEl.classList.add("task-description");
  if (taskObj.description&&taskObj.description.trim()!=="") {
    descEl.textContent =taskObj.description;
  } else {
    descEl.textContent ="No description";
  }

  const metaWrapper =document.createElement("div");
  metaWrapper.classList.add("task-meta");

  const priorityBadge =document.createElement("span");
  priorityBadge.classList.add("priority-badge");
  priorityBadge.classList.add(taskObj.priority.toLowerCase());
  priorityBadge.textContent = taskObj.priority;

  const dueDateEl =document.createElement("span");
  dueDateEl.classList.add("task-due-date");
  if (taskObj.dueDate && taskObj.dueDate !== "") {
    dueDateEl.textContent ="Due: " + taskObj.dueDate;
  } else {
    dueDateEl.textContent ="Due: None";
  }

  metaWrapper.appendChild(priorityBadge);
  metaWrapper.appendChild(dueDateEl);

  const buttonWrapper =document.createElement("div");
  buttonWrapper.classList.add("task-actions");

  const editBtn =document.createElement("button");
  editBtn.setAttribute("type", "button");
  editBtn.setAttribute("data-action", "edit");
  editBtn.classList.add("edit-btn");
  editBtn.textContent = "Edit";

  const deleteBtn =document.createElement("button");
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
  const taskCard =createTaskCard(taskObj);
  columnLists[columnId].appendChild(taskCard);
  updateTaskCounter();
  applyPriorityFilter();
}

function deleteTask(taskId) {
  const taskCard =document.querySelector('[data-id="' + taskId + '"]');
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

  modalTitle.textContent = "Edit Task";
  saveTaskBtn.textContent = "Update";
  taskModal.classList.remove("hidden");
}

function updateTask(taskId, updatedData) {
  const taskIndex = tasks.findIndex(function (task) {
    return task.id === taskId;
  });

  if (taskIndex === -1) {
    return;
  }

  const oldTask =tasks[taskIndex];
  const updatedTask ={
    id: oldTask.id,
    title: updatedData.title,
    description: updatedData.description,
    priority: updatedData.priority,
    dueDate: updatedData.dueDate,
    columnId: updatedData.columnId
  };

  tasks[taskIndex] =updatedTask;

  const oldCard =document.querySelector('[data-id="' + taskId + '"]');
  if (!oldCard) {
    updateTaskCounter();
    applyPriorityFilter();
    return;
  }

  const newCard =createTaskCard(updatedTask);

  if (oldTask.columnId===updatedTask.columnId) {
    oldCard.parentNode.replaceChild(newCard, oldCard);
  } else{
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
    const taskId = Number(card.getAttribute("data-id"));
    const task = getTaskById(taskId);

    if (!task) {
      return;
    }

    const shouldHide =
      selectedPriority !== "All" &&task.priority!==selectedPriority;

    card.classList.toggle("is-hidden", shouldHide);
  });
}

function startInlineEdit(titleElement) {
  const card = titleElement.closest(".task-card");
  if (!card) {
    return;
  }

  const taskId =Number(card.getAttribute("data-id"));
  const task = getTaskById(taskId);
  if (!task) {
    return;
  }

  const input =document.createElement("input");
  input.setAttribute("type", "text");
  input.classList.add("inline-edit-input");
  input.value =task.title;

  titleElement.replaceWith(input);
  input.focus();
  input.select();

  let committed = false;

  function commitInlineEdit() {
    if (committed) {
      return;
    }
    committed = true;

    const newTitle =input.value.trim();

    if (newTitle === "") {
      const restoredTitle =document.createElement("h3");
      restoredTitle.classList.add("task-title");
      restoredTitle.textContent = task.title;
      input.replaceWith(restoredTitle);
      return;
    }

    updateTask(taskId, {
      title: newTitle,
      description: task.description,
      priority: task.priority,
      dueDate: task.dueDate,
      columnId: task.columnId
    });
  }

  input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      commitInlineEdit();
    }
  });

  input.addEventListener("blur", function () {
    commitInlineEdit();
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

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape" && !taskModal.classList.contains("hidden")) {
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
  const list = columnLists[columnId];

  list.addEventListener("click", function (event) {
    const actionBtn = event.target.closest("[data-action]");
    if (!actionBtn) {
      return;
    }

    const action = actionBtn.getAttribute("data-action");
    const card = actionBtn.closest(".task-card");
    if (!card) {
      return;
    }

    const taskId = Number(card.getAttribute("data-id"));

    if (action === "edit") {
      editTask(taskId);
    } else if (action === "delete") {
      deleteTask(taskId);
    }
  });

  list.addEventListener("dblclick", function (event) {
    const titleElement = event.target.closest(".task-title");
    if (!titleElement) {
      return;
    }

    startInlineEdit(titleElement);
  });
});

clearDoneBtn.addEventListener("click", function () {
  const doneCards = columnLists.done.querySelectorAll(".task-card");

  doneCards.forEach(function (card, index) {
    setTimeout(function () {
      const taskId = Number(card.getAttribute("data-id"));
      deleteTask(taskId);
    }, index * 100);
  });
});

updateTaskCounter();