import { SINGAPORE_BUS_STOPS } from '../data/singaporeStops';
import {
  BusArrivalInstance,
  BusArrivalResponse,
  BusLoadCode,
  BusRegion,
  BusServiceArrival,
  BusStop,
  BusTypeCode,
  OperatorCode,
} from '../types/bus';

interface LtaArrivalInstanceRaw {
  OriginCode?: string;
  DestinationCode?: string;
  EstimatedArrival?: string;
  Monitored?: number;
  Latitude?: string;
  Longitude?: string;
  VisitNumber?: string | number;
  Load?: string;
  Feature?: string;
  Type?: string;
}

interface LtaServiceRaw {
  ServiceNo: string;
  Operator: string;
  NextBus?: LtaArrivalInstanceRaw;
  NextBus2?: LtaArrivalInstanceRaw;
  NextBus3?: LtaArrivalInstanceRaw;
}

interface LtaBusArrivalV3Payload {
  BusStopCode: string;
  Services: LtaServiceRaw[];
}

export interface ApiHealthStatus {
  ok: boolean;
  service: string;
  ltaEndpointVersion: string;
  configured: boolean;
  refreshIntervalSeconds: number;
  timestamp: string;
}

function hashCode(input: string): number {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i++) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

const REGION_BY_PREFIX: Record<string, { region: BusRegion; roads: string[] }> = {
  '0': { region: 'Central', roads: ['Orchard Rd', 'Victoria St', 'North Bridge Rd', 'Bras Basah Rd'] },
  '1': { region: 'Central', roads: ['Alexandra Rd', 'Henderson Rd', 'Telok Blangah Rd', 'Commonwealth Ave'] },
  '2': { region: 'West', roads: ['Jurong West St 64', 'Boon Lay Way', 'Clementi Ave 2', 'Pandan Gardens'] },
  '3': { region: 'West', roads: ['Bukit Batok East Ave 3', 'Choa Chu Kang Dr', 'Yew Tee Link'] },
  '4': { region: 'North', roads: ['Woodlands Ave 2', 'Bukit Panjang Ring Rd', 'Marsiling Lane'] },
  '5': { region: 'North', roads: ['Ang Mo Kio Ave 3', 'Yishun Ring Rd', 'Thomson Rd', 'Sembawang Dr'] },
  '6': { region: 'North-East', roads: ['Hougang Ave 8', 'Punggol Field', 'Sengkang East Way', 'Serangoon Ave 2'] },
  '7': { region: 'East', roads: ['Tampines Ave 4', 'Pasir Ris Dr 1', 'Simei St 3'] },
  '8': { region: 'East', roads: ['Bedok North Ave 3', 'Upper Changi Rd', 'Marine Parade Rd'] },
  '9': { region: 'East', roads: ['Changi Coast Rd', 'Loyang Ave', 'East Coast Pkwy'] },
};

const FALLBACK_SERVICES: Array<{
  ServiceNo: string;
  Operator: OperatorCode;
  Destination: string;
  BaseFrequencyMin: number;
  TypicalType: BusTypeCode;
}> = [
  { ServiceNo: '12', Operator: 'GAS', Destination: 'Pasir Ris Int', BaseFrequencyMin: 8, TypicalType: 'DD' },
  { ServiceNo: '24', Operator: 'SBST', Destination: 'Ang Mo Kio Int', BaseFrequencyMin: 10, TypicalType: 'SD' },
  { ServiceNo: '67', Operator: 'SMRT', Destination: 'Tampines Int', BaseFrequencyMin: 8, TypicalType: 'DD' },
  { ServiceNo: '85', Operator: 'SBST', Destination: 'Punggol Int', BaseFrequencyMin: 11, TypicalType: 'SD' },
  { ServiceNo: '143', Operator: 'TTS', Destination: 'Toa Payoh Int', BaseFrequencyMin: 8, TypicalType: 'DD' },
  { ServiceNo: '175', Operator: 'SBST', Destination: 'Geylang Lor 1 Ter', BaseFrequencyMin: 9, TypicalType: 'SD' },
  { ServiceNo: '190', Operator: 'SMRT', Destination: 'Choa Chu Kang Int', BaseFrequencyMin: 7, TypicalType: 'DD' },
  { ServiceNo: '858', Operator: 'TTS', Destination: 'Woodlands Int', BaseFrequencyMin: 9, TypicalType: 'DD' },
];

