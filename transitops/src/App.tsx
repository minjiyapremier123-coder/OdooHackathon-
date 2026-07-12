import React, { useState } from 'react';

// Define the valid page states for the application
type PageId = 
  | 'login' 
  | 'dashboard' 
  | 'registry' 
  | 'drivers' 
  | 'dispatch' 
  | 'maintenance' 
  | 'fuel' 
  | 'reports' 
  | 'settings';

export default function TransitOpsApp() {
  const [currentPage, setCurrentPage] = useState<PageId>('login');
  const [isDarkMode, setIsDarkMode] = useState<boolean>(false);

  // Helper function to handle navigation and prevent default form submissions
  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setCurrentPage('dashboard');
  };

  // Helper function for dynamic sidebar link styling
  const getNavLinkClass = (page: PageId) => {
    return `w-full text-left block px-3 py-2.5 rounded-md transition-colors ${
      currentPage === page
        ? 'bg-yellow-50 text-yellow-700 dark:bg-yellow-500/20 dark:text-yellow-400 font-medium'
        : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700/50'
    }`;
  };

  // Helper function to trigger a print/PDF export
  const handleExportPDF = () => {
    window.print();
  };

  // ==========================================
  // SCREEN 1: LOGIN (Authentication)
  // ==========================================
  if (currentPage === 'login') {
    return (
      <div className={isDarkMode ? 'dark' : ''}>
        <div className="flex h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300 font-sans text-gray-800 dark:text-gray-100">
          {/* Left Branding */}
          <div className="hidden lg:flex w-1/3 bg-slate-900 text-white flex-col justify-center px-16 relative">
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)} 
              className="absolute top-8 left-8 p-2 rounded-full hover:bg-slate-800 text-slate-300"
              title="Toggle Dark Mode"
            >
              {isDarkMode ? '☀️ Light Mode' : '🌙 Dark Mode'}
            </button>
            <h1 className="text-4xl font-bold mb-2">Transitops</h1>
            <p className="text-slate-400 mb-10 text-lg">Smart Transport Operations System</p>
            <div className="space-y-4 text-slate-300">
              <p className="flex items-center"><span className="mr-2 text-yellow-500">✓</span> Fleet Tracking</p>
              <p className="flex items-center"><span className="mr-2 text-yellow-500">✓</span> Route Optimization</p>
              <p className="flex items-center"><span className="mr-2 text-yellow-500">✓</span> Driver Safety</p>
              <p className="flex items-center"><span className="mr-2 text-yellow-500">✓</span> Financial Analytics</p>
            </div>
          </div>
          {/* Right Form */}
          <div className="w-full lg:w-2/3 flex items-center justify-center bg-white dark:bg-gray-800 transition-colors">
            <div className="w-full max-w-md p-8">
              <h2 className="text-3xl font-semibold mb-8 text-gray-800 dark:text-white">Sign in to your account</h2>
              <form className="space-y-6" onSubmit={handleLoginSubmit}>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email Address</label>
                  <input type="email" className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white rounded-md focus:ring-2 focus:ring-yellow-500 outline-none transition-colors" defaultValue="admin@transitops.com" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Password</label>
                  <input type="password" className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 dark:text-white rounded-md focus:ring-2 focus:ring-yellow-500 outline-none transition-colors" defaultValue="password123" />
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center">
                    <input id="remember-me" name="remember-me" type="checkbox" className="h-4 w-4 text-yellow-500 focus:ring-yellow-500 border-gray-300 dark:border-gray-600 rounded cursor-pointer" />
                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700 dark:text-gray-300 cursor-pointer"> Remember me </label>
                  </div>
                  <div className="text-sm">
                    <a href="#" className="font-medium text-yellow-600 hover:text-yellow-500 transition-colors"> Forgot your password? </a>
                  </div>
                </div>
                <button type="submit" className="w-full py-2.5 px-4 rounded-md text-white bg-yellow-500 hover:bg-yellow-600 font-medium transition-colors">
                  Sign In
                </button>
              </form>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ==========================================
  // MAIN APP SHELL (Screens 2 through 9)
  // ==========================================
  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="flex h-screen w-full overflow-hidden bg-gray-50 dark:bg-gray-900 font-sans text-gray-800 dark:text-gray-100 transition-colors duration-300">
        
        {/* Sidebar */}
        <aside className="w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 flex flex-col z-10 shadow-sm transition-colors">
          <div className="h-16 flex items-center px-6 border-b border-gray-200 dark:border-gray-700">
            <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Transitops</h1>
          </div>
          <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
            <button onClick={() => setCurrentPage('dashboard')} className={getNavLinkClass('dashboard')}>Dashboard</button>
            <button onClick={() => setCurrentPage('registry')} className={getNavLinkClass('registry')}>Fleet Registry</button>
            <button onClick={() => setCurrentPage('drivers')} className={getNavLinkClass('drivers')}>Drivers & Safety</button>
            <button onClick={() => setCurrentPage('dispatch')} className={getNavLinkClass('dispatch')}>Trip Dispatcher</button>
            <button onClick={() => setCurrentPage('maintenance')} className={getNavLinkClass('maintenance')}>Maintenance</button>
            <button onClick={() => setCurrentPage('fuel')} className={getNavLinkClass('fuel')}>Fuel & Expenses</button>
            <button onClick={() => setCurrentPage('reports')} className={getNavLinkClass('reports')}>Analytics</button>
            <button onClick={() => setCurrentPage('settings')} className={getNavLinkClass('settings')}>Settings</button>
          </nav>
          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button onClick={() => setCurrentPage('login')} className="flex items-center text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 font-medium text-sm w-full px-2 py-1 transition-colors">
              <span className="mr-2">←</span> Sign Out
            </button>
          </div>
        </aside>

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-900 transition-colors">
          
          {/* Top Header */}
          <header className="h-16 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-8 shrink-0 transition-colors">
            <div className="w-72">
              <input type="text" placeholder="Search..." className="w-full px-4 py-1.5 text-sm border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-700 dark:text-white rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors" />
            </div>
            <div className="flex items-center space-x-6">
              <button 
                onClick={() => setIsDarkMode(!isDarkMode)} 
                className="text-gray-500 dark:text-gray-400 hover:text-yellow-500 dark:hover:text-yellow-400 transition-colors text-xl"
                title="Toggle Theme"
              >
                {isDarkMode ? '☀️' : '🌙'}
              </button>
              <div className="flex items-center space-x-3">
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Raven K.</span>
                <div className="h-9 w-9 rounded-full bg-blue-600 flex items-center justify-center text-white font-bold text-xs">RK</div>
              </div>
            </div>
          </header>

          {/* Dynamic Pages Container */}
          <main className="flex-1 overflow-x-hidden overflow-y-auto p-8">

            {/* SCREEN 2: Dashboard */}
            {currentPage === 'dashboard' && (
              <div className="space-y-6">
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <h2 className="text-2xl font-semibold dark:text-white">Dashboard</h2>
                  <div className="flex flex-wrap items-center gap-3">
                    <select className="border border-gray-300 dark:border-gray-600 rounded-md py-1.5 px-3 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none transition-colors">
                      <option>Status: All</option>
                      <option>Active</option>
                      <option>In Transit</option>
                      <option>Maintenance</option>
                    </select>
                    <select className="border border-gray-300 dark:border-gray-600 rounded-md py-1.5 px-3 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none transition-colors">
                      <option>Type: All</option>
                      <option>Trucks</option>
                      <option>Vans</option>
                      <option>Minis</option>
                    </select>
                    <select className="border border-gray-300 dark:border-gray-600 rounded-md py-1.5 px-3 text-sm bg-white dark:bg-gray-800 dark:text-white focus:outline-none transition-colors">
                      <option>Timeframe: Today</option>
                      <option>Last 7 Days</option>
                      <option>Last 30 Days</option>
                    </select>
                    <button className="bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-200 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors flex items-center">
                      <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"></path>
                      </svg>
                      Apply Filters
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-gray-800 p-5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm transition-colors"><p className="text-sm text-gray-500 dark:text-gray-400">Active Vehicles</p><p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">124</p></div>
                  <div className="bg-white dark:bg-gray-800 p-5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm transition-colors"><p className="text-sm text-gray-500 dark:text-gray-400">Trips in Progress</p><p className="text-3xl font-bold text-blue-600 dark:text-blue-400 mt-2">38</p></div>
                  <div className="bg-white dark:bg-gray-800 p-5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm transition-colors"><p className="text-sm text-gray-500 dark:text-gray-400">Available Drivers</p><p className="text-3xl font-bold text-green-600 dark:text-green-400 mt-2">45</p></div>
                  <div className="bg-white dark:bg-gray-800 p-5 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm transition-colors"><p className="text-sm text-gray-500 dark:text-gray-400">Maintenance Alerts</p><p className="text-3xl font-bold text-orange-500 dark:text-orange-400 mt-2">12</p></div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm transition-colors">
                    <h3 className="font-semibold mb-6 text-gray-800 dark:text-white">Vehicle Status Overview</h3>
                    <div className="space-y-5">
                      <div>
                        <div className="flex justify-between text-sm mb-1 font-medium"><span className="text-gray-700 dark:text-gray-300">On Trip / Active</span><span className="text-blue-600 dark:text-blue-400">65%</span></div>
                        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3"><div className="bg-blue-500 h-3 rounded-full" style={{ width: '65%' }}></div></div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1 font-medium"><span className="text-gray-700 dark:text-gray-300">Available / Idle</span><span className="text-green-600 dark:text-green-400">25%</span></div>
                        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3"><div className="bg-green-500 h-3 rounded-full" style={{ width: '25%' }}></div></div>
                      </div>
                      <div>
                        <div className="flex justify-between text-sm mb-1 font-medium"><span className="text-gray-700 dark:text-gray-300">In Shop / Maintenance</span><span className="text-orange-500 dark:text-orange-400">10%</span></div>
                        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3"><div className="bg-orange-400 h-3 rounded-full" style={{ width: '10%' }}></div></div>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white dark:bg-gray-800 p-6 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col transition-colors">
                    <h3 className="font-semibold mb-4 text-gray-800 dark:text-white">Recent Trip Details</h3>
                    <div className="overflow-x-auto flex-1">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="bg-gray-50 dark:bg-gray-700 text-gray-500 dark:text-gray-300 border-b dark:border-gray-600 transition-colors">
                            <th className="p-3 font-medium">Trip ID</th>
                            <th className="p-3 font-medium">Driver</th>
                            <th className="p-3 font-medium">Vehicle</th>
                            <th className="p-3 font-medium">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr className="border-b border-gray-100 dark:border-gray-700">
                            <td className="p-3 font-medium text-gray-700 dark:text-gray-200">TR005</td>
                            <td className="p-3 dark:text-gray-300">John Doe</td>
                            <td className="p-3 dark:text-gray-300">VAN-02</td>
                            <td className="p-3"><span className="text-blue-600 dark:text-blue-400 font-medium">In Transit</span></td>
                          </tr>
                          <tr className="border-b border-gray-100 dark:border-gray-700">
                            <td className="p-3 font-medium text-gray-700 dark:text-gray-200">TR004</td>
                            <td className="p-3 dark:text-gray-300">Sarah Smith</td>
                            <td className="p-3 dark:text-gray-300">TRUCK-08</td>
                            <td className="p-3"><span className="text-green-600 dark:text-green-400 font-medium">Completed</span></td>
                          </tr>
                          <tr className="border-b border-gray-100 dark:border-gray-700">
                            <td className="p-3 font-medium text-gray-700 dark:text-gray-200">TR003</td>
                            <td className="p-3 dark:text-gray-300">Mike Johnson</td>
                            <td className="p-3 dark:text-gray-300">MINI-01</td>
                            <td className="p-3"><span className="text-green-600 dark:text-green-400 font-medium">Completed</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN 3: Vehicle Registry */}
            {currentPage === 'registry' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-semibold dark:text-white">Vehicle Registry</h2>
                  <div className="flex gap-3">
                    <button className="bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-md text-sm font-medium hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                      Upload Document
                    </button>
                    <button className="bg-yellow-500 text-white dark:text-gray-900 px-4 py-2 rounded-md text-sm font-medium hover:bg-yellow-600 transition-colors">
                      + Add Vehicle
                    </button>
                  </div>
                </div>
                
                <div className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm flex flex-wrap gap-4 items-center transition-colors">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Filter by:</span>
                  <select className="border border-gray-300 dark:border-gray-600 rounded-md py-1.5 px-3 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none transition-colors">
                    <option>All Statuses</option>
                    <option>Active</option>
                    <option>Maintenance</option>
                    <option>Out of Service</option>
                  </select>
                  <select className="border border-gray-300 dark:border-gray-600 rounded-md py-1.5 px-3 text-sm bg-white dark:bg-gray-700 dark:text-white focus:outline-none transition-colors">
                    <option>All Types</option>
                    <option>Van</option>
                    <option>Heavy Truck</option>
                    <option>Mini</option>
                  </select>
                  <input type="text" placeholder="Search Registration/Plate..." className="border border-gray-300 dark:border-gray-600 rounded-md py-1.5 px-3 text-sm w-64 bg-white dark:bg-gray-700 dark:text-white focus:outline-none transition-colors" />
                </div>

                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden transition-colors">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400 transition-colors">
                        <th className="p-4 font-medium">Plate No.</th>
                        <th className="p-4 font-medium">Make & Model</th>
                        <th className="p-4 font-medium">Status</th>
                        <th className="p-4 font-medium">Documents</th>
                        <th className="p-4 font-medium">Mileage</th>
                        <th className="p-4 font-medium">Action</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm dark:text-gray-300">
                      <tr className="border-b border-gray-100 dark:border-gray-700">
                        <td className="p-4">VAN-05</td>
                        <td className="p-4">Ford Transit</td>
                        <td className="p-4"><span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs">Active</span></td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <span className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600" title="View Registration">RC</span>
                            <span className="px-2 py-1 text-xs font-medium bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded border border-green-200 dark:border-green-800 cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/50" title="View Insurance (Valid)">Ins.</span>
                            <span className="px-2 py-1 text-xs font-medium bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded border border-red-200 dark:border-red-800 cursor-pointer hover:bg-red-100 dark:hover:bg-red-900/50" title="View Permit (Expired)">Permit</span>
                          </div>
                        </td>
                        <td className="p-4">120,500 km</td>
                        <td className="p-4 text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">Edit</td>
                      </tr>
                      <tr className="border-b border-gray-100 dark:border-gray-700">
                        <td className="p-4">TRUCK-11</td>
                        <td className="p-4">Scania R450</td>
                        <td className="p-4"><span className="px-2 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-500 rounded-full text-xs">Maintenance</span></td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <span className="px-2 py-1 text-xs font-medium bg-gray-100 dark:bg-gray-700 rounded border border-gray-200 dark:border-gray-600 cursor-pointer hover:bg-gray-200 dark:hover:bg-gray-600" title="View Registration">RC</span>
                            <span className="px-2 py-1 text-xs font-medium bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded border border-green-200 dark:border-green-800 cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/50" title="View Insurance (Valid)">Ins.</span>
                            <span className="px-2 py-1 text-xs font-medium bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded border border-green-200 dark:border-green-800 cursor-pointer hover:bg-green-100 dark:hover:bg-green-900/50" title="View Permit (Valid)">Permit</span>
                          </div>
                        </td>
                        <td className="p-4">345,100 km</td>
                        <td className="p-4 text-blue-600 dark:text-blue-400 cursor-pointer hover:underline">Edit</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SCREEN 4: Drivers & Safety Profile */}
            {currentPage === 'drivers' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-semibold dark:text-white">Drivers & Safety Profile</h2>
                  <button className="bg-yellow-500 text-white dark:text-gray-900 px-4 py-2 rounded-md text-sm font-medium hover:bg-yellow-600 transition-colors">+ Add Driver</button>
                </div>
                
                <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden transition-colors">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700 text-sm text-gray-500 dark:text-gray-400 transition-colors">
                        <th className="p-4 font-medium">Driver Name</th>
                        <th className="p-4 font-medium">Contact</th>
                        <th className="p-4 font-medium">Experience</th>
                        <th className="p-4 font-medium">License ID</th>
                        <th className="p-4 font-medium">Current Status</th>
                        <th className="p-4 font-medium">Safety Score</th>
                      </tr>
                    </thead>
                    <tbody className="text-sm dark:text-gray-300">
                      <tr className="border-b border-gray-100 dark:border-gray-700">
                        <td className="p-4 flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600"></div> John Doe</td>
                        <td className="p-4 text-gray-600 dark:text-gray-400">555-0192</td>
                        <td className="p-4 text-gray-600 dark:text-gray-400">5 Yrs</td>
                        <td className="p-4 text-gray-500 dark:text-gray-500">DL-992384</td>
                        <td className="p-4"><span className="px-2 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 rounded-full text-xs">On Trip</span></td>
                        <td className="p-4"><span className="text-green-600 dark:text-green-400 font-bold">94/100</span></td>
                      </tr>
                      <tr className="border-b border-gray-100 dark:border-gray-700">
                        <td className="p-4 flex items-center gap-3"><div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-600"></div> Sarah Smith</td>
                        <td className="p-4 text-gray-600 dark:text-gray-400">555-0844</td>
                        <td className="p-4 text-gray-600 dark:text-gray-400">8 Yrs</td>
                        <td className="p-4 text-gray-500 dark:text-gray-500">DL-110293</td>
                        <td className="p-4"><span className="px-2 py-1 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400 rounded-full text-xs">Available</span></td>
                        <td className="p-4"><span className="text-green-600 dark:text-green-400 font-bold">98/100</span></td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SCREEN 5: Trip Dispatcher */}
            {currentPage === 'dispatch' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Trip Dispatcher</h2>
                
                <div className="flex flex-col lg:flex-row gap-8">
                  {/* Left Side: Form & Lifecycle */}
                  <div className="w-full lg:w-1/3 space-y-6">
                    <div>
                      <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-xs tracking-wider uppercase mb-4">Trip Lifecycle</h3>
                      <div className="flex items-center justify-between relative px-2">
                        <div className="absolute top-1/2 left-4 right-4 h-0.5 bg-gray-300 dark:bg-gray-600 -z-10 transform -translate-y-1/2"></div>
                        <div className="flex flex-col items-center">
                          <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-white dark:border-gray-900"></div>
                          <span className="text-[10px] text-green-600 dark:text-green-400 font-medium mt-1">Draft</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white dark:border-gray-900"></div>
                          <span className="text-[10px] text-blue-600 dark:text-blue-400 font-medium mt-1">Dispatched</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="w-4 h-4 rounded-full bg-gray-300 dark:bg-gray-600 border-2 border-white dark:border-gray-900"></div>
                          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium mt-1">Completed</span>
                        </div>
                        <div className="flex flex-col items-center">
                          <div className="w-4 h-4 rounded-full bg-gray-300 dark:bg-gray-600 border-2 border-white dark:border-gray-900"></div>
                          <span className="text-[10px] text-gray-400 dark:text-gray-500 font-medium mt-1">Cancelled</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-xs tracking-wider uppercase mb-3">Create Trip</h3>
                      <form className="space-y-3">
                        <div>
                          <label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Source</label>
                          <input type="text" defaultValue="Gandhinagar Depot" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none text-sm bg-white dark:bg-gray-700 dark:text-white transition-colors" />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Destination</label>
                          <input type="text" defaultValue="Ahmedabad Hub" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none text-sm bg-white dark:bg-gray-700 dark:text-white transition-colors" />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Vehicle (Available Only)</label>
                          <input type="text" defaultValue="VAN-05 - 500 kg capacity" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none text-sm bg-gray-50 dark:bg-gray-600 dark:text-gray-300 transition-colors" readOnly />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Driver (Available Only)</label>
                          <input type="text" defaultValue="Alex" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none text-sm bg-white dark:bg-gray-700 dark:text-white transition-colors" />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Cargo Weight (kg)</label>
                          <input type="text" defaultValue="700" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none text-sm bg-white dark:bg-gray-700 dark:text-white transition-colors" />
                        </div>
                        <div>
                          <label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Planned Distance (km)</label>
                          <input type="text" defaultValue="38" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none text-sm bg-white dark:bg-gray-700 dark:text-white transition-colors" />
                        </div>

                        <div className="border border-red-400 dark:border-red-500/50 rounded-md p-3 bg-red-50 dark:bg-red-900/20 text-xs text-red-600 dark:text-red-400 space-y-1">
                          <p>Vehicle Capacity: 500 kg</p>
                          <p>Cargo Weight: 700 kg</p>
                          <p className="font-semibold mt-1 flex items-center"><span className="mr-1">✕</span> Capacity exceeded by 200 kg - dispatch blocked</p>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button type="button" className="flex-1 bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 font-semibold py-2 rounded-md text-sm cursor-not-allowed transition-colors">Dispatch (disabled)</button>
                          <button type="button" className="flex-1 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-300 font-semibold py-2 rounded-md text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors">Cancel</button>
                        </div>
                      </form>
                    </div>
                  </div>

                  {/* Right Side: Live Board */}
                  <div className="w-full lg:w-2/3">
                    <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-xs tracking-wider uppercase mb-4">Live Board</h3>
                    
                    <div className="bg-white dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700 divide-y divide-gray-100 dark:divide-gray-700 transition-colors">
                      <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">TR001</p>
                          <p className="text-sm text-gray-800 dark:text-gray-200 mb-2">Gandhinagar Depot &rarr; Ahmedabad Hub</p>
                          <span className="inline-block px-3 py-1 bg-blue-600 dark:bg-blue-500 text-white text-xs font-semibold rounded-md">Dispatched</span>
                        </div>
                        <div className="text-right flex flex-col items-end">
                          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">VAN-05 / ALEX</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500">45 min</p>
                        </div>
                      </div>
                      
                      <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">TR004</p>
                          <p className="text-sm text-gray-800 dark:text-gray-200 mb-2">Vatva Industrial Area &rarr; Sanand Warehouse</p>
                          <span className="inline-block px-3 py-1 bg-gray-500 dark:bg-gray-600 text-white text-xs font-semibold rounded-md">Draft</span>
                        </div>
                        <div className="text-right flex flex-col items-end">
                          <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-2">TRUCK-04 / SURESH</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 italic">Awaiting driver</p>
                        </div>
                      </div>

                      <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mb-1">TR006</p>
                          <p className="text-sm text-gray-800 dark:text-gray-200 mb-2">Moraiya &rarr; Kalol Depot</p>
                          <span className="inline-block px-3 py-1 bg-red-500 dark:bg-red-600 text-white text-xs font-semibold rounded-md">Cancelled</span>
                        </div>
                        <div className="text-right flex flex-col items-end">
                          <p className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider mb-2">Unassigned</p>
                          <p className="text-xs text-gray-400 dark:text-gray-500 italic">Vehicle went to shop</p>
                        </div>
                      </div>
                    </div>
                    
                    <p className="text-xs text-gray-500 dark:text-gray-400 mt-4 italic font-medium">On Complete: odometer &rarr; fuel log &rarr; expenses &rarr; Vehicle & Driver Available</p>
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN 6: Maintenance */}
            {currentPage === 'maintenance' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Maintenance</h2>
                
                <div className="flex flex-col lg:flex-row gap-8">
                  <div className="w-full lg:w-1/3 space-y-4">
                    <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-sm tracking-wider uppercase mb-4">Log Service Record</h3>
                    
                    <form className="space-y-4">
                      <div><label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Vehicle</label><input type="text" defaultValue="VAN-05" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-400 bg-white dark:bg-gray-700 dark:text-white transition-colors" /></div>
                      <div><label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Service Type</label><input type="text" defaultValue="Oil Change" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-400 bg-white dark:bg-gray-700 dark:text-white transition-colors" /></div>
                      <div><label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Cost</label><input type="text" defaultValue="2500" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-400 bg-white dark:bg-gray-700 dark:text-white transition-colors" /></div>
                      <div><label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Date</label><input type="text" defaultValue="07/07/2026" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-400 bg-white dark:bg-gray-700 dark:text-white transition-colors" /></div>
                      <div><label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Status</label><input type="text" defaultValue="Active" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-400 bg-gray-50 dark:bg-gray-600 text-gray-500 dark:text-gray-300 transition-colors" readOnly /></div>
                      
                      <button type="button" className="w-full bg-yellow-500 text-gray-900 font-semibold py-2.5 rounded-md mt-4 hover:bg-yellow-600 transition-colors shadow-sm">Save</button>
                    </form>

                    <div className="mt-6 space-y-2 text-sm">
                      <div className="flex items-center text-gray-600 dark:text-gray-400">
                        <span className="text-green-600 dark:text-green-400 font-medium w-20">Available</span>
                        <span className="flex-1 text-center text-xs line-through text-gray-400 dark:text-gray-500">creating active record</span>
                        <span>→</span>
                        <span className="text-orange-500 dark:text-orange-400 font-medium w-20 text-right">In Shop</span>
                      </div>
                      <div className="flex items-center text-gray-600 dark:text-gray-400">
                        <span className="text-orange-500 dark:text-orange-400 font-medium w-20">In Shop</span>
                        <span className="flex-1 text-center text-xs line-through text-gray-400 dark:text-gray-500">closing record (not retired)</span>
                        <span>→</span>
                        <span className="text-green-600 dark:text-green-400 font-medium w-20 text-right">Available</span>
                      </div>
                      <p className="text-xs text-orange-500 dark:text-orange-400 mt-4 italic font-medium">Note: In Shop vehicles are removed from the dispatch pool.</p>
                    </div>
                  </div>

                  <div className="w-full lg:w-2/3">
                    <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-sm tracking-wider uppercase mb-4">Service Log</h3>
                    <div className="bg-white dark:bg-gray-800 rounded-md border border-gray-200 dark:border-gray-700 overflow-hidden transition-colors">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-gray-200 dark:border-gray-700 text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider">
                            <th className="p-3 font-medium">Vehicle</th>
                            <th className="p-3 font-medium">Service</th>
                            <th className="p-3 font-medium">Cost</th>
                            <th className="p-3 font-medium text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="text-sm text-gray-700 dark:text-gray-300">
                          <tr className="border-b border-gray-100 dark:border-gray-700">
                            <td className="p-3 font-medium">VAN-05</td>
                            <td className="p-3">Oil Change</td>
                            <td className="p-3">2,500</td>
                            <td className="p-3 text-right"><span className="px-4 py-1.5 bg-orange-500 text-white rounded-md text-xs font-semibold shadow-sm inline-block w-24 text-center">In Shop</span></td>
                          </tr>
                          <tr className="border-b border-gray-100 dark:border-gray-700">
                            <td className="p-3 font-medium">TRUCK-11</td>
                            <td className="p-3">Engine Repair</td>
                            <td className="p-3">18,000</td>
                            <td className="p-3 text-right"><span className="px-4 py-1.5 bg-green-600 text-white rounded-md text-xs font-semibold shadow-sm inline-block w-24 text-center">Completed</span></td>
                          </tr>
                          <tr className="border-b border-gray-100 dark:border-gray-700">
                            <td className="p-3 font-medium">MINI-03</td>
                            <td className="p-3">Tyre Replace</td>
                            <td className="p-3">6,200</td>
                            <td className="p-3 text-right"><span className="px-4 py-1.5 bg-orange-500 text-white rounded-md text-xs font-semibold shadow-sm inline-block w-24 text-center">In Shop</span></td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN 7: Fuel & Expenses */}
            {currentPage === 'fuel' && (
              <div className="space-y-8">
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-sm tracking-wider uppercase">Fuel Logs</h3>
                    <div className="flex gap-3">
                      <button className="bg-yellow-500 text-gray-900 px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-yellow-600 shadow-sm transition-colors">+ Log Fuel</button>
                      <button className="bg-yellow-500 text-gray-900 px-4 py-1.5 rounded-md text-sm font-semibold hover:bg-yellow-600 shadow-sm transition-colors">+ Add Expense</button>
                    </div>
                  </div>
                  
                  <div className="bg-white dark:bg-gray-800 border-y border-gray-200 dark:border-gray-700 transition-colors">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                          <th className="p-3 font-medium pl-6">Vehicle</th>
                          <th className="p-3 font-medium">Date</th>
                          <th className="p-3 font-medium">Liters</th>
                          <th className="p-3 font-medium text-right pr-6">Fuel Cost</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm text-gray-700 dark:text-gray-300">
                        <tr className="border-b border-gray-100 dark:border-gray-700">
                          <td className="p-3 pl-6 font-medium">VAN-05</td>
                          <td className="p-3">05 Jul 2026</td>
                          <td className="p-3">42 L</td>
                          <td className="p-3 text-right pr-6">3,150</td>
                        </tr>
                        <tr className="border-b border-gray-100 dark:border-gray-700">
                          <td className="p-3 pl-6 font-medium">TRUCK-11</td>
                          <td className="p-3">06 Jul 2026</td>
                          <td className="p-3">110 L</td>
                          <td className="p-3 text-right pr-6">8,400</td>
                        </tr>
                        <tr className="border-b border-gray-100 dark:border-gray-700">
                          <td className="p-3 pl-6 font-medium">MINI-04</td>
                          <td className="p-3">06 Jul 2026</td>
                          <td className="p-3">28 L</td>
                          <td className="p-3 text-right pr-6">2,050</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-sm tracking-wider uppercase mb-4">Other Expenses (Toll / Misc)</h3>
                  <div className="bg-white dark:bg-gray-800 border-y border-gray-200 dark:border-gray-700 transition-colors">
                    <table className="w-full text-left">
                      <thead>
                        <tr className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                          <th className="p-3 font-medium pl-6">Trip</th>
                          <th className="p-3 font-medium">Vehicle</th>
                          <th className="p-3 font-medium text-center">Toll</th>
                          <th className="p-3 font-medium text-center">Other</th>
                          <th className="p-3 font-medium text-center">Maint. (Cleared)</th>
                          <th className="p-3 font-medium text-right pr-6">Total</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm text-gray-700 dark:text-gray-300">
                        <tr className="border-b border-gray-100 dark:border-gray-700">
                          <td className="p-3 pl-6 font-medium">TR001</td>
                          <td className="p-3">VAN-05</td>
                          <td className="p-3 text-center">120</td>
                          <td className="p-3 text-center">0</td>
                          <td className="p-3 text-center">0</td>
                          <td className="p-3 text-right pr-6"><span className="px-4 py-1.5 bg-green-600 text-white rounded-md text-xs font-semibold shadow-sm inline-block w-24 text-center">Available</span></td>
                        </tr>
                        <tr className="border-b border-gray-100 dark:border-gray-700">
                          <td className="p-3 pl-6 font-medium">TR002</td>
                          <td className="p-3">TRX-12</td>
                          <td className="p-3 text-center">340</td>
                          <td className="p-3 text-center">150</td>
                          <td className="p-3 text-center">18,000</td>
                          <td className="p-3 text-right pr-6"><span className="px-4 py-1.5 bg-green-600 text-white rounded-md text-xs font-semibold shadow-sm inline-block w-24 text-center">Completed</span></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="flex justify-between items-center text-sm font-semibold text-gray-700 dark:text-gray-300 px-6 pt-2">
                  <span>TOTAL OPERATIONAL COST (AUTO) = FUEL + MAINT</span>
                  <span className="text-orange-500 dark:text-orange-400 text-lg">34,070</span>
                </div>
              </div>
            )}

            {/* SCREEN 8: Reports & Analytics */}
            {currentPage === 'reports' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Reports & Analytics</h2>
                  <button 
                    onClick={handleExportPDF} 
                    className="bg-blue-600 text-white px-4 py-2 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors shadow-sm flex items-center"
                  >
                    <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                    Export PDF
                  </button>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-md border border-gray-300 dark:border-gray-700 shadow-sm transition-colors">
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Fuel Efficiency</p>
                    <p className="text-2xl font-semibold text-gray-800 dark:text-white">8.4 km/l</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-md border border-gray-300 dark:border-gray-700 shadow-sm transition-colors">
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Fleet Utilization</p>
                    <p className="text-2xl font-semibold text-gray-800 dark:text-white">81%</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-md border border-gray-300 dark:border-gray-700 shadow-sm border-l-4 border-l-orange-500 transition-colors">
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Operational Cost</p>
                    <p className="text-2xl font-semibold text-gray-800 dark:text-white">34,070</p>
                  </div>
                  <div className="bg-white dark:bg-gray-800 p-4 rounded-md border border-gray-300 dark:border-gray-700 shadow-sm border-l-4 border-l-green-600 transition-colors">
                    <p className="text-xs text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1">Vehicle ROI</p>
                    <p className="text-2xl font-semibold text-gray-800 dark:text-white">14.2%</p>
                  </div>
                </div>
                
                <p className="text-xs text-gray-400 dark:text-gray-500 italic">ROI = Revenue - (Maintenance + Fuel) / Acquisition Cost</p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-4">
                  <div>
                    <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-xs tracking-wider uppercase mb-6">Monthly Revenue</h3>
                    <div className="h-48 flex items-end space-x-2 w-full pt-4">
                      <div className="bg-blue-500 w-full rounded-t-sm" style={{ height: '60%' }}></div>
                      <div className="bg-blue-500 w-full rounded-t-sm" style={{ height: '50%' }}></div>
                      <div className="bg-blue-500 w-full rounded-t-sm" style={{ height: '70%' }}></div>
                      <div className="bg-blue-500 w-full rounded-t-sm" style={{ height: '65%' }}></div>
                      <div className="bg-blue-500 w-full rounded-t-sm" style={{ height: '85%' }}></div>
                      <div className="bg-blue-500 w-full rounded-t-sm" style={{ height: '95%' }}></div>
                      <div className="bg-blue-500 w-full rounded-t-sm" style={{ height: '80%' }}></div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-xs tracking-wider uppercase mb-6">Top Costliest Vehicles</h3>
                    <div className="space-y-6 pt-4">
                      <div className="flex items-center">
                        <span className="w-20 text-xs text-gray-600 dark:text-gray-400 font-medium">TRUCK-11</span>
                        <div className="flex-1 bg-gray-100 dark:bg-gray-700 h-4 ml-4">
                          <div className="bg-red-500 h-4" style={{ width: '90%' }}></div>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <span className="w-20 text-xs text-gray-600 dark:text-gray-400 font-medium">MINI-03</span>
                        <div className="flex-1 bg-gray-100 dark:bg-gray-700 h-4 ml-4">
                          <div className="bg-orange-500 h-4" style={{ width: '45%' }}></div>
                        </div>
                      </div>
                      <div className="flex items-center">
                        <span className="w-20 text-xs text-gray-600 dark:text-gray-400 font-medium">VAN-05</span>
                        <div className="flex-1 bg-gray-100 dark:bg-gray-700 h-4 ml-4">
                          <div className="bg-blue-500 h-4" style={{ width: '25%' }}></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SCREEN 9: Settings & Admin */}
            {currentPage === 'settings' && (
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">Settings & RBAC</h2>
                
                <div className="flex flex-col lg:flex-row gap-12">
                  <div className="w-full lg:w-1/3 space-y-4">
                    <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-xs tracking-wider uppercase mb-4">General</h3>
                    
                    <form className="space-y-4">
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Depot Name</label>
                        <input type="text" defaultValue="Gandhinagar Depot G14" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none text-sm bg-white dark:bg-gray-700 dark:text-white transition-colors" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Currency</label>
                        <input type="text" defaultValue="INR (Rs)" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none text-sm bg-white dark:bg-gray-700 dark:text-white transition-colors" />
                      </div>
                      <div>
                        <label className="block text-xs text-gray-500 dark:text-gray-400 uppercase mb-1">Distance Unit</label>
                        <input type="text" defaultValue="Kilometers" className="w-full border border-gray-300 dark:border-gray-600 p-2 rounded-md focus:outline-none text-sm bg-white dark:bg-gray-700 dark:text-white transition-colors" />
                      </div>
                      
                      <button type="button" className="w-32 bg-blue-500 text-white font-medium py-2 rounded-md mt-4 hover:bg-blue-600 transition-colors shadow-sm text-sm">
                        Save changes
                      </button>
                    </form>
                  </div>

                  <div className="w-full lg:w-2/3">
                    <h3 className="font-semibold text-gray-600 dark:text-gray-400 text-xs tracking-wider uppercase mb-4">Role-Based Access (RBAC)</h3>
                    
                    <div className="bg-white dark:bg-gray-800 border-y border-gray-200 dark:border-gray-700 transition-colors">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="text-xs text-gray-400 dark:text-gray-500 uppercase tracking-wider border-b border-gray-200 dark:border-gray-700">
                            <th className="p-3 font-medium pl-0">Role</th>
                            <th className="p-3 font-medium text-center">Fleet</th>
                            <th className="p-3 font-medium text-center">Drivers</th>
                            <th className="p-3 font-medium text-center">Trips</th>
                            <th className="p-3 font-medium text-center">Fuel/Exp.</th>
                            <th className="p-3 font-medium text-center">Analytics</th>
                          </tr>
                        </thead>
                        <tbody className="text-sm text-gray-600 dark:text-gray-300">
                          <tr className="border-b border-gray-50 dark:border-gray-700/50">
                            <td className="p-3 pl-0 font-medium text-gray-800 dark:text-gray-200">Fleet Manager</td>
                            <td className="p-3 text-center text-gray-500 dark:text-gray-400 font-semibold">✓</td>
                            <td className="p-3 text-center text-gray-500 dark:text-gray-400 font-semibold">✓</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                            <td className="p-3 text-center text-gray-500 dark:text-gray-400 font-semibold">✓</td>
                          </tr>
                          <tr className="border-b border-gray-50 dark:border-gray-700/50">
                            <td className="p-3 pl-0 font-medium text-gray-800 dark:text-gray-200">Dispatcher</td>
                            <td className="p-3 text-center text-xs">View</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                            <td className="p-3 text-center text-gray-500 dark:text-gray-400 font-semibold">✓</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                          </tr>
                          <tr className="border-b border-gray-50 dark:border-gray-700/50">
                            <td className="p-3 pl-0 font-medium text-gray-800 dark:text-gray-200">Safety Officer</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                            <td className="p-3 text-center text-gray-500 dark:text-gray-400 font-semibold">✓</td>
                            <td className="p-3 text-center text-xs">View</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                          </tr>
                          <tr className="border-b border-gray-50 dark:border-gray-700/50">
                            <td className="p-3 pl-0 font-medium text-gray-800 dark:text-gray-200">Financial Analyst</td>
                            <td className="p-3 text-center text-xs">View</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                            <td className="p-3 text-center text-gray-300 dark:text-gray-600">-</td>
                            <td className="p-3 text-center text-gray-500 dark:text-gray-400 font-semibold">✓</td>
                            <td className="p-3 text-center text-gray-500 dark:text-gray-400 font-semibold">✓</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>
            )}

          </main>
        </div>
      </div>
    </div>
  );
}