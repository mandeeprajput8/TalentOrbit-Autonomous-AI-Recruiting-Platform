import { ActivityLog, Candidate, CompanySignals, JobBrief, PipelineMetrics } from './types';
import { getMockCandidates } from './crustdata';

export const INITIAL_BRIEF: JobBrief = {
  id: "brief-sample-1",
  title: "Senior Full Stack AI Engineer (Founding Team)",
  companyName: "Nexus Autonomous",
  companyDomain: "nexus.ai",
  department: "Core Engineering",
  description: "We are an early-stage AI firm building self-governing autonomous enterprise agents. We need an exceptional Full Stack AI Engineer who has shipped production LLM pipelines, masters Next.js/TypeScript on the front, and understands distributed agent orchestration, vector retrieval, and async webhooks.",
  searchSpec: {
    roleTitle: "Senior Full Stack AI Engineer",
    seniorityLevels: ["Senior", "Staff", "Founding"],
    targetSkills: ["Next.js", "TypeScript", "Python", "LLM Orchestration", "LangGraph", "Vector Databases", "Tailwind CSS"],
    locations: ["San Francisco, CA", "New York, NY", "Remote"],
    targetCompanies: ["Scale AI", "Stripe", "Vercel", "Palantir", "Ramp"],
    excludedCompanies: ["Legacy Staffing agencies", "Generic dev shops"],
    minYearsExperience: 5,
    salaryRange: "$180,000 - $240,000 + 0.75%-1.5% Equity",
    workArrangement: "remote",
    companyDomain: "nexus.ai"
  },
  status: 'awaiting_shortlist_approval',
  createdAt: new Date().toISOString()
};

export const INITIAL_SIGNALS: CompanySignals = {
  name: "Nexus Autonomous",
  domain: "nexus.ai",
  headcount: 36,
  headcountGrowth6MoPct: 44.5,
  totalFunding: "$18.5M",
  recentFundingRound: "Series A led by Founders Fund",
  techStack: ["Next.js", "TypeScript", "Python", "FastAPI", "Postgres", "Redis", "LangChain"],
  hiringPace: "aggressive",
  summary: "AI engineering venture scaling autonomous agents for high-throughput enterprise workflows."
};

