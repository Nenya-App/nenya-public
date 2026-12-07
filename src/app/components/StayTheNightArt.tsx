import React from 'react';

// A flame in a chalice in a house window at night, an eight-pointed star above. A breeze puts the flame out, the house goes dark,
// and the flame lights itself again, taller. The loop runs 12 seconds, so it can be paused (WCAG 2.2.2); with reduced motion it is still.
const CSS = `
.stn-flame{transform-origin:300px 282px}
.stn-smoke,.stn-spark,.stn-breeze,.stn-dark{opacity:0}
@media (prefers-reduced-motion: no-preference){
.stn-flame{animation:stn-f 12s ease-in-out infinite}.stn-glow{animation:stn-g 12s ease-in-out infinite}.stn-smoke{animation:stn-s 12s infinite}
.stn-spark{animation:stn-p 12s infinite}.stn-breeze{animation:stn-b 12s ease-in-out infinite}.stn-dark{animation:stn-d 12s ease-in-out infinite}
.stn-paused *{animation-play-state:paused}
}
@keyframes stn-f{0%,38%{opacity:1;transform:scale(.8)}46%,60%{opacity:0;transform:scale(.2)}74%{opacity:1;transform:scale(1.18)}90%,100%{opacity:1;transform:scale(.8)}}
@keyframes stn-g{0%,38%{opacity:.8}46%,60%{opacity:.15}74%{opacity:1}100%{opacity:.8}}
@keyframes stn-s{0%,42%{opacity:0}50%,58%{opacity:.8}68%,100%{opacity:0}}
@keyframes stn-p{0%,58%{opacity:0}64%{opacity:.9}74%,100%{opacity:0}}
@keyframes stn-b{0%,28%{opacity:0;transform:translateX(-60px)}34%{opacity:.8}46%{opacity:.6;transform:translateX(40px)}52%,100%{opacity:0;transform:translateX(90px)}}
@keyframes stn-d{0%,40%{opacity:0}48%,60%{opacity:.82}72%,100%{opacity:0}}
`;

const STARS: [number, number, number][] = [[40, 50, 1.6], [95, 130, 1], [70, 260, 1.3], [520, 60, 1.2], [560, 190, 1.6], [498, 300, 1], [135, 40, 1], [455, 130, 1.1], [30, 350, 1]];
const WINDOW = 'M258 310v-62a42 42 0 0 1 84 0v62Z';

export default function StayTheNightArt() {
  const [paused, setPaused] = React.useState(false);

  return (
    <div className="mx-auto w-full max-w-xl space-y-2">
      <style>{CSS}</style>
      <svg
        viewBox="0 0 600 420"
        className={`block h-auto w-full rounded-2xl${paused ? ' stn-paused' : ''}`}
        role="img"
        aria-label="A small house on a dark hill with a candle flame in a chalice in its arched window. The flame goes out and comes back taller. An eight-pointed star shines above the house."
      >
        <defs>
          <radialGradient id="stn-star-light"><stop offset="0" stopColor="#e6efff" stopOpacity=".55" /><stop offset="1" stopColor="#e6efff" stopOpacity="0" /></radialGradient>
          <radialGradient id="stn-house-light"><stop offset="0" stopColor="#ffc46b" stopOpacity=".6" /><stop offset="1" stopColor="#ffc46b" stopOpacity="0" /></radialGradient>
        </defs>
        <rect width="600" height="420" fill="#070d1f" />
        <g fill="#dce6ff" opacity=".7">{STARS.map(([x, y, r]) => <circle key={`${x}-${y}`} cx={x} cy={y} r={r} />)}</g>
        <circle cx="300" cy="78" r="70" fill="url(#stn-star-light)" />
        <polygon points="300,44 305,66 324,54 312,73 334,78 312,83 324,102 305,90 300,112 295,90 276,102 288,83 266,78 288,73 276,54 295,66" fill="#f4f8ff" />
        <path d="M0 350C130 280 230 300 300 300S480 300 600 340v80H0Z" fill="#111a30" />
        <g className="stn-glow"><circle cx="300" cy="275" r="170" fill="url(#stn-house-light)" /></g>
        <path d="M190 318V214l110-74 110 74v104Z" fill="#1d2440" />
        <path d="M176 220l124-86 124 86" fill="none" stroke="#2b3459" strokeWidth="10" strokeLinejoin="round" />
        <path d={WINDOW} fill="#ffcf7d" />
        <path d="M300 206V310M258 262H342" stroke="#1d2440" strokeWidth="4" opacity=".55" />
        <path className="stn-dark" d={WINDOW} fill="#141a33" />
        <path d="M280 284h40c0 12-9 20-20 20s-20-8-20-20Z" fill="#c9a45c" />
        <rect x="297" y="303" width="6" height="4" fill="#b8924d" />
        <path d="M288 309c4-3 20-3 24 0Z" fill="#c9a45c" />
        <rect x="287" y="307" width="26" height="3" rx="1.5" fill="#b8924d" />
        <path className="stn-smoke" d="M300 276c-8-10 9-16 1-27s6-15 2-23" fill="none" stroke="#8a8fa6" strokeWidth="2" strokeLinecap="round" />
        <g className="stn-spark" stroke="#fff1b8" strokeWidth="2" strokeLinecap="round"><path d="M300 272v-8M293 275l-7-5M307 275l7-5" /></g>
        <g className="stn-flame">
          <g transform="translate(300 282) scale(.42)">
            <path d="M0-62C16-40 24-24 20-12 16 2-16 2-20-12-24-26-8-38 0-62Z" fill="#ffb347" />
            <path d="M0-40C9-27 13-17 11-9 8 1-8 1-11-9-13-18-4-26 0-40Z" fill="#fff1b8" />
          </g>
        </g>
        <g className="stn-breeze" fill="none" stroke="#aeb9dc" strokeWidth="2.5" strokeLinecap="round">
          <path d="M120 250c30-10 50 10 80 0s40-12 60-4" /><path d="M140 274c24-8 44 8 70 0" /><path d="M110 228c20-6 36 6 56 0" />
        </g>
        <rect x="250" y="310" width="100" height="8" rx="2" fill="#2b3459" />
        <path d="M291 318h18l78 102H213Z" fill="#ffc46b" opacity=".14" />
      </svg>
      <div className="flex justify-end">
        <button type="button" onClick={() => setPaused((p) => !p)} className="min-h-11 rounded-md px-3 text-sm text-foreground underline underline-offset-4 motion-reduce:hidden">
          {paused ? 'Play animation' : 'Pause animation'}
        </button>
      </div>
    </div>
  );
}
