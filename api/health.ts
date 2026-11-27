export interface ServerlessRequest {
  method?: string;
  query?: Record<string, unknown>;
}

export interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

export default function handler(req: ServerlessRequest, res: ServerlessResponse): void {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ ok: false, error: 'Method not allowed' });
    return;
  }

  const hasAccountKey = Boolean(process.env.LTA_ACCOUNT_KEY && process.env.LTA_ACCOUNT_KEY.trim().length > 0);

  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({
    ok: true,
    service: 'sg-bustime-api',
    ltaEndpointVersion: 'v3',
    configured: hasAccountKey,
    refreshIntervalSeconds: 20,
    timestamp: new Date().toISOString(),
  });
}
