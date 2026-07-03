import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth } from "../middleware/auth.js";

const prisma = new PrismaClient();
const router = Router();

router.use(requireAuth);

async function verifyBoardOwnership(boardId, userId) {
  const board = await prisma.board.findFirst({ where: { id: boardId, userId } });
  return !!board;
}

router.post("/", async (req, res) => {
  const { title, boardId } = req.body;
  if (!title || !boardId) {
    return res.status(400).json({ error: "title and boardId are required" });
  }

  const owns = await verifyBoardOwnership(boardId, req.userId);
  if (!owns) return res.status(403).json({ error: "Not your board" });

  const lastList = await prisma.list.findFirst({
    where: { boardId },
    orderBy: { position: "desc" },
  });
  const position = lastList ? lastList.position + 1 : 1;

  const list = await prisma.list.create({
    data: { title, boardId, position },
  });
  res.status(201).json(list);
});

router.put("/:id", async (req, res) => {
  const { title, position } = req.body;

  const list = await prisma.list.findUnique({ where: { id: req.params.id } });
  if (!list) return res.status(404).json({ error: "List not found" });

  const owns = await verifyBoardOwnership(list.boardId, req.userId);
  if (!owns) return res.status(403).json({ error: "Not your board" });

  const updated = await prisma.list.update({
    where: { id: req.params.id },
    data: {
      ...(title !== undefined && { title }),
      ...(position !== undefined && { position }),
    },
  });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const list = await prisma.list.findUnique({ where: { id: req.params.id } });
  if (!list) return res.status(404).json({ error: "List not found" });

  const owns = await verifyBoardOwnership(list.boardId, req.userId);
  if (!owns) return res.status(403).json({ error: "Not your board" });

  await prisma.list.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;