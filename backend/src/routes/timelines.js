const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/timelines — returns object grouped by frente
router.get('/', async (req, res) => {
  const rows = await prisma.timelineTask.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: [{ frente: 'asc' }, { sortOrder: 'asc' }],
  });
  const grouped = { tecnico: [], comercial: [], katia: [], keylla: [] };
  rows.forEach(r => {
    if (grouped[r.frente]) grouped[r.frente].push(r);
  });
  res.json(grouped);
});

// POST /api/timelines — create task
router.post('/', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { frente, fase, titulo, desc, resp, status, tags } = req.body;
  if (!frente || !titulo) return res.status(400).json({ error: 'frente e titulo são obrigatórios.' });
  const count = await prisma.timelineTask.count({ where: { tenantId: req.user.tenantId, frente } });
  const row = await prisma.timelineTask.create({
    data: {
      tenantId: req.user.tenantId,
      frente,
      fase: fase || '',
      titulo,
      desc: desc || '',
      resp: resp || '',
      status: status || '',
      tags: Array.isArray(tags) ? JSON.stringify(tags) : (tags || '[]'),
      sortOrder: count,
    },
  });
  res.status(201).json(row);
});

// PUT /api/timelines/:id
router.put('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { fase, titulo, desc, resp, status, tags, frente } = req.body;
  const data = {};
  if (fase !== undefined) data.fase = fase;
  if (titulo !== undefined) data.titulo = titulo;
  if (desc !== undefined) data.desc = desc;
  if (resp !== undefined) data.resp = resp;
  if (status !== undefined) data.status = status;
  if (tags !== undefined) data.tags = Array.isArray(tags) ? JSON.stringify(tags) : tags;
  if (frente !== undefined) data.frente = frente;
  try {
    const row = await prisma.timelineTask.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json(row);
  } catch {
    res.status(404).json({ error: 'Tarefa não encontrada.' });
  }
});

// DELETE /api/timelines/:id
router.delete('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  try {
    await prisma.timelineTask.delete({ where: { id: req.params.id, tenantId: req.user.tenantId } });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: 'Tarefa não encontrada.' });
  }
});

module.exports = router;
