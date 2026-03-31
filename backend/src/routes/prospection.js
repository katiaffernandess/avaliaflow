const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/prospection
router.get('/', async (req, res) => {
  const rows = await prisma.prospTarget.findMany({
    where: { tenantId: req.user.tenantId },
    orderBy: { rank: 'asc' },
  });
  res.json(rows);
});

// PUT /api/prospection/:id — advance CRM stage or update fields
router.put('/:id', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { crmStage, prio, nome, uf, cidade, tipo, processo, urgencia, cursos, ticket, score } = req.body;
  const data = {};
  if (crmStage !== undefined) data.crmStage = Number(crmStage);
  if (prio !== undefined) data.prio = prio;
  if (nome !== undefined) data.nome = nome;
  if (uf !== undefined) data.uf = uf;
  if (cidade !== undefined) data.cidade = cidade;
  if (tipo !== undefined) data.tipo = tipo;
  if (processo !== undefined) data.processo = processo;
  if (urgencia !== undefined) data.urgencia = urgencia;
  if (cursos !== undefined) data.cursos = Number(cursos);
  if (ticket !== undefined) data.ticket = Number(ticket);
  if (score !== undefined) data.score = Number(score);
  try {
    const row = await prisma.prospTarget.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json(row);
  } catch {
    res.status(404).json({ error: 'Alvo não encontrado.' });
  }
});

// POST /api/prospection — add new IES target
router.post('/', authorize('ADMIN', 'EDITOR'), async (req, res) => {
  const { rank, prio, nome, uf, cidade, tipo, processo, urgencia, cursos, ticket, score } = req.body;
  if (!nome || !uf) return res.status(400).json({ error: 'nome e uf são obrigatórios.' });
  const maxRank = await prisma.prospTarget.aggregate({ where: { tenantId: req.user.tenantId }, _max: { rank: true } });
  const nextRank = rank || (maxRank._max.rank || 0) + 1;
  const row = await prisma.prospTarget.create({
    data: {
      tenantId: req.user.tenantId,
      rank: nextRank,
      prio: prio || 'C',
      nome,
      uf,
      cidade: cidade || '',
      tipo: tipo || 'Faculdade',
      processo: processo || '',
      urgencia: urgencia || '',
      cursos: Number(cursos) || 0,
      ticket: Number(ticket) || 0,
      score: Number(score) || 0,
      crmStage: 0,
    },
  });
  res.status(201).json(row);
});

module.exports = router;
