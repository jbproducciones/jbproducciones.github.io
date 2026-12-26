// WhatsApp: número y mensaje que se abre ya escrito
const WHATSAPP = '5493413415578';
const MENSAJE = 'CANCIÓN. Hola Josías, tengo una canción y quiero producirla.';
document.querySelectorAll('[data-wa]').forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(a.dataset.paquete ? `${MENSAJE} Me interesa el paquete ${a.dataset.paquete}.` : MENSAJE)}`;
  a.rel = 'noopener';
});

// Dibujo de la sesión del inicio. tramos = [desde, hasta, fuerza] sobre 1.
const PISTAS = [
  ['Tu nota de voz', 'voz', [[0, 1, .8]]],
  ['Guitarra', 'suave', [[.04, .5, .55], [.54, 1, .8]]],
  ['Piano', 'suave', [[.12, .5, .5], [.54, .97, .75]]],
  ['Bajo', 'suave', [[.27, .5, .7], [.54, 1, .9]]],
  ['Batería', 'golpes', [[.27, .5, .7], [.54, .96, 1]]],
  ['Coros', 'voz', [[.54, .74, .8], [.78, 1, .95]]]
];
const caja = document.getElementById('pistas');
const ANCHO = 1200, PASO = innerWidth < 700 ? 14 : 5, BARRA = PASO * .6; // barras más anchas en el celular
PISTAS.forEach(([nombre, tipo, tramos], n) => {
  let d = '';
  for (let x = 0; x < ANCHO; x += PASO) {
    const t = x / ANCHO, tramo = tramos.find(r => t >= r[0] && t < r[1]);
    if (!tramo) continue;
    const i = x / PASO, azar = Math.abs(Math.sin(i * 12.9898 + n * 78.233) * 43758.5453) % 1;
    let f;
    if (tipo === 'voz') f = Math.max(.06, Math.abs(Math.sin(i * .17 + n)) * Math.abs(Math.sin(i * .043 + n * 2)) ** .5) * (.5 + azar * .5);
    else if (tipo === 'golpes') f = i % 8 === 0 ? 1 : i % 8 === 4 ? .75 : .12 + azar * .2;
    else f = .3 + .35 * (1 - (i % 16) / 16) + azar * .35;
    const h = Math.max(3, f * tramo[2] * 88);
    d += `M${x} ${(50 - h / 2).toFixed(1)}h${BARRA}v${h.toFixed(1)}h-${BARRA}z`;
  }
  caja.insertAdjacentHTML('beforeend',
    `<div class="pista${n ? '' : ' voz'}" style="--n:${n}"><span>${nombre}</span><svg viewBox="0 0 ${ANCHO} 100" preserveAspectRatio="none" aria-hidden="true"><path d="${d}"/></svg></div>`);
});

// El dibujo se anima una sola vez, cuando la persona llega a él
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  caja.classList.add('espera');
  new IntersectionObserver((e, o) => {
    if (e[0].isIntersecting) { caja.classList.replace('espera', 'graba'); o.disconnect(); }
  }, { threshold: .3 }).observe(caja);
}

// Reproductor: el video de YouTube se carga recién cuando la persona lo pide
const video = document.getElementById('video'), ahora = document.getElementById('ahora');
const temas = [...document.querySelectorAll('.tema')];
const play = document.createElement('button');
play.type = 'button';
play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l14-8.5z"/></svg><span>Reproducir</span>';
video.append(play);
const titulo = t => t.querySelector('strong').textContent;
function reproducir(t) {
  temas.forEach(x => x.toggleAttribute('aria-current', x === t));
  t.setAttribute('aria-current', 'true');
  ahora.querySelector('h3').textContent = titulo(t);
  ahora.querySelector('.artista').textContent = t.querySelector('.tema-texto > span').textContent;
  ahora.querySelector('.creditos').innerHTML = t.nextElementSibling.innerHTML;
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${t.dataset.id}?autoplay=1&rel=0&playsinline=1`;
  f.title = titulo(t);
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.allowFullscreen = true;
  video.replaceChildren(f);
  if (video.getBoundingClientRect().top < 80) video.scrollIntoView({ block: 'start' });
}
play.onclick = () => reproducir(temas[0]);
temas.forEach(t => t.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  reproducir(t);
}));
