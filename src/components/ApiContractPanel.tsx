export function ApiContractPanel() {
  return (
    <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="p-5 sm:p-6 border-b border-slate-200">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">
          LTA DataMall API Integration Ready
        </h2>
        <p className="text-sm text-slate-600 mt-1 max-w-2xl leading-relaxed">
          This frontend is structured around the LTA DataMall Bus Arrival v2 response format. When you are ready to connect live Singapore bus data, replace the simulated adapter inside{' '}
          <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
            fetchBusArrivals(busStopCode)
          </code>{' '}
          with your server proxy endpoint.
        </p>
      </div>

      <div className="p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            01. Expected Endpoint Contract
          </h3>
          <p className="text-xs text-slate-600 leading-relaxed">
            Route LTA DataMall requests through a server endpoint (to keep your AccountKey private on the server) and return the normalized stop payload below.
          </p>
          <pre className="p-4 bg-slate-900 text-slate-100 rounded-lg text-xs font-mono overflow-x-auto leading-relaxed">
{`// src/services/busService.ts
export async function fetchBusArrivals(
  busStopCode: string
): Promise<BusArrivalResponse> {
  const res = await fetch(
    \`/api/bus-arrival?BusStopCode=\${encodeURIComponent(busStopCode)}\`
  );
  if (!res.ok) throw new Error('Failed to fetch arrivals');
  return res.json();
}`}
          </pre>
        </div>

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-slate-900">
            02. Mapped LTA Field Codes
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