function createPreviewStop(busStopCode: string): BusStop {
  const seed = hashCode(busStopCode);
  const firstDigit = busStopCode[0] || '0';
  const regionConfig = REGION_BY_PREFIX[firstDigit] ?? REGION_BY_PREFIX['0'];
  const roadName = regionConfig.roads[seed % regionConfig.roads.length];
  const blockNum = 100 + (seed % 750);

  const count = 4 + (seed % 4);
  const pickedServices: BusStop['Services'] = [];
  for (let i = 0; i < count; i++) {
    const svc = FALLBACK_SERVICES[(seed + i * 3) % FALLBACK_SERVICES.length];
    if (!pickedServices.some((s) => s.ServiceNo === svc.ServiceNo)) {
      pickedServices.push(svc);
    }
  }

  return {
    BusStopCode: busStopCode,
    RoadName: roadName,
    Description: `Blk ${blockNum} / ${roadName.split(' ')[0]} Link`,
    Region: regionConfig.region,
    Services: pickedServices,
  };
}

function resolveLoad(minutesAway: number, seed: number): BusLoadCode {
  if (minutesAway <= 1 && seed % 5 === 0) return 'LSD';
  if ((seed + minutesAway) % 7 === 0) return 'LSD';
  if ((seed + minutesAway) % 3 === 0) return 'SDA';
  return 'SEA';
}

function resolveBusType(typicalType: BusTypeCode, index: number, seed: number): BusTypeCode {
  if (typicalType === 'BD') return index === 0 ? 'BD' : 'DD';
  if ((seed + index) % 5 === 0) {
    return typicalType === 'DD' ? 'SD' : 'DD';
  }
  return typicalType;
}

function buildArrivalInstance(
  nowMs: number,
  minutesFromNow: number,
  secondsOffset: number,
  stopCode: string,
  destinationName: string,
  typicalType: BusTypeCode,
  index: number,
  seed: number
): BusArrivalInstance {
  const arrivalMs = nowMs + minutesFromNow * 60_000 + secondsOffset * 1000;
  return {
    OriginCode: stopCode,
    DestinationCode: String(10000 + ((seed + index * 17) % 85000)),
    DestinationName: destinationName,
    EstimatedArrival: new Date(arrivalMs).toISOString(),
    Load: resolveLoad(minutesFromNow, seed + index),
    Feature: (seed + index) % 11 === 0 ? '' : 'WAB',
    Type: resolveBusType(typicalType, index, seed),
    VisitNumber: 1,
  };
}

function simulateServiceArrivals(stop: BusStop, now: Date): BusServiceArrival[] {
  const nowMs = now.getTime();
  const epochSeconds = Math.floor(nowMs / 1000);

  return stop.Services.map((svc, idx) => {
    const seed = hashCode(`${stop.BusStopCode}-${svc.ServiceNo}`);
    const freqSec = svc.BaseFrequencyMin * 60;
    const phaseShift = seed % freqSec;
    const secToNext = freqSec - ((epochSeconds + phaseShift) % freqSec);

    const firstMin = Math.floor(secToNext / 60);
    const firstSec = secToNext % 60;

    const gap2 = Math.max(4, svc.BaseFrequencyMin + ((seed % 3) - 1));
    const gap3 = Math.max(5, svc.BaseFrequencyMin + (((seed >> 2) % 4) - 1));

    const secondMin = firstMin + gap2;
    const thirdMin = secondMin + gap3;
    const hasThird = (seed + idx) % 9 !== 0;

    return {
      ServiceNo: svc.ServiceNo,
      Operator: svc.Operator,
      NextBus: buildArrivalInstance(
        nowMs,
        firstMin,
        firstSec,
        stop.BusStopCode,
        svc.Destination,
        svc.TypicalType,
        0,
        seed
      ),
      NextBus2: buildArrivalInstance(
        nowMs,
        secondMin,
        (firstSec + 18) % 60,
        stop.BusStopCode,
        svc.Destination,
        svc.TypicalType,
        1,
        seed
      ),
      NextBus3: hasThird
        ? buildArrivalInstance(
            nowMs,
            thirdMin,
            (firstSec + 34) % 60,
            stop.BusStopCode,
            svc.Destination,
            svc.TypicalType,
            2,
            seed
          )
        : null,
    };
  }).sort(sortServiceArrivals);
}

