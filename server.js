require('dotenv').config();
const express = require('express');
const cors = require('cors');
const http = require('http');
const socketIo = require('socket.io');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Configurazione database SQLite (senza Docker)
const prisma = new PrismaClient({
  datasources: {
    db: {
      url: "file:./dev.db" // SQLite locale
    }
  }
});

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "http://localhost:127.0.0.1",
    methods: ["GET", "POST"]
  }
});

// Middleware
app.use(cors());
app.use(express.json());

// Routes semplificate
app.post('/api/register', async (req, res) => {
  const { nickname, email, password } = req.body;
  const hashedPassword = await bcrypt.hash(password, 10);
  
  try {
    const user = await prisma.user.create({
      data: { nickname, email, password: hashedPassword }
    });
    const token = jwt.sign({ userId: user.id }, 'your-secret-key', { expiresIn: '7d' });
    res.json({ token, user });
  } catch (error) {
    res.status(400).json({ error: 'Registration failed' });
  }
});

app.post('/api/login', async (req, res) => {
  const { nickname, password } = req.body;
  const user = await prisma.user.findUnique({ where: { nickname } });
  
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign({ userId: user.id }, 'your-secret-key', { expiresIn: '7d' });
  res.json({ token, user });
});

// WebSocket
io.on('connection', (socket) => {
  socket.on('privateMessage', (data) => {
    io.emit('newMessage', data); // Broadcast semplice
  });
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
  initializeDatabase();
});

async function initializeDatabase() {
  await prisma.$connect();
  console.log('Database connected!');
  
  // Crea un utente demo se non esiste
  const demoUser = await prisma.user.findUnique({ where: { nickname: 'demo' } });
  if (!demoUser) {
    await prisma.user.create({
      data: {
        nickname: 'demo',
        email: 'demo@zero.app',
        password: await bcrypt.hash('demo123', 10)
      }
    });
    console.log('Created demo user: demo / demo123');
  }
}