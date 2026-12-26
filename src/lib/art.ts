// Drawings. Light comes from the upper left; every prop stands on y=104 of a 100x110 box.
const shade = 'rgba(20,22,74,.28)'
const shadow = (x: number, w: number) => `<ellipse cx="${x}" cy="104" rx="${w}" ry="5" fill="rgba(10,12,60,.38)"/>`
const planet = `<ellipse cx="50" cy="104" rx="24" ry="4" fill="rgba(10,12,60,.3)"/><defs><clipPath id="pc"><circle cx="50" cy="52" r="27"/></clipPath></defs>
    <g transform="rotate(-18 50 52)"><path d="M6 52a44 12 0 0 1 88 0" fill="none" stroke="#ffe9a0" stroke-width="6"/></g>
    <circle cx="50" cy="52" r="27" fill="#57d9b0"/><g clip-path="url(#pc)"><path d="M20 40c18-8 30 6 60-4v10c-24 9-40-3-60 4z" fill="#a5f0d6"/><path d="M20 66c20-6 34 5 60-3v8c-22 7-40-2-60 3z" fill="#34b892"/><circle cx="36" cy="38" r="40" fill="none" stroke="${shade}" stroke-width="22"/></g>
    <g transform="rotate(-18 50 52)"><path d="M6 52a44 12 0 0 0 88 0" fill="none" stroke="#ffd83d" stroke-width="6"/></g>
    <g fill="#fff"><path d="M14 14l2.500 7 7 2.500-7 2.500-2.500 7-2.500-7-7-2.500 7-2.500z"/><path d="M84 78l2 5 5 2-5 2-2 5-2-5-5-2 5-2z"/><circle cx="82" cy="14" r="2.500"/></g>`
