import { useState, useEffect } from "react";

const DB_URL = import.meta.env.VITE_DB_URL;

function App() {
  const [text, setText] = useState("");
  const [todos, setTodos] = useState([]);
  const [stats, setStats] = useState({ total: 0, done: 0, pending: 0 });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // GET to-dos ----------------
  const fetchTodos = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${DB_URL}/todos.json`);
      const data = await res.json();
      if (data) {
        const arr = Object.entries(data).map(([id, value]) => ({ id, ...value }));
        setTodos(arr);
        const done = arr.filter((t) => t.completed).length;
        setStats({ total: arr.length, done, pending: arr.length - done });
      } else {
        setTodos([]);
        setStats({ total: 0, done: 0, pending: 0 });
      }
    } catch (err) {
      setError("Error cargando tareas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTodos();
  }, []);

  // POST nueva tarea ----------------
  const onSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;

    const newTodo = { text, completed: false };

    try {
      const res = await fetch(`${DB_URL}/todos.json`, {
        method: "POST",
        body: JSON.stringify(newTodo),
        headers: { "Content-Type": "application/json" },
      });

      if (!res.ok) throw new Error("Error al agregar tarea");

      setText("");
      fetchTodos();
    } catch (err) {
      setError("No se pudo agregar la tarea");
    }
  };

  //  PATCH toggle ----------------
  const toggle = async (id) => {
    const todo = todos.find((t) => t.id === id);
    try {
      await fetch(`${DB_URL}/todos/${id}.json`, {
        method: "PATCH",
        body: JSON.stringify({ completed: !todo.completed }),
        headers: { "Content-Type": "application/json" },
      });
      fetchTodos();
    } catch (err) {
      setError("No se pudo actualizar la tarea");
    }
  };

  // DELETE ----------------
  const remove = async (id) => {
    try {
      await fetch(`${DB_URL}/todos/${id}.json`, { method: "DELETE" });
      fetchTodos();
    } catch (err) {
      setError("No se pudo eliminar la tarea");
    }
  };

  //JSX ----------------
  return (
    <div className="app">
      <form onSubmit={onSubmit} className="card form">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Escribe una tarea..."
          aria-label="Nueva tarea"
        />
        <button type="submit">Agregar</button>
      </form>

      <section className="stats">
        <span>Total: {stats.total}</span>
        <span>Completadas: {stats.done}</span>
        <span>Pendientes: {stats.pending}</span>
      </section>

      {error && <div className="alert">{error}</div>}

      <section className="card">
        {loading ? (
          <p>Cargando…</p>
        ) : todos.length === 0 ? (
          <p>No hay tareas todavía. ¡Agrega la primera! ✨</p>
        ) : (
          <ul className="list">
            {todos.map((t) => (
              <li key={t.id} className={t.completed ? "done" : ""}>
                <label>
                  <input
                    type="checkbox"
                    checked={t.completed}
                    onChange={() => toggle(t.id)}
                  />
                  <span>{t.text}</span>
                </label>
                <button
                  className="danger"
                  onClick={() => remove(t.id)}
                  aria-label={`Eliminar ${t.text}`}
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer>
        <small>
          Endpoints usados: <code>GET /todos.json</code> y <code>POST /todos.json</code> (también PATCH/DELETE).
        </small>
      </footer>
    </div>
  );
}

export default App;

import './app.css';
