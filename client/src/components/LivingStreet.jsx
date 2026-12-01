// La rue vivante : une fine bande décorative où passent un parent et son enfant, un cycliste,
// un bus et un piéton. Un repère tombe pour chaque étape ; pendant le calcul, tout le monde accélère.
import { CATEGORIES } from '../lib/constants';

const Leg = ({ x, y, w = 2.6, h = 10, b = false }) => (
  <rect className={`street-leg ${b ? 'street-leg-b' : ''}`} x={x} y={y} width={w} height={h} rx={w / 2} fill="#0f1b3d" />
);

const WALKERS = [
  {
    duration: 26,
    delay: -4,
    svg: (
      <svg width="34" height="36" viewBox="0 0 34 36">
        <circle cx="10" cy="5" r="4" fill="#0f1b3d" />
        <rect x="6" y="10" width="8" height="12" rx="4" fill="#7c5cf0" />
        <Leg x={7} y={21} />
        <Leg x={10.5} y={21} b />
        <circle cx="25" cy="15" r="3" fill="#0f1b3d" />
        <rect x="22" y="19" width="6" height="8" rx="3" fill="#e0508f" />
        <rect x="23" y="20" width="4" height="6" rx="2" fill="#f59e0b" opacity=".9" />
        <Leg x={23} y={26} w={2} h={6} />
        <Leg x={25.6} y={26} w={2} h={6} b />
        <path d="M14 16 L22 21" stroke="#0f1b3d" strokeWidth="1.6" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    duration: 13,
    delay: -9,
    svg: (
      <svg width="38" height="34" viewBox="0 0 38 34">
        <circle className="street-wheel" cx="8" cy="26" r="7" fill="none" stroke="#0f1b3d" strokeWidth="2" strokeDasharray="3 2" />
        <circle className="street-wheel" cx="30" cy="26" r="7" fill="none" stroke="#0f1b3d" strokeWidth="2" strokeDasharray="3 2" />
        <path d="M8 26 L17 15 L27 15 L30 26 M17 15 L21 26" stroke="#1aa86c" strokeWidth="2.4" fill="none" strokeLinejoin="round" />
        <circle cx="20" cy="4" r="3.6" fill="#0f1b3d" />
        <path d="M20 8 L18 15 L22 20" stroke="#2a78d6" strokeWidth="3.4" strokeLinecap="round" fill="none" />
      </svg>
    ),
  },
  {
    duration: 19,
    delay: -15,
    svg: (
      <svg width="52" height="30" viewBox="0 0 52 30">
        <rect x="1" y="3" width="50" height="20" rx="6" fill="#2a78d6" />
        <rect x="6" y="7" width="8" height="7" rx="2" fill="#dbeafe" />
        <rect x="17" y="7" width="8" height="7" rx="2" fill="#dbeafe" />
        <rect x="28" y="7" width="8" height="7" rx="2" fill="#dbeafe" />
        <rect x="40" y="7" width="7" height="11" rx="2" fill="#dbeafe" />
        <circle className="street-wheel" cx="13" cy="24" r="4.5" fill="#0f1b3d" stroke="#cdd6e3" strokeWidth="1.5" strokeDasharray="2 2" />
        <circle className="street-wheel" cx="39" cy="24" r="4.5" fill="#0f1b3d" stroke="#cdd6e3" strokeWidth="1.5" strokeDasharray="2 2" />
      </svg>
    ),
  },
  {
    duration: 22,
    delay: -19,
    svg: (
      <svg width="18" height="34" viewBox="0 0 18 34">
        <circle cx="9" cy="5" r="4" fill="#0f1b3d" />
        <rect x="5" y="10" width="8" height="12" rx="4" fill="#f59e0b" />
        <Leg x={6} y={21} />
        <Leg x={9.5} y={21} b />
      </svg>
    ),
  },
];

export default function LivingStreet({ stops = [], fast = false, className = '' }) {
  const pins = stops.slice(0, 8);
  return (
    <div
      className={`relative h-16 overflow-hidden rounded-2xl border border-line bg-gradient-to-b from-white to-brand-50 ${fast ? 'street-fast' : ''} ${className}`}
      aria-hidden="true"
    >
      <div className="absolute inset-x-0 bottom-2.5 border-t-[3px] border-dotted border-line" />
      {pins.map((s, i) => (
        <svg
          key={s.id || i}
          className="street-pin absolute bottom-7"
          style={{ left: `${8 + (i * 84) / Math.max(1, pins.length - 1 || 1)}%` }}
          width="16"
          height="20"
          viewBox="0 0 16 20"
        >
          <path d="M8 0C3.6 0 0 3.4 0 7.7 0 13.5 8 20 8 20s8-6.5 8-12.3C16 3.4 12.4 0 8 0z" fill={(CATEGORIES[s.category] || CATEGORIES.autre).color} />
          <circle cx="8" cy="7.5" r="3" fill="#fff" />
        </svg>
      ))}
      {WALKERS.map((w, i) => (
        <div key={i} className="street-walker" style={{ animationDuration: `${w.duration}s`, animationDelay: `${w.delay}s` }}>
          {w.svg}
        </div>
      ))}
    </div>
  );
}
