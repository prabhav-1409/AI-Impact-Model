// AI Impact Model — shared data, scoring logic, and seed content

const EXAMPLES = [
  {
    name: "Global Trade Compliance AI",
    brief: "Automated AI/ML to classify Global Trade Compliance transactions as False Positive or requiring review across 14 markets. Ongoing daily process, well-defined pipeline with clear business objective and measurable KPIs.",
    docs: "Tech: Python, AWS SageMaker, Snowflake, MLflow CI/CD pipeline. Team: 6 data scientists, 2 ML engineers, dedicated ML ops engineer. Data: 2M transactions/month from SAP GTS, 5-year history available, validated and clean. Budget: $12M fully funded. Stakeholders: Compliance, Legal, Trade Ops. Executive sponsor: Chief Compliance Officer. Dashboard delivery via Tableau. Training program for business users planned. Data-driven culture with analytics maturity. Change management champion identified."
  },
  {
    name: "Predictive Maintenance AI",
    brief: "ML-based predictive maintenance system for 2,400 manufacturing assets across 6 plants. Goal: reduce unplanned downtime by 35% and cut maintenance costs by 20% within 18 months.",
    docs: "Tech: Azure ML, IoT Hub, PySpark. Team: 4 data scientists, 3 IoT engineers. Data: sensor streams from 2,400 assets, 3-year history in Azure Data Lake. Budget: $4.5M approved. Sponsor: VP Operations. Timeline: 18 months. Some legacy PLC systems require custom connectors."
  },
  {
    name: "Customer Churn Intelligence",
    brief: "Real-time churn prediction and intervention engine for 2.3M B2C subscribers. Identify at-risk customers 90 days before churn, trigger personalized retention offers with expected 12% reduction in monthly churn rate.",
    docs: "Tech: Databricks, MLflow, Salesforce Marketing Cloud. Team: 2 data scientists (part-time), 1 ML engineer. Data: transactional + behavioral, 18-month history. Budget: $800K, partially approved. No executive sponsor confirmed. Competing priorities in Q3."
  }
];

const AGENTS = [
  { id: "orchestrator", name: "Orchestrator", glyph: "◉", color: "#5B2D8E", role: "Coordinating analysis" },
  { id: "doc_intel", name: "Doc Intelligence", glyph: "◈", color: "#2980B9", role: "Reading your documents" },
  { id: "problem", name: "Problem Analyst", glyph: "△", color: "#27AE60", role: "Evaluating problem fit" },
  { id: "data", name: "Data Analyst", glyph: "◇", color: "#16A085", role: "Assessing data readiness" },
  { id: "tech", name: "Tech Analyst", glyph: "⬡", color: "#8E44AD", role: "Reviewing infrastructure" },
  { id: "talent", name: "Talent Analyst", glyph: "○", color: "#E67E22", role: "Evaluating team capability" },
  { id: "execution", name: "Execution Analyst", glyph: "□", color: "#C0392B", role: "Checking execution capacity" },
  { id: "gap", name: "Gap Detector", glyph: "◎", color: "#F39C12", role: "Finding knowledge gaps" },
  { id: "stress", name: "Stress Diagnostician", glyph: "✦", color: "#E74C3C", role: "Scanning stress patterns" },
  { id: "action", name: "Action Advisor", glyph: "★", color: "#27AE60", role: "Building recommendations" }
];

const SWARM_DEBATE_SCRIPTS = {
  "Global Trade Compliance AI": [
    { agent: "doc_intel", stance: "adds_insight", content: "Extracted corpus: Python/SageMaker/Snowflake stack confirmed. $12M budget, 5-year clean data history, 6 data scientists. MLflow CI/CD pipeline in place. Compliance + Legal stakeholders identified.", confidence: 94 },
    { agent: "problem", stance: "agrees", content: "Problem fit is excellent. Binary classification with clear KPIs — False Positive rate reduction is measurable and bounded. 14-market scope adds regulatory complexity but the business case is well-defined.", confidence: 91 },
    { agent: "data", stance: "agrees", content: "2M transactions/month with 5-year validated history from SAP GTS is strong. Snowflake integration is clean. I'm flagging Cost as latency — batch processing may create SLA issues if real-time decisions are needed.", confidence: 88 },
    { agent: "tech", stance: "challenges", content: "SageMaker + MLflow is solid but I see a gap: no mention of model governance or explainability tooling. Compliance use cases require audit trails. Recommend adding SHAP or similar interpretability layer.", confidence: 82 },
    { agent: "talent", stance: "agrees", content: "6 data scientists + 2 ML engineers + dedicated MLOps is above-average resourcing. Change management champion identified is a positive signal. Business user training program planned — good.", confidence: 90 },
    { agent: "execution", stance: "agrees", content: "Well-structured execution profile. CI/CD pipeline reduces deployment risk. Tableau for dashboards is pragmatic. Recurring daily process is well-suited to MLOps patterns.", confidence: 87 },
    { agent: "gap", stance: "challenges", content: "I'm detecting 2 knowledge gaps: (1) What does success look like in 12 months beyond FP rate? (2) How is leadership priority rated — is the CCO actively sponsoring or just nominal?", confidence: 78 },
    { agent: "stress", stance: "challenges", content: "Stress pattern detected: Data latency risk. Batch processing creates state lag — insights may be stale. Also: Ethics Risk signal — bias detection framework not mentioned for a compliance classification system.", confidence: 75 },
    { agent: "action", stance: "adds_insight", content: "Top 3 priority actions: (1) Implement streaming data pipeline to address latency. (2) Deploy bias detection framework for regulatory compliance. (3) Define 12-month OKRs beyond FP rate reduction.", confidence: 92 },
    { agent: "orchestrator", stance: "consensus", content: "Consensus: Strong investment candidate. Score projection: 70–76/100. Primary risks are data latency and ethics/explainability gaps. 2 gap-fill questions flagged. Recommend proceeding with targeted remediation on streaming architecture.", confidence: 88 }
  ]
};

