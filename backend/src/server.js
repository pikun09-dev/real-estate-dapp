import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { db } from './db.js';
import { authMiddleware, createToken, requireRole } from './auth.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (_req, res) => res.json({ ok: true }));

app.post('/auth/login', async (req, res) => {
  const { email, password } = req.body;
  const user = db.data.users.find((u) => u.email === email && u.password === password);

  if (!user) {
    return res.status(401).json({ message: 'Invalid credentials' });
  }

  const token = createToken(user);
  return res.json({ token, user: { id: user.id, email: user.email, role: user.role } });
});

app.get('/properties', async (_req, res) => {
  return res.json(db.data.properties);
});

app.post('/properties', authMiddleware, requireRole('admin'), async (req, res) => {
  const { title, description, imageUrl, location, priceEth } = req.body;

  const newProperty = {
    id: db.data.properties.length + 1,
    title,
    description,
    imageUrl,
    location,
    priceEth,
    createdAt: new Date().toISOString()
  };

  db.data.properties.push(newProperty);
  await db.write();

  return res.status(201).json(newProperty);
});

const port = Number(process.env.PORT || 4000);
app.listen(port, () => {
  console.log(`Backend running on http://localhost:${port}`);
});
