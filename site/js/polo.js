// Polo hatch em vista lateral, desenhado em escala: 1 unidade = 1 cm (4,06 m de comprimento, 2,57 m entre eixos).
const RODA = 31.5, EIXO_T = 68, EIXO_D = 324, CHAO = 150, CY = CHAO - RODA;

const raios = [0, 72, 144, 216, 288].map((a) => `<g transform="rotate(${a})"><path d="M-6.4-4.5-3.9-21.6h2.9L-.7-5zM6.4-4.5 3.9-21.6H1L.7-5z" fill="url(#p-aro)"/></g>`).join('');
const roda = (x) => `<g transform="translate(${x} ${CY})"><circle r="${RODA}" fill="#0d0f10"/><circle r="29.6" fill="none" stroke="#24282b" stroke-width="1.2"/><circle r="22.6" fill="#1a1d1f"/><circle r="13.5" fill="#33383c"/><circle r="13.5" fill="none" stroke="#4a5055" stroke-width="1"/>
  <g class="gira"><circle r="22.4" fill="none" stroke="#c6ccd0" stroke-width="1.7"/>${raios}<circle r="6.2" fill="#aab1b6"/><circle r="3.1" fill="#3b4146"/></g></g>`;

const CORPO = `M13 131 C7 128 5 122 5 114 L3.5 101 C3 93 5 87 7 82 L9 63 C10 57 14 52 18 47 L32 19 C34 14 38 11 44 9.500 C70 4.500 103 2.500 135 3 C168 3.500 195 7 214 16 C238 27 262 41 281 52 C312 55 345 60 368 69 C384 75 396 82 400 92 C403 100 404 110 402 120 C401 127 397 131 389 132 L361 133 C362 107 346 81 324 81 C302 81 286 107 287 134 L105 134 C106 107 90 81 68 81 C46 81 30 107 31 132 Z`;