const GAP_QUESTIONS = [
  "What does success look like in 12 months?",
  "On a scale of 1–5, how would you rate leadership priority for this project?",
  "Has a model governance or explainability requirement been defined?",
  "What is the real-time SLA requirement for transaction classification?"
];

const DIMENSIONS = [
  // Problem pillar
  { id: "structured", pillar: "Problem", name: "Structured", score: 4.8, weight: 1.2, risk: "low" },
  { id: "deployable", pillar: "Problem", name: "Deployable", score: 4.5, weight: 1.1, risk: "low" },
  { id: "recurring", pillar: "Problem", name: "Recurring", score: 4.7, weight: 1.0, risk: "low" },
  { id: "interconnections", pillar: "Problem", name: "Interconnections", score: 2.8, weight: 0.9, risk: "high" },
  // Data pillar
  { id: "quality", pillar: "Data", name: "Quality", score: 4.9, weight: 1.3, risk: "low" },
  { id: "availability", pillar: "Data", name: "Availability", score: 3.6, weight: 1.2, risk: "medium" },
  { id: "cost_ml", pillar: "Data", name: "Cost (ML)", score: 3.8, weight: 0.9, risk: "medium" },
  { id: "latency", pillar: "Data", name: "Latency", score: 2.4, weight: 1.1, risk: "high" },
  { id: "ethics_risk", pillar: "Data", name: "Ethics Risk", score: 2.2, weight: 1.2, risk: "high" },
  { id: "privacy_risk", pillar: "Data", name: "Privacy Risk", score: 3.9, weight: 1.0, risk: "medium" },
  // Technical pillar
  { id: "technical", pillar: "Technical", name: "Technical", score: 4.3, weight: 1.1, risk: "low" },
  { id: "integration", pillar: "Technical", name: "Integration", score: 4.1, weight: 1.0, risk: "low" },
  { id: "orchestration", pillar: "Technical", name: "Orchestration", score: 3.0, weight: 0.9, risk: "medium" },
  // Talent pillar
  { id: "insights_platform", pillar: "Talent", name: "Insights Platform", score: 3.9, weight: 0.9, risk: "medium" },
  { id: "citizen_ds", pillar: "Talent", name: "Citizen DS", score: 2.8, weight: 0.8, risk: "high" },
  { id: "tech_expertise", pillar: "Talent", name: "Tech Expertise", score: 4.3, weight: 1.1, risk: "low" },
  // Execution pillar
  { id: "change_agent", pillar: "Execution", name: "Change Agent", score: 4.0, weight: 1.0, risk: "low" },
  { id: "leadership", pillar: "Execution", name: "Leadership", score: 4.1, weight: 1.2, risk: "low" },
  // Interoperability pillar
  { id: "resources", pillar: "Interoperability", name: "Resources", score: 4.6, weight: 0.9, risk: "low" },
  { id: "dl_culture", pillar: "Interoperability", name: "D&A Culture", score: 3.9, weight: 1.0, risk: "medium" }
];

const PILLAR_CONFIGS = [
  { id: "problem", name: "Problem", color: "#E74C3C", benchmark: 72 },
  { id: "data", name: "Data", color: "#3498DB", benchmark: 68 },
  { id: "technical", name: "Technical", color: "#2ECC71", benchmark: 74 },
  { id: "talent", name: "Talent & Org", color: "#9B59B6", benchmark: 65 },
  { id: "execution", name: "Execution", color: "#F39C12", benchmark: 70 },
  { id: "interop", name: "Interoperability", color: "#1ABC9C", benchmark: 66 }
];

