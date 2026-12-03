// ---------- Configuración ----------
// En la web de un cliente real: poner su WhatsApp en NEGOCIO_WHATSAPP y quitar el modo demo.
const DEMO = true;
const NEGOCIO_WHATSAPP = '51999000000';
const BALMES_WHATSAPP = '51974467392';
const MENSAJE_BALMES = 'Hola Leandro, vi la demo de la veterinaria y quiero una web así para mi negocio.';

// Horario: día (0 = domingo) -> [abre, cierra] en horas
const HORARIO = { 0: [10, 14], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [9, 18] };

const wa = (numero, texto) => `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`;

// ---------- Enlaces de contacto con BALMES CODE ----------
document.querySelectorAll('[data-contacto-balmes]').forEach((a) => {
  a.href = wa(BALMES_WHATSAPP, MENSAJE_BALMES);
  a.target = '_blank';
  a.rel = 'noopener';
});

// ---------- Botones de reservar ----------
const dialogo = document.querySelector('[data-dialogo]');
const reservar = (texto) => {
  if (!DEMO) { window.open(wa(NEGOCIO_WHATSAPP, texto), '_blank', 'noopener'); return; }
  dialogo.querySelector('[data-dialogo-mensaje]').textContent = texto;
  dialogo.showModal();
};
document.querySelectorAll('[data-reservar]').forEach((a) => {
  a.addEventListener('click', (e) => { e.preventDefault(); reservar(a.dataset.reservar); });
});
dialogo.querySelector('[data-cerrar]').addEventListener('click', () => dialogo.close());
dialogo.addEventListener('click', (e) => { if (e.target === dialogo) dialogo.close(); });

// ---------- ¿Abierto ahora? (hora de Lima) ----------
const ahoraEnLima = () => {
  const partes = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Lima', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const v = Object.fromEntries(partes.map((p) => [p.type, p.value]));
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(v.weekday);
  return { dia, horas: Number(v.hour) + Number(v.minute) / 60 };
};
const hora12 = (h) => `${h % 12 || 12}:00 ${h < 12 ? 'a. m.' : 'p. m.'}`;
const nombresDia = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

const actualizarEstado = () => {
  const { dia, horas } = ahoraEnLima();
  const [abre, cierra] = HORARIO[dia];
  const estado = document.querySelector('[data-estado]');
  const texto = document.querySelector('[data-estado-texto]');
  const abierto = horas >= abre && horas < cierra;
  estado.classList.toggle('abierto', abierto);
  estado.classList.toggle('cerrado', !abierto);
  if (abierto) {
    texto.textContent = `Abierto ahora, hasta las ${hora12(cierra)}`;
  } else if (horas < abre) {
    texto.textContent = `Cerrado. Abrimos hoy a las ${hora12(abre)}`;
  } else {
    const manana = (dia + 1) % 7;
    texto.textContent = `Cerrado. Abrimos el ${nombresDia[manana]} a las ${hora12(HORARIO[manana][0])}`;
  }
  document.querySelectorAll('[data-horario] tr').forEach((tr) => tr.classList.toggle('hoy', Number(tr.dataset.dias) === dia));
};
actualizarEstado();
setInterval(actualizarEstado, 60000);

// ---------- ¿Qué vacuna le toca? ----------
const CALENDARIO = {
  perro: [
    { vacuna: '1.ª vacuna: Puppy', detalle: 'Protege contra parvovirus y moquillo, las enfermedades más peligrosas en cachorros.', siguiente: 'La siguiente toca en 3 semanas.' },
    { vacuna: '2.ª vacuna: Quíntuple', detalle: 'Moquillo, parvovirus, hepatitis, parainfluenza y leptospirosis.', siguiente: 'La siguiente toca en 3 semanas.' },
    { vacuna: '3.ª vacuna: Séxtuple', detalle: 'Refuerza la quíntuple y suma protección contra coronavirus canino.', siguiente: 'Después le toca la antirrábica, a los 4 meses.' },
    { vacuna: 'Antirrábica', detalle: 'Obligatoria en Perú. Protege a tu perro y a tu familia.', siguiente: 'Después, refuerzo una vez al año.' },
    { vacuna: 'Refuerzo anual', detalle: 'Séxtuple y antirrábica, una vez al año, para mantener sus defensas.', siguiente: 'Aprovecha la visita para desparasitarlo.' },
  ],
  gato: [
    { vacuna: '1.ª vacuna: Triple felina', detalle: 'Rinotraqueítis, calicivirus y panleucopenia.', siguiente: 'El refuerzo toca en 3 a 4 semanas.' },
    { vacuna: 'Refuerzo de triple felina', detalle: 'Completa la protección de la primera dosis.', siguiente: 'El siguiente refuerzo toca en 3 a 4 semanas.' },
    { vacuna: 'Triple felina y leucemia felina', detalle: 'Último refuerzo de cachorro y protección contra la leucemia felina.', siguiente: 'Después le toca la antirrábica, a los 4 meses.' },
    { vacuna: 'Antirrábica', detalle: 'Obligatoria en Perú, aunque tu gato no salga de casa.', siguiente: 'Después, refuerzo una vez al año.' },
    { vacuna: 'Refuerzo anual', detalle: 'Triple felina y antirrábica, una vez al año.', siguiente: 'Aprovecha la visita para desparasitarlo.' },
  ],
};
const EDADES = ['de 6 a 8 semanas', 'de 9 a 11 semanas', 'de 12 a 14 semanas', 'de 4 meses', 'de 1 año o más'];

const carnet = document.querySelector('[data-carnet]');
const resultado = carnet.querySelector('.resultado');
const leerCarnet = () => {
  const datos = new FormData(carnet);
  const especie = datos.get('especie');
  const edad = Number(datos.get('edad'));
  const nombre = (datos.get('nombre') || '').trim();
  return { especie, edad, nombre, info: CALENDARIO[especie][edad] };
};
const pintarCarnet = () => {
  const { info } = leerCarnet();
  carnet.querySelector('[data-vacuna]').textContent = info.vacuna;
  carnet.querySelector('[data-detalle]').textContent = info.detalle;
  carnet.querySelector('[data-siguiente]').textContent = info.siguiente;
  resultado.classList.remove('cambio'); void resultado.offsetWidth; resultado.classList.add('cambio');
};
carnet.addEventListener('change', (e) => { if (e.target.name !== 'nombre') pintarCarnet(); });
carnet.addEventListener('submit', (e) => {
  e.preventDefault();
  const { especie, edad, nombre, info } = leerCarnet();
  const quien = nombre ? `${nombre}, mi ${especie}` : `mi ${especie}`;
  reservar(`Hola, quiero reservar una cita para ${quien} ${EDADES[edad]}. Según su web, le toca: ${info.vacuna}. ¿Qué horarios tienen disponibles?`);
});
pintarCarnet();