function sortServiceArrivals(a: BusServiceArrival, b: BusServiceArrival): number {
  const numA = parseInt(a.ServiceNo, 10);
  const numB = parseInt(b.ServiceNo, 10);
  if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
    return numA - numB;
  }
  return a.ServiceNo.localeCompare(b.ServiceNo);
}

function normalizeOperator(op?: string): OperatorCode {
  if (op === 'SMRT' || op === 'TTS' || op === 'GAS' || op === 'SBST') {
    return op;
  }
  return 'SBST';
}

function normalizeLoad(load?: string): BusLoadCode {
  if (load === 'SDA' || load === 'LSD' || load === 'SEA') {
    return load;
  }
  return 'SEA';
}

function normalizeType(type?: string): BusTypeCode {
  if (type === 'DD' || type === 'BD' || type === 'SD') {
    return type;
  }
  return 'SD';
}

function resolveDestinationLabel(destinationCode?: string, fallback?: string): string {
  if (fallback) return fallback;
  if (destinationCode) {
    const knownDestStop = SINGAPORE_BUS_STOPS.find((s) => s.BusStopCode === destinationCode);
    if (knownDestStop) return knownDestStop.Description;
    return `Stop ${destinationCode}`;
  }
  return 'Terminal';
}

function normalizeLtaInstance(
  raw: LtaArrivalInstanceRaw | undefined,
  knownDestination?: string
): BusArrivalInstance | null {
  if (!raw || !raw.EstimatedArrival) {
    return null;
  }

  return {
    OriginCode: raw.OriginCode ?? '',
    DestinationCode: raw.DestinationCode ?? '',
    DestinationName: resolveDestinationLabel(raw.DestinationCode, knownDestination),
    EstimatedArrival: raw.EstimatedArrival,
    Load: normalizeLoad(raw.Load),
    Feature: raw.Feature === 'WAB' ? 'WAB' : '',
    Type: normalizeType(raw.Type),
    VisitNumber: Number(raw.VisitNumber) || 1,
  };
}

function normalizeLtaPayload(payload: LtaBusArrivalV3Payload): BusArrivalResponse {
  const matched = SINGAPORE_BUS_STOPS.find((s) => s.BusStopCode === payload.BusStopCode);
  const firstDigit = payload.BusStopCode[0] || '0';
  const regionFallback = REGION_BY_PREFIX[firstDigit]?.region ?? 'Central';

  const services: BusServiceArrival[] = (payload.Services ?? [])
    .map((svc) => {
      const knownSvc = matched?.Services.find((s) => s.ServiceNo === svc.ServiceNo);
      const nextBus = normalizeLtaInstance(svc.NextBus, knownSvc?.Destination);
      if (!nextBus) return null;

      return {
        ServiceNo: svc.ServiceNo,
        Operator: normalizeOperator(svc.Operator),
        NextBus: nextBus,
        NextBus2: normalizeLtaInstance(svc.NextBus2, knownSvc?.Destination),
        NextBus3: normalizeLtaInstance(svc.NextBus3, knownSvc?.Destination),
      };
    })
    .filter((item): item is BusServiceArrival => item !== null)
    .sort(sortServiceArrivals);

  return {
    BusStopCode: payload.BusStopCode,
    RoadName: matched?.RoadName ?? 'Singapore Bus Network',
    Description: matched?.Description ?? `Bus Stop ${payload.BusStopCode}`,
    Region: matched?.Region ?? regionFallback,
    Services: services,
    FetchedAt: new Date().toISOString(),
    DataSource: 'lta-v3',
  };
}

export function getAllBusStops(): BusStop[] {
  return SINGAPORE_BUS_STOPS;
}

