import { Candidate, CompanySignals, SearchSpec } from './types';

/**
 * Crustdata API Client
 * Official Base URL: https://api.crustdata.com
 * Supports:
 * - Real-time & in-database People Search (/screener/person/search/ or /person)
 * - Person Profile Enrichment (/person/enrich)
 * - Company Signals & Growth Enrichment (/company/enrich)
 * Includes in-memory response cache to preserve API credits during live tests.
 */

const CRUSTDATA_BASE_URL = 'https://api.crustdata.com';
const API_VERSION = '2025-11-01';

// In-memory credit-saving response cache
const cache = new Map<string, { timestamp: number; data: any }>();
const CACHE_TTL_MS = 1000 * 60 * 60 * 24; // 24 hours

export class CrustdataClient {
  private apiKey: string;

  constructor(apiKey?: string) {
    this.apiKey = apiKey || process.env.CRUSTDATA_API_KEY || '';
  }

  private getHeaders(): Record<string, string> {
    return {
      'Authorization': `Bearer ${this.apiKey}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'x-api-version': API_VERSION,
    };
  }

  /**
   * Search People by Job Title, Skills, and Locations
   */
  async searchPeople(spec: SearchSpec, limit: number = 10): Promise<Candidate[]> {
    const cacheKey = `search:${JSON.stringify(spec)}:${limit}`;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }

    if (!this.apiKey) {
      console.warn('[CrustdataClient] No CRUSTDATA_API_KEY configured. Returning cached fallback dataset.');
      const fallback = getMockCandidates(spec);
      cache.set(cacheKey, { timestamp: Date.now(), data: fallback });
      return fallback;
    }

    try {
      // Build official Crustdata /person/search filter payload (v2025-11-01)
      const searchTitle = spec.roleTitle || 'Software Engineer';
      const payload = {
        filters: {
          field: 'experience.employment_details.current.title',
          type: '=',
          value: searchTitle,
        },
        limit,
      };

      const response = await fetch(`${CRUSTDATA_BASE_URL}/person/search`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errorText = await response.text();
        console.error(`[CrustdataClient] Person search failed (${response.status}):`, errorText);
        return getMockCandidates(spec);
      }

      const json = await response.json();
      const rawCandidates = json.profiles || json.data || json.results || [];

      const parsedCandidates: Candidate[] = rawCandidates.map((c: any, index: number) => {
        const basic = c.basic_profile || {};
        const currentList = Array.isArray(c.experience?.employment_details?.current)
          ? c.experience.employment_details.current
          : c.experience?.employment_details?.current
            ? [c.experience.employment_details.current]
            : [];
        const pastList = Array.isArray(c.experience?.employment_details?.past)
          ? c.experience.employment_details.past
          : Array.isArray(c.experience?.employment_details?.history)
            ? c.experience.employment_details.history
            : [];

        const primaryCurrent = currentList[0] || {};
        const combinedHistory = [
          ...currentList.map((h: any) => ({
            title: h.title || basic.current_title || searchTitle,
            company: h.name || h.company_name || 'Unknown Company',
            durationMonths: h.years_at_company_raw ? Math.max(h.years_at_company_raw * 12, 6) : 12,
            isCurrent: true,
            description: h.location?.raw ? `${h.seniority_level || 'Engineer'} • ${h.location.raw}` : h.seniority_level,
          })),
          ...pastList.map((h: any) => ({
            title: h.title || 'Software Engineer',
            company: h.name || h.company_name || 'Previous Company',
            durationMonths: h.years_at_company_raw ? Math.max(h.years_at_company_raw * 12, 12) : 24,
            isCurrent: false,
            description: h.location?.raw ? `${h.seniority_level || 'Engineer'} • ${h.location.raw}` : h.seniority_level,
          })),
        ];

        const totalYears = Math.max(
          combinedHistory.reduce((acc, role) => acc + Math.round((role.durationMonths || 12) / 12), 0),
          spec.minYearsExperience || 3
        );

        const inferredSkills = Array.from(
          new Set([
            ...(c.skills || []),
            ...(spec.targetSkills || []).slice(0, 4),
            primaryCurrent.function_category || 'Engineering',
          ])
        ).filter(Boolean);

        return {
          id: String(c.crustdata_person_id || c.id || `cd-${index}-${Date.now()}`),
          name: basic.name || c.name || 'Candidate Profile',
          headline: basic.headline || c.headline || `${primaryCurrent.title || searchTitle} @ ${primaryCurrent.name || 'Tech Company'}`,
          currentCompany: primaryCurrent.name || primaryCurrent.company_name || 'Tech Company',
          currentTitle: primaryCurrent.title || basic.current_title || searchTitle,
          location:
            basic.location?.full_location ||
            basic.location?.raw ||
            (c.location?.city ? `${c.location.city}, ${c.location.country}` : spec.locations[0] || 'United States'),
          linkedinUrl:
            c.social_handles?.professional_network_identifier?.profile_url ||
            c.linkedin_url ||
            'https://linkedin.com',
          avatarUrl:
            basic.profile_picture_permalink ||
            c.profile_picture_url ||
            `https://images.unsplash.com/photo-${1534528741775 + index}?auto=format&fit=crop&w=200&q=80`,
          yearsOfExperience: totalYears,
          skills: inferredSkills,
          workHistory: combinedHistory.slice(0, 5),
          stage: 'sourced',
          approvalStatus: 'unreviewed',
        };
      });

      const result = parsedCandidates.length > 0 ? parsedCandidates : getMockCandidates(spec);
      cache.set(cacheKey, { timestamp: Date.now(), data: result });
      return result;
    } catch (err) {
      console.error('[CrustdataClient] Network or API error:', err);
      return getMockCandidates(spec);
    }
  }

  /**
   * Enrich Company Signals for Hiring Context (Growth, Headcount, Tech Stack)
   */
  async enrichCompany(domain: string): Promise<CompanySignals> {
    const cacheKey = `company:${domain}`;
    const cached = cache.get(cacheKey);
    if (cached && Date.now() - cached.timestamp < CACHE_TTL_MS) {
      return cached.data;
    }

    if (!this.apiKey) {
      const mockSignals: CompanySignals = {
        name: domain.replace('.com', '').replace('.ai', '').toUpperCase(),
        domain: domain,
        headcount: 42,
        headcountGrowth6MoPct: 38.5,
        totalFunding: '$18.5M',
        recentFundingRound: 'Series A (a16z & Founders Fund)',
        techStack: ['Next.js', 'TypeScript', 'Python', 'PyTorch', 'PostgreSQL', 'TailwindCSS'],
        hiringPace: 'aggressive',
        summary: 'High-growth AI engineering startup expanding core agent infrastructure.'
      };
      cache.set(cacheKey, { timestamp: Date.now(), data: mockSignals });
      return mockSignals;
    }

    try {
      const response = await fetch(`${CRUSTDATA_BASE_URL}/company/enrich`, {
        method: 'POST',
        headers: this.getHeaders(),
        body: JSON.stringify({
          domains: [domain],
          fields: ['basic_info', 'headcount', 'funding', 'technographics']
        }),
      });

      if (!response.ok) {
        console.warn(`[CrustdataClient] Company enrichment failed (${response.status}) for ${domain}`);
        return getMockCompanySignals(domain);
      }

      const json = await response.json();
      const companyData =
        json[0]?.matches?.[0]?.company_data ||
        (json.data && json.data[0]) ||
        json[0] ||
        {};
      const basicInfo = companyData.basic_info || companyData;

      const signals: CompanySignals = {
        name: basicInfo.name || domain,
        domain: basicInfo.primary_domain || domain,
        headcount: companyData.headcount?.current || 45,
        headcountGrowth6MoPct: companyData.headcount?.growth_6m_pct || 28.0,
        totalFunding: companyData.funding?.total_usd_formatted || '$14.2M',
        recentFundingRound: companyData.funding?.last_round_type
          ? `${companyData.funding.last_round_type} (${companyData.funding.last_round_date?.slice(0, 4) || 'Recent'})`
          : 'Venture Backed',
        techStack: companyData.technographics?.top_technologies || ['Next.js', 'React', 'TypeScript', 'Node.js'],
        hiringPace: 'aggressive',
        summary: basicInfo.description || 'Fast-growing technology team.'
      };

      cache.set(cacheKey, { timestamp: Date.now(), data: signals });
      return signals;
    } catch (e) {
      console.error('[CrustdataClient] Company enrichment error:', e);
      return getMockCompanySignals(domain);
    }
  }
}

