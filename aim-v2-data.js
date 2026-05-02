// AI Impact Model v2 — Data layer, agent definitions, scoring logic

// ─── AGENT HIERARCHY ─────────────────────────────────────────────────────────
const AGENT_TIERS = {
  student: [
    { id: 'doc_reader', name: 'Doc Reader', role: 'Extracts raw facts from documents', color: '#6366F1', glyph: '◈', tier: 'student', model: 'haiku' },
    { id: 'entity_extractor', name: 'Entity Extractor', role: 'Identifies tech, team, budget, timeline', color: '#8B5CF6', glyph: '◇', tier: 'student', model: 'haiku' },
    { id: 'data_profiler', name: 'Data Profiler', role: 'Assesses data sources and readiness', color: '#7C3AED', glyph: '⬡', tier: 'student', model: 'haiku' },
    { id: 'tech_scanner', name: 'Tech Scanner', role: 'Maps infrastructure and integrations', color: '#5B21B6', glyph: '△', tier: 'student', model: 'haiku' },
    { id: 'risk_detector', name: 'Risk Detector', role: 'Flags ethics, compliance, latency risks', color: '#4C1D95', glyph: '✦', tier: 'student', model: 'haiku' },
  ],
  teacher: [
    { id: 'problem_analyst', name: 'Problem Analyst', role: 'Debates problem-solution fit', color: '#0EA5E9', glyph: '○', tier: 'teacher', model: 'haiku' },
    { id: 'feasibility_judge', name: 'Feasibility Judge', role: 'Challenges technical assumptions', color: '#0284C7', glyph: '□', tier: 'teacher', model: 'haiku' },
    { id: 'value_estimator', name: 'Value Estimator', role: 'Debates ROI and business impact', color: '#0369A1', glyph: '◉', tier: 'teacher', model: 'haiku' },
    { id: 'talent_assessor', name: 'Talent Assessor', role: 'Cross-examines team capability claims', color: '#075985', glyph: '◎', tier: 'teacher', model: 'haiku' },
  ],
  expert: [
    { id: 'virtual_cto', name: 'Virtual CTO', role: 'Final investment decision authority', color: '#5B2D8E', glyph: '★', tier: 'expert', model: 'sonnet' },
  ]
};

const ALL_AGENTS = [
  ...AGENT_TIERS.student,
  ...AGENT_TIERS.teacher,
  ...AGENT_TIERS.expert
];

// ─── DIMENSIONS & PILLARS ────────────────────────────────────────────────────
const PILLARS = [
  { id: 'problem', name: 'Problem Fit', color: '#E74C3C', benchmark: 72, weight: 0.22 },
  { id: 'data', name: 'Data Readiness', color: '#3498DB', benchmark: 68, weight: 0.20 },
  { id: 'technical', name: 'Technical Stack', color: '#27AE60', benchmark: 74, weight: 0.18 },
  { id: 'talent', name: 'Talent & Org', color: '#9B59B6', benchmark: 65, weight: 0.15 },
  { id: 'execution', name: 'Execution', color: '#F39C12', benchmark: 70, weight: 0.15 },
  { id: 'interop', name: 'Interoperability', color: '#1ABC9C', benchmark: 66, weight: 0.10 },
];

const DIMENSIONS = [
  { id: 'structured', pillar: 'problem', name: 'Structured', score: 4.8, weight: 1.2, risk: 'low' },
  { id: 'deployable', pillar: 'problem', name: 'Deployable', score: 4.5, weight: 1.1, risk: 'low' },
  { id: 'recurring', pillar: 'problem', name: 'Recurring', score: 4.7, weight: 1.0, risk: 'low' },
  { id: 'interconnections', pillar: 'problem', name: 'Interconnections', score: 2.8, weight: 0.9, risk: 'high' },
  { id: 'quality', pillar: 'data', name: 'Data Quality', score: 4.9, weight: 1.3, risk: 'low' },
  { id: 'availability', pillar: 'data', name: 'Availability', score: 3.6, weight: 1.2, risk: 'medium' },
  { id: 'latency', pillar: 'data', name: 'Latency', score: 2.4, weight: 1.1, risk: 'high' },
  { id: 'ethics', pillar: 'data', name: 'Ethics Risk', score: 2.2, weight: 1.2, risk: 'high' },
  { id: 'privacy', pillar: 'data', name: 'Privacy Risk', score: 3.9, weight: 1.0, risk: 'medium' },
  { id: 'technical_depth', pillar: 'technical', name: 'Technical Depth', score: 4.3, weight: 1.1, risk: 'low' },
  { id: 'integration', pillar: 'technical', name: 'Integration', score: 4.1, weight: 1.0, risk: 'low' },
  { id: 'mlops', pillar: 'technical', name: 'MLOps Maturity', score: 3.0, weight: 0.9, risk: 'medium' },
  { id: 'team_quality', pillar: 'talent', name: 'Team Quality', score: 4.2, weight: 1.1, risk: 'low' },
  { id: 'citizen_ds', pillar: 'talent', name: 'Citizen DS', score: 2.8, weight: 0.8, risk: 'high' },
  { id: 'change_mgmt', pillar: 'execution', name: 'Change Management', score: 4.0, weight: 1.0, risk: 'low' },
  { id: 'leadership', pillar: 'execution', name: 'Leadership Buy-in', score: 4.1, weight: 1.2, risk: 'low' },
  { id: 'resources', pillar: 'interop', name: 'Resources', score: 4.6, weight: 0.9, risk: 'low' },
  { id: 'culture', pillar: 'interop', name: 'Data Culture', score: 3.9, weight: 1.0, risk: 'medium' },
];

