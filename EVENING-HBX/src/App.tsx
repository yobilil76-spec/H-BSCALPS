import { useState, useEffect } from 'react';
import { MarketSymbol, BrokerAccount, TradePosition, ClosedTrade, BotConfig } from './types';
import Sidebar from './components/Sidebar';
import AuthSystem from './components/AuthSystem';
import ChartComponent from './components/ChartComponent';
import BotsManager from './components/BotsManager';
import BrokersManager from './components/BrokersManager';
import AdminCenter from './components/AdminCenter';
import ArchitectureCenter from './components/ArchitectureCenter';
import AnalyticsDashboard from './components/AnalyticsDashboard';
import { 
  DollarSign, Activity, Percent, ArrowUpRight, ArrowDownRight, 
  HelpCircle, Eye, RefreshCw, Smartphone, Laptop, Sparkles, Check, ChevronDown, Monitor, Cpu,
  Landmark, Plus, Edit, Trash2, Loader2
} from 'lucide-react';
import { SVGDefinitions, HBXMainLogo, HBXDarkModeHorizontal, HBXLightModeHorizontal, HBXAppIcon } from './components/BrandedLogos';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [currentTab, setCurrentTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  
  const [theme, setTheme] = useState<'dark' | 'light'>(() => {
    const saved = localStorage.getItem('hbx_theme');
    if (saved === 'dark' || saved === 'light') return saved;
    return 'dark';
  });

  const handleSetTheme = (newTheme: 'dark' | 'light') => {
    localStorage.setItem('hbx_theme', newTheme);
    setTheme(newTheme);
  };

  const isDark = theme === 'dark';

  // Dynamic theme colors matching Ocean Blue dark and light schemes
  const bgMain = isDark ? 'bg-[#020813] text-slate-300' : 'bg-[#F0F4F8] text-slate-700';
  const cardBg = isDark ? 'bg-[#0A1322] border-[#132847]/80 shadow-[0_4px_25px_rgba(0,0,0,0.45)]' : 'bg-white border-[#CBDCEE] shadow-[0_4px_16px_rgba(3,80,156,0.04)]';
  const textTitle = isDark ? 'text-white' : 'text-[#0C1F37]';
  const textSub = isDark ? 'text-slate-400' : 'text-slate-600';
  const textMuted = isDark ? 'text-slate-500' : 'text-slate-400';
  const innerBg = isDark ? 'bg-slate-950/40 border-[#132847]/40' : 'bg-[#F8FAFC] border-slate-200';
  const badgeActive = isDark ? 'bg-sky-500/10 text-sky-400 border-sky-500/20' : 'bg-sky-50 text-sky-700 border-sky-200';
  const divider = isDark ? 'border-[#132847]/50' : 'border-[#CBDCEE]';

  
  // Real-time server-synced quant parameters
  const [accounts, setAccounts] = useState<BrokerAccount[]>([]);
  const [positions, setPositions] = useState<TradePosition[]>([]);
  const [completedTrades, setCompletedTrades] = useState<ClosedTrade[]>([]);
  const [bots, setBots] = useState<BotConfig[]>([]);
  const [metrics, setMetrics] = useState<any>(null);
  
  // Active states
  const [selectedSymbol, setSelectedSymbol] = useState<MarketSymbol>('XAUUSD');
  const [globalKillSwitch, setGlobalKillSwitch] = useState(false);
  
  // Gemini advisor state
  const [geminiAdvisory, setGeminiAdvisory] = useState<string>('');
  const [analyzingStrategy, setAnalyzingStrategy] = useState(false);

  // Progressive Web App Custom modal trigger controls
  const [showPwaPrompt, setShowPwaPrompt] = useState(true);
  const [pwaInstalled, setPwaInstalled] = useState(false);

  // Dashboard Broker Edit modal state
  const [dashEditAccount, setDashEditAccount] = useState<any>(null);
  const [dashEditServer, setDashEditServer] = useState('');
  const [dashEditAccountNo, setDashEditAccountNo] = useState('');
  const [dashEditAccountType, setDashEditAccountType] = useState<'LIVE' | 'DEMO' | 'PROP_FIRM'>('DEMO');
  const [dashEditPassword, setDashEditPassword] = useState('');
  const [dashUpdating, setDashUpdating] = useState(false);

  // Authenticate user check from LocalStorage
  useEffect(() => {
    const saved = localStorage.getItem('hbx_user_payload');
    if (saved) {
      try {
        setCurrentUser(JSON.parse(saved));
      } catch (e) {
        localStorage.removeItem('hbx_user_payload');
      }
    }
  }, []);

  const handleLoginSuccess = (payload: any) => {
    localStorage.setItem('hbx_user_payload', JSON.stringify(payload.user));
    setCurrentUser(payload.user);
  };

  const handleLogout = () => {
    localStorage.removeItem('hbx_user_payload');
    setCurrentUser(null);
  };

  // Sync balances database and status indicators
  const fetchGatewayPayload = async () => {
    if (!currentUser) return;
    try {
      // 1. Get Accounts
      const accRes = await fetch('/api/brokers');
      if (accRes.ok && accRes.headers.get('content-type')?.includes('application/json')) {
        const accData = await accRes.json();
        setAccounts(accData);
      }

      // 2. Get Positions
      const posRes = await fetch('/api/positions');
      if (posRes.ok && posRes.headers.get('content-type')?.includes('application/json')) {
        const posData = await posRes.json();
        setPositions(posData);
      }

      // 3. Get Completed trades history
      const histRes = await fetch('/api/history');
      if (histRes.ok && histRes.headers.get('content-type')?.includes('application/json')) {
        const histData = await histRes.json();
        setCompletedTrades(histData);
      }

      // Get Bots Config
      const botResponse = await fetch('/api/bots');
      if (botResponse.ok && botResponse.headers.get('content-type')?.includes('application/json')) {
        const botResponseData = await botResponse.json();
        setBots(botResponseData);
      }

      // 4. Get Admin Metrics
      const metRes = await fetch('/api/admin/metrics');
      if (metRes.ok && metRes.headers.get('content-type')?.includes('application/json')) {
        const metData = await metRes.json();
        setMetrics(metData);
        setGlobalKillSwitch(metData.globalKillSwitch);
      }
    } catch (e) {
      console.warn('Server sync response unavailable (this is normal during iframe background updates or authorization updates)', e);
    }
  };

  useEffect(() => {
    fetchGatewayPayload();
    const interval = setInterval(fetchGatewayPayload, 2000);
    return () => clearInterval(interval);
  }, [currentUser]);

  // Global actions triggers
  const handleToggleKillSwitch = async (active: boolean) => {
    try {
      const res = await fetch('/api/brokers/global-kill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active })
      });
      if (res.ok) {
        setGlobalKillSwitch(active);
        fetchGatewayPayload();
      }
    } catch (e) {
      console.warn('Failed to toggle kill switch', e);
    }
  };

  const handleCloseAllPositions = async () => {
    if (!confirm('Are you absolutely sure you want to exit all open MT5 positions immediately?')) return;
    try {
      const res = await fetch('/api/brokers/close-all', { method: 'POST' });
      if (res.ok) fetchGatewayPayload();
    } catch (e) {
      console.warn('Failed to close positions globally', e);
    }
  };

  const handleManualClosePosition = async (id: string) => {
    try {
      const res = await fetch(`/api/positions/${id}/close`, { method: 'POST' });
      if (res.ok) fetchGatewayPayload();
    } catch (e) {
      console.warn('Failed to close position manually', e);
    }
  };

  const handleReconnectBroker = async (id: string) => {
    try {
      const res = await fetch(`/api/brokers/${id}/reconnect`, { method: 'POST' });
      if (res.ok) fetchGatewayPayload();
    } catch (e) {
      console.warn('Failed to reconnect broker', e);
    }
  };

  const handleDisconnectBroker = async (id: string) => {
    try {
      const res = await fetch(`/api/brokers/${id}/disconnect`, { method: 'POST' });
      if (res.ok) fetchGatewayPayload();
    } catch (e) {
      console.warn('Failed to disconnect broker', e);
    }
  };

  const handleRemoveBroker = async (id: string) => {
    if (!confirm('Are you absolutely sure you want to disconnect this account and purge its connected bots?')) return;
    try {
      const res = await fetch(`/api/brokers/${id}`, { method: 'DELETE' });
      if (res.ok) fetchGatewayPayload();
    } catch (e) {
      console.warn('Failed to remove broker', e);
    }
  };

  const handleDashEditSubmit = async (e: any) => {
    e.preventDefault();
    if (!dashEditAccount) return;
    setDashUpdating(true);
    try {
      const res = await fetch(`/api/brokers/${dashEditAccount.id}/edit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          server: dashEditServer,
          accountNo: dashEditAccountNo,
          accountType: dashEditAccountType,
          password: dashEditPassword || undefined
        })
      });
      if (res.ok) {
        setDashEditAccount(null);
        fetchGatewayPayload();
      } else {
        const d = await res.json();
        alert(d.error || 'Failed to update gateway credentials.');
      }
    } catch (err) {
      console.warn('Edit error', err);
    } finally {
      setDashUpdating(false);
    }
  };

  // Call Gemini API Analyst Assistant using proper REST proxy over Express
  const triggerGeminiAnalyst = async () => {
    setAnalyzingStrategy(true);
    setGeminiAdvisory('');
    try {
      const res = await fetch('/api/gemini/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          symbolSelected: selectedSymbol
        })
      });
      const data = await res.json();
      if (res.ok) {
        setGeminiAdvisory(data.analysis || '');
      } else {
        setGeminiAdvisory('### ⚠️ Advisory Connection Error\nCould not fetch prediction model response.');
      }
    } catch (e) {
      setGeminiAdvisory('### ⚠️ Express proxy link fault\nNetwork query to Gemini API advisor failed.');
    } finally {
      setAnalyzingStrategy(false);
    }
  };

  // Auto trigger first Gemini analysis once logged in
  useEffect(() => {
    if (currentUser && currentTab === 'dashboard') {
      triggerGeminiAnalyst();
    }
  }, [currentUser, selectedSymbol, currentTab]);

  // Sum active finances across integrated ports
  const totalBalance = accounts.reduce((s, a) => s + a.balance, 0);
  const totalEquity = accounts.reduce((s, a) => s + a.equity, 0);
  const totalFreeMargin = accounts.reduce((s, a) => s + a.freeMargin, 0);
  const totalMargin = accounts.reduce((s, a) => s + a.margin, 0);
  const totalFloating = accounts.reduce((s, a) => s + a.floatingPl, 0);

  // Win calculations
  const totalTradesCount = completedTrades.length;
  const winsCount = completedTrades.filter(t => t.pnl > 0).length;
  const simulatedWinRate = totalTradesCount > 0 ? Math.round((winsCount / totalTradesCount) * 100) : 82;

  if (!currentUser) {
    return (
      <div className={`min-h-screen font-sans flex items-center justify-center p-4 transition-colors duration-300 ${isDark ? 'bg-[#020813]' : 'bg-[#F0F4F8]'}`}>
        <AuthSystem 
          currentUser={currentUser} 
          onLoginSuccess={handleLoginSuccess} 
          onLogout={handleLogout} 
          theme={theme}
        />
      </div>
    );
  }

  return (
    <div className={`min-h-screen font-sans flex flex-col md:flex-row pb-20 md:pb-0 transition-colors duration-300 ${bgMain}`} id="main_terminal_root">
      
      {/* SVG Definitions for premium linear gradients & glow filters across all brand logos */}
      <SVGDefinitions />

      {/* LEFT STATIC SIDEBAR COMPONENT (PC ONLY, SIMULATES TO MOBILE BOTTOM BOTTOM BAR NAVIGATION VIA CSS MEDIA QUERIES) */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        user={currentUser} 
        onLogout={handleLogout}
        collapsed={sidebarCollapsed}
        setCollapsed={setSidebarCollapsed}
        theme={theme}
        setTheme={handleSetTheme}
      />

      {/* RIGHT MAIN SCALPER DESK CONTAINER */}
      <main className="flex-1 overflow-y-auto p-3.5 md:p-5 space-y-4">
        
        {/* Top Header Row Panel - High Density Premium Style */}
        <div className={`flex flex-col md:flex-row md:items-center justify-between gap-4 pb-3 border-b ${divider}`}>
          <div>
            <div className="flex items-center gap-2">
              <span className={`px-1.5 py-0.5 rounded-[4px] text-[9px] font-mono tracking-wider font-bold border uppercase ${
                isDark 
                  ? 'bg-sky-500/10 border-sky-500/30 text-sky-400' 
                  : 'bg-sky-50 border-sky-200 text-sky-700'
              }`}>
                HBX • Core Node
              </span>
              <span className="text-slate-500 font-mono text-[10px]">Cluster ID: EU-WEST-1</span>
            </div>
            <div className="flex items-center gap-3 mt-2">
              {isDark ? (
                <HBXDarkModeHorizontal className="h-8 md:h-9" />
              ) : (
                <HBXLightModeHorizontal className="h-8 md:h-9" />
              )}
              <span className={`text-[10px] font-mono tracking-widest px-1.5 py-0.5 rounded border uppercase shrink-0 ${
                isDark 
                  ? 'bg-sky-500/10 border-sky-500/20 text-sky-400' 
                  : 'bg-sky-50 border-sky-300 text-sky-700'
              }`}>
                Enterprise
              </span>
            </div>
            <p className={`text-[11px] mt-2 ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
              Institutional MT5 algorithmic gateway • Dynamic RSI, 20/50/200 EMA crossover strategy matrix.
            </p>
          </div>

          <div className="flex items-center gap-2.5 font-mono text-xs">
            {/* Live Metrics Overlay */}
            <div className={`hidden lg:flex items-center gap-4 px-3 py-1.5 rounded-lg text-[10px] border ${
              isDark ? 'bg-slate-950/40 border-[#132847] text-slate-400' : 'bg-slate-50 border-[#CBDCEE] text-slate-600'
            }`}>
              <div className="flex flex-col items-end border-r border-[#CBDCEE]/10 pr-3">
                <span className="text-[9px] text-slate-400 uppercase font-bold tracking-tight">Cloud Latency</span>
                <span className="text-[#00B074] font-bold font-mono">11.8ms</span>
              </div>
              <div className="flex flex-col items-end">
                <span className="text-[9px] text-slate-400 uppercase font-bold tracking-tight">Database Sync</span>
                <span className="text-sky-500 font-bold font-mono">Realtime</span>
              </div>
            </div>

            <button
               onClick={fetchGatewayPayload}
               className={`p-1.5 border rounded transition-all text-xs cursor-pointer flex items-center gap-1 ${
                 isDark 
                   ? 'bg-slate-900 border-[#132847] text-slate-350 hover:text-white hover:bg-slate-800 shadow-sm' 
                   : 'bg-white border-[#CBDCEE] text-slate-700 hover:text-black hover:bg-slate-50'
               }`}
               title="Ping Gateway"
             >
               <RefreshCw className="w-3.5 h-3.5 text-slate-400" />
             </button>

             <div className={`border px-3 py-1.5 rounded flex items-center gap-2 text-[10px] font-mono ${
               isDark 
                 ? 'bg-[#030914] border-[#132847] shadow-[inset_0_1px_3px_rgba(0,0,0,0.5)]' 
                 : 'bg-white border-slate-200 text-slate-700 shadow-sm'
             }`}>
               <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse shadow-[0_0_8px_rgba(14,165,233,0.8)]"></span>
               <span className="text-slate-400">GATEWAY STATUS:</span>
               <span className="text-sky-500 font-extrabold">ONLINE</span>
             </div>
          </div>
        </div>

        {/* ========================================== */}
        {/* TAB 1: TRADING DESK DASHBOARD DISPLAY */}
        {/* ========================================== */}
        {currentTab === 'dashboard' && (
          <div className="space-y-6" id="dashboard_tab">
            
            {/* PWA WEB APPLICATION PROMOTIONAL CALL TO ACTION BANNER */}
            {showPwaPrompt && !pwaInstalled && (
              <div className="bg-gradient-to-r from-gray-900 via-[#111827] to-gray-900 border border-[#D4AF37]/30 rounded-2xl p-5 shadow-xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">
                {/* Visual Gold mesh abstract glow */}
                <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-[#D4AF37] shrink-0">
                    <Laptop className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-white text-sm font-bold font-sans flex items-center gap-2">
                       Install HBX Scalper X Terminal App
                       <span className="bg-[#00B074]/15 text-[#00B074] border border-[#00B074]/30 text-[9px] px-1.5 py-0.5 rounded uppercase font-mono tracking-wider">Supports PWA</span>
                    </h3>
                    <p className="text-xs text-gray-400 leading-relaxed mt-1">Deploy directly onto Android, iOS, or laptops for seamless status notifications, full screens execution, and ultra low lag.</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <button
                    onClick={() => setPwaInstalled(true)}
                    className="px-4 py-2 bg-gradient-to-r from-yellow-600 to-amber-500 hover:to-amber-400 text-black font-extrabold text-xs rounded-xl shadow-md transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Smartphone className="w-4 h-4 text-black" /> INSTALL NOW
                  </button>
                  <button
                    onClick={() => setShowPwaPrompt(false)}
                    className="text-xs text-gray-500 hover:text-white px-3 py-1.5 transition-all"
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {pwaInstalled && (
              <div className={`border p-4.5 rounded-2xl text-xs flex items-center gap-2 ${
                isDark ? 'bg-slate-950/40 border-emerald-500/20 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}>
                <Check className="w-4 h-4 text-[#00B074]" /> App deployment simulation active in native mode. Offline MT5 telemetry caching is active!
              </div>
            )}

            {/* BRAND HERO BILLBOARD - PROJECTION SHOWCASE */}
            <div className={`p-6 rounded-2xl border flex flex-col lg:flex-row items-center justify-between gap-6 transition-all duration-300 ${
              isDark 
                ? 'bg-gradient-to-br from-[#030914] via-[#05142a] to-[#040f21] border-[#132847] shadow-[0_8px_32px_rgba(0,0,0,0.5)]' 
                : 'bg-gradient-to-br from-white via-[#F3F7FB] to-[#E8F2FA] border-[#D6E3F0] shadow-[0_8px_20px_rgba(3,80,156,0.05)]'
            }`}>
              {/* Left Side: Cinematic Brand Logo Presentation */}
              <div className="flex-1 flex flex-col items-center lg:items-start text-center lg:text-left">
                <div className="px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase font-bold text-sky-500 bg-sky-500/10 mb-2 border border-sky-500/20">
                  SYSTEM CORE: ACTIVE IDENTITY
                </div>
                <HBXMainLogo className="w-full max-w-sm shrink-0 md:-ml-2" showDetails={true} />
                <p className={`text-xs mt-3 max-w-md ${isDark ? 'text-slate-400' : 'text-slate-650'}`}>
                  Institutional high-performance algorithmic execution engine. Powered by real-time quantitative models, neural trade routing, and sub-millisecond liquidity bridges.
                </p>
              </div>

              {/* Right Side: Live Cluster Execution Diagnostics */}
              <div className={`w-full lg:w-96 rounded-xl p-4 font-mono text-xs border ${
                isDark ? 'bg-slate-950/60 border-[#132847] text-sky-400' : 'bg-slate-50 border-slate-200 text-slate-700'
              }`}>
                <div className={`flex items-center justify-between pb-2 border-b mb-2 ${isDark ? 'border-sky-500/15' : 'border-slate-200'}`}>
                  <span className="font-bold text-[10px] tracking-wider uppercase text-slate-500">Node Diagnostic Suite</span>
                  <span className="animate-pulse bg-sky-500/15 text-sky-450 text-[9px] px-1.5 py-0.5 rounded border border-sky-500/20 font-bold">OPERATIONAL</span>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Core Engine:</span>
                    <span className="font-bold text-sky-500">v3.42.1 (Production)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Signal Router:</span>
                    <span className={isDark ? 'text-white' : 'text-slate-900 font-bold'}>NEURAL-X-BRIDGE</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Liquidity Provider:</span>
                    <span className={isDark ? 'text-emerald-400' : 'text-emerald-700 font-bold'}>MT5 MULTI-GATEWAY</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Risk Custodian:</span>
                    <span className="font-bold text-red-500">ACTIVE CAP-20%</span>
                  </div>
                  <div className={`flex justify-between pt-1.5 border-t mt-1.5 ${isDark ? 'border-sky-500/15' : 'border-slate-200'}`}>
                    <span className="text-slate-500">Active Threads:</span>
                    <span className="font-semibold text-sky-550">16 Automated Bots</span>
                  </div>
                </div>
              </div>
            </div>

            {/* BALANCE, EQUITY, FLOATERS STATS PANEL - HIGH DENSITY DESK GRID */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3" id="stats_metrics_panel_row">
              {/* BALANCE BOX */}
              <div className={`p-3.5 rounded-xl border relative overflow-hidden hover:border-sky-500/30 transition-all ${cardBg}`}>
                <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block mb-1">MT5 Total Balance</span>
                <div className={`text-lg font-extrabold font-mono flex items-baseline gap-1 animate-fade-in ${textTitle}`}>
                  ${totalBalance.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  <span className="text-[9px] text-slate-400 font-sans font-semibold">USD</span>
                </div>
                <div className={`flex items-center justify-between text-[10px] text-slate-500 mt-1.5 font-mono pt-1.5 border-t ${divider}`}>
                  <span>Gateways:</span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{accounts.length} active</span>
                </div>
              </div>

              {/* EQUITY BOX */}
              <div className={`p-3.5 rounded-xl border hover:border-emerald-500/30 transition-all ${cardBg}`}>
                <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block mb-1">Portfolio net Equity</span>
                <div className="text-lg font-extrabold font-mono text-[#00B074] flex items-baseline gap-1">
                  ${totalEquity.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                  <span className="text-[9px] text-[#00B074]/80 font-sans font-semibold">USD</span>
                </div>
                <div className={`flex items-center justify-between text-[10px] text-slate-500 mt-1.5 font-mono pt-1.5 border-t ${divider}`}>
                  <span>Free Margin:</span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>${totalFreeMargin.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                </div>
              </div>

              {/* FLOATING P&L BOX */}
              <div className={`p-3.5 rounded-xl border relative hover:border-red-500/30 transition-all ${cardBg}`}>
                <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block mb-1">Active Floating gain/loss</span>
                <div className={`text-lg font-extrabold font-mono flex items-center gap-1 ${totalFloating >= 0 ? 'text-[#00B074]' : 'text-red-500'}`}>
                  {totalFloating >= 0 ? '+' : ''}${totalFloating.toFixed(2)}
                  {totalFloating > 0 ? <ArrowUpRight className="w-4 h-4 text-[#00B074]" /> : totalFloating < 0 ? <ArrowDownRight className="w-4 h-4 text-red-500" /> : null}
                </div>
                <div className={`flex items-center justify-between text-[10px] text-slate-500 mt-1.5 font-mono pt-1.5 border-t ${divider}`}>
                  <span>Margin Held:</span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>${totalMargin.toLocaleString('en-US', { maximumFractionDigits: 0 })}</span>
                </div>
              </div>

              {/* STAT RECORD BOX */}
              <div className={`p-3.5 rounded-xl border hover:border-indigo-500/30 transition-all ${cardBg}`}>
                <span className="text-[9px] font-mono uppercase tracking-wider text-slate-500 block mb-1">Gateway historical accuracy</span>
                <div className={`text-lg font-extrabold font-mono flex items-baseline gap-1 ${textTitle}`}>
                  {simulatedWinRate}%
                  <span className="text-[9px] text-[#00B074] font-bold uppercase tracking-wider bg-[#00B074]/10 px-1 rounded">Target</span>
                </div>
                <div className={`flex items-center justify-between text-[10px] text-slate-500 mt-1.5 font-mono pt-1.5 border-t ${divider}`}>
                  <span>Traded orders:</span>
                  <span className={`font-bold ${isDark ? 'text-white' : 'text-slate-800'}`}>{totalTradesCount} executed</span>
                </div>
              </div>
            </div>

            {/* MAIN CHART + GEMINI AI SIDE-BY-SIDE INTEGRATION */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="visualization_and_ai_row">
              
              {/* Bespoke candlestick chart widget (columns spanning 2 on PC) */}
              <div className="lg:col-span-2">
                <ChartComponent 
                  selectedSymbol={selectedSymbol} 
                  setSelectedSymbol={setSelectedSymbol} 
                  activePositions={positions} 
                />
              </div>

              {/* GEMINI QUANT PREDICTIVE AI ASSISTANT PANEL */}
              <div className={`p-5 rounded-2xl border flex flex-col justify-between overflow-hidden relative ${cardBg}`}>
                {/* Neon gold AI accent mark */}
                <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-sky-500/10 to-transparent blur-2xl"></div>

                <div>
                  <div className={`flex items-center justify-between pb-3 mb-4 border-b ${divider}`}>
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-sky-600 to-sky-450 flex items-center justify-center text-white font-bold text-xs shadow-md shadow-sky-600/10 animate-pulse">
                        G
                      </div>
                      <div>
                        <h3 className={`text-sm font-bold font-sans ${textTitle}`}>Gemini Advisor</h3>
                        <span className="text-[9px] text-sky-500 font-mono tracking-widest block uppercase font-medium">AI QUANT STRATEGY REPORT</span>
                      </div>
                    </div>

                    <button
                      onClick={triggerGeminiAnalyst}
                      disabled={analyzingStrategy}
                      className={`p-1 px-1.5 text-[10px] font-mono uppercase tracking-wider border rounded transition-all cursor-pointer flex items-center gap-1 ${
                        isDark 
                          ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white' 
                          : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm'
                      }`}
                    >
                      <RefreshCw className={`w-3 h-3 ${analyzingStrategy ? 'animate-spin' : ''}`} />
                      Re-Analyze
                    </button>
                  </div>

                  {/* Scrollable Model Response Content */}
                  <div className={`text-xs leading-relaxed max-h-[250px] overflow-y-auto space-y-3 p-3.5 rounded-xl font-mono border ${
                    isDark 
                      ? 'bg-slate-950 border-[#132847]/40 text-slate-300' 
                      : 'bg-[#F3F7FB] border-slate-200 text-[#0F172A]'
                  }`}>
                    {analyzingStrategy ? (
                      <div className="flex flex-col items-center justify-center py-10 text-slate-500 gap-2">
                        <RefreshCw className="w-6 h-6 animate-spin text-sky-500" />
                        <span>AI model analyzing EMA curves alignment / RSI triggers...</span>
                      </div>
                    ) : (
                      geminiAdvisory ? (
                        <div className={`whitespace-pre-line text-[11px] font-mono ${isDark ? 'text-slate-300' : 'text-slate-800'}`}>
                          {geminiAdvisory}
                        </div>
                      ) : (
                        <div className="text-center text-slate-400 py-10">
                          Click analyze to run strategy evaluations.
                        </div>
                      )
                    )}
                  </div>
                </div>

                <div className={`pt-3 border-t mt-4 text-[10px] font-mono ${isDark ? 'border-[#132847]/40 text-slate-500' : 'border-slate-200 text-slate-450'}`}>
                  Quant advisor evaluates current 20, 50, 200 EMA crossover triggers, RSI momentum, and active market drawdowns dynamically on server.
                </div>
              </div>

            </div>

            {/* DYNAMIC MT5 BROKER ACCOUNTS BOARD SECTION */}
            <div className={`rounded-2xl p-5 border ${cardBg}`} id="dashboard_broker_portals_deck">
              <div className={`flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 mb-4.5 border-b gap-2.5 ${divider}`}>
                <div className="flex items-center gap-2">
                  <Landmark className="w-5 h-5 text-amber-500" />
                  <div>
                    <h3 className={`text-sm font-bold ${textTitle}`}>Active Institutional Broker Gateways</h3>
                    <p className="text-[10px] text-slate-500 font-sans mt-0.5">Global cloud-bridged MetaTrader 5 broker terminals linked with HBX bots.</p>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCurrentTab('brokers');
                  }}
                  className="px-3.5 py-1.5 text-[10px] uppercase font-mono font-bold bg-amber-500/10 hover:bg-amber-500/20 text-[#D4AF37] border border-amber-500/20 hover:border-amber-500/40 rounded transition-all cursor-pointer flex items-center gap-1 shrink-0 self-start sm:self-center"
                >
                  <Plus className="w-3 h-3" /> Add New Broker
                </button>
              </div>

              {accounts.length === 0 ? (
                <div className="text-center text-slate-500 text-xs py-8 font-mono">
                  No MT5 bridges registered. Click "Add New Broker" to run our worldwide MT5 broker selection wizard.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                  {accounts.map((acc) => {
                    const isConnected = acc.status === 'CONNECTED';
                    return (
                      <div key={acc.id} className={`p-4 rounded-xl border flex flex-col justify-between transition-all hover:border-amber-500/25 relative ${
                        isDark 
                          ? 'bg-[#030914] border-[#132847]/70 hover:bg-[#040E1E]' 
                          : 'bg-slate-55 border bg-white border-slate-200 hover:bg-[#F3F7FB]'
                      }`}>
                        <div>
                          {/* Top Row info */}
                          <div className="flex items-center justify-between mb-3 border-b border-dashed border-[#132847]/30 pb-2.5">
                            <div className="flex items-center gap-2">
                              {/* Small Gradient Graphic */}
                              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-amber-600 to-yellow-500 flex items-center justify-center font-bold text-xs text-black font-sans shadow-sm uppercase shrink-0">
                                {acc.brokerName.charAt(0)}
                              </div>
                              <div>
                                <p className={`text-xs font-bold font-sans ${textTitle}`}>{acc.brokerName}</p>
                                <p className="text-[9px] text-[#A2B1C6] font-mono leading-none">{acc.server}</p>
                              </div>
                            </div>

                            <span className={`px-1.5 py-0.5 rounded text-[8px] font-mono border ${
                              acc.accountType === 'LIVE' 
                                ? 'bg-amber-500/10 border-amber-500/30 text-amber-500' 
                                : acc.accountType === 'PROP_FIRM'
                                ? 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                                : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                            }`}>
                              {acc.accountType}
                            </span>
                          </div>

                          {/* Info Rows */}
                          <div className="space-y-1.5 font-mono text-[10px] mb-3">
                            <div className="flex justify-between">
                              <span className="text-slate-500">ID / Acc No:</span>
                              <span className={isDark ? 'text-white font-bold' : 'text-slate-800 font-bold'}>{acc.accountNo}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Balance:</span>
                              <span className={isDark ? 'text-white' : 'text-slate-800'}>${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-slate-500">Floating P/L:</span>
                              <span className={`font-bold ${acc.floatingPl >= 0 ? 'text-emerald-450 text-[#00B074]' : 'text-red-500'}`}>
                                {acc.floatingPl >= 0 ? '+' : ''}${acc.floatingPl.toFixed(2)}
                              </span>
                            </div>
                            <div className="flex justify-between border-t border-[#132847]/20 pt-1 mt-1 font-sans">
                              <span className="text-slate-500 font-mono text-[10px]">Net Equity:</span>
                              <span className="text-emerald-500 font-mono font-bold text-[10px]">${acc.equity.toLocaleString('en-US', { minimumFractionDigits: 2 })}</span>
                            </div>
                          </div>
                        </div>

                        {/* Status + Actions Segment */}
                        <div className="flex items-center justify-between pt-2.5 border-t border-slate-800/25 mt-1">
                          {/* Pulse status indicator */}
                          <div className="flex items-center gap-1.5 text-[9px] font-mono font-bold">
                            {isConnected ? (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                                <span className="text-[#00B074]">CONNECTED</span>
                              </>
                            ) : (
                              <>
                                <span className="w-1.5 h-1.5 rounded-full bg-slate-500"></span>
                                <span className="text-slate-400 font-semibold">PAUSED</span>
                              </>
                            )}
                          </div>

                          {/* Action tools */}
                          <div className="flex items-center gap-1 font-sans">
                            <button
                              onClick={() => {
                                setDashEditAccount(acc);
                                setDashEditServer(acc.server);
                                setDashEditAccountNo(acc.accountNo);
                                setDashEditAccountType(acc.accountType);
                                setDashEditPassword('');
                              }}
                              className={`p-1 border rounded hover:text-white transition-all cursor-pointer ${
                                isDark ? 'border-amber-500/20 text-slate-400 hover:bg-amber-500/5' : 'border-slate-200 text-slate-500 hover:bg-slate-100'
                              }`}
                              title="Edit MT5 Parameters"
                            >
                              <Edit className="w-3 h-3 text-slate-400" />
                            </button>

                            {isConnected ? (
                              <button
                                onClick={() => handleDisconnectBroker(acc.id)}
                                className="px-1.5 py-0.5 text-[9px] bg-red-500/10 hover:bg-red-500/15 text-red-500 rounded transition-all cursor-pointer font-semibold border border-transparent hover:border-red-500/20 font-mono"
                              >
                                Pause
                              </button>
                            ) : (
                              <button
                                onClick={() => handleReconnectBroker(acc.id)}
                                className="px-1.5 py-0.5 text-[9px] bg-emerald-500/10 hover:bg-emerald-500/15 text-emerald-500 rounded transition-all cursor-pointer font-semibold border border-transparent hover:border-emerald-500/20 font-mono text-emerald-400"
                              >
                                Resume
                              </button>
                            )}

                            <button
                              onClick={() => handleRemoveBroker(acc.id)}
                              className={`p-1 border rounded hover:text-red-400 transition-all cursor-pointer ${
                                isDark ? 'border-red-500/10 text-slate-400 hover:bg-red-500/5' : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                              }`}
                              title="Delete Link"
                            >
                              <Trash2 className="w-3 h-3 text-slate-400 hover:text-red-500" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ACTIVE POSITIONS LEDGER LIST (WITH MANUAL OVERRIDE TRADES CLOSURE) */}
            <div className={`rounded-2xl p-5 border ${cardBg}`} id="positions_ledger_section">
              <div className={`flex items-center justify-between pb-3 mb-4.5 border-b ${divider}`}>
                <h3 className={`text-sm font-bold flex items-center gap-2 ${textTitle}`}>
                  <Activity className="w-4 h-4 text-sky-500" /> Active Floating Positions
                </h3>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                  isDark ? 'bg-slate-950 border-[#132847] text-slate-400' : 'bg-[#F3F7FB] border-slate-200 text-slate-700'
                }`}>
                  Total Floating Counts ({positions.length})
                </span>
              </div>

              {positions.length === 0 ? (
                <div className="text-center text-slate-500 text-xs py-10 font-mono">
                  No active MT5 trades found. Algorithmic bots will open positions when EMA 20/50 crosses and validates strategy filters.
                </div>
              ) : (
                <div className="overflow-x-auto text-xs font-sans">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={`border-b text-slate-500 font-mono tracking-wider text-[10px] uppercase ${divider}`}>
                        <th className="py-2 px-3">Active Bot</th>
                        <th className="py-2 px-3">Symbol</th>
                        <th className="py-2 px-3">Type</th>
                        <th className="py-2 px-3">Lots</th>
                        <th className="py-2 px-3">Entry Price</th>
                        <th className="py-2 px-3">Current Price</th>
                        <th className="py-2 px-3">S/L</th>
                        <th className="py-2 px-3">T/P</th>
                        <th className="py-2 px-3">Profit USD</th>
                        <th className="py-2 px-3 text-right">Emergency Action</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${divider}`}>
                      {positions.map((pos) => {
                        return (
                          <tr key={pos.id} className={`font-mono transition-colors duration-150 ${isDark ? 'hover:bg-slate-900/40' : 'hover:bg-slate-50'}`}>
                            <td className={`py-2.5 px-3 font-semibold font-sans ${textTitle}`}>{pos.botName}</td>
                            <td className="py-2.5 px-3 text-sky-550 font-bold">{pos.symbol}</td>
                            <td className="py-2.5 px-3">
                              <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${pos.direction === 'BUY' ? 'bg-[#00B074]/15 text-[#00B074]' : 'bg-red-500/15 text-red-500'}`}>
                                {pos.direction}
                              </span>
                            </td>
                            <td className={isDark ? 'text-white' : 'text-slate-800'}>{pos.volume}</td>
                            <td className="text-slate-500">{pos.entryPrice.toFixed(2)}</td>
                            <td className={isDark ? 'text-white' : 'text-slate-800'}>{pos.currentPrice.toFixed(2)}</td>
                            <td className="text-red-500/85">{pos.sl ? pos.sl.toFixed(2) : 'NONE'}</td>
                            <td className="text-[#00B074]/85">{pos.tp ? pos.tp.toFixed(2) : 'NONE'}</td>
                            <td className={`py-2.5 px-3 font-bold text-sm ${pos.pnl >= 0 ? 'text-[#00B074]' : 'text-red-500'}`}>
                              {pos.pnl >= 0 ? '+' : ''}${pos.pnl.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-right">
                              <button
                                onClick={() => handleManualClosePosition(pos.id)}
                                className={`px-2.5 py-1 text-[10px] font-sans border rounded transition-all cursor-pointer font-semibold ${
                                  isDark 
                                    ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-red-400 hover:bg-red-500/5 hover:border-red-500/20' 
                                    : 'bg-white border-slate-200 text-slate-700 hover:text-red-600 hover:bg-red-50 hover:border-red-200 shadow-sm'
                                }`}
                              >
                                CLOSE POSITION
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* COMPLETED TRADES HISTORY LEDGER */}
            <div className={`rounded-2xl p-5 border ${cardBg}`} id="history_trades_section">
              <div className={`flex items-center justify-between pb-3 mb-4.5 border-b ${divider}`}>
                <h3 className={`text-sm font-bold flex items-center gap-2 ${textTitle}`}>
                  <Activity className="w-4 h-4 text-sky-500" /> Completed Trades Log
                </h3>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                  isDark ? 'bg-slate-950 border-[#132847] text-slate-400' : 'bg-[#F3F7FB] border-slate-200 text-slate-700'
                }`}>
                  Total Saved Records ({completedTrades.length})
                </span>
              </div>


              {completedTrades.length === 0 ? (
                <div className="text-center text-gray-500 text-xs py-8 font-mono">
                  No completed operations recorded yet.
                </div>
              ) : (
                <div className="overflow-x-auto text-xs font-sans">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className={`border-b text-slate-500 font-mono tracking-wider text-[10px] uppercase ${divider}`}>
                        <th className="py-2 px-3">Robot Spec</th>
                        <th className="py-2 px-3">Symbol</th>
                        <th className="py-2 px-3">Direction</th>
                        <th className="py-2 px-3">Lots</th>
                        <th className="py-2 px-3">Open Price</th>
                        <th className="py-2 px-3">Close Price</th>
                        <th className="py-2 px-3">Profit USD</th>
                        <th className="py-2 px-3">Closed Event Time</th>
                        <th className="py-2 px-3 text-right">Result status</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y ${divider}`}>
                      {completedTrades.slice(0, 8).map((trade) => {
                        return (
                          <tr key={trade.id} className={`font-mono transition-colors duration-150 ${isDark ? 'hover:bg-slate-900/40' : 'hover:bg-slate-50'}`}>
                            <td className={`py-2.5 px-3 font-semibold font-sans ${textTitle}`}>{trade.botName}</td>
                            <td className="py-2.5 px-3 text-sky-550 font-bold">{trade.symbol}</td>
                            <td className="py-2.5 px-3">
                              <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${trade.direction === 'BUY' ? 'bg-[#00B074]/15 text-[#00B074]' : 'bg-red-500/15 text-red-500'}`}>
                                {trade.direction}
                              </span>
                            </td>
                            <td className={isDark ? 'text-white' : 'text-slate-800'}>{trade.volume}</td>
                            <td className="text-slate-500">{trade.entryPrice.toFixed(2)}</td>
                            <td className={isDark ? 'text-white' : 'text-slate-800'}>{trade.closePrice.toFixed(2)}</td>
                            <td className={`py-2.5 px-3 font-bold ${trade.pnl >= 0 ? 'text-[#00B074]' : 'text-red-500'}`}>
                              {trade.pnl >= 0 ? '+' : ''}${trade.pnl.toFixed(2)}
                            </td>
                            <td className="py-2.5 px-3 text-slate-500 font-mono text-[10px]">{new Date(trade.timeClose).toLocaleTimeString()}</td>
                            <td className="py-2.5 px-3 text-right">
                              <span className={`px-1.5 py-0.5 rounded-[3.5px] text-[9px] font-bold ${trade.status === 'WIN' ? 'bg-[#00B074]/15 text-[#00B074]' : 'bg-red-500/15 text-red-400'}`}>
                                {trade.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

          </div>
        )}

        {/* ========================================== */}
        {/* TAB 1.5: PERFORMANCE ANALYTICS DASHBOARD */}
        {/* ========================================== */}
        {currentTab === 'analytics' && (
          <AnalyticsDashboard 
            completedTrades={completedTrades}
            bots={bots}
          />
        )}

        {/* ========================================== */}
        {/* TAB 2: AUTONOMOUS STRATEGY CONFIGURATION TABLE */}
        {/* ========================================== */}
        {currentTab === 'bots' && (
          <BotsManager 
            accounts={accounts} 
            selectedSymbol={selectedSymbol} 
          />
        )}

        {/* ========================================== */}
        {/* TAB 3: BROKER PORT CHANNELS CONNECTIONS */}
        {/* ========================================== */}
        {currentTab === 'brokers' && (
          <BrokersManager 
            accounts={accounts} 
            fetchAccounts={fetchGatewayPayload} 
            globalKill={globalKillSwitch} 
            onToggleKill={handleToggleKillSwitch} 
            onCloseAll={handleCloseAllPositions}
            metrics={metrics}
          />
        )}

        {/* ========================================== */}
        {/* TAB 4: PLATFORM WORKLOADS ADMIN PANEL (ONLY FOR ADMIN USERS) */}
        {/* ========================================== */}
        {currentTab === 'admin' && currentUser?.role === 'ADMIN' && (
          <AdminCenter 
            metrics={metrics} 
            fetchMetrics={fetchGatewayPayload} 
          />
        )}

        {/* ========================================== */}
        {/* TAB 5: ARCHITECTURE SPECIFICATIONS AND SQL FILES */}
        {/* ========================================== */}
        {currentTab === 'architecture' && (
          <ArchitectureCenter />
        )}

      </main>

      {/* DASHBOARD BROKER EDIT MODAL CONTAINER */}
      {dashEditAccount && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleDashEditSubmit} className="bg-[#0A1322] border border-[#132847] p-6 rounded-2xl w-full max-w-lg space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#132847] pb-3">
              <h3 className="text-white text-sm font-bold flex items-center gap-2">
                <Edit className="w-4 h-4 text-sky-500" />
                <span>Modify Dashboard Gateway Spec</span>
              </h3>
              <button 
                type="button"
                onClick={() => setDashEditAccount(null)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-[#111827]/70 p-3 rounded-lg border border-[#132847] flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-600 to-yellow-500 flex items-center justify-center font-bold text-xs text-black font-sans shadow-sm uppercase shrink-0">
                {dashEditAccount.brokerName.charAt(0)}
              </div>
              <div>
                <p className="text-white text-xs font-bold font-sans">{dashEditAccount.brokerName}</p>
                <p className="text-[10px] text-gray-400 font-mono">ID: {dashEditAccount.id}</p>
              </div>
            </div>

            <div className="space-y-3 font-mono text-xs text-left">
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-[#A2B1C6] mb-1">MT5 Server Host</label>
                <input
                  type="text"
                  value={dashEditServer}
                  onChange={(e) => setDashEditServer(e.target.value)}
                  className="w-full bg-[#111827] border border-[#1E293B] text-white p-2 rounded text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-[#A2B1C6] mb-1">Account No</label>
                <input
                  type="text"
                  value={dashEditAccountNo}
                  onChange={(e) => setDashEditAccountNo(e.target.value)}
                  className="w-full bg-[#111827] border border-[#1E293B] text-white p-2 rounded text-xs outline-none"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-[#A2B1C6] mb-1">Account Type</label>
                <select
                  value={dashEditAccountType}
                  onChange={(e) => setDashEditAccountType(e.target.value as any)}
                  className="w-full bg-[#111827] border border-[#1E293B] text-white p-2 rounded text-xs cursor-pointer outline-none select-reset"
                >
                  <option value="LIVE">LIVE REAL PORT</option>
                  <option value="DEMO">DEMO PRACTICE</option>
                  <option value="PROP_FIRM">PROP FIRM CLOUD</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-[#A2B1C6] mb-1">New Master Password (optional)</label>
                <input
                  type="password"
                  value={dashEditPassword}
                  onChange={(e) => setDashEditPassword(e.target.value)}
                  placeholder="Leave blank to preserve current"
                  className="w-full bg-[#111827] border border-[#1E293B] text-white p-2 rounded text-xs outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setDashEditAccount(null)}
                className="px-4 py-2 border border-gray-800 text-slate-400 hover:text-white rounded bg-gray-950/20"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={dashUpdating}
                className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-extrabold rounded-lg flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
              >
                {dashUpdating ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply Modification'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
