const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/team
router.get('/', async (req, res) => {
  const rows = await prisma.teamMember.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(rows);
});

// PUT /api/team/:id
router.put('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { nome, papel, resp, remun } = req.body;
  const data = {};
  if (nome !== undefined) data.nome = nome;
  if (papel !== undefined) data.papel = papel;
  if (resp !== undefined) data.resp = resp;
  if (remun !== undefined) data.remun = remun;
  try {
    const row = await prisma.teamMember.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json(row);
  } catch {
    res.status(404).json({ error: 'Membro não encontrado.' });
  }
});

// GET /api/team/jose — José Fernandes hourly model
router.get('/jose', async (req, res) => {
  const rows = await prisma.joseModelRow.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: { sortOrder: 'asc' },
  });
  res.json(rows);
});

module.exports = router;
