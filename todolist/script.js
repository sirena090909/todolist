// API: https://jsonplaceholder.typicode.com/todos
// We use real API data but replace ugly lorem titles
// with nice English task titles when showing them.

const API_URL = "https://jsonplaceholder.typicode.com/todos";
const STORE_KEY = "todo:items";
const THEME_KEY = "todo:theme";

const loadBtn = document.getElementById("load-btn");
const clearBtn = document.getElementById("clear-btn");
const addForm = document.getElementById("add-form");
const newTodoInput = document.getElementById("new-todo-input");
const todoList = document.getElementById("todo-list");
const statusEl = document.getElementById("status");
const errorEl = document.getElementById("error");
const progressBar = document.getElementById("progress-bar");
const themeBtn = document.getElementById("theme-btn");
const tabButtons = document.querySelectorAll(".tab");

let localTodos = []; // what we display on the page: { uid, title, completed }
let currentFilter = "all";
let editingUid = null;

// Nice English titles to replace API titles
const niceTitles = [
  "Read a book",
  "Do homework",
  "Practice English",
  "Go for a walk",
  "Call a friend",
  "Clean the room",
  "Write some code",
  "Learn JavaScript",
  "Do a workout",
  "Plan tomorrow"
];

function setStatus(text) {
  statusEl.textContent = text;
}

function showError(text) {
  errorEl.textContent = text;
}

function clearError() {
  errorEl.textContent = "";
}

// the API gives every fake new todo the same id, so we make our own id
function makeUid() {
  return "t" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

// ---------- new function 1: save / restore from localStorage ----------

function saveTodos() {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(localTodos));
  } catch (e) {
    console.error(e);
  }
}

function restoreTodos() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE_KEY));
    if (Array.isArray(saved)) {
      localTodos = saved;
    }
  } catch (e) {
    localTodos = [];
  }
}

// ---------- new function 2: filter (all / active / done) ----------

function filterTodos(filter) {
  currentFilter = filter;
  tabButtons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.filter === filter)));
  renderTodos();
}

function matchesFilter(todo) {
  if (currentFilter === "active") return !todo.completed;
  if (currentFilter === "done") return !!todo.completed;
  return true;
}

function updateCounts() {
  const done = localTodos.filter((t) => t.completed).length;
  document.getElementById("count-all").textContent = localTodos.length;
  document.getElementById("count-active").textContent = localTodos.length - done;
  document.getElementById("count-done").textContent = done;
  clearBtn.disabled = done === 0;
  const percent = localTodos.length ? Math.round((done / localTodos.length) * 100) : 0;
  progressBar.style.width = percent + "%";
  return { done, percent };
}

// Render todo array into <ul>
function renderTodos() {
  todoList.innerHTML = "";
  const { done, percent } = updateCounts();

  if (!localTodos.length) {
    setStatus("No todos yet. Add one above or load some from the API.");
    return;
  }

  setStatus("Total todos: " + localTodos.length + " · " + done + " done (" + percent + "%)");

  const visible = localTodos.filter(matchesFilter);

  if (!visible.length) {
    const empty = document.createElement("li");
    empty.className = "empty";
    empty.textContent = "Nothing in this view.";
    todoList.appendChild(empty);
    return;
  }

  visible.forEach((todo) => {
    const li = document.createElement("li");
    li.className = "todo" + (todo.completed ? " done" : "");
    li.dataset.uid = todo.uid;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = !!todo.completed;
    checkbox.setAttribute("aria-label", "Mark done: " + todo.title);

    // just change local state (no PATCH to API for simplicity)
    checkbox.addEventListener("change", () => {
      todo.completed = checkbox.checked;
      saveTodos();
      renderTodos();
    });
    li.appendChild(checkbox);

    if (editingUid === todo.uid) {
      const input = document.createElement("input");
      input.type = "text";
      input.className = "edit-input";
      input.value = todo.title;
      input.setAttribute("aria-label", "Edit todo title");
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") editTodo(todo.uid, input.value);
        if (e.key === "Escape") editTodo(todo.uid, null);
      });
      input.addEventListener("blur", () => editTodo(todo.uid, input.value));
      li.appendChild(input);
      todoList.appendChild(li);
      input.focus();
      input.select();
      return;
    }

    const span = document.createElement("span");
    span.className = "todo-title";
    span.textContent = todo.title;
    span.title = "Double-click to edit";
    span.addEventListener("dblclick", () => startEdit(todo.uid));

    const editBtn = document.createElement("button");
    editBtn.type = "button";
    editBtn.className = "btn";
    editBtn.textContent = "Edit";
    editBtn.addEventListener("click", () => startEdit(todo.uid));

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-danger";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteTodo(todo.uid));

    li.append(span, editBtn, delBtn);
    todoList.appendChild(li);
  });
}

