import React from 'react';
import { Play, CheckCircle2, RotateCcw, AlertTriangle, ArrowRight, Sparkles, Check } from 'lucide-react';
import { Vehicle, Driver, Trip, MaintenanceLog, FuelLog } from '../types';

interface WalkthroughProps {
  currentStep: number;
  setStep: (step: number) => void;
  vehicles: Vehicle[];
  drivers: Driver[];
  trips: Trip[];
  maintenanceLogs: MaintenanceLog[];
  fuelLogs: FuelLog[];
  onAutoPerform: (step: number) => void;
  onResetAllData: () => void;
  setCurrentTab: (tab: string) => void;
}

export default function InteractiveWalkthrough({
  currentStep,
  setStep,
  vehicles,
  drivers,
  trips,
  maintenanceLogs,
  fuelLogs,
  onAutoPerform,
  onResetAllData,
  setCurrentTab
}: WalkthroughProps) {
  const steps = [
    {
      id: 1,
      title: "Step 1: Register 'Van-05'",
      desc: "Register a vehicle named 'Van-05' (Model: Dodge Ram ProMaster) with a maximum cargo capacity of 500 kg, starting odometer at 12,000 km, cost ₹35,000, and Status 'Available'.",
      actionLabel: "Register Van-05",
      check: () => vehicles.some(v => v.registrationNumber === 'Van-05' || v.id === 'van_05'),
      targetTab: "vehicles"
    },
    {
      id: 2,
      title: "Step 2: Register driver 'Alex'",
      desc: "Register a professional driver named 'Alex' with license DL-ALEX99, category Class C, valid expiry in 2028, and 'Available' status.",
      actionLabel: "Register Alex",
      check: () => drivers.some(d => d.name === 'Alex' || d.id === 'alex_dr'),
      targetTab: "drivers"
    },
    {
      id: 3,
      title: "Step 3: Create Cargo Trip",
      desc: "Create a trip draft from 'Metro Depot' to 'Westside Pharmacy' selecting 'Van-05' and driver 'Alex' with Cargo Weight = 450 kg and Planned Distance = 80 km.",
      actionLabel: "Draft Trip (450kg)",
      check: () => trips.some(t => t.cargoWeight === 450 && (t.vehicleId === 'van_05' || t.vehicleId === vehicles.find(v => v.registrationNumber === 'Van-05')?.id)),
      targetTab: "trips"
    },
    {
      id: 4,
      title: "Step 4: Dispatch Validation",
      desc: "Dispatch the trip. The system automatically validates that Cargo Weight (450 kg) is within Van-05's Max Load Capacity (500 kg) and permits dispatch.",
      actionLabel: "Dispatch Trip",
      check: () => trips.some(t => t.cargoWeight === 450 && t.status === 'Dispatched'),
      targetTab: "trips"
    },
    {
      id: 5,
      title: "Step 5: Status Update",
      desc: "Observe that both 'Van-05' and driver 'Alex' automatically transition to 'On Trip' status, preventing them from being assigned elsewhere.",
      actionLabel: "Confirm Status Update",
      check: () => {
        const van = vehicles.find(v => v.registrationNumber === 'Van-05');
        const alex = drivers.find(d => d.name === 'Alex');
        return van?.status === 'On Trip' && alex?.status === 'On Trip';
      },
      targetTab: "dashboard"
    },
    {
      id: 6,
      title: "Step 6: Complete & Record Logs",
      desc: "Complete the trip! Record a final odometer reading of 12,080 km and 12 liters of fuel consumed. This creates a fuel log of 12 Liters (costing ₹18).",
      actionLabel: "Complete Trip",
      check: () => trips.some(t => t.cargoWeight === 450 && t.status === 'Completed'),
      targetTab: "trips"
    },
    {
      id: 7,
      title: "Step 7: Return to Available",
      desc: "Upon trip completion, the system automatically returns both vehicle 'Van-05' and driver 'Alex' to 'Available' status.",
      actionLabel: "Observe Availability",
      check: () => {
        const van = vehicles.find(v => v.registrationNumber === 'Van-05');
        const alex = drivers.find(d => d.name === 'Alex');
        const trip = trips.find(t => t.cargoWeight === 450);
        return trip?.status === 'Completed' && van?.status === 'Available' && alex?.status === 'Available';
      },
      targetTab: "dashboard"
    },
    {
      id: 8,
      title: "Step 8: Log Maintenance",
      desc: "Create an active maintenance record ('Oil Change', cost ₹75). Vehicle 'Van-05' automatically becomes 'In Shop' and is hidden from dispatching pools.",
      actionLabel: "Start Maintenance",
      check: () => {
        const van = vehicles.find(v => v.registrationNumber === 'Van-05');
        return van?.status === 'In Shop' && maintenanceLogs.some(m => m.description === 'Oil Change');
      },
      targetTab: "maintenance"
    },
    {
      id: 9,
      title: "Step 9: Review Analytics",
      desc: "Open Reports. View how fuel efficiency, total operational costs, and ROI are automatically recomputed for Van-05.",
      actionLabel: "View Reports",
      check: () => true, // Manual review step
      targetTab: "reports"
    }
  ];

  const currentStepData = steps[currentStep - 1];
  const isCompleted = currentStepData?.check();

  const handleNext = () => {
    if (currentStep < 9) {
      setStep(currentStep + 1);
      setCurrentTab(steps[currentStep].targetTab);
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setStep(currentStep - 1);
      setCurrentTab(steps[currentStep - 2].targetTab);
    }
  };

  return (
    <div className="bg-[#0f1117] border-b border-slate-800 text-white py-3.5 px-6 shadow-md transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Left Side: Headline */}
        <div className="flex items-start gap-3">
          <div className="bg-blue-500/10 text-blue-400 p-2 rounded-lg border border-blue-500/20 animate-pulse shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="bg-blue-600/20 text-blue-400 border border-blue-500/30 text-[10px] font-bold px-1.5 py-0.5 rounded font-mono uppercase tracking-wider">
                WALKTHROUGH
              </span>
              <h2 className="text-sm font-semibold text-white tracking-tight font-display">
                9-Step Smart Logistics Demonstration Workflow
              </h2>
            </div>
            <p className="text-xs text-slate-400 mt-1 max-w-2xl leading-relaxed">
              <strong className="text-blue-400 font-mono">{currentStepData?.title}:</strong> {currentStepData?.desc}
            </p>
          </div>
        </div>

        {/* Right Side: Step Controls & Play Trigger */}
        <div className="flex items-center gap-3 self-end md:self-center shrink-0">
          <div className="text-right mr-2 hidden sm:block">
            <div className="text-[9px] text-slate-500 font-mono tracking-wider">SCENARIO PROGRESS</div>
            <div className="flex gap-1 mt-1 justify-end">
              {steps.map(s => (
                <div 
                  key={s.id} 
                  className={`w-1.5 h-1.5 rounded-full transition-all ${
                    s.id === currentStep 
                      ? 'bg-blue-400 scale-125' 
                      : s.id < currentStep 
                        ? 'bg-blue-600/60' 
                        : 'bg-slate-800'
                  }`}
                  title={s.title}
                />
              ))}
            </div>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-950/60 p-1 rounded-lg border border-slate-800">
            <button
              onClick={handlePrev}
              disabled={currentStep === 1}
              className="px-2 py-1 text-xs text-slate-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Back
            </button>
            
            {/* Auto Execute Action */}
            <button
              onClick={() => {
                onAutoPerform(currentStep);
                if (currentStepData.targetTab) {
                  setCurrentTab(currentStepData.targetTab);
                }
              }}
              disabled={isCompleted && currentStep !== 9}
              className={`flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold shadow transition-all cursor-pointer ${
                isCompleted && currentStep !== 9
                  ? 'bg-blue-900/20 text-blue-300 border border-blue-500/20'
                  : 'bg-blue-600 hover:bg-blue-500 text-white hover:scale-102'
              }`}
            >
              {isCompleted && currentStep !== 9 ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  Done
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 fill-current" />
                  {currentStepData?.actionLabel}
                </>
              )
              }
            </button>

            <button
              onClick={handleNext}
              disabled={currentStep === 9}
              className="px-2 py-1 text-xs text-slate-500 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              Next
            </button>
          </div>

          {/* Reset button */}
          <button
            onClick={onResetAllData}
            title="Reset platform demo state"
            className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 hover:text-rose-400 text-slate-400 border border-slate-800 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
