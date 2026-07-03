import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import {
  DndContext,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import api from "../api/axios";

export default function BoardView() {
  const { boardId } = useParams();
  const navigate = useNavigate();

  const [board, setBoard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newListTitle, setNewListTitle] = useState("");

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } })
  );

  useEffect(() => {
    fetchBoard();
  }, [boardId]);

  async function fetchBoard() {
    try {
      const res = await api.get(`/boards/${boardId}`);
      setBoard(res.data);
    } catch (err) {
      console.error("Failed to fetch board", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleCreateList(e) {
    e.preventDefault();
    if (!newListTitle.trim()) return;
    try {
      const res = await api.post("/lists", { title: newListTitle, boardId });
      setBoard({ ...board, lists: [...board.lists, { ...res.data, cards: [] }] });
      setNewListTitle("");
    } catch (err) {
      console.error("Failed to create list", err);
    }
  }

  async function handleCreateCard(listId, title) {
    try {
      const res = await api.post("/cards", { title, listId });
      setBoard({
        ...board,
        lists: board.lists.map((list) =>
          list.id === listId ? { ...list, cards: [...list.cards, res.data] } : list
        ),
      });
    } catch (err) {
      console.error("Failed to create card", err);
    }
  }

  async function handleDeleteList(listId) {
    try {
      await api.delete(`/lists/${listId}`);
      setBoard({ ...board, lists: board.lists.filter((l) => l.id !== listId) });
    } catch (err) {
      console.error("Failed to delete list", err);
    }
  }

  async function handleDeleteCard(listId, cardId) {
    try {
      await api.delete(`/cards/${cardId}`);
      setBoard({
        ...board,
        lists: board.lists.map((list) =>
          list.id === listId
            ? { ...list, cards: list.cards.filter((c) => c.id !== cardId) }
            : list
        ),
      });
    } catch (err) {
      console.error("Failed to delete card", err);
    }
  }

  function findListByCardId(cardId) {
    return board.lists.find((list) => list.cards.some((c) => c.id === cardId));
  }

  function handleDragEnd(event) {
    const { active, over } = event;
    if (!over) return;

    const activeCardId = active.id;
    const overId = over.id;

    if (activeCardId === overId) return;

    const sourceList = findListByCardId(activeCardId);
    if (!sourceList) return;

    let destList = board.lists.find((l) => l.id === overId);
    if (!destList) {
      destList = findListByCardId(overId);
    }
    if (!destList) return;

    if (sourceList.id === destList.id) {
      const oldIndex = sourceList.cards.findIndex((c) => c.id === activeCardId);
      const newIndex = sourceList.cards.findIndex((c) => c.id === overId);
      if (newIndex === -1) return;

      const reordered = arrayMove(sourceList.cards, oldIndex, newIndex);
      const newPosition = calculatePosition(reordered, newIndex);

      setBoard({
        ...board,
        lists: board.lists.map((l) =>
          l.id === sourceList.id ? { ...l, cards: reordered } : l
        ),
      });

      api.put(`/cards/${activeCardId}`, { position: newPosition }).catch((err) => {
        console.error("Failed to save new position", err);
        fetchBoard();
      });
    } else {
      const card = sourceList.cards.find((c) => c.id === activeCardId);
      const newCardsInDest = destList.cards.filter((c) => c.id !== activeCardId);
      const overIndex = newCardsInDest.findIndex((c) => c.id === overId);
      const insertAt = overIndex === -1 ? newCardsInDest.length : overIndex;

      newCardsInDest.splice(insertAt, 0, card);
      const newPosition = calculatePosition(newCardsInDest, insertAt);

      setBoard({
        ...board,
        lists: board.lists.map((l) => {
          if (l.id === sourceList.id) {
            return { ...l, cards: l.cards.filter((c) => c.id !== activeCardId) };
          }
          if (l.id === destList.id) {
            return { ...l, cards: newCardsInDest };
          }
          return l;
        }),
      });

      api
        .put(`/cards/${activeCardId}`, { listId: destList.id, position: newPosition })
        .catch((err) => {
          console.error("Failed to save card move", err);
          fetchBoard();
        });
    }
  }

  function calculatePosition(cardsInList, index) {
    const prev = cardsInList[index - 1];
    const next = cardsInList[index + 1];

    if (!prev && !next) return 1;
    if (!prev) return next.position - 1;
    if (!next) return prev.position + 1;
    return (prev.position + next.position) / 2;
  }

  if (loading) return <p style={{ padding: "24px" }}>Loading board...</p>;
  if (!board) return <p style={{ padding: "24px" }}>Board not found.</p>;

  return (
    <>
      <div className="brand">
        <span className="brand-dot"></span>
        Kanbanly
      </div>

      <div className="board-page">
        <button className="back-link" onClick={() => navigate("/boards")}>
          ← Back to Boards
        </button>

        <h1 className="board-title">{board.title}</h1>

        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
          <div className="lists-row">
          {board.lists.length === 0 && (
              <p className="empty-state" style={{ marginTop: "12px" }}>
                No lists yet — add your first one to get started!
              </p>
            )}
            {board.lists.map((list) => (
              <ListColumn
                key={list.id}
                list={list}
                onCreateCard={handleCreateCard}
                onDeleteList={handleDeleteList}
                onDeleteCard={handleDeleteCard}
              />
            ))}

            <form onSubmit={handleCreateList} className="new-list-form">
              <input
                type="text"
                placeholder="New list title..."
                className="input"
                value={newListTitle}
                onChange={(e) => setNewListTitle(e.target.value)}
              />
              <button type="submit" className="btn btn-ghost" style={{ width: "100%" }}>
                + Add List
              </button>
            </form>
          </div>
        </DndContext>
      </div>
    </>
  );
}

function ListColumn({ list, onCreateCard, onDeleteList, onDeleteCard }) {
  const [newCardTitle, setNewCardTitle] = useState("");
  const cardIds = list.cards.map((c) => c.id);

  function handleSubmit(e) {
    e.preventDefault();
    if (!newCardTitle.trim()) return;
    onCreateCard(list.id, newCardTitle);
    setNewCardTitle("");
  }

  return (
    <div className="list-column">
      <div className="list-header">
        <h3>
          {list.title} <span className="card-count">· {list.cards.length}</span>
        </h3>
        <button className="btn btn-danger" onClick={() => onDeleteList(list.id)}>
          Delete
        </button>
      </div>

      <SortableContext items={cardIds} strategy={verticalListSortingStrategy}>
        {list.cards.length === 0 && (
          <p className="list-empty">No cards yet</p>
        )}
        {list.cards.map((card) => (
          <SortableCard
            key={card.id}
            card={card}
            onDelete={() => onDeleteCard(list.id, card.id)}
          />
        ))}
      </SortableContext>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="+ Add card"
          className="add-card-input"
          value={newCardTitle}
          onChange={(e) => setNewCardTitle(e.target.value)}
        />
      </form>
    </div>
  );
}

function SortableCard({ card, onDelete }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: card.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`card-item ${isDragging ? "dragging" : ""}`}
    >
      <span>{card.title}</span>
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        ✕
      </button>
    </div>
  );
}