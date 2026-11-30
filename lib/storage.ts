import { Candidate, JobBrief } from './types';

const BRIEF_KEY = 'talentorbit_active_brief';
const CANDIDATES_KEY = 'talentorbit_candidates_by_brief';

export function loadSavedBrief(): JobBrief | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(BRIEF_KEY) || sessionStorage.getItem(BRIEF_KEY);
    return raw ? (JSON.parse(raw) as JobBrief) : null;
  } catch {
    return null;
  }
}

export function saveBrief(brief: JobBrief): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(brief);
    localStorage.setItem(BRIEF_KEY, serialized);
    sessionStorage.setItem(BRIEF_KEY, serialized);
  } catch (err) {
    console.warn('Failed to save brief:', err);
  }
}

export function loadSavedCandidates(briefId?: string): Candidate[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CANDIDATES_KEY);
    if (!raw) return null;
    const map = JSON.parse(raw) as Record<string, Candidate[]>;
    if (briefId && Array.isArray(map[briefId]) && map[briefId].length > 0) {
      return map[briefId];
    }
    const keys = Object.keys(map);
    if (!briefId && keys.length > 0 && Array.isArray(map[keys[0]])) {
      return map[keys[0]];
    }
    return null;
  } catch {
    return null;
  }
}

export function saveCandidates(briefId: string, candidates: Candidate[]): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(CANDIDATES_KEY);
    const map: Record<string, Candidate[]> = raw ? JSON.parse(raw) : {};
    map[briefId] = candidates;
    localStorage.setItem(CANDIDATES_KEY, JSON.stringify(map));
  } catch (err) {
    console.warn('Failed to save candidates:', err);
  }
}

export function clearSavedCandidates(briefId: string): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(CANDIDATES_KEY);
    if (!raw) return;
    const map = JSON.parse(raw) as Record<string, Candidate[]>;
    delete map[briefId];
    localStorage.setItem(CANDIDATES_KEY, JSON.stringify(map));
  } catch (err) {
    console.warn('Failed to clear candidates:', err);
  }
}