// ─── EXAMPLE PROJECTS ────────────────────────────────────────────────────────
const EXAMPLE_PROJECTS = [
  {
    id: 'gtc',
    name: 'Global Trade Compliance AI',
    status: 'active',
    score: 74,
    verdict: 'CONDITIONAL',
    brief: 'Automated AI/ML to classify Global Trade Compliance transactions as False Positive or requiring review across 14 markets. Ongoing daily process, well-defined pipeline with clear business objective and measurable KPIs.',
    docs: 'Tech: Python, AWS SageMaker, Snowflake, MLflow CI/CD pipeline. Team: 6 data scientists, 2 ML engineers, dedicated ML ops engineer. Data: 2M transactions/month from SAP GTS, 5-year history available, validated and clean. Budget: $12M fully funded. Stakeholders: Compliance, Legal, Trade Ops. Executive sponsor: Chief Compliance Officer.',
    pillarScores: { problem: 88, data: 62, technical: 82, talent: 70, execution: 78, interop: 66 }
  },
  {
    id: 'pm',
    name: 'Predictive Maintenance AI',
    status: 'active',
    score: 81,
    verdict: 'INVEST',
    brief: 'ML-based predictive maintenance for 2,400 manufacturing assets across 6 plants. Goal: reduce unplanned downtime by 35% and cut maintenance costs by 20%.',
    docs: 'Tech: Azure ML, IoT Hub, PySpark. Team: 4 data scientists, 3 IoT engineers. Data: sensor streams from 2,400 assets, 3-year history. Budget: $4.5M approved. Sponsor: VP Operations.',
    pillarScores: { problem: 90, data: 78, technical: 85, talent: 72, execution: 80, interop: 74 }
  },
  {
    id: 'churn',
    name: 'Customer Churn Intelligence',
    status: 'at-risk',
    score: 42,
    verdict: 'KILL',
    brief: 'Real-time churn prediction for 2.3M B2C subscribers. 90-day early warning with personalized retention offers.',
    docs: 'Tech: Databricks, MLflow. Team: 2 data scientists (part-time), 1 ML engineer. Budget: $800K partially approved. No executive sponsor confirmed.',
    pillarScores: { problem: 72, data: 44, technical: 58, talent: 28, execution: 32, interop: 40 }
  },
  {
    id: 'fraud',
    name: 'Real-Time Fraud Detection',
    status: 'active',
    score: 68,
    verdict: 'CONDITIONAL',
    brief: 'ML ensemble to detect payment fraud in real-time across 3 banking channels. Target: reduce false positives by 40%, catch rate >95%.',
    docs: 'Tech: Kafka, Spark Streaming, XGBoost. Team: 5 data scientists, 4 engineers. Data: 500M transactions/year, labeled fraud cases. Budget: $7M. Regulatory compliance required.',
    pillarScores: { problem: 82, data: 70, technical: 74, talent: 60, execution: 62, interop: 58 }
  }
];

// ─── SCORING ─────────────────────────────────────────────────────────────────
function computePillarScores(dims) {
  const acc = {};
  dims.forEach(d => {
    if (!acc[d.pillar]) acc[d.pillar] = { sum: 0, w: 0 };
    acc[d.pillar].sum += d.score * d.weight;
    acc[d.pillar].w += d.weight;
  });
  const out = {};
  Object.entries(acc).forEach(([k, v]) => { out[k] = Math.round((v.sum / v.w) * 20); });
  return out;
}

function getOverallScore(ps) {
  let total = 0, wSum = 0;
  PILLARS.forEach(p => {
    total += (ps[p.id] || 0) * p.weight;
    wSum += p.weight;
  });
  return Math.round(total / wSum);
}

function getVerdict(score) {
  if (score >= 75) return { label: 'INVEST', color: '#27AE60', bg: '#E8F8F0', dark: '#1a4d2e', icon: '✅' };
  if (score >= 55) return { label: 'CONDITIONAL', color: '#E8B931', bg: '#FEF9E7', dark: '#4d3a00', icon: '⚠️' };
  return { label: 'KILL', color: '#E74C3C', bg: '#FDEDEC', dark: '#4d1a1a', icon: '🛑' };
}