function computePillarScores(dims) {
  const pillars = {};
  const pillarMap = {
    "Problem": "problem", "Data": "data", "Technical": "technical",
    "Talent": "talent", "Execution": "execution", "Interoperability": "interop"
  };
  dims.forEach(d => {
    const key = pillarMap[d.pillar];
    if (!pillars[key]) pillars[key] = { sum: 0, weight: 0 };
    pillars[key].sum += d.score * d.weight;
    pillars[key].weight += d.weight;
  });
  const result = {};
  Object.entries(pillars).forEach(([k, v]) => {
    result[k] = Math.round((v.sum / v.weight) * 20);
  });
  return result;
}

function getOverallScore(pillarScores) {
  const weights = { problem: 0.22, data: 0.20, technical: 0.18, talent: 0.15, execution: 0.15, interop: 0.10 };
  let total = 0, wSum = 0;
  Object.entries(pillarScores).forEach(([k, v]) => {
    total += (v || 0) * (weights[k] || 0);
    wSum += weights[k] || 0;
  });
  return Math.round(total / wSum);
}

function getScoreLabel(score) {
  if (score >= 75) return { label: "STRONG INVESTMENT", color: "#27AE60", bg: "#E8F8F0" };
  if (score >= 55) return { label: "CONDITIONAL", color: "#E8B931", bg: "#FEF9E7" };
  return { label: "HIGH RISK", color: "#E74C3C", bg: "#FDEDEC" };
}

const RECOMMENDED_ACTIONS = [
  {
    id: "a1", title: "Implement streaming data pipeline", pillar: "Data", dimension: "Latency",
    lift: 6, cost: "$$", days: 90, priority: "High",
    why: "Batch processing creates a 4-8 hour state lag, making insights stale for real-time compliance decisions. Streaming via Kafka or Kinesis eliminates this bottleneck and directly lifts the Latency dimension."
  },
  {
    id: "a2", title: "Deploy bias detection framework", pillar: "Data", dimension: "Ethics Risk",
    lift: 5, cost: "$", days: 30, priority: "Critical",
    why: "Compliance classification systems face regulatory scrutiny. A bias detection layer (SHAP + Fairlearn) protects against discriminatory outcomes and satisfies audit requirements across 14 markets."
  },
  {
    id: "a3", title: "Define 12-month OKRs beyond FP rate", pillar: "Execution", dimension: "Leadership",
    lift: 4, cost: "$", days: 14, priority: "Medium",
    why: "A single KPI (FP rate) is insufficient for board reporting. Adding revenue impact, SLA adherence, and market coverage metrics creates a defensible investment narrative."
  },
  {
    id: "a4", title: "Add model explainability layer (SHAP)", pillar: "Technical", dimension: "Integration",
    lift: 5, cost: "$", days: 45, priority: "High",
    why: "Explainability is required for compliance use cases. SHAP integration provides regulators with per-decision audit trails without compromising model performance."
  },
  {
    id: "a5", title: "Expand Citizen DS capability program", pillar: "Talent", dimension: "Citizen DS",
    lift: 3, cost: "$$", days: 120, priority: "Medium",
    why: "Business users need self-service analytics to reduce dependency on data science team for routine queries. A structured enablement program lifts the Citizen DS dimension score."
  }
];

const BOARD_METRICS = {
  projectedROI: "175%",
  successProbability: "81%",
  timeToValue: "7mo",
  paybackPeriod: "4mo",
  totalImpact: "$861K"
};

const VALUE_STREAMS = [
  { name: "Base Investment", value: -392, color: "#E74C3C" },
  { name: "Cost Reduction", value: 129, color: "#27AE60" },
  { name: "Revenue Uplift", value: 413, color: "#3498DB" },
  { name: "Risk Mitigation", value: 110, color: "#9B59B6" },
  { name: "Productivity Gain", value: 212, color: "#F39C12" }
];

const PROJECTED_OUTCOMES = [
  { name: "Decision Speed", before: "-7 days", after: "+3", change: 40, positive: true },
  { name: "Prediction Accuracy", before: "62%", after: "+9%", change: 17, positive: true },
  { name: "Manual Effort", before: "100%", after: "-43%", change: -37, positive: false },
  { name: "Error Rate", before: "18%", after: "-6.2%", change: -48, positive: false }
];

// Export for use in components
if (typeof window !== 'undefined') {
  window.AIMData = {
    EXAMPLES, AGENTS, SWARM_DEBATE_SCRIPTS, GAP_QUESTIONS,
    DIMENSIONS, PILLAR_CONFIGS, RECOMMENDED_ACTIONS, BOARD_METRICS,
    VALUE_STREAMS, PROJECTED_OUTCOMES,
    computePillarScores, getOverallScore, getScoreLabel
  };
}
