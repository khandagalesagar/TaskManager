/* Simple To-Do app with localStorage persistence
   Features:
   - Add tasks
   - Toggle complete/uncomplete
   - Delete tasks
   - Filter tasks by text
   - Clear completed / clear all
*/

const TASKS_KEY = "todo_tasks_v1";

const taskForm = document.getElementById("task-form");
const taskInput = document.getElementById("task-input");
const taskList = document.getElementById("task-list");
const filterInput = document.getElementById("filter-input");
const clearCompletedBtn = document.getElementById("clear-completed");
const clearAllBtn = document.getElementById("clear-all");
const taskCount = document.getElementById("task-count");

let tasks = loadTasks(); // array of {id, text, completed, createdAt}

renderTasks(tasks);

// ---------- Event listeners ----------
taskForm.addEventListener("submit", (e) => {
  e.preventDefault();
  const text = taskInput.value.trim();
  if (!text) return;
  const newTask = {
    id: crypto.randomUUID(),
    text,
    completed: false,
    createdAt: Date.now()
  };
  tasks.unshift(newTask); // newest first
  saveTasks(tasks);
  renderTasks(tasks);
  taskInput.value = "";
});

filterInput.addEventListener("input", (e) => {
  const q = e.target.value.trim().toLowerCase();
  renderTasks(tasks, q);
});

clearCompletedBtn.addEventListener("click", () => {
  tasks = tasks.filter(t => !t.completed);
  saveTasks(tasks);
  renderTasks(tasks);
});

clearAllBtn.addEventListener("click", () => {
  if (!confirm("Clear ALL tasks?")) return;
  tasks = [];
  saveTasks(tasks);
  renderTasks(tasks);
});

// ---------- Functions ----------
function loadTasks() {
  try {
    const raw = localStorage.getItem(TASKS_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error("Failed to load tasks:", err);
    return [];
  }
}

function saveTasks(list) {
  localStorage.setItem(TASKS_KEY, JSON.stringify(list));
}

function renderTasks(list, filter = "") {
  taskList.innerHTML = "";
  const filtered = list.filter(t => t.text.toLowerCase().includes(filter));
  if (filtered.length === 0) {
    const empty = document.createElement("div");
    empty.className = "small";
    empty.textContent = filter ? "No tasks match your filter." : "No tasks yet — add one above!";
    empty.style.padding = "12px";
    taskList.appendChild(empty);
  } else {
    for (const task of filtered) {
      taskList.appendChild(taskElement(task));
    }
  }
  taskCount.textContent = `${list.length} task${list.length !== 1 ? "s" : ""}`;
}

function taskElement(task) {
  const li = document.createElement("li");
  li.className = "task-item";
  if (task.completed) li.classList.add("completed");

  // Checkbox
  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.checked = task.completed;
  checkbox.addEventListener("change", () => {
    task.completed = checkbox.checked;
    saveTasks(tasks);
    li.classList.toggle("completed", task.completed);
  });

  // Text
  const span = document.createElement("div");
  span.className = "text";
  span.textContent = task.text;
  span.title = task.text;

  // Edit on double-click
  span.addEventListener("dblclick", () => {
    startEdit(task, span);
  });

  // Buttons container
  const btns = document.createElement("div");

  // Edit button
  const editBtn = document.createElement("button");
  editBtn.className = "icon-btn";
  editBtn.innerHTML = "✏️";
  editBtn.title = "Edit";
  editBtn.addEventListener("click", () => startEdit(task, span));

  // Delete button
  const delBtn = document.createElement("button");
  delBtn.className = "icon-btn";
  delBtn.innerHTML = "🗑️";
  delBtn.title = "Delete";
  delBtn.addEventListener("click", () => {
    if (!confirm("Delete this task?")) return;
    tasks = tasks.filter(t => t.id !== task.id);
    saveTasks(tasks);
    renderTasks(tasks, filterInput.value.trim().toLowerCase());
  });

  btns.appendChild(editBtn);
  btns.appendChild(delBtn);

  li.appendChild(checkbox);
  li.appendChild(span);
  li.appendChild(btns);

  return li;
}

function startEdit(task, spanEl) {
  const input = document.createElement("input");
  input.type = "text";
  input.value = task.text;
  input.style.width = "100%";
  input.addEventListener("keydown", (e) => {
    if (e.key === "Enter") finishEdit();
    if (e.key === "Escape") cancelEdit();
  });
  input.addEventListener("blur", finishEdit);
  spanEl.replaceWith(input);
  input.focus();
  // small helpers
  function finishEdit() {
    const newText = input.value.trim();
    if (!newText) {
      // if empty, delete the task
      tasks = tasks.filter(t => t.id !== task.id);
    } else {
      task.text = newText;
    }
    saveTasks(tasks);
    renderTasks(tasks, filterInput.value.trim().toLowerCase());
  }
  function cancelEdit() {
    renderTasks(tasks, filterInput.value.trim().toLowerCase());
  }
}
