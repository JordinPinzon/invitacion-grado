// Ilustración principal: birrete con circuitos, en órbita
export function CapArt({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 520 520" role="img" aria-label="Birrete de graduación con circuitos">
      <defs>
        <radialGradient id="halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#123a73" stopOpacity=".9" />
          <stop offset="1" stopColor="#0a1d3a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="top" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
        <linearGradient id="topEdge" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e40af" />
          <stop offset="1" stopColor="#172f7a" />
        </linearGradient>
        <linearGradient id="base" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#1e3a8a" />
          <stop offset=".55" stopColor="#2952c8" />
          <stop offset="1" stopColor="#1e3a8a" />
        </linearGradient>
        <linearGradient id="tassel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffd166" />
          <stop offset="1" stopColor="#f6a637" />
        </linearGradient>
      </defs>

      <circle cx="260" cy="260" r="250" fill="url(#halo)" />
      <g className="orbit" fill="none" stroke="#2b6cb0" strokeOpacity=".55" strokeWidth="2" strokeDasharray="6 10">
        <circle cx="260" cy="260" r="200" />
      </g>
      <g className="orbit slow" fill="none" stroke="#2dd4bf" strokeOpacity=".25" strokeWidth="1.5" strokeDasharray="2 12">
        <circle cx="260" cy="260" r="236" />
      </g>

      {/* sombra */}
      <ellipse cx="260" cy="420" rx="120" ry="16" fill="#020a17" opacity=".55" />

      <g className="float">
        {/* base del birrete */}
        <path d="M160 250v70c0 30 200 30 200 0v-70Z" fill="url(#base)" />
        <path d="M160 320c0 30 200 30 200 0" fill="none" stroke="#5aaefc" strokeOpacity=".35" strokeWidth="2" />
        {/* circuitos sobre la base */}
        <g stroke="#2dd4bf" strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M200 270v22h28" /><path d="M320 270v30h-34" /><path d="M260 268v40" />
        </g>
        <g fill="#2dd4bf">
          <circle cx="228" cy="292" r="5" /><circle cx="286" cy="300" r="5" /><circle cx="260" cy="308" r="5" />
        </g>
        {/* tabla superior */}
        <path d="M260 150 430 215 260 280 90 215Z" fill="url(#top)" />
        <path d="M90 215v10l170 65 170-65v-10L260 280Z" fill="url(#topEdge)" />
        <path d="M260 150 430 215 260 280" fill="none" stroke="#93c5fd" strokeOpacity=".35" strokeWidth="2" />
        <path d="M150 205 260 163" stroke="#bfdbfe" strokeOpacity=".5" strokeWidth="5" strokeLinecap="round" />
        {/* código en la tabla */}
        <text x="260" y="224" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="30" fill="#e0f2fe" transform="matrix(1 0 -.35 .72 79 63)" opacity=".85">&lt;/&gt;</text>
        {/* botón y borla */}
        <g className="tassel">
          <path d="M260 215 C 330 225, 380 238, 392 250 L 392 330" fill="none" stroke="url(#tassel)" strokeWidth="5" strokeLinecap="round" />
          <path d="M380 330h24l-4 46h-16Z" fill="url(#tassel)" />
          <path d="M384 376l-3 12M392 376v14M400 376l3 12" stroke="#f6a637" strokeWidth="3" strokeLinecap="round" />
        </g>
        <ellipse cx="260" cy="215" rx="12" ry="7" fill="#ffd166" />
      </g>

      {/* partículas */}
      <g className="twinkle">
        <circle cx="70" cy="150" r="5" fill="#2dd4bf" />
        <circle cx="455" cy="120" r="6" fill="#f6a637" />
        <circle cx="470" cy="360" r="5" fill="#2dd4bf" />
        <circle cx="110" cy="420" r="6" fill="#f6a637" />
      </g>
    </svg>
  )
}

export function LogoMark({ size = 40 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <linearGradient id="lm" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1b3f8f" /><stop offset="1" stopColor="#0b1f45" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#lm)" />
      <path d="M32 15 56 26 32 37 8 26Z" fill="#5aaefc" />
      <path d="M17 31v9c8 6 22 6 30 0v-9L32 38Z" fill="#2b8ce6" />
      <path d="M48 27v12" stroke="#ffd166" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

const P = { fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round' }
export const Icon = {
  calendar: () => <svg viewBox="0 0 24 24" {...P}><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" /></svg>,
  clock: () => <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>,
  game: () => <svg viewBox="0 0 24 24" {...P}><rect x="2.5" y="7" width="19" height="11" rx="5" /><path d="M7 11v3M5.5 12.5h3" /><circle cx="15.5" cy="11.5" r=".9" fill="currentColor" /><circle cx="17.8" cy="13.6" r=".9" fill="currentColor" /></svg>,
  pin: () => <svg viewBox="0 0 24 24" {...P}><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>,
  shirt: () => <svg viewBox="0 0 24 24" {...P}><path d="M8 3 3 6l2 5 2-1v11h10V10l2 1 2-5-5-3a4 4 0 0 1-8 0Z" /></svg>,
  code: () => <svg viewBox="0 0 24 24" {...P}><path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" /></svg>,
  cap: () => <svg viewBox="0 0 24 24" {...P}><path d="M12 4 22 9 12 14 2 9Z" /><path d="M6 11v5c3 2.5 9 2.5 12 0v-5M20 10v6" /></svg>,
  left: () => <svg viewBox="0 0 24 24" {...P}><path d="m15 6-6 6 6 6" /></svg>,
  right: () => <svg viewBox="0 0 24 24" {...P}><path d="m9 6 6 6-6 6" /></svg>,
  up: () => <svg viewBox="0 0 24 24" {...P}><path d="M12 19V5M6 11l6-6 6 6" /></svg>,
  menu: () => <svg viewBox="0 0 24 24" {...P}><path d="M4 7h16M4 12h16M4 17h16" /></svg>,
  close: () => <svg viewBox="0 0 24 24" {...P}><path d="M6 6l12 12M18 6 6 18" /></svg>,
  plus: () => <svg viewBox="0 0 24 24" {...P}><path d="M12 5v14M5 12h14" /></svg>,
  minus: () => <svg viewBox="0 0 24 24" {...P}><path d="M5 12h14" /></svg>,
  check: () => <svg viewBox="0 0 24 24" {...P}><path d="m5 12 5 5L20 7" /></svg>,
  whatsapp: () => <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.3 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.1-4.5-3.9-4.7-4.1-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.4 0 .5l-.3.5-.4.4c-.1.1-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.1 1.3Z" /></svg>,
  user: () => <svg viewBox="0 0 24 24" {...P}><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6M19 3v4M17 5h4" /></svg>,
  copy: () => <svg viewBox="0 0 24 24" {...P}><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></svg>,
}
