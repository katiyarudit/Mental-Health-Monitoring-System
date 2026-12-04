import { apiClient } from './api';

export interface CaseResponse {
  id: string;
  caseNumber?: string;
  patientName: string;
  caseType?: string;
  court?: string;
  city?: string;
  riskLevel: string;
  riskScore: number;
  trend: string;
  nextSession?: string;
  streak: number;
  status: string;
}

export interface DashboardSummary {
  counsellors_on_duty: number;
  avg_response_time: string;
  total_active_cases: number;
  cases_worsening: number;
  cases_improving: number;
  cases_stable: number;
  open_alerts: number;
  critical_alerts: number;
  high_alerts: number;
  medium_alerts: number;
  moderate_alerts?: number;
  low_alerts: number;
  acknowledged_alerts: number;
  resolved_alerts: number;
}

export interface CreateCasePayload {
  case_number: string;
  case_type: string;
  court?: string;
  city?: string;
  risk_level?: 'stable' | 'moderate' | 'high' | 'critical';
  risk_score?: number;
  status?: 'active' | 'monitoring' | 'resolved';
  next_hearing_date?: string;
}

export interface CaseStatusUpdatePayload {
  status?: 'active' | 'monitoring' | 'resolved';
  risk_level?: 'stable' | 'moderate' | 'high' | 'critical';
  next_hearing_date?: string;
}

export interface CaseNoteItem {
  id: string;
  case_id: string;
  content: string;
  created_at: string | null;
}

export interface CaseHearingItem {
  id: string;
  case_id: string;
  hearing_date: string;
  hearing_type: string;
  court?: string | null;
  notes?: string | null;
  created_at?: string | null;
}

export interface CreateHearingPayload {
  hearing_date: string;
  hearing_type: string;
  court?: string;
  notes?: string;
}

export interface CaseAnalyticsResult {
  case_id: string;
  latest_score: number | null;
  previous_score: number | null;
  delta: number;
  trajectory: string;
  trend_strength: string;
  observations: number;
  data_quality: string;
  history: Array<{
    timestamp: string | null;
    risk_score: number | null;
    risk_level: string | null;
  }>;
}

export interface ExplainabilityResult {
  summary: string;
  risk_score: number;
  risk_level: string;
  top_contributing_factors: Array<{
    domain: string;
    score: number;
    contribution_level: string;
    reason: string;
  }>;
  modality_contributions: Array<{
    modality: string;
    score?: number;
    confidence?: number;
    weight?: number;
    availability: string;
    contribution: string;
    reason: string;
  }>;
  missing_modalities: string[];
  conflicting_modalities: boolean;
  temporal_summary?: {
    current_risk: number;
    trend: string;
    slope_per_day?: number;
    persistence: boolean;
    recent_change?: number;
    early_warning_status: string;
    data_quality: string;
    explanation: string;
  };
  reliability: string;
  human_review_note: string;
  limitations: string;
}

export const getCases = async (): Promise<CaseResponse[]> => {
  const response = await apiClient.get('/cases');
  return response.data;
};

export const getCaseExplanation = async (caseId: string): Promise<ExplainabilityResult> => {
  const response = await apiClient.get(`/cases/${caseId}/explanation`);
  return response.data;
};

export interface AlertResponse {
  id: string;
  case_id: string;
  severity: string;
  type: string;
  title: string;
  message: string;
  ai_explanation?: string;
  recommended_actions?: string[];
  created_at: string;
  is_read: boolean;
  is_resolved: boolean;
}

export const getAlerts = async (): Promise<AlertResponse[]> => {
  const response = await apiClient.get('/alerts');
  return response.data;
};

export const acknowledgeAlert = async (alertId: string): Promise<void> => {
  await apiClient.post(`/alerts/${alertId}/acknowledge`);
};

export const resolveAlert = async (alertId: string): Promise<void> => {
  await apiClient.post(`/alerts/${alertId}/resolve`);
};

export const dismissAlert = async (alertId: string): Promise<void> => {
  await apiClient.post(`/alerts/${alertId}/dismiss`);
};

export const addCaseNote = async (caseId: string, content: string): Promise<{ status: string; message: string; note?: CaseNoteItem }> => {
  const response = await apiClient.post(`/cases/${encodeURIComponent(caseId)}/notes`, { content });
  return response.data;
};

export const getCaseNotes = async (caseId: string): Promise<CaseNoteItem[]> => {
  const response = await apiClient.get(`/cases/${encodeURIComponent(caseId)}/notes`);
  return response.data;
};

export const getCaseHearings = async (caseId: string): Promise<CaseHearingItem[]> => {
  const response = await apiClient.get(`/cases/${encodeURIComponent(caseId)}/hearings`);
  return response.data;
};

export const addCaseHearing = async (caseId: string, payload: CreateHearingPayload): Promise<CaseHearingItem> => {
  const response = await apiClient.post(`/cases/${encodeURIComponent(caseId)}/hearings`, payload);
  return response.data;
};

export const getDashboardSummary = async (): Promise<DashboardSummary> => {
  const response = await apiClient.get('/dashboard/summary');
  return response.data;
};

export const createCase = async (payload: CreateCasePayload): Promise<CaseResponse> => {
  const response = await apiClient.post('/cases', payload);
  return response.data;
};

export const updateCaseStatus = async (caseId: string, payload: CaseStatusUpdatePayload) => {
  const response = await apiClient.patch(`/cases/${encodeURIComponent(caseId)}/status`, payload);
  return response.data;
};

export const escalateCase = async (caseId: string, reason: string, escalatedTo = 'District Crisis Authority') => {
  const response = await apiClient.post(`/cases/${encodeURIComponent(caseId)}/escalate`, {
    reason,
    escalated_to: escalatedTo,
  });
  return response.data;
};

export interface CaseDetailResponse {
  id: string;
  caseNumber: string;
  victimName: string;
  victimAge?: number | null;
  language: string;
  caseType: string;
  courtName: string;
  city: string;
  riskScore: number;
  riskLevel: 'stable' | 'moderate' | 'high' | 'critical';
  status: 'active' | 'monitoring' | 'resolved';
  trend: 'improving' | 'stable' | 'declining';
  hearingDate: string;
  checkInStreak: number;
  totalSessions: number;
  caseStartDate: string;
  alertCount: number;
  assignedCounsellor: string;
}

export interface GlobalSearchResult {
  query: string;
  cases: Array<{
    id: string;
    caseNumber: string;
    caseType: string;
    city: string | null;
    court: string | null;
    riskLevel: string;
    riskScore: number;
    status: string;
  }>;
  alerts: Array<{
    id: string;
    caseNumber: string;
    severity: string;
    type: string;
    title: string;
    message: string;
    isResolved: boolean;
  }>;
  notes: Array<{
    id: string;
    caseNumber: string;
    content: string;
    createdAt: string | null;
  }>;
  hearings: Array<{
    id: string;
    caseNumber: string;
    hearingDate: string;
    hearingType: string;
    court: string | null;
  }>;
}

export const getCaseAnalytics = async (caseId: string): Promise<CaseAnalyticsResult> => {
  const response = await apiClient.get(`/cases/${encodeURIComponent(caseId)}/analytics`);
  return response.data;
};

export const getCaseById = async (caseId: string): Promise<CaseDetailResponse> => {
  const response = await apiClient.get(`/cases/${encodeURIComponent(caseId)}`);
  return response.data;
};

export const globalSearch = async (query: string): Promise<GlobalSearchResult> => {
  const response = await apiClient.get('/search', { params: { q: query } });
  return response.data;
};
