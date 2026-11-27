export type OperatorCode = 'SBST' | 'SMRT' | 'TTS' | 'GAS';

/**
 * LTA DataMall Bus Load codes:
 * - SEA: Seats Available
 * - SDA: Standing Available
 * - LSD: Limited Standing
 */
export type BusLoadCode = 'SEA' | 'SDA' | 'LSD';

/**
 * LTA DataMall Bus Type codes:
 * - SD: Single Deck
 * - DD: Double Deck
 * - BD: Bendy (Articulated)
 */
export type BusTypeCode = 'SD' | 'DD' | 'BD';

export type BusRegion = 'Central' | 'East' | 'West' | 'North' | 'North-East';

export interface BusArrivalInstance {
  /** Origin bus stop code */
  OriginCode: string;
  /** Destination bus stop code */
  DestinationCode: string;
  /** ISO-8601 timestamp string matching LTA DataMall BusArrival v2 */
  EstimatedArrival: string;
  /** Seat / standing load indicator */
  Load: BusLoadCode;
  /** 'WAB' for Wheelchair Accessible Bus, or '' */
  Feature: 'WAB' | '';
  /** Vehicle deck configuration */
  Type: BusTypeCode;
  /** Visit number along loop/route */
  VisitNumber: number;
  /** Optional display label for destination interchange/terminal */
  DestinationName?: string;
}

export interface BusServiceArrival {
  ServiceNo: string;
  Operator: OperatorCode;
  NextBus: BusArrivalInstance;
  NextBus2: BusArrivalInstance | null;
  NextBus3: BusArrivalInstance | null;
}

export interface BusStop {
  BusStopCode: string;
  RoadName: string;
  Description: string;
  Region: BusRegion;
  Services: Array<{
    ServiceNo: string;
    Operator: OperatorCode;
    Destination: string;
    BaseFrequencyMin: number;
    TypicalType: BusTypeCode;
  }>;
}

export interface BusArrivalResponse {
  BusStopCode: string;
  RoadName: string;
  Description: string;
  Region: BusRegion;
  Services: BusServiceArrival[];
  FetchedAt: string;
  DataSource: 'lta-v3' | 'preview';
  Notice?: string;
  IsPreviewGenerated?: boolean;
}

export interface FavoriteStop {
  BusStopCode: string;
  Description: string;
  RoadName: string;
  Nickname?: string;
  PinnedServices: string[];
  AddedAt: string;
}