export function getInitialCandidates(): Candidate[] {
  const cands = getMockCandidates(INITIAL_BRIEF.searchSpec);
  
  // Attach scores and prefilled details to the initial 5
  cands[0].score = 96;
  cands[0].reasoning = "Exceptional dual pedigree at Scale AI and Stripe with deep hands-on multi-agent runtime leadership. High velocity contributor.";
  cands[0].concerns = "Current tenure at AgentCraft is 18 months; verify motivation for next founding leap.";
  cands[0].highlights = ["Ex-Scale AI & Stripe", "Multi-Agent Architect", "Top 1% Next.js Contributor"];
  cands[0].stage = 'shortlist_pending';
  cands[0].approvalStatus = 'unreviewed';
  
  cands[1].score = 92;
  cands[1].reasoning = "Core contributor to modern Next.js ecosystem with strong production LLM streaming and low-latency frontend architecture.";
  cands[1].concerns = "Primarily frontend-heavy in recent role; ensure backend Python orchestration readiness.";
  cands[1].highlights = ["Next.js Contributor", "Low-latency UI Architect", "7y Engineering Tenure"];
  cands[1].stage = 'shortlist_pending';
  cands[1].approvalStatus = 'unreviewed';

  cands[2].score = 88;
  cands[2].reasoning = "Extensive Palantir data synthesis background with recent enterprise RAG and autonomous ingestion system design.";
  cands[2].concerns = "Located in Austin, TX; confirms remote preference.";
  cands[2].highlights = ["Ex-Palantir Foundry", "High-throughput RAG", "Strong systems fundamentals"];
  cands[2].stage = 'shortlist_pending';
  cands[2].approvalStatus = 'unreviewed';

  cands[3].score = 84;
  cands[3].reasoning = "Two-time YC startup alumni with proven scrappy execution across Next.js and Supabase infrastructure.";
  cands[3].concerns = "Slightly less direct LLM framework work compared to top 2 profiles.";
  cands[3].highlights = ["2x YC Alumni", "Full Stack Generalist", "Fast Shipper"];
  cands[3].stage = 'shortlist_pending';
  cands[3].approvalStatus = 'unreviewed';

  cands[4].score = 81;
  cands[4].reasoning = "Solid AWS Bedrock foundation and active open source contributions to autonomous agent workflows.";
  cands[4].concerns = "Recent work is more infrastructure oriented than user-facing Next.js UI.";
  cands[4].highlights = ["Ex-AWS Bedrock", "Open Source Agent Creator", "Distributed Systems"];
  cands[4].stage = 'shortlist_pending';
  cands[4].approvalStatus = 'unreviewed';

  return cands;
}

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: "log-1",
    timestamp: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    agent: "brief_parser",
    message: "Job brief parsed and converted to structured search spec",
    detail: "Extracted: Senior Full Stack AI Engineer, 5+ yrs exp, target skills: Next.js, TypeScript, Python, LangGraph.",
    level: "success"
  },
  {
    id: "log-2",
    timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
    agent: "sourcing_agent",
    message: "Crustdata API query dispatched across professional profiles",
    detail: "Queried real-time talent pool with filters: current title 'Engineer', location US/Remote, verified active profiles.",
    level: "info"
  },
  {
    id: "log-3",
    timestamp: new Date(Date.now() - 1000 * 60 * 12).toISOString(),
    agent: "sourcing_agent",
    message: "Enriched 112 candidate profiles with tenure, GitHub, and employment history",
    detail: "Fetched career trajectory, role transitions, and employer firmographics.",
    level: "success"
  },
  {
    id: "log-4",
    timestamp: new Date(Date.now() - 1000 * 60 * 8).toISOString(),
    agent: "scoring_agent",
    message: "Autonomous scoring agent ranked candidates against brief criteria",
    detail: "Scored 112 candidates; filtered top 5 scoring ≥ 80% with evidence-based reasoning and risk flags.",
    level: "success"
  },
  {
    id: "log-5",
    timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString(),
    agent: "approval_gate",
    message: "HUMAN JUDGMENT REQUIRED: Shortlist of 5 candidates ready for founder review",
    detail: "Sent notifications to Slack #recruiting-approvals and Telegram bot. Awaiting founder approval.",
    level: "action_required"
  }
];

export const INITIAL_METRICS: PipelineMetrics = {
  totalSourced: 112,
  totalScored: 112,
  totalShortlisted: 5,
  totalApproved: 2,
  totalContacted: 2,
  totalReplied: 1,
  replyRatePct: 50.0,
  averageMatchScore: 88.2,
  hoursSavedVsAgency: 38,
  estimatedCostSavings: 28500
};

export const GUEST_DUMMY_BRIEF: JobBrief = {
  id: 'guest-demo-brief',
  title: 'Full Stack Software Engineer (Demo)',
  companyName: 'Acme Demo Corp',
  companyDomain: 'acme-demo.example',
  department: 'Engineering',
  description:
    'Sample job brief for guest preview. Log in as a company HR mediator to post real job briefs, source live candidates via Crustdata, and manage your hiring history.',
  searchSpec: {
    roleTitle: 'Full Stack Software Engineer',
    seniorityLevels: ['Mid', 'Senior'],
    targetSkills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
    locations: ['Remote (US)'],
    targetCompanies: ['Example Corp', 'Sample Tech'],
    excludedCompanies: ['Staffing Agencies'],
    minYearsExperience: 4,
    salaryRange: '$140,000 - $175,000',
    workArrangement: 'remote',
    companyDomain: 'acme-demo.example',
  },
  status: 'awaiting_shortlist_approval',
  createdAt: new Date().toISOString(),
};

