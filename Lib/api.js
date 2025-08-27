const BASE_URL = import.meta.env.VITE_DB_URL; 


function assertBaseUrl() {
if (!BASE_URL) throw new Error("Falta VITE_DB_URL en .env.local");
}


export async function getTodos() {
assertBaseUrl();
const res = await fetch(`${BASE_URL}/todos.json`);
if (!res.ok) throw new Error('Error al obtener tareas');
const data = await res.json();
const obj = data || {};
return Object.entries(obj).map(([id, todo]) => ({ id, ...todo }));
}


export async function addTodo(text) {
assertBaseUrl();
const payload = { text, completed: false, createdAt: Date.now() };
const res = await fetch(`${BASE_URL}/todos.json`, {
method: 'POST',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify(payload),
});
if (!res.ok) throw new Error('Error al crear tarea');
const json = await res.json(); 
return { id: json.name, ...payload };
}


export async function toggleTodo(id, completed) {
assertBaseUrl();
const res = await fetch(`${BASE_URL}/todos/${id}.json`, {
method: 'PATCH',
headers: { 'Content-Type': 'application/json' },
body: JSON.stringify({ completed }),
});
if (!res.ok) throw new Error('Error al actualizar tarea');
}


export async function deleteTodo(id) {
assertBaseUrl();
const res = await fetch(`${BASE_URL}/todos/${id}.json`, { method: 'DELETE' });
if (!res.ok) throw new Error('Error al eliminar tarea');
}