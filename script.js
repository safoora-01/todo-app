// ===== 1. Select elements =====
const todoForm = document.getElementById("todoForm");
const todoInput = document.getElementById("todoInput");
const messageText = document.getElementById("messageText");
const filterButtons = document.querySelectorAll(".filter-btn");
const todoList = document.getElementById("todoList");
const emptyText = document.getElementById("emptyText");
const counter = document.getElementById("counter");
const clearBtn = document.getElementById("clearBtn");

// ===== 2. State (the data) =====
const STORAGE_KEY = "todo-list-day21";

const EMPTY_MESSAGES = {
  all: "No tasks yet. Add one above!",
  active: "No active tasks. Great job!",
  completed: "No completed tasks yet."
};

let todos = loadTodos();
let currentFilter = "all";
let editingId = null;

// ===== 3. Save and load =====
function loadTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (saved === null) {
      return [];
    }

    const parsed = JSON.parse(saved);

    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(function (item) {
      return item && typeof item.text === "string";
    });
  } catch (error) {
    return [];
  }
}

function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (error) {
    showMessage("Could not save your tasks in this browser.");
  }
}

// ===== 4. Small helpers =====
function showMessage(text) {
  messageText.textContent = text;
}

function isDuplicate(text, ignoreId) {
  const lower = text.toLowerCase();

  return todos.some(function (todo) {
    return todo.id !== ignoreId && todo.text.toLowerCase() === lower;
  });
}

function findTodo(id) {
  return todos.find(function (todo) {
    return todo.id === id;
  });
}

// ===== 5. Actions (change data, save, draw) =====
function addTodo(text) {
  todos.push({
    id: Date.now(),
    text: text,
    completed: false
  });

  saveTodos();
  setFilter("all");
}

function toggleTodo(id) {
  const todo = findTodo(id);

  if (todo) {
    todo.completed = !todo.completed;
    saveTodos();
    renderTodos();
  }
}

function deleteTodo(id) {
  todos = todos.filter(function (todo) {
    return todo.id !== id;
  });

  if (editingId === id) {
    editingId = null;
  }

  saveTodos();
  renderTodos();
}

function startEdit(id) {
  editingId = id;
  showMessage("");
  renderTodos();
}

function cancelEdit() {
  editingId = null;
  showMessage("");
  renderTodos();
}

function saveEdit(id, newText) {
  const text = newText.trim();

  if (text === "") {
    showMessage("A task cannot be empty.");
    return;
  }

  if (isDuplicate(text, id)) {
    showMessage("This task already exists.");
    return;
  }

  const todo = findTodo(id);

  if (todo) {
    todo.text = text;
  }

  editingId = null;
  showMessage("");
  saveTodos();
  renderTodos();
}

function clearCompleted() {
  todos = todos.filter(function (todo) {
    return !todo.completed;
  });

  saveTodos();
  renderTodos();
}

function setFilter(name) {
  currentFilter = name;

  filterButtons.forEach(function (button) {
    button.classList.toggle("active", button.dataset.filter === name);
  });

  renderTodos();
}

// ===== 6. Draw the page from the data =====
function getVisibleTodos() {
  if (currentFilter === "active") {
    return todos.filter(function (todo) {
      return !todo.completed;
    });
  }

  if (currentFilter === "completed") {
    return todos.filter(function (todo) {
      return todo.completed;
    });
  }

  return todos;
}

function createButton(label, action, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.dataset.action = action;
  button.className = className;
  return button;
}

function createTodoItem(todo) {
  const li = document.createElement("li");
  li.className = "todo-item";
  li.dataset.id = todo.id;

  if (todo.completed) {
    li.classList.add("completed");
  }

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "toggle";
  checkbox.checked = todo.completed;
  checkbox.setAttribute("aria-label", `Mark "${todo.text}" as done`);
  li.appendChild(checkbox);

  if (todo.id === editingId) {
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = todo.text;
    editInput.maxLength = 100;
    editInput.setAttribute("aria-label", "Edit task");

    li.appendChild(editInput);
    li.appendChild(createButton("Save", "save", "icon-btn save"));
    li.appendChild(createButton("Cancel", "cancel", "icon-btn"));
  } else {
    const text = document.createElement("span");
    text.className = "text";
    text.textContent = todo.text;

    li.appendChild(text);
    li.appendChild(createButton("Edit", "edit", "icon-btn edit"));
    li.appendChild(createButton("Delete", "delete", "icon-btn delete"));
  }

  return li;
}

function updateCounter() {
  const left = todos.filter(function (todo) {
    return !todo.completed;
  }).length;

  counter.textContent = left === 1 ? "1 task left" : `${left} tasks left`;

  clearBtn.disabled = !todos.some(function (todo) {
    return todo.completed;
  });
}

function renderTodos() {
  todoList.textContent = "";

  const visibleTodos = getVisibleTodos();

  visibleTodos.forEach(function (todo) {
    todoList.appendChild(createTodoItem(todo));
  });

  if (visibleTodos.length === 0) {
    emptyText.textContent = EMPTY_MESSAGES[currentFilter];
    emptyText.classList.remove("hidden");
  } else {
    emptyText.classList.add("hidden");
  }

  updateCounter();

  const editInput = todoList.querySelector(".edit-input");

  if (editInput) {
    editInput.focus();
    editInput.select();
  }
}

// ===== 7. Events =====
todoForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const text = todoInput.value.trim();

  if (text === "") {
    showMessage("Please type a task first.");
    return;
  }

  if (isDuplicate(text, null)) {
    showMessage("This task already exists.");
    return;
  }

  addTodo(text);

  todoInput.value = "";
  showMessage("");
  todoInput.focus();
});

todoInput.addEventListener("input", function () {
  showMessage("");
});

filterButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    setFilter(button.dataset.filter);
  });
});

clearBtn.addEventListener("click", clearCompleted);

// Event delegation: one listener on the list
todoList.addEventListener("click", function (event) {
  const button = event.target.closest("button");

  if (button === null) {
    return;
  }

  const li = button.closest("li");
  const id = Number(li.dataset.id);
  const action = button.dataset.action;

  if (action === "delete") {
    deleteTodo(id);
  } else if (action === "edit") {
    startEdit(id);
  } else if (action === "save") {
    saveEdit(id, li.querySelector(".edit-input").value);
  } else if (action === "cancel") {
    cancelEdit();
  }
});

todoList.addEventListener("change", function (event) {
  if (event.target.classList.contains("toggle")) {
    const id = Number(event.target.closest("li").dataset.id);
    toggleTodo(id);
  }
});

todoList.addEventListener("keydown", function (event) {
  if (!event.target.classList.contains("edit-input")) {
    return;
  }

  const id = Number(event.target.closest("li").dataset.id);

  if (event.key === "Enter") {
    saveEdit(id, event.target.value);
  } else if (event.key === "Escape") {
    cancelEdit();
  }
});

// ===== 8. Start the app =====
renderTodos();