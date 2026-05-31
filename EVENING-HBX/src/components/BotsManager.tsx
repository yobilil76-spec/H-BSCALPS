import { useState, useEffect, FormEvent } from 'react';
import { BotConfig, BrokerAccount, MarketSymbol } from '../types';
import { Play, Square, Settings, Calendar, ShieldAlert, BadgePlus, Trash2, Sliders, RefreshCw, Layers, Check, AlertCircle } from 'lucide-react';

interface BotsManagerProps {
  accounts: BrokerAccount[];
  selectedSymbol: MarketSymbol;
}

export default function BotsManager({ accounts, selectedSymbol }: BotsManagerProps) {
  const [bots, setBots] = useState<BotConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingBotId, setEditingBotId] = useState<string | null>(null);

  // New Bot Form inputs
  const [showAddForm, setShowAddForm] = useState(false);
  const [newBotName, setNewBotName] = useState('My Gold Scalping Bot');
  const [newBotAcc, setNewBotAcc] = useState('');
  const [newBotSymbol, setNewBotSymbol] = useState<MarketSymbol>('XAUUSD');

  // Strategy Tuning State
  const [emaFast, setEmaFast] = useState(20);
  const [emaMedium, setEmaMedium] = useState(50);
  const [emaSlow, setEmaSlow] = useState(200);
  const [rsiFilter, setRsiFilter] = useState(true);
  const [atrFilter, setAtrFilter] = useState(true);
  const [newsFilter, setNewsFilter] = useState(true);
  const [sessions, setSessions] = useState<string[]>(['London', 'NewYork']);
  const [spreadLimit, setSpreadLimit] = useState(2.0);
  const [consecLoss, setConsecLoss] = useState(3);
  const [maxDrawdown, setMaxDrawdown] = useState(5.0);
  const [profitTarget, setProfitTarget] = useState(10.0);

  const fetchBots = async () => {
    try {
      const res = await fetch('/api/bots');
      if (res.ok && res.headers.get('content-type')?.includes('application/json')) {
        const data = await res.json();
        setBots(data);
      }
    } catch (e) {
      console.warn('Failed to update bot configurations', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBots();
    const interval = setInterval(fetchBots, 3000);
    return () => clearInterval(interval);
  }, []);

  // Update form values with editing config
  useEffect(() => {
    if (editingBotId) {
      const b = bots.find(bot => bot.id === editingBotId);
      if (b) {
        setEmaFast(b.emaFast);
        setEmaMedium(b.emaMedium);
        setEmaSlow(b.emaSlow);
        setRsiFilter(b.rsiFilter);
        setAtrFilter(b.atrFilter);
        setNewsFilter(b.economicNewsFilter);
        setSessions(b.sessionFilter);
        setSpreadLimit(b.spreadLimit);
        setConsecLoss(b.consecutiveLossStop);
        setMaxDrawdown(b.dailyDrawdownLimit);
        setProfitTarget(b.dailyProfitTarget);
      }
    }
  }, [editingBotId]);

  const handleToggleBot = async (id: string) => {
    try {
      await fetch(`/api/bots/${id}/toggle`, { method: 'POST' });
      fetchBots();
    } catch (e) {
      console.warn('Failed to toggle bot active state', e);
    }
  };

  const handleDeleteBot = async (id: string) => {
    try {
      const res = await fetch(`/api/bots/${id}`, { method: 'DELETE' });
      if (res.ok) fetchBots();
    } catch (e) {
      console.warn('Failed to delete bot configuration', e);
    }
  };

  const handleCreateBot = async (e: FormEvent) => {
    e.preventDefault();
    const targetAcc = newBotAcc || (accounts[0]?.id || 'acc_1');
    try {
      const res = await fetch('/api/bots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newBotName,
          brokerAccountId: targetAcc,
          symbol: newBotSymbol
        })
      });
      if (res.ok) {
        setShowAddForm(false);
        setNewBotName('');
        fetchBots();
      }
    } catch (e) {
      console.warn('Failed to create bot', e);
    }
  };

  const handleSaveStrategy = async (id: string) => {
    try {
      const res = await fetch(`/api/bots/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          emaFast, eamMedium: emaMedium, emaSlow,
          rsiFilter, atrFilter, spreadLimit,
          economicNewsFilter: newsFilter,
          sessionFilter: sessions,
          consecutiveLossStop: consecLoss,
          dailyDrawdownLimit: maxDrawdown,
          dailyProfitTarget: profitTarget
        })
      });
      if (res.ok) {
        setEditingBotId(null);
        fetchBots();
      }
    } catch (e) {
      console.warn('Failed to save strategy properties', e);
    }
  };

  const toggleSession = (sess: string) => {
    if (sessions.includes(sess)) {
      setSessions(sessions.filter(s => s !== sess));
    } else {
      setSessions([...sessions, sess]);
    }
  };

  return (
    <div className="space-y-6" id="bots_module">
      
      {/* Module Title Panel */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <Layers className="w-5" /> Quantitative Strategy Desk
          </h2>
          <p className="text-xs text-gray-400">Autonomous Server-Side algorithmic Execution and filter setups.</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-yellow-600 to-amber-500 rounded-lg text-black transition-all flex items-center gap-1.5 cursor-pointer shadow shadow-amber-500/10 hover:to-amber-400"
        >
          <BadgePlus className="w-4 h-4" /> Connect New Scalper Bot
        </button>
      </div>

      {loading && (
        <div className="bg-[#111827] border border-gray-800 rounded-xl p-8 flex justify-center text-xs text-amber-500">
          <RefreshCw className="w-5 h-5 animate-spin mr-2" /> Syncing strategy configs...
        </div>
      )}

      {/* Connection Form Modal Overlay */}
      {showAddForm && (
        <form onSubmit={handleCreateBot} className="bg-[#111827] border border-gray-800 p-6 rounded-2xl space-y-4">
          <h3 className="text-white text-sm font-bold border-b border-gray-800 pb-2">Bot Registration Parameters</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-mono text-gray-400 uppercase mb-1">Robot Name</label>
              <input
                type="text"
                value={newBotName}
                onChange={(e) => setNewBotName(e.target.value)}
                className="w-full bg-[#0B0E14] border border-gray-800 text-white rounded-lg p-2 text-sm focus:border-amber-500 outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-gray-400 uppercase mb-1">Target MT5 Gateway Profile</label>
              <select
                value={newBotAcc}
                onChange={(e) => setNewBotAcc(e.target.value)}
                className="w-full bg-[#0B0E14] border border-gray-800 text-white rounded-lg p-2 text-sm focus:border-amber-500 outline-none"
              >
                {accounts.map(acc => (
                  <option key={acc.id} value={acc.id}>
                    {acc.brokerName} (Acc: {acc.accountNo})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-mono text-gray-400 uppercase mb-1">Market Symbol</label>
              <select
                value={newBotSymbol}
                onChange={(e) => setNewBotSymbol(e.target.value as MarketSymbol)}
                className="w-full bg-[#0B0E14] border border-gray-800 text-white rounded-lg p-2 text-sm focus:border-amber-500 outline-none"
              >
                <option value="XAUUSD">Gold (XAU/USD)</option>
                <option value="EURUSD">EUR/USD</option>
                <option value="GBPUSD">GBP/USD</option>
                <option value="BTCUSD">Bitcoin (BTC/USD)</option>
                <option value="VOLATILITY75">Deriv Volatility 75</option>
              </select>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowAddForm(false)}
              className="px-3.5 py-2 text-xs text-gray-400 hover:text-white transition-all border border-gray-800 rounded bg-[#0B0E14]"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-bold leading-none bg-[#D4AF37] hover:bg-amber-400 text-black rounded cursor-pointer"
            >
              Create Strategy
            </button>
          </div>
        </form>
      )}

      {/* Bots Grid Listings */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {bots.map((bot) => {
          const associatedAcc = accounts.find(a => a.id === bot.brokerAccountId);
          const isEditing = editingBotId === bot.id;

          return (
            <div 
              key={bot.id} 
              className={`bg-[#111827] border rounded-xl p-3.5 shadow-lg relative overflow-hidden transition-all ${
                bot.active ? 'border-[#00B074]/30 bg-[#111827]' : 'border-[#1F2937]/80'
              }`}
            >
              {/* Active Stripe color bar */}
              <div className={`absolute top-0 left-0 right-0 h-1 ${bot.active ? 'bg-[#00B074]' : 'bg-gray-700'}`}></div>

              {/* Bot Identity & Toggle buttons */}
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-white font-bold font-sans text-sm tracking-tight">{bot.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-px px-1.5 font-mono">
                      {bot.symbol}
                    </span>
                    <span className="text-[10px] text-gray-400 font-mono">
                      MT5 Acc: {associatedAcc ? `${associatedAcc.brokerName} (${associatedAcc.accountNo})` : 'Exness'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    onClick={() => handleToggleBot(bot.id)}
                    className={`p-2.5 rounded-lg border transition-all cursor-pointer ${
                      bot.active
                        ? 'bg-red-500/10 text-red-400 border-red-500/20 hover:bg-red-500/20'
                        : 'bg-[#00B074]/10 text-[#00B074] border-[#00B074]/20 hover:bg-[#00B074]/20'
                    }`}
                  >
                    {bot.active ? <Square className="w-4 h-4 fill-red-400" /> : <Play className="w-4 h-4 fill-[#00B074]" />}
                  </button>
                  <button
                    onClick={() => setEditingBotId(isEditing ? null : bot.id)}
                    className="p-2.5 rounded-lg bg-gray-950/40 text-gray-400 border border-gray-800 hover:text-white transition-all cursor-pointer"
                  >
                    <Settings className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDeleteBot(bot.id)}
                    className="p-2.5 rounded-lg bg-red-950/20 hover:bg-red-950/40 text-red-500 border border-red-500/10 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* STATS DECK */}
              <div className="grid grid-cols-3 gap-2.5 bg-[#0B0E14] border border-gray-950 p-3.5 rounded-xl mb-4 text-center font-mono">
                <div>
                  <span className="text-[10px] text-gray-500 block uppercase font-sans">Total Trades</span>
                  <span className="text-white font-bold text-sm block mt-0.5">{bot.totalTrades}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-500 block uppercase font-sans">Overall Win Rate</span>
                  <span className="text-[#00B074] font-bold text-sm block mt-0.5">{bot.winRate}%</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block uppercase font-sans">Robot Status</span>
                  <span className={`text-xs mt-1.5 inline-flex items-center gap-1 font-bold ${bot.active ? 'text-[#00B074]' : 'text-gray-400'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${bot.active ? 'bg-[#00B074] animate-pulse' : 'bg-gray-500'}`}></span>
                    {bot.active ? 'EXEC' : 'PAUSED'}
                  </span>
                </div>
              </div>

              {/* EDIT STRATEGY AREA */}
              {isEditing ? (
                <div className="pt-4 border-t border-gray-800 space-y-4">
                  <div className="flex items-center gap-1.5 text-xs text-[#D4AF37] font-semibold">
                    <Sliders className="w-3.5" /> Optimize Strategy Filters
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs font-mono">
                    <div>
                      <label className="text-gray-500 mb-0.5 block">Fast EMA (Period)</label>
                      <input 
                        type="number" 
                        value={emaFast} 
                        onChange={(e) => setEmaFast(Number(e.target.value))}
                        className="w-full bg-[#0B0E14] border border-gray-800 p-1 px-2 rounded font-sans text-xs focus:border-[#D4AF37]" 
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 mb-0.5 block">Medium EMA</label>
                      <input 
                        type="number" 
                        value={emaMedium} 
                        onChange={(e) => setEmaMedium(Number(e.target.value))}
                        className="w-full bg-[#0B0E14] border border-gray-800 p-1 px-2 rounded font-sans text-xs focus:border-[#D4AF37]" 
                      />
                    </div>
                    <div>
                      <label className="text-gray-500 mb-0.5 block">Slow EMA</label>
                      <input 
                        type="number" 
                        value={emaSlow} 
                        onChange={(e) => setEmaSlow(Number(e.target.value))}
                        className="w-full bg-[#0B0E14] border border-gray-800 p-1 px-2 rounded font-sans text-xs focus:border-[#D4AF37]" 
                      />
                    </div>
                  </div>

                  {/* Active strategy filters toggles */}
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => setRsiFilter(!rsiFilter)}
                      className={`p-1.5 border rounded flex items-center justify-center gap-1 font-medium transition-all cursor-pointer ${
                        rsiFilter ? 'bg-[#D4AF37]/10 border-[#D4AF37]/35 text-[#D4AF37]' : 'bg-[#0B0E14] border-gray-800 text-gray-500'
                      }`}
                    >
                      <Check className={`w-3.5 h-3.5 ${rsiFilter ? 'opacity-100' : 'opacity-0'}`} />
                      RSI Filter
                    </button>
                    <button
                      type="button"
                      onClick={() => setAtrFilter(!atrFilter)}
                      className={`p-1.5 border rounded flex items-center justify-center gap-1 font-medium transition-all cursor-pointer ${
                        atrFilter ? 'bg-[#D4AF37]/10 border-[#D4AF37]/35 text-[#D4AF37]' : 'bg-[#0B0E14] border-gray-800 text-gray-500'
                      }`}
                    >
                      <Check className={`w-3.5 h-3.5 ${atrFilter ? 'opacity-100' : 'opacity-0'}`} />
                      ATR Filter
                    </button>
                    <button
                      type="button"
                      onClick={() => setNewsFilter(!newsFilter)}
                      className={`p-1.5 border rounded flex items-center justify-center gap-1 font-medium transition-all cursor-pointer ${
                        newsFilter ? 'bg-[#D4AF37]/10 border-[#D4AF37]/35 text-[#D4AF37]' : 'bg-[#0B0E14] border-gray-800 text-gray-500'
                      }`}
                    >
                      <Check className={`w-3.5 h-3.5 ${newsFilter ? 'opacity-100' : 'opacity-0'}`} />
                      News Halt
                    </button>
                  </div>

                  {/* Sessions & protections filters parameters */}
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <span className="text-gray-400 block text-[10px] font-mono mb-1 uppercase tracking-wide">Allow Sessions</span>
                      <div className="flex gap-1.5">
                        {['London', 'NewYork', 'Tokyo'].map((sess) => {
                          const has = sessions.includes(sess);
                          return (
                            <button
                              key={sess}
                              type="button"
                              onClick={() => toggleSession(sess)}
                              className={`p-1 px-2.5 text-[10px] font-mono border rounded cursor-pointer ${
                                has ? 'bg-amber-400/10 border-amber-400 text-white' : 'bg-[#0B0E14] border-gray-800 text-gray-500'
                              }`}
                            >
                              {sess}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <span className="text-gray-400 block text-[10px] font-mono mb-1 uppercase tracking-wide">Loss HALT Max</span>
                      <div className="flex items-center gap-1">
                        <input
                          type="number"
                          value={consecLoss}
                          onChange={(e) => setConsecLoss(Number(e.target.value))}
                          className="w-12 bg-[#0B0E14] border border-gray-800 rounded p-1 text-center text-xs text-white"
                        />
                        <span className="text-gray-500 text-[10px] font-mono">consecutive losses</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div>
                      <label className="text-gray-400 block text-[10px] font-mono uppercase">Daily Drawdown Guard</label>
                      <div className="flex items-center gap-1.5 mt-1 font-mono">
                        <input
                          type="number"
                          step="0.5"
                          value={maxDrawdown}
                          onChange={(e) => setMaxDrawdown(Number(e.target.value))}
                          className="w-16 bg-[#0B0E14] border border-gray-800 rounded p-1 text-center text-xs text-white"
                        />
                        <span className="text-red-400 font-sans font-bold">% Max Drawdown</span>
                      </div>
                    </div>
                    <div>
                      <label className="text-gray-400 block text-[10px] font-mono uppercase">Profit Halt Target</label>
                      <div className="flex items-center gap-1.5 mt-1 font-mono">
                        <input
                          type="number"
                          step="0.5"
                          value={profitTarget}
                          onChange={(e) => setProfitTarget(Number(e.target.value))}
                          className="w-16 bg-[#0B0E14] border border-gray-800 rounded p-1 text-center text-xs text-white"
                        />
                        <span className="text-emerald-400 font-sans font-bold">% Day Profit</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end gap-1.5">
                    <button
                      onClick={() => setEditingBotId(null)}
                      className="px-3.5 py-1.5 text-xs text-gray-400 hover:text-white transition-all border border-gray-800 bg-gray-950/20 rounded"
                    >
                      Discard
                    </button>
                    <button
                      onClick={() => handleSaveStrategy(bot.id)}
                      className="px-4 py-1.5 text-xs font-bold bg-[#D4AF37] hover:bg-amber-400 text-black rounded"
                    >
                      Save Params
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 pt-2 text-[11px] text-gray-500 border-t border-gray-800/60 font-mono">
                  <AlertCircle className="w-3.5 h-3.5 text-blue-400" />
                  <span>Filters enabled: EMA{bot.emaFast}/{bot.emaMedium}/{bot.emaSlow} • {bot.rsiFilter ? 'RSI' : 'No RSI'} • {bot.economicNewsFilter ? 'News Halt' : 'No News'}</span>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
