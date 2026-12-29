// Contador de visitas propio: sin cookies, sin IP, sin datos personales.
// Guarda solo un número al azar en este navegador para no contar dos veces a la misma persona.
(() => {
  const URL_CONTAR = 'https://wydayvywmqulnofvjcmr.supabase.co/functions/v1/jb-track';
  const q = new URLSearchParams(location.search);
  let v;
  try {
    // Los dispositivos de Josías no se cuentan: se marcan al entrar a estadisticas.html o abriendo la web con ?nocontar=1
    if (q.get('nocontar') === '1') localStorage.setItem('jb_no', '1');
    if (localStorage.getItem('jb_no')) return;
    v = localStorage.getItem('jb_v');
    if (!v) localStorage.setItem('jb_v', v = crypto.randomUUID());
  } catch { v = 'sinlocal-' + String(Math.random()).slice(2); }
  if (location.hostname !== 'jbproducciones.github.io') return; // las pruebas no se cuentan
  let s = q.get('utm_source') || '';
  try { const r = new URL(document.referrer).host; if (!s && r !== location.host) s = r; } catch {}
  const enviar = (e, d = '') => {
    const cuerpo = JSON.stringify({ v, e, d, s });
    if (navigator.sendBeacon && navigator.sendBeacon(URL_CONTAR, new Blob([cuerpo], { type: 'text/plain' }))) return;
    fetch(URL_CONTAR, { method: 'POST', body: cuerpo, keepalive: true, headers: { 'content-type': 'text/plain' } }).catch(() => {});
  };
  enviar('view', 'v3');
  // Cuánto se quedan: segundos con la página a la vista (no cuenta si pasan a otra app)
  let seg = 0;
  const reloj = setInterval(() => {
    if (document.visibilityState !== 'visible') return;
    mirar();
    if ([10, 30, 60, 180].includes(++seg)) enviar('tiempo', String(seg));
    if (seg >= 180) clearInterval(reloj);
  }, 1000);
  // Hasta dónde bajan: cada parte se avisa una sola vez, cuando su comienzo pasa la mitad de la pantalla
  let faltan = [...document.querySelectorAll('.canciones,.quien,.testimonios,.proceso,.tu-voz,.precios,.pago,.preguntas,.cierre')];
  const mirar = () => {
    const ya = faltan.filter(x => x.getBoundingClientRect().top < innerHeight / 2);
    if (!ya.length) return;
    faltan = faltan.filter(x => !ya.includes(x));
    ya.forEach(x => enviar('parte', x.id || x.className));
    if (!faltan.length) removeEventListener('scroll', mirar);
  };
  addEventListener('scroll', mirar, { passive: true });
  document.querySelectorAll('.testimonios video').forEach((x, i, todos) => x.addEventListener('play', () => {
    if (!todos.avisado) { todos.avisado = true; enviar('parte', 'vio-testimonio'); }
  }));
  document.addEventListener('click', ev => {
    const wa = ev.target.closest('[data-wa]'), tema = ev.target.closest('.tema');
    if (wa) enviar('whatsapp', wa.dataset.wa);
    else if (tema) enviar('play', tema.dataset.id);
    else if (ev.target.closest('#ejemplo button')) enviar('play', ev.target.closest('button').dataset.id);
    else if (ev.target.closest('#video button')) enviar('play', (document.querySelector('.tema[aria-current]') || document.querySelector('.tema')).dataset.id);
  }, true);
})();
