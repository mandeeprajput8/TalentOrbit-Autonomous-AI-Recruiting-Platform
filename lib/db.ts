import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { hashPassword, verifyPassword, HRSession } from './auth';

export const SEEDED_DEMO_ACCOUNTS = [
  {
    companyName: 'Linear',
    companyDomain: 'linear.app',
    empId: 'HR-LIN-01',
    email: 'hr@linear.app',
    fullName: 'Maya Lin (HR Lead)',
    gender: 'Female',
    passwordPlain: 'Linear@2026',
  },
  {
    companyName: 'Vercel',
    companyDomain: 'vercel.com',
    empId: 'HR-VER-01',
    email: 'hr@vercel.com',
    fullName: 'Jordan Vance (Talent Partner)',
    gender: 'Male',
    passwordPlain: 'Vercel@2026',
  },
  {
    companyName: 'Scale AI',
    companyDomain: 'scale.com',
    empId: 'HR-SCL-01',
    email: 'hr@scale.com',
    fullName: 'Elena Chen (Recruiting Lead)',
    gender: 'Female',
    passwordPlain: 'Scale@2026',
  },
];

// In-memory fallback if Supabase credentials or tables aren't ready yet
const fallbackCompanies: Array<{ id: number; name: string; domain: string }> = [];
const fallbackHRUsers: Array<{
  id: number;
  companyId: number;
  empId: string;
  email: string;
  fullName: string;
  gender?: string;
  passwordHash: string;
}> = [];
const fallbackBriefs: Array<{
  id: string;
  companyId: number;
  hrUserId: number;
  roleTitle: string;
  companyName: string;
  companyDomain: string;
  description: string;
  searchSpec: any;
  candidates: any[];
  createdAt: string;
}> = [];
let fallbackSeeded = false;

function ensureFallbackSeeded() {
  if (fallbackSeeded) return;
  fallbackSeeded = true;
  SEEDED_DEMO_ACCOUNTS.forEach((acc, idx) => {
    const companyId = idx + 1;
    fallbackCompanies.push({ id: companyId, name: acc.companyName, domain: acc.companyDomain });
    fallbackHRUsers.push({
      id: idx + 1,
      companyId,
      empId: acc.empId,
      email: acc.email,
      fullName: acc.fullName,
      passwordHash: hashPassword(acc.passwordPlain),
    });
  });
}

let supabase: SupabaseClient | null = null;
let supabaseSeeded = false;

function getSupabase(): SupabaseClient | null {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!rawUrl || !key) return null;
  let url = rawUrl;
  try {
    url = new URL(rawUrl).origin;
  } catch {
    url = rawUrl.replace(/\/rest\/v1\/?$/, '').replace(/\/$/, '');
  }
  if (!supabase) {
    supabase = createClient(url, key, { auth: { persistSession: false } });
  }
  return supabase;
}

async function ensureSupabaseSeeded(sb: SupabaseClient): Promise<boolean> {
  if (supabaseSeeded) return true;
  try {
    const { data: existing, error } = await sb.from('companies').select('id').limit(1);
    if (error) {
      console.warn('[Supabase] Tables not ready yet, using fallback:', error.message);
      return false;
    }

    if (!existing || existing.length === 0) {
      for (const acc of SEEDED_DEMO_ACCOUNTS) {
        const { data: comp, error: compErr } = await sb
          .from('companies')
          .insert({ name: acc.companyName, domain: acc.companyDomain })
          .select('id')
          .single();

        if (compErr || !comp) continue;

        await sb.from('hr_users').insert({
          company_id: comp.id,
          emp_id: acc.empId,
          email: acc.email,
          full_name: acc.fullName,
          gender: acc.gender,
          password_hash: hashPassword(acc.passwordPlain),
        });
      }
    }

    supabaseSeeded = true;
    return true;
  } catch (err: any) {
    console.warn('[Supabase] Seed check failed, using fallback:', err?.message || err);
    return false;
  }
}

