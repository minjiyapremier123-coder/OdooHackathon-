import React, { useState } from 'react';
import { 
  Plus, 
  Search, 
  Trash2, 
  Edit, 
  SlidersHorizontal, 
  Eye, 
  FileText, 
  Upload, 
  Wrench, 
  Check, 
  X,
  AlertTriangle,
  Info
} from 'lucide-react';
import { Vehicle, VehicleDocument } from '../types';

interface VehicleRegistryViewProps {
  vehicles: Vehicle[];
  onAddVehicle: (vehicle: Omit<Vehicle, 'id' | 'documents'>) => { success: boolean; error?: string };
  onUpdateVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (id: string) => void;
  onAddDocument: (vehicleId: string, doc: Omit<VehicleDocument, 'id'>) => void;
  onDeleteDocument: (vehicleId: string, docId: string) => void;
  onSendToMaintenance: (vehicleId: string, description: string, cost: number) => void;
  canModify: boolean; // RBAC Check
}

export default function VehicleRegistryView({
  vehicles,
  onAddVehicle,
  onUpdateVehicle,
  onDeleteVehicle,
  onAddDocument,
  onDeleteDocument,
  onSendToMaintenance,
  canModify
}: VehicleRegistryViewProps) {
  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'reg' | 'capacity' | 'odometer' | 'cost'>('reg');

  // Form modals state
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDocsModal, setShowDocsModal] = useState<Vehicle | null>(null);
  const [showShopModal, setShowShopModal] = useState<Vehicle | null>(null);

  // Form Fields
  const [regNum, setRegNum] = useState('');
  const [modelName, setModelName] = useState('');
  const [vehicleType, setVehicleType] = useState<'Truck' | 'Van' | 'Sedan' | 'Bus' | 'Reefer'>('Truck');
  const [maxCapacity, setMaxCapacity] = useState('');
  const [odometer, setOdometer] = useState('');
  const [acqCost, setAcqCost] = useState('');
  const [region, setRegion] = useState<'North' | 'South' | 'East' | 'West'>('North');
  const [vehicleStatus, setVehicleStatus] = useState<'Available' | 'On Trip' | 'In Shop' | 'Retired'>('Available');
  const [editVehicleId, setEditVehicleId] = useState('');
  
  // Doc Fields
  const [docName, setDocName] = useState('');
  const [docExpiry, setDocExpiry] = useState('');

  // Shop Fields
  const [shopDesc, setShopDesc] = useState('Routine Service Checkup');
  const [shopCost, setShopCost] = useState('150');

  // Error/Success Notification
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  const clearMessages = () => {
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleOpenAdd = () => {
    clearMessages();
    setRegNum('');
    setModelName('');
    setVehicleType('Truck');
    setMaxCapacity('');
    setOdometer('');
    setAcqCost('');
    setRegion('North');
    setVehicleStatus('Available');
    setShowAddModal(true);
  };

  const handleOpenEdit = (v: Vehicle) => {
    clearMessages();
    setEditVehicleId(v.id);
    setRegNum(v.registrationNumber);
    setModelName(v.name);
    setVehicleType(v.type);
    setMaxCapacity(v.maxLoadCapacity.toString());
    setOdometer(v.odometer.toString());
    setAcqCost(v.acquisitionCost.toString());
    setRegion(v.region);
    setVehicleStatus(v.status);
    setShowEditModal(true);
  };

  const submitAdd = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!regNum.trim() || !modelName.trim() || !maxCapacity || !odometer || !acqCost) {
      setErrorMsg('Please fill out all fields.');
      return;
    }

    const res = onAddVehicle({
      registrationNumber: regNum.trim(),
      name: modelName.trim(),
      type: vehicleType,
      maxLoadCapacity: parseInt(maxCapacity),
      odometer: parseInt(odometer),
      acquisitionCost: parseFloat(acqCost),
      status: vehicleStatus,
      region
    });

    if (res.success) {
      setSuccessMsg(`Vehicle ${regNum} successfully registered!`);
      setTimeout(() => {
        setShowAddModal(false);
        clearMessages();
      }, 1500);
    } else {
      setErrorMsg(res.error || 'Failed to register vehicle.');
    }
  };

  const submitEdit = (e: React.FormEvent) => {
    e.preventDefault();
    clearMessages();

    if (!regNum.trim() || !modelName.trim() || !maxCapacity || !odometer || !acqCost) {
      setErrorMsg('Please fill out all fields.');
      return;
    }

    // Check unique on edit if registration changed
    const target = vehicles.find(v => v.id === editVehicleId);
    if (target && target.registrationNumber !== regNum.trim()) {
      const exists = vehicles.some(v => v.registrationNumber.toLowerCase() === regNum.trim().toLowerCase());
      if (exists) {
        setErrorMsg(`Vehicle with registration number ${regNum} already exists.`);
        return;
      }
    }

    onUpdateVehicle({
      id: editVehicleId,
      registrationNumber: regNum.trim(),
      name: modelName.trim(),
      type: vehicleType,
      maxLoadCapacity: parseInt(maxCapacity),
      odometer: parseInt(odometer),
      acquisitionCost: parseFloat(acqCost),
      status: vehicleStatus,
      region,
      documents: target?.documents || []
    });

    setSuccessMsg('Vehicle updated successfully.');
    setTimeout(() => {
      setShowEditModal(false);
      clearMessages();
    }, 1500);
  };

  const submitAddDoc = (e: React.FormEvent) => {
    e.preventDefault();
    if (!docName.trim() || !docExpiry) return;

    if (showDocsModal) {
      onAddDocument(showDocsModal.id, {
        name: docName.trim(),
        expiryDate: docExpiry,
        fileName: `${docName.toLowerCase().replace(/[^a-z0-9]/g, '_')}.pdf`,
        fileSize: '1.5 MB'
      });
      // Refresh local view
      const updatedVehicle = vehicles.find(v => v.id === showDocsModal.id);
      if (updatedVehicle) {
        setShowDocsModal(updatedVehicle);
      }
      setDocName('');
      setDocExpiry('');
    }
  };

  const submitSendToShop = (e: React.FormEvent) => {
    e.preventDefault();
    if (showShopModal) {
      onSendToMaintenance(showShopModal.id, shopDesc, parseFloat(shopCost) || 0);
      setShowShopModal(null);
    }
  };

  // Filter & Sort Logic
  const filteredVehicles = vehicles
    .filter(v => {
      const matchSearch = v.registrationNumber.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          v.name.toLowerCase().includes(searchTerm.toLowerCase());
      const matchType = typeFilter === 'All' || v.type === typeFilter;
      const matchStatus = statusFilter === 'All' || v.status === statusFilter;
      return matchSearch && matchType && matchStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'reg') return a.registrationNumber.localeCompare(b.registrationNumber);
      if (sortBy === 'capacity') return b.maxLoadCapacity - a.maxLoadCapacity;
      if (sortBy === 'odometer') return b.odometer - a.odometer;
      if (sortBy === 'cost') return b.acquisitionCost - a.acquisitionCost;
      return 0;
    });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            Vehicle Registry
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Maintain your logistics assets, record capabilities, and audit documentation logs.
          </p>
        </div>

        {canModify && (
          <button
            onClick={handleOpenAdd}
            className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-mono font-bold bg-blue-600 hover:bg-blue-500 text-white rounded shadow hover:scale-101 transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Vehicle
          </button>
        )}
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="bg-white dark:bg-slate-900 rounded-xl p-4 border border-slate-100 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-stretch md:items-center gap-4 justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by registration number or model..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 pl-10 pr-4 py-2 text-xs rounded-lg text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-1 focus:ring-emerald-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none"
          >
            <option value="All">All Types</option>
            <option value="Truck">Truck</option>
            <option value="Van">Van</option>
            <option value="Sedan">Sedan</option>
            <option value="Bus">Bus</option>
            <option value="Reefer">Reefer</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 text-xs rounded-lg px-3 py-2 focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="On Trip">On Trip</option>
            <option value="In Shop">In Shop</option>
            <option value="Retired">Retired</option>
          </select>

          {/* Sort selection */}
          <div className="flex items-center gap-1 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-2 py-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-transparent border-none text-slate-700 dark:text-slate-300 text-xs focus:outline-none cursor-pointer"
            >
              <option value="reg">Reg. Number</option>
              <option value="capacity">Max Capacity</option>
              <option value="odometer">Odometer</option>
              <option value="cost">Acquisition Cost</option>
            </select>
          </div>
        </div>
      </div>

      {/* MAIN VEHICLE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredVehicles.map((v) => {
          const expiredDocsCount = v.documents.filter(doc => new Date(doc.expiryDate) < new Date('2026-07-12')).length;
          
          return (
            <div 
              key={v.id} 
              className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 p-5 shadow-sm hover:shadow-md transition-all flex flex-col justify-between group relative overflow-hidden"
            >
              {/* Card Header */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="font-mono text-xs text-slate-400 uppercase font-semibold tracking-wider">
                    {v.type} &bull; {v.region} Region
                  </span>
                  <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-semibold tracking-wide ${
                    v.status === 'Available'
                      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                      : v.status === 'On Trip'
                        ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400'
                        : v.status === 'In Shop'
                          ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                  }`}>
                    {v.status}
                  </span>
                </div>

                <h3 className="text-lg font-bold text-slate-900 dark:text-white tracking-tight group-hover:text-blue-500 transition-colors">
                  {v.name}
                </h3>
                <p className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-300 mt-0.5">
                  ID: {v.registrationNumber}
                </p>

                {/* Vehicle Specs Grid */}
                <div className="grid grid-cols-2 gap-x-4 gap-y-2.5 mt-4 pt-4 border-t border-slate-50 dark:border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] block uppercase">Max Load Limit</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{v.maxLoadCapacity.toLocaleString()} kg</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] block uppercase">Odometer</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{v.odometer.toLocaleString()} km</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] block uppercase">Acquisition Cost</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">₹{v.acquisitionCost.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-mono text-[10px] block uppercase">Documents</span>
                    <button 
                      onClick={() => setShowDocsModal(v)}
                      className="font-semibold text-blue-500 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      {v.documents.length} Logged
                      {expiredDocsCount > 0 && (
                        <AlertTriangle className="w-3 h-3 text-amber-500 animate-bounce" title="Expired Documents!" />
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Action row at bottom */}
              <div className="mt-6 pt-4 border-t border-slate-50 dark:border-slate-800 flex items-center gap-2">
                {canModify && (
                  <>
                    <button
                      onClick={() => handleOpenEdit(v)}
                      title="Edit Vehicle Specs"
                      className="p-1.5 rounded bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white transition-colors cursor-pointer"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>

                    {v.status === 'Available' && (
                      <button
                        onClick={() => setShowShopModal(v)}
                        title="Send Vehicle to Shop (Triggers Maintenance Mode)"
                        className="flex items-center gap-1 px-2.5 py-1 text-xs font-semibold rounded bg-amber-500/10 hover:bg-amber-500 text-amber-600 dark:text-amber-400 hover:text-slate-950 border border-amber-500/20 transition-all cursor-pointer"
                      >
                        <Wrench className="w-3 h-3" />
                        Send to Shop
                      </button>
                    )}

                    <button
                      onClick={() => {
                        if (confirm(`Are you sure you want to retire and remove vehicle ${v.registrationNumber}?`)) {
                          onDeleteVehicle(v.id);
                        }
                      }}
                      title="Delete / Retire Asset"
                      className="p-1.5 rounded ml-auto bg-rose-500/10 hover:bg-rose-500 hover:text-white text-rose-500 border border-rose-500/15 transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
                {!canModify && (
                  <span className="text-[10px] text-slate-400 italic">
                    Read-only (Sign in as Fleet Manager to edit)
                  </span>
                )}
              </div>
            </div>
          );
        })}

        {filteredVehicles.length === 0 && (
          <div className="col-span-full bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-12 text-center rounded-xl">
            <Info className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">No vehicles match filters.</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Adjust search parameters or register a new vehicle.</p>
          </div>
        )}
      </div>

      {/* --- ADD VEHICLE MODAL --- */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Register Fleet Vehicle</h3>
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
                <Check className="w-4 h-4 shrink-0 animate-bounce" />
                <span>{successMsg}</span>
              </div>
            )}

            <form onSubmit={submitAdd} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Reg. Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Van-05"
                    value={regNum}
                    onChange={(e) => setRegNum(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none focus:border-emerald-500"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Vehicle Class *</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  >
                    <option value="Truck">Truck</option>
                    <option value="Van">Van</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Bus">Bus</option>
                    <option value="Reefer">Reefer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Model / Brand Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dodge Ram ProMaster Cargo"
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Max Load limit (kg) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 500"
                    value={maxCapacity}
                    onChange={(e) => setMaxCapacity(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Initial Odometer (km) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 12000"
                    value={odometer}
                    onChange={(e) => setOdometer(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Acquisition Cost (₹) *</label>
                  <input
                    type="number"
                    required
                    placeholder="e.g. 35000"
                    value={acqCost}
                    onChange={(e) => setAcqCost(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Operating Region *</label>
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
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Startup Status *</label>
                <select
                  value={vehicleStatus}
                  onChange={(e) => setVehicleStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="In Shop">In Shop</option>
                  <option value="Retired">Retired</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs shadow hover:scale-101 transition-all cursor-pointer mt-4"
              >
                Register Fleet Asset
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- EDIT VEHICLE MODAL --- */}
      {showEditModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Modify Vehicle Registry</h3>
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
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Reg. Number *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Van-05"
                    value={regNum}
                    onChange={(e) => setRegNum(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Vehicle Class *</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  >
                    <option value="Truck">Truck</option>
                    <option value="Van">Van</option>
                    <option value="Sedan">Sedan</option>
                    <option value="Bus">Bus</option>
                    <option value="Reefer">Reefer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Model / Brand Name *</label>
                <input
                  type="text"
                  required
                  value={modelName}
                  onChange={(e) => setModelName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Max Load limit (kg)</label>
                  <input
                    type="number"
                    required
                    value={maxCapacity}
                    onChange={(e) => setMaxCapacity(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Odometer (km)</label>
                  <input
                    type="number"
                    required
                    value={odometer}
                    onChange={(e) => setOdometer(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Acquisition Cost (₹)</label>
                  <input
                    type="number"
                    required
                    value={acqCost}
                    onChange={(e) => setAcqCost(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Operating Region *</label>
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
                  value={vehicleStatus}
                  onChange={(e) => setVehicleStatus(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                >
                  <option value="Available">Available</option>
                  <option value="On Trip">On Trip</option>
                  <option value="In Shop">In Shop</option>
                  <option value="Retired">Retired</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs shadow hover:scale-101 transition-all cursor-pointer mt-4"
              >
                Save Specs Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- MOCK DOCUMENT MANAGEMENT MODAL (Bonus Feature!) --- */}
      {showDocsModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-lg w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Vehicle Documents</h3>
                <p className="text-[10px] text-slate-400">{showDocsModal.name} ({showDocsModal.registrationNumber})</p>
              </div>
              <button onClick={() => setShowDocsModal(null)} className="text-slate-400 hover:text-slate-100 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Expiring Docs Warnings */}
            {showDocsModal.documents.some(d => new Date(d.expiryDate) < new Date('2026-07-12')) && (
              <div className="p-2 bg-amber-500/15 border border-amber-500/20 text-amber-500 text-[11px] rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>One or more documents have expired and require renewal logs!</span>
              </div>
            )}

            {/* Existing Documents List */}
            <div className="space-y-2">
              <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono uppercase tracking-wider">Active Logs</h4>
              {showDocsModal.documents.length === 0 ? (
                <p className="text-xs text-slate-400 italic py-3 text-center border border-dashed border-slate-700 rounded-lg">No documents loaded yet.</p>
              ) : (
                <div className="space-y-1.5 max-h-40 overflow-y-auto">
                  {showDocsModal.documents.map((doc) => {
                    const expired = new Date(doc.expiryDate) < new Date('2026-07-12');
                    return (
                      <div key={doc.id} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-800 rounded-lg text-xs">
                        <div className="flex items-center gap-2">
                          <FileText className={`w-4 h-4 ${expired ? 'text-amber-500' : 'text-emerald-500'}`} />
                          <div>
                            <p className="font-semibold text-slate-800 dark:text-slate-200">{doc.name}</p>
                            <p className="text-[10px] text-slate-400 font-mono">{doc.fileName} &bull; {doc.fileSize}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className={`text-[10px] font-mono ${expired ? 'text-rose-500 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded' : 'text-slate-400'}`}>
                            Exp: {doc.expiryDate}
                          </span>
                          {canModify && (
                            <button
                              onClick={() => {
                                onDeleteDocument(showDocsModal.id, doc.id);
                                // Local sync helper
                                setShowDocsModal({
                                  ...showDocsModal,
                                  documents: showDocsModal.documents.filter(d => d.id !== doc.id)
                                });
                              }}
                              className="text-slate-400 hover:text-rose-400 transition-colors cursor-pointer"
                              title="Delete Document"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Upload Document Form */}
            {canModify && (
              <form onSubmit={submitAddDoc} className="pt-4 border-t border-slate-50 dark:border-slate-800 space-y-3">
                <h4 className="text-xs font-semibold text-slate-700 dark:text-slate-300 font-mono uppercase tracking-wider">Log New Document</h4>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[9px] text-slate-400 uppercase">Document Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Annual Permit"
                      value={docName}
                      onChange={(e) => setDocName(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] text-slate-400 uppercase">Expiry Date</label>
                    <input
                      type="date"
                      required
                      value={docExpiry}
                      onChange={(e) => setDocExpiry(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-1.5 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 p-3 bg-slate-100 dark:bg-slate-900 border border-dashed border-slate-300 dark:border-slate-800 rounded-lg text-xs text-slate-400 justify-center">
                  <Upload className="w-4 h-4 text-slate-400" />
                  <span>Support Drag & Drop or click to attach files (Mocked)</span>
                </div>

                <button
                  type="submit"
                  className="w-full py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg text-xs hover:scale-101 transition-all cursor-pointer"
                >
                  Upload & Register Document
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* --- QUICK TO Maintenance SHOP MODAL --- */}
      {showShopModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Send to Maintenance Shop</h3>
                <p className="text-[10px] text-slate-400">This will change {showShopModal.registrationNumber} status to &quot;In Shop&quot;.</p>
              </div>
              <button onClick={() => setShowShopModal(null)} className="text-slate-400 hover:text-slate-100 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submitSendToShop} className="space-y-4">
              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Maintenance Description</label>
                <input
                  type="text"
                  required
                  value={shopDesc}
                  onChange={(e) => setShopDesc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Estimated Cost (₹)</label>
                <input
                  type="number"
                  required
                  value={shopCost}
                  onChange={(e) => setShopCost(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2 focus:outline-none"
                />
              </div>

              <div className="p-3 bg-amber-500/10 text-amber-500 rounded-lg text-xs leading-relaxed">
                <strong>Business Rule Trigger:</strong> Moving this vehicle to shop removes it from the Driver&apos;s trip planner dispatch pool instantly.
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowShopModal(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-500 hover:text-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-bold bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-lg shadow-sm hover:scale-102 transition-all cursor-pointer"
                >
                  Confirm Shop Dispatch
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