export function searchBusStops(query: string): BusStop[] {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) {
    return SINGAPORE_BUS_STOPS.slice(0, 8);
  }

  return SINGAPORE_BUS_STOPS.filter((stop) => {
    if (stop.BusStopCode.includes(trimmed)) return true;
    if (stop.Description.toLowerCase().includes(trimmed)) return true;
    if (stop.RoadName.toLowerCase().includes(trimmed)) return true;
    if (stop.Region.toLowerCase().includes(trimmed)) return true;
    if (stop.Services.some((s) => s.ServiceNo.toLowerCase() === trimmed || s.ServiceNo.toLowerCase().startsWith(trimmed))) {
      return true;
    }
    return false;
  });
}

export function isValidBusStopCode(code: string): boolean {
  return /^\d{5}$/.test(code.trim());
}

export async function fetchApiHealth(): Promise<ApiHealthStatus | null> {
  try {
    const res = await fetch('/api/health');
    if (!res.ok) return null;
    return (await res.json()) as ApiHealthStatus;
  } catch {
    return null;
  }
}

export async function fetchBusArrivals(
  busStopCode: string,
  serviceNo?: string
): Promise<BusArrivalResponse> {
  const cleanCode = busStopCode.trim();
  const cleanService = serviceNo?.trim();

  if (!isValidBusStopCode(cleanCode)) {
    throw new Error('Bus stop code must be exactly 5 digits (e.g. 04121).');
  }

  const params = new URLSearchParams({ BusStopCode: cleanCode });
  if (cleanService) {
    params.set('ServiceNo', cleanService);
  }

  try {
    const res = await fetch(`/api/busarrival?${params.toString()}`);

    if (res.ok) {
      const payload = (await res.json()) as LtaBusArrivalV3Payload;
      return normalizeLtaPayload(payload);
    }

    const errBody = (await res.json().catch(() => null)) as { error?: string; code?: string } | null;

    if (res.status === 503 && errBody?.code === 'MISSING_API_KEY') {
      return buildPreviewResponse(
        cleanCode,
        cleanService,
        'LTA_ACCOUNT_KEY is not configured on the server yet — showing preview schedule.'
      );
    }

    throw new Error(errBody?.error || `Arrival request failed (${res.status}).`);
  } catch (err) {
    if (err instanceof TypeError) {
      return buildPreviewResponse(
        cleanCode,
        cleanService,
        'Server endpoint unavailable — showing preview schedule.'
      );
    }
    throw err;
  }
}

function buildPreviewResponse(
  cleanCode: string,
  cleanService: string | undefined,
  notice: string
): BusArrivalResponse {
  const matched = SINGAPORE_BUS_STOPS.find((stop) => stop.BusStopCode === cleanCode);
  const stop = matched ?? createPreviewStop(cleanCode);
  const now = new Date();
  let services = simulateServiceArrivals(stop, now);
  if (cleanService) {
    services = services.filter((s) => s.ServiceNo.toLowerCase() === cleanService.toLowerCase());
  }

  return {
    BusStopCode: stop.BusStopCode,
    RoadName: stop.RoadName,
    Description: stop.Description,
    Region: stop.Region,
    Services: services,
    FetchedAt: now.toISOString(),
    DataSource: 'preview',
    Notice: notice,
    IsPreviewGenerated: !matched,
  };
}

export function formatMinutesRemaining(estimatedIso: string, nowMs: number): {
  label: string;
  minutes: number;
  isArriving: boolean;
  clockTime: string;
} {
  const targetMs = new Date(estimatedIso).getTime();
  const diffSec = Math.max(0, Math.floor((targetMs - nowMs) / 1000));
  const minutes = Math.floor(diffSec / 60);

  const dateObj = new Date(targetMs);
  const clockTime = dateObj.toLocaleTimeString('en-SG', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });

  if (minutes <= 1) {
    return {
      label: 'Arr',
      minutes,
      isArriving: true,
      clockTime,
    };
  }

  return {
    label: `${minutes} min`,
    minutes,
    isArriving: false,
    clockTime,
  };
}
