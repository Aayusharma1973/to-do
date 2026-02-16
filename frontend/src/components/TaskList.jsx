import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/taskList.css";

export default function TaskList() {
  const [tasks, setTasks] = useState([]);
  const [selectedTasks, setSelectedTasks] = useState([]);
  const navigate = useNavigate();

  /* ================= FETCH TASKS ================= */
  const fetchTasks = async () => {
    try {
      const res = await fetch("http://localhost:3200/tasks", {
        credentials: "include", // ⭐ VERY IMPORTANT
      });

      if (!res.ok) {
        throw new Error("Unauthorized");
      }

      const data = await res.json();
      setTasks(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch tasks error:", error);
      setTasks([]);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  /* ================= SELECT TASKS ================= */
  const handleSelect = (id) => {
    setSelectedTasks((prev) =>
      prev.includes(id)
        ? prev.filter((taskId) => taskId !== id)
        : [...prev, id]
    );
  };

  const handleSelectAll = () => {
    if (selectedTasks.length === tasks.length) {
      setSelectedTasks([]);
    } else {
      setSelectedTasks(tasks.map((task) => task._id));
    }
  };

  /* ================= DELETE SINGLE ================= */
  const deleteTask = async (id) => {
    if (!window.confirm("Are you sure you want to delete this task?")) return;

    await fetch(`http://localhost:3200/delete-task/${id}`, {
      method: "DELETE",
      credentials: "include", // ⭐ REQUIRED
    });

    fetchTasks();
    setSelectedTasks((prev) => prev.filter((taskId) => taskId !== id));
  };

  /* ================= DELETE MULTIPLE ================= */
  const deleteSelectedTasks = async () => {
    if (selectedTasks.length === 0) return;
    if (!window.confirm("Delete selected tasks?")) return;

    await fetch("http://localhost:3200/delete-multiple", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include", // ⭐ REQUIRED
      body: JSON.stringify({ ids: selectedTasks }),
    });

    setSelectedTasks([]);
    fetchTasks();
  };

  /* ================= UI ================= */
  return (
    <div className="task-list-page">
      <h2 className="task-title">To Do List</h2>

      {selectedTasks.length > 0 && (
        <div style={{ textAlign: "right", marginBottom: "15px" }}>
          <button
            onClick={deleteSelectedTasks}
            style={{
              backgroundColor: "#dc2626",
              color: "white",
              border: "none",
              padding: "8px 16px",
              borderRadius: "6px",
              cursor: "pointer",
            }}
          >
            Delete Selected ({selectedTasks.length})
          </button>
        </div>
      )}

      <div className="task-table">
        {/* HEADER */}
        <div className="task-row header">
          <div className="checkbox-cell">
            <input
              type="checkbox"
              checked={
                tasks.length > 0 &&
                selectedTasks.length === tasks.length
              }
              onChange={handleSelectAll}
            />
          </div>
          <div>S.No</div>
          <div>Title</div>
          <div>Description</div>
          <div>Action</div>
        </div>

        {/* ROWS */}
        {tasks.map((task, index) => (
          <div className="task-row" key={task._id}>
            <div className="checkbox-cell">
              <input
                type="checkbox"
                checked={selectedTasks.includes(task._id)}
                onChange={() => handleSelect(task._id)}
              />
            </div>

            <div>{index + 1}</div>
            <div className="cell">{task.title}</div>
            <div className="cell">{task.description}</div>

            <div className="actions">
              <button
                className="delete-btn"
                onClick={() => deleteTask(task._id)}
              >
                Delete
              </button>

              <button
                className="update-btn"
                onClick={() => navigate(`/edit/${task._id}`)}
              >
                Update
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
