import React, { useState, useEffect } from 'react';
import { 
  DEMO_USERS, 
  INITIAL_VEHICLES, 
  INITIAL_DRIVERS, 
  INITIAL_TRIPS, 
  INITIAL_MAINTENANCE_LOGS, 
  INITIAL_FUEL_LOGS, 
  INITIAL_EXPENSES 
} from './data';
import { Vehicle, Driver, Trip, MaintenanceLog, FuelLog, Expense, Role, User } from './types';
import Sidebar from './components/Sidebar';
import InteractiveWalkthrough from './components/InteractiveWalkthrough';
import DashboardView from './components/DashboardView';
import VehicleRegistryView from './components/VehicleRegistryView';
import DriverManagementView from './components/DriverManagementView';
import TripManagementView from './components/TripManagementView';
import MaintenanceView from './components/MaintenanceView';
import ExpenseTrackerView from './components/ExpenseTrackerView';
import ReportsView from './components/ReportsView';
import AuthView from './components/AuthView';

export default function App() {
  // Theme state
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    return localStorage.getItem('transitops_dark') === 'true';
  });

  // Registered accounts (combined DEMO_USERS + custom signed-up users)
  const [allUsersList, setAllUsersList] = useState<User[]>(() => {
    const saved = localStorage.getItem('transitops_custom_users');
    const customUsers = saved ? JSON.parse(saved) : [];
    return [...DEMO_USERS, ...customUsers];
  });

  // Current user / role state (RBAC) - Starts as null to trigger login page, unless saved session exists
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('transitops_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Active navigation tab
  const [currentTab, setCurrentTab] = useState<string>('dashboard');

  // Walkthrough guide step state
  const [walkthroughStep, setWalkthroughStep] = useState<number>(() => {
    const saved = localStorage.getItem('transitops_walkthrough_step');
    return saved ? parseInt(saved) : 1;
  });

  // Core Entity States
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [maintenanceLogs, setMaintenanceLogs] = useState<MaintenanceLog[]>([]);
  const [fuelLogs, setFuelLogs] = useState<FuelLog[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);

  // Load state from localStorage on mount
  useEffect(() => {
    const loadedVehicles = localStorage.getItem('to_vehicles');
    const loadedDrivers = localStorage.getItem('to_drivers');
    const loadedTrips = localStorage.getItem('to_trips');
    const loadedMaint = localStorage.getItem('to_maintenance');
    const loadedFuel = localStorage.getItem('to_fuel');
    const loadedExp = localStorage.getItem('to_expenses');

    setVehicles(loadedVehicles ? JSON.parse(loadedVehicles) : INITIAL_VEHICLES);
    setDrivers(loadedDrivers ? JSON.parse(loadedDrivers) : INITIAL_DRIVERS);
    setTrips(loadedTrips ? JSON.parse(loadedTrips) : INITIAL_TRIPS);
    setMaintenanceLogs(loadedMaint ? JSON.parse(loadedMaint) : INITIAL_MAINTENANCE_LOGS);
    setFuelLogs(loadedFuel ? JSON.parse(loadedFuel) : INITIAL_FUEL_LOGS);
    setExpenses(loadedExp ? JSON.parse(loadedExp) : INITIAL_EXPENSES);
  }, []);

  // Sync state to localStorage on state changes
  useEffect(() => {
    if (vehicles.length > 0) localStorage.setItem('to_vehicles', JSON.stringify(vehicles));
  }, [vehicles]);

  useEffect(() => {
    if (drivers.length > 0) localStorage.setItem('to_drivers', JSON.stringify(drivers));
  }, [drivers]);

  useEffect(() => {
    if (trips.length > 0) localStorage.setItem('to_trips', JSON.stringify(trips));
  }, [trips]);

  useEffect(() => {
    if (maintenanceLogs.length > 0) localStorage.setItem('to_maintenance', JSON.stringify(maintenanceLogs));
  }, [maintenanceLogs]);

  useEffect(() => {
    if (fuelLogs.length > 0) localStorage.setItem('to_fuel', JSON.stringify(fuelLogs));
  }, [fuelLogs]);

  useEffect(() => {
    if (expenses.length > 0) localStorage.setItem('to_expenses', JSON.stringify(expenses));
  }, [expenses]);

  useEffect(() => {
    localStorage.setItem('transitops_dark', String(darkMode));
  }, [darkMode]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('transitops_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('transitops_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('transitops_walkthrough_step', String(walkthroughStep));
  }, [walkthroughStep]);

  // Reset helper
  const handleResetAllData = () => {
    if (confirm('Are you sure you want to reset all data and clear your scenario progress back to seed states?')) {
      localStorage.removeItem('to_vehicles');
      localStorage.removeItem('to_drivers');
      localStorage.removeItem('to_trips');
      localStorage.removeItem('to_maintenance');
      localStorage.removeItem('to_fuel');
      localStorage.removeItem('to_expenses');
      localStorage.removeItem('transitops_walkthrough_step');

      setVehicles(INITIAL_VEHICLES);
      setDrivers(INITIAL_DRIVERS);
      setTrips(INITIAL_TRIPS);
      setMaintenanceLogs(INITIAL_MAINTENANCE_LOGS);
      setFuelLogs(INITIAL_FUEL_LOGS);
      setExpenses(INITIAL_EXPENSES);
      setWalkthroughStep(1);
      setCurrentTab('dashboard');
    }
  };

  // Role switch handler
  const handleRoleChange = (role: Role) => {
    const user = allUsersList.find(u => u.role === role);
    if (user) {
      setCurrentUser(user);
      // Fallback tab if they are currently on a disallowed tab
      const allowedTabs: Record<Role, string[]> = {
        'Fleet Manager': ['dashboard', 'vehicles', 'drivers', 'trips', 'maintenance', 'expenses', 'reports'],
        'Driver': ['dashboard', 'trips', 'reports'],
        'Safety Officer': ['dashboard', 'vehicles', 'drivers', 'reports'],
        'Financial Analyst': ['dashboard', 'vehicles', 'maintenance', 'expenses', 'reports']
      };

      if (!allowedTabs[role].includes(currentTab)) {
        setCurrentTab('dashboard');
      }
    }
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setAllUsersList(prev => {
      const exists = prev.some(u => u.id === user.id);
      if (exists) return prev;
      return [...prev, user];
    });
  };

  // VEHICLES MUTATORS
  const handleAddVehicle = (newVeh: Omit<Vehicle, 'id' | 'documents'>) => {
    // Enforce uniqueness validation
    const exists = vehicles.some(v => v.registrationNumber.toLowerCase() === newVeh.registrationNumber.toLowerCase());
    if (exists) {
      return { success: false, error: `A vehicle with registration ID ${newVeh.registrationNumber} already exists in the system!` };
    }

    const created: Vehicle = {
      ...newVeh,
      id: `v_${Date.now()}`,
      documents: []
    };

    setVehicles(prev => [created, ...prev]);
    return { success: true };
  };

  const handleUpdateVehicle = (updated: Vehicle) => {
    setVehicles(prev => prev.map(v => v.id === updated.id ? updated : v));
  };

  const handleDeleteVehicle = (id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
  };

  const handleAddDocument = (vehicleId: string, doc: Omit<any, 'id'>) => {
    const newDoc = {
      ...doc,
      id: `doc_${Date.now()}`
    };

    setVehicles(prev => prev.map(v => {
      if (v.id === vehicleId) {
        return {
          ...v,
          documents: [...v.documents, newDoc]
        };
      }
      return v;
    }));
  };

  const handleDeleteDocument = (vehicleId: string, docId: string) => {
    setVehicles(prev => prev.map(v => {
      if (v.id === vehicleId) {
        return {
          ...v,
          documents: v.documents.filter(d => d.id !== docId)
        };
      }
      return v;
    }));
  };

  // DRIVERS MUTATORS
  const handleAddDriver = (newDr: Omit<Driver, 'id'>) => {
    const created: Driver = {
      ...newDr,
      id: `dr_${Date.now()}`
    };
    setDrivers(prev => [created, ...prev]);
  };

  const handleUpdateDriver = (updated: Driver) => {
    setDrivers(prev => prev.map(d => d.id === updated.id ? updated : d));
  };

  const handleDeleteDriver = (id: string) => {
    setDrivers(prev => prev.filter(d => d.id !== id));
  };

  // TRIPS MUTATORS
  const handleCreateTrip = (newTrip: Omit<Trip, 'id' | 'status'>) => {
    const created: Trip = {
      ...newTrip,
      id: `t_${Date.now()}`,
      status: 'Draft'
    };
    setTrips(prev => [created, ...prev]);
    return { success: true };
  };

  const handleDispatchTrip = (tripId: string) => {
    const trip = trips.find(t => t.id === tripId);
    if (!trip) return { success: false, error: 'Trip not found.' };

    const v = vehicles.find(veh => veh.id === trip.vehicleId);
    const d = drivers.find(drv => drv.id === trip.driverId);

    // Business rule checks
    if (!v || v.status === 'Retired' || v.status === 'In Shop') {
      return { success: false, error: 'Vehicle is retired or undergoing shop repairs.' };
    }
    if (v.status === 'On Trip') {
      return { success: false, error: 'Selected vehicle is already active on another en-route dispatch!' };
    }

    if (!d || d.status === 'Suspended') {
      return { success: false, error: 'Selected driver profile is suspended or restricted.' };
    }
    const isExpired = new Date(d.licenseExpiryDate) < new Date('2026-07-12');
    if (isExpired) {
      return { success: false, error: 'Driver CDL license has expired! Ineligible for transport.' };
    }
    if (d.status === 'On Trip') {
      return { success: false, error: 'Selected driver is already logged active en-route!' };
    }

    if (trip.cargoWeight > v.maxLoadCapacity) {
      return { success: false, error: `Cargo weight (${trip.cargoWeight} kg) violates Vehicle maximum capacity limit (${v.maxLoadCapacity} kg).` };
    }

    // Pass: Update trip, vehicle, driver statuses!
    setTrips(prev => prev.map(t => t.id === tripId ? { ...t, status: 'Dispatched', dispatchDate: '2026-07-12' } : t));
    setVehicles(prev => prev.map(veh => veh.id === v.id ? { ...veh, status: 'On Trip' } : veh));
    setDrivers(prev => prev.map(drv => drv.id === d.id ? { ...drv, status: 'On Trip' } : drv));

    return { success: true };
  };

  const handleCompleteTrip = (tripId: string, finalOdometer: number, fuelLiters: number, fuelCost: number) => {
    const trip = trips.find(t => t.id === tripId);
    if (!trip) return { success: false, error: 'Trip record not found.' };

    const v = vehicles.find(veh => veh.id === trip.vehicleId);
    const d = drivers.find(drv => drv.id === trip.driverId);

    if (v && finalOdometer <= v.odometer) {
      return { success: false, error: 'Final odometer must exceed original vehicle odometer level.' };
    }

    // Complete Job, return vehicle/driver back to Available
    setTrips(prev => prev.map(t => t.id === tripId ? { 
      ...t, 
      status: 'Completed', 
      actualDistance: v ? finalOdometer - v.odometer : t.plannedDistance,
      fuelConsumed: fuelLiters,
      completeDate: '2026-07-12' 
    } : t));

    if (v) {
      setVehicles(prev => prev.map(veh => veh.id === v.id ? { ...veh, status: 'Available', odometer: finalOdometer } : veh));
      
      // Auto Log Fuel Refueling expense
      const fuelRefuelId = `f_${Date.now()}`;
      setFuelLogs(prev => [
        {
          id: fuelRefuelId,
          vehicleId: v.id,
          date: '2026-07-12',
          liters: fuelLiters,
          cost: fuelCost,
          odometer: finalOdometer
        },
        ...prev
      ]);
    }

    if (d) {
      setDrivers(prev => prev.map(drv => drv.id === d.id ? { ...drv, status: 'Available' } : drv));
    }

    return { success: true };
  };

  const handleCancelTrip = (tripId: string) => {
    const trip = trips.find(t => t.id === tripId);
    if (!trip) return;

    if (trip.status === 'Dispatched') {
      // Restore assets to Available
      setVehicles(prev => prev.map(v => v.id === trip.vehicleId ? { ...v, status: 'Available' } : v));
      setDrivers(prev => prev.map(d => d.id === trip.driverId ? { ...d, status: 'Available' } : d));
    }

    setTrips(prev => prev.map(t => t.id === tripId ? { ...t, status: 'Cancelled' } : t));
  };

  // MAINTENANCE MUTATORS
  const handleAddMaintenance = (newLog: Omit<MaintenanceLog, 'id' | 'startDate' | 'status'>) => {
    const created: MaintenanceLog = {
      ...newLog,
      id: `m_${Date.now()}`,
      startDate: '2026-07-12',
      status: 'Active'
    };

    setMaintenanceLogs(prev => [created, ...prev]);
    // Switch vehicle status to In Shop
    setVehicles(prev => prev.map(v => v.id === newLog.vehicleId ? { ...v, status: 'In Shop' } : v));
  };

  const handleCompleteMaintenance = (logId: string) => {
    const log = maintenanceLogs.find(m => m.id === logId);
    if (!log) return;

    setMaintenanceLogs(prev => prev.map(m => m.id === logId ? { ...m, status: 'Completed', endDate: '2026-07-12' } : m));
    // Restore vehicle to Available unless retired
    setVehicles(prev => prev.map(v => v.id === log.vehicleId && v.status !== 'Retired' ? { ...v, status: 'Available' } : v));
  };

  const handleDeleteMaintenance = (logId: string) => {
    setMaintenanceLogs(prev => prev.filter(m => m.id !== logId));
  };

  // FUEL & EXPENSES MUTATORS
  const handleAddFuelLog = (newLog: Omit<FuelLog, 'id'>) => {
    const created: FuelLog = {
      ...newLog,
      id: `f_${Date.now()}`
    };
    setFuelLogs(prev => [created, ...prev]);
  };

  const handleAddExpense = (newExp: Omit<Expense, 'id'>) => {
    const created: Expense = {
      ...newExp,
      id: `e_${Date.now()}`
    };
    setExpenses(prev => [created, ...prev]);
  };

  const handleDeleteFuelLog = (id: string) => {
    setFuelLogs(prev => prev.filter(f => f.id !== id));
  };

  const handleDeleteExpense = (id: string) => {
    setExpenses(prev => prev.filter(e => e.id !== id));
  };

  // INTERACTIVE DEMO AUTO PERFORM SCENARIO CONTROLLER
  const handleAutoPerformStep = (step: number) => {
    switch (step) {
      case 1: {
        // Step 1: Register vehicle Van-05
        const existing = vehicles.find(v => v.registrationNumber === 'Van-05');
        if (existing) {
          alert("Van-05 already registered!");
          setWalkthroughStep(2);
          return;
        }
        const success = handleAddVehicle({
          registrationNumber: 'Van-05',
          name: 'Dodge Ram ProMaster',
          type: 'Van',
          maxLoadCapacity: 500,
          odometer: 12000,
          acquisitionCost: 35000,
          status: 'Available',
          region: 'North'
        });
        if (success) {
          setWalkthroughStep(2);
        }
        break;
      }
      case 2: {
        // Step 2: Register driver Alex CDL
        const existing = drivers.find(d => d.name === 'Alex');
        if (existing) {
          alert("Driver Alex already registered!");
          setWalkthroughStep(3);
          return;
        }
        handleAddDriver({
          name: 'Alex',
          licenseNumber: 'DL-ALEX99',
          licenseCategory: 'Class C CDL',
          licenseExpiryDate: '2028-12-31',
          contactNumber: '+1 (555) 777-1212',
          safetyScore: 95,
          status: 'Available',
          region: 'North'
        });
        setWalkthroughStep(3);
        break;
      }
      case 3: {
        // Step 3: Create trip (450kg cargo)
        const van = vehicles.find(v => v.registrationNumber === 'Van-05');
        const alex = drivers.find(d => d.name === 'Alex');
        if (!van || !alex) {
          alert("Complete Step 1 and Step 2 first to register the asset and operator.");
          return;
        }
        handleCreateTrip({
          source: 'Metro Depot',
          destination: 'Westside Pharmacy',
          vehicleId: van.id,
          driverId: alex.id,
          cargoWeight: 450,
          plannedDistance: 80,
          revenue: 280
        });
        setWalkthroughStep(4);
        break;
      }
      case 4: {
        // Step 4: Validate cargo <= capacity (450kg <= 500kg) and Dispatch
        const van = vehicles.find(v => v.registrationNumber === 'Van-05');
        const alex = drivers.find(d => d.name === 'Alex');
        const trip = trips.find(t => t.cargoWeight === 450 && t.vehicleId === van?.id);
        if (!trip) {
          alert("Create trip from Step 3 first!");
          return;
        }
        const res = handleDispatchTrip(trip.id);
        if (res.success) {
          setWalkthroughStep(5);
        } else {
          alert(`Dispatch failed: ${res.error}`);
        }
        break;
      }
      case 5: {
        // Step 5: Vehicle & Driver statuses become 'On Trip'
        const van = vehicles.find(v => v.registrationNumber === 'Van-05');
        const alex = drivers.find(d => d.name === 'Alex');
        if (van?.status === 'On Trip' && alex?.status === 'On Trip') {
          setWalkthroughStep(6);
        } else {
          alert("Statuses not updated correctly. Dispatch trip first!");
        }
        break;
      }
      case 6: {
        // Step 6: Complete trip (Final odometer 12080, fuel consumed 12 liters)
        const van = vehicles.find(v => v.registrationNumber === 'Van-05');
        const alex = drivers.find(d => d.name === 'Alex');
        const trip = trips.find(t => t.cargoWeight === 450 && t.status === 'Dispatched');
        if (!trip) {
          alert("Trip dispatch state not active. Dispatch first!");
          return;
        }
        const res = handleCompleteTrip(trip.id, 12080, 12, 18);
        if (res.success) {
          setWalkthroughStep(7);
        } else {
          alert(`Completion failed: ${res.error}`);
        }
        break;
      }
      case 7: {
        // Step 7: System sets vehicle and driver back to Available
        const van = vehicles.find(v => v.registrationNumber === 'Van-05');
        const alex = drivers.find(d => d.name === 'Alex');
        if (van?.status === 'Available' && alex?.status === 'Available') {
          setWalkthroughStep(8);
        } else {
          alert("Assets are still locked. Complete Step 6 first.");
        }
        break;
      }
      case 8: {
        // Step 8: Log Maintenance (Oil Change, In Shop status)
        const van = vehicles.find(v => v.registrationNumber === 'Van-05');
        if (!van) {
          alert("Register Van-05 first.");
          return;
        }
        handleAddMaintenance({
          vehicleId: van.id,
          description: 'Oil Change',
          cost: 75
        });
        setWalkthroughStep(9);
        break;
      }
      case 9: {
        // Step 9: Reports update
        setCurrentTab('reports');
        alert("Scenario Complete!\nOpen Reports tab to audit Van-05's new Fuel Efficiency (6.67 km/L), Total repairs (₹75), and positive Capital ROI ratio!");
        break;
      }
    }
  };

  if (!currentUser) {
    return (
      <div className={darkMode ? 'dark bg-slate-950 text-slate-100 font-sans' : 'bg-slate-50 text-slate-900 font-sans'}>
        <AuthView onLoginSuccess={handleLoginSuccess} />
      </div>
    );
  }

  // RBAC Permission checks for conditional rendering
  const canModifyVehicles = currentUser.role === 'Fleet Manager' || currentUser.role === 'Safety Officer' || currentUser.role === 'Financial Analyst';
  const canModifyDrivers = currentUser.role === 'Fleet Manager' || currentUser.role === 'Safety Officer';
  const canModifyTrips = currentUser.role === 'Fleet Manager' || currentUser.role === 'Driver';
  const canModifyMaintenance = currentUser.role === 'Fleet Manager' || currentUser.role === 'Financial Analyst';
  const canModifyExpenses = currentUser.role === 'Fleet Manager' || currentUser.role === 'Financial Analyst';

  return (
    <div className={`flex h-screen ${darkMode ? 'dark bg-slate-950 text-slate-100' : 'bg-slate-50 text-slate-900'} transition-colors overflow-hidden font-sans`}>
      {/* SIDEBAR PANEL */}
      <Sidebar 
        currentTab={currentTab} 
        setCurrentTab={setCurrentTab} 
        currentUser={currentUser} 
        onRoleChange={handleRoleChange}
        allUsers={allUsersList}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        onLogout={handleLogout}
      />

      {/* MAIN VIEWPORT LAYOUT */}
      <div className="flex-1 flex flex-col h-screen overflow-hidden">
        
        {/* TOP DEMO SCENARIO GUIDES drawer */}
        <InteractiveWalkthrough 
          currentStep={walkthroughStep}
          setStep={setWalkthroughStep}
          vehicles={vehicles}
          drivers={drivers}
          trips={trips}
          maintenanceLogs={maintenanceLogs}
          fuelLogs={fuelLogs}
          onAutoPerform={handleAutoPerformStep}
          onResetAllData={handleResetAllData}
          setCurrentTab={setCurrentTab}
        />

        {/* WORK AREA VIEWPORT */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 space-y-6">
          
          {/* TAB 1: DASHBOARD VIEW */}
          {currentTab === 'dashboard' && (
            <DashboardView 
              vehicles={vehicles} 
              drivers={drivers} 
              trips={trips}
              setCurrentTab={setCurrentTab}
            />
          )}

          {/* TAB 2: VEHICLE REGISTRY */}
          {currentTab === 'vehicles' && (
            <VehicleRegistryView 
              vehicles={vehicles}
              onAddVehicle={handleAddVehicle}
              onUpdateVehicle={handleUpdateVehicle}
              onDeleteVehicle={handleDeleteVehicle}
              onAddDocument={handleAddDocument}
              onDeleteDocument={handleDeleteDocument}
              onSendToMaintenance={(vehicleId, description, cost) => handleAddMaintenance({ vehicleId, description, cost })}
              canModify={canModifyVehicles}
            />
          )}

          {/* TAB 3: DRIVER MANAGEMENT */}
          {currentTab === 'drivers' && (
            <DriverManagementView 
              drivers={drivers}
              onAddDriver={handleAddDriver}
              onUpdateDriver={handleUpdateDriver}
              onDeleteDriver={handleDeleteDriver}
              canModify={canModifyDrivers}
            />
          )}

          {/* TAB 4: TRIP PLANNER & DISPATCH */}
          {currentTab === 'trips' && (
            <TripManagementView 
              trips={trips}
              vehicles={vehicles}
              drivers={drivers}
              onCreateTrip={handleCreateTrip}
              onDispatchTrip={handleDispatchTrip}
              onCompleteTrip={handleCompleteTrip}
              onCancelTrip={handleCancelTrip}
              canModify={canModifyTrips}
            />
          )}

          {/* TAB 5: MAINTENANCE TICKETS */}
          {currentTab === 'maintenance' && (
            <MaintenanceView 
              maintenanceLogs={maintenanceLogs}
              vehicles={vehicles}
              onAddMaintenance={handleAddMaintenance}
              onCompleteMaintenance={handleCompleteMaintenance}
              onDeleteMaintenance={handleDeleteMaintenance}
              canModify={canModifyMaintenance}
            />
          )}

          {/* TAB 6: FUEL & EXPENSES TRACKING */}
          {currentTab === 'expenses' && (
            <ExpenseTrackerView 
              fuelLogs={fuelLogs}
              expenses={expenses}
              vehicles={vehicles}
              maintenanceLogs={maintenanceLogs}
              onAddFuelLog={handleAddFuelLog}
              onAddExpense={handleAddExpense}
              onDeleteFuelLog={handleDeleteFuelLog}
              onDeleteExpense={handleDeleteExpense}
              canModify={canModifyExpenses}
            />
          )}

          {/* TAB 7: REPORTS & ROI */}
          {currentTab === 'reports' && (
            <ReportsView 
              vehicles={vehicles}
              trips={trips}
              maintenanceLogs={maintenanceLogs}
              fuelLogs={fuelLogs}
              expenses={expenses}
            />
          )}

        </main>
      </div>
    </div>
  );
}
