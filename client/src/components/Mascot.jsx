// Traject, la mascotte copilote : un petit repère vert avec un visage.
// state : 'idle' (respire et cligne des yeux), 'think' (calcul en cours), 'alert' (petit saut pour prévenir).
export default function Mascot({ state = 'idle', className = '' }) {
  return (
    <svg className={`mascot ${className}`} data-state={state} viewBox="0 0 62 70" aria-hidden="true">
      <ellipse className="mascot-shadow" cx="31" cy="66" rx="16" ry="3" fill="#0f1b3d" />
      <g className="mascot-body">
        <path d="M31 4C17 4 7 14 7 27c0 15 18 30 24 35 6-5 24-20 24-35C55 14 45 4 31 4z" fill="#1aa86c" />
        <path d="M31 4C17 4 7 14 7 27c0 3 .7 6 2 9 3-13 12-22 26-24-2-5-2-8-4-8z" fill="#1fbf7a" opacity=".6" />
        <g className="mascot-eyes">
          <ellipse cx="23" cy="25" rx="4" ry="5" fill="#fff" />
          <ellipse cx="39" cy="25" rx="4" ry="5" fill="#fff" />
          <circle cx={state === 'think' ? 25 : 24} cy={state === 'think' ? 24 : 26} r="2.2" fill="#0f1b3d" />
          <circle cx={state === 'think' ? 41 : 40} cy={state === 'think' ? 24 : 26} r="2.2" fill="#0f1b3d" />
        </g>
        {state === 'think' ? (
          <circle cx="31" cy="36" r="2.4" fill="#0f1b3d" />
        ) : (
          <path d="M25 35q6 5 12 0" fill="none" stroke="#0f1b3d" strokeWidth="2.4" strokeLinecap="round" />
        )}
        <circle cx="17" cy="33" r="2.5" fill="#ff8fab" opacity=".55" />
        <circle cx="45" cy="33" r="2.5" fill="#ff8fab" opacity=".55" />
      </g>
    </svg>
  );
}
