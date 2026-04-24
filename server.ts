import dotenv from "dotenv";
dotenv.config();

import express, { Request, Response, NextFunction } from 'express';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';
import Database from 'better-sqlite3';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { aiMiddleware, AIRequest } from './src/middleware/aiRouter.middleware';
import { AIResponse } from './src/services/ai/ai.interface';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const GEMINI_API_KEY = process.env['GEMINI_API_KEY'] || '';
// Angular output is in dist/app/browser
const browserDistFolder = join(__dirname, 'dist/app/browser');
const db = new Database('todo.db');
const JWT_SECRET = process.env['JWT_SECRET'] || 'dev-secret';
const AI_PROVIDER = process.env['AI_PROVIDER'] || 'gemini';

interface AuthRequest extends Request {
  user?: { id: number; email: string };
}

// Initialize Database
db.exec(`
  DROP TABLE IF EXISTS tasks;
  DROP TABLE IF EXISTS agents;
  DROP TABLE IF EXISTS users;
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE,
    password TEXT
  );
  CREATE TABLE IF NOT EXISTS agents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    name TEXT,
    description TEXT,
    prompt TEXT,
    FOREIGN KEY(userId) REFERENCES users(id)
  );
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER,
    agentId INTEGER,
    title TEXT,
    description TEXT,
    priority TEXT,
    category TEXT,
    deadline TEXT,
    completed INTEGER DEFAULT 0,
    sortOrder INTEGER,
    FOREIGN KEY(userId) REFERENCES users(id),
    FOREIGN KEY(agentId) REFERENCES agents(id)
  );
`);

const app = express();
app.use(express.json());

// Auth Middleware
const authenticateToken = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) {
    res.sendStatus(401);
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      res.sendStatus(403);
      return;
    }
    req.user = user as { id: number; email: string };
    next();
  });
};

// --- AUTH API ---
app.post('/api/auth/register', (req: Request, res: Response) => {
  const { email, password } = req.body;
  const hashedPassword = bcrypt.hashSync(password, 10);
  try {
    const info = db.prepare('INSERT INTO users (email, password) VALUES (?, ?)').run(email, hashedPassword);
    res.json({ id: info.lastInsertRowid });
  } catch {
    res.status(400).json({ error: 'User already exists' });
  }
});

app.post('/api/auth/login', (req: Request, res: Response) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email) as { id: number; email: string; password?: string } | undefined;
  if (user && user.password && bcrypt.compareSync(password, user.password)) {
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
    res.json({ token, user: { id: user.id, email: user.email } });
  } else {
    res.status(401).json({ error: 'Invalid credentials' });
  }
});

// --- AGENTS API ---
app.get('/api/agents', authenticateToken, (req: AuthRequest, res: Response) => {
  const agents = db.prepare('SELECT * FROM agents WHERE userId = ?').all(req.user!.id);
  res.json(agents);
});

app.post('/api/agents', authenticateToken, (req: AuthRequest, res: Response) => {
  const { name, description, prompt } = req.body;
  const info = db.prepare('INSERT INTO agents (userId, name, description, prompt) VALUES (?, ?, ?, ?)').run(req.user!.id, name, description, prompt);
  res.json({ id: info.lastInsertRowid });
});

app.put('/api/agents/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const { name, description, prompt } = req.body;
  db.prepare('UPDATE agents SET name = ?, description = ?, prompt = ? WHERE id = ? AND userId = ?').run(name, description, prompt, req.params['id'], req.user!.id);
  res.json({ success: true });
});

app.delete('/api/agents/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  db.prepare('DELETE FROM agents WHERE id = ? AND userId = ?').run(req.params['id'], req.user!.id);
  res.json({ success: true });
});

// --- TASKS API ---
app.get('/api/tasks', authenticateToken, (req: AuthRequest, res: Response) => {
  const tasks = db.prepare('SELECT * FROM tasks WHERE userId = ? ORDER BY sortOrder ASC').all(req.user!.id);
  res.json(tasks);
});

app.post('/api/tasks', authenticateToken, (req: AuthRequest, res: Response) => {
  const { agentId, title, description, priority, category, deadline, sortOrder } = req.body;
  const info = db.prepare('INSERT INTO tasks (userId, agentId, title, description, priority, category, deadline, sortOrder) VALUES (?, ?, ?, ?, ?, ?, ?, ?)').run(req.user!.id, agentId, title, description, priority, category, deadline, sortOrder || 0);
  res.json({ id: info.lastInsertRowid });
});

app.put('/api/tasks/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  const { title, description, priority, category, deadline, completed, sortOrder } = req.body;
  db.prepare('UPDATE tasks SET title = ?, description = ?, priority = ?, category = ?, deadline = ?, completed = ?, sortOrder = ? WHERE id = ? AND userId = ?')
    .run(title, description, priority, category, deadline, completed ? 1 : 0, sortOrder, req.params['id'], req.user!.id);
  res.json({ success: true });
});

app.delete('/api/tasks/:id', authenticateToken, (req: AuthRequest, res: Response) => {
  db.prepare('DELETE FROM tasks WHERE id = ? AND userId = ?').run(req.params['id'], req.user!.id);
  res.json({ success: true });
});

// --- AI API ---
app.post('/api/ai/generate', authenticateToken, aiMiddleware, async (req: AIRequest, res: Response): Promise<void> => {
  try {
    const { prompt, options } = req.body;
    
    if (!prompt) {
      res.status(400).json({ success: false, provider: 'unknown', error: 'Prompt is required' });
      return;
    }

    const provider = req.aiProvider!;
    const text = await provider.generateText(prompt, options);

    const response: AIResponse = {
      success: true,
      provider: provider.providerName,
      data: { text }
    };

    res.json(response);
  } catch (error: any) {
    console.error('[AI Controller] Error generation:', error);
    const response: AIResponse = {
      success: false,
      provider: req.aiProvider?.providerName || ('unknown' as any),
      error: error.message || 'Error generating AI response'
    };
    res.status(500).json(response);
  }
});

// --- STATIC FRONTEND ---
app.use(express.static(browserDistFolder));

// SPA fallback
app.use((req, res) => {
  res.sendFile(join(browserDistFolder, 'index.html'));
});

const port = process.env['PORT'] || 3000;
app.listen(port, "0.0.0.0", () => {
  console.log(`Server running on http://localhost:${port}`);
});
