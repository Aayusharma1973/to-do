import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "../style/updateTask.css"; // 👈 NEW CSS FILE

export default function UpdateTask() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");

  useEffect(() => {
    fetch(`http://localhost:3200/task/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setTitle(data.title);
        setDescription(data.description);
      });
  }, [id]);

  const handleUpdate = async (e) => {
    e.preventDefault();

    await fetch(`http://localhost:3200/update-task/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description }),
      credentials: "include",
    });

    navigate("/");
  };

  return (
    <div className="update-task-page">
      <form className="update-task-card" onSubmit={handleUpdate}>
        <h2>Update Task</h2>

        <label>Title</label>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <label>Description</label>
        <textarea
          rows="4"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          required
        />

        <button type="submit">Update Task</button>
      </form>
    </div>
  );
}
