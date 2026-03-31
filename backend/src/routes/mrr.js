const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/mrr
router.get('/', async (req, res) => {
  const rows = await prisma.mRRMonth.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(rows);
});

// PUT /api/mrr/:id — update a month
router.put('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { mrrPess, mrrPoss, mrrOtim } = req.body;
  const data = {};
  if (mrrPess !== undefined) data.mrrPess = Number(mrrPess);
  if (mrrPoss !== undefined) data.mrrPoss = Number(mrrPoss);
  if (mrrOtim !== undefined) data.mrrOtim = Number(mrrOtim);
  try {
    const row = await prisma.mRRMonth.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json(row);
  } catch {
    res.status(404).json({ error: 'Mês não encontrado.' });
  }
});

module.exports = router;
