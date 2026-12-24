// 地標與風景插畫。每個地標畫在 120x120 的格子，地面在 y=108
const G = 'M8 108Q60 98 112 108Q60 118 8 108Z';
const tree = (x, y, s, c = '#6f8c5a', d = '#5b7749') =>
  `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-3 0V-22H3V0Z" fill="#8a6246"/><path d="M0-62C16-62 22-46 20-36C26-22 14-12 0-12C-14-12-26-22-20-36C-22-46-16-62 0-62Z" fill="${c}"/><path d="M4-61C16-60 22-46 20-36C26-22 14-12 2-12C14-24 14-44 4-61Z" fill="${d}"/></g>`;
const ART = {
  base: `<path d="${G}" fill="#a9764f"/><path d="M22 106V46H98V106Z" fill="#f7e6cd"/><path d="M72 46H98V106H72Z" fill="#e5c9a4"/><path d="M16 48L60 26L104 48Z" fill="#c8613f"/><path d="M60 26L104 48H72Z" fill="#a94d30"/><path d="M50 106V84Q60 74 70 84V106Z" fill="#7a5138"/>${[30,46,62,80].map(x=>`<rect x="${x}" y="56" width="10" height="12" rx="2" fill="#7fb0b4"/>`).join('')}<path d="M59 27V4" stroke="#7a5138" stroke-width="3" stroke-linecap="round"/><path d="M60 5L82 11L60 18Z" fill="#e8743b"/>`,
  sign: `<path d="${G}" fill="#8f7d43"/><path d="M57 108V18H65V108Z" fill="#8a6246"/><path d="M61 18H65V108H61Z" fill="#6f4c35"/><path d="M50 26H94L106 36L94 46H50Z" fill="#e8743b"/><path d="M50 40H100L94 46H50Z" fill="#c75d2a"/><path d="M72 54H26L14 64L26 74H72Z" fill="#7fb0b4"/><path d="M72 68H18L26 74H72Z" fill="#63969b"/><path d="M52 82H84L92 89L84 96H52Z" fill="#f7e6cd"/>${tree(20,106,.5)}`,
  tent: `<path d="${G}" fill="#6f8350"/>${tree(98,104,.9)}<path d="M60 34L104 106H16Z" fill="#e9a23f"/><path d="M60 34L104 106H74Z" fill="#cc8429"/><path d="M58 52L74 106H42Z" fill="#6b4a36"/><path d="M58 52L42 106H34Z" fill="#f7e6cd"/><path d="M8 106L16 92L24 106Z" fill="#e8743b"/><path d="M12 106L16 98L20 106Z" fill="#fbd76f"/>`,
  wood: `<path d="${G}" fill="#577046"/>${tree(28,102,1.15)}${tree(92,102,1.25,'#7d9b62','#668350')}${tree(60,108,1.5,'#8fae6d','#76965a')}<path d="M44 108Q52 100 60 106Q68 100 76 108V100Q68 93 60 99Q52 93 44 100Z" fill="#fff4dd"/>`,
  tower: `<path d="${G}" fill="#7d8b52"/><path d="M36 106L46 52H74L84 106H77L69 58H51L43 106Z" fill="#8a6246"/><path d="M40 84L78 70M42 70L80 88" stroke="#6f4c35" stroke-width="4"/><path d="M34 44H86V54H34Z" fill="#a97a55"/><path d="M40 24H80V44H40Z" fill="#f7e6cd"/><path d="M62 24H80V44H62Z" fill="#e5c9a4"/><path d="M32 26L60 8L88 26Z" fill="#4f8f96"/><path d="M60 8L88 26H64Z" fill="#3e767c"/><rect x="47" y="29" width="12" height="10" rx="2" fill="#6b4a36"/>`,
  trail: `<path d="${G}" fill="#84704a"/>${tree(24,102,.95,'#a3a25f','#8a8a4d')}<path d="M52 110Q74 92 58 78Q46 66 70 52H78Q62 68 72 78Q90 94 78 110Z" fill="#f3dfb8"/><path d="M92 106V48" stroke="#6b4a36" stroke-width="5" stroke-linecap="round"/><path d="M92 50Q92 40 102 40" stroke="#6b4a36" stroke-width="4" fill="none"/><path d="M96 42H108L110 58H94Z" fill="#fbd76f"/><path d="M96 38H108V43H96ZM94 58H110V62H94Z" fill="#6b4a36"/>`,
  city: `<circle cx="60" cy="58" r="34" fill="#fbd76f"/><path d="${G}" fill="#667262"/><path d="M12 106V62H34V106Z" fill="#7fb0b4"/><path d="M34 106V36H58V106Z" fill="#3f6f78"/><path d="M58 106V52H82V106Z" fill="#f7e6cd"/><path d="M82 106V70H108V106Z" fill="#c8613f"/>${[44,56,68,80,92].map(y=>`<path d="M39 ${y}H53" stroke="#fbd76f" stroke-width="4"/>`).join('')}${[60,72,84].map(y=>`<path d="M63 ${y}H77" stroke="#c9a57c" stroke-width="4"/>`).join('')}`,
  gate: `<path d="${G}" fill="#7d8b52"/><path d="M18 108V56Q18 14 60 14Q102 14 102 56V108Z" fill="#d8b98d"/><path d="M60 14Q102 14 102 56V108H86V58Q86 30 60 14Z" fill="#bd9b6e"/><path d="M32 108V58Q32 30 60 30Q88 30 88 58V108Z" fill="#8a5237"/><path d="M60 30V108" stroke="#5f3725" stroke-width="3"/><circle cx="54" cy="74" r="3" fill="#fbd76f"/><circle cx="66" cy="74" r="3" fill="#fbd76f"/>`,
};
const icon = (k, cls = '') => `<svg class="${cls}" viewBox="0 0 120 120" aria-hidden="true">${ART[k]}</svg>`;

// 遠近三層山丘
function hills(a, b, c) {
  return `<svg viewBox="0 0 1200 500" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 210C140 120 260 110 400 180C540 90 700 70 860 170C980 110 1100 120 1200 170V500H0Z" fill="${a}"/>
  <path d="M0 310C200 220 360 240 540 300C740 210 960 220 1200 300V500H0Z" fill="${b}"/>
  <path d="M0 400C260 340 520 350 720 390C900 350 1060 360 1200 390V500H0Z" fill="${c}"/></svg>`;
}
const cloud = '<svg class="cloud" viewBox="0 0 200 70" aria-hidden="true"><path d="M20 66C-4 66-2 38 24 38C26 14 62 6 78 24C94-4 142 2 146 30C180 22 202 60 172 66Z" fill="#fff8ea"/></svg>';
