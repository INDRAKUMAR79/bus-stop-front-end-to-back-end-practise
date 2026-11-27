import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { ApiHealthStatus, fetchApiHealth } from '../services/busService';

export function ApiContractPanel() {
  const [health, setHealth] = useState<ApiHealthStatus | null>(null);
  const [checking, setChecking] = useState<boolean>(true);

  async function checkHealth() {
    setChecking(true);
    const result = await fetchApiHealth();
    setHealth(result);
    setChecking(false);
  }

  useEffect(() => {
    void checkHealth();
  }, []);

  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">
            LTA DataMall v3 Serverless Connection
          </h2>
          <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
            Serverless routes at{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              /api/health
            </code>{' '}
            and{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              /api/busarrival
            </code>{' '}
            proxy LTA DataMall v3 on the server using{' '}
            <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
              process.env.LTA_ACCOUNT_KEY
            </code>
            .
          </p>
        </div>

        <button
          type="button"
          onClick={() => void checkHealth()}
          disabled={checking}
          className="min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 hover:bg-slate-800 text-white transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${checking ? 'animate-spin' : ''}`} aria-hidden="true" />
          <span>Check /api/health</span>
        </button>
      </div>

      {/* Live Endpoint Diagnostics */}
      <div className="px-5 sm:px-6 py-4 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs">
        <div>
          <span className="text-slate-500">Server health: </span>
          <span className={`font-semibold ${health?.ok ? 'text-emerald-700' : 'text-slate-700'}`}>
            {checking ? 'Checking...' : health?.ok ? 'Reachable' : 'Unavailable'}
          </span>
        </div>
        <div>
          <span className="text-slate-500">LTA_ACCOUNT_KEY: </span>
          <span className={`font-semibold ${health?.configured ? 'text-emerald-700' : 'text-amber-700'}`}>
            {checking
              ? 'Checking...'
              : health?.configured
                ? 'Configured on server'
                : 'Not set yet (add in environment / Secrets)'}
          </span>
        </div>
        <div>
          <span className="text-slate-500">Upstream version: </span>
          <span className="font-mono font-semibold text-slate-800">
            {health?.ltaEndpointVersion ?? 'v3'}
          </span>
        </div>
        <div>
          <span className="text-slate-500">Refresh cadence: </span>
          <span className="font-mono tabular-nums font-semibold text-slate-800">
            {health?.refreshIntervalSeconds ?? 20}s
          </span>
        </div>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            01. Serverless Endpoints
          </h3>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Route</th>
                  <th className="px-3.5 py-2.5 font-semibold">Query Params</th>
                  <th className="px-3.5 py-2.5 font-semibold">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-3.5 py-2.5 font-mono font-medium">/api/health</td>
                  <td className="px-3.5 py-2.5 font-mono text-slate-500">None</td>
                  <td className="px-3.5 py-2.5">Verifies server status &amp; LTA key presence</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 font-mono font-medium">/api/busarrival</td>
                  <td className="px-3.5 py-2.5 font-mono">BusStopCode, ServiceNo?</td>
                  <td className="px-3.5 py-2.5">Proxies LTA DataMall v3 BusArrival</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500 leading-relaxed">
            Set <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-800">LTA_ACCOUNT_KEY</code> in your server environment variables or AI Studio Secrets. The key stays strictly on the server and is sent via the <code className="font-mono bg-slate-100 px-1 py-0.5 rounded text-slate-800">AccountKey</code> header.
          </p>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            02. Mapped LTA v3 Field Codes
          </h3>
          <div className="border border-slate-200 rounded-lg overflow-hidden">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-slate-600">
                <tr>
                  <th className="px-3.5 py-2.5 font-semibold">Field</th>
                  <th className="px-3.5 py-2.5 font-semibold">Codes</th>
                  <th className="px-3.5 py-2.5 font-semibold">Meaning</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr>
                  <td className="px-3.5 py-2.5 font-mono font-medium">Operator</td>
                  <td className="px-3.5 py-2.5 font-mono">SBST, SMRT, TTS, GAS</td>
                  <td className="px-3.5 py-2.5">SBS, SMRT, Tower Transit, Go-Ahead</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 font-mono font-medium">Load</td>
                  <td className="px-3.5 py-2.5 font-mono">SEA, SDA, LSD</td>
                  <td className="px-3.5 py-2.5">Seats, Standing, Limited Standing</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 font-mono font-medium">Type</td>
                  <td className="px-3.5 py-2.5 font-mono">SD, DD, BD</td>
                  <td className="px-3.5 py-2.5">Single Deck, Double Deck, Bendy</td>
                </tr>
                <tr>
                  <td className="px-3.5 py-2.5 font-mono font-medium">Feature</td>
                  <td className="px-3.5 py-2.5 font-mono">WAB</td>
                  <td className="px-3.5 py-2.5">Wheelchair Accessible Bus</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}
