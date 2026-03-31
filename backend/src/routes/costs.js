const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// ── Fixed Costs ──────────────────────────────────────────────────────────────

// GET /api/costs
router.get('/', async (req, res) => {
  const rows = await prisma.costItem.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(rows);
});

// POST /api/costs
router.post('/', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { cat, v1, v2, v3, v4, v5 } = req.body;
  const count = await prisma.costItem.count({ where: { tenantId: req.user.tenantId } });
  const row = await prisma.costItem.create({
    data: {
      tenantId: req.user.tenantId,
      cat: cat || 'Novo item',
      v1: Number(v1) || 0,
      v2: Number(v2) || 0,
      v3: Number(v3) || 0,
      v4: Number(v4) || 0,
      v5: Number(v5) || 0,
      sortOrder: count,
    },
  });
  res.status(201).json(row);
});

// PUT /api/costs/:id
router.put('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { cat, v1, v2, v3, v4, v5 } = req.body;
  const data = {};
  if (cat !== undefined) data.cat = cat;
  if (v1 !== undefined) data.v1 = Number(v1);
  if (v2 !== undefined) data.v2 = Number(v2);
  if (v3 !== undefined) data.v3 = Number(v3);
  if (v4 !== undefined) data.v4 = Number(v4);
  if (v5 !== undefined) data.v5 = Number(v5);
  try {
    const row = await prisma.costItem.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json(row);
  } catch {
    res.status(404).json({ error: 'Item não encontrado.' });
  }
});

// DELETE /api/costs/:id
router.delete('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  try {
    await prisma.costItem.delete({ where: { id: req.params.id, tenantId: req.user.tenantId } });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: 'Item não encontrado.' });
  }
});

// ── Pre-operational Costs ────────────────────────────────────────────────────

// GET /api/costs/preop
router.get('/preop', async (req, res) => {
  const rows = await prisma.preOpItem.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(rows);
});

// PUT /api/costs/preop/:id
router.put('/preop/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { item, custo, resp, obs } = req.body;
  const data = {};
  if (item !== undefined) data.item = item;
  if (custo !== undefined) data.custo = custo;
  if (resp !== undefined) data.resp = resp;
  if (obs !== undefined) data.obs = obs;
  try {
    const row = await prisma.preOpItem.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json(row);
  } catch {
    res.status(404).json({ error: 'Item não encontrado.' });
  }
});

module.exports = router;
