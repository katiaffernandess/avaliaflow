const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/cashflow
router.get('/', async (req, res) => {
  const rows = await prisma.cashflowMonth.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(rows);
});

// PUT /api/cashflow/:id
router.put('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { entradas, saidas } = req.body;
  const data = {};
  if (entradas !== undefined) data.entradas = Number(entradas);
  if (saidas !== undefined) data.saidas = Number(saidas);
  try {
    const row = await prisma.cashflowMonth.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json(row);
  } catch {
    res.status(404).json({ error: 'Mês não encontrado.' });
  }
});

module.exports = router;