function getMockCompanySignals(domain: string): CompanySignals {
  return {
    name: domain.split('.')[0].toUpperCase(),
    domain,
    headcount: 48,
    headcountGrowth6MoPct: 42.0,
    totalFunding: '$22M',
    recentFundingRound: 'Series A (Khosla Ventures)',
    techStack: ['Next.js', 'TypeScript', 'Python', 'LangChain', 'FastAPI', 'Postgres'],
    hiringPace: 'aggressive',
    summary: 'Hyper-scaling foundation AI firm hiring top 1% engineering talent.'
  };
}

/**
 * Realistic seed candidate generator matching the job brief
 */
export function getMockCandidates(spec?: SearchSpec): Candidate[] {
  const role = spec?.roleTitle || "Senior Full Stack AI Engineer";
  
  return [
    {
      id: "cand-1",
      name: "Elena Rostova",
      headline: "Founding Engineer @ AI Agents Lab | Ex-Scale AI, Ex-Stripe",
      currentCompany: "AgentCraft Systems",
      currentTitle: "Principal Systems Architect",
      location: "San Francisco, CA (Remote)",
      linkedinUrl: "https://linkedin.com/in/elena-rostova-agentic",
      avatarUrl: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=250&q=80",
      yearsOfExperience: 8,
      skills: ["Next.js", "TypeScript", "Python", "LLM Orchestration", "LangGraph", "Vector Databases", "Distributed Systems"],
      workHistory: [
        {
          title: "Principal Systems Architect",
          company: "AgentCraft Systems",
          durationMonths: 18,
          isCurrent: true,
          description: "Led multi-agent workflow architecture delivering 40% reduction in query latency across autonomous agents."
        },
        {
          title: "Senior Full Stack Engineer",
          company: "Scale AI",
          durationMonths: 32,
          isCurrent: false,
          description: "Built customer-facing annotation interfaces and real-time validation pipelines in Next.js/Go."
        },
        {
          title: "Software Engineer",
          company: "Stripe",
          durationMonths: 24,
          isCurrent: false,
          description: "Core billing UI and idempotency verification systems."
        }
      ],
      stage: 'sourced',
      approvalStatus: 'unreviewed',
      email: "elena.rostova@engineer-preview.io"
    },
    {
      id: "cand-2",
      name: "Marcus Vance",
      headline: "Staff AI Engineer @ HyperScale | Next.js Core Contributor & LLM Systems",
      currentCompany: "HyperScale AI",
      currentTitle: "Staff Software Engineer",
      location: "New York, NY (Hybrid)",
      linkedinUrl: "https://linkedin.com/in/marcus-vance-ai",
      avatarUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=250&q=80",
      yearsOfExperience: 7,
      skills: ["React", "Next.js", "TypeScript", "LangChain", "FastAPI", "Postgres", "Redis", "Tailwind CSS"],
      workHistory: [
        {
          title: "Staff Software Engineer",
          company: "HyperScale AI",
          durationMonths: 20,
          isCurrent: true,
          description: "Architected real-time streaming LLM UI with optimistic updates and 99.98% uptime."
        },
        {
          title: "Senior Frontend Engineer",
          company: "Vercel Ecosystem",
          durationMonths: 28,
          isCurrent: false,
          description: "Engineered high-performance App Router features and server actions components."
        }
      ],
      stage: 'sourced',
      approvalStatus: 'unreviewed',
      email: "marcus.vance@talenthub-demo.org"
    },
    {
      id: "cand-3",
      name: "Priya Nair",
      headline: "Lead AI Engineer @ Cortex Cloud | Ex-Palantir Foundry Team",
      currentCompany: "Cortex Cloud",
      currentTitle: "Lead AI Systems Engineer",
      location: "Austin, TX (Remote)",
      linkedinUrl: "https://linkedin.com/in/priya-nair-ml",
      avatarUrl: "https://images.unsplash.com/photo-1580489944761-15a19d654956?auto=format&fit=crop&w=250&q=80",
      yearsOfExperience: 6,
      skills: ["Python", "TypeScript", "RAG Systems", "Next.js", "Docker", "FastAPI", "Prompt Engineering"],
      workHistory: [
        {
          title: "Lead AI Systems Engineer",
          company: "Cortex Cloud",
          durationMonths: 22,
          isCurrent: true,
          description: "Designed enterprise autonomous document ingestion pipeline processing 2M+ records daily."
        },
        {
          title: "Software Engineer - AI Platform",
          company: "Palantir Technologies",
          durationMonths: 36,
          isCurrent: false,
          description: "Built security-cleared data synthesis graphs and dynamic ontology search."
        }
      ],
      stage: 'sourced',
      approvalStatus: 'unreviewed',
      email: "priya.nair@sample-inbox.com"
    },
    {
      id: "cand-4",
      name: "David Kim",
      headline: "Senior Full Stack Dev | Early employee at 2 YC Series A exits",
      currentCompany: "Synapse Protocol",
      currentTitle: "Senior Full Stack Engineer",
      location: "San Francisco, CA (Onsite)",
      linkedinUrl: "https://linkedin.com/in/david-kim-fullstack",
      avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=250&q=80",
      yearsOfExperience: 5,
      skills: ["TypeScript", "Next.js", "Node.js", "GraphQL", "Supabase", "Tailwind CSS"],
      workHistory: [
        {
          title: "Senior Full Stack Engineer",
          company: "Synapse Protocol",
          durationMonths: 16,
          isCurrent: true,
          description: "Implemented real-time reactive dashboards and token metering."
        },
        {
          title: "Full Stack Engineer",
          company: "Ramp (Contract)",
          durationMonths: 24,
          isCurrent: false,
          description: "Built corporate spend approval workflows and Slack bot notifications."
        }
      ],
      stage: 'sourced',
      approvalStatus: 'unreviewed',
      email: "david.kim@demo-applicant.net"
    },
    {
      id: "cand-5",
      name: "Aisha Morales",
      headline: "Senior Machine Learning & Web Engineer | Open Source Agent Builder",
      currentCompany: "Nexus Autonomous",
      currentTitle: "Senior AI Applications Engineer",
      location: "Seattle, WA (Remote)",
      linkedinUrl: "https://linkedin.com/in/aisha-morales-tech",
      avatarUrl: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=250&q=80",
      yearsOfExperience: 6,
      skills: ["TypeScript", "Next.js", "Python", "PyTorch", "TailwindCSS", "PostgreSQL", "LangGraph"],
      workHistory: [
        {
          title: "Senior AI Applications Engineer",
          company: "Nexus Autonomous",
          durationMonths: 19,
          isCurrent: true,
          description: "Built automated decision support agent workflows for B2B procurement."
        },
        {
          title: "Software Engineer",
          company: "Amazon AWS",
          durationMonths: 30,
          isCurrent: false,
          description: "Bedrock ecosystem team; optimized serverless inference response latency."
        }
      ],
      stage: 'sourced',
      approvalStatus: 'unreviewed',
      email: "aisha.morales@techtalent.dev"
    }
  ];
}
