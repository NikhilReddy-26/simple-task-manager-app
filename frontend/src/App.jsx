import { useEffect, useState } from "react";

const API_BASE_URL = "http://127.0.0.1:5000";

function App() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [pendingTasks, setPendingTasks] = useState([]);
  const [completedTasks, setCompletedTasks] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function fetchTasks() {
    try {
      const [pendingRes, completedRes] = await Promise.all([
        fetch(`${API_BASE_URL}/tasks?status=pending`),
        fetch(`${API_BASE_URL}/tasks?status=completed`),
      ]);

      if (!pendingRes.ok || !completedRes.ok) {
        throw new Error("Could not load tasks");
      }

      const pendingData = await pendingRes.json();
      const completedData = await completedRes.json();
      setPendingTasks(pendingData);
      setCompletedTasks(completedData);
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    fetchTasks();
  }, []);

  async function handleAddTask(event) {
    event.preventDefault();
    setError("");

    if (!title.trim()) {
      setError("Title is required.");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/tasks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
        }),
      });

      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || "Could not add task");
      }

      setTitle("");
      setDescription("");
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleCompleteTask(taskId) {
    setError("");
    try {
      const response = await fetch(`${API_BASE_URL}/tasks/${taskId}/complete`, {
        method: "PUT",
      });
      if (!response.ok) {
        throw new Error("Could not mark task as completed");
      }
      await fetchTasks();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container">
      <h1>Simple Task Manager</h1>

      <form className="task-form" onSubmit={handleAddTask}>
        <input
          type="text"
          placeholder="Task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <textarea
          placeholder="Task description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={3}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Adding..." : "Add Task"}
        </button>
      </form>

      {error ? <p className="error">{error}</p> : null}

      <div className="columns">
        <section>
          <h2>Pending Tasks</h2>
          {pendingTasks.length === 0 ? (
            <p>No pending tasks.</p>
          ) : (
            <ul>
              {pendingTasks.map((task) => (
                <li key={task.id}>
                  <strong>{task.title}</strong>
                  <p>{task.description || "No description"}</p>
                  <button onClick={() => handleCompleteTask(task.id)}>
                    Mark Completed
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2>Completed Tasks</h2>
          {completedTasks.length === 0 ? (
            <p>No completed tasks.</p>
          ) : (
            <ul>
              {completedTasks.map((task) => (
                <li key={task.id}>
                  <strong>{task.title}</strong>
                  <p>{task.description || "No description"}</p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
