import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth } from "../middleware/auth.js";

const prisma = new PrismaClient();
const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  const boards = await prisma.board.findMany({
    where: { userId: req.userId },
    orderBy: { createdAt: "desc" },
  });
  res.json(boards);
});

router.get("/:id", async (req, res) => {
  const board = await prisma.board.findFirst({
    where: { id: req.params.id, userId: req.userId },
    include: {
      lists: {
        orderBy: { position: "asc" },
        include: {
          cards: { orderBy: { position: "asc" } },
        },
      },
    },
  });

  if (!board) return res.status(404).json({ error: "Board not found" });
  res.json(board);
});

router.post("/", async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "title is required" });

  const board = await prisma.board.create({
    data: { title, userId: req.userId },
  });
  res.status(201).json(board);
});

router.delete("/:id", async (req, res) => {
  const board = await prisma.board.findFirst({
    where: { id: req.params.id, userId: req.userId },
  });
  if (!board) return res.status(404).json({ error: "Board not found" });

  await prisma.board.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;