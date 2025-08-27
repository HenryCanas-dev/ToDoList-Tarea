import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from '../lib/api';


export function useTodos() {
const [todos, setTodos] = useState([]);
const [loading, setLoading] = useState(true);
const [error, setError] = useState(null);


const refresh = useCallback(async () => {
setLoading(true);
setError(null);
try {
const list = await api.getTodos();
list.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
setTodos(list);
} catch (e) {
setError(e.message || 'Error desconocido');
} finally {
setLoading(false);
}
}, []);


useEffect(() => {
refresh();
}, [refresh]);


const add = useCallback(async (text) => {
const newTodo = await api.addTodo(text);
setTodos((prev) => [newTodo, ...prev]);
}, []);


const toggle = useCallback(async (id) => {
const current = todos.find((t) => t.id === id);
if (!current) return;
const optimistic = { ...current, completed: !current.completed };
setTodos((prev) => prev.map((t) => (t.id === id ? optimistic : t)));
try {
await api.toggleTodo(id, optimistic.completed);
} catch (e) {
setError(e.message || 'No se pudo actualizar');
await refresh(); 
}
}, [todos, refresh]);


const remove = useCallback(async (id) => {
const snapshot = [...todos];
setTodos((prev) => prev.filter((t) => t.id !== id));
try {
await api.deleteTodo(id);
} catch (e) {
setError(e.message || 'No se pudo eliminar');
setTodos(snapshot); 
}
}, [todos]);


const stats = useMemo(() => {
const total = todos.length;
const done = todos.filter((t) => t.completed).length;
return { total, done, pending: total - done };
}, [todos]);


return { todos, loading, error, refresh, add, toggle, remove, stats };
}