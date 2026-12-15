const STORAGE_KEY = "todo-tasks";

const form = document.getElementById("task-form");
const input = document.getElementById("task-input");
const errorEl = document.getElementById("error");
const list = document.getElementById("task-list");
const emptyEl = document.getElementById("empty");
const counter = document.getElementById("counter");
const clearBtn = document.getElementById("clear-completed");
const filterBtns = document.querySelectorAll(".filter");

let tasks = loadTasks();
let currentFilter = "all";
let editingId = null;

// ---------- Storage ----------
function loadTasks() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

// ---------- CRUD ----------
function addTask(text) {
  tasks.push({ id: Date.now().toString(), text, completed: false });
  commit();
}

function toggleTask(id) {
  const task = tasks.find(t => t.id === id);
  if (task) task.completed = !task.completed;
  commit();
}

function updateTask(id, text) {
  const task = tasks.find(t => t.id === id);
  if (task) task.text = text;
  editingId = null;
  commit();
}

function deleteTask(id) {
  tasks = tasks.filter(t => t.id !== id);
  commit();
}

function commit() {
  saveTasks();
  render();
}

// ---------- Rendering ----------
function render() {
  list.innerHTML = "";

  const visible = tasks.filter(t =>
    currentFilter === "all" ? true :
    currentFilter === "active" ? !t.completed : t.completed
  );

  visible.forEach(task => list.appendChild(createItem(task)));

  emptyEl.classList.toggle("hidden", visible.length > 0);

  const left = tasks.filter(t => !t.completed).length;
  counter.textContent = `${left} task${left === 1 ? "" : "s"} left`;
}

function createItem(task) {
  const li = document.createElement("li");
  if (task.completed) li.classList.add("completed");

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.addEventListener("change", () => toggleTask(task.id));
  li.appendChild(checkbox);

  if (editingId === task.id) {
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.value = task.text;
    editInput.maxLength = 120;

    const save = () => {
      const value = editInput.value.trim();
      if (value) updateTask(task.id, value);
      else { editingId = null; render(); }
    };
    editInput.addEventListener("keydown", e => {
      if (e.key === "Enter") save();
      if (e.key === "Escape") { editingId = null; render(); }
    });

    const saveBtn = document.createElement("button");
    saveBtn.textContent = "Save";
    saveBtn.addEventListener("click", save);

    li.append(editInput, saveBtn);
    setTimeout(() => editInput.focus(), 0);
  } else {
    const span = document.createElement("span");
    span.className = "text";
    span.textContent = task.text; // textContent avoids HTML injection
    li.appendChild(span);

    const actions = document.createElement("div");
    actions.className = "actions";

    const editBtn = document.createElement("button");
    editBtn.className = "edit-btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => { editingId = task.id; render(); });

    const delBtn = document.createElement("button");
    delBtn.className = "delete-btn";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteTask(task.id));

    actions.append(editBtn, delBtn);
    li.appendChild(actions);
  }

  return li;
}

// ---------- Events ----------
form.addEventListener("submit", e => {
  e.preventDefault();
  const text = input.value.trim();
  if (!text) {
    errorEl.textContent = "Please enter a task.";
    return;
  }
  errorEl.textContent = "";
  addTask(text);
  input.value = "";
  input.focus();
});

filterBtns.forEach(btn =>
  btn.addEventListener("click", () => {
    currentFilter = btn.dataset.filter;
    filterBtns.forEach(b => b.classList.toggle("active", b === btn));
    render();
  })
);

clearBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.completed);
  commit();
});

render();