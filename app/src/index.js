const express = require('express');

function createApp() {
  const app = express();
  app.use(express.json());

  const items = new Map();
  let nextId = 1;

  app.get('/health', (req, res) => {
    res.json({ status: 'ok', uptime: process.uptime() });
  });

  app.get('/items', (req, res) => {
    res.json([...items.values()]);
  });

  app.get('/items/:id', (req, res) => {
    const item = items.get(Number(req.params.id));
    if (!item) return res.status(404).json({ error: 'Item não encontrado' });
    return res.json(item);
  });

  app.post('/items', (req, res) => {
    const { name } = req.body || {};
    if (typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Campo "name" é obrigatório' });
    }
    const item = { id: nextId++, name: name.trim() };
    items.set(item.id, item);
    return res.status(201).json(item);
  });

  app.put('/items/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!items.has(id)) return res.status(404).json({ error: 'Item não encontrado' });
    const { name } = req.body || {};
    if (typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ error: 'Campo "name" é obrigatório' });
    }
    const item = { id, name: name.trim() };
    items.set(id, item);
    return res.json(item);
  });

  app.delete('/items/:id', (req, res) => {
    const id = Number(req.params.id);
    if (!items.delete(id)) return res.status(404).json({ error: 'Item não encontrado' });
    return res.status(204).end();
  });

  app.use((req, res) => {
    res.status(404).json({ error: 'Rota não encontrada' });
  });

  return app;
}

module.exports = { createApp };
