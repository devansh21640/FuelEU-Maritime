import { useEffect, useMemo, useState } from 'react';
import { ApiService } from '../../infrastructure/ApiService';
import { assignBaseline, fetchRoutes } from '../../../core/application/routes';
import type { RouteRecord } from '../../../core/domain/types';
import { formatNumber } from '../../../shared/format';

const api = new ApiService();

export default function RoutesTab() {
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [busyRoute, setBusyRoute] = useState<string>('');

  const [vesselFilter, setVesselFilter] = useState<string>('all');
  const [fuelFilter, setFuelFilter] = useState<string>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');

  const loadRoutes = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await fetchRoutes(api);
      setRoutes(result);
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'Failed to fetch routes.';
      setError(messageText);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadRoutes();
  }, []);

  const vesselTypes = useMemo(
    () => Array.from(new Set(routes.map((route) => route.vesselType))).sort(),
    [routes],
  );
  const fuelTypes = useMemo(
    () => Array.from(new Set(routes.map((route) => route.fuelType))).sort(),
    [routes],
  );
  const years = useMemo(
    () => Array.from(new Set(routes.map((route) => route.year))).sort((a, b) => a - b),
    [routes],
  );

  const filteredRoutes = useMemo(
    () =>
      routes.filter((route) => {
        if (vesselFilter !== 'all' && route.vesselType !== vesselFilter) {
          return false;
        }

        if (fuelFilter !== 'all' && route.fuelType !== fuelFilter) {
          return false;
        }

        if (yearFilter !== 'all' && String(route.year) !== yearFilter) {
          return false;
        }

        return true;
      }),
    [routes, vesselFilter, fuelFilter, yearFilter],
  );

  const onSetBaseline = async (routeId: string) => {
    setBusyRoute(routeId);
    setMessage('');
    setError('');

    try {
      const response = await assignBaseline(api, routeId);
      setMessage(response);
      await loadRoutes();
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'Failed to set baseline.';
      setError(messageText);
    } finally {
      setBusyRoute('');
    }
  };

  return (
    <section className="space-y-5">
      <header className="rounded-2xl bg-gradient-to-r from-cyan-900 to-blue-700 p-6 text-white shadow-lg">
        <h2 className="text-2xl font-semibold">Routes</h2>
        <p className="mt-2 text-cyan-50">Inspect route KPIs and choose the baseline route for comparison.</p>
      </header>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-3">
        <label className="text-sm font-medium text-slate-700">
          Vessel Type
          <select
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={vesselFilter}
            onChange={(event) => setVesselFilter(event.target.value)}
          >
            <option value="all">All</option>
            {vesselTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm font-medium text-slate-700">
          Fuel Type
          <select
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={fuelFilter}
            onChange={(event) => setFuelFilter(event.target.value)}
          >
            <option value="all">All</option>
            {fuelTypes.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
        </label>

        <label className="text-sm font-medium text-slate-700">
          Year
          <select
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={yearFilter}
            onChange={(event) => setYearFilter(event.target.value)}
          >
            <option value="all">All</option>
            {years.map((year) => (
              <option key={year} value={String(year)}>
                {year}
              </option>
            ))}
          </select>
        </label>
      </div>

      {message && <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">{message}</p>}
      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">{error}</p>}

      {loading ? (
        <p className="rounded-xl bg-white p-6 text-slate-600 shadow">Loading routes...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
          <table className="min-w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-700">
              <tr>
                <th className="px-4 py-3">Route ID</th>
                <th className="px-4 py-3">Vessel</th>
                <th className="px-4 py-3">Fuel</th>
                <th className="px-4 py-3">Year</th>
                <th className="px-4 py-3">GHG Intensity</th>
                <th className="px-4 py-3">Fuel Consumption (t)</th>
                <th className="px-4 py-3">Distance (km)</th>
                <th className="px-4 py-3">Total Emissions (t)</th>
                <th className="px-4 py-3">Baseline</th>
              </tr>
            </thead>
            <tbody>
              {filteredRoutes.map((route) => (
                <tr key={route.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">{route.routeId}</td>
                  <td className="px-4 py-3">{route.vesselType}</td>
                  <td className="px-4 py-3">{route.fuelType}</td>
                  <td className="px-4 py-3">{route.year}</td>
                  <td className="px-4 py-3">{formatNumber(route.ghgIntensity, 3)}</td>
                  <td className="px-4 py-3">{formatNumber(route.fuelConsumption)}</td>
                  <td className="px-4 py-3">{formatNumber(route.distance)}</td>
                  <td className="px-4 py-3">{formatNumber(route.totalEmissions)}</td>
                  <td className="px-4 py-3">
                    {route.isBaseline ? (
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-700">
                        Active
                      </span>
                    ) : (
                      <button
                        onClick={() => void onSetBaseline(route.routeId)}
                        disabled={busyRoute === route.routeId}
                        className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-semibold text-white transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-blue-300"
                      >
                        {busyRoute === route.routeId ? 'Saving...' : 'Set Baseline'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
