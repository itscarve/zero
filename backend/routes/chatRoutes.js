const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const authMiddleware = require('../middleware/auth');

// Get private messages between users
router.get('/messages/:userId', authMiddleware, async (req, res) => {
  try {
    const messages = await prisma.message.findMany({
      where: {
        OR: [
          { senderId: req.user.id, receiverId: parseInt(req.params.userId) },
          { senderId: parseInt(req.params.userId), receiverId: req.user.id }
        ],
        chatType: 'PRIVATE'
      },
      orderBy: { createdAt: 'asc' }
    });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Errore nel recupero messaggi' });
  }
});

// Search users by nickname
router.get('/search', authMiddleware, async (req, res) => {
  const { q } = req.query;
  
  try {
    const users = await prisma.user.findMany({
      where: {
        nickname: {
          contains: q,
          mode: 'insensitive'
        },
        NOT: { id: req.user.id }
      },
      take: 10
    });
    res.json(users);
  } catch (error) {
    res.status(500).json({ error: 'Errore nella ricerca' });
  }
});

module.exports = router;