const PROPS: Record<string, string> = {
  engineering: shadow(50, 42) + `<rect x="24" y="16" width="52" height="38" rx="4" fill="#14164a"/><rect x="28" y="20" width="44" height="30" fill="#8fd3ff"/><path d="M58 20h14v30H46z" fill="#b8e4ff"/>
    <g fill="#14164a"><rect x="32" y="25" width="13" height="5"/><rect x="41" y="33" width="17" height="5" fill="#ff8038"/><rect x="52" y="41" width="14" height="5"/></g><path d="M44 54h12v8H44z" fill="#0a0c3c"/>
    <path d="M14 62h72l8 34H6z" fill="#fff"/><path d="M78 62h8l8 34H82z" fill="#c9d6ee"/><path d="M6 96h88v6a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#8f9bc9"/>
    <g>${['#ff8038', '#ffd83d', '#14164a', '#14164a', '#14164a', '#57d9b0', '#ff8038', '#14164a'].map((c, i) => `<rect x="${19 + (i % 4) * 16 - (i > 3 ? 1.5 : 0)}" y="${68 + (i > 3 ? 13 : 0)}" width="12" height="8" rx="2" fill="${c}"/>`).join('')}</g>`,
  design: shadow(50, 22) + `<g transform="translate(21 -7) scale(.58)">${planet.slice(planet.indexOf('/>') + 2)}</g>
    <path d="M50 58v9M45 63l5 5 5-5" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <g transform="translate(21 41) scale(.6)"><path d="M33 104c0-12 9-14 10-30h14c1 16 10 18 10 30-8 5-26 5-34 0z" fill="#fff"/><path d="M52 74h5c1 16 10 18 10 30-3 2-7 3-11 3.500C58 92 53 88 52 74z" fill="#c9d6ee"/><circle cx="50" cy="62" r="15" fill="#fff"/><path d="M56 48a15 15 0 0 1-10 28.500A18 18 0 0 0 56 48z" fill="#c9d6ee"/><path d="M39 77h22" stroke="#57d9b0" stroke-width="6" stroke-linecap="round"/></g>`,
  ai: shadow(48, 30) + `<path d="M46 22V10" stroke="#14164a" stroke-width="4"/><circle cx="46" cy="8" r="5" fill="#ffd83d"/><rect x="22" y="20" width="48" height="36" rx="9" fill="#c3a8ff"/><path d="M60 20h1a9 9 0 0 1 9 9v18a9 9 0 0 1-9 9h-1z" fill="#9b7de0"/><rect x="28" y="28" width="34" height="19" rx="7" fill="#14164a"/><circle cx="38" cy="37" r="4" fill="#ffd83d"/><circle cx="53" cy="37" r="4" fill="#ffd83d"/>
    <path d="M30 60h32l5 36H25z" fill="#c3a8ff"/><path d="M54 60h8l5 36H56z" fill="#9b7de0"/><path d="M34 96v7M57 96v7" stroke="#14164a" stroke-width="9" stroke-linecap="round"/><path d="M28 66L17 82" stroke="#c3a8ff" stroke-width="8" stroke-linecap="round"/><path d="M62 66l13 14" stroke="#9b7de0" stroke-width="8" stroke-linecap="round"/>
    ${[-22, 2, 26].map((r, i) => `<g transform="rotate(${r} 78 90)"><rect x="70" y="56" width="19" height="28" rx="3" fill="${['#fff', '#ffd83d', '#fff'][i]}" stroke="#14164a" stroke-width="1.500"/><circle cx="79.500" cy="70" r="4" fill="${['#ff8038', '#14164a', '#57d9b0'][i]}"/></g>`).join('')}`,
  hex: shadow(54, 42) + `<path d="M8 74v18l24 13h36l24-13V74z" fill="#3b7fb8"/><path d="M68 105l24-13V74L68 87z" fill="#2c659a"/>
    <path d="M32 61h36l24 13-24 13H32L8 74z" fill="#8fd3ff"/><path d="M33 63.500h34l19.500 10.500L67 84.500H33L13.500 74z" fill="none" stroke="#ffd83d" stroke-width="2.500"/>
    <path d="M36 66.500h28L78 74l-14 7.500H36L22 74z" fill="none" stroke="#e8283c" stroke-width="4"/>
    <ellipse cx="54" cy="76" rx="13" ry="4" fill="${shade}"/><path d="M39 75c0-11 6-13 6-26h10c0 13 6 15 6 26-5 3.500-17 3.500-22 0z" fill="#fff"/><path d="M52 49h3c0 13 6 15 6 26-2 1.500-5 2.300-8 2.600C56 66 53 60 52 49z" fill="#c9d6ee"/>
    <circle cx="50" cy="36" r="13" fill="#fff"/><path d="M55 24a13 13 0 0 1-9 24.400A15 15 0 0 0 55 24z" fill="#c9d6ee"/><path d="M41 49h18" stroke="#ff8038" stroke-width="5" stroke-linecap="round"/>`,
  dance: shadow(48, 28) + `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g stroke="#d95b17" stroke-width="13"><path d="M50 72l18 10-5 20"/><path d="M50 46l24-3 13-17"/></g>
    <g stroke="#ff8038" stroke-width="13"><path d="M50 72L36 86l-6 16"/><path d="M50 46L28 34l-3-22"/></g><path d="M50 48v22" stroke="#ff8038" stroke-width="22"/></g><circle cx="50" cy="24" r="12" fill="#ff8038"/>
    <path d="M25 12l3 22 22 12 24-3 13-17M50 24v48L36 86l-6 16M50 72l18 10-5 20" fill="none" stroke="#fff" stroke-width="2.200"/>
    <g fill="#fff">${[[25, 12], [28, 34], [50, 46], [74, 43], [87, 26], [50, 24], [50, 72], [36, 86], [30, 102], [68, 82], [63, 102]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.600"/>`).join('')}</g>`,
  spark: shadow(54, 32) + `<path d="M72 12l8 4v88l-8-2z" fill="#a8480f"/><rect x="18" y="10" width="58" height="94" rx="5" fill="#ffd83d"/><rect x="23" y="15" width="48" height="84" rx="2" fill="#f0562f"/>
    <circle cx="50" cy="44" r="19" fill="#ffd83d"/><path d="M36 99c1-12 9-16 11-28l-17-3c-4-1-4-5-1-6l16-9 1-30 8 17 5-17 6 24c3 14-1 20 2 30 2 9 4 14 4 22z" fill="#14164a"/>
    <circle cx="49" cy="58" r="2.200" fill="#ffd83d"/><path d="M42 82c8 4 17 4 26 0M39 90c10 4 21 4 31 0" stroke="#ffd83d" stroke-width="3" fill="none"/>`,
  stars: planet,
  horror: shadow(52, 34) + `<g transform="rotate(-13 40 100)"><rect x="14" y="18" width="50" height="78" rx="5" fill="#7b4fd6"/><path d="M24 30l30 54M54 30L24 84" stroke="#a988ec" stroke-width="4"/></g>
    <g transform="rotate(7 60 100)"><rect x="34" y="14" width="54" height="86" rx="5" fill="#fff"/><path d="M81 14h2a5 5 0 0 1 5 5v76a5 5 0 0 1-5 5h-2z" fill="#d6d3ea"/>
    <path d="M37 55c10-18 34-18 44 0-10 18-34 18-44 0z" fill="#14164a"/><circle cx="59" cy="55" r="11.500" fill="#ff8038"/><path d="M59 44c4.500 7 4.500 15 0 22-4.500-7-4.500-15 0-22z" fill="#14164a"/><circle cx="55" cy="50" r="2.400" fill="#fff"/>
    <path d="M47 70v9M59 73v15M70 70v7" stroke="#14164a" stroke-width="3.600" stroke-linecap="round"/></g>`,
  doodle: shadow(54, 30) + `<g transform="rotate(5 50 104)"><rect x="25" y="8" width="54" height="95" rx="10" fill="#0a0c3c"/><rect x="21" y="8" width="54" height="95" rx="10" fill="#14164a"/><rect x="26" y="16" width="44" height="78" rx="3" fill="#fff"/>
    <g fill="none" stroke-width="4.500" stroke-linecap="round"><path d="M32 46a16 16 0 0 1 32 0" stroke="#e8283c"/><path d="M38 46a10 10 0 0 1 20 0" stroke="#ffb01f"/><path d="M43.500 46a4.500 4.500 0 0 1 9 0" stroke="#2b46d6"/></g>
    <circle cx="48" cy="70" r="13" fill="#ffd83d" stroke="#14164a" stroke-width="2.500"/><path d="M43 67v2M53 66v2M41 74c4 5 10 5 14-1" fill="none" stroke="#14164a" stroke-width="2.800" stroke-linecap="round"/></g>`,
  dung: `<ellipse cx="54" cy="104" rx="44" ry="5" fill="rgba(10,12,60,.38)"/><defs><clipPath id="dc"><circle cx="61" cy="66" r="37"/></clipPath></defs><circle cx="61" cy="66" r="37" fill="#a8673c"/>
    <g clip-path="url(#dc)"><circle cx="48" cy="50" r="52" fill="none" stroke="#7d4726" stroke-width="22"/><g fill="#c98a58"><circle cx="50" cy="48" r="5"/><circle cx="68" cy="42" r="3.500"/><circle cx="62" cy="60" r="4"/><circle cx="42" cy="66" r="3.500"/></g><g fill="#6b3b1e"><circle cx="76" cy="62" r="5"/><circle cx="60" cy="80" r="5"/><circle cx="82" cy="82" r="4"/><circle cx="46" cy="84" r="3"/></g><path d="M52 38c3-6 12-7 15-2" stroke="#ffd83d" stroke-width="3" fill="none" stroke-linecap="round"/></g>
    <g stroke="#14164a" stroke-width="4" fill="none" stroke-linecap="round"><path d="M14 84l16-8M18 90l14-4M10 96l-5 8M17 97l4 7"/></g><ellipse cx="13" cy="88" rx="12" ry="10" fill="#14164a"/><path d="M5 83c5-5 11-5 16 0" stroke="#5a6bd8" stroke-width="2.500" fill="none"/><circle cx="16" cy="74" r="6" fill="#14164a"/><circle cx="18" cy="73" r="2" fill="#fff"/>`
}
export const tape = (c: string) => `<svg class="tape" viewBox="0 0 56 26" aria-hidden="true"><path d="M3 1l8-1 43 21-3 4-6 1L2 6z" fill="${c}"/><path d="M53 1l-8-1L2 21l4 3 5 2L55 6z" fill="${c}"/><path d="M20 12l8-4 8 4-8 5z" fill="rgba(20,22,74,.18)"/></svg>`
export const figure = `<svg viewBox="0 0 60 110"><ellipse cx="32" cy="106" rx="20" ry="4" fill="rgba(10,12,60,.4)"/>
  <g class="limb lb"><path d="M25 74v28" stroke="#0a0c3c" stroke-width="10" stroke-linecap="round"/><path d="M22 105h9" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>
  <g class="limb la"><path d="M35 74v28" stroke="#14164a" stroke-width="10" stroke-linecap="round"/><path d="M33 105h9" stroke="#fff" stroke-width="6" stroke-linecap="round"/></g>
  <g class="body"><g class="limb arm2 lb"><path d="M17 50l-5 22" stroke="#e0a900" stroke-width="9" stroke-linecap="round"/><circle cx="11" cy="76" r="5" fill="#eeb48a"/></g>
  <path d="M16 78V54c0-8 6-11 14-11s14 3 14 11v24c-8 3-20 3-28 0z" fill="#ffd83d"/><path d="M36 44c5 1 8 4 8 10v24c-3 1-6 1.700-9 2 3-12 3-24 1-36z" fill="#e8b800"/><path d="M22 45c3 6 13 6 16 0" fill="none" stroke="#e0a900" stroke-width="4"/><path d="M27 50v8M33 50v7" stroke="#fff" stroke-width="2" stroke-linecap="round"/>
  <path d="M25 36h10v9c-3 3-7 3-10 0z" fill="#d99a70"/><path d="M14 22c0-11 7-17 16-17s16 6 16 17c0 12-8 19-16 19s-16-7-16-19z" fill="#f4bd93"/><circle cx="13.500" cy="25" r="3.500" fill="#e5a57b"/><circle cx="46.500" cy="25" r="3.500" fill="#e5a57b"/>
  <path d="M12 21C10 7 18 3 20 3l1-5 4 4 4-6 3 6 6-4v6c7 2 11 8 9 17-2-4-4-6-7-8-8 2-16 1-21-1-3 2-5 5-7 9z" fill="#0a0c3c"/>
  <path d="M22 24c1.500-2 4-2 5 0M34 24c1.500-2 4-2 5 0" fill="none" stroke="#0a0c3c" stroke-width="2.200" stroke-linecap="round"/><path d="M23 30c3 6 12 6 15 0z" fill="#fff" stroke="#0a0c3c" stroke-width="1.600" stroke-linejoin="round"/>
  <g class="limb arm la"><path d="M43 50l4 22" stroke="#ffd83d" stroke-width="9" stroke-linecap="round"/><circle cx="48" cy="77" r="6" fill="#f4bd93"/></g></g>
  <g class="pow" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M80 32V20M68 36l-7-9M92 36l7-9M80 68v12M68 64l-7 9M92 64l7 9"/></g>
  <g class="you"><path d="M96 41h40v18H96z" fill="#57d9b0"/><rect x="79" y="39" width="20" height="21" rx="8" fill="#c98058"/><path d="M80 46h9M80 53h9" stroke="#8f5232" stroke-width="2" stroke-linecap="round"/></g></svg>`

let n = 0
// Each drawing gets its own clip ids, because one page can show the same prop twice.
export const prop = (name: string, cls = 'prop') => { n++; return `<svg class="${cls}" viewBox="0 0 100 110" aria-hidden="true">${PROPS[name].replace(/(id="|url\(#)(pc|dc)/g, `$1$2${n}`)}</svg>` }
