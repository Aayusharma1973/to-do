import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../style/addTask.css";

export default function AddTask() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const res = await fetch("http://localhost:3200/add-task", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ title, description }),
        credentials: "include",
      });

      if (!res.ok) {
        throw new Error("Failed to add task");
      }

      // Clear form
      setTitle("");
      setDescription("");

      // ✅ Redirect to task list
      navigate("/");

    } catch (error) {
      console.error(error);
      alert("Error adding task ❌");
    }
  };

  return (
    <div className="add-task-page">
      <form className="add-task-card" onSubmit={handleSubmit}>
        <h2>Add New Task</h2>

        <label>Title:</label>
        <input
          type="text"
          placeholder="Enter task title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label>Description:</label>
        <textarea
          placeholder="Enter task description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows="4"
          required
        />

        <button type="submit">Add Task</button>
      </form>
    </div>
  );
}
