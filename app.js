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

// El video de YouTube se carga recién cuando la persona lo toca
document.querySelectorAll('.video').forEach(v => {
  const b = document.createElement('button');
  b.type = 'button';
  b.setAttribute('aria-label', `Reproducir ${v.dataset.titulo}`);
  b.innerHTML = '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3v18l16-9z"/></svg></span>';
  b.onclick = () => {
    document.querySelectorAll('.video iframe').forEach(f => { f.parentNode.querySelector('button').hidden = false; f.remove(); });
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${v.dataset.id}?autoplay=1&rel=0&playsinline=1`;
    f.title = v.dataset.titulo;
    f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    f.allowFullscreen = true;
    b.hidden = true;
    v.append(f);
    f.focus();
  };
  v.append(b);
});
