import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  Mail, 
  AlertTriangle, 
  ShieldCheck, 
  ShieldAlert, 
  Phone, 
  Check, 
  X,
  Info
} from 'lucide-react';
import { Driver } from '../types';

interface DriverManagementViewProps {
  drivers: Driver[];
  onAddDriver: (driver: Omit<Driver, 'id'>) => void;
  onUpdateDriver: (driver: Driver) => void;
  onDeleteDriver: (id: string) => void;
  canModify: boolean; // RBAC Check (Safety Officer / Fleet Manager)
}

export default function DriverManagementView({
  drivers,
  onAddDriver,
  onUpdateDriver,
  onDeleteDriver,
  canModify
}: DriverManagementViewProps) {
  // Search & Filters state
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');

  // Modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [notifyingDriver, setNotifyingDriver] = useState<Driver | null>(null);

  // Form fields state
  const [driverName, setDriverName] = useState('');
  const [licenseNum, setLicenseNum] = useState('');
  const [licenseCat, setLicenseCat] = useState('Class A CDL');
  const [licenseExp, setLicenseExp] = useState('');
  const [contactNum, setContactNum] = useState('');
  const [safetyScore, setSafetyScore] = useState('100');
  const [driverStatus, setDriverStatus] = useState<'Available' | 'On Trip' | 'Off Duty' | 'Suspended'>('Available');
  const [region, setRegion] = useState<'North' | 'South' | 'East' | 'West'>('North');
  const [editDriverId, setEditDriverId] = useState('');

  // Messages state
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const clearMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleOpenAdd = () => {
    clearMessages();
    setDriverName('');
    setLicenseNum('');
    setLicenseCat('Class A CDL');
    setLicenseExp('');
    setContactNum('');
    setSafetyScore('100');
    setDriverStatus('Available');
    setRegion('North');
    setShowAddModal(true);
  };

  const handleOpenEdit = (d: Driver) => {
    clearMessages();
    setEditDriverId(d.id);
    setDriverName(d.name);
    setLicenseNum(d.licenseNumber);
    setLicenseCat(d.licenseCategory);
    setLicenseExp(d.licenseExpiryDate);
    setContactNum(d.contactNumber);
    setSafetyScore(d.safetyScore.toString());
    setDriverStatus(d.status);
    setRegion(d.region);
    setShowEditModal(true);
  };

  const submitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!driverName.trim() || !licenseNum.trim() || !licenseExp || !contactNum.trim() || !safetyScore) {
      setErrorMsg('Please fill out all fields.');
      return;
    }

    onAddDriver({
      name: driverName.trim(),
      licenseNumber: licenseNum.trim(),
      licenseCategory: licenseCat,
      licenseExpiryDate: licenseExp,
      contactNumber: contactNum.trim(),
      safetyScore: Math.min(100, Math.max(0, parseInt(safetyScore) || 0)),
      status: driverStatus,
      region
    });

    setSuccessMsg(`Driver ${driverName} registered successfully!`);
    setTimeout(() => {
      setShowAddModal(false);
      clearMessages();
    }, 1500);
  };

  const submitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!driverName.trim() || !licenseNum.trim() || !licenseExp || !contactNum.trim() || !safetyScore) {
      setErrorMsg('Please fill out all fields.');
      return;
    }

    onUpdateDriver({
      id: editDriverId,
      name: driverName.trim(),
      licenseNumber: licenseNum.trim(),
      licenseCategory: licenseCat,
      licenseExpiryDate: licenseExp,
      contactNumber: contactNum.trim(),
      safetyScore: Math.min(100, Math.max(0, parseInt(safetyScore) || 0)),
      status: driverStatus,
      region
    });

    setSuccessMsg(`Driver updated successfully!`);
    setTimeout(() => {
      setShowEditModal(false);
      clearMessages();
    }, 1500);
  };

  const handleSendReminder = (d: Driver) => {
    setNotifyingDriver(d);
    setTimeout(() => {
      setNotifyingDriver(null);
      alert(`Compliance Reminder Dispatch Successful!\nAn official email has been sent to ${d.name} (${d.contactNumber}) requesting CDL license renewal updates.`);
    }, 1500);
  };

  // Filter & sort drivers
  const filteredDrivers = drivers.filter(d => {
    const matchSearch = d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                        d.licenseNumber.toLowerCase().includes(searchTerm.toLowerCase());
    const matchStatus = statusFilter === 'All' || d.status === statusFilter;
    const matchRegion = regionFilter === 'All' || d.region === regionFilter;
    return matchSearch && matchStatus && matchRegion;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Driver Management
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Monitor operator profiles, license compliance, safety scores, and active logs.
          </p>
        </div>

        {canModify && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-mono font-bold bg-blue-600 hover:bg-blue-500 text-white rounded shadow hover:scale-101 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Driver
          </button>
        )}
      </div>

      {/* FILTERS */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search drivers by name or CDL license..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2 text-xs rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="On Trip">On Trip</option>
            <option value="Off Duty">Off Duty</option>
            <option value="Suspended">Suspended</option>
          </select>

          {/* Region Filter */}
          <select
            value={regionFilter}
            onChange={(e) => setRegionFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none"
          >
            <option value="All">All Regions</option>
            <option value="North">North</option>
            <option value="South">South</option>
            <option value="East">East</option>
            <option value="West">West</option>
          </select>
        </div>
      </div>

      {/* DRIVERS PROFILE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
        {filteredDrivers.map((d) => {
          // Check if license is expired based on current local time: July 12, 2026
          const isExpired = new Date(d.licenseExpiryDate) < new Date('2026-07-12');
          const isSafetyWarning = d.safetyScore < 75;

          return (
            <div 
              key={d.id} 
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all flex flex-col md:flex-row gap-5"
            >
              {/* Profile Avatar & Safety Score Column */}
              <div className="flex flex-row md:flex-col items-center justify-between md:justify-center p-4 bg-slate-50 dark:bg-slate-950/60 rounded-xl shrink-0 gap-3 md:w-36">
                <div className="relative">
                  <div className="w-14 h-14 rounded-full bg-slate-800 border-2 border-slate-700 text-slate-200 font-bold flex items-center justify-center text-lg select-none">
                    {d.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <div className={`absolute bottom-0 right-0 w-3.5 h-3.5 rounded-full border-2 border-white dark:border-slate-900 ${
                    d.status === 'Available'
                      ? 'bg-emerald-500'
                      : d.status === 'On Trip'
                        ? 'bg-blue-500'
                        : d.status === 'Off Duty'
                          ? 'bg-slate-500'
                          : 'bg-rose-500'
                  }`} />
                </div>

                <div className="text-center">
                  <div className="flex items-center gap-1 justify-center">
                    {isSafetyWarning ? (
                      <ShieldAlert className="w-4 h-4 text-rose-500" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-emerald-500" />
                    )}
                    <span className="text-xs font-mono text-slate-400">Safety Score</span>
                  </div>
                  <p className={`text-xl font-extrabold mt-0.5 ${
                    isSafetyWarning ? 'text-rose-500' : 'text-slate-900 dark:text-white'
                  }`}>
                    {d.safetyScore}/100
                  </p>
                </div>
              </div>

              {/* Main Driver Details Column */}
              <div className="flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 dark:text-white">{d.name}</h3>
                      <p className="text-[10px] text-slate-400 font-mono mt-0.5">{d.region} Region &bull; {d.licenseCategory}</p>
                    </div>
                    <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
                      d.status === 'Available'
                        ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                        : d.status === 'On Trip'
                          ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                          : d.status === 'Off Duty'
                            ? 'bg-slate-500/10 text-slate-600 dark:text-slate-400'
                            : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                    }`}>
                      {d.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mt-3 pt-3 border-t border-slate-50 dark:border-slate-800 text-xs">
                    <div>
                      <span className="text-slate-400 font-mono text-[9px] block uppercase">CDL License</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{d.licenseNumber}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-mono text-[9px] block uppercase">License Expiry</span>
                      <span className={`font-semibold inline-flex items-center gap-1 ${
                        isExpired ? 'text-rose-500' : 'text-slate-800 dark:text-slate-200'
                      }`}>
                        {d.licenseExpiryDate}
                        {isExpired && <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-pulse" title="Expired License!" />}
                      </span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-slate-400 font-mono text-[9px] block uppercase">Contact Details</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mt-0.5">
                        <Phone className="w-3 h-3 text-slate-400" />
                        {d.contactNumber}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Operations & Reminders Action Bar */}
                <div className="pt-3 border-t border-slate-50 dark:border-slate-800/60 flex items-center gap-2">
                  {isExpired && (
                    <button
                      onClick={() => handleSendReminder(d)}
                      disabled={notifyingDriver?.id === d.id}
                      className="flex items-center gap-1.5 px-3 py-1 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg shadow-sm disabled:opacity-50 transition-all cursor-pointer"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      {notifyingDriver?.id === d.id ? 'Sending...' : 'Send Expired Reminder'}
                    </button>
                  )}

                  {canModify && (
                    <>
                      <button
                        onClick={() => handleOpenEdit(d)}
                        title="Edit Driver profile"
                        className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      
                      <button
                        onClick={() => {
                          if (confirm(`Are you sure you want to remove driver profile for ${d.name}?`)) {
                            onDeleteDriver(d.id);
                          }
                        }}
                        title="Delete profile"
                        className="p-1.5 rounded ml-auto bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-500 border border-rose-500/15 transition-all cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}

        {filteredDrivers.length === 0 && (
          <div className="col-span-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center rounded-xl">
            <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No driver profiles match filter.</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Adjust search parameters or log a new operator.</p>
          </div>
        )}
      </div>

      {/* --- ADD DRIVER MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Register Fleet Driver</h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-100 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex gap-2 items-center font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs flex gap-2 items-center font-medium">
                <Check className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={submitAdd} className="space-y-3.5">
              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Driver Full Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Alex Mercer"
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">License Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. DL-ALEX99"
                    value={licenseNum}
                    onChange={(e) => setLicenseNum(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">License Class *</label>
                  <select
                    value={licenseCat}
                    onChange={(e) => setLicenseCat(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  >
                    <option value="Class A CDL">Class A CDL</option>
                    <option value="Class B CDL">Class B CDL</option>
                    <option value="Class C Standard">Class C Standard</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">License Expiry *</label>
                  <input
                    type="date"
                    required
                    value={licenseExp}
                    onChange={(e) => setLicenseExp(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Safety Score (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    placeholder="e.g. 95"
                    value={safetyScore}
                    onChange={(e) => setSafetyScore(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Contact Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +1 (555) 777-1212"
                    value={contactNum}
                    onChange={(e) => setContactNum(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Assign Region *</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  >
                    <option value="North">North</option>
                    <option value="South">South</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Initial Status *</label>
                <select
                  value={driverStatus}
                  onChange={(e) => setDriverStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="Off Duty">Off Duty</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs shadow hover:scale-101 transition-all cursor-pointer mt-4"
              >
                Register Professional Driver
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT DRIVER MODAL --- */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Modify Driver Profile</h3>
              <button onClick={() => setShowEditModal(false)} className="text-slate-400 hover:text-slate-100 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-xs flex gap-2 items-center font-medium">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}
            {successMsg && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 text-xs flex gap-2 items-center font-medium">
                <Check className="w-4 h-4 shrink-0" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={submitEdit} className="space-y-3.5">
              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Driver Name *</label>
                <input
                  type="text"
                  required
                  value={driverName}
                  onChange={(e) => setDriverName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">License Number *</label>
                  <input
                    type="text"
                    required
                    value={licenseNum}
                    onChange={(e) => setLicenseNum(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">License Class *</label>
                  <select
                    value={licenseCat}
                    onChange={(e) => setLicenseCat(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  >
                    <option value="Class A CDL">Class A CDL</option>
                    <option value="Class B CDL">Class B CDL</option>
                    <option value="Class C Standard">Class C Standard</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">License Expiry *</label>
                  <input
                    type="date"
                    required
                    value={licenseExp}
                    onChange={(e) => setLicenseExp(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Safety Score (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={safetyScore}
                    onChange={(e) => setSafetyScore(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Contact Number *</label>
                  <input
                    type="text"
                    required
                    value={contactNum}
                    onChange={(e) => setContactNum(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Region *</label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  >
                    <option value="North">North</option>
                    <option value="South">South</option>
                    <option value="East">East</option>
                    <option value="West">West</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Status</label>
                <select
                  value={driverStatus}
                  onChange={(e) => setDriverStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="Off Duty">Off Duty</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs shadow hover:scale-101 transition-all cursor-pointer mt-4"
              >
                Save Driver Details
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
