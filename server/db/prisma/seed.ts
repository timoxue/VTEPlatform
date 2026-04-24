import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient({
  datasources: {
    db: {
      url: process.env.DATABASE_URL || 'file:./server/db/prisma/dev.db',
    },
  },
});

async function main() {
  console.log('🌱 Starting database seed...');

  // Clean existing data
  await prisma.auditLog.deleteMany();
  await prisma.taskFeedback.deleteMany();
  await prisma.taskExecution.deleteMany();
  await prisma.agentMetric.deleteMany();
  await prisma.modelUsageStat.deleteMany();
  await prisma.task.deleteMany();
  await prisma.agent.deleteMany();
  await prisma.aIModel.deleteMany();
  await prisma.case.deleteMany();
  await prisma.valueBenchmark.deleteMany();
  await prisma.user.deleteMany();

  console.log('✓ Cleared existing data');

  // Create default admin user (password: admin123)
  const admin = await prisma.user.create({
    data: {
      email: 'admin@vte.local',
      // bcrypt hash of "admin123"
      passwordHash: '$2b$10$Rkz3wb4TT83dDLCupUXR1uv4GV9YycMFvy6C54URYr8D5Tsdj82pe',
      name: 'System Admin',
      role: 'admin',
      department: 'IT',
    },
  });

  // Create demo user
  const demo = await prisma.user.create({
    data: {
      email: 'demo@vte.local',
      // bcrypt hash of "demo123"
      passwordHash: '$2b$10$tOI5Ndk2To5iZlKlJg9loOCQixJWKTGktnH7UPcigW9jfEA0Vjnxy',
      name: 'Demo User',
      role: 'employee',
      department: 'Operations',
    },
  });

  console.log('✓ Created users');

  // Create AI Models
  const models = await Promise.all([
    prisma.aIModel.create({
      data: {
        provider: 'anthropic',
        name: 'claude-sonnet-4-6',
        displayName: 'Claude Sonnet 4.6',
        apiKeyEnvVar: 'ANTHROPIC_API_KEY',
        capabilities: JSON.stringify({ code: 0.9, text: 0.95, logic: 0.92, creative: 0.85, structure: 0.88 }),
        costPerMToken: 3.0,
        maxTokens: 200000,
        isActive: true,
      },
    }),
    prisma.aIModel.create({
      data: {
        provider: 'openai',
        name: 'gpt-4o',
        displayName: 'GPT-4o',
        apiEndpoint: '', // Will use proxy endpoint from env
        apiKeyEnvVar: 'OPENAI_API_KEY',
        capabilities: JSON.stringify({ code: 0.88, text: 0.92, logic: 0.90, creative: 0.88, structure: 0.85 }),
        costPerMToken: 5.0,
        maxTokens: 128000,
        isActive: true,
      },
    }),
    prisma.aIModel.create({
      data: {
        provider: 'openai',
        name: 'o1',
        displayName: 'OpenAI o1 (Codex)',
        apiEndpoint: '',
        apiKeyEnvVar: 'OPENAI_API_KEY',
        capabilities: JSON.stringify({ code: 0.95, text: 0.75, logic: 0.85, creative: 0.70, structure: 0.80 }),
        costPerMToken: 15.0,
        maxTokens: 65536,
        isActive: true,
      },
    }),
    prisma.aIModel.create({
      data: {
        provider: 'google',
        name: 'gemini-2.0-flash',
        displayName: 'Gemini 2.0 Flash',
        apiEndpoint: '', // proxy endpoint
        apiKeyEnvVar: 'GEMINI_API_KEY',
        capabilities: JSON.stringify({ code: 0.82, text: 0.88, logic: 0.85, creative: 0.90, structure: 0.82 }),
        costPerMToken: 0.075,
        maxTokens: 1000000,
        isActive: true,
      },
    }),
    prisma.aIModel.create({
      data: {
        provider: 'deepseek',
        name: 'deepseek-chat',
        displayName: 'DeepSeek V3',
        apiKeyEnvVar: 'DEEPSEEK_API_KEY',
        capabilities: JSON.stringify({ code: 0.88, text: 0.90, logic: 0.92, creative: 0.82, structure: 0.85 }),
        costPerMToken: 0.27,
        maxTokens: 64000,
        isActive: true,
      },
    }),
    prisma.aIModel.create({
      data: {
        provider: 'deepseek',
        name: 'deepseek-reasoner',
        displayName: 'DeepSeek R1',
        apiKeyEnvVar: 'DEEPSEEK_API_KEY',
        capabilities: JSON.stringify({ code: 0.85, text: 0.88, logic: 0.95, creative: 0.80, structure: 0.88 }),
        costPerMToken: 0.55,
        maxTokens: 64000,
        isActive: true,
      },
    }),
    prisma.aIModel.create({
      data: {
        provider: 'sedance',
        name: 'sedance-v1',
        displayName: 'SeDance (ByteDance Code Model)',
        apiKeyEnvVar: 'SEDANCE_API_KEY',
        apiEndpoint: '', // placeholder
        capabilities: JSON.stringify({ code: 0.92, text: 0.70, logic: 0.80, creative: 0.65, structure: 0.85 }),
        costPerMToken: 0.5,
        maxTokens: 32000,
        isActive: false, // not available yet
      },
    }),
    prisma.aIModel.create({
      data: {
        provider: 'local',
        name: 'qwen2.5-coder',
        displayName: 'Qwen 2.5 Coder (Local)',
        apiKeyEnvVar: '',
        apiEndpoint: 'http://localhost:11434/v1',
        capabilities: JSON.stringify({ code: 0.80, text: 0.75, logic: 0.78, creative: 0.70, structure: 0.72 }),
        costPerMToken: 0,
        maxTokens: 8192,
        isActive: true,
      },
    }),
  ]);

  console.log(`✓ Created ${models.length} AI models`);

  // Create Digital Agents
  const agents = await Promise.all([
    prisma.agent.create({
      data: {
        name: '解决方案编写员',
        role: 'ERP / 方案中心',
        description: '融合医疗行业知识库与企业历史方案，快速生成技术与业务解决方案，覆盖需求分析、方案设计到交付全链条，逻辑缜密，方案价值大大提升，缩短编写机制。',
        platform: 'OpenClaw',
        status: 'online',
        securityLevel: 'S3',
        skills: JSON.stringify(['需求分析', '方案设计', '医疗知识库检索', '自动化文档生成']),
        databases: JSON.stringify(['ERP 核心库', '历史方案知识库', '行业标准数据库']),
        scope: '全集团方案中心、各事业部售前团队',
        hot: true,
        icon: 'BookOpen',
        primaryModelId: models[0].id,
      },
    }),
    prisma.agent.create({
      data: {
        name: '绘图专员',
        role: 'Design / 视觉中心',
        description: '根据文字描述快速生成高质量架构图、流程图及业务插图，支持多种风格定制。',
        platform: 'OpenClaw',
        status: 'online',
        securityLevel: 'S2',
        skills: JSON.stringify(['架构图绘制', '流程图自动生成', '多模态图像理解', '风格迁移']),
        databases: JSON.stringify(['设计素材库', '企业视觉规范库']),
        scope: '研发中心、市场部、各项目组',
        hot: true,
        icon: 'Layout',
        primaryModelId: models[3].id,
      },
    }),
    prisma.agent.create({
      data: {
        name: 'PPT 制作员',
        role: 'Office / 汇报助手',
        description: '一键生成专业演示文稿，自动排版对齐，内置丰富行业模板，大幅提升汇报效率。',
        platform: 'OpenClaw',
        status: 'online',
        securityLevel: 'S2',
        skills: JSON.stringify(['大纲自动提取', '智能排版', '图表自动生成', '模板匹配']),
        databases: JSON.stringify(['企业 PPT 模板库', '行业案例库']),
        scope: '全员通用、管理层汇报支持',
        hot: true,
        icon: 'Trello',
        primaryModelId: models[4].id,
      },
    }),
    prisma.agent.create({
      data: {
        name: '合同评审员',
        role: 'Legal / 法务系统',
        description: '智能识别合同风险项，对比历史条款，提供合规性建议，确保法务流程严谨高效。',
        platform: 'Hermes',
        status: 'online',
        securityLevel: 'S3',
        skills: JSON.stringify(['风险项识别', '条款比对', '合规性审查', '法律法规检索']),
        databases: JSON.stringify(['法务合同库', '国家法律法规库', '企业合规准则']),
        scope: '法务部、采购部、销售管理部',
        hot: true,
        icon: 'ShieldCheck',
        primaryModelId: models[0].id,
      },
    }),
    prisma.agent.create({
      data: {
        name: '计划管理员',
        role: 'Project / 计划系统',
        description: '自动化项目计划排期，实时监控进度偏差，智能预警风险点，优化资源配置。',
        platform: 'Hermes',
        status: 'online',
        securityLevel: 'S3',
        skills: JSON.stringify(['自动排期', '进度预警', '资源负载分析', '甘特图生成']),
        databases: JSON.stringify(['项目管理系统 (PMS)', '资源池数据库']),
        scope: '项目管理办公室 (PMO)、各项目经理',
        hot: true,
        icon: 'Clock',
        primaryModelId: models[4].id,
      },
    }),
    prisma.agent.create({
      data: {
        name: '研发工艺优化助手',
        role: 'R&D / 研发系统',
        description: '基于工艺知识库与 DeepSeek 模型，实现制剂研发工艺智能问答与参数优化。',
        platform: 'OpenClaw',
        status: 'online',
        securityLevel: 'S3',
        skills: JSON.stringify(['工艺参数优化', '研发问答']),
        databases: JSON.stringify(['研发工艺库']),
        scope: '研发中心',
        hot: false,
        icon: 'Cpu',
        primaryModelId: models[4].id,
      },
    }),
    prisma.agent.create({
      data: {
        name: '质量审计助手',
        role: 'QA / 质量系统',
        description: '协助审计与偏差变更过程中的方案报告生成，增强合规性。',
        platform: 'Hermes',
        status: 'busy',
        securityLevel: 'S3',
        skills: JSON.stringify(['审计报告生成', '合规检查']),
        databases: JSON.stringify(['质量管理系统']),
        scope: '质量部',
        hot: false,
        icon: 'ShieldCheck',
        primaryModelId: models[0].id,
      },
    }),
    prisma.agent.create({
      data: {
        name: 'EHS 安全助手',
        role: 'EHS / 安全系统',
        description: '快速辨识危险源并提供处置建议，实现隐患库的知识沉淀。',
        platform: 'OpenClaw',
        status: 'online',
        securityLevel: 'S2',
        skills: JSON.stringify(['危险源识别', '安全建议']),
        databases: JSON.stringify(['EHS 隐患库']),
        scope: '生产车间、安全部',
        hot: false,
        icon: 'AlertCircle',
        primaryModelId: models[3].id,
      },
    }),
    prisma.agent.create({
      data: {
        name: '财务报账助手',
        role: 'Finance / 财务系统',
        description: '对话式引导完成报账填报，实时预审合规性与制度咨询。',
        platform: 'Hermes',
        status: 'offline',
        securityLevel: 'S2',
        skills: JSON.stringify(['报账引导', '合规预审']),
        databases: JSON.stringify(['财务系统', '费用标准库']),
        scope: '全员通用',
        hot: false,
        icon: 'FileText',
        primaryModelId: models[0].id,
      },
    }),
    prisma.agent.create({
      data: {
        name: 'IT 运维助手',
        role: 'ITSM / 运维系统',
        description: '优化用户提单体验，构建智能诊断推荐能力，提升处理效率。',
        platform: 'OpenClaw',
        status: 'online',
        securityLevel: 'S2',
        skills: JSON.stringify(['智能诊断', '运维问答']),
        databases: JSON.stringify(['IT 知识库', '工单系统']),
        scope: '全员通用',
        hot: false,
        icon: 'Network',
        primaryModelId: models[2].id,
      },
    }),
  ]);

  console.log(`✓ Created ${agents.length} digital agents`);

  // Create Tasks
  const tasks = await Promise.all([
    prisma.task.create({
      data: {
        title: 'Q2 财务报表自动审计',
        description: '对 Q2 所有财务报表进行自动化合规性审计',
        prompt: '请审计Q2财务报表，检查是否存在异常交易或合规问题。',
        status: 'in-progress',
        priority: 'high',
        complexity: 4,
        domainTags: JSON.stringify(['finance', 'audit', 'compliance']),
        subStatus: '正在执行合规性扫描',
        initiatorId: demo.id,
        agentId: agents[6].id,
      },
    }),
    prisma.task.create({
      data: {
        title: '新员工入职流程图绘制',
        description: '绘制清晰的新员工入职流程图',
        prompt: '请生成一张新员工入职流程图，包含各部门审批节点。',
        status: 'todo',
        priority: 'medium',
        complexity: 2,
        domainTags: JSON.stringify(['diagram', 'hr', 'process']),
        subStatus: '等待排队中',
        initiatorId: demo.id,
        agentId: null,
      },
    }),
    prisma.task.create({
      data: {
        title: '确认 PPT 制作需求',
        description: '确认 PPT 制作需求的完整性',
        status: 'review',
        priority: 'high',
        complexity: 3,
        domainTags: JSON.stringify(['ppt', 'presentation']),
        subStatus: '等待负责人评审',
        initiatorId: demo.id,
        agentId: agents[2].id,
      },
    }),
    prisma.task.create({
      data: {
        title: '制作《使用AI心得》PPT',
        description: '生成《使用AI心得》演示文稿',
        prompt: '制作《使用AI心得》PPT，包含团队使用AI的经验总结。',
        status: 'in-progress',
        priority: 'medium',
        complexity: 3,
        domainTags: JSON.stringify(['ppt', 'ai', 'experience']),
        subStatus: '正在生成大纲',
        initiatorId: demo.id,
        agentId: agents[2].id,
      },
    }),
    prisma.task.create({
      data: {
        title: '供应商风险评估报告',
        description: '对主要供应商进行风险评估',
        prompt: '分析供应商的风险等级，包括财务状况、合规记录、供应链稳定性。',
        status: 'in-progress',
        priority: 'high',
        complexity: 4,
        domainTags: JSON.stringify(['risk', 'procurement', 'analysis']),
        subStatus: '正在抓取外部数据',
        initiatorId: demo.id,
        agentId: agents[5].id,
      },
    }),
    prisma.task.create({
      data: {
        title: 'CRM 客户数据清洗',
        description: '清洗 CRM 中的重复和无效客户数据',
        status: 'todo',
        priority: 'low',
        complexity: 2,
        domainTags: JSON.stringify(['data', 'crm', 'cleaning']),
        subStatus: '等待授权',
        initiatorId: demo.id,
        agentId: null,
      },
    }),
    prisma.task.create({
      data: {
        title: '年度安全生产总结',
        description: '生成年度安全生产总结报告',
        prompt: '生成年度安全生产总结，包含事故统计、隐患排查和改进措施。',
        status: 'todo',
        priority: 'medium',
        complexity: 3,
        domainTags: JSON.stringify(['safety', 'report', 'annual']),
        subStatus: '等待分配',
        initiatorId: demo.id,
        agentId: agents[7].id,
      },
    }),
  ]);

  console.log(`✓ Created ${tasks.length} tasks`);

  // Create Cases
  const cases = [
    {
      title: '研发-工艺优化智能助手',
      category: '研发 (R&D)',
      description: '基于工艺知识库深度蒸馏与 DeepSeek 模型微调，实现制剂研发工艺智能问答与设备调试指导。',
      tags: JSON.stringify(['DeepSeek', 'RAG', '微调']),
      painPoints: JSON.stringify(['参数空间复杂，难以系统探索', '缺乏高效的知识传承与经验迁移机制']),
      solution: '构建专属 RAG 知识库，结合 DeepSeek-R1 模型进行领域微调，提供精准的工艺参数推荐。',
      value: '研发周期缩短 40%，专家经验固化率提升 85%。',
      skills: JSON.stringify(['RAG 检索增强', '模型领域微调', '工艺参数建模']),
      recommendedModel: 'DeepSeek-R1 / Claude 3.5 Sonnet',
      openClawConfig: JSON.stringify({
        name: 'R&D Process Optimizer',
        type: 'expert',
        capabilities: ['rag', 'parameter_tuning'],
        knowledge_base: 'rd_process_v2',
      }),
      date: '2026-04-12',
    },
    {
      title: '质量-审计与偏差管理',
      category: '质量 (QA)',
      description: 'AI 辅助质量审计报告生成与偏差变更管理流程自动化。',
      tags: JSON.stringify(['合规', '审计', '偏差管理']),
      painPoints: JSON.stringify(['审计报告撰写耗时', '偏差跟踪困难']),
      solution: '构建审计知识库，AI 自动生成报告初稿，偏差状态实时追踪。',
      value: '审计周期缩短 60%，合规率提升至 99.5%。',
      skills: JSON.stringify(['报告生成', '偏差追踪', '合规检查']),
      recommendedModel: 'Claude Sonnet / GPT-4o',
      openClawConfig: JSON.stringify({ name: 'QA Audit Assistant', type: 'compliance', capabilities: ['report_generation', 'deviation_tracking'] }),
      date: '2026-04-10',
    },
    {
      title: 'EHS-安全隐患识别',
      category: '安全 (EHS)',
      description: '基于视觉大模型识别车间安全隐患，实时预警并生成处置建议。',
      tags: JSON.stringify(['安全', '视觉识别', '实时预警']),
      painPoints: JSON.stringify(['安全隐患人工巡查效率低', '历史隐患难以系统分析']),
      solution: '部署视觉 AI 模型，实时分析监控画面，自动识别安全隐患并推送给相关人员。',
      value: '隐患发现率提升 3 倍，响应时间缩短 80%。',
      skills: JSON.stringify(['图像识别', '危险源分类', '预警推送']),
      recommendedModel: 'Gemini 2.0 Flash / GPT-4o Vision',
      openClawConfig: JSON.stringify({ name: 'EHS Safety Monitor', type: 'vision', capabilities: ['hazard_detection', 'real_time_alert'] }),
      date: '2026-04-08',
    },
    {
      title: '财务-智能报账助手',
      category: '财务 (Finance)',
      description: '对话式报账引导与合规预审，降低人为错误率。',
      tags: JSON.stringify(['报账', '对话', '合规']),
      painPoints: JSON.stringify(['报账填写错误率高', '合规审核流程长']),
      solution: '构建报账对话界面，AI 实时预审并提供合规建议，自动填充标准字段。',
      value: '报账错误率降低 70%，审核时间缩短 50%。',
      skills: JSON.stringify(['对话交互', '表单填充', '合规预审']),
      recommendedModel: 'Claude Sonnet / DeepSeek V3',
      openClawConfig: JSON.stringify({ name: 'Finance Assistant', type: 'dialogue', capabilities: ['form_filling', 'compliance_check'] }),
      date: '2026-04-05',
    },
    {
      title: 'IT-智能运维助手',
      category: 'IT运维 (ITSM)',
      description: '优化 IT 工单填写体验，提供智能诊断推荐能力。',
      tags: JSON.stringify(['IT运维', '智能诊断', '工单优化']),
      painPoints: JSON.stringify(['工单描述不清导致处理慢', '常见问题重复解答']),
      solution: 'AI 辅助工单填写，智能诊断推荐解决方案，知识库自动检索。',
      value: '工单处理效率提升 45%，一线解决率提高 30%。',
      skills: JSON.stringify(['工单辅助', '智能诊断', '知识检索']),
      recommendedModel: 'GPT-4o / Claude Sonnet (Code)',
      openClawConfig: JSON.stringify({ name: 'ITSM Assistant', type: 'support', capabilities: ['ticket_enhancement', 'diagnostic_recommendation'] }),
      date: '2026-04-03',
    },
  ];

  for (const c of cases) {
    await prisma.case.create({ data: c });
  }

  console.log(`✓ Created ${cases.length} business cases`);

  // Create Value Benchmarks
  await prisma.valueBenchmark.createMany({
    data: [
      { dimension: 'labor', label: '人力替代价值', value: 4200, unit: '小时/月', configuredBy: admin.name },
      { dimension: 'labor', label: '节省人力成本', value: 84000, unit: '元/月', configuredBy: admin.name },
      { dimension: 'efficiency', label: '效率提升', value: 34, unit: '%', configuredBy: admin.name },
      { dimension: 'efficiency', label: '流程周期缩短', value: 45, unit: '%', configuredBy: admin.name },
      { dimension: 'risk', label: '合规率', value: 99.5, unit: '%', configuredBy: admin.name },
      { dimension: 'risk', label: '风险识别覆盖率', value: 95, unit: '%', configuredBy: admin.name },
    ],
  });

  console.log('✓ Created value benchmarks');

  // Create initial AgentMetrics for each agent
  for (const agent of agents) {
    const vmi = Math.random() * 50 + 50; // 50-100
    const aei = Math.random() * 40 + 50; // 50-90
    const successRate = Math.random() * 15 + 85; // 85-100
    const qualityScore = Math.random() * 10 + 88; // 88-98

    await prisma.agentMetric.create({
      data: {
        agentId: agent.id,
        periodType: 'daily',
        vmi: parseFloat(vmi.toFixed(2)),
        valueGenerated: parseFloat((Math.random() * 20000 + 5000).toFixed(2)),
        computeCostUsd: parseFloat((Math.random() * 50 + 10).toFixed(2)),
        aei: parseFloat(aei.toFixed(2)),
        errorRecurrenceRate: parseFloat((Math.random() * 10).toFixed(2)),
        contextRetentionRate: parseFloat((Math.random() * 0.2 + 0.8).toFixed(3)),
        solutionQualitySlope: parseFloat((Math.random() * 0.05).toFixed(4)),
        capabilityDriftIndex: parseFloat((Math.random() * 0.1 - 0.05).toFixed(4)),
        tasksCompleted: Math.floor(Math.random() * 20 + 5),
        tasksTotal: Math.floor(Math.random() * 25 + 5),
        successRate: parseFloat(successRate.toFixed(2)),
        avgLatencyMs: Math.floor(Math.random() * 3000 + 500),
        avgQualityScore: parseFloat(qualityScore.toFixed(2)),
        compositeScore: parseFloat((vmi * 0.25 + aei * 0.25 + successRate * 0.25 + qualityScore * 0.25).toFixed(2)),
        kpiGrade: 'B',
      },
    });
  }

  console.log(`✓ Created metrics for ${agents.length} agents`);

  console.log('\n✅ Database seed completed successfully!');
  console.log('\nDemo accounts:');
  console.log('  Admin: admin@vte.local / admin123');
  console.log('  User:  demo@vte.local / demo123');
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
