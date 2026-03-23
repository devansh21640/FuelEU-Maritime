import { useState } from 'react';
import {
  applyBankedSurplus,
  bankCurrentSurplus,
  deriveBankingKpis,
  fetchComplianceBalance,
} from '../../../core/application/banking';
import type { BankingKpis } from '../../../core/application/banking';
import { ApiService } from '../../infrastructure/ApiService';
import { formatNumber, formatSigned } from '../../../shared/format';

const api = new ApiService();

export default function BankingTab() {
  const [shipId, setShipId] = useState<string>('R001');
  const [year, setYear] = useState<number>(2024);
  const [amount, setAmount] = useState<number>(100000);

  const [currentCb, setCurrentCb] = useState<number | null>(null);
  const [kpis, setKpis] = useState<BankingKpis | null>(null);
  const [recordsCount, setRecordsCount] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [message, setMessage] = useState<string>('');

  const loadCb = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const cb = await fetchComplianceBalance(api, shipId.trim(), year);
      setCurrentCb(cb.cbGco2eq);
      setKpis(deriveBankingKpis(cb.cbGco2eq, 0));

      const records = await api.getBankRecords(shipId.trim(), year);
      setRecordsCount(records.records.length);
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'Failed to fetch compliance balance.';
      setError(messageText);
    } finally {
      setLoading(false);
    }
  };

  const onBank = async () => {
    if (currentCb === null || currentCb <= 0) {
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const result = await bankCurrentSurplus(api, shipId.trim(), year);
      setMessage(`Banked ${formatNumber(result.amount)} gCO2eq for ${shipId}.`);

      const latest = await fetchComplianceBalance(api, shipId.trim(), year);
      setCurrentCb(latest.cbGco2eq);
      setKpis(deriveBankingKpis(latest.cbGco2eq, 0));

      const records = await api.getBankRecords(shipId.trim(), year);
      setRecordsCount(records.records.length);
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'Banking action failed.';
      setError(messageText);
    } finally {
      setLoading(false);
    }
  };

  const onApply = async () => {
    if (currentCb === null || currentCb >= 0 || amount <= 0) {
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const result = await applyBankedSurplus(api, shipId.trim(), year, amount);
      const appliedKpis = deriveBankingKpis(result.originalCb, result.applied);

      setCurrentCb(result.finalCb);
      setKpis(appliedKpis);
      setMessage(`Applied ${formatNumber(result.applied)} gCO2eq from banked credits.`);
    } catch (err) {
      const messageText = err instanceof Error ? err.message : 'Apply action failed.';
      setError(messageText);
    } finally {
      setLoading(false);
    }
  };

  const disableBank = currentCb === null || currentCb <= 0 || loading;
  const disableApply = currentCb === null || currentCb >= 0 || amount <= 0 || loading;

  return (
    <section className="space-y-5">
      <header className="rounded-2xl bg-gradient-to-r from-orange-800 to-amber-600 p-6 text-white shadow-lg">
        <h2 className="text-2xl font-semibold">Banking</h2>
        <p className="mt-2 text-amber-50">FuelEU Article 20: bank positive CB and apply banked surplus to deficits.</p>
      </header>

      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 bg-white p-4 md:grid-cols-4">
        <label className="text-sm font-medium text-slate-700">
          Ship ID
          <input
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            value={shipId}
            onChange={(event) => setShipId(event.target.value.toUpperCase())}
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Year
          <input
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            type="number"
            value={year}
            onChange={(event) => setYear(Number(event.target.value))}
          />
        </label>

        <label className="text-sm font-medium text-slate-700">
          Apply Amount
          <input
            className="mt-2 w-full rounded-lg border border-slate-300 px-3 py-2"
            type="number"
            value={amount}
            onChange={(event) => setAmount(Number(event.target.value))}
          />
        </label>

        <div className="flex items-end">
          <button
            onClick={() => void loadCb()}
            disabled={loading}
            className="w-full rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {loading ? 'Working...' : 'Get Current CB'}
          </button>
        </div>
      </div>

      {message && <p className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-emerald-700">{message}</p>}
      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">{error}</p>}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">cb_before</h3>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {kpis ? formatSigned(kpis.cbBefore, 2) : '-'}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">applied</h3>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {kpis ? formatSigned(kpis.applied, 2) : '-'}
          </p>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <h3 className="text-sm font-semibold uppercase tracking-wide text-slate-500">cb_after</h3>
          <p className="mt-2 text-2xl font-semibold text-slate-900">
            {kpis ? formatSigned(kpis.cbAfter, 2) : '-'}
          </p>
        </article>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
        <button
          onClick={() => void onBank()}
          disabled={disableBank}
          className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:bg-emerald-300"
        >
          Bank Positive CB
        </button>

        <button
          onClick={() => void onApply()}
          disabled={disableApply}
          className="rounded-lg bg-orange-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-800 disabled:cursor-not-allowed disabled:bg-orange-300"
        >
          Apply Banked Surplus
        </button>

        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          Bank Records: {recordsCount}
        </span>
      </div>
    </section>
  );
}
