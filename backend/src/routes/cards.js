import { Router } from "express";
import { PrismaClient } from "@prisma/client";
import { requireAuth } from "../middleware/auth.js";

const prisma = new PrismaClient();
const router = Router();

router.use(requireAuth);

async function verifyCardAccess(listId, userId) {
  const list = await prisma.list.findUnique({
    where: { id: listId },
    include: { board: true },
  });
  return list && list.board.userId === userId;
}

router.post("/", async (req, res) => {
  const { title, description, listId } = req.body;
  if (!title || !listId) {
    return res.status(400).json({ error: "title and listId are required" });
  }

  const owns = await verifyCardAccess(listId, req.userId);
  if (!owns) return res.status(403).json({ error: "Not your list" });

  const lastCard = await prisma.card.findFirst({
    where: { listId },
    orderBy: { position: "desc" },
  });
  const position = lastCard ? lastCard.position + 1 : 1;

  const card = await prisma.card.create({
    data: { title, description, listId, position },
  });
  res.status(201).json(card);
});

router.put("/:id", async (req, res) => {
  const { title, description, position, listId } = req.body;

  const card = await prisma.card.findUnique({ where: { id: req.params.id } });
  if (!card) return res.status(404).json({ error: "Card not found" });

  const targetListId = listId || card.listId;
  const owns = await verifyCardAccess(targetListId, req.userId);
  if (!owns) return res.status(403).json({ error: "Not your list" });

  const updated = await prisma.card.update({
    where: { id: req.params.id },
    data: {
      ...(title !== undefined && { title }),
      ...(description !== undefined && { description }),
      ...(position !== undefined && { position }),
      ...(listId !== undefined && { listId }),
    },
  });
  res.json(updated);
});

router.delete("/:id", async (req, res) => {
  const card = await prisma.card.findUnique({ where: { id: req.params.id } });
  if (!card) return res.status(404).json({ error: "Card not found" });

  const owns = await verifyCardAccess(card.listId, req.userId);
  if (!owns) return res.status(403).json({ error: "Not your list" });

  await prisma.card.delete({ where: { id: req.params.id } });
  res.status(204).send();
});

export default router;