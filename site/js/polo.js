// O Polo de lado. A carroceria e uma foto de Harvey Bold (CC BY 4.0), recortada e pintada de cinza platinum;
// credito completo em LEIA-ME.md. As rodas sao desenhadas para poderem girar. Unidades: pixels da foto original.
const LARGURA = 1396, RODA = 97, EIXO_T = 225.5, EIXO_D = 1033, CY = 446.5, ARO = 73;

// Ponto em coordenada polar, com raio em fracao do aro.
const pt = (r, g) => { const a = (g * Math.PI) / 180; return `${(r * ARO * Math.sin(a)).toFixed(1)} ${(-r * ARO * Math.cos(a)).toFixed(1)}`; };
const CINCO = [0, 72, 144, 216, 288];
const larga = `M${pt(.2, -46)} L${pt(.95, -5.5)} A${ARO} ${ARO} 0 0 1 ${pt(.95, 7.5)} L${pt(.27, -20)}Z`;
const fina = `M${pt(.42, 19)} L${pt(.95, 32.5)} L${pt(.95, 37)} L${pt(.44, 24)}Z`;
const fundoRaio = `M${pt(.15, -60)} L${pt(.93, -9)} L${pt(.93, 12)} L${pt(.24, 0)}Z M${pt(.2, 0)} L${pt(.93, 30)} L${pt(.93, 41)} L${pt(.24, 40)}Z`;
const gira5 = (d, attr) => CINCO.map((a) => `<path d="${d}" transform="rotate(${a})" ${attr}/>`).join('');
const roda = (x) => `<g transform="translate(${x} ${CY})"><circle r="${RODA}" fill="#101213"/><circle r="94" fill="none" stroke="#2a2e31" stroke-width="2"/><circle r="84" fill="none" stroke="#1c1f21" stroke-width="5"/>
  <circle r="${ARO + 2}" fill="#050606"/><circle r="45" fill="#2c3033"/><circle r="45" fill="none" stroke="#4a5055" stroke-width="2"/><circle r="26" fill="#1a1d1f"/>
  <g class="gira">${gira5(fundoRaio, 'fill="#0b0c0d" stroke="#25292c" stroke-width="1"')}<circle r="${ARO}" fill="none" stroke="#c3c8cb" stroke-width="4.5"/><circle r="${ARO - 4}" fill="none" stroke="#0b0c0d" stroke-width="3"/>${gira5(larga, 'fill="url(#p-aro)"')}${gira5(fina, 'fill="#c9ced1"')}
  <circle r="19" fill="#0d0e0f"/>${CINCO.map((a) => `<circle cy="-15" r="2.6" fill="#3a3f43" transform="rotate(${a + 36})"/>`).join('')}<circle r="10" fill="#b9bfc3"/><circle r="8.3" fill="#1a1d20"/><path d="M-4.5-6 0 1.5 4.5-6M-7-3-3 6.5 0 1 3 6.5 7-3" fill="none" stroke="#d8dcde" stroke-width="1.5"/></g></g>`;

export const POLO = `<svg class="polo" viewBox="20 84 ${LARGURA} 466" aria-hidden="true">
<defs>
  <linearGradient id="p-aro" gradientUnits="userSpaceOnUse" x1="0" y1="-73" x2="0" y2="-12"><stop offset="0" stop-color="#eceff0"/><stop offset="1" stop-color="#9ba2a7"/></linearGradient>
  <radialGradient id="p-luz" cx="0" cy=".5" r="1"><stop offset="0" stop-color="#f3f7fa" stop-opacity=".42"/><stop offset=".45" stop-color="#f3f7fa" stop-opacity=".1"/><stop offset="1" stop-color="#f3f7fa" stop-opacity="0"/></radialGradient>
  <radialGradient id="p-farol"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".35" stop-color="#eaf2f8" stop-opacity=".5"/><stop offset="1" stop-color="#eaf2f8" stop-opacity="0"/></radialGradient>
</defs>
<ellipse cx="640" cy="542" rx="610" ry="10" fill="#000" opacity=".5"/>
<g class="carroceria">
  <path class="facho" d="M1222 318 1412 286V452L1228 350Z" fill="url(#p-luz)"/>
  <path d="M100 330H1160V484H1100L900 492H350L100 474Z" fill="#070809"/>
  <image href="img/polo.webp" x="20" y="90" width="1245" height="400"/>
  <ellipse class="farol" cx="1196" cy="333" rx="34" ry="24" fill="url(#p-farol)"/>
</g>
${roda(EIXO_T)}${roda(EIXO_D)}
</svg>`;

const calmo = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const FREIA = 'cubic-bezier(.12,.62,.2,1)', ARRANCA = 'cubic-bezier(.6,0,.9,.45)';

// Leva o carro de um ponto a outro. As rodas giram exatamente a distancia percorrida, entao nunca patinam.
function anda(carro, de, ate, duration, easing) {
  const escala = carro.offsetWidth / LARGURA, volta = ((ate - de) / (RODA * escala)) * (180 / Math.PI);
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
