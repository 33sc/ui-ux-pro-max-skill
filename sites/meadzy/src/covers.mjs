// Original record-sleeve artwork for each mix, drawn as inline SVG.
// One collection: same grid, same catalogue strip, different composition per genre.
// Text uses the site's own fonts (Anton, Instrument Serif), loaded by the page.

const strip = (m, i, c) => `
  <g font-family="'Instrument Sans',system-ui,sans-serif" font-size="9" letter-spacing="1.4" fill="${c.ink}" opacity=".78">
    <text x="16" y="286">MZ–0${i + 1}</text>
    <text x="284" y="286" text-anchor="end">MEADZY · SOUTHSEA</text>
  </g>`;

const art = {
  soul: (c) => `
    <rect width="300" height="300" fill="${c.bg}"/>
    <circle cx="150" cy="334" r="190" fill="${c.ink}"/>
    <circle cx="150" cy="334" r="150" fill="none" stroke="${c.accent}" stroke-width="10"/>
    <circle cx="150" cy="334" r="118" fill="none" stroke="${c.accent}" stroke-width="5" opacity=".7"/>
    <circle cx="150" cy="334" r="92" fill="none" stroke="${c.accent}" stroke-width="2" opacity=".5"/>
    <text x="22" y="92" font-family="'Instrument Serif',Georgia,serif" font-style="italic" font-size="92" fill="${c.ink}">Soul</text>
    <text x="24" y="120" font-family="'Instrument Sans',system-ui,sans-serif" font-size="11" letter-spacing="3" fill="${c.ink}">LIVE AT OUTSIDE-IN</text>`,

  disco: (c) => `
    <rect width="300" height="300" fill="${c.bg}"/>
    <g fill="${c.accent}">
      <polygon points="150,30 270,150 150,270 30,150" opacity=".95"/>
    </g>
    <g fill="${c.bg}">
      <polygon points="150,78 222,150 150,222 78,150"/>
    </g>
    <g fill="${c.ink}"><polygon points="150,118 182,150 150,182 118,150"/></g>
    <g stroke="${c.ink}" stroke-width="3">
      <line x1="0" y1="18" x2="300" y2="18"/><line x1="0" y1="26" x2="300" y2="26"/>
    </g>
    <text x="16" y="62" font-family="Anton,Impact,sans-serif" font-size="40" fill="${c.ink}">DISCO</text>
    <text x="284" y="262" text-anchor="end" font-family="Anton,Impact,sans-serif" font-size="40" fill="${c.ink}">FUNK</text>`,

  house: (c) => {
    let cells = '';
    for (let r = 0; r < 4; r++) for (let q = 0; q < 4; q++) {
      const x = 24 + q * 64, y = 24 + r * 54;
      const k = (r * 4 + q);
      const fill = k === 6 ? c.accent : (k % 3 === 0 ? c.ink : 'none');
      cells += `<rect x="${x}" y="${y}" width="52" height="42" fill="${fill}" stroke="${c.ink}" stroke-width="2"/>`;
    }
    return `
    <rect width="300" height="300" fill="${c.bg}"/>${cells}
    <text x="22" y="266" font-family="Anton,Impact,sans-serif" font-size="46" fill="${c.ink}">HOUSE</text>`;
  },

  eighties: (c) => {
    let lines = '';
    for (let i = 0; i < 9; i++) {
      const y = 182 + i * i * 1.6 + i * 6;
      lines += `<line x1="0" y1="${y.toFixed(1)}" x2="300" y2="${y.toFixed(1)}" stroke="${c.accent}" stroke-width="${(1 + i * 0.35).toFixed(2)}"/>`;
    }
    for (let i = -6; i <= 6; i++) lines += `<line x1="150" y1="182" x2="${150 + i * 70}" y2="300" stroke="${c.accent}" stroke-width="1.2" opacity=".7"/>`;
    return `
    <rect width="300" height="300" fill="${c.bg}"/>
    <clipPath id="sun80"><rect x="0" y="0" width="300" height="182"/></clipPath>
    <g clip-path="url(#sun80)">
      <circle cx="150" cy="182" r="84" fill="${c.accent}"/>
      <rect x="40" y="150" width="220" height="5" fill="${c.bg}"/><rect x="40" y="162" width="220" height="7" fill="${c.bg}"/><rect x="40" y="174" width="220" height="9" fill="${c.bg}"/>
    </g>${lines}
    <text x="20" y="70" font-family="Anton,Impact,sans-serif" font-size="64" fill="${c.ink}">80s</text>`;
  },

  latin: (c) => {
    let rays = '';
    for (let i = 0; i < 12; i++) {
      const a = Math.PI + (i + 0.5) * Math.PI / 12;
      rays += `<line x1="${(150 + Math.cos(a) * 86).toFixed(1)}" y1="${(196 + Math.sin(a) * 86).toFixed(1)}" x2="${(150 + Math.cos(a) * 150).toFixed(1)}" y2="${(196 + Math.sin(a) * 150).toFixed(1)}" stroke="${c.accent}" stroke-width="6" stroke-linecap="round"/>`;
    }
    return `
    <rect width="300" height="300" fill="${c.bg}"/>${rays}
    <path d="M70 196a80 80 0 0 1 160 0Z" fill="${c.ink}"/>
    <rect x="0" y="196" width="300" height="104" fill="${c.accent}" opacity=".9"/>
    <path d="M0 232 Q75 214 150 232 T300 232" fill="none" stroke="${c.bg}" stroke-width="4"/>
    <text x="150" y="268" text-anchor="middle" font-family="Anton,Impact,sans-serif" font-size="30" letter-spacing="2" fill="${c.bg}">LATIN HOUSE</text>`;
  },

  humpday: (c) => `
    <rect width="300" height="300" fill="${c.bg}"/>
    <g font-family="Anton,Impact,sans-serif" fill="${c.ink}">
      <text x="14" y="104" font-size="96" letter-spacing="-1">HUMP</text>
      <text x="14" y="194" font-size="96" letter-spacing="-1" fill="none" stroke="${c.ink}" stroke-width="2">DAY</text>
    </g>
    <rect x="14" y="210" width="272" height="44" fill="${c.accent}"/>
    <text x="24" y="243" font-family="Anton,Impact,sans-serif" font-size="30" fill="${c.bg}">HOUSIN'</text>
    <circle cx="258" cy="70" r="20" fill="none" stroke="${c.accent}" stroke-width="3"/><circle cx="258" cy="70" r="4" fill="${c.accent}"/>`,
};

export function cover(mix, i) {
  const c = mix.colors;
  const body = (art[mix.art] || art.house)(c);
  return `<svg class="sleeve-art" viewBox="0 0 300 300" role="img" aria-label="${mix.title} sleeve artwork" xmlns="http://www.w3.org/2000/svg">${body}${strip(mix, i, c)}</svg>`;
}