// ─── KNOWLEDGE GRAPH SEED DATA ───────────────────────────────────────────────
function generateGraphNodes(projectName, brief, docs) {
  const combined = (brief + ' ' + docs).toLowerCase();
  const nodes = [];
  const edges = [];
  
  // Document node
  nodes.push({ id: 'doc_brief', label: 'Project Brief', type: 'document', x: 0, y: 0 });
  if (docs) nodes.push({ id: 'doc_supporting', label: 'Supporting Docs', type: 'document', x: 0, y: 0 });

  // Tech entities
  const techs = ['python', 'aws', 'sagemaker', 'snowflake', 'mlflow', 'azure', 'databricks', 'spark', 'kafka', 'tableau', 'pytorch', 'tensorflow', 'kubernetes', 'docker'];
  techs.forEach(t => {
    if (combined.includes(t)) {
      nodes.push({ id: 'tech_' + t, label: t.charAt(0).toUpperCase() + t.slice(1), type: 'tech', x: 0, y: 0 });
      edges.push({ source: 'doc_brief', target: 'tech_' + t, weight: 1 });
    }
  });

  // Team entities
  const roles = ['data scientist', 'ml engineer', 'mlops', 'product manager', 'engineer', 'analyst'];
  roles.forEach(r => {
    if (combined.includes(r.toLowerCase())) {
      const id = 'team_' + r.replace(/\s+/g, '_');
      if (!nodes.find(n => n.id === id)) {
        nodes.push({ id, label: r.split(' ').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '), type: 'team', x: 0, y: 0 });
        edges.push({ source: 'doc_brief', target: id, weight: 1 });
      }
    }
  });

  // Risk nodes — always present
  nodes.push({ id: 'risk_latency', label: 'Latency Risk', type: 'risk', x: 0, y: 0 });
  nodes.push({ id: 'risk_ethics', label: 'Ethics Risk', type: 'risk', x: 0, y: 0 });
  
  // Gap nodes
  nodes.push({ id: 'gap_explainability', label: 'Explainability Gap', type: 'gap', x: 0, y: 0 });
  nodes.push({ id: 'gap_governance', label: 'Governance Gap', type: 'gap', x: 0, y: 0 });
  
  // Connect risks to tech
  edges.push({ source: 'risk_latency', target: 'gap_explainability', weight: 2 });
  edges.push({ source: 'risk_ethics', target: 'gap_governance', weight: 2 });

  return { nodes, edges };
}

// ─── ACTIONS ──────────────────────────────────────────────────────────────────
const RECOMMENDED_ACTIONS = [
  { id: 'a1', title: 'Implement streaming data pipeline', pillar: 'Data Readiness', dimension: 'Latency', lift: 6, cost: '$$', days: 90, priority: 'Critical', why: 'Batch processing creates 4-8h stale insights. Streaming via Kafka/Kinesis eliminates this bottleneck.' },
  { id: 'a2', title: 'Deploy bias detection framework', pillar: 'Data Readiness', dimension: 'Ethics Risk', lift: 5, cost: '$', days: 30, priority: 'Critical', why: 'Compliance classification across 14 markets requires SHAP + Fairlearn for audit trails.' },
  { id: 'a3', title: 'Define 12-month OKR framework', pillar: 'Execution', dimension: 'Leadership', lift: 4, cost: '$', days: 14, priority: 'High', why: 'Single KPI (FP rate) insufficient for board reporting. Add revenue impact and SLA adherence metrics.' },
  { id: 'a4', title: 'Add model explainability layer', pillar: 'Technical Stack', dimension: 'MLOps Maturity', lift: 5, cost: '$', days: 45, priority: 'High', why: 'SHAP integration provides per-decision audit trails required by regulators in EU markets.' },
  { id: 'a5', title: 'Citizen DS enablement program', pillar: 'Talent & Org', dimension: 'Citizen DS', lift: 3, cost: '$$', days: 120, priority: 'Medium', why: 'Reduce team dependency by enabling business users with self-service analytics tools.' },
];

// ─── ROLE-BASED GAP QUESTIONS ────────────────────────────────────────────────
const ROLE_QUESTIONS = {
  pm: [
    'What does success look like in 12 months? Be specific about measurable outcomes.',
    'What are the top 3 reasons this project could fail?',
    'Who are the key stakeholders and do they actively support this initiative?',
    'What is the biggest data challenge you anticipate?',
  ],
  engineer: [
    'Describe your current ML pipeline architecture end-to-end.',
    'What is the real-time SLA requirement for model predictions?',
    'How mature is your MLOps practice? Do you have automated retraining?',
    'What data governance and compliance frameworks are in place?',
  ],
  cto: [
    'On a scale of 1-5, how strategically important is this to the business?',
    'What is the opportunity cost of NOT doing this project?',
    'Have you budgeted for model maintenance and drift monitoring post-launch?',
    'What would make you kill this project at the 6-month mark?',
  ]
};

// Export
if (typeof window !== 'undefined') {
  window.AIMv2 = {
    AGENT_TIERS, ALL_AGENTS, PILLARS, DIMENSIONS,
    EXAMPLE_PROJECTS, RECOMMENDED_ACTIONS, ROLE_QUESTIONS,
    computePillarScores, getOverallScore, getVerdict, generateGraphNodes
  };
}
