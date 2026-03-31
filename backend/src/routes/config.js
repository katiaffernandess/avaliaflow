const router = require('express').Router();
const prisma = require('../lib/prisma');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);

// GET /api/config
router.get('/', async (req, res) => {
  const config = await prisma.config.findUnique({ where: { tenantId: req.user.tenantId } });
  res.json(config || {});
});

// PUT /api/config — upsert (ADMIN+)
router.put('/', authorize('ADMIN', 'SUPER_ADMIN'), async (req, res) => {
  const { empresa, ticket, implantacao, churn, scenario } = req.body;
  const data = {};
  if (empresa !== undefined) data.empresa = empresa;
  if (ticket !== undefined) data.ticket = Number(ticket);
  if (implantacao !== undefined) data.implantacao = Number(implantacao);
  if (churn !== undefined) data.churn = Number(churn);
  if (scenario !== undefined) data.scenario = scenario;

  const config = await prisma.config.upsert({
    where: { tenantId: req.user.tenantId },
    update: data,
    create: { tenantId: req.user.tenantId, ...data },
  });
  res.json(config);
});

module.exports = router;