export async function loginHR(
  companyDomainInput: string,
  empIdInput: string,
  password: string
): Promise<{ session?: HRSession; error?: string; dbMode: 'supabase' | 'fallback' }> {
  const domain = companyDomainInput.trim().toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  const empId = empIdInput.trim().toUpperCase();

  const sb = getSupabase();
  if (sb && (await ensureSupabaseSeeded(sb))) {
    const { data: company } = await sb
      .from('companies')
      .select('id, name, domain')
      .ilike('domain', domain)
      .maybeSingle();

    if (!company) {
      return { error: 'No HR account found for that company domain.', dbMode: 'supabase' };
    }

    const { data: user } = await sb
      .from('hr_users')
      .select('id, company_id, emp_id, email, full_name, gender, password_hash')
      .eq('company_id', company.id)
      .ilike('emp_id', empId)
      .maybeSingle();

    if (!user) {
      return { error: 'Invalid Employee ID for this company.', dbMode: 'supabase' };
    }

    if (!verifyPassword(password, user.password_hash)) {
      return { error: 'Invalid password.', dbMode: 'supabase' };
    }

    return {
      dbMode: 'supabase',
      session: {
        userId: user.id,
        empId: user.emp_id,
        email: user.email,
        fullName: user.full_name,
        gender: user.gender || undefined,
        companyId: company.id,
        companyName: company.name,
        companyDomain: company.domain,
      },
    };
  }

  // Fallback mode
  ensureFallbackSeeded();
  const company = fallbackCompanies.find((c) => c.domain.toLowerCase() === domain);
  if (!company) {
    return { error: 'No HR account found for that company domain.', dbMode: 'fallback' };
  }
  const user = fallbackHRUsers.find((u) => u.companyId === company.id && u.empId.toUpperCase() === empId);
  if (!user) {
    return { error: 'Invalid Employee ID for this company.', dbMode: 'fallback' };
  }
  if (!verifyPassword(password, user.passwordHash)) {
    return { error: 'Invalid password.', dbMode: 'fallback' };
  }

  return {
    dbMode: 'fallback',
    session: {
      userId: user.id,
      empId: user.empId,
      email: user.email,
      fullName: user.fullName,
      companyId: company.id,
      companyName: company.name,
      companyDomain: company.domain,
    },
  };
}

export async function registerHR(input: {
  companyName: string;
  email: string;
  password: string;
  empId?: string;
  fullName?: string;
  gender?: string;
}): Promise<{ session?: HRSession; error?: string; dbMode: 'supabase' | 'fallback' }> {
  const companyName = input.companyName.trim();
  const email = input.email.trim().toLowerCase();
  const password = input.password;
  const emailDomain = email.split('@')[1] || '';

  if (!companyName || !email || !emailDomain || !password) {
    return { error: 'Company name, valid work email, and password are required.', dbMode: 'supabase' };
  }

  const prefix = companyName.replace(/[^a-zA-Z]/g, '').slice(0, 3).toUpperCase() || 'CMP';
  const empId = (input.empId?.trim() || `HR-${prefix}-${Math.floor(10 + Math.random() * 89)}`).toUpperCase();
  const fullName = input.fullName?.trim() || `HR Mediator (${companyName})`;
  const gender = input.gender?.trim() || undefined;
  const passwordHash = hashPassword(password);

  const sb = getSupabase();
  if (sb && (await ensureSupabaseSeeded(sb))) {
    const { data: existingEmail } = await sb
      .from('hr_users')
      .select('id')
      .ilike('email', email)
      .maybeSingle();

    if (existingEmail) {
      return { error: 'An HR account with this email already exists.', dbMode: 'supabase' };
    }

    const { data: existingComp } = await sb
      .from('companies')
      .select('id, name, domain')
      .ilike('domain', emailDomain)
      .maybeSingle();

    let companyId: number;
    let finalCompanyName = companyName;

    if (existingComp) {
      companyId = existingComp.id;
      finalCompanyName = existingComp.name;
    } else {
      const { data: newComp, error: compErr } = await sb
        .from('companies')
        .insert({ name: companyName, domain: emailDomain })
        .select('id, name')
        .single();
      if (compErr || !newComp) {
        return { error: compErr?.message || 'Failed to create company in Supabase.', dbMode: 'supabase' };
      }
      companyId = newComp.id;
      finalCompanyName = newComp.name;
    }

    let { data: newUser, error: userErr } = await sb
      .from('hr_users')
      .insert({
        company_id: companyId,
        emp_id: empId,
        email,
        full_name: fullName,
        gender: gender || null,
        password_hash: passwordHash,
      })
      .select('id')
      .single();

    if (userErr && userErr.message?.toLowerCase().includes('gender')) {
      const retry = await sb
        .from('hr_users')
        .insert({
          company_id: companyId,
          emp_id: empId,
          email,
          full_name: fullName,
          password_hash: passwordHash,
        })
        .select('id')
        .single();
      newUser = retry.data;
      userErr = retry.error;
    }

    if (userErr || !newUser) {
      return { error: userErr?.message || 'Failed to register HR user in Supabase.', dbMode: 'supabase' };
    }

    return {
      dbMode: 'supabase',
      session: {
        userId: newUser.id,
        empId,
        email,
        fullName,
        gender,
        companyId,
        companyName: finalCompanyName,
        companyDomain: emailDomain,
      },
    };
  }

  // Fallback mode
  ensureFallbackSeeded();
  if (fallbackHRUsers.some((u) => u.email === email)) {
    return { error: 'An HR account with this email already exists.', dbMode: 'fallback' };
  }

  let company = fallbackCompanies.find((c) => c.domain === emailDomain);
  if (!company) {
    company = { id: fallbackCompanies.length + 1, name: companyName, domain: emailDomain };
    fallbackCompanies.push(company);
  }

  const newUser = {
    id: fallbackHRUsers.length + 1,
    companyId: company.id,
    empId,
    email,
    fullName,
    gender,
    passwordHash,
  };
  fallbackHRUsers.push(newUser);

  return {
    dbMode: 'fallback',
    session: {
      userId: newUser.id,
      empId: newUser.empId,
      email: newUser.email,
      fullName: newUser.fullName,
      gender: newUser.gender,
      companyId: company.id,
      companyName: company.name,
      companyDomain: company.domain,
    },
  };
}

