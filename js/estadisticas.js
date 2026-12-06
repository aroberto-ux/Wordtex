// Estadísticas de estudio, guardadas POR NAVEGADOR (localStorage), igual que los
// favoritos. No se sincronizan con la nube: son datos personales de este dispositivo
// y los visitantes de solo lectura no pueden escribir en Firestore.
//
// Se guarda una lista de sesiones terminadas; los acumulados (totales, racha,
// actividad por día) se calculan al vuelo.

const CLAVE = 'banco.estudio.v1';
const MAX_SESIONES = 1000; // tope para no crecer sin límite

function cargar() {
  try {
    const d = JSON.parse(localStorage.getItem(CLAVE));
    if (d && Array.isArray(d.sesiones)) return d;
  } catch { /* vacío o corrupto */ }
  return { sesiones: [] };
}

function guardar(d) {
  try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch { /* lleno */ }
}

// Fecha local en formato AAAA-MM-DD (para agrupar por día sin desfase de zona).
export function claveDia(ts = Date.now()) {
  const f = new Date(ts);
  const mm = String(f.getMonth() + 1).padStart(2, '0');
  const dd = String(f.getDate()).padStart(2, '0');
  return `${f.getFullYear()}-${mm}-${dd}`;
}

// Registra una sesión de estudio terminada.
//   { asignatura, tema, ambito: 'tema'|'asig', total, sabidas, repasos }
export function registrarSesion(info) {
  if (!info || !info.total) return; // no se registran sesiones vacías
  const d = cargar();
  d.sesiones.push({
    fin: Date.now(),
    asignatura: String(info.asignatura || ''),
    tema: String(info.tema || ''),
    ambito: info.ambito === 'asig' ? 'asig' : 'tema',
    total: Number(info.total) || 0,
    sabidas: Number(info.sabidas) || 0,
    repasos: Number(info.repasos) || 0,
  });
  if (d.sesiones.length > MAX_SESIONES) d.sesiones = d.sesiones.slice(-MAX_SESIONES);
  guardar(d);
}

export function borrarEstadisticas() {
  guardar({ sesiones: [] });
}

// Calcula la racha de días consecutivos con al menos una sesión, contando hacia
// atrás desde hoy (o ayer, para no romperla si aún no se estudió hoy).
function calcularRacha(diasSet) {
  if (diasSet.size === 0) return 0;
  const hoy = claveDia();
  const ayer = claveDia(Date.now() - 86400000);
  if (!diasSet.has(hoy) && !diasSet.has(ayer)) return 0;
  let racha = 0;
  let cursor = diasSet.has(hoy) ? Date.now() : Date.now() - 86400000;
  while (diasSet.has(claveDia(cursor))) {
    racha += 1;
    cursor -= 86400000;
  }
  return racha;
}

// Devuelve un resumen listo para pintar.
export function resumen({ dias = 14 } = {}) {
  const { sesiones } = cargar();
  const diasSet = new Set(sesiones.map((s) => claveDia(s.fin)));

  const totSesiones = sesiones.length;
  const totProblemas = sesiones.reduce((n, s) => n + s.total, 0);
  const totSabidas = sesiones.reduce((n, s) => n + s.sabidas, 0);
  const totRepasos = sesiones.reduce((n, s) => n + s.repasos, 0);
  // Acierto = sabidas a la primera / intentos totales (sabidas + repasos).
  const intentos = totSabidas + totRepasos;
  const acierto = intentos > 0 ? Math.round((totSabidas / intentos) * 100) : 0;

  // Actividad de los últimos `dias` días (problemas estudiados por día).
  const porDia = [];
  for (let i = dias - 1; i >= 0; i--) {
    const clave = claveDia(Date.now() - i * 86400000);
    const total = sesiones.filter((s) => claveDia(s.fin) === clave).reduce((n, s) => n + s.total, 0);
    porDia.push({ clave, total });
  }

  return {
    totSesiones,
    totProblemas,
    totSabidas,
    totRepasos,
    acierto,
    racha: calcularRacha(diasSet),
    diasActivos: diasSet.size,
    porDia,
    ultimas: sesiones.slice(-8).reverse(),
  };
}
