import React, { useEffect, useState } from 'react';
import { getVehicles, type Vehicle } from '../api';

export const VehicleRegistry: React.FC = () => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getVehicles()
      .then((res) => setVehicles(res.data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="p-4 text-gray-500">Loading vehicles...</div>;
  if (error) return <div className="p-4 text-red-500">Error: {error}</div>;

  return (
    <div className="p-4">
      <h2 className="text-xl font-bold mb-4">Vehicle Registry</h2>
      <div className="grid gap-2">
        {vehicles.map((v) => (
          <div key={v.id} className="p-3 border rounded shadow-sm flex justify-between align-center">
            <div>
              <span className="font-semibold">{v.registrationNo}</span> — {v.nameModel}
            </div>
            <span className="px-2 py-1 text-sm rounded bg-gray-100">{v.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
};