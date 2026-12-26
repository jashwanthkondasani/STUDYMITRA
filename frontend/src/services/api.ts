import { 
  Folder, Note, Task, Subtask, DashboardStats, 
  DSAProblem, DSAOverviewStats, CalendarEvent, ConflictCheckResponse,
  AIChatRequest, AIChatResponse, AIStructuredPlan,
  JobApplication, JobStats
} from '../types';

const API_BASE = '/api';

async function request<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
    ...options,
  });

  if (!res.ok) {
    let errorDetail = 'An error occurred';
    try {
      const errJson = await res.json();
      errorDetail = errJson.detail || errJson.message || JSON.stringify(errJson);
    } catch {
      errorDetail = res.statusText;
    }
    throw new Error(errorDetail);
  }

  // Handle 204 No Content
  if (res.status === 204) {
    return {} as T;
  }

  return res.json();
}

export const api = {
  // Health
  checkHealth: () => request<{ status: string; app: string; version: string }>('/health'),

  // Dashboard
  getDashboardStats: () => request<DashboardStats>('/dashboard/stats'),

  // Folders
  getFolders: () => request<Folder[]>('/folders'),
  createFolder: (data: { name: string; color?: string; icon?: string }) =>
    request<Folder>('/folders', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  deleteFolder: (id: string) =>
    request<void>(`/folders/${id}`, {
      method: 'DELETE',
    }),

  // Notes
  getNotes: (params?: {
    q?: string;
    folder_id?: string;
    tag?: string;
    is_pinned?: boolean;
    is_favorite?: boolean;
    is_deleted?: boolean;
  }) => {
    const query = new URLSearchParams();
    if (params?.q) query.append('q', params.q);
    if (params?.folder_id) query.append('folder_id', params.folder_id);
    if (params?.tag) query.append('tag', params.tag);
    if (params?.is_pinned !== undefined) query.append('is_pinned', String(params.is_pinned));
    if (params?.is_favorite !== undefined) query.append('is_favorite', String(params.is_favorite));
    if (params?.is_deleted !== undefined) query.append('is_deleted', String(params.is_deleted));
    const qs = query.toString();
    return request<Note[]>(`/notes${qs ? `?${qs}` : ''}`);
  },
  getNote: (id: string) => request<Note>(`/notes/${id}`),
  createNote: (data: Partial<Note>) =>
    request<Note>('/notes', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateNote: (id: string, data: Partial<Note>) =>
    request<Note>(`/notes/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteNote: (id: string, permanent: boolean = false) =>
    request<{ message: string; permanent: boolean }>(`/notes/${id}?permanent=${permanent}`, {
      method: 'DELETE',
    }),
  restoreNote: (id: string) =>
    request<Note>(`/notes/${id}/restore`, {
      method: 'POST',
    }),
  getAllTags: () => request<string[]>('/notes/tags/all'),

  // Tasks
  getTasks: (params?: {
    status?: string;
    priority?: string;
    category?: string;
    due_filter?: string;
    q?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.priority) query.append('priority', params.priority);
    if (params?.category) query.append('category', params.category);
    if (params?.due_filter) query.append('due_filter', params.due_filter);
    if (params?.q) query.append('q', params.q);
    const qs = query.toString();
    return request<Task[]>(`/tasks${qs ? `?${qs}` : ''}`);
  },
  getTask: (id: string) => request<Task>(`/tasks/${id}`),
  createTask: (data: Partial<Task>) =>
    request<Task>('/tasks', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateTask: (id: string, data: Partial<Task>) =>
    request<Task>(`/tasks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteTask: (id: string) =>
    request<void>(`/tasks/${id}`, {
      method: 'DELETE',
    }),
  toggleTask: (id: string) =>
    request<Task>(`/tasks/${id}/toggle`, {
      method: 'POST',
    }),
  addSubtask: (taskId: string, title: string) =>
    request<Subtask>(`/tasks/${taskId}/subtasks`, {
      method: 'POST',
      body: JSON.stringify({ title, is_completed: false }),
    }),
  toggleSubtask: (subtaskId: string) =>
    request<Subtask>(`/tasks/subtasks/${subtaskId}/toggle`, {
      method: 'PUT',
    }),
  deleteSubtask: (subtaskId: string) =>
    request<void>(`/tasks/subtasks/${subtaskId}`, {
      method: 'DELETE',
    }),

  // DSA Practice Tracker
  getDSAProblems: (params?: {
    topic?: string;
    difficulty?: string;
    status?: string;
    needs_revision?: boolean;
    q?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.topic) query.append('topic', params.topic);
    if (params?.difficulty) query.append('difficulty', params.difficulty);
    if (params?.status) query.append('status', params.status);
    if (params?.needs_revision !== undefined) query.append('needs_revision', String(params.needs_revision));
    if (params?.q) query.append('q', params.q);
    const qs = query.toString();
    return request<DSAProblem[]>(`/dsa${qs ? `?${qs}` : ''}`);
  },
  getDSAStats: () => request<DSAOverviewStats>('/dsa/stats'),
  createDSAProblem: (data: Partial<DSAProblem>) =>
    request<DSAProblem>('/dsa', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  getDSAProblem: (id: string) => request<DSAProblem>(`/dsa/${id}`),
  updateDSAProblem: (id: string, data: Partial<DSAProblem>) =>
    request<DSAProblem>(`/dsa/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteDSAProblem: (id: string) =>
    request<void>(`/dsa/${id}`, {
      method: 'DELETE',
    }),
  toggleDSAProblemSolved: (id: string) =>
    request<DSAProblem>(`/dsa/${id}/toggle-solved`, {
      method: 'POST',
    }),

  // Calendar & Study Scheduler
  getCalendarEvents: (params?: {
    start_time?: string;
    end_time?: string;
    event_type?: string;
  }) => {
    const query = new URLSearchParams();
    if (params?.start_time) query.append('start_time', params.start_time);
    if (params?.end_time) query.append('end_time', params.end_time);
    if (params?.event_type) query.append('event_type', params.event_type);
    const qs = query.toString();
    return request<CalendarEvent[]>(`/calendar${qs ? `?${qs}` : ''}`);
  },
  createCalendarEvent: (data: Partial<CalendarEvent>) =>
    request<CalendarEvent>('/calendar', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateCalendarEvent: (id: string, data: Partial<CalendarEvent>) =>
    request<CalendarEvent>(`/calendar/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteCalendarEvent: (id: string) =>
    request<void>(`/calendar/${id}`, {
      method: 'DELETE',
    }),
  checkCalendarConflicts: (start_time: string, end_time: string, exclude_event_id?: string) =>
    request<ConflictCheckResponse>('/calendar/check-conflicts', {
      method: 'POST',
      body: JSON.stringify({ start_time, end_time, exclude_event_id }),
    }),
  autoScheduleRevision: (dsa_problem_id: string, preferred_date?: string, duration_minutes: number = 45) =>
    request<CalendarEvent>('/calendar/auto-schedule', {
      method: 'POST',
      body: JSON.stringify({ dsa_problem_id, preferred_date, duration_minutes }),
    }),

  // AI Assistant & 90-Day Planner
  chatWithAI: (data: AIChatRequest) =>
    request<AIChatResponse>('/ai/chat', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  applyPlanToCalendar: (plan: AIStructuredPlan) =>
    request<{ status: string; message: string; events: string[] }>('/ai/apply-plan-to-calendar', {
      method: 'POST',
      body: JSON.stringify(plan),
    }),
  savePlanToNotes: (plan: AIStructuredPlan) =>
    request<Note>('/ai/save-plan-to-notes', {
      method: 'POST',
      body: JSON.stringify(plan),
    }),
  importPlanTasks: (plan: AIStructuredPlan) =>
    request<{ status: string; message: string; tasks: string[] }>('/ai/import-plan-tasks', {
      method: 'POST',
      body: JSON.stringify(plan),
    }),

  // Job Hunt Tracker
  getJobs: (params?: { status?: string; applied_date?: string; q?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.applied_date) query.append('applied_date', params.applied_date);
    if (params?.q) query.append('q', params.q);
    const qs = query.toString();
    return request<JobApplication[]>(`/jobs${qs ? `?${qs}` : ''}`);
  },
  getJobStats: () => request<JobStats>('/jobs/stats'),
  createJob: (data: Partial<JobApplication>) =>
    request<JobApplication>('/jobs', {
      method: 'POST',
      body: JSON.stringify(data),
    }),
  updateJob: (id: string, data: Partial<JobApplication>) =>
    request<JobApplication>(`/jobs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    }),
  deleteJob: (id: string) =>
    request<void>(`/jobs/${id}`, {
      method: 'DELETE',
    }),
};

