// WhatsApp: número y mensaje que se abre ya escrito
const WHATSAPP = '5493413415578';
const TENGO = 'La tengo en (nota de voz / solo la letra / ya grabada): ';
const paquete = (nombre, precio) => `Hola Josías, me interesa el paquete ${nombre} (USD ${precio}).\nMi canción trata de: \n${TENGO}\nDura más o menos: `;
const MENSAJES = {
  general: `Hola Josías, quiero producir una canción de adoración.\nTrata de: \n${TENGO}\nMe gustaría lanzarla en: `,
  canciones: 'Hola Josías, escuché las canciones de tu página y quiero que la mía suene así.\nLa que más me gustó: \nMi canción trata de: ',
  idea: 'Hola Josías, quiero enviarte la idea de mi canción.\nTrata de: \nAhora te mando la nota de voz.',
  voz: 'Hola Josías, quiero enviarte una prueba de mi voz para saber cómo grabar mi canción.\nPienso grabar con (celular / home studio / estudio): ',
  estandar: paquete('Estándar', 300),
  profesional: paquete('Profesional', 450),
  premium: paquete('Premium', 750),
  pago: 'Hola Josías, quiero saber cómo hago el pago desde Estados Unidos.\nMi canción trata de: \nEl paquete que me interesa: '
};
document.querySelectorAll('[data-wa]').forEach(a => {
  a.href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(MENSAJES[a.dataset.wa] || MENSAJES.general)}`;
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
const portada = video.querySelector('img');
const play = document.createElement('button');
play.type = 'button';
play.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 3.5v17l14-8.5z"/></svg><span>Reproducir</span>';
video.append(play);
const titulo = t => t.querySelector('strong').textContent;
function marco(id, nombre, desde = 0) {
  const f = document.createElement('iframe');
  f.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0&playsinline=1${desde ? `&start=${desde}` : ''}`;
  f.title = nombre;
  f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
  f.referrerPolicy = 'strict-origin-when-cross-origin';
  f.allowFullscreen = true;
  return f;
}
// Testimonios: al dar play a uno se detiene todo lo demás
const testimonios = [...document.querySelectorAll('.testimonios video')];
const callar = menos => testimonios.forEach(v => v !== menos && v.pause());
testimonios.forEach(v => v.addEventListener('play', () => {
  callar(v);
  if (ejemplo.querySelector('iframe')) ejemplo.replaceChildren(botonEjemplo);
  if (video.querySelector('iframe')) video.replaceChildren(portada, play);
}));
// Ejemplo del inicio: suena ahí mismo, desde el coro
const ejemplo = document.getElementById('ejemplo'), botonEjemplo = ejemplo.querySelector('button');
botonEjemplo.onclick = () => {
  callar();
  if (video.querySelector('iframe')) video.replaceChildren(portada, play);
  ejemplo.replaceChildren(marco(botonEjemplo.dataset.id, botonEjemplo.dataset.titulo, botonEjemplo.dataset.desde));
};
function reproducir(t) {
  callar();
  temas.forEach(x => x.toggleAttribute('aria-current', x === t));
  t.setAttribute('aria-current', 'true');
  portada.src = t.dataset.img;
  ahora.querySelector('h3').textContent = titulo(t);
  ahora.querySelector('.artista').textContent = t.querySelector('.tema-texto > span').textContent;
  ahora.querySelector('.creditos').innerHTML = t.nextElementSibling.innerHTML;
  ejemplo.replaceChildren(botonEjemplo); // que no suenen dos canciones a la vez
  const f = marco(t.dataset.id, titulo(t));
  video.replaceChildren(f);
  if (video.getBoundingClientRect().top < 80) video.scrollIntoView({ block: 'start' });
}
play.onclick = () => reproducir(temas.find(t => t.hasAttribute('aria-current')) || temas[0]);
temas.forEach(t => t.addEventListener('click', e => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  e.preventDefault();
  reproducir(t);
}));
