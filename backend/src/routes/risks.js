const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/risks
router.get('/', async (req, res) => {
  const rows = await prisma.risk.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(rows);
});

// POST /api/risks
router.post('/', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { cat, desc, planb, sev } = req.body;
  if (!desc) return res.status(400).json({ error: 'desc é obrigatório.' });
  const count = await prisma.risk.count({ where: { tenantId: req.user.tenantId } });
  const row = await prisma.risk.create({
    data: {
      tenantId: req.user.tenantId,
      cat: cat || 'OUTRO',
      desc,
      planb: planb || '',
      sev: sev || 'medio',
      sortOrder: count,
    },
  });
  res.status(201).json(row);
});

// PUT /api/risks/:id
router.put('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { cat, desc, planb, sev } = req.body;
  const data = {};
  if (cat !== undefined) data.cat = cat;
  if (desc !== undefined) data.desc = desc;
  if (planb !== undefined) data.planb = planb;
  if (sev !== undefined) data.sev = sev;
  try {
    const row = await prisma.risk.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json(row);
  } catch {
    res.status(404).json({ error: 'Risco não encontrado.' });
  }
});

// DELETE /api/risks/:id
router.delete('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  try {
    await prisma.risk.delete({ where: { id: req.params.id, tenantId: req.user.tenantId } });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: 'Risco não encontrado.' });
  }
});

module.exports = router;
