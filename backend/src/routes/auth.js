const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../lib/prisma');
const { authenticate } = require('../middleware/auth');

function signToken(user) {
  return jwt.sign(
    { userId: user.id, tenantId: user.tenantId, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

// POST /api/auth/register — creates tenant + admin user
router.post('/register', async (req, res) => {
  const { empresa, slug, email, password, name } = req.body;
  if (!empresa || !email || !password || !name) {
    return res.status(400).json({ error: 'Campos obrigatórios: empresa, email, senha, nome.' });
  }

  const tenantSlug = slug || empresa.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');

  try {
    const existing = await prisma.tenant.findUnique({ where: { slug: tenantSlug } });
    if (existing) return res.status(409).json({ error: 'Slug já em uso. Escolha outro nome para a empresa.' });

    const hash = await bcrypt.hash(password, 10);

    const tenant = await prisma.tenant.create({
      data: {
        name: empresa,
        slug: tenantSlug,
        users: {
          create: { email, password: hash, name, role: 'ADMIN' },
        },
        config: {
          create: {},
        },
      },
      include: { users: true },
    });

    const user = tenant.users[0];
    const token = signToken(user);
    res.status(201).json({ token, user: { id: user.id, email: user.email, name: user.name, role: user.role, tenantId: tenant.id } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro interno ao criar conta.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { email, password, slug } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email e senha são obrigatórios.' });
  }

  try {
    // If slug provided, scope to that tenant
    const whereClause = slug
      ? { email, tenantId: (await prisma.tenant.findUnique({ where: { slug } }))?.id }
      : undefined;

    const user = slug
      ? await prisma.user.findFirst({ where: whereClause, include: { tenant: true } })
      : await prisma.user.findFirst({ where: { email }, include: { tenant: true } });

    if (!user || !user.active) {
      return res.status(401).json({ error: 'Credenciais inválidas.' });
    }

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(401).json({ error: 'Credenciais inválidas.' });

    const token = signToken(user);
    res.json({
      token,
      user: { id: user.id, email: user.email, name: user.name, role: user.role, tenantId: user.tenantId, empresa: user.tenant.name },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Erro interno.' });
  }
});

// GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      select: { id: true, email: true, name: true, role: true, tenantId: true, tenant: { select: { name: true, plan: true } } },
    });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado.' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: 'Erro interno.' });
  }
});

// PUT /api/auth/me — update own profile / password
router.put('/me', authenticate, async (req, res) => {
  const { name, password } = req.body;
  const data = {};
  if (name) data.name = name;
  if (password) data.password = await bcrypt.hash(password, 10);
  try {
    const user = await prisma.user.update({ where: { id: req.user.userId }, data });
    res.json({ id: user.id, email: user.email, name: user.name, role: user.role });
  } catch (err) {
    res.status(500).json({ error: 'Erro interno.' });
  }
});

module.exports = router;
