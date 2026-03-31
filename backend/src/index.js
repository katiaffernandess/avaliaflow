require('dotenv').config();
const express = require('express');
const cors = require('cors');

const app = express();

// ── Middleware ───────────────────────────────────────────────────────────────
app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  credentials: true,
}));
app.use(express.json());

// ── Routes ───────────────────────────────────────────────────────────────────
app.use('/api/auth',        require('./routes/auth'));
app.use('/api/users',       require('./routes/users'));
app.use('/api/config',      require('./routes/config'));
app.use('/api/mrr',         require('./routes/mrr'));
app.use('/api/cashflow',    require('./routes/cashflow'));
app.use('/api/costs',       require('./routes/costs'));
app.use('/api/ebitda',      require('./routes/ebitda'));
app.use('/api/team',        require('./routes/team'));
app.use('/api/timelines',   require('./routes/timelines'));
app.use('/api/risks',       require('./routes/risks'));
app.use('/api/prospection', require('./routes/prospection'));

// ── Health check ─────────────────────────────────────────────────────────────
app.get('/health', (req, res) => res.json({ status: 'ok', ts: new Date().toISOString() }));

// ── 404 ───────────────────────────────────────────────────────────────────────
app.use((req, res) => res.status(404).json({ error: 'Rota não encontrada.' }));

// ── Error handler ─────────────────────────────────────────────────────────────
app.use((err, req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno do servidor.' });
});

// ── Start ─────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`AvaliaFlow API rodando na porta ${PORT}`));
