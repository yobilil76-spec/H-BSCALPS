import { useState, useEffect, FormEvent } from 'react';
import { BrokerAccount } from '../types';
import { 
  Landmark, UserCheck, ShieldAlert, Key, RefreshCw, 
  AlertOctagon, Check, Plus, Loader2, Search, ArrowLeft, Network, 
  Lock, Edit, Trash2, Server, Wifi, WifiOff, Globe, Sparkles, AlertCircle
} from 'lucide-react';

interface BrokersManagerProps {
  accounts: BrokerAccount[];
  fetchAccounts: () => void;
  globalKill: boolean;
  onToggleKill: (active: boolean) => void;
  onCloseAll: () => void;
  metrics: any;
}

interface BrokerSearchResult {
  name: string;
  servers: string[];
}

export default function BrokersManager({ accounts, fetchAccounts, globalKill, onToggleKill, onCloseAll, metrics }: BrokersManagerProps) {
  const [showIntegrate, setShowIntegrate] = useState(false);
  
  // MT5 Interactive Wizard Flow States
  // step 1: Search Broker | step 2: Select Server | step 3: Enter Login Credentials
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<BrokerSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  
  const [selectedBroker, setSelectedBroker] = useState<BrokerSearchResult | null>(null);
  const [selectedServer, setSelectedServer] = useState('');
  
  // Credentials section
  const [accountNo, setAccountNo] = useState('');
  const [password, setPassword] = useState('');
  const [accountType, setAccountType] = useState<'LIVE' | 'DEMO' | 'PROP_FIRM'>('DEMO');
  
  // Telemetry Connection Process Loop Simulator
  const [connecting, setConnecting] = useState(false);
  const [connectionStage, setConnectionStage] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  
  // Edit overlay states
  const [editingAccount, setEditingAccount] = useState<BrokerAccount | null>(null);
  const [editServer, setEditServer] = useState('');
  const [editAccountNo, setEditAccountNo] = useState('');
  const [editAccountType, setEditAccountType] = useState<'LIVE' | 'DEMO' | 'PROP_FIRM'>('DEMO');
  const [editPassword, setEditPassword] = useState('');
  const [updatingAccount, setUpdatingAccount] = useState(false);

  // Trigger search on typing in step 1
  useEffect(() => {
    if (wizardStep !== 1) return;
    
    const delayDebounceFn = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(`/api/brokers/search?q=${encodeURIComponent(searchQuery)}`);
        if (res.ok) {
          const data = await res.json();
          setSearchResults(data);
        }
      } catch (err) {
        console.warn('Fuzzy query error:', err);
      } finally {
        setSearching(false);
      }
    }, 250);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery, wizardStep]);

  // Handle choosing a broker from results
  const handleSelectBroker = (broker: BrokerSearchResult) => {
    setSelectedBroker(broker);
    setSelectedServer(broker.servers[0] || `${broker.name}-MT5Server`);
    setWizardStep(2);
  };

  // Re-run setup states
  const resetWizard = () => {
    setWizardStep(1);
    setSearchQuery('');
    setSelectedBroker(null);
    setSelectedServer('');
    setAccountNo('');
    setPassword('');
    setAccountType('DEMO');
    setErrorMsg('');
  };

  // MT5 Interactive login protocol submit
  const handleConnectBroker = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedBroker || !selectedServer || !accountNo || !password) {
      setErrorMsg('All security authorization fields are required.');
      return;
    }
    
    setErrorMsg('');
    setConnecting(true);

    const stages = [
      'Establishing secure TLS tunnel node...',
      'Locating broker gateway latency nodes...',
      'MetaTrader 5 gateway handshaking initialized...',
      'Encrypting and validating login tokens...',
      'Checking balance database matching indices...'
    ];

    try {
      // Step through connection visuals to mimic true system authentication
      for (let i = 0; i < stages.length; i++) {
        setConnectionStage(stages[i]);
        await new Promise((resolve) => setTimeout(resolve, 800));
      }

      const res = await fetch('/api/brokers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          brokerName: selectedBroker.name,
          accountNo,
          password,
          server: selectedServer,
          accountType
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Server error occurred.');

      resetWizard();
      setShowIntegrate(false);
      fetchAccounts();
    } catch (err: any) {
      setErrorMsg(err.message || 'Connection handshake timed out. Please check credentials or try again.');
    } finally {
      setConnecting(false);
    }
  };

  // Trigger account status: Reconnect
  const handleReconnect = async (id: string) => {
    try {
      const res = await fetch(`/api/brokers/${id}/reconnect`, { method: 'POST' });
      if (res.ok) fetchAccounts();
    } catch (err) {
      console.warn('Failed to reconnect account:', err);
    }
  };

  // Trigger account status: Disconnect/Pause
  const handleDisconnect = async (id: string) => {
    try {
      const res = await fetch(`/api/brokers/${id}/disconnect`, { method: 'POST' });
      if (res.ok) fetchAccounts();
    } catch (err) {
      console.warn('Failed to disconnect/pause account:', err);
    }
  };

  // Trigger account deletion
  const handleRemoveAccount = async (id: string) => {
    if (!confirm('Are you sure you want to disconnect this account and purge its connected quant bots?')) return;
    try {
      const res = await fetch(`/api/brokers/${id}`, { method: 'DELETE' });
      if (res.ok) fetchAccounts();
    } catch (err) {
      console.warn('Failed to remove account:', err);
    }
  };

  // Handle Edit Account Form Submission
  const handleEditSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!editingAccount) return;
    setUpdatingAccount(true);

    try {
      const res = await fetch(`/api/brokers/${editingAccount.id}/edit`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          server: editServer,
          accountNo: editAccountNo,
          accountType: editAccountType,
          password: editPassword || undefined
        })
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to update credentials.');

      setEditingAccount(null);
      fetchAccounts();
    } catch (err: any) {
      alert(err.message || 'Failed to update account credentials');
    } finally {
      setUpdatingAccount(false);
    }
  };

  const startEditing = (acc: BrokerAccount) => {
    setEditingAccount(acc);
    setEditServer(acc.server);
    setEditAccountNo(acc.accountNo);
    setEditAccountType(acc.accountType);
    setEditPassword('');
  };

  // Color generator based on first initials of broker name for extremely premium logos
  const getGradientForBroker = (name: string) => {
    const low = name.toLowerCase();
    if (low.includes('exness')) return 'from-amber-600 to-yellow-400 text-black';
    if (low.includes('deriv')) return 'from-rose-600 to-red-400 text-white';
    if (low.includes('pepperstone')) return 'from-blue-700 to-sky-400 text-white';
    if (low.includes('xm')) return 'from-emerald-700 to-green-400 text-white';
    if (low.includes('ic markets')) return 'from-teal-700 to-cyan-400 text-white';
    if (low.includes('ftmo')) return 'from-slate-700 to-indigo-400 text-white';
    if (low.includes('oanda')) return 'from-indigo-700 to-violet-400 text-white';
    if (low.includes('justmarkets')) return 'from-blue-600 to-indigo-400 text-white';
    
    // Default dynamic gradient calculation based on string length & letters
    const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    const degree = hash % 4;
    if (degree === 0) return 'from-violet-600 to-fuchsia-400 text-white';
    if (degree === 1) return 'from-teal-600 to-emerald-400 text-white';
    if (degree === 2) return 'from-orange-600 to-amber-400 text-white';
    return 'from-sky-700 to-cyan-400 text-white';
  };

  return (
    <div className="space-y-6" id="brokers_manager_desk">
      
      {/* 1. Header Row */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Landmark className="w-5 text-[#D4AF37]" /> Connected MT5 Gateways
          </h2>
          <p className="text-xs text-gray-400">Institutional cloud bridge configurations and broker synchronization panels.</p>
        </div>

        <button
          onClick={() => {
            resetWizard();
            setShowIntegrate(!showIntegrate);
          }}
          className="px-4 py-2.5 text-xs font-semibold bg-gray-900 hover:bg-gray-850 text-amber-450 border border-gray-800 rounded-lg flex items-center gap-1.5 transition-all cursor-pointer self-start shadow-md hover:border-[#D4AF37]/30"
        >
          <Plus className="w-4 h-4 text-amber-500" /> Integrate Broker Account
        </button>
      </div>

      {/* 2. EMERGENCY KILL SWITCH BAR */}
      <div className="bg-[#0A1322] border border-red-500/30 rounded-xl p-3.5 shadow-lg flex flex-col md:flex-row items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded bg-red-500/15 flex items-center justify-center text-red-500 shrink-0 border border-red-500/30 shadow-[0_0_8px_rgba(239,68,68,0.15)] animate-pulse">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-white text-xs font-bold font-sans uppercase tracking-tight flex items-center gap-2">
              Corporate Master Switch
              <span className="bg-red-500/10 text-red-400 border border-red-500/20 text-[8px] font-mono px-1.5 py-0.2 rounded font-extrabold uppercase">Emergency</span>
            </h3>
            <p className="text-[11px] text-gray-400">Emergency trigger overrides to halt bot execution blocks and liquidate open positions across ports instantly.</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto shrink-0 font-sans">
          <button
            onClick={onCloseAll}
            className="flex-1 md:flex-none px-3.5 py-2 text-[11px] font-extrabold bg-amber-500/10 hover:bg-amber-500/25 border border-amber-500/20 hover:border-amber-500/40 text-[#D4AF37] rounded transition-all cursor-pointer uppercase font-mono tracking-tight"
          >
            Liquidate Positions
          </button>
          
          <button
            onClick={() => onToggleKill(!globalKill)}
            className={`flex-1 md:flex-none px-4 py-2 text-[11px] font-extrabold rounded transition-all cursor-pointer flex items-center justify-center gap-1.5 font-mono tracking-tight ${
              globalKill
                ? 'bg-red-500 text-white hover:bg-red-600 shadow-[0_0_12px_rgba(239,68,68,0.5)]'
                : 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {globalKill ? 'KILL ACTIVE' : 'ENGAGE KILL'}
          </button>
        </div>
      </div>

      {/* 3. INTERACTIVE BROKER WIZARD FORM */}
      {showIntegrate && (
        <div className="bg-[#0A1322] border border-[#132847] p-6 rounded-2xl space-y-4 shadow-xl">
          {/* Form Header */}
          <div className="flex items-center justify-between border-b border-[#132847] pb-3">
            <h3 className="text-white text-sm font-bold flex items-center gap-2">
              <Key className="w-4 h-4 text-amber-500" />
              <span>MT5 Security Integration Tunnel</span>
              <span className="text-[10px] font-mono bg-[#111827] px-2 py-0.5 rounded text-gray-500">Step {wizardStep} of 3</span>
            </h3>
            
            <button 
              onClick={() => { setShowIntegrate(false); resetWizard(); }}
              className="text-xs text-slate-500 hover:text-white transition-all font-mono"
            >
              Cancel Setup ✕
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span className="font-mono">{errorMsg}</span>
            </div>
          )}

          {/* TELEMETRY CONNECTION LOADER PANEL */}
          {connecting ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-4 text-center">
              <RefreshCw className="w-10 h-10 text-amber-500 animate-spin" />
              <div className="space-y-1">
                <p className="text-white font-bold text-sm tracking-wide">Syncing MT5 Port Bridge</p>
                <p className="text-amber-450 font-mono text-[11px] tracking-widest uppercase animate-pulse">{connectionStage}</p>
              </div>
              <p className="text-[10px] text-gray-500 max-w-sm">Please do not close this window. Authenticating and mapping credential channels with institutional MT5 proxy routing...</p>
            </div>
          ) : (
            <div>
              {/* STEP 1: KEYWORD SEARCH GLOBAL BROKER DATABASE */}
              {wizardStep === 1 && (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <p className="text-white text-xs font-bold">Search MetaTrader 5 Broker</p>
                    <p className="text-[11px] text-gray-400">Type your broker name to scan real-time servers worldwide. HBX supports all global brokerage gateways dynamically.</p>
                  </div>
                  
                  <div className="relative">
                    <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-500" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Type broker, company name or server (e.g. Exness, FTMO, Deriv)..."
                      className="w-full bg-[#111827] border border-[#1E293B] text-white pl-10 pr-4 py-2.5 rounded-xl text-xs outline-none focus:border-amber-500 font-sans"
                      autoFocus
                    />
                    {searching && (
                      <Loader2 className="absolute right-3 top-2.5 w-4 h-4 text-amber-500 animate-spin" />
                    )}
                  </div>

                  {/* Results List */}
                  <div className="space-y-1.5 max-h-[220px] overflow-y-auto">
                    {searchResults.length > 0 ? (
                      searchResults.map((b) => (
                        <div
                          key={b.name}
                          onClick={() => handleSelectBroker(b)}
                          className="flex items-center justify-between bg-[#111827]/60 hover:bg-[#111827] border border-[#1E293B]/70 hover:border-[#D4AF37]/30 p-2.5 rounded-xl cursor-pointer transition-all hover:translate-x-1"
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getGradientForBroker(b.name)} flex items-center justify-center font-bold text-xs shadow-md`}>
                              {b.name.charAt(0)}
                            </div>
                            <div>
                              <p className="text-white text-xs font-bold leading-normal">{b.name}</p>
                              <p className="text-[10px] text-gray-500 font-mono uppercase">{b.servers[0]} • +{b.servers.length - 1} servers</p>
                            </div>
                          </div>
                          <span className="text-[10px] font-mono text-amber-550 flex items-center gap-1 bg-[#0A1322] px-2 py-0.5 rounded border border-[#132847]">
                            Select <ArrowLeft className="w-3 h-3 rotate-180" />
                          </span>
                        </div>
                      ))
                    ) : searchQuery ? (
                      <div className="text-center py-6 text-gray-500 text-xs font-mono">
                        Scanning regional records... No matching broker entries found.<br/>
                        But you can type and use any broker dynamically!
                      </div>
                    ) : (
                      <div className="text-slate-500 text-[11px] font-mono py-4 text-center">
                        Begin typing to query our multi-server terminal records.
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* STEP 2: SELECT ROUTED SERVER */}
              {wizardStep === 2 && selectedBroker && (
                <div className="space-y-4 font-mono">
                  <div className="flex items-center gap-2.5">
                    <button
                      onClick={() => setWizardStep(1)}
                      className="text-gray-400 hover:text-white flex items-center gap-1.5 text-xs font-semibold"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back to Search
                    </button>
                  </div>

                  <div className="bg-[#111827]/80 p-3 rounded-xl border border-[#132847] flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${getGradientForBroker(selectedBroker.name)} flex items-center justify-center font-bold text-sm shadow`}>
                      {selectedBroker.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-white text-xs font-bold font-sans">{selectedBroker.name}</p>
                      <p className="text-[10px] text-gray-400">Select active broker server below</p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500">Available Servers ({selectedBroker.servers.length})</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                      {selectedBroker.servers.map((srv) => (
                        <div
                          key={srv}
                          onClick={() => setSelectedServer(srv)}
                          className={`p-3 rounded-lg border cursor-pointer transition-all flex items-center justify-between ${
                            selectedServer === srv
                              ? 'bg-amber-500/10 border-amber-500/30 text-amber-400 shadow-[inset_0_1px_3px_rgba(212,175,55,0.1)]'
                              : 'bg-[#111827]/40 border-slate-800 text-gray-400 hover:bg-[#111827]/70'
                          }`}
                        >
                          <span className="font-medium tracking-tight">{srv}</span>
                          <span className={`w-2 h-2 rounded-full ${selectedServer === srv ? 'bg-amber-400' : 'bg-transparent'}`}></span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      onClick={() => setWizardStep(3)}
                      disabled={!selectedServer}
                      className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-black font-extrabold text-xs rounded-xl flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
                    >
                      Proceed to Login Account <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3: SECURITY AUTHENTICATION PROXY */}
              {wizardStep === 3 && selectedBroker && (
                <form onSubmit={handleConnectBroker} className="space-y-4">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWizardStep(2)}
                      className="text-gray-400 hover:text-white flex items-center gap-1.5 text-xs font-semibold"
                    >
                      <ArrowLeft className="w-4 h-4" /> Back to Server Selection
                    </button>
                  </div>

                  <div className="bg-[#111827]/80 p-3.5 rounded-xl border border-[#132847] flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-lg bg-gradient-to-br ${getGradientForBroker(selectedBroker.name)} flex items-center justify-center font-bold text-sm text-black shadow`}>
                        {selectedBroker.name.charAt(0)}
                      </div>
                      <div>
                        <p className="text-white text-xs font-bold">{selectedBroker.name}</p>
                        <p className="text-[10px] text-[#D4AF37] font-mono leading-none">{selectedServer}</p>
                      </div>
                    </div>
                    <span className="text-[9px] font-mono uppercase bg-amber-500/10 text-amber-500 p-1 px-2 rounded border border-amber-500/20">Selected Gateway</span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-1.5">MT5 Login ID / Account</label>
                      <input
                        type="text"
                        value={accountNo}
                        onChange={(e) => setAccountNo(e.target.value)}
                        placeholder="MT5 Account Number"
                        className="w-full bg-[#111827] border border-[#1E293B] text-white p-2.5 rounded-lg text-xs outline-none focus:border-amber-500 font-mono shadow-sm"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-1.5">Master Password</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="Security Password"
                        className="w-full bg-[#111827] border border-[#1E293B] text-white p-2.5 rounded-lg text-xs outline-none focus:border-amber-500 font-mono shadow-sm"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-1.5">Account Class</label>
                      <select
                        value={accountType}
                        onChange={(e) => setAccountType(e.target.value as any)}
                        className="w-full bg-[#111827] border border-[#1E293B] text-white p-2.5 rounded-lg text-xs outline-none focus:border-amber-500 font-mono select-reset shadow-sm cursor-pointer"
                      >
                        <option value="LIVE">LIVE PORTFOLIO ACCOUNT</option>
                        <option value="DEMO">DEMO PRACTICE ACCOUNT</option>
                        <option value="PROP_FIRM">PROP FIRM CLOUD BOT</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex justify-end gap-2 pt-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setShowIntegrate(false)}
                      className="px-4 py-2 border border-gray-800 text-gray-400 hover:text-white transition-all rounded bg-gray-950/20 text-xs font-semibold"
                    >
                      Discard Bridge
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2 bg-[#D4AF37] hover:bg-[#E5BF48] text-black font-extrabold rounded-lg flex items-center gap-1.5 transition-all shadow-md cursor-pointer"
                    >
                      Authorize Connection Gateway <Check className="w-4 h-4 text-black" />
                    </button>
                  </div>
                </form>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. EDIT ACCOUNT MODAL */}
      {editingAccount && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <form onSubmit={handleEditSubmit} className="bg-[#0A1322] border border-[#132847] p-6 rounded-2xl w-full max-w-lg space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#132847] pb-3">
              <h3 className="text-white text-sm font-bold flex items-center gap-2">
                <Edit className="w-4 h-4 text-sky-500" />
                <span>Edit MT5 Bridge Credentials</span>
              </h3>
              <button 
                type="button"
                onClick={() => setEditingAccount(null)}
                className="text-slate-400 hover:text-white text-xs font-mono"
              >
                ✕ Close
              </button>
            </div>

            <div className="bg-[#111827]/70 p-3 rounded-lg border border-[#132847] flex items-center gap-3">
              <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${getGradientForBroker(editingAccount.brokerName)} flex items-center justify-center font-bold text-xs shadow`}>
                {editingAccount.brokerName.charAt(0)}
              </div>
              <div>
                <p className="text-white text-xs font-bold font-sans">{editingAccount.brokerName}</p>
                <p className="text-[10px] text-gray-400">UUID: {editingAccount.id}</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-1">MT5 Server Host</label>
                <input
                  type="text"
                  value={editServer}
                  onChange={(e) => setEditServer(e.target.value)}
                  className="w-full bg-[#111827] border border-[#1E293B] text-white p-2 rounded text-xs font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-1">Account No</label>
                <input
                  type="text"
                  value={editAccountNo}
                  onChange={(e) => setEditAccountNo(e.target.value)}
                  className="w-full bg-[#111827] border border-[#1E293B] text-white p-2 rounded text-xs font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-1">Account Type</label>
                <select
                  value={editAccountType}
                  onChange={(e) => setEditAccountType(e.target.value as any)}
                  className="w-full bg-[#111827] border border-[#1E293B] text-white p-2 rounded text-xs font-mono cursor-pointer"
                >
                  <option value="LIVE">LIVE REAL PORT</option>
                  <option value="DEMO">DEMO PRACTICE</option>
                  <option value="PROP_FIRM">PROP FIRM CLOUD</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] uppercase font-mono tracking-widest text-slate-500 mb-1">New Master Password (optional)</label>
                <input
                  type="password"
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Enter only to reset secured password"
                  className="w-full bg-[#111827] border border-[#1E293B] text-white p-2 rounded text-xs font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 text-xs">
              <button
                type="button"
                onClick={() => setEditingAccount(null)}
                className="px-4 py-2 border border-gray-800 text-gray-400 hover:text-white rounded bg-gray-950/20"
              >
                Discard
              </button>
              <button
                type="submit"
                disabled={updatingAccount}
                className="px-5 py-2 bg-sky-600 hover:bg-sky-500 text-white font-extrabold rounded-lg flex items-center gap-1.5 transition-all shadow-md"
              >
                {updatingAccount ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Apply Modification'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 5. CONNECTED MT5 CHANNELS LIST CARDS VIEW */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4" id="mt5_cloud_gateways_ledger">
        {accounts.map((acc) => {
          const isConnected = acc.status === 'CONNECTED';
          return (
            <div key={acc.id} className="bg-[#0A1322] border border-[#132847]/80 rounded-2xl p-4 shadow-xl relative overflow-hidden flex flex-col justify-between hover:border-[#D4AF37]/35 transition-all group duration-300">
              
              {/* Abstract decorative water-mark */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-bl from-[#132847]/10 to-transparent blur-xl group-hover:scale-125 transition-transform"></div>

              <div>
                {/* Gateway Branding */}
                <div className="flex items-start justify-between border-b border-[#132847]/70 pb-3 mb-4">
                  <div className="flex items-center gap-2.5">
                    <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${getGradientForBroker(acc.brokerName)} flex items-center justify-center font-bold text-sm text-black shadow-inner`}>
                      {acc.brokerName.charAt(0)}
                    </div>
                    <div>
                      <h4 className="text-white font-bold text-xs tracking-tight leading-normal flex items-center gap-1.5">
                        {acc.brokerName}
                      </h4>
                      <span className="text-[9px] text-[#A2B1C6] font-mono block uppercase leading-none mt-0.5">{acc.server}</span>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 font-mono">
                    <span className={`px-2 py-0.5 rounded-[4px] text-[8px] font-mono border font-extrabold uppercase ${
                      acc.accountType === 'LIVE' 
                        ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' 
                        : acc.accountType === 'PROP_FIRM'
                        ? 'bg-purple-500/10 border-purple-500/30 text-purple-400'
                        : 'bg-blue-500/10 border-blue-500/30 text-blue-400'
                    }`}>
                      {acc.accountType}
                    </span>
                    <span className="text-[8px] text-gray-500">ID: {acc.accountNo}</span>
                  </div>
                </div>

                {/* Simulated Ledger Indicators */}
                <div className="space-y-2 mb-4 font-mono text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Account Balance</span>
                    <span className="text-white font-bold">${acc.balance.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Net portfolio Equity</span>
                    <span className="text-emerald-400 font-bold">${acc.equity.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Free Margin Balance</span>
                    <span className="text-gray-300 font-bold">${acc.freeMargin.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">Floating Gain/Loss</span>
                    <span className={`font-bold ${acc.floatingPl >= 0 ? 'text-emerald-400' : 'text-red-500'}`}>
                      {acc.floatingPl >= 0 ? '+' : ''}${acc.floatingPl.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Action Row */}
              <div className="flex items-center justify-between pt-3 border-t border-[#132847]/55 mt-auto text-xs font-mono">
                {/* Gateway state dot */}
                <div className="flex items-center gap-1.5 text-[9px] font-bold">
                  {isConnected ? (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_8px_rgba(16,185,129,0.7)]"></span>
                      <span className="text-emerald-400 uppercase tracking-wider">ONLINE</span>
                    </>
                  ) : (
                    <>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-500 shadow-[0_0_8px_rgba(100,116,139,0.5)]"></span>
                      <span className="text-slate-400 uppercase tracking-wider">PAUSED</span>
                    </>
                  )}
                </div>

                {/* Gateway manipulation triggers */}
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => startEditing(acc)}
                    className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-white rounded border border-transparent hover:border-[#132847] transition-all"
                    title="Edit Tunnel Credentials"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>

                  {isConnected ? (
                    <button
                      onClick={() => handleDisconnect(acc.id)}
                      className="px-2.5 py-1 text-[9px] font-semibold bg-gray-950/40 hover:bg-red-500/10 border border-[#132847] hover:border-red-500/20 text-[#A2B1C6] hover:text-red-400 rounded transition-all cursor-pointer"
                      title="Deactivate and pause bot strategies execution"
                    >
                      Pause Bridge
                    </button>
                  ) : (
                    <button
                      onClick={() => handleReconnect(acc.id)}
                      className="px-2.5 py-1 text-[9px] font-semibold bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-555/20 text-emerald-400 rounded transition-all cursor-pointer"
                      title="Activate and resume bot strategies execution"
                    >
                      Resume Bridge
                    </button>
                  )}

                  <button
                    onClick={() => handleRemoveAccount(acc.id)}
                    className="p-1.5 hover:bg-red-500/10 text-slate-400 hover:text-red-400 rounded border border-transparent hover:border-red-500/20 transition-all"
                    title="Purge gateway completely"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
