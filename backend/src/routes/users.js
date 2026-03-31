const router = require('express').Router();
const bcrypt = require('bcryptjs');
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

// All routes require auth
router.use(authenticate);

// GET /api/users — list users in tenant (ADMIN+)
router.get('/', authorize('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  const users = await prisma.user.findMany({
    where: { tenantId: req.user.tenantId },
    select: { id: true, email: true, name: true, role: true, active: true, createdAt: true },
    orderBy: { createdAt: 'asc' },
  });
  res.json(users);
});

// POST /api/users — create user (ADMIN+)
router.post('/', authorize('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  const { email, password, name, role } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Campos obrigatórios: email, senha, nome.' });
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const user = await prisma.user.create({
      data: { email, password: hash, name, role: role || 'VIEWER', tenantId: req.user.tenantId },
    });
    res.status(201).json({ id: user.id, email: user.email, name: user.name, role: user.role });
  } catch (err) {
    if (err.code === 'P2002') return res.status(409).json({ error: 'Email já cadastrado.' });
    res.status(500).json({ error: 'Erro interno.' });
  }
});

// PUT /api/users/:id — update user (ADMIN+)
router.put('/:id', authorize('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  const { name, role, active, password } = req.body;
  const data = {};
  if (name !== undefined) data.name = name;
  if (role !== undefined) data.role = role;
  if (active !== undefined) data.active = active;
  if (password) data.password = await bcrypt.hash(password, 10);
  try {
    const user = await prisma.user.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data,
    });
    res.json({ id: user.id, email: user.email, name: user.name, role: user.role, active: user.active });
  } catch {
    res.status(404).json({ error: 'Usuário não encontrado.' });
  }
});

// DELETE /api/users/:id — deactivate (ADMIN+)
router.delete('/:id', authorize('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  try {
    await prisma.user.update({
      where: { id: req.params.id, tenantId: req.user.tenantId },
      data: { active: false },
    });
    res.status(204).end();
  } catch {
    res.status(404).json({ error: 'Usuário não encontrado.' });
  }
});

module.exports = router;
