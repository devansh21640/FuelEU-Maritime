import { useEffect, useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  ReferenceLine,
} from 'recharts';
import { ApiService } from '../../infrastructure/ApiService';
import { fetchComparison, TARGET_INTENSITY } from '../../../core/application/comparison';
import type { ComparisonResult } from '../../../core/domain/types';
import { formatNumber, formatSigned } from '../../../shared/format';

const api = new ApiService();

export default function CompareTab() {
  const [comparisonResult, setComparisonResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');

  const loadComparison = async () => {
    setLoading(true);
    setError('');

    try {
      const result = await fetchComparison(api);
      setComparisonResult(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to fetch comparison data.';
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadComparison();
  }, []);

  const chartData = useMemo(() => {
    if (!comparisonResult) {
      return [];
    }

    return comparisonResult.comparison.map((entry) => ({
      routeId: entry.routeId,
      ghgIntensity: Number(entry.ghgIntensity.toFixed(4)),
      target: TARGET_INTENSITY,
    }));
  }, [comparisonResult]);

  return (
    <section className="space-y-5">
      <header className="rounded-2xl bg-gradient-to-r from-slate-900 to-emerald-700 p-6 text-white shadow-lg">
        <h2 className="text-2xl font-semibold">Compare</h2>
        <p className="mt-2 text-emerald-50">
          Compare all routes with baseline and target intensity {TARGET_INTENSITY} gCO2e/MJ.
        </p>
      </header>

      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={() => void loadComparison()}
          className="rounded-lg bg-slate-800 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-900"
        >
          Refresh Comparison
        </button>
        {comparisonResult && (
          <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
            Baseline: {comparisonResult.baselineId}
          </span>
        )}
      </div>

      {error && <p className="rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700">{error}</p>}

      {loading ? (
        <p className="rounded-xl bg-white p-6 text-slate-600 shadow">Loading comparison data...</p>
      ) : (
        <>
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-700">
                <tr>
                  <th className="px-4 py-3">Route</th>
                  <th className="px-4 py-3">GHG Intensity</th>
                  <th className="px-4 py-3">% Difference vs Baseline</th>
                  <th className="px-4 py-3">Compliant</th>
                </tr>
              </thead>
              <tbody>
                {comparisonResult?.comparison.map((entry) => (
                  <tr key={entry.id} className="border-t border-slate-100">
                    <td className="px-4 py-3 font-medium text-slate-900">{entry.routeId}</td>
                    <td className="px-4 py-3">{formatNumber(entry.ghgIntensity, 4)}</td>
                    <td className="px-4 py-3">{formatSigned(entry.percentDiff, 2)}%</td>
                    <td className="px-4 py-3">
                      {entry.compliant ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-1 text-xs font-semibold text-emerald-700">✅</span>
                      ) : (
                        <span className="rounded-full bg-rose-100 px-2 py-1 text-xs font-semibold text-rose-700">❌</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <h3 className="mb-4 text-lg font-semibold text-slate-900">GHG Intensity Chart</h3>
            <div className="h-80 w-full">
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: 8, bottom: 8 }}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="routeId" />
                  <YAxis unit=" gCO2e/MJ" />
                  <Tooltip />
                  <Legend />
                  <ReferenceLine y={TARGET_INTENSITY} label="Target" stroke="#f59e0b" strokeDasharray="5 5" />
                  <Bar dataKey="ghgIntensity" fill="#0f766e" name="Route GHG" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
