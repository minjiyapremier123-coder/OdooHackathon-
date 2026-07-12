import React, { useState } from 'react';
import { 
  FileSpreadsheet, 
  FileText, 
  TrendingUp, 
  Calculator, 
  ArrowUpRight, 
  ArrowDownRight, 
  Share2, 
  Check, 
  AlertCircle,
  Percent,
  Download,
  Info
} from 'lucide-react';
import { Vehicle, Trip, MaintenanceLog, FuelLog, Expense } from '../types';

interface ReportsViewProps {
  vehicles: Vehicle[];
  trips: Trip[];
  maintenanceLogs: MaintenanceLog[];
  fuelLogs: FuelLog[];
  expenses: Expense[];
}

export default function ReportsView({
  vehicles,
  trips,
  maintenanceLogs,
  fuelLogs,
  expenses
}: ReportsViewProps) {
  const [successToast, setSuccessToast] = useState('');

  // Calculate global metrics
  const totalAcquisitionCost = vehicles.reduce((sum, v) => sum + v.acquisitionCost, 0);
  
  // Total completed Revenue
  const completedTrips = trips.filter(t => t.status === 'Completed');
  const totalRevenue = completedTrips.reduce((sum, t) => sum + t.revenue, 0);

  // Total Fuel
  const totalFuelLiters = fuelLogs.reduce((sum, f) => sum + f.liters, 0) + 
                          completedTrips.reduce((sum, t) => sum + (t.fuelConsumed || 0), 0);
  const totalFuelCost = fuelLogs.reduce((sum, f) => sum + f.cost, 0) +
                        completedTrips.reduce((sum, t) => sum + (t.plannedDistance * 0.45), 0); // estimation if logs missing

  // Total Maintenance
  const totalMaintCost = maintenanceLogs.reduce((sum, m) => sum + m.cost, 0);

  // Total Other Expenses
  const totalOtherExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);

  // Operational Cost
  const totalOperationalCost = totalFuelCost + totalMaintCost + totalOtherExpenses;

  // Fleet Utilization (%)
  const activeFleet = vehicles.filter(v => v.status !== 'Retired');
  const onTripCount = activeFleet.filter(v => v.status === 'On Trip').length;
  const fleetUtilizationRate = activeFleet.length > 0 
    ? Math.round((onTripCount / activeFleet.length) * 100)
    : 0;

  // Average Fuel Efficiency = Total Distance / Total Fuel
  const totalDistance = completedTrips.reduce((sum, t) => sum + (t.actualDistance || t.plannedDistance || 0), 0);
  const averageFuelEfficiency = totalFuelLiters > 0 
    ? (totalDistance / totalFuelLiters).toFixed(2)
    : '0.00';

  // ROI per vehicle calculations
  const vehicleReportData = vehicles.map(v => {
    // Distance traveled
    const vDistance = trips
      .filter(t => t.vehicleId === v.id && t.status === 'Completed')
      .reduce((sum, t) => sum + (t.actualDistance || t.plannedDistance || 0), 0);

    // Fuel consumed
    const vFuelLiters = fuelLogs
      .filter(f => f.vehicleId === v.id)
      .reduce((sum, f) => sum + f.liters, 0) +
      trips
        .filter(t => t.vehicleId === v.id && t.status === 'Completed')
        .reduce((sum, t) => sum + (t.fuelConsumed || 0), 0);

    const vFuelCost = fuelLogs
      .filter(f => f.vehicleId === v.id)
      .reduce((sum, f) => sum + f.cost, 0) +
      trips
        .filter(t => t.vehicleId === v.id && t.status === 'Completed')
        .reduce((sum, t) => sum + (t.plannedDistance * 0.45), 0);

    // Maintenance
    const vMaintCost = maintenanceLogs
      .filter(m => m.vehicleId === v.id)
      .reduce((sum, m) => sum + m.cost, 0);

    // Revenue
    const vRevenue = trips
      .filter(t => t.vehicleId === v.id && t.status === 'Completed')
      .reduce((sum, t) => sum + t.revenue, 0);

    // Fuel Efficiency (Distance / Fuel)
    const efficiency = vFuelLiters > 0 ? (vDistance / vFuelLiters).toFixed(2) : '0.00';

    // Vehicle ROI = (Revenue - (Maintenance + Fuel)) / Acquisition Cost
    const roi = v.acquisitionCost > 0
      ? ((vRevenue - (vMaintCost + vFuelCost)) / v.acquisitionCost) * 100
      : 0;

    return {
      id: v.id,
      regNum: v.registrationNumber,
      name: v.name,
      acquisitionCost: v.acquisitionCost,
      distance: vDistance,
      fuelLiters: vFuelLiters,
      fuelCost: vFuelCost,
      maintenanceCost: vMaintCost,
      revenue: vRevenue,
      efficiency,
      roi: roi.toFixed(2),
      operatingCost: vFuelCost + vMaintCost
    };
  });

  const handleExportCSV = () => {
    // Construct CSV String
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Registration Number,Model/Name,Acquisition Cost (₹),Distance Traveled (km),Fuel Consumed (Liters),Fuel Cost (₹),Maintenance Cost (₹),Trip Revenue (₹),Fuel Efficiency (km/L),ROI (%)\r\n';

    vehicleReportData.forEach(r => {
      const row = `"${r.regNum}","${r.name}",${r.acquisitionCost},${r.distance},${r.fuelLiters},${r.fuelCost.toFixed(2)},${r.maintenanceCost.toFixed(2)},${r.revenue},${r.efficiency},${r.roi}%`;
      csvContent += row + '\r\n';
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'TransitOps_Fleet_ROI_Report.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setSuccessToast('CSV Spreadsheet downloaded successfully!');
    setTimeout(() => setSuccessToast(''), 3000);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 print:p-8 print:bg-white print:text-black">
      {/* Header section - Hidden during standard browser printing */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
            Reports &amp; Profitability Analytics
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Export corporate logistics logs, review capital asset returns, and evaluate fuel efficiencies.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* CSV Export Button */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-mono font-bold bg-[#161920] border border-slate-800 hover:bg-slate-800 rounded text-slate-300 shadow transition-all cursor-pointer"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" />
            Export CSV
          </button>

          {/* Print PDF Button */}
          <button
            onClick={handlePrintPDF}
            className="flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-mono font-bold bg-blue-600 hover:bg-blue-500 text-white rounded shadow hover:scale-101 transition-all cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            Print Report (PDF)
          </button>
        </div>
      </div>

      {/* SUCCESS TOAST BAR */}
      {successToast && (
        <div className="bg-emerald-500 text-slate-950 text-xs font-semibold px-4 py-3 rounded-lg shadow-md flex items-center gap-2 max-w-sm absolute right-4 top-20 z-50 animate-bounce print:hidden">
          <Check className="w-4 h-4" />
          <span>{successToast}</span>
        </div>
      )}

      {/* CORE FINANCIAL INDICATORS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* KPI: Average Fuel Efficiency */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono block uppercase">Fleet Fuel Efficiency</span>
          <p className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">{averageFuelEfficiency} km/L</p>
          <span className="text-[10px] text-slate-500 block mt-1">Average Distance/Fuel ratio</span>
        </div>

        {/* KPI: Fleet Utilization */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono block uppercase font-mono">Current Fleet Utilization</span>
          <p className="text-2xl font-extrabold text-emerald-500 mt-1">{fleetUtilizationRate}%</p>
          <span className="text-[10px] text-slate-500 block mt-1">Active fleet currently on duty</span>
        </div>

        {/* KPI: Operational Costs */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono block uppercase">Total Operational Cost</span>
          <p className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">₹{totalOperationalCost.toLocaleString(undefined, {maximumFractionDigits: 0})}</p>
          <span className="text-[10px] text-slate-500 block mt-1">Fuel: ₹{totalFuelCost.toLocaleString(undefined, {maximumFractionDigits: 0})} &bull; Repairs: ₹{totalMaintCost.toLocaleString(undefined, {maximumFractionDigits: 0})}</span>
        </div>

        {/* KPI: Cumulative ROI */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800 shadow-sm">
          <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono block uppercase font-mono">Overall Capital ROI</span>
          <p className="text-2xl font-extrabold text-slate-800 dark:text-white mt-1">
            {totalAcquisitionCost > 0 
              ? (((totalRevenue - totalOperationalCost) / totalAcquisitionCost) * 100).toFixed(2)
              : '0.00'}%
          </p>
          <span className="text-[10px] text-slate-500 block mt-1">Net Earnings / Capital cost</span>
        </div>
      </div>

      {/* VEHICLE ANALYSIS DETAILED GRID */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-100 dark:border-slate-800 overflow-hidden shadow-sm">
        <div className="px-5 py-4 border-b border-slate-50 dark:border-slate-800 flex justify-between items-center">
          <div>
            <h3 className="text-sm font-semibold text-slate-800 dark:text-white">Active Vehicle Return-on-Investment Log</h3>
            <p className="text-[10px] text-slate-400">Formula: <code className="bg-slate-50 dark:bg-slate-950 px-1 py-0.5 rounded font-mono text-[9px] text-emerald-400">[Revenue - (Maintenance + Fuel)] / Acquisition Cost</code></p>
          </div>
          <span className="text-[10px] bg-emerald-500/10 text-emerald-500 font-mono px-2 py-0.5 rounded tracking-wide font-semibold">
            Formula Enforced
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-[10px] text-slate-400 uppercase font-mono tracking-wider border-b border-slate-100 dark:border-slate-800">
              <tr>
                <th className="px-5 py-3">Vehicle Model</th>
                <th className="px-5 py-3">Acquisition Cost</th>
                <th className="px-5 py-3">Operating Cost</th>
                <th className="px-5 py-3">Completed Revenue</th>
                <th className="px-5 py-3">Fuel Efficiency</th>
                <th className="px-5 py-3 text-right">Computed ROI (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50 dark:divide-slate-800/50">
              {vehicleReportData.map((r) => {
                const isPositive = parseFloat(r.roi) >= 0;
                return (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/20 transition-colors">
                    <td className="px-5 py-3">
                      <div className="font-mono font-bold text-slate-900 dark:text-white">{r.regNum}</div>
                      <div className="text-[10px] text-slate-400">{r.name}</div>
                    </td>
                    <td className="px-5 py-3 font-mono">₹{r.acquisitionCost.toLocaleString()}</td>
                    <td className="px-5 py-3 font-mono text-rose-500">
                      -₹{r.operatingCost.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </td>
                    <td className="px-5 py-3 font-mono text-emerald-500 font-semibold">
                      +₹{r.revenue.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}
                    </td>
                    <td className="px-5 py-3">
                      <div className="font-mono font-semibold text-slate-800 dark:text-slate-200">{r.efficiency} km/L</div>
                      <div className="text-[10px] text-slate-400 font-mono">{r.distance.toLocaleString()} km traveled</div>
                    </td>
                    <td className="px-5 py-3 text-right font-mono font-extrabold">
                      <span className={`inline-flex items-center gap-0.5 px-2 py-1 rounded text-xs ${
                        isPositive 
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400' 
                          : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                      }`}>
                        {isPositive ? '+' : ''}{r.roi}%
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* PRINT-ONLY AUDIT FOOTER */}
      <div className="hidden print:block text-center text-[10px] text-slate-400 font-mono pt-12 border-t border-slate-200 mt-12">
        <p>TransitOps Corporate Smart Transport Operations Platform &bull; Confidential Fleet Return Audit</p>
        <p>Audit Generated at: {new Date().toISOString().replace('T', ' ').substring(0, 19)} UTC</p>
      </div>
    </div>
  );
}
