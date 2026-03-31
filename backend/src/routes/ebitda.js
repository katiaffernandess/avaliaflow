const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/ebitda
router.get('/', async (req, res) => {
  const rows = await prisma.eBITDARow.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(rows);
});

// PUT /api/ebitda/:id
router.put('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { receita, imp, fixos, varCost, isNeg } = req.body;
  const data = {};
  if (receita !== undefined) data.receita = Number(receita);
  if (imp !== undefined) data.imp = Number(imp);
  if (fixos !== undefined) data.fixos = Number(fixos);
  if (varCost !== undefined) data.varCost = Number(varCost);
  if (isNeg !== undefined) data.isNeg = Boolean(isNeg);
  try {
    const row = await prisma.eBITDARow.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json(row);
  } catch {
    res.status(404).json({ error: 'Linha não encontrada.' });
  }
});

module.exports = router;
