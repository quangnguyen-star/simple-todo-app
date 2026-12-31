"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Todo = { id: number; title: string; done: boolean };

export default function HomePage() {
  const router = useRouter();
  const [todos, setTodos] = useState<Todo[]>([]);
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch("/api/todos")
      .then(async (res) => {
        if (res.status === 401) {
          router.replace("/login");
          return;
        }
        if (!res.ok) throw new Error();
        const data: Todo[] = await res.json();
        if (active) {
          setTodos(data);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not load your todos.");
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, [router]);

  async function call(url: string, init: RequestInit): Promise<Response | null> {
    setError("");
    try {
      const res = await fetch(url, init);
      if (res.status === 401) {
        router.replace("/login");
        return null;
      }
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(data?.error ?? "Something went wrong. Please try again.");
        return null;
      }
      return res;
    } catch {
      setError("Network error. Please try again.");
      return null;
    }
  }

  async function add(e: FormEvent) {
    e.preventDefault();
    const text = title.trim();
    if (!text) return;
    const res = await call("/api/todos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: text }),
    });
    if (!res) return;
    const created: Todo = await res.json();
    setTodos((prev) => [created, ...prev]);
    setTitle("");
  }

  async function toggle(todo: Todo) {
    const res = await call(`/api/todos/${todo.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ done: !todo.done }),
    });
    if (!res) return;
    setTodos((prev) => prev.map((t) => (t.id === todo.id ? { ...t, done: !todo.done } : t)));
  }

  async function remove(todo: Todo) {
    const res = await call(`/api/todos/${todo.id}`, { method: "DELETE" });
    if (!res) return;
    setTodos((prev) => prev.filter((t) => t.id !== todo.id));
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => null);
    router.replace("/login");
    router.refresh();
  }

  return (
    <main className="container">
      <div className="header">
        <h1>Todos</h1>
        <button type="button" onClick={logout}>
          Log out
        </button>
      </div>
      <div className="card">
        <form className="add-form" onSubmit={add}>
          <label htmlFor="new-todo" className="sr-only">
            New todo
          </label>
          <input
            id="new-todo"
            type="text"
            placeholder="What needs doing?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
          />
          <button type="submit" className="primary">
            Add
          </button>
        </form>
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}
        {loading ? (
          <p className="muted">Loading...</p>
        ) : todos.length === 0 ? (
          <p className="muted">No todos yet. Add your first one above.</p>
        ) : (
          <ul className="todo-list">
            {todos.map((todo) => (
              <li key={todo.id} className="todo-item" data-testid={`todo-${todo.id}`}>
                <input
                  type="checkbox"
                  checked={todo.done}
                  onChange={() => toggle(todo)}
                  aria-label={`Mark "${todo.title}" as done`}
                />
                <span className={todo.done ? "todo-title done" : "todo-title"}>{todo.title}</span>
                <button
                  type="button"
                  className="danger"
                  aria-label={`Delete "${todo.title}"`}
                  onClick={() => remove(todo)}
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </main>
  );
}
