export type UserRole = 'admin' | 'viewer';

export type TaskStatus = 'pending' | 'completed' | 'rejected';

export type RecurrenceType = 'none' | 'daily' | 'weekly' | 'monthly';

export interface User {
  id: string;
  email: string;
  role: UserRole;
}

export interface Department {
  id: string;
  name: string;
  created_at: string;
}

export interface Task {
  id: string;
  name: string;
  description?: string;
  department_id: string;
  department?: Department;
  start_time: string;
  end_time: string;
  duration_minutes: number;
  status: TaskStatus;
  recurrence: RecurrenceType;
  created_at: string;
}

export interface DashboardStats {
  total: number;
  completed: number;
  pending: number;
  rejected: number;
}

export type ViewType = 'today' | 'week' | 'month' | 'custom';