export function getGuestDummyCandidates(): Candidate[] {
  return [
    {
      id: 'guest-1',
      name: 'John Doe',
      headline: 'Senior Full Stack Engineer @ Example Tech',
      currentCompany: 'Example Tech',
      currentTitle: 'Senior Software Engineer',
      location: 'San Francisco, CA (Remote)',
      linkedinUrl: 'https://linkedin.com',
      yearsOfExperience: 6,
      skills: ['React', 'TypeScript', 'Node.js', 'PostgreSQL'],
      workHistory: [
        { title: 'Senior Software Engineer', company: 'Example Tech', durationMonths: 28, isCurrent: true, description: 'Built customer web dashboard and REST APIs.' },
        { title: 'Software Engineer', company: 'Sample Systems', durationMonths: 24, isCurrent: false, description: 'Full stack TypeScript application development.' },
      ],
      score: 94,
      reasoning: 'Strong match across React, TypeScript, and PostgreSQL with 6 years of full stack delivery.',
      concerns: 'Dummy preview profile — log in as HR to source real candidates.',
      highlights: ['6y Full Stack', 'TypeScript & React'],
      stage: 'shortlist_pending',
      approvalStatus: 'unreviewed',
      email: 'john.doe@example.com',
    },
    {
      id: 'guest-2',
      name: 'Jane Smith',
      headline: 'Full Stack Developer @ Demo Cloud',
      currentCompany: 'Demo Cloud',
      currentTitle: 'Full Stack Developer',
      location: 'New York, NY (Remote)',
      linkedinUrl: 'https://linkedin.com',
      yearsOfExperience: 5,
      skills: ['Next.js', 'TypeScript', 'Node.js', 'Tailwind CSS'],
      workHistory: [
        { title: 'Full Stack Developer', company: 'Demo Cloud', durationMonths: 22, isCurrent: true, description: 'Led frontend architecture and API integrations.' },
      ],
      score: 89,
      reasoning: 'Solid Next.js and Node.js background aligned with startup product delivery.',
      concerns: 'Dummy preview profile — log in as HR to source real candidates.',
      highlights: ['Next.js Specialist', '5y Experience'],
      stage: 'shortlist_pending',
      approvalStatus: 'unreviewed',
      email: 'jane.smith@example.com',
    },
    {
      id: 'guest-3',
      name: 'Alex Johnson',
      headline: 'Software Engineer @ Placeholder Labs',
      currentCompany: 'Placeholder Labs',
      currentTitle: 'Software Engineer',
      location: 'Austin, TX (Remote)',
      linkedinUrl: 'https://linkedin.com',
      yearsOfExperience: 4,
      skills: ['React', 'JavaScript', 'PostgreSQL', 'Docker'],
      workHistory: [
        { title: 'Software Engineer', company: 'Placeholder Labs', durationMonths: 30, isCurrent: true, description: 'Maintained core SaaS backend services.' },
      ],
      score: 84,
      reasoning: 'Good foundational SaaS engineering experience with Postgres and React.',
      concerns: 'Dummy preview profile — log in as HR to source real candidates.',
      highlights: ['SaaS Backend', 'Postgres & React'],
      stage: 'shortlist_pending',
      approvalStatus: 'unreviewed',
      email: 'alex.johnson@example.com',
    },
    {
      id: 'guest-4',
      name: 'Sam Wilson',
      headline: 'Backend & Web Engineer @ TestCorp',
      currentCompany: 'TestCorp',
      currentTitle: 'Software Engineer',
      location: 'Seattle, WA (Remote)',
      linkedinUrl: 'https://linkedin.com',
      yearsOfExperience: 5,
      skills: ['TypeScript', 'Node.js', 'GraphQL', 'AWS'],
      workHistory: [
        { title: 'Software Engineer', company: 'TestCorp', durationMonths: 26, isCurrent: true, description: 'Built GraphQL microservices and CI pipelines.' },
      ],
      score: 80,
      reasoning: 'Reliable Node.js/TypeScript backend skillset with cloud deployment experience.',
      concerns: 'Dummy preview profile — log in as HR to source real candidates.',
      highlights: ['Node.js & GraphQL', 'AWS'],
      stage: 'shortlist_pending',
      approvalStatus: 'unreviewed',
      email: 'sam.wilson@example.com',
    },
  ];
}
