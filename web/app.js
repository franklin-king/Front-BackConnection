const API_BASE = window.API_BASE_URL || "";

const els = {
  form: document.getElementById("todo-form"),
  title: document.getElementById("todo-title"),
  list: document.getElementById("todo-list"),
  empty: document.getElementById("empty"),
  status: document.getElementById("status"),
  reload: document.getElementById("reload"),
  apiBase: document.getElementById("api-base"),
  healthLink: document.getElementById("health-link"),
  todosLink: document.getElementById("todos-link")
};

function apiUrl(path) {
  if (!API_BASE) return path;
  return `${API_BASE}${path}`;
}

function setStatus(text) {
  els.status.textContent = text || "";
}

function showEmpty(show) {
  els.empty.style.display = show ? "block" : "none";
}

async function requestJson(path, options) {
  const res = await fetch(apiUrl(path), {
    headers: { "Content-Type": "application/json" },
    ...options
  });

  if (res.status === 204) return null;

  const contentType = res.headers.get("content-type") || "";
  const data = contentType.includes("application/json") ? await res.json() : null;

  if (!res.ok) {
    const message = data?.error ? String(data.error) : `HTTP_${res.status}`;
    throw new Error(message);
  }

  return data;
}

function renderTodos(todos) {
  els.list.innerHTML = "";

  if (!Array.isArray(todos) || todos.length === 0) {
    showEmpty(true);
    return;
  }
  showEmpty(false);

  for (const todo of todos) {
    const li = document.createElement("li");
    li.className = "item";

    const left = document.createElement("div");
    left.className = "left";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = Boolean(todo.completed);
    checkbox.addEventListener("change", () => toggleTodo(todo.id, checkbox.checked));

    const title = document.createElement("div");
    title.className = `title${todo.completed ? " done" : ""}`;
    title.textContent = todo.title;

    left.appendChild(checkbox);
    left.appendChild(title);

    const actions = document.createElement("div");
    actions.className = "actions";

    const delBtn = document.createElement("button");
    delBtn.className = "small danger";
    delBtn.type = "button";
    delBtn.textContent = "删除";
    delBtn.addEventListener("click", () => deleteTodo(todo.id));

    actions.appendChild(delBtn);

    li.appendChild(left);
    li.appendChild(actions);
    els.list.appendChild(li);
  }
}

async function loadTodos() {
  setStatus("加载中...");
  try {
    const todos = await requestJson("/api/todos", { method: "GET" });
    renderTodos(todos);
    setStatus(`已加载 ${todos.length} 条`);
  } catch (err) {
    setStatus(`加载失败：${err.message}`);
    showEmpty(true);
  }
}

async function addTodo(title) {
  setStatus("添加中...");
  try {
    await requestJson("/api/todos", {
      method: "POST",
      body: JSON.stringify({ title })
    });
    await loadTodos();
  } catch (err) {
    setStatus(`添加失败：${err.message}`);
  }
}

async function toggleTodo(id, completed) {
  setStatus("更新中...");
  try {
    await requestJson(`/api/todos/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ completed })
    });
    await loadTodos();
  } catch (err) {
    setStatus(`更新失败：${err.message}`);
  }
}

async function deleteTodo(id) {
  setStatus("删除中...");
  try {
    await requestJson(`/api/todos/${id}`, { method: "DELETE" });
    await loadTodos();
  } catch (err) {
    setStatus(`删除失败：${err.message}`);
  }
}

els.form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const value = String(els.title.value || "").trim();
  if (!value) {
    setStatus("请输入内容");
    return;
  }
  els.title.value = "";
  await addTodo(value);
});

els.reload.addEventListener("click", () => {
  loadTodos();
});

els.apiBase.textContent = API_BASE || "(同源：直接请求 /api)";
els.healthLink.href = apiUrl("/api/health");
els.todosLink.href = apiUrl("/api/todos");

loadTodos();

