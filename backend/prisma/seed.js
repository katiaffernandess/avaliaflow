require('dotenv').config();
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed do banco AvaliaFlow...');

  const hash = await bcrypt.hash('avaliaflow2026', 10);

  const tenant = await prisma.tenant.upsert({
    where: { slug: 'avaliaflow' },
    update: {},
    create: {
      name: 'AvaliaFlow',
      slug: 'avaliaflow',
      plan: 'enterprise',
      users: {
        create: {
          email: 'admin@avaliaflow.com.br',
          password: hash,
          name: 'Herbert',
          role: 'ADMIN',
        },
      },
      config: {
        create: {
          empresa: 'AvaliaFlow',
          ticket: 2200,
          implantacao: 2500,
          churn: 2,
          scenario: 'possivel',
        },
      },
    },
    include: { users: true },
  });

  const tid = tenant.id;
  console.log(`✅ Tenant: ${tenant.name} (${tid})`);
  console.log('✅ Admin: admin@avaliaflow.com.br / avaliaflow2026');

  await prisma.mRRMonth.deleteMany({ where: { tenantId: tid } });
  await prisma.mRRMonth.createMany({
    data: [
      { mes: 'Ago 26', mrrPess: 4400,  mrrPoss: 6600,   mrrOtim: 11000  },
      { mes: 'Set 26', mrrPess: 8800,  mrrPoss: 13200,  mrrOtim: 22000  },
      { mes: 'Out 26', mrrPess: 13200, mrrPoss: 19800,  mrrOtim: 35200  },
      { mes: 'Nov 26', mrrPess: 17600, mrrPoss: 26400,  mrrOtim: 48400  },
      { mes: 'Dez 26', mrrPess: 22000, mrrPoss: 33000,  mrrOtim: 61600  },
      { mes: 'Mar 27', mrrPess: 33000, mrrPoss: 52800,  mrrOtim: 99000  },
      { mes: 'Jun 27', mrrPess: 44000, mrrPoss: 79200,  mrrOtim: 145200 },
      { mes: 'Set 27', mrrPess: 57200, mrrPoss: 110000, mrrOtim: 198000 },
      { mes: 'Dez 27', mrrPess: 70400, mrrPoss: 143000, mrrOtim: 242000 },
      { mes: 'Mar 28', mrrPess: 79200, mrrPoss: 165000, mrrOtim: 275000 },
      { mes: 'Jul 28', mrrPess: 88000, mrrPoss: 187000, mrrOtim: 299200 },
    ].map((r, i) => ({ tenantId: tid, sortOrder: i, ...r })),
  });
  console.log('✅ MRR: 11 meses');

  await prisma.cashflowMonth.deleteMany({ where: { tenantId: tid } });
  await prisma.cashflowMonth.createMany({
    data: [
      { mes: 'Jan 26', entradas: 0,     saidas: 0     },
      { mes: 'Fev 26', entradas: 0,     saidas: 0     },
      { mes: 'Mar 26', entradas: 0,     saidas: 1350  },
      { mes: 'Abr 26', entradas: 0,     saidas: 1500  },
      { mes: 'Mai 26', entradas: 0,     saidas: 7250  },
      { mes: 'Jun 26', entradas: 0,     saidas: 10250 },
      { mes: 'Jul 26', entradas: 0,     saidas: 13750 },
      { mes: 'Ago 26', entradas: 14100, saidas: 16350 },
      { mes: 'Set 26', entradas: 20700, saidas: 17500 },
      { mes: 'Out 26', entradas: 27300, saidas: 18000 },
      { mes: 'Nov 26', entradas: 33900, saidas: 18500 },
      { mes: 'Dez 26', entradas: 40500, saidas: 19000 },
    ].map((r, i) => ({ tenantId: tid, sortOrder: i, ...r })),
  });
  console.log('✅ Cashflow: 12 meses');

  await prisma.costItem.deleteMany({ where: { tenantId: tid } });
  await prisma.costItem.createMany({
    data: [
      { cat: 'José Fernandes (por demanda)',  v1: 5500, v2: 7500, v3: 11500, v4: 12500, v5: 15000 },
      { cat: 'Infraestrutura cloud',          v1: 400,  v2: 700,  v3: 1500,  v4: 2500,  v5: 4000  },
      { cat: 'CRM + Atendimento',             v1: 300,  v2: 600,  v3: 900,   v4: 1200,  v5: 1800  },
      { cat: 'Herbert — pró-labore',          v1: 2500, v2: 3000, v3: 4000,  v4: 5000,  v5: 6000  },
      { cat: 'Keylla — honorários jurídicos', v1: 800,  v2: 400,  v3: 300,   v4: 500,   v5: 500   },
      { cat: 'Armazenamento / backup',        v1: 150,  v2: 300,  v3: 600,   v4: 1000,  v5: 1500  },
      { cat: 'Domínio, e-mail, workspace',    v1: 200,  v2: 200,  v3: 200,   v4: 200,   v5: 300   },
      { cat: 'Marketing / Conteúdo',          v1: 0,    v2: 500,  v3: 1200,  v4: 2000,  v5: 3000  },
      { cat: 'Roadshow / Viagens comerciais', v1: 500,  v2: 1200, v3: 1800,  v4: 3000,  v5: 4000  },
      { cat: 'Contingência (5%)',             v1: 860,  v2: 990,  v3: 1230,  v4: 1620,  v5: 2055  },
    ].map((r, i) => ({ tenantId: tid, sortOrder: i, ...r })),
  });
  console.log('✅ Custos: 10 itens');

  await prisma.preOpItem.deleteMany({ where: { tenantId: tid } });
  await prisma.preOpItem.createMany({
    data: [
      { item: 'Taxa alteração contratual — JUCEMG', custo: 'R$ 150–300',     resp: 'Kátia',           obs: 'Consultar tabela JUCEMG vigente' },
      { item: 'Honorários Keylla — contrato social',custo: 'R$ 500–1.200',   resp: 'Kátia',           obs: 'Negociar retainer fixo' },
      { item: 'Certificado digital e-CNPJ',         custo: 'R$ 200–350',     resp: 'Kátia',           obs: 'Necessário para e-CAC e assinaturas digitais' },
      { item: 'Taxa de abertura conta PJ',          custo: 'R$ 0–100',       resp: 'Herbert',          obs: 'Nubank PJ / Inter PJ — abertura gratuita' },
      { item: 'Registro de software no INPI',       custo: 'R$ 130–280',     resp: 'Herbert + Kátia',  obs: 'Avaliar se MVP está completo antes de protocolar' },
      { item: 'TOTAL PRÉ-OPERACIONAL',              custo: 'R$ 1.130–2.430', resp: '',                  obs: 'Sem contar integralização de capital' },
    ].map((r, i) => ({ tenantId: tid, sortOrder: i, ...r })),
  });
  console.log('✅ Pré-op: 6 itens');

  await prisma.eBITDARow.deleteMany({ where: { tenantId: tid } });
  await prisma.eBITDARow.createMany({
    data: [
      { period: 'Jan–Mar 26',     sortOrder: 0, receita: 15000,   imp: 1050,   fixos: 36000,  varCost: 2000,  isNeg: true  },
      { period: 'Abr–Jun 26',     sortOrder: 1, receita: 68000,   imp: 4760,   fixos: 47670,  varCost: 4000,  isNeg: false },
      { period: 'Jul–Set 26',     sortOrder: 2, receita: 130000,  imp: 9100,   fixos: 60000,  varCost: 6000,  isNeg: false },
      { period: 'Out–Dez 26',     sortOrder: 3, receita: 200000,  imp: 14000,  fixos: 60000,  varCost: 8000,  isNeg: false },
      { period: 'ANO 1 TOTAL',    sortOrder: 4, receita: 413000,  imp: 28910,  fixos: 203670, varCost: 20000, isNeg: false },
      { period: 'ANO 2 — 1º sem', sortOrder: 5, receita: 600000,  imp: 42000,  fixos: 192000, varCost: 20000, isNeg: false },
      { period: 'ANO 2 — 2º sem', sortOrder: 6, receita: 950000,  imp: 66500,  fixos: 240000, varCost: 30000, isNeg: false },
      { period: 'ANO 2 TOTAL',    sortOrder: 7, receita: 1550000, imp: 108500, fixos: 432000, varCost: 50000, isNeg: false },
    ].map(r => ({ tenantId: tid, ...r })),
  });
  console.log('✅ EBITDA: 8 linhas');

  await prisma.teamMember.deleteMany({ where: { tenantId: tid } });
  await prisma.teamMember.createMany({
    data: [
      { nome: 'Herbert',        papel: 'Fundador · Comercial · Consultor · Trainer',     resp: 'Prospecção e fechamento de vendas; demos; treinamento; consultoria regulatória; visão de produto', remun: 'Pró-labore + distribuição de lucros',        cor: '2d4fd6', ini: 'H'  },
      { nome: 'Kátia',          papel: 'Adm · Societária · Contábil · Tributária · DPO', resp: 'Contabilidade e obrigações fiscais; planejamento tributário; contratos; fluxo de caixa; LGPD',     remun: 'Não Aplica',                                 cor: '00d4a0', ini: 'K'  },
      { nome: 'José Fernandes', papel: 'Full Stack Sênior · Arquiteto de Software',       resp: 'Arquitetura; homologação e produção; segurança; banco de dados; deploy CI/CD; SLA',              remun: 'Contrato PJ — por demanda (taxa horária)',   cor: '9b6dff', ini: 'JF' },
      { nome: 'Keylla',         papel: 'Assessoria Jurídica Externa',                     resp: 'Contratos com clientes e fornecedores; propostas comerciais; societário (JUCEMG); LGPD',           remun: 'Honorários por demanda ou retainer mensal',  cor: 'e8196a', ini: 'KY' },
    ].map((r, i) => ({ tenantId: tid, sortOrder: i, ...r })),
  });
  console.log('✅ Time: 4 membros');

  await prisma.joseModelRow.deleteMany({ where: { tenantId: tid } });
  await prisma.joseModelRow.createMany({
    data: [
      { tipo: 'Análise e Arquitetura Inicial',  taxa: 'R$ 150–200/h', sla: 'Entrega em até 10 dias úteis',    controle: 'Escopo fechado por proposta' },
      { tipo: 'Desenvolvimento de Feature',     taxa: 'R$ 130–180/h', sla: 'Sprint acordado (1–2 semanas)',    controle: 'Aprovação prévia de orçamento por Kátia' },
      { tipo: 'Correção de Bug Crítico',        taxa: 'R$ 150–200/h', sla: 'Resposta 2h / Resolução 4h',       controle: 'Registro de incidente + relatório pós' },
      { tipo: 'Correção de Bug Alto',           taxa: 'R$ 130–180/h', sla: 'Resolução em 8h',                  controle: 'Registro no sistema de tickets' },
      { tipo: 'Manutenção e Monitoramento',     taxa: 'R$ 100–150/h (pacote R$ 1.500–3.000/mês)', sla: 'Mensal ou sob demanda', controle: 'Relatório mensal entregue a Kátia' },
      { tipo: 'Consultoria Técnica Pontual',    taxa: 'R$ 150–200/h', sla: 'Agendado com 48h de antecedência', controle: 'Ata de decisão técnica registrada' },
    ].map((r, i) => ({ tenantId: tid, sortOrder: i, ...r })),
  });
  console.log('✅ Modelo José: 6 linhas');

  await prisma.timelineTask.deleteMany({ where: { tenantId: tid } });
  const tlData = [
    { frente:'tecnico',   sortOrder:0, fase:'Fase 1 — Sem 1–4',    titulo:'Análise MVP + Homologação',         resp:'José Fernandes', status:'active', tags:JSON.stringify(['Segurança','Banco','LGPD']),     desc:'Análise da arquitetura; setup homologação; banco multi-tenant; criptografia AES-256; autenticação JWT + MFA; testes OWASP' },
    { frente:'tecnico',   sortOrder:1, fase:'Fase 2 — Dias 31–90',  titulo:'Produção + Onboarding Técnico IES',  resp:'José Fernandes', status:'',       tags:JSON.stringify(['Produção','IES','LGPD']),        desc:'Ambiente de produção com isolamento total; backups automáticos; monitoramento 24/7; schema exclusivo por IES' },
    { frente:'tecnico',   sortOrder:2, fase:'Fase 3 — Dias 91–120', titulo:'Roadmap v2 + Módulo Alertas MEC',    resp:'José Fernandes', status:'',       tags:JSON.stringify(['Produto','Escala']),              desc:'Módulo de notificações e alertas de prazo MEC; pentest básico; testes de escalabilidade; documentação' },
    { frente:'tecnico',   sortOrder:3, fase:'Mês 5–12',              titulo:'Evolução do Produto',                resp:'José Fernandes', status:'',       tags:JSON.stringify(['Evolução']),                     desc:'Novos módulos; automações; integrações; dashboard avançado; escala de infra' },
    { frente:'comercial', sortOrder:0, fase:'Semana 1–3',            titulo:'Pitch Deck + Mapeamento IES',        resp:'Herbert',        status:'active', tags:JSON.stringify(['Vendas','Leads']),                desc:'Pitch deck final AvaliaFlow; mapear 50 IES-alvo via e-MEC; primeiros contatos LinkedIn; agendar demos' },
    { frente:'comercial', sortOrder:1, fase:'Mês 2–3',               titulo:'Primeiros Contratos Piloto',         resp:'Herbert',        status:'',       tags:JSON.stringify(['Contratos','Piloto']),            desc:'Fechar IES 1, 2 e 3; proposta personalizada; Kátia em reuniões estratégicas; referral' },
    { frente:'comercial', sortOrder:2, fase:'Mês 4–6',               titulo:'Escala Comercial',                   resp:'Herbert',        status:'',       tags:JSON.stringify(['Escala','Roadshow']),             desc:'Prospecção ativa IES 4–15; 1º roadshow regional; parcerias com consultorias regulatórias do MEC' },
    { frente:'comercial', sortOrder:3, fase:'Mês 7–12',              titulo:'Upsell + SDR',                       resp:'Herbert',        status:'',       tags:JSON.stringify(['Upsell','SDR']),                  desc:'Upsell consultoria e auditoria; contratos anuais; avaliar SDR se necessário' },
    { frente:'comercial', sortOrder:4, fase:'Até 15 dias',           titulo:'Registro Marca + INPI',              resp:'Herbert',        status:'',       tags:JSON.stringify(['INPI','Marca']),                  desc:'Depósito registro marca AvaliaFlow (classes 35 e 42); registro software no INPI' },
    { frente:'comercial', sortOrder:5, fase:'Mês 1–3',               titulo:'Modelo de Onboarding + Treinamento', resp:'Herbert',        status:'',       tags:JSON.stringify(['Onboarding','CS']),               desc:'Kit boas-vindas, trilha de treinamento IES, vídeos tutoriais, checklist de ativação, onboarding ao vivo' },
    { frente:'katia',     sortOrder:0, fase:'Semana 1',              titulo:'Alteração Contratual JUCEMG',        resp:'Kátia',          status:'active', tags:JSON.stringify(['JUCEMG','Societário']),           desc:'CNAE principal (6201-5/01); capital social R$ 100k; endereço; nome fantasia AvaliaFlow; conta PJ; obrigações fiscais' },
    { frente:'katia',     sortOrder:1, fase:'Mês 1–2',               titulo:'Setup Financeiro Completo',          resp:'Kátia',          status:'',       tags:JSON.stringify(['Fiscal','DPO']),                  desc:'NFS-e com CNAE correto; DAS; planilha Budget x Realizado semanal; DPO formalizado; controle de caixa' },
    { frente:'katia',     sortOrder:2, fase:'Set/26',                titulo:'Simulação Tributária',               resp:'Kátia',          status:'',       tags:JSON.stringify(['Tributário']),                    desc:'Comparativo Simples Nacional x Lucro Presumido; decisão até Nov/26 para mudança Jan/27' },
    { frente:'katia',     sortOrder:3, fase:'Dez/26',                titulo:'Fechamento Contábil Ano 1',          resp:'Kátia',          status:'',       tags:JSON.stringify(['Contábil']),                      desc:'Balanço; DRE; relatório financeiro; planejamento 2027; auditoria interna' },
    { frente:'katia',     sortOrder:4, fase:'Semana 1–2',            titulo:'Alteração Contrato Social',          resp:'Kátia',          status:'',       tags:JSON.stringify(['Societário','JUCEMG']),           desc:'CNAE; capital social; nome fantasia; DPO; revisão e protocolo na JUCEMG' },
    { frente:'keylla',    sortOrder:0, fase:'Semana 1',              titulo:'Contrato PJ — José Fernandes',       resp:'Keylla',         status:'active', tags:JSON.stringify(['Contrato','PI']),                 desc:'PI; NDA; SLA; cláusula de não-concorrência 24 meses; propriedade intelectual do código' },
    { frente:'keylla',    sortOrder:1, fase:'Semana 2–3',            titulo:'Contrato Padrão IES + DPA',          resp:'Keylla',         status:'',       tags:JSON.stringify(['LGPD','DPA']),                    desc:'Contrato SaaS 12 meses; DPA (adendo LGPD); cláusula de confidencialidade; NDA bilateral' },
  ];
  await prisma.timelineTask.createMany({ data: tlData.map(r => ({ tenantId: tid, ...r })) });
  console.log('✅ Timeline: 17 tarefas');

  await prisma.risk.deleteMany({ where: { tenantId: tid } });
  await prisma.risk.createMany({
    data: [
      { cat:'TÉCNICO',    sev:'critico', desc:'Débito técnico grave no MVP → atraso no lançamento',             planb:'Escopo reduzido para piloto; evoluir em sprints semanais' },
      { cat:'COMERCIAL',  sev:'alto',    desc:'IES não fechar contrato nos primeiros 90 dias',                   planb:'Piloto gratuito 45 dias com contrato de 12 meses a posteriori' },
      { cat:'CAIXA',      sev:'critico', desc:'Reserva cair abaixo de R$ 30.000',                                planb:'Pronampe (até R$ 150k); reduzir pró-labore; cortar roadshow; focar nos 5 leads mais quentes' },
      { cat:'LEGAL',      sev:'critico', desc:'Operar com dados de IES sem DPA assinado (infração LGPD)',         planb:'Assinar DPA antes de qualquer dado de IES no sistema — não negociável' },
      { cat:'TRIBUTÁRIO', sev:'alto',    desc:'CNAE errado gerando alíquota ou anexo incorreto',                  planb:'Retificação imediata com Kátia; monitoramento mensal do RBT12' },
      { cat:'PESSOAS',    sev:'critico', desc:'Saída de José Fernandes no meio do projeto',                       planb:'Documentação técnica obrigatória desde o dia 1; identificar desenvolvedor backup' },
    ].map((r, i) => ({ tenantId: tid, sortOrder: i, ...r })),
  });
  console.log('✅ Riscos: 6');

  await prisma.prospTarget.deleteMany({ where: { tenantId: tid } });
  await prisma.prospTarget.createMany({
    data: [
      {rank:1, prio:'A',nome:'Fac. Destaque SP',             uf:'SP',cidade:'São Paulo',      tipo:'Faculdade',    processo:'Recredenciamento',                  urgencia:'Vence Ago/26',      cursos:12,ticket:1890,score:96},
      {rank:2, prio:'A',nome:'Centro Univ. Horizonte MG',    uf:'MG',cidade:'Belo Horizonte', tipo:'Centro Univ.', processo:'Recredenciamento+Reconhecimento',   urgencia:'Vence Set/26',      cursos:22,ticket:3200,score:94},
      {rank:3, prio:'A',nome:'Fac. Integrada Paulistana',    uf:'SP',cidade:'Campinas',       tipo:'Faculdade',    processo:'Autorização+Recredenciamento',      urgencia:'Protocolo aberto',  cursos:8, ticket:990, score:93},
      {rank:4, prio:'A',nome:'Fac. Regional do Vale RS',     uf:'RS',cidade:'Porto Alegre',   tipo:'Faculdade',    processo:'Reconhecimento EaD pós-Dec.12456', urgencia:'Prazo Ago/27',      cursos:15,ticket:1890,score:91},
      {rank:5, prio:'A',nome:'Instituto Superior Negócios',  uf:'SP',cidade:'São Paulo',      tipo:'Faculdade',    processo:'Renovação+Adaptação EaD',          urgencia:'Vence Out/26',      cursos:10,ticket:1890,score:90},
      {rank:6, prio:'A',nome:'Fac. Carioca de Adm.',         uf:'RJ',cidade:'Rio de Janeiro', tipo:'Faculdade',    processo:'Recredenciamento',                  urgencia:'Vence Nov/26',      cursos:14,ticket:1890,score:89},
      {rank:7, prio:'A',nome:'Centro Univ. Min. de TI',      uf:'MG',cidade:'Uberlândia',     tipo:'Centro Univ.', processo:'Recredenciamento+Campus',           urgencia:'Vence Dez/26',      cursos:28,ticket:3200,score:88},
      {rank:8, prio:'A',nome:'Faculdade Novo Milênio',       uf:'ES',cidade:'Vila Velha',     tipo:'Faculdade',    processo:'Renovação reconhecimento',          urgencia:'50-75% CH',         cursos:11,ticket:1890,score:87},
      {rank:9, prio:'A',nome:'Fac. Tecnologia do ABC',       uf:'SP',cidade:'Santo André',    tipo:'Faculdade',    processo:'Autorização semipresencial',        urgencia:'Processo aberto',   cursos:9, ticket:990, score:86},
      {rank:10,prio:'A',nome:'Faculdade Anchieta',           uf:'SP',cidade:'Jundiaí',        tipo:'Faculdade',    processo:'Recredenciamento',                  urgencia:'Vence Mar/27',      cursos:13,ticket:1890,score:85},
      {rank:11,prio:'B',nome:'Fac. Evangélica PR',           uf:'PR',cidade:'Curitiba',       tipo:'Faculdade',    processo:'Reconhecimento+EaD',               urgencia:'Prazo Mai/27',      cursos:18,ticket:1890,score:79},
      {rank:12,prio:'B',nome:'Centro Univ. Barão Mauá',      uf:'SP',cidade:'Ribeirão Preto', tipo:'Centro Univ.', processo:'Recredenciamento',                  urgencia:'Calendário 2026',   cursos:24,ticket:3200,score:78},
      {rank:13,prio:'B',nome:'Faculdade Sul de Minas',       uf:'MG',cidade:'Varginha',       tipo:'Faculdade',    processo:'Autorização presencial',            urgencia:'Janela Ago-Set/26', cursos:7, ticket:990, score:77},
      {rank:14,prio:'B',nome:'Faculdade Nordeste CE',        uf:'CE',cidade:'Fortaleza',      tipo:'Faculdade',    processo:'Recredenciamento+renovação',        urgencia:'Vence Jul/27',      cursos:16,ticket:1890,score:76},
      {rank:15,prio:'B',nome:'Centro Univ. Brasília',        uf:'DF',cidade:'Brasília',       tipo:'Centro Univ.', processo:'Recredenciamento único',             urgencia:'Janela Set-Out/26', cursos:35,ticket:5500,score:76},
      {rank:16,prio:'B',nome:'Faculdade de Roraima',         uf:'RR',cidade:'Boa Vista',      tipo:'Faculdade',    processo:'Credenciamento cursos',             urgencia:'Em análise',        cursos:5, ticket:990, score:75},
      {rank:17,prio:'B',nome:'Faculdade Santa Lúcia SP',     uf:'SP',cidade:'Mogi Mirim',     tipo:'Faculdade',    processo:'Renovação reconhecimento',          urgencia:'50-75% CH',         cursos:8, ticket:990, score:75},
      {rank:18,prio:'B',nome:'Instituto Educacional AP',     uf:'AP',cidade:'Macapá',         tipo:'Faculdade',    processo:'Recredenciamento',                  urgencia:'Vence Out/26',      cursos:6, ticket:990, score:74},
      {rank:19,prio:'B',nome:'Faculdade de Palmas TO',       uf:'TO',cidade:'Palmas',         tipo:'Faculdade',    processo:'Reconhecimento cursos',             urgencia:'Em tramitação',     cursos:9, ticket:990, score:74},
      {rank:20,prio:'B',nome:'Centro Univ. RN',              uf:'RN',cidade:'Natal',          tipo:'Centro Univ.', processo:'Recredenciamento',                  urgencia:'Vence Nov/26',      cursos:20,ticket:3200,score:73},
      {rank:21,prio:'B',nome:'Faculdade Objetivo AM',        uf:'AM',cidade:'Manaus',         tipo:'Faculdade',    processo:'Autorização EaD pós-marco',        urgencia:'Prazo Mai/27',      cursos:11,ticket:1890,score:73},
      {rank:22,prio:'B',nome:'Fac. Saúde Humanidades GO',    uf:'GO',cidade:'Goiânia',        tipo:'Faculdade',    processo:'Reconhecimento saúde',              urgencia:'Calendário 2026',   cursos:13,ticket:1890,score:72},
      {rank:23,prio:'B',nome:'Fac. Integrada Vale Ribeira',  uf:'SP',cidade:'Registro',       tipo:'Faculdade',    processo:'Recredenciamento',                  urgencia:'Vence Fev/27',      cursos:7, ticket:990, score:72},
      {rank:24,prio:'B',nome:'Centro Univ. FAG PR',          uf:'PR',cidade:'Cascavel',       tipo:'Centro Univ.', processo:'Recredenciamento',                  urgencia:'Vence Abr/27',      cursos:30,ticket:3200,score:71},
      {rank:25,prio:'B',nome:'Faculdade do Piauí',           uf:'PI',cidade:'Teresina',       tipo:'Faculdade',    processo:'Reconhecimento+EaD',               urgencia:'Em tramitação',     cursos:8, ticket:990, score:71},
      {rank:26,prio:'B',nome:'Fac. Tecnologia São Paulo',    uf:'SP',cidade:'São Paulo',      tipo:'Faculdade',    processo:'Autorização tecnológicos',          urgencia:'Janela Ago-Set/26', cursos:14,ticket:1890,score:70},
      {rank:27,prio:'C',nome:'Centro Univ. João Pessoa',     uf:'PB',cidade:'João Pessoa',    tipo:'Centro Univ.', processo:'Recredenciamento',                  urgencia:'Vence Mai/27',      cursos:25,ticket:3200,score:69},
      {rank:28,prio:'C',nome:'Faculdade Pio XII MA',         uf:'MA',cidade:'São Luís',       tipo:'Faculdade',    processo:'Reconhecimento cursos',             urgencia:'Em tramitação',     cursos:9, ticket:990, score:68},
      {rank:29,prio:'C',nome:'Fac. Católica Rondônia',       uf:'RO',cidade:'Porto Velho',    tipo:'Faculdade',    processo:'Recredenciamento',                  urgencia:'Vence Jun/27',      cursos:10,ticket:1890,score:67},
      {rank:30,prio:'C',nome:'Centro Univ. Estácio SC',      uf:'SC',cidade:'Florianópolis',  tipo:'Centro Univ.', processo:'Recredenciamento único',             urgencia:'Janela Set-Out/26', cursos:42,ticket:5500,score:66},
      {rank:31,prio:'C',nome:'Fac. Integrada Carajás PA',    uf:'PA',cidade:'Redenção',       tipo:'Faculdade',    processo:'Autorização+reconhecimento',        urgencia:'Em tramitação',     cursos:6, ticket:990, score:65},
      {rank:32,prio:'C',nome:'Fac. Saúde Cuiabá MT',         uf:'MT',cidade:'Cuiabá',         tipo:'Faculdade',    processo:'Recredenciamento',                  urgencia:'Vence Set/27',      cursos:12,ticket:1890,score:65},
      {rank:33,prio:'C',nome:'Centro Univ. Nassau PE',       uf:'PE',cidade:'Recife',         tipo:'Centro Univ.', processo:'Recredenciamento',                  urgencia:'Vence Ago/27',      cursos:38,ticket:5500,score:64},
      {rank:34,prio:'C',nome:'Faculdade São Lucas RO',       uf:'RO',cidade:'Porto Velho',    tipo:'Faculdade',    processo:'Reconhecimento cursos',             urgencia:'50-75% CH',         cursos:11,ticket:1890,score:63},
      {rank:35,prio:'C',nome:'Instituto Superior AC',        uf:'AC',cidade:'Rio Branco',     tipo:'Faculdade',    processo:'Credenciamento+autorização',        urgencia:'Janela 2026',       cursos:5, ticket:990, score:63},
      {rank:36,prio:'C',nome:'Faculdade Sul-Americana SC',   uf:'SC',cidade:'Blumenau',       tipo:'Faculdade',    processo:'Renovação reconhecimento',          urgencia:'Calendário 2026',   cursos:13,ticket:1890,score:62},
      {rank:37,prio:'C',nome:'Centro Univ. Caxias RS',       uf:'RS',cidade:'Caxias do Sul',  tipo:'Centro Univ.', processo:'Recredenciamento único',             urgencia:'Jan-Mar/27',        cursos:27,ticket:3200,score:61},
      {rank:38,prio:'C',nome:'Fac. Tecnologia MS',           uf:'MS',cidade:'Campo Grande',   tipo:'Faculdade',    processo:'Autorização tecnológicos',          urgencia:'Janela 2026',       cursos:8, ticket:990, score:61},
      {rank:39,prio:'C',nome:'Faculdade Pitágoras BA',       uf:'BA',cidade:'Salvador',       tipo:'Faculdade',    processo:'Reconhecimento+EaD',               urgencia:'Prazo transição',   cursos:16,ticket:1890,score:60},
      {rank:40,prio:'C',nome:'Centro Univ. Mineiros GO',     uf:'GO',cidade:'Mineiros',       tipo:'Centro Univ.', processo:'Recredenciamento',                  urgencia:'Vence Out/27',      cursos:20,ticket:3200,score:59},
      {rank:41,prio:'C',nome:'Fac. Anhanguera Taubaté',      uf:'SP',cidade:'Taubaté',        tipo:'Faculdade',    processo:'Renovação reconhecimento',          urgencia:'50-75% CH',         cursos:10,ticket:1890,score:59},
      {rank:42,prio:'C',nome:'Fac. Teologia Montes Claros',  uf:'MG',cidade:'Montes Claros',  tipo:'Faculdade',    processo:'Recredenciamento',                  urgencia:'Vence Nov/27',      cursos:7, ticket:990, score:58},
      {rank:43,prio:'C',nome:'Faculdade Meridional RS',      uf:'RS',cidade:'Passo Fundo',    tipo:'Faculdade',    processo:'Recredenciamento+vagas',            urgencia:'Calendário 2026',   cursos:19,ticket:1890,score:57},
      {rank:44,prio:'C',nome:'Centro Univ. UniBH MG',        uf:'MG',cidade:'Belo Horizonte', tipo:'Centro Univ.', processo:'Recredenciamento único',             urgencia:'Set-Out/26',        cursos:45,ticket:5500,score:57},
      {rank:45,prio:'C',nome:'Fac. São Francisco BA',        uf:'BA',cidade:'Barreiras',      tipo:'Faculdade',    processo:'Autorização novos cursos',          urgencia:'Janela Ago-Set/26', cursos:8, ticket:990, score:56},
      {rank:46,prio:'C',nome:'Faculdade das Américas SP',    uf:'SP',cidade:'São Paulo',      tipo:'Faculdade',    processo:'Renovação reconhecimento',          urgencia:'Em tramitação',     cursos:11,ticket:1890,score:56},
      {rank:47,prio:'C',nome:'Centro Univ. UniRitter RS',    uf:'RS',cidade:'Porto Alegre',   tipo:'Centro Univ.', processo:'Recredenciamento único',             urgencia:'Calendário 2027',   cursos:32,ticket:3200,score:55},
      {rank:48,prio:'C',nome:'Faculdade de Sergipe SE',      uf:'SE',cidade:'Aracaju',        tipo:'Faculdade',    processo:'Reconhecimento+EaD',               urgencia:'Prazo transição',   cursos:9, ticket:990, score:55},
      {rank:49,prio:'C',nome:'Fac. Paraense de Ensino',      uf:'PA',cidade:'Belém',          tipo:'Faculdade',    processo:'Autorização+credenciamento',        urgencia:'Em análise',        cursos:7, ticket:990, score:55},
      {rank:50,prio:'C',nome:'Fac. Aldete Maria MG',         uf:'MG',cidade:'Ituiutaba',      tipo:'Faculdade',    processo:'Recredenciamento',                  urgencia:'Vence Dez/27',      cursos:6, ticket:990, score:55},
    ].map(r => ({ tenantId: tid, crmStage: 0, ...r })),
  });
  console.log('✅ Prospecção: 50 IES');

  console.log('\n🚀 Seed concluído!');
  console.log('  Login: admin@avaliaflow.com.br / avaliaflow2026');
}

main()
  .catch(e => { console.error('❌ Erro:', e); process.exit(1); })
  .finally(() => prisma.$disconnect());
