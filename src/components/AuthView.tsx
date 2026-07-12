import React, { useState } from 'react';
import { 
  Key, 
  Mail, 
  UserPlus, 
  LogIn, 
  UserCheck, 
  AlertCircle, 
  ShieldAlert,
  ArrowRight,
  Info
} from 'lucide-react';
import { User, Role } from '../types';
import { DEMO_USERS } from '../data';

interface AuthViewProps {
  onLoginSuccess: (user: User) => void;
}

export default function AuthView({ onLoginSuccess }: AuthViewProps) {
  const [isLogin, setIsLogin] = useState(true);
  
  // Login states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  
  // Signup states
  const [signupName, setSignupName] = useState('');
  const [signupEmail, setSignupEmail] = useState('');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupRole, setSignupRole] = useState<Role>('Fleet Manager');

  // Notification state
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Retrieve accounts from localStorage, combining with DEMO_USERS
  const getAccounts = (): User[] => {
    const saved = localStorage.getItem('transitops_custom_users');
    const customUsers = saved ? JSON.parse(saved) : [];
    return [...DEMO_USERS, ...customUsers];
  };

  const saveCustomUser = (newUser: User) => {
    const saved = localStorage.getItem('transitops_custom_users');
    const customUsers = saved ? JSON.parse(saved) : [];
    customUsers.push(newUser);
    localStorage.setItem('transitops_custom_users', JSON.stringify(customUsers));
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!loginEmail.trim() || !loginPassword) {
      setErrorMsg('Please fill out all fields.');
      return;
    }

    const accounts = getAccounts();
    const matched = accounts.find(
      u => u.email.toLowerCase() === loginEmail.trim().toLowerCase()
    );

    if (matched) {
      setSuccessMsg(`Welcome back, ${matched.name}! Initializing secure dashboard session...`);
      setTimeout(() => {
        onLoginSuccess(matched);
      }, 1000);
    } else {
      setErrorMsg('Invalid email or password. Hint: Try using the tester autofill buttons below or any registered account.');
    }
  };

  const handleSignupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!signupName.trim() || !signupEmail.trim() || !signupPassword) {
      setErrorMsg('Please fill out all registration fields.');
      return;
    }

    const accounts = getAccounts();
    const emailExists = accounts.some(
      u => u.email.toLowerCase() === signupEmail.trim().toLowerCase()
    );

    if (emailExists) {
      setErrorMsg('An account with this email address already exists.');
      return;
    }

    const newUser: User = {
      id: `u_custom_${Date.now()}`,
      name: signupName.trim(),
      email: signupEmail.trim().toLowerCase(),
      role: signupRole
    };

    saveCustomUser(newUser);
    setSuccessMsg(`Account created successfully! Welcome to TransitOps, ${newUser.name}.`);
    
    setTimeout(() => {
      onLoginSuccess(newUser);
    }, 1200);
  };

  const handleAutofill = (demoUser: User) => {
    setLoginEmail(demoUser.email);
    setLoginPassword('••••••••'); // Mock password
    setErrorMsg('');
    setSuccessMsg(`Autofilled credentials for ${demoUser.role}. Logging in...`);
    
    setTimeout(() => {
      onLoginSuccess(demoUser);
    }, 800);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0c10] px-4 py-12 font-sans select-none relative overflow-hidden">
      {/* Background visual styling */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/3 right-1/4 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-md w-full space-y-6 z-10">
        {/* BRANDING SECTION */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 bg-blue-600 rounded-xl items-center justify-center font-extrabold text-white text-xl italic shadow-xl shadow-blue-600/20">
            T
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white font-sans">
            TransitOps<span className="text-blue-500">.</span>
          </h1>
          <p className="text-xs text-slate-400 font-mono tracking-widest uppercase">
            Smart Transport Operations Platform
          </p>
        </div>

        {/* CORE FORM CONTAINER */}
        <div className="bg-[#0f1117] rounded-xl border border-slate-800 p-6 md:p-8 shadow-2xl space-y-6">
          {/* TABS SELECTOR */}
          <div className="flex border-b border-slate-800 pb-0.5">
            <button
              onClick={() => {
                setIsLogin(true);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 pb-3 text-xs font-bold uppercase tracking-wider font-mono border-b-2 transition-all cursor-pointer ${
                isLogin 
                  ? 'border-blue-500 text-blue-400' 
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setIsLogin(false);
                setErrorMsg('');
                setSuccessMsg('');
              }}
              className={`flex-1 pb-3 text-xs font-bold uppercase tracking-wider font-mono border-b-2 transition-all cursor-pointer ${
                !isLogin 
                  ? 'border-blue-500 text-blue-400' 
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              Register / Sign Up
            </button>
          </div>

          {/* NOTIFICATION MESSAGES */}
          {errorMsg && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-lg flex gap-2 items-center leading-relaxed">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs rounded-lg flex gap-2 items-center leading-relaxed">
              <UserCheck className="w-4 h-4 shrink-0 text-emerald-500 animate-pulse" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* DYNAMIC FORM */}
          {isLogin ? (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] text-slate-500 font-mono mb-1.5 uppercase tracking-wider">
                  Operational Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    placeholder="e.g. manager@transitops.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-[#0a0c10] border border-slate-800 text-slate-200 text-xs rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 font-mono mb-1.5 uppercase tracking-wider">
                  Access Password
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-2.5 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-[#0a0c10] border border-slate-800 text-slate-200 text-xs rounded-lg pl-10 pr-4 py-2.5 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold uppercase tracking-wider font-mono rounded-lg shadow-lg hover:shadow-blue-500/10 hover:scale-101 transition-all cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                Sign In to Platform
              </button>
            </form>
          ) : (
            <form onSubmit={handleSignupSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] text-slate-500 font-mono mb-1.5 uppercase tracking-wider">
                  Full Name / Callsign
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Captain Miller"
                  value={signupName}
                  onChange={(e) => setSignupName(e.target.value)}
                  className="w-full bg-[#0a0c10] border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-500 font-mono mb-1.5 uppercase tracking-wider">
                  Corporate Email
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. miller@transitops.com"
                  value={signupEmail}
                  onChange={(e) => setSignupEmail(e.target.value)}
                  className="w-full bg-[#0a0c10] border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 transition-colors"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-500 font-mono mb-1.5 uppercase tracking-wider">
                    Role Designation
                  </label>
                  <select
                    value={signupRole}
                    onChange={(e) => setSignupRole(e.target.value as Role)}
                    className="w-full bg-[#0a0c10] border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 transition-colors"
                  >
                    <option value="Fleet Manager">Fleet Manager</option>
                    <option value="Driver">Driver</option>
                    <option value="Safety Officer">Safety Officer</option>
                    <option value="Financial Analyst">Financial Analyst</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-500 font-mono mb-1.5 uppercase tracking-wider">
                    Secure Password
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    className="w-full bg-[#0a0c10] border border-slate-800 text-slate-200 text-xs rounded-lg px-3 py-2.5 focus:outline-none focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold uppercase tracking-wider font-mono rounded-lg shadow-lg hover:shadow-emerald-500/10 hover:scale-101 transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                Register New Profile
              </button>
            </form>
          )}

          {/* QUICK DEMO USER SELECTOR - Only visible on Login */}
          {isLogin && (
            <div className="pt-4 border-t border-slate-800/60 space-y-3">
              <div className="flex items-center gap-1 text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                <Info className="w-3.5 h-3.5 text-blue-500" />
                <span>Tester Quick-Login Profiles</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {DEMO_USERS.map((user) => (
                  <button
                    key={user.id}
                    onClick={() => handleAutofill(user)}
                    className="p-2.5 text-left bg-[#161920]/40 hover:bg-[#161920] border border-slate-800 hover:border-slate-700 rounded-lg text-[11px] transition-all cursor-pointer group"
                  >
                    <div className="font-bold text-slate-300 group-hover:text-blue-400 truncate">{user.name}</div>
                    <div className="text-[9px] text-slate-500 font-mono tracking-wide uppercase mt-0.5">{user.role}</div>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
