export interface ActivityLog {
  _id: string;
  leadId: string;
  userId: string;
  userName: string;
  action: string;
  details?: string;
  createdAt: string;
}

export interface Lead {
  _id: string;
  name: string;
  email: string;
  company: string;
  status: 'new' | 'contacted' | 'qualified' | 'lost';
  source: string;
  value: number;
  score: number;
  notes?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  activities?: ActivityLog[];
}

export type LeadStatus = Lead['status'];

export interface User {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'sales';
  token?: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface LeadFilterOptions {
  status?: string;
  source?: string;
  search?: string;
  sortBy?: string;
  order?: string;
  page?: number;
  limit?: number;
}

