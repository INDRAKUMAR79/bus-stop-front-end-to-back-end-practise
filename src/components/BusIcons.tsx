import { BusLoadCode, BusTypeCode, OperatorCode } from '../types/bus';

export function BusDeckIcon({ type, className = 'w-5 h-4' }: { type: BusTypeCode; className?: string }) {
  if (type === 'DD') {
    return (
      <svg
        viewBox="0 0 24 18"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <rect x="2" y="2" width="20" height="12" rx="2" stroke="currentColor" strokeWidth="1.5" />
        <line x1="2" y1="8" x2="22" y2="8" stroke="currentColor" strokeWidth="1.25" />
        <line x1="7" y1="2" x2="7" y2="8" stroke="currentColor" strokeWidth="1.2" />
        <line x1="12" y1="2" x2="12" y2="8" stroke="currentColor" strokeWidth="1.2" />
        <line x1="17" y1="2" x2="17" y2="8" stroke="currentColor" strokeWidth="1.2" />
        <circle cx="6.5" cy="15.5" r="1.5" fill="currentColor" />
        <circle cx="17.5" cy="15.5" r="1.5" fill="currentColor" />
      </svg>
    );
  }

  if (type === 'BD') {
    return (
      <svg
        viewBox="0 0 28 16"
        fill="none"
        className={className}
        aria-hidden="true"
      >
        <rect x="1.5" y="3" width="11" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <rect x="15.5" y="3" width="11" height="9" rx="1.5" stroke="currentColor" strokeWidth="1.5" />
        <path d="M12.5 5H15.5M12.5 10H15.5" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="5.5" cy="13.5" r="1.5" fill="currentColor" />
        <circle cx="22.5" cy="13.5" r="1.5" fill="currentColor" />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 24 16"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <rect x="2" y="3" width="20" height="9.5" rx="2" stroke="currentColor" strokeWidth="1.5" />
      <line x1="8" y1="3" x2="8" y2="8.5" stroke="currentColor" strokeWidth="1.2" />
      <line x1="15" y1="3" x2="15" y2="8.5" stroke="currentColor" strokeWidth="1.2" />
      <line x1="2" y1="8.5" x2="22" y2="8.5" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="6.5" cy="14" r="1.5" fill="currentColor" />
      <circle cx="17.5" cy="14" r="1.5" fill="currentColor" />
    </svg>
  );
}

export function WheelchairIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="9.5" cy="4" r="1.5" fill="currentColor" />
      <path
        d="M9.5 6.5V11H14L15.5 15.5M7 10.5C5.6 11.2 4.8 12.8 5.1 14.5C5.4 16.2 6.9 17.5 8.7 17.5C10.3 17.5 11.7 16.4 12.1 14.9"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function getBusTypeLabel(type: BusTypeCode): string {
  switch (type) {
    case 'DD':
      return 'Double Deck';
    case 'BD':
      return 'Bendy';
    case 'SD':
    default:
      return 'Single Deck';
  }
}

export function getLoadMeta(load: BusLoadCode): {
  label: string;
  barColor: string;
  textColor: string;
  fillPercent: string;
} {
  switch (load) {
    case 'SEA':
      return {
        label: 'Seats',
        barColor: 'bg-emerald-600',
        textColor: 'text-emerald-700',
        fillPercent: 'w-1/3',
      };
    case 'SDA':
      return {
        label: 'Standing',
        barColor: 'bg-amber-600',
        textColor: 'text-amber-700',
        fillPercent: 'w-2/3',
      };
    case 'LSD':
    default:
      return {
        label: 'Limited',
        barColor: 'bg-red-600',
        textColor: 'text-red-700',
        fillPercent: 'w-full',
      };
  }
}

export function getOperatorFullName(op: OperatorCode): string {
  switch (op) {
    case 'SBST':
      return 'SBS Transit';
    case 'SMRT':
      return 'SMRT Buses';
    case 'TTS':
      return 'Tower Transit';
    case 'GAS':
      return 'Go-Ahead SG';
  }
}
