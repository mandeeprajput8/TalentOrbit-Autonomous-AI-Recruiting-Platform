export type AgentStatus = 'idle' | 'working' | 'done' | 'waiting_approval' | 'error';

export interface SearchSpec {
  roleTitle: string;
  seniorityLevels: string[];
  targetSkills: string[];
  locations: string[];
  targetCompanies: string[];
  excludedCompanies: string[];
  minYearsExperience: number;
  salaryRange?: string;
  workArrangement: 'remote' | 'hybrid' | 'onsite';
  companyDomain?: string;
}

export interface JobBrief {
  id: string;
  title: string;
  companyName: string;
  companyDomain: string;
  description: string;
  department: string;
  searchSpec: SearchSpec;
  status: 'draft' | 'sourcing' | 'scoring' | 'awaiting_shortlist_approval' | 'outreach' | 'completed';
  createdAt: string;
}

export interface CandidateWorkHistory {
  title: string;
  company: string;
  companyDomain?: string;
  durationMonths?: number;
  startDate?: string;
  endDate?: string;
  isCurrent?: boolean;
  description?: string;
}

export interface Candidate {
  id: string;
  name: string;
  headline: string;
  currentCompany: string;
  currentTitle: string;
  location: string;
  linkedinUrl: string;
  avatarUrl?: string;
  yearsOfExperience: number;
  skills: string[];
  workHistory: CandidateWorkHistory[];
  email?: string;
  
  // AI Scoring & Judgment
  score?: number; // 0-100
  reasoning?: string;
  concerns?: string;
  highlights?: string[];
  
  // Status in Pipeline
  stage: 'sourced' | 'scored' | 'shortlist_pending' | 'approved' | 'rejected' | 'outreach_drafted' | 'contacted' | 'replied' | 'declined';
  approvalStatus: 'unreviewed' | 'approved' | 'rejected';
  rejectionReason?: string;
  
  // Outreach & Rejection
  outreachMessage?: OutreachDraft;
  rejectionEmail?: {
    id: string;
    subject: string;
    body: string;
    reason: string;
    sentAt: string;
    demoTestInbox?: string;
  };
}

export interface OutreachDraft {
  id: string;
  candidateId: string;
  subject: string;
  body: string;
  followUpBody: string;
  personalizedHooks: string[];
  status: 'draft' | 'approved' | 'sent' | 'replied';
  sentAt?: string;
  followUpDueAt?: string;
  channel: 'email' | 'linkedin';
  demoTestInbox?: string;
}

export interface CompanySignals {
  name: string;
  domain: string;
  headcount: number;
  headcountGrowth6MoPct: number;
  totalFunding: string;
  recentFundingRound?: string;
  techStack: string[];
  hiringPace: 'aggressive' | 'moderate' | 'steady';
  summary: string;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  agent: 'brief_parser' | 'sourcing_agent' | 'scoring_agent' | 'approval_gate' | 'outreach_agent' | 'followup_agent';
  message: string;
  detail?: string;
  level: 'info' | 'success' | 'warning' | 'action_required';
  metadata?: Record<string, any>;
}

export interface PipelineMetrics {
  totalSourced: number;
  totalScored: number;
  totalShortlisted: number;
  totalApproved: number;
  totalContacted: number;
  totalReplied: number;
  replyRatePct: number;
  averageMatchScore: number;
  hoursSavedVsAgency: number;
  estimatedCostSavings: number; // in USD
}
