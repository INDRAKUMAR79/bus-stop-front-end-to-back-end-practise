export interface ServerlessRequest {
  method?: string;
  query?: Record<string, unknown>;
}

export interface ServerlessResponse {
  status: (code: number) => ServerlessResponse;
  json: (body: unknown) => void;
  setHeader: (name: string, value: string) => void;
}

const LTA_BUS_ARRIVAL_V3_URL = 'https://datamall2.mytransport.sg/ltaodataservice/v3/BusArrival';
const BUS_STOP_CODE_REGEX = /^\d{5}$/;
const SERVICE_NO_REGEX = /^[A-Za-z0-9]{1,6}$/;

function getSingleQueryParam(
  query: Record<string, unknown> | undefined,
  key: string
): string | undefined {
  if (!query) return undefined;
  const raw = query[key];
  if (typeof raw === 'string') return raw.trim();
  if (Array.isArray(raw) && typeof raw[0] === 'string') return raw[0].trim();
  return undefined;
}

export default async function handler(
  req: ServerlessRequest,
  res: ServerlessResponse
): Promise<void> {
  if (req.method && req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  res.setHeader('Cache-Control', 'no-store');

  const busStopCode = getSingleQueryParam(req.query, 'BusStopCode');
  const serviceNo = getSingleQueryParam(req.query, 'ServiceNo');

  if (!busStopCode || !BUS_STOP_CODE_REGEX.test(busStopCode)) {
    res.status(400).json({
      error: 'Invalid or missing BusStopCode. Expected a 5-digit Singapore bus stop code (e.g. 04121).',
      code: 'INVALID_BUS_STOP_CODE',
    });
    return;
  }

  if (serviceNo !== undefined && serviceNo.length > 0 && !SERVICE_NO_REGEX.test(serviceNo)) {
    res.status(400).json({
      error: 'Invalid ServiceNo format.',
      code: 'INVALID_SERVICE_NO',
    });
    return;
  }

  const accountKey = process.env.LTA_ACCOUNT_KEY?.trim();
  if (!accountKey) {
    res.status(503).json({
      error: 'LTA_ACCOUNT_KEY is not configured on the server.',
      code: 'MISSING_API_KEY',
    });
    return;
  }

  const targetUrl = new URL(LTA_BUS_ARRIVAL_V3_URL);
  targetUrl.searchParams.set('BusStopCode', busStopCode);
  if (serviceNo) {
    targetUrl.searchParams.set('ServiceNo', serviceNo);
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const upstream = await fetch(targetUrl.toString(), {
      method: 'GET',
      headers: {
        AccountKey: accountKey,
        accept: 'application/json',
      },
      signal: controller.signal,
    });

    if (!upstream.ok) {
      const status = upstream.status === 401 || upstream.status === 403 ? 502 : upstream.status;
      res.status(status).json({
        error:
          upstream.status === 401 || upstream.status === 403
            ? 'LTA DataMall rejected the configured AccountKey.'
            : `LTA DataMall returned status ${upstream.status}.`,
        code: 'UPSTREAM_ERROR',
      });
      return;
    }

    const payload = await upstream.json();
    res.status(200).json(payload);
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    res.status(isAbort ? 504 : 502).json({
      error: isAbort
        ? 'Timed out while contacting LTA DataMall.'
        : 'Unable to reach LTA DataMall service.',
      code: isAbort ? 'UPSTREAM_TIMEOUT' : 'UPSTREAM_UNREACHABLE',
    });
  } finally {
    clearTimeout(timeout);
  }
}
