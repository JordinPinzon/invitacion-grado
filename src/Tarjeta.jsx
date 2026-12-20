import { CONFIG, horaTexto } from './config.js'

// Engranaje SVG reutilizable
export function Gear({ x, y, r, teeth = 12, color, hole = '#0a1a33', spin = 'cw', dur = 30 }) {
  const pts = []
  const n = teeth * 4
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2
    const rr = i % 4 < 2 ? r : r * 0.82
    pts.push(`${(x + rr * Math.cos(a)).toFixed(1)},${(y + rr * Math.sin(a)).toFixed(1)}`)
  }
  return (
    <g className={`tj-gear ${spin}`} style={{ transformOrigin: `${x}px ${y}px`, animationDuration: `${dur}s` }}>
      <polygon points={pts.join(' ')} fill={color} />
      <circle cx={x} cy={y} r={r * 0.62} fill={hole} opacity=".55" />
      <circle cx={x} cy={y} r={r * 0.5} fill="none" stroke={color} strokeWidth={r * 0.08} />
      <circle cx={x} cy={y} r={r * 0.16} fill={color} />
    </g>
  )
}

const GOLD = 'url(#tjGold)'
const BLUE = 'url(#tjBlue)'

export function CardOnly({ guest, className = '' }) {
  return (
        <div className={`tj-card ${className}`} role="img" aria-label="Tarjeta de invitación a la celebración de grado">
          <svg className="tj-bg" viewBox="0 0 500 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
              <linearGradient id="tjGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ffe08a" /><stop offset=".5" stopColor="#e0a93a" /><stop offset="1" stopColor="#a8741c" /></linearGradient>
              <linearGradient id="tjBlue" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#7cc4ff" /><stop offset=".55" stopColor="#2f7fd6" /><stop offset="1" stopColor="#1b4f97" /></linearGradient>
              <radialGradient id="tjGlow" cx="50%" cy="50%" r="60%"><stop offset="0" stopColor="#1c3f78" /><stop offset="1" stopColor="#081428" /></radialGradient>
              <pattern id="tjGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#7cc4ff" strokeOpacity=".14" strokeWidth=".8" /></pattern>
              <pattern id="tjGrid2" width="100" height="100" patternUnits="userSpaceOnUse"><path d="M100 0H0V100" fill="none" stroke="#7cc4ff" strokeOpacity=".22" strokeWidth="1.2" /></pattern>
            </defs>
            <rect width="500" height="700" fill="url(#tjGlow)" />
            <rect width="500" height="700" fill="url(#tjGrid)" />
            <rect width="500" height="700" fill="url(#tjGrid2)" />
            {/* trazos de circuito */}
            <g fill="none" stroke="#e0b04a" strokeOpacity=".55" strokeWidth="1.4">
              <path d="M0 120h70l20 20h60" /><path d="M0 560h50l25-25h70" /><path d="M500 210h-60l-20 20h-50" /><path d="M500 610h-80l-15-15h-60" />
              <path d="M140 0v40l15 15v30" /><path d="M360 700v-50l-20-20v-30" />
            </g>
            <g fill="#e0b04a"><circle cx="150" cy="140" r="3.5" /><circle cx="145" cy="535" r="3.5" /><circle cx="370" cy="230" r="3.5" /><circle cx="345" cy="595" r="3.5" /><circle cx="155" cy="85" r="3.5" /><circle cx="340" cy="600" r="0" /></g>
            {/* trazos técnicos (plano) */}
            <g fill="none" stroke="#bfe0ff" strokeOpacity=".28" strokeWidth="1">
              <circle cx="120" cy="300" r="70" strokeDasharray="4 6" /><path d="M50 300h140M120 230v140" />
              <circle cx="400" cy="420" r="55" strokeDasharray="4 6" /><path d="M345 420h110M400 365v110" />
              <path d="M300 60l80 50M60 640l90-40" />
            </g>
            {/* destellos / bokeh */}
            <g>
              {[[60, 40, 26, .35], [430, 70, 18, .3], [470, 300, 34, .25], [30, 430, 22, .3], [90, 660, 30, .35], [440, 660, 40, .3], [250, 690, 22, .25], [300, 20, 14, .3]].map(([x, y, r, o], i) => (
                <circle key={i} cx={x} cy={y} r={r} fill="#6fb6ff" opacity={o} />
              ))}
            </g>
            {/* engranajes */}
            <Gear x={70} y={70} r={58} teeth={14} color={GOLD} dur={40} />
            <Gear x={150} y={28} r={30} teeth={10} color={BLUE} spin="ccw" dur={22} />
            <Gear x={445} y={150} r={46} teeth={12} color={BLUE} dur={34} />
            <Gear x={470} y={60} r={26} teeth={9} color={GOLD} spin="ccw" dur={18} />
            <Gear x={30} y={250} r={34} teeth={10} color={BLUE} spin="ccw" dur={26} />
            <Gear x={455} y={520} r={52} teeth={14} color={GOLD} dur={44} />
            <Gear x={380} y={640} r={36} teeth={11} color={BLUE} spin="ccw" dur={24} />
            <Gear x={60} y={600} r={44} teeth={12} color={BLUE} dur={30} />
            <Gear x={120} y={670} r={22} teeth={8} color={GOLD} spin="ccw" dur={16} />
            {/* destello dorado */}
            <g className="tj-burst" transform="translate(440 300)">
              {Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 0L3 -40L-3 -40Z" fill="#ffe08a" opacity=".7" transform={`rotate(${i * 30})`} />)}
              <circle r="6" fill="#fff4c9" />
            </g>
            {/* regla */}
            <g transform="translate(18 330) rotate(-8)">
              <rect width="26" height="260" rx="3" fill="#e9eef5" opacity=".92" />
              {Array.from({ length: 26 }, (_, i) => <path key={i} d={`M0 ${10 + i * 9.6}h${i % 5 === 0 ? 14 : 8}`} stroke="#1b3a66" strokeWidth="1.2" />)}
            </g>
          </svg>

          <div className="tj-panel">
            <p className="tj-small">Te invito a mi</p>
            <h2 className="tj-title">Celebración<br />de grado</h2>
            <p className="tj-small">en honor a mi título de</p>
            <p className="tj-career">{CONFIG.titulo}</p>
            {guest && (<>
              <span className="tj-rule" />
              <p className="tj-small">Con mucho cariño para</p>
              <p className="tj-guest">{guest}</p>
            </>)}
            <span className="tj-rule" />
            <p className="tj-date">Sábado 26 de diciembre</p>
            <p className="tj-date">{horaTexto()}</p>
            <p className="tj-place">{CONFIG.lugar}</p>
            <p className="tj-foot">¡Te espero!</p>
          </div>
        </div>
  )
}

export default function Tarjeta({ guest }) {
  return (
    <section id="tarjeta" className="section">
      <div className="wrap tj-wrap">
        <CardOnly guest={guest} />
        <p className="hint tj-hint">Diseño de tarjeta de prueba. Dime si la quieres como pestaña de la invitación, como portada o como imagen para enviar.</p>
      </div>
    </section>
  )
}
