import React, { useState } from 'react';
import { 
  Plus, 
  Fuel, 
  Coins, 
  DollarSign, 
  TrendingUp, 
  Truck, 
  Calendar, 
  PlusCircle, 
  Check, 
  X, 
  Trash2,
  Info
} from 'lucide-react';
import { FuelLog, Expense, Vehicle, MaintenanceLog } from '../types';

interface ExpenseTrackerViewProps {
  fuelLogs: FuelLog[];
  expenses: Expense[];
  vehicles: Vehicle[];
  maintenanceLogs: MaintenanceLog[];
  onAddFuelLog: (log: Omit<FuelLog, 'id'>) => void;
  onAddExpense: (exp: Omit<Expense, 'id'>) => void;
  onDeleteFuelLog: (id: string) => void;
  onDeleteExpense: (id: string) => void;
  canModify: boolean; // Fleet Manager / Financial Analyst check
}

export default function ExpenseTrackerView({
  fuelLogs,
  expenses,
  vehicles,
  maintenanceLogs,
  onAddFuelLog,
  onAddExpense,
  onDeleteFuelLog,
  onDeleteExpense,
  canModify
}: ExpenseTrackerViewProps) {
  const [showFuelModal, setShowFuelModal] = useState(false);
  const [showExpenseModal, setShowExpenseModal] = useState(false);

  // Fuel Form State
  const [fuelVehicleId, setFuelVehicleId] = useState('');
  const [fuelLiters, setFuelLiters] = useState('');
  const [fuelCost, setFuelCost] = useState('');
  const [fuelOdometer, setFuelOdometer] = useState('');
  const [fuelDate, setFuelDate] = useState('2026-07-12');

  // Expense Form State
  const [expVehicleId, setExpVehicleId] = useState('');
  const [expType, setExpType] = useState<'Toll' | 'Permit' | 'Insurance' | 'Other'>('Toll');
  const [expAmount, setExpAmount] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expDate, setExpDate] = useState('2026-07-12');

  // Calculation: per-vehicle operating cost summary (Fuel + Maintenance + Expenses)
  const vehicleFinancials = vehicles.map(v => {
    const vFuelCost = fuelLogs
      .filter(f => f.vehicleId === v.id)
      .reduce((sum, f) => sum + f.cost, 0);

    const vMaintCost = maintenanceLogs
      .filter(m => m.vehicleId === v.id)
      .reduce((sum, m) => sum + m.cost, 0);

    const vOtherCost = expenses
      .filter(e => e.vehicleId === v.id)
      .reduce((sum, e) => sum + e.amount, 0);

    const totalCost = vFuelCost + vMaintCost + vOtherCost;

    return {
      vehicleId: v.id,
      regNum: v.registrationNumber,
      name: v.name,
      fuel: vFuelCost,
      maintenance: vMaintCost,
      other: vOtherCost,
      total: totalCost
    };
  });

  const submitFuel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fuelVehicleId || !fuelLiters || !fuelCost || !fuelOdometer || !fuelDate) {
      alert('Please fill out all fields.');
      return;
    }

    onAddFuelLog({
      vehicleId: fuelVehicleId,
      liters: parseFloat(fuelLiters),
      cost: parseFloat(fuelCost),
      odometer: parseInt(fuelOdometer),
      date: fuelDate
    });

    setShowFuelModal(false);
    // Reset
    setFuelLiters('');
    setFuelCost('');
    setFuelOdometer('');
  };

  const submitExpense = (e: React.FormEvent) => {
    e.preventDefault();
    if (!expVehicleId || !expAmount || !expDesc.trim() || !expDate) {
      alert('Please fill out all fields.');
      return;
    }

    onAddExpense({
      vehicleId: expVehicleId,
      type: expType,
      amount: parseFloat(expAmount),
      description: expDesc.trim(),
      date: expDate
    });

    setShowExpenseModal(false);
    // Reset
    setExpAmount('');
    setExpDesc('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
            Fuel & Operational Expenses
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Log diesel fuel logs, toll costs, transport permits, and track total vehicle operating expenditures.
          </p>
        </div>

        {canModify && (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setFuelVehicleId(vehicles[0]?.id || '');
                setFuelOdometer(vehicles[0]?.odometer.toString() || '');
                setShowFuelModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-mono font-bold bg-blue-600 hover:bg-blue-500 text-white rounded shadow hover:scale-101 transition-all cursor-pointer"
            >
              <Fuel className="w-3.5 h-3.5" />
              Log Fuel
            </button>

            <button
              onClick={() => {
                setExpVehicleId(vehicles[0]?.id || '');
                setShowExpenseModal(true);
              }}
              className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-mono font-bold bg-slate-900 hover:bg-slate-800 text-white border border-slate-800 rounded shadow hover:scale-101 transition-all cursor-pointer"
            >
              <Coins className="w-3.5 h-3.5 text-blue-400" />
              Record Expense
            </button>
          </div>
        )}
      </div>

      {/* OPERATIONAL COST PER VEHICLE SUMMARY */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800">
          <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Aggregated Vehicle Operational Costs</h3>
          <p className="text-[10px] text-slate-400">Sum of Fuel Logs + Maintenance Logs + Tolls/Other Expenses</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-[10px] text-slate-400 uppercase font-mono tracking-wider border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3">Vehicle</th>
                <th className="px-5 py-3">Fuel Cost</th>
                <th className="px-5 py-3">Maintenance Cost</th>
                <th className="px-5 py-3">Other Expenses</th>
                <th className="px-5 py-3 font-semibold">Total Operational Cost</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
              {vehicleFinancials.map((vf) => (
                <tr key={vf.vehicleId} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                  <td className="px-5 py-3">
                    <div className="font-mono font-bold text-slate-950 dark:text-white">{vf.regNum}</div>
                    <div className="text-[10px] text-slate-400">{vf.name}</div>
                  </td>
                  <td className="px-5 py-3 font-mono text-slate-600 dark:text-slate-400">₹{vf.fuel.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                  <td className="px-5 py-3 font-mono text-slate-600 dark:text-slate-400">₹{vf.maintenance.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                  <td className="px-5 py-3 font-mono text-slate-600 dark:text-slate-400">₹{vf.other.toLocaleString(undefined, {minimumFractionDigits: 2})}</td>
                  <td className="px-5 py-3 font-mono text-slate-900 dark:text-white font-bold bg-slate-50/30 dark:bg-slate-950/20">
                    ₹{vf.total.toLocaleString(undefined, {minimumFractionDigits: 2})}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* LEDGER 1: FUEL LOGS */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Diesel Fuel Log</h3>
          </div>

          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/40 text-[10px] text-slate-400 uppercase font-mono tracking-wider border-b border-slate-100 dark:border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Liters</th>
                  <th className="px-5 py-3">Cost</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {fuelLogs.map((log) => {
                  const veh = vehicles.find(v => v.id === log.vehicleId);
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="px-5 py-2.5 font-mono text-slate-500">{log.date}</td>
                      <td className="px-5 py-2.5 font-semibold text-slate-800 dark:text-slate-200">{veh?.registrationNumber || 'Unknown'}</td>
                      <td className="px-5 py-2.5 font-mono">{log.liters} L</td>
                      <td className="px-5 py-2.5 font-mono font-semibold">₹{log.cost}</td>
                      <td className="px-5 py-2.5">
                        {canModify && (
                          <button
                            onClick={() => onDeleteFuelLog(log.id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* LEDGER 2: EXPENSES (Tolls, permits etc) */}
        <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
          <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800">
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Tolls & Other Expenses</h3>
          </div>

          <div className="max-h-80 overflow-y-auto">
            <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
              <thead className="bg-slate-50 dark:bg-slate-800/40 text-[10px] text-slate-400 uppercase font-mono tracking-wider border-b border-slate-100 dark:border-slate-800 sticky top-0 z-10">
                <tr>
                  <th className="px-5 py-3">Date</th>
                  <th className="px-5 py-3">Vehicle</th>
                  <th className="px-5 py-3">Expense Class</th>
                  <th className="px-5 py-3">Amount</th>
                  <th className="px-5 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
                {expenses.map((exp) => {
                  const veh = vehicles.find(v => v.id === exp.vehicleId);
                  return (
                    <tr key={exp.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                      <td className="px-5 py-2.5 font-mono text-slate-500">{exp.date}</td>
                      <td className="px-5 py-2.5 font-semibold text-slate-800 dark:text-slate-200">{veh?.registrationNumber || 'Unknown'}</td>
                      <td className="px-5 py-2.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{exp.type}</div>
                        <div className="text-[10px] text-slate-400 truncate max-w-xs" title={exp.description}>{exp.description}</div>
                      </td>
                      <td className="px-5 py-2.5 font-mono font-bold text-slate-800 dark:text-slate-200">₹{exp.amount}</td>
                      <td className="px-5 py-2.5">
                        {canModify && (
                          <button
                            onClick={() => onDeleteExpense(exp.id)}
                            className="p-1 rounded text-slate-400 hover:text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* --- ADD FUEL LOG MODAL --- */}
      {showFuelModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Log Diesel Refueling</h3>
              <button onClick={() => setShowFuelModal(false)} className="text-slate-400 hover:text-slate-100 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submitFuel} className="space-y-4">
              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Select Vehicle *</label>
                <select
                  value={fuelVehicleId}
                  onChange={(e) => {
                    setFuelVehicleId(e.target.value);
                    const veh = vehicles.find(v => v.id === e.target.value);
                    setFuelOdometer(veh ? veh.odometer.toString() : '');
                  }}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                >
                  <option value="">-- Choose Vehicle --</option>
                  {vehicles.filter(v => v.status !== 'Retired').map((v) => (
                    <option key={v.id} value={v.id}>{v.registrationNumber} ({v.name})</option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase font-mono">Refuel Liters *</label>
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="Liters"
                    value={fuelLiters}
                    onChange={(e) => setFuelLiters(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Refuel Cost (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="Total Price"
                    value={fuelCost}
                    onChange={(e) => setFuelCost(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Odometer Level (km) *</label>
                  <input
                    type="number"
                    required
                    placeholder="Current reading"
                    value={fuelOdometer}
                    onChange={(e) => setFuelOdometer(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Refuel Date *</label>
                  <input
                    type="date"
                    required
                    value={fuelDate}
                    onChange={(e) => setFuelDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold rounded-lg text-xs"
              >
                Log Refuel Ticket
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- ADD OTHER EXPENSE MODAL --- */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 max-w-md w-full p-6 shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-50 dark:border-slate-800 pb-3">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">Record Fleet Operating Expense</h3>
              <button onClick={() => setShowExpenseModal(false)} className="text-slate-400 hover:text-slate-100 p-1 rounded">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={submitExpense} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Select Vehicle *</label>
                  <select
                    value={expVehicleId}
                    onChange={(e) => setExpVehicleId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                  >
                    <option value="">-- Choose --</option>
                    {vehicles.filter(v => v.status !== 'Retired').map((v) => (
                      <option key={v.id} value={v.id}>{v.registrationNumber}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Expense Class *</label>
                  <select
                    value={expType}
                    onChange={(e) => setExpType(e.target.value as any)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                  >
                    <option value="Toll">Toll</option>
                    <option value="Permit">Permit</option>
                    <option value="Insurance">Insurance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Amount (₹) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="Total amount"
                    value={expAmount}
                    onChange={(e) => setExpAmount(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                  />
                </div>
                <div>
                  <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Expense Date *</label>
                  <input
                    type="date"
                    required
                    value={expDate}
                    onChange={(e) => setExpDate(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] text-slate-400 font-mono mb-1 uppercase">Expense Description *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. State Highway I-80 FastLane toll card recharge"
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 rounded-lg px-3 py-2"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-lg text-xs"
              >
                Log Fleet Expense
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
