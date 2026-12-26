export type Priority = 'low' | 'medium' | 'high' | 'urgent';
export type TaskStatus = 'todo' | 'in_progress' | 'completed' | 'deferred';
export type DSAStatus = 'not_started' | 'attempted' | 'solved' | 'needs_revision';
export type EventType = 'study_session' | 'revision' | 'dsa_practice' | 'deadline' | 'routine';
export type JobStatus = 'applied' | 'assessment' | 'interview' | 'offer' | 'rejected';

export interface JobApplication {
  id: string;
  company_name: string;
  role: string;
  applied_date: string;
  status: JobStatus;
  job_url?: string;
  location?: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface JobStats {
  total: number;
  today: number;
  applied: number;
  assessment: number;
  interview: number;
  offer: number;
  rejected: number;
}

export interface Folder {
  id: string;
  name: string;
  color?: string;
  icon?: string;
  created_at: string;
  notes_count?: number;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  folder_id?: string | null;
  tags: string[];
  is_pinned: boolean;
  is_favorite: boolean;
  is_archived: boolean;
  is_deleted: boolean;
  deleted_at?: string | null;
  created_at: string;
  updated_at: string;
  folder?: Folder;
}

export interface NoteSummary {
  id: string;
  title: string;
  snippet: string;
  folder_id?: string | null;
  folder_name?: string | null;
  folder_color?: string | null;
  tags: string[];
  is_pinned: boolean;
  is_favorite: boolean;
  is_deleted: boolean;
  updated_at: string;
}

export interface Subtask {
  id: string;
  task_id: string;
  title: string;
  is_completed: boolean;
  order_index: number;
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description?: string;
  category: string;
  priority: Priority;
  status: TaskStatus;
  due_date?: string | null;
  start_date?: string | null;
  estimated_minutes?: number | null;
  is_recurring: boolean;
  recurrence_rule?: string | null;
  completed_at?: string | null;
  linked_note_id?: string | null;
  linked_dsa_problem_id?: string | null;
  created_at: string;
  updated_at: string;
  subtasks: Subtask[];
}

export interface DSAProblem {
  id: string;
  title: string;
  topic: string;
  subtopic?: string | null;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  platform: string;
  problem_url?: string | null;
  status: DSAStatus;
  confidence_level: number;
  attempts_count: number;
  companies?: string | null;
  hints?: string | null;
  time_complexity?: string | null;
  space_complexity?: string | null;
  solution_approach?: string | null;
  code_snippet?: string | null;
  notes?: string | null;
  next_revision_date?: string | null;
  solved_at?: string | null;
  linked_note_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface DSATopicStats {
  topic: string;
  total_problems: number;
  solved_problems: number;
  attempted_problems: number;
  revision_problems: number;
  completion_rate: number;
}

export interface DSAOverviewStats {
  total_problems: number;
  solved_count: number;
  attempted_count: number;
  needs_revision_count: number;
  completion_rate: number;
  topics: DSATopicStats[];
  weak_topics: string[];
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  event_type: EventType;
  start_time: string;
  end_time: string;
  is_all_day: boolean;
  color?: string;
  linked_task_id?: string | null;
  linked_note_id?: string | null;
  linked_dsa_problem_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConflictCheckResponse {
  has_conflict: boolean;
  conflicting_events: CalendarEvent[];
}

export interface DashboardStats {
  greeting: string;
  focus_quote: string;
  total_notes: number;
  total_tasks: number;
  tasks_due_today: Task[];
  overdue_tasks: Task[];
  in_progress_tasks: Task[];
  recent_notes: NoteSummary[];
  focus_task?: Task | null;
  task_counts_by_priority: Record<string, number>;
  task_counts_by_status: Record<string, number>;
  completion_rate: number;
  dsa_overview: Record<string, number>;
  jobs_overview?: Record<string, number>;
  recent_jobs?: JobApplication[];
}

export type ActiveView = 
  | 'dashboard' 
  | 'jobs'
  | 'notes' 
  | 'tasks' 
  | 'calendar' 
  | 'concepts'
  | 'dsa' 
  | 'focus'
  | 'ai' 
  | 'settings';

export interface AIPlanPhase {
  name: string;
  days: string;
  dates: string;
  summary: string;
  milestones: string[];
}

export interface AIWeeklyPlan {
  week: number;
  dates: string;
  topic: string;
  problems: string[];
  daily_hours: string;
  key_action: string;
}

export interface AIDailySlot {
  time_slot: string;
  focus: string;
  duration_mins: number;
  details: string;
}

export interface AICalendarMilestone {
  title: string;
  date_offset_days: number;
  scheduled_date: string;
  event_type: string;
  duration_minutes: number;
}

export interface AITaskItem {
  title: string;
  category: string;
  priority: string;
}

export interface AIStructuredPlan {
  title: string;
  total_days: number;
  start_date: string;
  end_date: string;
  daily_hours_recommended: string;
  phases: AIPlanPhase[];
  weeks: AIWeeklyPlan[];
  daily_schedule: AIDailySlot[];
  calendar_milestones: AICalendarMilestone[];
  task_items: AITaskItem[];
}

export interface AIChatMessagePayload {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface AIChatRequest {
  message: string;
  conversation_history?: AIChatMessagePayload[];
  api_key?: string;
  model?: string;
  target_days?: number;
}

export interface AIChatResponse {
  reply: string;
  model_used: string;
  is_live_gpt: boolean;
  plan?: AIStructuredPlan | null;
}

