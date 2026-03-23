import { useState } from 'react';
import RoutesTab from './adapters/ui/tabs/RoutesTab';
import CompareTab from './adapters/ui/tabs/CompareTab';
import BankingTab from './adapters/ui/tabs/BankingTab';
import PoolingTab from './adapters/ui/tabs/PoolingTab';

const TABS = ['Routes', 'Compare', 'Banking', 'Pooling'] as const;
type Tab = typeof TABS[number];

export default function App() {
  const [active, setActive] = useState<Tab>('Routes');

  return (
    <div className="maritime-scope min-h-screen px-4 py-6 md:px-8">
      <div className="maritime-shell mx-auto max-w-7xl space-y-4 surface-enter">
        <header className="maritime-panel p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-cyan-700">FuelEU Maritime</p>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 md:text-3xl">Compliance Dashboard</h1>
          <p className="mt-2 text-sm text-slate-600">Routes, comparison, banking, and pooling in one control panel.</p>
        </header>

        <nav className="maritime-panel flex flex-wrap gap-2 rounded-2xl p-2">
          {TABS.map((t) => (
          <button
            key={t}
            onClick={() => setActive(t)}
            className={`maritime-tab rounded-xl px-4 py-2 text-sm font-semibold transition-colors ${
              active === t
                ? 'maritime-tab-active'
                : 'text-slate-600 hover:bg-cyan-50'
            }`}
          >
            {t}
          </button>
          ))}
        </nav>

        <main>
          {active === 'Routes' && <RoutesTab />}
          {active === 'Compare' && <CompareTab />}
          {active === 'Banking' && <BankingTab />}
          {active === 'Pooling' && <PoolingTab />}
        </main>
      </div>
    </div>
  );
}