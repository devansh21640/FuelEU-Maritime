import { useMemo, useState } from 'react';
import { ApiService } from '../../infrastructure/ApiService';
import { fetchRoutes } from '../../../core/application/routes';
import {
  createPool,
  fetchAdjustedMembers,
  validateAndPreviewPool,
} from '../../../core/application/pooling';
import type { PoolMemberView, RouteRecord } from '../../../core/domain/types';
import { formatNumber, formatSigned } from '../../../shared/format';

const api = new ApiService();

export default function PoolingTab() {
  const [year, setYear] = useState<number>(2024);
  const [routes, setRoutes] = useState<RouteRecord[]>([]);
  const [selectedShipIds, setSelectedShipIds] = useState<string[]>(['R001', 'R002', 'R003']);
  const [members, setMembers] = useState<PoolMemberView[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  const ensureRoutesLoaded = async () => {
    if (routes.length > 0) {
      return;
    }

    const loaded = await fetchRoutes(api);
    setRoutes(loaded);
  };

  const toggleShip = (shipId: string) => {
    setSelectedShipIds((current) => {
      if (current.includes(shipId)) {
        return current.filter((id) => id !== shipId);
      }

      return [...current, shipId].sort();
    });
  };

  const onLoadAdjusted = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await ensureRoutesLoaded();
      const adjusted = await fetchAdjustedMembers(api, selectedShipIds, year);
      setMembers(adjusted);
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'Failed to fetch adjusted CB.';
      setError(messageText);
    } finally {
      setLoading(false);
    }
  };

  const validation = useMemo(() => validateAndPreviewPool(members), [members]);

  const onCreatePool = async () => {
    if (!validation.isValid) {
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const response = await createPool(api, year, selectedShipIds);
      const mapped = response.members.map((member) => ({
        shipId: member.shipId,
        cbBefore: member.cbBefore,
        cbAfter: member.cbAfter,
      }));
      setMembers(mapped);
      setMessage(`Pool created for ${response.members.length} ships in ${response.year}.`);
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'Pool creation failed.';
      setError(messageText);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="space-y-5">
      <header className="rounded-2xl bg-gradient-to-r from-fuchsia-800 to-rose-700 p-6 text-white shadow-lg">
        <h2 className="text-2xl font-semibold">Pooling</h2>
        <p className="mt-2 text-rose-50">FuelEU Article 21: combine adjusted CB values and allocate surplus to deficits.</p>
      </header>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <label className="text-sm font-medium text-slate-700">
            Year
            <input
              className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
              type="number"
              value={year}
              onChange={(event) => setYear(Number(event.target.value))}
            />
          </label>

          <div className="md:col-span-2 flex items-end">
            <button
              onClick={() => void onLoadAdjusted()}
              disabled={loading || selectedShipIds.length === 0}
              className="w-full rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {loading ? 'Working...' : 'Load Adjusted CB'}
            </button>
          </div>
        </div>

        <button
          onClick={() => void ensureRoutesLoaded()}
          className="mb-3 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
        >
          Load Ships
        </button>

        <div className="grid grid-cols-2 gap-2 md:grid-cols-5">
          {routes.map((route) => (
            <label
              key={route.id}
              className="flex items-center gap-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"
            >
              <input
                type="checkbox"
                checked={selectedShipIds.includes(route.routeId)}
                onChange={() => toggleShip(route.routeId)}
              />
              {route.routeId}
            </label>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <span
          className={`rounded-full px-3 py-1 text-xs font-semibold ${
            validation.poolSum >= 0
              ? 'bg-emerald-100 text-emerald-700'
              : 'bg-rose-100 text-rose-700'
          }`}
        >
          Pool Sum: {formatSigned(validation.poolSum, 2)}
        </span>

        <button
          onClick={() => void onCreatePool()}
          disabled={!validation.isValid || loading || members.length === 0}
          className="rounded-lg bg-fuchsia-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-fuchsia-800 disabled:cursor-not-allowed disabled:bg-fuchsia-300"
        >
          Create Pool
        </button>
      </div>

      {validation.errors.length > 0 && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {validation.errors.map((validationError) => (
            <p key={validationError}>{validationError}</p>
          ))}
        </div>
      )}

      {message && <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">{message}</p>}
      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">{error}</p>}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="min-w-full text-left text-sm">
          <thead className="bg-slate-50 text-slate-700">
            <tr>
              <th className="px-4 py-3">Ship</th>
              <th className="px-4 py-3">CB Before</th>
              <th className="px-4 py-3">CB After</th>
              <th className="px-4 py-3">Delta</th>
            </tr>
          </thead>
          <tbody>
            {validation.members.map((member) => (
              <tr key={member.shipId} className="border-t border-slate-100">
                <td className="px-4 py-3 font-medium text-slate-900">{member.shipId}</td>
                <td className="px-4 py-3">{formatSigned(member.cbBefore, 2)}</td>
                <td className="px-4 py-3">{formatSigned(member.cbAfter, 2)}</td>
                <td className="px-4 py-3">{formatNumber(member.cbAfter - member.cbBefore, 2)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
