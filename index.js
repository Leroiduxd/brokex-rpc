import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import morgan from 'morgan';

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' }));
app.use(morgan('tiny'));

const NODE_URL = process.env.NODE_URL || 'http://127.0.0.1:8545'; // ton full node
const PORT = process.env.PORT || 3003;

// Proxy JSON-RPC
app.post('/', async (req, res) => {
  try {
    const upstream = await fetch(NODE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(req.body),
    });
    const data = await upstream.json();
    res.status(upstream.status).json(data);
  } catch (err) {
    console.error('RPC error:', err?.message || err);
    res.status(502).json({ error: 'upstream error' });
  }
});

// Healthcheck
app.get('/', (_req, res) => {
  res.json({ status: 'ok', upstream: NODE_URL });
});

app.listen(PORT, () => {
  console.log(`RPC proxy listening on http://0.0.0.0:${PORT}`);
});
