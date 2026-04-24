import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

// Attach JWT from localStorage on every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('vte_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ─── Auth ────────────────────────────────────────────────────────────────────

export interface LoginResult {
  token: string;
  user: { id: string; name: string; email: string; role: string; department?: string };
}

export async function login(email: string, password: string): Promise<LoginResult> {
  const { data } = await api.post('/auth/login', { email, password });
  return data.data;
}

export function logout() {
  localStorage.removeItem('vte_token');
}

export function getStoredUser(): LoginResult['user'] | null {
  const raw = localStorage.getItem('vte_user');
  return raw ? JSON.parse(raw) : null;
}

// ─── Agents ──────────────────────────────────────────────────────────────────

export interface AgentData {
  id: string;
  name: string;
  role: string;
  description: string;
  platform: string;
  status: 'online' | 'busy' | 'offline';
  securityLevel: string;
  skills: string[];
  databases: string[];
  scope?: string;
  hot: boolean;
  icon: string;
  model?: { id: string; name: string; displayName: string; provider: string } | null;
  taskCount: number;
  metricsCount: number;
  createdAt: string;
  updatedAt: string;
}

export async function fetchAgents(params?: {
  status?: string;
  platform?: string;
  securityLevel?: string;
  hot?: boolean;
}): Promise<AgentData[]> {
  const { data } = await api.get('/agents', { params });
  return data.data;
}

export async function fetchAgent(id: string): Promise<AgentData> {
  const { data } = await api.get(`/agents/${id}`);
  return data.data;
}

export async function updateAgentStatus(id: string, status: 'online' | 'busy' | 'offline') {
  const { data } = await api.put(`/agents/${id}/status`, { status });
  return data.data;
}

export async function createAgent(payload: Partial<AgentData>) {
  const { data } = await api.post('/agents', payload);
  return data.data;
}

export async function updateAgent(id: string, payload: Partial<AgentData>) {
  const { data } = await api.put(`/agents/${id}`, payload);
  return data.data;
}

export async function decommissionAgent(id: string) {
  const { data } = await api.delete(`/agents/${id}`);
  return data.data;
}

// ─── Tasks ───────────────────────────────────────────────────────────────────

export interface TaskData {
  id: string;
  title: string;
  description?: string;
  status: 'todo' | 'in-progress' | 'review' | 'done' | 'failed';
  priority: 'low' | 'medium' | 'high';
  complexity: number;
  subStatus?: string;
  domainTags: string[];
  agent?: { id: string; name: string; icon: string; status: string } | null;
  initiator?: { id: string; name: string; email: string } | null;
  executionCount: number;
  feedbackCount: number;
  createdAt: string;
  updatedAt: string;
  completedAt?: string | null;
}

export interface TaskListResult {
  data: TaskData[];
  meta: { page: number; pageSize: number; total: number; totalPages: number };
}

export async function fetchTasks(params?: {
  status?: string;
  agentId?: string;
  priority?: string;
  page?: number;
  pageSize?: number;
}): Promise<TaskListResult> {
  const { data } = await api.get('/tasks', { params });
  return data;
}

export async function fetchTask(id: string): Promise<TaskData> {
  const { data } = await api.get(`/tasks/${id}`);
  return data.data;
}

export async function createTask(payload: {
  title: string;
  description?: string;
  prompt?: string;
  priority?: string;
  complexity?: number;
  domainTags?: string[];
  agentId?: string;
}) {
  const { data } = await api.post('/tasks', payload);
  return data.data;
}

export async function updateTask(id: string, payload: Partial<TaskData & { prompt?: string }>) {
  const { data } = await api.put(`/tasks/${id}`, payload);
  return data.data;
}

export async function cancelTask(id: string) {
  const { data } = await api.post(`/tasks/${id}/cancel`);
  return data.data;
}

export async function executeTask(id: string, options?: { modelId?: string; autoExecute?: boolean }) {
  const { data } = await api.post(`/tasks/${id}/execute`, options ?? {});
  return data.data;
}

export async function searchTasks(q: string, params?: { status?: string; agentId?: string }) {
  const { data } = await api.get('/tasks/search', { params: { q, ...params } });
  return data.data as TaskData[];
}

// ─── Analytics ───────────────────────────────────────────────────────────────

export async function fetchPerformance(days = 30) {
  const { data } = await api.get('/analytics/performance', { params: { days } });
  return data.data;
}

export async function fetchCosts(days = 30) {
  const { data } = await api.get('/analytics/costs', { params: { days } });
  return data.data;
}

export async function fetchValue() {
  const { data } = await api.get('/analytics/value');
  return data.data as {
    totalValueRmb: number;
    roi: number;
    benchmarkCount: number;
    byDimension: Record<string, any[]>;
  };
}

export async function fetchRoi() {
  const { data } = await api.get('/analytics/roi');
  return data.data;
}

export async function fetchEvolution(days = 90) {
  const { data } = await api.get('/analytics/evolution', { params: { days } });
  return data.data as { date: string; avgVmi: number; avgAei: number; avgComposite: number }[];
}

export async function fetchCollaboration() {
  const { data } = await api.get('/analytics/collaboration');
  return data.data;
}

// ─── Models / Gateway ────────────────────────────────────────────────────────

export interface ModelData {
  id: string;
  provider: string;
  name: string;
  displayName: string;
  isActive: boolean;
  capabilities: Record<string, number>;
  costPerMToken: number;
  maxTokens: number;
}

export async function fetchModels() {
  const { data } = await api.get('/models');
  return data.data as ModelData[];
}

export async function fetchGatewayHealth() {
  const { data } = await api.get('/gateway/health');
  return data.data;
}

// ─── Audit Logs ──────────────────────────────────────────────────────────────

export interface AuditLogEntry {
  id: string;
  action: string;
  resource: string;
  details?: string;
  timestamp: string;
  complianceOk: boolean;
  user?: { id: string; name: string } | null;
  task?: { id: string; title: string } | null;
}

export async function fetchAuditLogs(params?: { limit?: number; offset?: number; action?: string }) {
  const { data } = await api.get('/audit-logs', { params });
  return data.data as AuditLogEntry[];
}

export default api;