// ---------- new function 3: edit a todo title ----------

function startEdit(uid) {
  editingUid = uid;
  renderTodos();
}

// newTitle === null means "cancel"
function editTodo(uid, newTitle) {
  if (editingUid !== uid) return; // already finished (blur after Enter)
  editingUid = null;

  const todo = localTodos.find((t) => t.uid === uid);
  const title = newTitle === null ? "" : newTitle.trim();
  if (todo && title && title !== todo.title) {
    todo.title = title;
    saveTodos();
  }
  renderTodos();
}

// ---------- new function 4: delete one todo ----------

function deleteTodo(uid) {
  localTodos = localTodos.filter((t) => t.uid !== uid);
  saveTodos();
  renderTodos();
}

// ---------- new function 5: clear completed ----------

function clearCompleted() {
  const done = localTodos.filter((t) => t.completed).length;
  if (!done) return;
  if (!confirm("Remove " + done + " completed todo" + (done === 1 ? "" : "s") + "?")) return;
  localTodos = localTodos.filter((t) => !t.completed);
  saveTodos();
  renderTodos();
}

// ---------- API ----------

// Load todos from API (GET)
async function loadTodos() {
  if (localTodos.length && !confirm("Replace your current list with todos from the API?")) {
    return;
  }

  clearError();
  setStatus("Loading todos from API...");
  todoList.innerHTML = "";

  try {
    const res = await fetch(API_URL + "?_limit=10");

    if (!res.ok) {
      throw new Error("Network error: " + res.status);
    }

    const data = await res.json();
    // data = [{ userId, id, title, completed }, ...]

    // Replace API titles with our nice English titles
    localTodos = data.map((todo, index) => ({
      uid: makeUid(),
      title: niceTitles[index % niceTitles.length],
      completed: !!todo.completed
    }));

    saveTodos();
    renderTodos();
  } catch (err) {
    console.error(err);
    showError("Failed to load todos from API. Check your connection and try again.");
    renderTodos();
  }
}

// Add new todo (POST)
async function addTodo() {
  clearError();
  const title = newTodoInput.value.trim();

  if (!title) {
    showError("Please enter todo title.");
    return;
  }

  setStatus("Sending new todo to API...");

  const newTodo = {
    title: title,
    completed: false,
    userId: 1
  };

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(newTodo)
    });

    if (!res.ok) {
      throw new Error("Network error: " + res.status);
    }

    await res.json(); // fake API echo; we keep our own unique id
    localTodos.unshift({ uid: makeUid(), title: title, completed: false });
    saveTodos();
    renderTodos();

    newTodoInput.value = "";
  } catch (err) {
    console.error(err);
    showError("Failed to send new todo to API.");
    renderTodos();
  }
}

// ---------- theme ----------

function toggleTheme() {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  document.documentElement.dataset.theme = next;
  try {
    localStorage.setItem(THEME_KEY, next);
  } catch (e) {}
  themeBtn.textContent = next === "dark" ? "Light mode" : "Dark mode";
}

// ---------- event listeners ----------

loadBtn.addEventListener("click", loadTodos);
clearBtn.addEventListener("click", clearCompleted);
themeBtn.addEventListener("click", toggleTheme);
addForm.addEventListener("submit", (e) => {
  e.preventDefault();
  addTodo();
});
tabButtons.forEach((b) => b.addEventListener("click", () => filterTodos(b.dataset.filter)));

// ---------- start ----------

themeBtn.textContent = document.documentElement.dataset.theme === "dark" ? "Light mode" : "Dark mode";
restoreTodos();
renderTodos();
