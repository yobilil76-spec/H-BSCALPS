import { Shield, LayoutDashboard, BrainCircuit, Landmark, BarChart3, Database, LogOut, CheckCircle, Menu, X, Sun, Moon } from 'lucide-react';
import { HBXDarkModeHorizontal, HBXLightModeHorizontal, HBXAppIcon } from './BrandedLogos';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  user: any;
  onLogout: () => void;
  collapsed: boolean;
  setCollapsed: (c: boolean) => void;
  theme: 'dark' | 'light';
  setTheme: (theme: 'dark' | 'light') => void;
}

export default function Sidebar({ 
  currentTab, 
  setCurrentTab, 
  user, 
  onLogout, 
  collapsed, 
  setCollapsed,
  theme,
  setTheme
}: SidebarProps) {
  const isDark = theme === 'dark';
  
  const menuItems = [
    { id: 'dashboard', label: 'Trading Desk', icon: LayoutDashboard },
    { id: 'analytics', label: 'Performance', icon: BarChart3 },
    { id: 'bots', label: 'Quant Strategy', icon: BrainCircuit },
    { id: 'brokers', label: 'MT5 Gateway', icon: Landmark },
    ...(user?.role === 'ADMIN' ? [{ id: 'admin', label: 'Control Center', icon: Shield }] : []),
    { id: 'architecture', label: 'Execution Specs', icon: Database }
  ];

  return (
    <>
      {/* 1. Desktop Persistent Collapsible Left Panel */}
      <aside 
        style={{ width: collapsed ? '72px' : '260px' }}
        className={`hidden md:flex flex-col h-screen sticky top-0 font-sans transition-all duration-300 z-10 shrink-0 border-r ${
          isDark 
            ? 'bg-[#030914] border-[#14233c] text-slate-350' 
            : 'bg-[#F8FAFC] border-[#D2E0EE] text-slate-700 shadow-sm'
        }`}
      >
        {/* Top Header Branding */}
        <div className={`flex items-center justify-between p-4 h-16 border-b ${
          isDark ? 'border-[#14233c]/60' : 'border-[#E2E8F0]'
        }`}>
          {!collapsed ? (
            isDark ? (
              <HBXDarkModeHorizontal className="h-8" />
            ) : (
              <HBXLightModeHorizontal className="h-8" />
            )
          ) : (
            <HBXAppIcon className="w-10 h-10 mx-auto" />
          )}
          
          {!collapsed && (
            <button 
              onClick={() => setCollapsed(!collapsed)}
              className={`p-1 px-1.5 rounded transition-all text-xs border ${
                isDark 
                  ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white' 
                  : 'bg-white border-slate-200 text-slate-500 hover:text-slate-800'
              }`}
            >
              ←
            </button>
          )}
        </div>

        {/* User Identity Banner */}
        <div className={`p-4 border-b ${
          isDark ? 'border-[#14233c]/40 bg-slate-950/20' : 'border-[#E2E8F0] bg-slate-50'
        }`}>
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-mono font-bold shrink-0 border ${
              isDark 
                ? 'bg-slate-900 border-sky-500/20 text-sky-400' 
                : 'bg-white border-sky-300 text-sky-700 shadow-sm'
            }`}>
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            {!collapsed && (
              <div className="overflow-hidden">
                <p className={`text-xs font-bold truncate ${isDark ? 'text-white' : 'text-[#0F172A]'}`}>{user?.fullName}</p>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-sky-500 animate-pulse"></span>
                  <span className={`text-[10px] font-mono leading-none flex items-center gap-0.5 ${
                    isDark ? 'text-sky-450' : 'text-sky-700'
                  }`}>
                    Live Operator <CheckCircle className="w-2.5 h-2.5 text-sky-500" />
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Menu Items */}
        <nav className="flex-1 p-3 space-y-1.5">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = currentTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setCurrentTab(item.id)}
                className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg transition-all text-left text-sm font-medium border ${
                  active 
                    ? isDark
                      ? 'bg-sky-500/10 text-white border-sky-500/30 font-semibold shadow-[0_2px_8px_rgba(14,165,233,0.15)]' 
                      : 'bg-sky-50 text-sky-900 border-sky-200 font-semibold shadow-[0_2px_4px_rgba(14,165,233,0.05)]'
                    : isDark
                      ? 'text-slate-400 hover:text-white hover:bg-slate-900/40 border-transparent'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100 border-transparent'
                }`}
              >
                <Icon className={`w-4.5 h-4.5 ${active ? 'text-sky-500' : isDark ? 'text-slate-400' : 'text-slate-500'}`} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Theme and Control Panel Suite footer */}
        <div className={`p-3 border-t ${isDark ? 'border-[#14233c]/50' : 'border-[#E2E8F0]'}`}>
          {/* Theme Toggler Buttons */}
          <div className={`flex items-center justify-between gap-1 mb-2 p-1 rounded-lg ${
            isDark ? 'bg-slate-950/40 border border-[#14233c]/30' : 'bg-slate-100'
          }`}>
            {!collapsed ? (
              <>
                <button
                  onClick={() => setTheme('light')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1 px-2 text-xs font-medium rounded-md transition-all ${
                    !isDark 
                      ? 'bg-white text-sky-700 shadow-sm' 
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                  id="theme_toggle_light"
                >
                  <Sun className="w-3.5 h-3.5" /> Light Mode
                </button>
                <button
                  onClick={() => setTheme('dark')}
                  className={`flex-1 flex items-center justify-center gap-1.5 py-1 px-2 text-xs font-medium rounded-md transition-all ${
                    isDark 
                      ? 'bg-[#0F172A] text-sky-400 border border-slate-800 shadow-sm' 
                      : 'text-slate-500 hover:text-slate-800'
                  }`}
                  id="theme_toggle_dark"
                >
                  <Moon className="w-3.5 h-3.5" /> Dark
                </button>
              </>
            ) : (
              <button
                onClick={() => setTheme(isDark ? 'light' : 'dark')}
                className={`w-full flex items-center justify-center p-1.5 rounded-lg transition-all ${
                  isDark ? 'text-sky-400 hover:bg-slate-850' : 'text-slate-600 hover:bg-slate-200'
                }`}
                title="Switch Theme"
              >
                {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>
            )}
          </div>

          <button
            onClick={onLogout}
            className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-lg text-sm transition-all text-left border ${
              isDark 
                ? 'text-red-400 hover:text-red-350 hover:bg-red-500/5 border-transparent hover:border-red-500/15' 
                : 'text-red-600 hover:text-red-700 hover:bg-red-50 border-transparent hover:border-red-200'
            }`}
          >
            <LogOut className="w-4.5 h-4.5 shrink-0" />
            {!collapsed && <span className="font-semibold">Exit Terminal</span>}
          </button>
        </div>
      </aside>

      {/* 2. Responsive Bottom Mobile Navigation Bar - Single-Hand Optimization (<md) */}
      <nav className={`md:hidden fixed bottom-0 left-0 right-0 h-16 z-50 flex items-center justify-around px-2 font-sans border-t ${
        isDark ? 'bg-[#030914] border-[#14233c]' : 'bg-white border-[#E2E8F0] shadow-lg'
      }`}>
        {menuItems.slice(0, 4).map((item) => {
          const Icon = item.icon;
          const active = currentTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setCurrentTab(item.id)}
              className={`flex flex-col items-center justify-center flex-1 py-1 transition-all ${
                active 
                  ? 'text-sky-500' 
                  : isDark ? 'text-slate-500' : 'text-slate-400'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[9px] mt-1 font-mono tracking-tighter uppercase truncate max-w-full">
                {item.label.split(' ')[0]}
              </span>
            </button>
          );
        })}
        
        {/* Mobile Quick Light/Dark toggle key */}
        <button
          onClick={() => setTheme(isDark ? 'light' : 'dark')}
          className={`flex flex-col items-center justify-center flex-1 py-1 ${
            isDark ? 'text-sky-400' : 'text-amber-500'
          }`}
        >
          {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5 animate-pulse" />}
          <span className="text-[9px] mt-1 font-mono tracking-tighter uppercase">Mode</span>
        </button>

        <button
          onClick={onLogout}
          className="flex flex-col items-center justify-center flex-1 py-1 text-red-500"
        >
          <LogOut className="w-5 h-5" />
          <span className="text-[9px] mt-1 font-mono tracking-tighter uppercase">Quit</span>
        </button>
      </nav>
    </>
  );
}
