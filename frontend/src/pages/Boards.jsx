import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Boards() {
  const [boards, setBoards] = useState([]);
  const [newBoardTitle, setNewBoardTitle] = useState("");
  const [loading, setLoading] = useState(true);

  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    fetchBoards();
  }, []);

  async function fetchBoards() {
    try {
      const res = await api.get("/boards");
      setBoards(res.data);
    } catch (err) {
      console.error("Failed to fetch boards", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateBoard(e) {
    e.preventDefault();
    if (!newBoardTitle.trim()) return;

    try {
      const res = await api.post("/boards", { title: newBoardTitle });
      setBoards([res.data, ...boards]);
      setNewBoardTitle("");
    } catch (err) {
      console.error("Failed to create board", err);
    }
  }

  async function handleDeleteBoard(id) {
    try {
      await api.delete(`/boards/${id}`);
      setBoards(boards.filter((b) => b.id !== id));
    } catch (err) {
      console.error("Failed to delete board", err);
    }
  }

  if (loading) return <p style={{ padding: "24px" }}>Loading boards...</p>;

  return (
    <div className="page">
      <div className="page-header">
        <h1>My Boards</h1>
        <div className="user-chip">
          <span>Hi, {user?.username}</span>
          <button className="btn btn-ghost" onClick={logout}>
            Log Out
          </button>
        </div>
      </div>

      <form onSubmit={handleCreateBoard} className="new-board-form">
        <input
          type="text"
          placeholder="New board title..."
          className="input"
          value={newBoardTitle}
          onChange={(e) => setNewBoardTitle(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Create Board
        </button>
      </form>

      {boards.length === 0 && (
        <p className="empty-state">No boards yet. Create your first one above!</p>
      )}

      <div className="board-grid">
        {boards.map((board) => (
          <div
            key={board.id}
            className="board-tile"
            onClick={() => navigate(`/boards/${board.id}`)}
          >
            <h3>{board.title}</h3>
            <button
              className="btn btn-danger"
              onClick={(e) => {
                e.stopPropagation();
                handleDeleteBoard(board.id);
              }}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}