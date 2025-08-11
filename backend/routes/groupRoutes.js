const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const authMiddleware = require('../middleware/auth');

// Create new group
router.post('/', authMiddleware, async (req, res) => {
  const { name, handle, type, description } = req.body;
  
  try {
    const group = await prisma.group.create({
      data: {
        name,
        handle,
        type,
        description,
        ownerId: req.user.id,
        inviteLink: type === 'PRIVATE' ? generateInviteLink() : null
      }
    });
    
    // Add creator as admin
    await prisma.groupMember.create({
      data: {
        groupId: group.id,
        userId: req.user.id,
        role: 'ADMIN'
      }
    });
    
    res.status(201).json(group);
  } catch (error) {
    res.status(400).json({ error: 'Creazione gruppo fallita' });
  }
});

// Join group via invite link
router.post('/join/:token', authMiddleware, async (req, res) => {
  const token = req.params.token;
  
  try {
    const group = await prisma.group.findFirst({
      where: { inviteLink: token }
    });
    
    if (!group) {
      return res.status(404).json({ error: 'Link non valido' });
    }
    
    const existingMember = await prisma.groupMember.findFirst({
      where: {
        groupId: group.id,
        userId: req.user.id
      }
    });
    
    if (existingMember) {
      return res.status(400).json({ error: 'Sei già membro' });
    }
    
    await prisma.groupMember.create({
      data: {
        groupId: group.id,
        userId: req.user.id,
        role: 'MEMBER'
      }
    });
    
    res.json({ success: true, group });
  } catch (error) {
    res.status(500).json({ error: 'Errore nel join' });
  }
});

// Get public groups for Explore
router.get('/public', async (req, res) => {
  try {
    const groups = await prisma.group.findMany({
      where: { type: 'PUBLIC' },
      include: { _count: { select: { members: true } } },
      take: 20
    });
    res.json(groups);
  } catch (error) {
    res.status(500).json({ error: 'Errore nel recupero gruppi' });
  }
});

function generateInviteLink() {
  return [...Array(16)].map(() => 
    Math.random().toString(36)[2]).join('');
}

module.exports = router;