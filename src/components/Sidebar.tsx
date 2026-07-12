import React from 'react';
import { 
  LayoutDashboard, 
  Truck, 
  Users, 
  MapPin, 
  Wrench, 
  FileSpreadsheet, 
  UserCheck, 
  Moon, 
  Sun,
  Shield,
  Coins,
  LogOut
} from 'lucide-react';
import { Role, User } from '../types';

interface SidebarProps {
  currentTab: string;
  setCurrentTab: (tab: string) => void;
  currentUser: User;
  onRoleChange: (role: Role) => void;
  allUsers: User[];
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  onLogout: () => void;
}

export default function Sidebar({
  currentTab,
  setCurrentTab,
  currentUser,
  onRoleChange,
  allUsers,
  darkMode,
  setDarkMode,
  onLogout
}: SidebarProps) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['Fleet Manager', 'Driver', 'Safety Officer', 'Financial Analyst'] },
    { id: 'vehicles', label: 'Vehicles', icon: Truck, roles: ['Fleet Manager', 'Safety Officer', 'Financial Analyst'] },
    { id: 'drivers', label: 'Drivers', icon: Users, roles: ['Fleet Manager', 'Safety Officer'] },
    { id: 'trips', label: 'Trip Planner', icon: MapPin, roles: ['Fleet Manager', 'Driver'] },
    { id: 'maintenance', label: 'Maintenance', icon: Wrench, roles: ['Fleet Manager', 'Financial Analyst'] },
    { id: 'expenses', label: 'Fuel & Expenses', icon: Coins, roles: ['Fleet Manager', 'Financial Analyst'] },
    { id: 'reports', label: 'Reports & ROI', icon: FileSpreadsheet, roles: ['Fleet Manager', 'Financial Analyst', 'Safety Officer', 'Driver'] },
  ];

  return (
    <aside className="w-64 bg-[#0f1117] border-r border-slate-800 text-[#e2e8f0] flex flex-col h-screen shrink-0 select-none">
      {/* Branding Header */}
      <div className="p-6 flex items-center gap-3 border-b border-slate-800">
        <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center font-bold text-white italic shadow-lg shadow-blue-600/20">
          T
        </div>
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white flex items-center gap-1.5">
            TransitOps<span className="text-blue-500">.</span>
          </h1>
          <p className="text-[9px] text-slate-500 font-mono tracking-widest uppercase mt-0.5">Control Center</p>
        </div>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto scrollbar-thin">
        <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-4 px-2 font-mono">Operations Control</div>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isAllowed = item.roles.includes(currentUser.role);
          const isActive = currentTab === item.id;

          return (
            <button
              key={item.id}
              onClick={() => isAllowed && setCurrentTab(item.id)}
              disabled={!isAllowed}
              className={`w-full flex items-center justify-between px-3 py-2 text-sm font-medium transition-colors ${
                isActive 
                  ? 'bg-blue-600/10 text-blue-400 border-l-2 border-blue-500 rounded-sm' 
                  : isAllowed
                    ? 'text-slate-400 hover:text-white hover:bg-slate-800/30' 
                    : 'text-slate-700 cursor-not-allowed line-through opacity-45'
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon className={`w-4 h-4 ${isActive ? 'text-blue-400' : 'text-slate-500'}`} />
                <span>{item.label}</span>
              </div>
              {!isAllowed && (
                <Shield className="w-3.5 h-3.5 text-slate-700 shrink-0" />
              )}
            </button>
          );
        })}
      </nav>

      {/* Settings / Controls Footer */}
      <div className="p-4 border-t border-slate-800 bg-[#0a0c10] space-y-3">
        {/* Dark Mode Toggle */}
        <div className="flex items-center justify-between text-xs px-2 py-1.5 bg-[#161920]/60 border border-slate-800/40 rounded-md">
          <span className="text-slate-400 font-medium font-mono text-[9px] uppercase tracking-wider">Theme Mode</span>
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className="p-1 rounded bg-[#161920] border border-slate-800 hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
            title="Toggle theme"
          >
            {darkMode ? <Sun className="w-3.5 h-3.5 text-amber-400" /> : <Moon className="w-3.5 h-3.5 text-sky-400" />}
          </button>
        </div>

        {/* Active Session & RBAC Switcher */}
        <div className="p-3 bg-[#161920]/30 rounded-md space-y-2 border border-slate-800/50">
          <div className="flex items-center gap-1.5 text-[9px] text-slate-500 font-mono tracking-wider uppercase">
            <UserCheck className="w-3.5 h-3.5 text-blue-500" />
            <span>Role-Based Auth</span>
          </div>

          <div className="space-y-0.5">
            <p className="text-xs font-bold text-white truncate">{currentUser.name}</p>
            <p className="text-[9px] text-blue-400 font-semibold bg-blue-500/10 border border-blue-500/25 px-1.5 py-0.5 rounded uppercase tracking-wider font-mono inline-block">
              {currentUser.role}
            </p>
          </div>

          <div className="pt-2 border-t border-slate-800/40 space-y-2">
            <div>
              <label className="block text-[9px] text-slate-500 mb-1 font-mono uppercase tracking-wider">Switch Tester:</label>
              <select
                value={currentUser.role}
                onChange={(e) => onRoleChange(e.target.value as Role)}
                className="w-full bg-[#0a0c10] border border-slate-800 text-slate-300 text-[11px] rounded px-2 py-1 focus:outline-none focus:border-blue-500 transition-colors font-mono"
              >
                {allUsers.map((u) => (
                  <option key={u.id} value={u.role}>
                    {u.role}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={onLogout}
              className="w-full flex items-center justify-center gap-1.5 px-2 py-1.5 text-[10px] uppercase font-mono font-bold bg-rose-500/10 hover:bg-rose-500 text-rose-400 hover:text-white rounded border border-rose-500/20 transition-all cursor-pointer mt-1"
            >
              <LogOut className="w-3 h-3" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
}
