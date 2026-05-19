import { motion, AnimatePresence } from 'motion/react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { leadService } from '../services/api.ts';
import { 
  Plus, 
  MoreVertical, 
  X,
  CheckCircle2,
  AlertCircle,
  Search,
  Filter,
  Download,
  Edit2,
  Trash2,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  Circle
} from 'lucide-react';
import { useState, useEffect } from 'react';
import React from 'react';
import { formatCurrency } from '../lib/utils.ts';
import Layout from '../layouts/Layout.tsx';
import toast from 'react-hot-toast';
import LeadModal from '../components/LeadModal.tsx';
import { Lead, LeadFilterOptions } from '../types/index.ts';
import { useDebounce } from '../hooks/useDebounce.ts';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.tsx';
import Badge from '../components/common/Badge.tsx';
import Skeleton from '../components/common/Skeleton.tsx';
import LeadTimeline from '../components/common/LeadTimeline.tsx';

export default function LeadList() {
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const queryClient = useQueryClient();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [detailsLeadId, setDetailsLeadId] = useState<string | null>(null);

  // Filters State from URL
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const debouncedSearch = useDebounce(search, 500);
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [source, setSource] = useState(searchParams.get('source') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'));

  // Sync state with URL params
  useEffect(() => {
    const params: any = {};
    if (debouncedSearch) params.search = debouncedSearch;
    if (status) params.status = status;
    if (source) params.source = source;
    if (sortBy !== 'createdAt') params.sortBy = sortBy;
    if (page > 1) params.page = page.toString();
    setSearchParams(params);
  }, [debouncedSearch, status, source, sortBy, page]);

  const { data, isLoading } = useQuery({
    queryKey: ['leads', { search: debouncedSearch, status, source, sortBy, page }],
    queryFn: () => {
      const order = sortBy === 'oldest' ? 'asc' : 'desc';
      const actualSortBy = (sortBy === 'oldest' || sortBy === 'createdAt') ? 'createdAt' : sortBy;
      
      return leadService.getLeads({ 
        search: debouncedSearch, 
        status, 
        source, 
        sortBy: actualSortBy,
        order,
        page,
        limit: 10 
      });
    },
  });

  const leads = data?.data || [];
  const pagination = data ? {
    total: data.total,
    page: data.page,
    totalPages: data.totalPages,
  } : null;

  const createMutation = useMutation({
    mutationFn: leadService.createLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setIsModalOpen(false);
      toast.success('Lead registered successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to create lead');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Lead> }) => leadService.updateLead(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setIsModalOpen(false);
      setSelectedLead(null);
      toast.success('Lead updated successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to update lead');
    }
  });

  const deleteMutation = useMutation({
    mutationFn: leadService.deleteLead,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      setIsDeleteDialogOpen(false);
      setSelectedLead(null);
      toast.success('Lead deleted successfully');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.error || 'Failed to delete lead');
    }
  });

  const handleOpenEdit = (lead: Lead) => {
    setSelectedLead(lead);
    setIsModalOpen(true);
    setActiveMenuId(null);
  };

  const handleOpenDetails = (lead: Lead) => {
    setDetailsLeadId(lead._id);
    setActiveMenuId(null);
  };

  const handleOpenDelete = (lead: Lead) => {
    setSelectedLead(lead);
    setIsDeleteDialogOpen(true);
    setActiveMenuId(null);
  };

  const handleFormSubmit = (formData: any) => {
    if (selectedLead) {
      updateMutation.mutate({ id: selectedLead._id, data: formData });
    } else {
      createMutation.mutate({
        ...formData,
        score: Math.floor(Math.random() * 100)
      });
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStatus('');
    setSource('');
    setSortBy('createdAt');
    setPage(1);
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const order = sortBy === 'oldest' ? 'asc' : 'desc';
      const actualSortBy = (sortBy === 'oldest' || sortBy === 'createdAt') ? 'createdAt' : sortBy;
      
      await leadService.exportLeads({
        search: debouncedSearch,
        status,
        source,
        sortBy: actualSortBy,
        order
      });
      toast.success('Intelligence records exported safely');
    } catch (error) {
      toast.error('Failed to export records');
    } finally {
      setIsExporting(false);
    }
  };

  const canEdit = (lead: Lead) => {
    if (user?.role === 'admin') return true;
    return lead.createdBy === user?._id;
  };

  const canDelete = (lead: Lead) => {
    if (user?.role === 'admin') return true;
    return lead.createdBy === user?._id;
  };

  return (
    <Layout>
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Leads Database</h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Manage and monitor your intelligence pipeline.</p>
        </div>
        <button 
          onClick={() => { setSelectedLead(null); setIsModalOpen(true); }}
          className="bg-zinc-900 dark:bg-zinc-100 dark:text-zinc-900 text-white px-4 py-2.5 text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-zinc-800 dark:hover:bg-white transition-all flex items-center gap-2 shadow-sm"
        >
          <Plus size={16} /> New Record
        </button>
      </header>

      {/* Filters & Search Engine */}
      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm p-4 mb-6">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" size={16} />
            <input 
              type="text" 
              placeholder="Search by name, email or company..." 
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              className="w-full bg-zinc-50 border border-zinc-200 rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-zinc-900/5 focus:border-zinc-300 transition-all"
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <button 
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-colors border ${
                showFilters || status || source ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
              }`}
            >
              <Filter size={16} /> {status || source ? 'Filters Active' : 'Filters'}
            </button>
            
            <div className="flex items-center gap-2 px-3 py-2 bg-zinc-50 border border-zinc-200 rounded-lg">
              <ArrowUpDown size={14} className="text-zinc-400" />
              <select 
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-transparent text-xs font-bold uppercase tracking-wider text-zinc-600 focus:outline-none cursor-pointer"
              >
                <option value="createdAt">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="value">Highest Value</option>
                <option value="score">Highest Score</option>
              </select>
            </div>

            <button 
              disabled={isExporting}
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2.5 bg-white border border-zinc-200 rounded-lg text-sm font-medium text-zinc-600 hover:bg-zinc-50 transition-colors disabled:opacity-50"
            >
              <Download size={16} /> {isExporting ? 'Exporting...' : 'Export CSV'}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {showFilters && (
            <motion.div 
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden"
            >
              <div className="pt-4 mt-4 border-t border-zinc-100 grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Status</label>
                  <div className="flex flex-wrap gap-2">
                    {['new', 'contacted', 'qualified', 'lost'].map((s) => (
                      <button 
                        key={s}
                        onClick={() => { setStatus(status === s ? '' : s); setPage(1); }}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all ${
                          status === s ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest ml-1">Source</label>
                  <div className="flex flex-wrap gap-2">
                    {['website', 'instagram', 'referral'].map((s) => (
                      <button 
                        key={s}
                        onClick={() => { setSource(source === s ? '' : s); setPage(1); }}
                        className={`px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider border transition-all ${
                          source === s ? 'bg-zinc-900 text-white border-zinc-900' : 'bg-white text-zinc-500 border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex items-end">
                  <button 
                    onClick={resetFilters}
                    className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 transition-colors py-2 px-2"
                  >
                    Reset All Filters
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden mb-6">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-zinc-50 dark:bg-zinc-800/50 border-b border-zinc-100 dark:border-zinc-800">
              <tr>
                <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Lead / Company</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Contact Info</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Value</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest text-center">AI Score</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest">Status</th>
                <th className="px-6 py-4 text-xs font-bold text-zinc-400 uppercase tracking-widest"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-50 dark:divide-zinc-800">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="px-6 py-8">
                       <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-lg" />
                        <div className="space-y-2">
                          <Skeleton className="h-4 w-32" />
                          <Skeleton className="h-3 w-20" />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))
              ) : leads.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center">
                    <div className="flex flex-col items-center justify-center text-zinc-400">
                      <div className="h-12 w-12 rounded-full bg-zinc-50 dark:bg-zinc-800 flex items-center justify-center mb-4">
                        <Search size={24} />
                      </div>
                      <p className="text-sm font-bold uppercase tracking-widest text-zinc-900 dark:text-zinc-300">No Intelligence Records Found</p>
                      <p className="text-xs mt-1 font-medium italic">Adjust your search parameters or register a new record.</p>
                      <button onClick={resetFilters} className="mt-4 text-xs font-bold text-zinc-900 dark:text-white border-b border-zinc-900 dark:border-white">Clear all filters</button>
                    </div>
                  </td>
                </tr>
              ) : leads.map((lead) => (
                <tr key={lead._id} className="group hover:bg-zinc-50/50 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                       <div className="h-10 w-10 rounded-lg bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center text-xs font-bold text-zinc-600 dark:text-zinc-300 shadow-sm">
                        {lead.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-bold text-sm text-zinc-900 dark:text-zinc-100 tracking-tight">{lead.name}</div>
                        <div className="text-[11px] text-zinc-400 font-medium group-hover:text-zinc-600 dark:group-hover:text-zinc-300 transition-colors">{lead.company || '--'}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-zinc-500 font-medium">{lead.email}</td>
                  <td className="px-6 py-4 text-sm font-bold text-zinc-900">{formatCurrency(lead.value)}</td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col items-center">
                      <div className="flex items-center gap-2">
                        <span className={`text-lg font-bold tracking-tight ${lead.score > 70 ? 'text-emerald-600' : lead.score > 40 ? 'text-amber-600' : 'text-rose-600'}`}>
                          {lead.score || '--'}
                        </span>
                        {lead.score > 70 && <CheckCircle2 size={12} className="text-emerald-600" />}
                        {lead.score < 30 && <AlertCircle size={12} className="text-rose-600" />}
                      </div>
                      <div className="w-16 h-1 bg-zinc-100 rounded-full overflow-hidden mt-1">
                        <div className={`h-full rounded-full transition-all duration-1000 ${lead.score > 70 ? 'bg-emerald-500' : lead.score > 40 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${lead.score}%` }} />
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-right sm:text-left">
                     <Badge 
                        variant={
                          lead.status === 'qualified' ? 'success' : 
                          lead.status === 'new' ? 'info' :
                          lead.status === 'contacted' ? 'warning' :
                          'default'
                        }
                      >
                        <Circle size={6} fill="currentColor" />
                        {lead.status}
                      </Badge>
                  </td>
                  <td className="px-6 py-4 text-right relative">
                    <button 
                      onClick={() => setActiveMenuId(activeMenuId === lead._id ? null : lead._id)}
                      className="p-1 hover:bg-zinc-100 rounded-md transition-colors"
                    >
                      <MoreVertical size={16} className="text-zinc-400" />
                    </button>
                    
                    <AnimatePresence>
                      {activeMenuId === lead._id && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setActiveMenuId(null)} />
                          <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: -10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: -10 }}
                            className="absolute right-6 top-10 z-20 w-40 bg-white border border-zinc-200 rounded-lg shadow-xl py-1 overflow-hidden"
                          >
                            {canEdit(lead) && (
                              <button onClick={() => handleOpenEdit(lead)} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left">
                                <Edit2 size={14} /> Edit Record
                              </button>
                            )}
                            <button onClick={() => handleOpenDetails(lead)} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors text-left">
                              <ExternalLink size={14} /> View Details
                            </button>
                            <div className="h-px bg-zinc-100 my-1" />
                            {canDelete(lead) && (
                              <button onClick={() => handleOpenDelete(lead)} className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 transition-colors text-left">
                                <Trash2 size={14} /> Delete Record
                              </button>
                            )}
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Pagination Intelligence */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white dark:bg-zinc-900 p-4 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="text-xs font-medium text-zinc-500 dark:text-zinc-400">
            Showing <span className="font-bold text-zinc-900 dark:text-white">{leads.length}</span> of <span className="font-bold text-zinc-900 dark:text-white">{pagination.total}</span> intelligence records
          </div>
          <div className="flex items-center gap-2">
            <button 
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <ChevronLeft size={20} />
            </button>
            <div className="flex items-center gap-1">
              {Array.from({ length: pagination.totalPages }).map((_, i) => {
                const pageNum = i + 1;
                // Simple pagination logic, show all for now since limit is 10
                return (
                  <button 
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`h-9 w-9 flex items-center justify-center rounded-lg text-xs font-bold transition-all ${
                      page === pageNum 
                        ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 shadow-md shadow-zinc-100 dark:shadow-none' 
                        : 'text-zinc-500 hover:bg-zinc-50 dark:hover:bg-zinc-800 border border-transparent'
                    }`}
                  >
                    {pageNum}
                  </button>
                );
              })}
            </div>
            <button 
              disabled={page === pagination.totalPages}
              onClick={() => setPage(page + 1)}
              className="p-2 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 disabled:opacity-30 disabled:cursor-not-allowed hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      )}

      {/* Modals remain the same */}
      <LeadModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSubmit={handleFormSubmit}
        initialData={selectedLead}
        title={selectedLead ? 'Edit Lead Record' : 'Register New Lead'}
        isPending={createMutation.isPending || updateMutation.isPending}
      />

      <AnimatePresence>
        {isDeleteDialogOpen && selectedLead && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-zinc-900/40 backdrop-blur-sm" onClick={() => setIsDeleteDialogOpen(false)} />
            <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }} className="bg-white dark:bg-zinc-900 w-full max-w-sm relative z-10 rounded-2xl shadow-2xl border border-zinc-200 dark:border-zinc-800 p-6">
              <div className="h-12 w-12 rounded-full bg-red-50 dark:bg-red-900/20 flex items-center justify-center mb-4 text-red-600">
                <Trash2 size={24} />
              </div>
              <h3 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight mb-2">Confirm Data Deletion</h3>
              <p className="text-sm text-zinc-500 dark:text-zinc-400 mb-6 font-medium">Are you sure you want to scrub <span className="font-bold text-zinc-900 dark:text-zinc-100">{selectedLead.name}</span> from the database? This action is permanent.</p>
              <div className="flex gap-3">
                <button onClick={() => setIsDeleteDialogOpen(false)} className="flex-1 px-4 py-2.5 bg-zinc-50 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-zinc-100 dark:hover:bg-zinc-700 transition-colors border border-zinc-200 dark:border-zinc-700">Cancel</button>
                <button 
                  disabled={deleteMutation.isPending}
                  onClick={() => deleteMutation.mutate(selectedLead._id)} 
                  className="flex-1 bg-red-600 text-white py-2.5 text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-red-700 transition-all shadow-md shadow-red-100"
                >
                  {deleteMutation.isPending ? 'Processing...' : 'Confirm Scrub'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Side Panel for Details */}
      <AnimatePresence>
        {detailsLeadId && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setDetailsLeadId(null)}
              className="fixed inset-0 z-40 bg-zinc-900/40 backdrop-blur-sm" 
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-white dark:bg-zinc-900 shadow-2xl border-l border-zinc-200 dark:border-zinc-800 flex flex-col"
            >
              <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900">
                <div>
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-white tracking-tight">Intelligence Journal</h2>
                  <p className="text-xs text-zinc-500 font-medium tracking-tight">Full history and interaction logs for lead.</p>
                </div>
                <button onClick={() => setDetailsLeadId(null)} className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors">
                  <X size={20} />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <LeadTimeline leadId={detailsLeadId} />
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </Layout>
  );
}
