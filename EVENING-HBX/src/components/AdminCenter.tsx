import { useState, useEffect } from 'react';
import { ServerMetrics, NewsEvent, User } from '../types';
import { Activity, Users, ShieldAlert, Cpu, HardDrive, CpuIcon, Sparkles, RefreshCw, Layers, CheckCircle, Ban } from 'lucide-react';

interface AdminCenterProps {
  metrics: any;
  fetchMetrics: () => void;
}

export default function AdminCenter({ metrics, fetchMetrics }: AdminCenterProps) {
  const [userList, setUserList] = useState<User[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(true);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setUserList(data);
      }
    } catch (e) {
      console.warn('Failed to fetch user list', e);
    } finally {
      setLoadingUsers(false);
    }
  };

  const handleUpdateSubscription = async (id: string, status: 'ACTIVE' | 'INACTIVE') => {
    try {
      const res = await fetch(`/api/admin/subscriptions/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) {
        fetchUsers();
      }
    } catch (e) {
      console.warn('Failed to update subscription', e);
    }
  };

  useEffect(() => {
    fetchUsers();
    const interval = setInterval(() => {
      fetchMetrics();
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  if (!metrics) {
    return (
      <div className="bg-[#111827] border border-gray-800 rounded-xl h-[400px] flex items-center justify-center font-mono text-xs text-amber-500">
        <RefreshCw className="w-5 h-5 animate-spin mr-2" /> CONNECTING CONTROL CENTER DATAFEED...
      </div>
    );
  }

  const s = metrics.server as ServerMetrics;

  return (
    <div className="space-y-6" id="admin_control_center">
      
      {/* 1. Header Grid */}
      <div>
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <Activity className="w-5 text-amber-500" /> Platform Control Center
        </h2>
        <p className="text-xs text-gray-400">Enterprise operational workspace, system services health, & client subscriptions.</p>
      </div>

      {/* 2. CLOUD WORKLOAD SERVICE METRICS METERS */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4" id="server_metrics_counters">
        {/* CPU USAGE CARD */}
        <div className="bg-[#111827] border border-gray-850 p-5 rounded-2xl shadow-md">
          <div className="flex items-center justify-between text-gray-400 mb-2.5">
            <span className="text-xs font-mono uppercase">API CPU Load</span>
            <Cpu className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{s?.cpuUsage || '12.4'}%</div>
          
          {/* Visual Percentage Gauge */}
          <div className="w-full bg-gray-950 rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className="bg-purple-500 h-1.5 rounded-full transition-all duration-500" 
              style={{ width: `${s?.cpuUsage || 12}%` }}
            ></div>
          </div>
          <div className="text-[10px] text-gray-400 mt-2 font-mono">Docker Cluster: Healthy</div>
        </div>

        {/* MEMORY USAGE CARD */}
        <div className="bg-[#111827] border border-gray-850 p-5 rounded-2xl shadow-md">
          <div className="flex items-center justify-between text-gray-400 mb-2.5">
            <span className="text-xs font-mono uppercase">RAM Allocation</span>
            <HardDrive className="w-4 h-4 text-blue-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{s?.memoryUsage || '41.2'}%</div>
          
          {/* Visual Progress gauge */}
          <div className="w-full bg-gray-950 rounded-full h-1.5 mt-3 overflow-hidden">
            <div 
              className="bg-blue-500 h-1.5 rounded-full transition-all duration-500" 
              style={{ width: `${s?.memoryUsage || 41}%` }}
            ></div>
          </div>
          <div className="text-[10px] text-gray-400 mt-2 font-mono">Redis Queue: Online</div>
        </div>

        {/* CELERY WORKERS CARD */}
        <div className="bg-[#111827] border border-gray-850 p-5 rounded-2xl shadow-md">
          <div className="flex items-center justify-between text-gray-400 mb-2.5">
            <span className="text-xs font-mono uppercase">Celery Workers</span>
            <CpuIcon className="w-4 h-4 text-[#00B074]" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">{s?.celeryWorkersOnline || '4'} Online</div>
          <div className="w-full bg-gray-950 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-[#00B074] h-1.5 rounded-full w-full"></div>
          </div>
          <div className="text-[10px] text-gray-400 mt-2 font-mono">Strategy Evaluator: Running</div>
        </div>

        {/* MT5 GATEWAY LATENCY */}
        <div className="bg-[#111827] border border-gray-850 p-5 rounded-2xl shadow-md">
          <div className="flex items-center justify-between text-gray-400 mb-2.5">
            <span className="text-xs font-mono uppercase">MetaAPI Gateway</span>
            <span className="text-emerald-400 font-bold leading-none text-[10px]">PING</span>
          </div>
          <div className="text-2xl font-bold text-[#00B074] font-mono">{s?.latencyMs || '12'} ms</div>
          <div className="w-full bg-gray-950 rounded-full h-1.5 mt-3 overflow-hidden">
            <div className="bg-[#00B074] h-1.5 rounded-full w-1/4"></div>
          </div>
          <div className="text-[10px] text-gray-400 mt-2 font-mono">Bridge status: Latency low</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* 3. CLIENT USERS LIST & SUBSCRIPTION MODULE */}
        <div className="bg-[#111827] border border-gray-850 rounded-2xl p-5 shadow-lg md:col-span-2">
          <h3 className="text-white text-sm font-bold mb-4.5 border-b border-gray-800 pb-2.5 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-amber-500" /> Client Terminal Accounts Registry
          </h3>

          {loadingUsers ? (
            <div className="text-xs font-mono text-gray-400 py-4 flex items-center justify-center">
              <RefreshCw className="w-4 h-4 animate-spin mr-2" /> Syncing member entries...
            </div>
          ) : (
            <div className="overflow-x-auto text-xs font-sans">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-gray-800 text-gray-400 uppercase tracking-wide font-mono text-[10px]">
                    <th className="py-2.5 px-3">Full Name</th>
                    <th className="py-2.5 px-3">Email Address</th>
                    <th className="py-2.5 px-3">Country</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-3">Subscription</th>
                    <th className="py-2.5 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-850">
                  {userList.map((usr) => (
                    <tr key={usr.id} className="hover:bg-gray-900/10">
                      <td className="py-3 px-3 font-semibold text-white">{usr.fullName}</td>
                      <td className="py-3 px-3 text-gray-400 font-mono">{usr.email}</td>
                      <td className="py-3 px-3 text-gray-400">{usr.country}</td>
                      <td className="py-3 px-3">
                        <span className={`px-2 py-0.5 rounded-[3px] font-mono text-[10px] ${usr.isVerified ? 'bg-[#00B074]/15 border border-[#00B074]/20 text-[#00B074]' : 'bg-red-500/15 border border-red-500/20 text-red-400'}`}>
                          {usr.isVerified ? 'VERIFIED' : 'UNVERIFIED'}
                        </span>
                      </td>
                      <td className="py-3 px-3 font-bold">
                        <span className={`text-[11px] ${usr.subscriptionStatus === 'ACTIVE' ? 'text-[#00B074]' : 'text-gray-500'}`}>
                          {usr.subscriptionStatus}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-right">
                        {usr.id !== 'user_1' ? (
                          usr.subscriptionStatus === 'ACTIVE' ? (
                            <button
                              onClick={() => handleUpdateSubscription(usr.id, 'INACTIVE')}
                              className="px-2 py-1 text-[10px] font-sans border border-red-500/20 text-red-400 rounded hover:bg-red-500/10 transition-all cursor-pointer"
                            >
                              Revoke Access
                            </button>
                          ) : (
                            <button
                              onClick={() => handleUpdateSubscription(usr.id, 'ACTIVE')}
                              className="px-2 py-1 text-[10px] font-sans border border-[#00B074]/20 text-[#00B074] rounded hover:bg-[#00B074]/10 transition-all cursor-pointer"
                            >
                              Activate Subscription
                            </button>
                          )
                        ) : (
                          <span className="text-gray-500 text-[10px] font-mono">Owner / Administrator</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* 4. ECONOMIC CALENDAR SCHEDULER & NEWS ALERTS */}
        <div className="bg-[#111827] border border-gray-850 rounded-2xl p-5 shadow-lg">
          <h3 className="text-white text-sm font-bold mb-4 flex items-center gap-1.5 border-b border-gray-800 pb-2.5">
            <ShieldAlert className="w-4 h-4 text-[#D4AF37]" /> High Impact Economic Events
          </h3>

          <div className="space-y-3 font-sans">
            {(metrics.news as NewsEvent[])?.map((ev) => (
              <div key={ev.id} className="bg-[#0B0E14] border border-gray-900 p-3.5 rounded-xl flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-xs font-semibold text-white tracking-tight">{ev.title}</h4>
                  <div className="flex items-center gap-2 mt-1.5 text-[10px] font-mono text-gray-500">
                    <span className="text-amber-500 font-bold">{ev.currency}</span>
                    <span>•</span>
                    <span>{ev.time}</span>
                  </div>
                </div>

                <span className={`px-1.5 py-0.5 rounded font-mono text-[9px] font-bold ${ev.impact === 'HIGH' ? 'bg-red-500/15 border border-red-500/20 text-red-400' : 'bg-yellow-500/10 border border-yellow-500/20 text-yellow-400'}`}>
                  {ev.impact}
                </span>
              </div>
            ))}
          </div>

          <div className="p-3 bg-amber-500/5 border border-amber-500/10 text-amber-500/80 rounded-xl mt-4 text-[10px] leading-relaxed flex items-start gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>Economic safety guard halts active bots autonomously 15 minutes before and 15 minutes after high-impact events to protect against slippages.</span>
          </div>
        </div>

      </div>
    </div>
  );
}
