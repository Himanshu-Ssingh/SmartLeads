import axios from 'axios';
import { Lead, LeadFilterOptions, PaginatedResponse, ActivityLog } from '../types/index.ts';

const api = axios.create({
  baseURL: '/api',
});

// Interceptor to add auth token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const leadService = {
  getLeads: async (params?: LeadFilterOptions) => {
    const { data } = await api.get<PaginatedResponse<Lead>>('/leads', { params });
    return data;
  },
  createLead: async (lead: Partial<Lead>) => {
    const { data } = await api.post<Lead>('/leads', lead);
    return data;
  },
  updateLead: async (id: string, lead: Partial<Lead>) => {
    const { data } = await api.put<Lead>(`/leads/${id}`, lead);
    return data;
  },
  deleteLead: async (id: string) => {
    await api.delete(`/leads/${id}`);
  },
  getLeadActivities: async (id: string) => {
    const { data } = await api.get<ActivityLog[]>(`/leads/${id}/activities`);
    return data;
  },
  exportLeads: async (params?: LeadFilterOptions) => {
    const { data } = await api.get('/leads/export', { 
      params, 
      responseType: 'blob' 
    });
    const url = window.URL.createObjectURL(new Blob([data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `leads-export-${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  },
  scoreLead: async (leadData: Partial<Lead>) => {
    const { data } = await api.post<{ score: number; summary: string }>('/ai/score-lead', { leadData });
    return data;
  },
};

export default api;
