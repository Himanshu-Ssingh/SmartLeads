import { motion } from 'motion/react';
import { useQuery } from '@tanstack/react-query';
import { leadService } from '../services/api.ts';
import { 
  Users, 
  Target, 
  TrendingUp, 
  FileText,
  Plus,
  ArrowUpRight,
  MoreHorizontal
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import Layout from '../layouts/Layout.tsx';
import { formatCurrency } from '../lib/utils.ts';

import Skeleton from '../components/common/Skeleton.tsx';
import Badge from '../components/common/Badge.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useTheme } from '../context/ThemeContext.tsx';

export default function Dashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { data, isLoading } = useQuery({
    queryKey: ['leads', { limit: 100 }],
    queryFn: () => leadService.getLeads({ limit: 100 }),
  });

  const leads = data?.data || [];

  const stats = [
    { label: 'Total Leads', value: leads.length, change: '+12%', icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Qualified', value: leads.filter(l => l.status === 'qualified').length, change: '+5%', icon: Target, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Pipeline Value', value: formatCurrency(leads.reduce((acc, l) => acc + (l.value || 0), 0)), change: '+23%', icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: 'Avg. Score', value: Math.round(leads.reduce((acc, l) => acc + (l.score || 0), 0) / (leads.length || 1)), change: '-2%', icon: FileText, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const chartData = [
    { name: 'Mon', leads: 4, value: 2400 },
    { name: 'Tue', leads: 7, value: 4500 },
    { name: 'Wed', leads: 5, value: 3200 },
    { name: 'Thu', leads: 12, value: 8900 },
    { name: 'Fri', leads: 9, value: 6700 },
    { name: 'Sat', leads: 3, value: 2100 },
    { name: 'Sun', leads: 2, value: 1500 },
  ];

  if (isLoading) {
    return (
      <Layout>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
          <Skeleton className="h-32 w-full rounded-xl" count={4} />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 h-96">
            <Skeleton className="h-full w-full rounded-xl" />
          </div>
          <div className="h-96">
            <Skeleton className="h-full w-full rounded-xl" />
          </div>
        </div>
      </Layout>
    );
  }

  const isDark = theme === 'dark';

  return (
    <Layout>
      <div className="mb-10">
        <h1 className="text-2xl font-bold text-zinc-900 dark:text-white tracking-tight">Intelligence Overview</h1>
        <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">Real-time performance metrics for {user?.name}.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {stats.map((stat, i) => (
          <motion.div 
            key={stat.label}
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: i * 0.05 }}
            className="bg-white dark:bg-zinc-900 p-5 rounded-xl border border-zinc-200 dark:border-zinc-800 card-hover"
          >
            <div className="flex justify-between items-start mb-4">
              <div className={`p-2 rounded-lg ${stat.bg} dark:bg-zinc-800`}>
                <stat.icon className={stat.color} size={20} />
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full ${stat.change.startsWith('+') ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-900/20 dark:text-red-400'}`}>
                {stat.change}
              </span>
            </div>
            <div>
              <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tighter">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Chart Column */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="flex justify-between items-center mb-6">
              <div>
                <h3 className="text-sm font-bold text-zinc-900 dark:text-white uppercase tracking-widest">Pipeline Forecast</h3>
                <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium tracking-tight">Growth analytics for current intelligence</p>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={isDark ? "#ffffff" : "#18181b"} stopOpacity={0.1}/>
                      <stop offset="95%" stopColor={isDark ? "#ffffff" : "#18181b"} stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={isDark ? "#27272a" : "#f0f0f0"} />
                  <XAxis 
                    dataKey="name" 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: isDark ? '#52525b' : '#888' }} 
                  />
                  <YAxis 
                    axisLine={false} 
                    tickLine={false} 
                    tick={{ fontSize: 10, fontWeight: 700, fill: isDark ? '#52525b' : '#888' }} 
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: isDark ? '#18181b' : '#fff', 
                      border: isDark ? '1px solid #27272a' : 'none', 
                      borderRadius: '12px', 
                      boxShadow: '0 4px 12px rgba(0,0,0,0.1)', 
                      fontSize: '11px',
                      fontFamily: 'monospace'
                    }}
                  />
                  <Area type="monotone" dataKey="value" stroke={isDark ? "#fafafa" : "#18181b"} strokeWidth={2} fillOpacity={1} fill="url(#colorValue)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Recent Leads Table */}
          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center bg-zinc-50 dark:bg-zinc-900/50">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-white uppercase tracking-widest">Global Activity Feed</h3>
              <button className="text-[10px] font-bold uppercase tracking-widest text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors">Audit Logs</button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <tbody>
                  {leads.slice(0, 5).map((lead) => (
                    <tr key={lead._id} className="border-b border-zinc-50 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors last:border-0">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-lg bg-zinc-900 dark:bg-white flex items-center justify-center text-[10px] font-bold text-white dark:text-zinc-900">
                            {lead.name.charAt(0)}
                          </div>
                          <div>
                            <p className="text-sm font-bold text-zinc-900 dark:text-white tracking-tight">{lead.name}</p>
                            <p className="text-[10px] text-zinc-400 font-medium tracking-tight uppercase">{lead.company || 'Unknown Entity'}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                         <Badge variant={lead.status === 'qualified' ? 'success' : lead.status === 'new' ? 'info' : 'default'}>
                          {lead.status}
                         </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">{formatCurrency(lead.value)}</p>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          <div className="bg-zinc-900 dark:bg-white rounded-xl p-6 text-white dark:text-zinc-900 relative overflow-hidden group shadow-xl">
            <div className="absolute top-0 right-0 p-4 opacity-10 transform group-hover:scale-110 transition-transform duration-500">
              <Users size={120} className="text-white dark:text-zinc-900" />
            </div>
            <h3 className="text-lg font-black tracking-tighter mb-2 uppercase">Neural Scoring</h3>
            <p className="text-zinc-400 dark:text-zinc-500 text-[11px] leading-relaxed mb-6 font-medium">Predictive analytics engine processing real-time signals to identify high-intent prospects across your database.</p>
            <button className="w-full bg-white dark:bg-zinc-900 text-zinc-900 dark:text-white text-[10px] font-bold uppercase tracking-widest py-3 rounded-lg hover:opacity-90 transition-all flex items-center justify-center gap-2 shadow-lg">
              Synchronize Engine <ArrowUpRight size={14} />
            </button>
          </div>

          <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
            <h3 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-6">Database Commands</h3>
            <div className="space-y-3">
              {[
                { label: 'Ingest CSV', desc: 'Secure data induction', icon: FileText },
                { label: 'Initialize Entry', desc: 'New intelligence protocol', icon: Plus },
                { label: 'Exfiltrate Data', desc: 'Secure payload generation', icon: ArrowUpRight },
              ].map((action) => (
                <button key={action.label} className="w-full flex items-center gap-4 p-3 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-colors text-left border border-transparent hover:border-zinc-200 dark:hover:border-zinc-700">
                  <div className="p-2 rounded-lg bg-zinc-100 dark:bg-zinc-800"><action.icon size={16} className="text-zinc-600 dark:text-zinc-300" /></div>
                  <div>
                    <p className="text-[10px] font-bold text-zinc-900 dark:text-white uppercase tracking-widest mb-0.5">{action.label}</p>
                    <p className="text-[10px] text-zinc-400 font-medium italic">{action.desc}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