export async function saveBriefToDb(params: {
  id: string;
  session: HRSession;
  roleTitle: string;
  description: string;
  searchSpec: any;
  candidates?: any[];
}) {
  const sb = getSupabase();
  if (sb && (await ensureSupabaseSeeded(sb))) {
    try {
      const payload: Record<string, any> = {
        id: params.id,
        company_id: params.session.companyId,
        hr_user_id: params.session.userId,
        role_title: params.roleTitle,
        company_name: params.session.companyName,
        company_domain: params.session.companyDomain,
        description: params.description,
        search_spec: params.searchSpec,
      };
      if (params.candidates) {
        payload.candidates_json = params.candidates;
      }
      await sb.from('job_briefs').upsert(payload, { onConflict: 'id' });
      return true;
    } catch (err) {
      console.warn('[Supabase] saveBrief warning:', err);
    }
  }

  const idx = fallbackBriefs.findIndex((b) => b.id === params.id && b.hrUserId === params.session.userId);
  const record = {
    id: params.id,
    companyId: params.session.companyId,
    hrUserId: params.session.userId,
    roleTitle: params.roleTitle,
    companyName: params.session.companyName,
    companyDomain: params.session.companyDomain,
    description: params.description,
    searchSpec: params.searchSpec,
    candidates: params.candidates || (idx >= 0 ? fallbackBriefs[idx].candidates : []),
    createdAt: idx >= 0 ? fallbackBriefs[idx].createdAt : new Date().toISOString(),
  };
  if (idx >= 0) fallbackBriefs[idx] = record;
  else fallbackBriefs.unshift(record);
  return true;
}

export async function updateBriefCandidatesInDb(params: {
  briefId: string;
  session: HRSession;
  candidates: any[];
}) {
  const sb = getSupabase();
  if (sb && (await ensureSupabaseSeeded(sb))) {
    try {
      await sb
        .from('job_briefs')
        .update({ candidates_json: params.candidates })
        .eq('id', params.briefId)
        .eq('hr_user_id', params.session.userId);
      return true;
    } catch (err) {
      console.warn('[Supabase] updateBriefCandidates warning:', err);
    }
  }

  const found = fallbackBriefs.find((b) => b.id === params.briefId && b.hrUserId === params.session.userId);
  if (found) {
    found.candidates = params.candidates;
  }
  return true;
}

export async function listHRBriefs(session: HRSession) {
  const sb = getSupabase();
  if (sb && (await ensureSupabaseSeeded(sb))) {
    try {
      const { data: rows } = await sb
        .from('job_briefs')
        .select('id, role_title, company_name, company_domain, description, search_spec, candidates_json, created_at')
        .eq('hr_user_id', session.userId)
        .order('created_at', { ascending: false });

      if (rows) {
        return rows.map((r: any) => ({
          id: r.id,
          title: r.role_title,
          companyName: r.company_name,
          companyDomain: r.company_domain,
          description: r.description,
          searchSpec: r.search_spec || {},
          candidates: Array.isArray(r.candidates_json) ? r.candidates_json : [],
          createdAt: r.created_at,
        }));
      }
    } catch (err) {
      console.warn('[Supabase] listHRBriefs warning:', err);
    }
  }

  return fallbackBriefs
    .filter((b) => b.hrUserId === session.userId)
    .map((b) => ({
      id: b.id,
      title: b.roleTitle,
      companyName: b.companyName,
      companyDomain: b.companyDomain,
      description: b.description,
      searchSpec: b.searchSpec,
      candidates: b.candidates || [],
      createdAt: b.createdAt,
    }));
}

export async function deleteHRBrief(briefId: string, session: HRSession): Promise<boolean> {
  const sb = getSupabase();
  if (sb && (await ensureSupabaseSeeded(sb))) {
    try {
      const { error } = await sb
        .from('job_briefs')
        .delete()
        .eq('id', briefId)
        .eq('hr_user_id', session.userId);
      if (error) {
        console.warn('[Supabase] deleteHRBrief error:', error.message);
        return false;
      }
      return true;
    } catch (err) {
      console.warn('[Supabase] deleteHRBrief warning:', err);
      return false;
    }
  }

  const idx = fallbackBriefs.findIndex((b) => b.id === briefId && b.hrUserId === session.userId);
  if (idx >= 0) {
    fallbackBriefs.splice(idx, 1);
  }
  return true;
}