export const POLO = `<svg class="polo" viewBox="-6 -2 456 156" aria-hidden="true">
<defs>
  <linearGradient id="p-lata" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#dfe3e5"/><stop offset=".3" stop-color="#b9c0c4"/><stop offset=".47" stop-color="#a3abb0"/><stop offset=".5" stop-color="#c2c8cc"/><stop offset=".7" stop-color="#8b9399"/><stop offset="1" stop-color="#555c61"/></linearGradient>
  <linearGradient id="p-vidro" x1="0" y1="0" x2=".5" y2="1"><stop offset="0" stop-color="#47525a"/><stop offset=".5" stop-color="#20272c"/><stop offset="1" stop-color="#12161a"/></linearGradient>
  <linearGradient id="p-aro" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e2e6e8"/><stop offset="1" stop-color="#929a9f"/></linearGradient>
  <radialGradient id="p-luz" cx="0" cy=".5" r="1"><stop offset="0" stop-color="#f3f7fa" stop-opacity=".42"/><stop offset=".45" stop-color="#f3f7fa" stop-opacity=".1"/><stop offset="1" stop-color="#f3f7fa" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="204" cy="150" rx="196" ry="3.500" fill="#000" opacity=".5"/>
<g class="carroceria">
  <path class="facho" d="M394 84 450 74V128L396 91Z" fill="url(#p-luz)"/>
  <path d="M26 100h344v31H26z" fill="#0b0d0e"/>
  <path d="${CORPO}" fill="url(#p-lata)"/>
  <!-- vidros, com a coluna C larga -->
  <path d="M61 47 78 21C80 18 83 16.500 87 16 121 12 172 12 202 20 226 28 247 40 262 51.500L61 50Z" fill="#101315"/>
  <path d="M69 46.500 82 23C83 21 85 20 88 19.500 109 17 131 16 153 16.300L156 48.500Z" fill="url(#p-vidro)"/>
  <path d="M163 16.500C180 17 193 19 202 23 222 30 239 39 253 49.500L166 48.700Z" fill="url(#p-vidro)"/>
  <path d="M100 18.500 122 17 104 47.500H82ZM184 18.500 194 20.500 178 48.500H168Z" fill="#fff" opacity=".07"/>
  <path d="M61 50 262 51.500" stroke="#d9dee0" stroke-width="1.300"/>
  <!-- aerofolio e para-brisa -->
  <path d="M27 16C33 11 41 9 52 8L45 14 34 19Z" fill="#8f979c"/>
  <path d="M214 16C238 27 262 41 281 52L272 52C254 40 234 28 208 18Z" fill="#1a1f23"/>
  <path d="M19 47 32 21 38 20 27 48Z" fill="#1a1f23"/>
  <!-- vincos duplos na lateral -->
  <path d="M30 67C120 60 260 61 362 73" fill="none" stroke="#eef1f2" stroke-width="1.300" opacity=".85"/>
  <path d="M30 68.500C120 61.500 260 62.500 362 74.500" fill="none" stroke="#596168" stroke-width="1.100"/>
  <path d="M34 74C120 67 260 68 350 79" fill="none" stroke="#5f676d" stroke-width=".9" opacity=".8"/>
  <path d="M110 119C170 115 235 115 284 119" fill="none" stroke="#dce0e2" stroke-width="1" opacity=".5"/>
  <!-- portas, macanetas e saia -->
  <path d="M160 50C161 80 160 105 157 129M262 52C270 72 272 104 268 129H112M78 50C84 62 98 80 106 105" fill="none" stroke="#4a5157" stroke-width="1"/>
  <path d="M133 72h18M237 74h18" stroke="#e8ebed" stroke-width="3.600" stroke-linecap="round"/>
  <path d="M133 74h18M237 76h18" stroke="#596168" stroke-width="1" stroke-linecap="round"/>
  <path d="M105 128 287 128 287 134 105 134Z" fill="#23282b"/>
  <!-- para-lamas -->
  <path d="M31 132C30 107 46 81 68 81S106 107 105 134M287 134C286 107 302 81 324 81S362 107 361 133" fill="none" stroke="#3d4449" stroke-width="1.600"/>
  <!-- traseira -->
  <path d="M9 62C17 59 31 60 40 64L36 78C26 79 14 80 7 81Z" fill="#8d1f1b"/>
  <path class="lanterna" d="M12 66C20 64 29 65 35 67L33 71C25 70 17 70 11 71Z" fill="#e8483c"/>
  <path d="M5 114 30 116 31 132 13 131C7 128 5 122 5 114Z" fill="#23282b"/>
  <!-- dianteira -->
  <path d="M352 69C369 70 385 76 396 84L397 91C382 91 364 85 352 69Z" fill="#1b2024"/>
  <path class="farol" d="M364 74C376 76 386 80 393 85.500L394 88.500C383 87 373 82 364 74Z" fill="#eef4f8"/>
  <path d="M397 92 402.500 100 403 110 390 108 384 99Z" fill="#1b2024"/>
  <path d="M388 117 402.500 115C402 126 399 131 389 132L368 132.600 372 125Z" fill="#23282b"/>
  <path d="M281 52C312 55 345 60 368 69" fill="none" stroke="#f1f4f5" stroke-width="1.200" opacity=".8"/>
  <!-- retrovisor -->
  <path d="M241 51C240 43 246 40 254 41 260 42 262 46 261 52Z" fill="#a9b0b5" stroke="#4a5157" stroke-width=".8"/>
</g>
${roda(EIXO_T)}${roda(EIXO_D)}
</svg>`;

const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FREIA = 'cubic-bezier(.12,.62,.2,1)', ARRANCA = 'cubic-bezier(.6,0,.9,.45)';

// Leva o carro de um ponto a outro. As rodas giram exatamente a distancia percorrida, entao nunca patinam.
function anda(carro, de, ate, duration, easing) {
  const escala = carro.offsetWidth / 456, volta = ((ate - de) / (RODA * escala)) * (180 / Math.PI);
  const op = { duration, easing, fill: 'both' };
  carro.querySelectorAll('.gira').forEach((g) => g.animate([{ transform: 'rotate(0deg)' }, { transform: `rotate(${volta}deg)` }], op));
  return carro.animate([{ transform: `translateX(${de}px)` }, { transform: `translateX(${ate}px)` }], op).finished;
}
function balanca(carro) {
  carro.querySelector('.carroceria').animate([{ transform: 'rotate(0)' }, { transform: 'rotate(.7deg)', offset: .3 }, { transform: 'rotate(-.35deg)', offset: .62 }, { transform: 'rotate(0)' }], { duration: 760, easing: 'ease-in-out' });
}
export async function chega(carro) {
  if (!carro || calmo()) return;
  const fim = anda(carro, -(carro.offsetLeft + carro.offsetWidth + 20), 0, 2300, FREIA);
  setTimeout(() => carro.isConnected && balanca(carro), 1500);
  await fim;
}
// Toque no carro: sai pela direita e volta pela esquerda.
export async function passeia(carro) {
  if (carro.dataset.indo) return;
  carro.dataset.indo = 1;
  try {
    if (calmo()) return;
    await anda(carro, 0, carro.parentElement.clientWidth - carro.offsetLeft + 20, 1300, ARRANCA);
    if (carro.isConnected) await chega(carro);
  } finally { delete carro.dataset.indo; }
}
