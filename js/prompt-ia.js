// Prompt para pedir a una IA un JSON de problemas, y análisis de su respuesta.
//
// La fuente del prompt vive aquí (un solo lugar). PROMPT_IA.md se mantiene como
// copia de referencia para quien lea el repositorio, pero la app usa este módulo
// para generar el prompt ya rellenado con la asignatura y el tema abiertos.

// Construye el prompt. Si se pasan asignatura/tema, los inserta para que la IA
// use nombres consistentes y asigne el tema correcto.
export function construirPrompt({ asignatura = '', tema = '' } = {}) {
  const contexto = [];
  if (asignatura) contexto.push(`- La asignatura es «${asignatura}».`);
  if (tema) contexto.push(`- Todos los problemas pertenecen al tema «${tema}»: pon ese valor exacto en el campo "tema" de cada objeto.`);
  const bloqueContexto = contexto.length
    ? `\nCONTEXTO DE ESTA TANDA\n${contexto.join('\n')}\n`
    : '';

  return `Eres un asistente que convierte problemas académicos en un archivo JSON para un banco
de problemas web. Tu ÚNICA salida debe ser un bloque de código JSON válido, sin texto
antes ni después, sin comentarios y sin explicaciones.
${bloqueContexto}
FORMATO DE SALIDA
- Devuelve una LISTA (array) de objetos, incluso si hay un solo problema.
- Cada objeto representa un problema y tiene estos campos:

  {
    "tema":               "Tema del problema",
    "dificultad":         "baja" | "media" | "alta",
    "enunciado":          "Texto completo del problema.",
    "diagrama":           "(opcional) código TikZ del diagrama del enunciado",
    "respuesta":          "Solución paso a paso con el resultado final.",
    "diagrama_respuesta": "(opcional) código TikZ de un diagrama para la respuesta",
    "etiquetas":          ["(opcional)", "lista de palabras clave"],
    "fuente":             "Libro, autor o referencia (deja \\"\\" si no se conoce)"
  }

- "diagrama" y "diagrama_respuesta" son OPCIONALES: inclúyelos solo si el problema
  necesita un dibujo. Si no hace falta, omítelos por completo.
- "etiquetas" es OPCIONAL: una lista corta (2 a 5) de palabras clave en minúscula
  que ayuden a buscar y agrupar (p. ej. ["voladizo", "carga puntual"]). Omítela si
  no aporta nada.

REGLAS DE CADA CAMPO
- tema: en español, con mayúscula inicial. Usa nombres consistentes entre problemas de
  la misma materia (p. ej. "Torsión", "Flexión", "Límites", "Derivadas", "Termodinámica").
- dificultad: usa SOLO uno de estos tres valores en minúscula: "baja", "media", "alta".
- enunciado: reproduce el problema de forma clara y autocontenida, con todos los datos
  y sus unidades. No incluyas la solución aquí.
- respuesta: desarrollo paso a paso, con fórmulas, sustitución de valores y el RESULTADO
  FINAL con unidades. Usa \\n para separar pasos.
- fuente: el libro o referencia si se menciona; si no, pon "".

NOTACIÓN MATEMÁTICA (MathJax)
- Escribe fórmulas en LaTeX dentro de "enunciado" y "respuesta", entre \\( ... \\) (en línea)
  o \\[ ... \\] (centradas). Ejemplo: "\\\\( \\\\sigma = \\\\dfrac{P}{A} \\\\)".
- En JSON la barra invertida va DOBLE: \\\\( \\\\sigma \\\\) \\\\dfrac \\\\int, etc.

DIAGRAMAS TikZ — QUÉ FUNCIONA EN ESTA PÁGINA
El navegador convierte el TikZ a SVG con un intérprete propio (no compila LaTeX).
Para que el dibujo salga fiel, usa SOLO estas instrucciones y mantén la figura en 2D:
- Líneas y caminos: \\\\draw, \\\\fill, \\\\filldraw, con -- -| |- y cycle.
- Formas: rectangle, circle, ellipse, arc, grid.
- Nodos y texto: \\\\node[...]{...}, \\\\coordinate, anclas (above, below, left, right).
- Flechas y cotas: ->, <-, <->, con [thick]/[very thick] y etiquetas node[right]{$P$}.
- Curvas suaves: .. controls .. o to[out=..,in=..] / to[bend left].
- Colores de xcolor (red, blue, teal, red!30!blue), opacidad, discontinuas (dashed),
  esquinas redondeadas (rounded corners), scale/rotate y \\\\foreach.
EVITA (el intérprete los aproxima o los ignora, y el dibujo puede salir mal):
- Librerías o paquetes externos (\\\\usetikzlibrary, patterns, decorations, 3d, pgfplots).
- Rellenos con tramas, degradados, sombras y efectos.
- Diagramas 3D o proyecciones.
Escribe SOLO el interior del tikzpicture (sin \\\\begin/\\\\end); el bloque completo
también se acepta. Escape JSON: cada barra invertida va DOBLE y los saltos como \\n.

REGLAS DE FORMATO
- JSON válido y estándar: comillas dobles, comas correctas, sin comas finales sobrantes.
  Nada de saltos de línea literales dentro de los textos: usa \\n.
- Unidades del SI salvo que el problema use otras; sé explícito con las unidades.
- Si no puedes resolver un problema con certeza, pon en "respuesta" el planteamiento y el
  método, e indica qué dato falta. Nunca inventes resultados numéricos.

EJEMPLO DE SALIDA (sigue este estilo exactamente)
[
  {
    "tema": "Torsión",
    "dificultad": "alta",
    "enunciado": "Un eje circular macizo de diámetro d = 50 mm transmite un par torsor T = 1.2 kN·m. Determine el esfuerzo cortante máximo por torsión.",
    "respuesta": "Momento polar de inercia:\\n\\\\( J = \\\\dfrac{\\\\pi d^4}{32} = 6.136\\\\times10^{-7}\\\\ \\\\text{m}^4 \\\\)\\nRadio: \\\\( c = 0.025\\\\ \\\\text{m} \\\\)\\nEsfuerzo cortante máximo:\\n\\\\( \\\\tau_{max} = \\\\dfrac{T c}{J} \\\\approx 48.9\\\\ \\\\text{MPa} \\\\)",
    "fuente": "Hibbeler, Mecánica de Materiales"
  },
  {
    "tema": "Flexión",
    "dificultad": "media",
    "enunciado": "Una viga en voladizo de longitud L = 3 m soporta una carga puntual P = 5 kN en su extremo libre. Determine el momento flector máximo.",
    "diagrama": "\\\\draw[thick] (0,0) -- (5,0);\\n\\\\draw (-0.4,-0.6) -- (-0.4,0.6);\\n\\\\draw[->,very thick] (5,1.2) -- (5,0.1) node[right]{$P$};\\n\\\\draw[<->] (0,-0.9) -- (5,-0.9) node[below]{$L$};",
    "respuesta": "El momento máximo está en el empotramiento:\\n\\\\( M_{max} = P L = 5 \\\\times 3 = 15\\\\ \\\\text{kN·m} \\\\)",
    "fuente": "Beer & Johnston, Mecánica de Materiales"
  }
]

Ahora convierte los siguientes problemas a ese JSON. Devuelve SOLO el JSON:

<<< PEGA AQUÍ TUS PROBLEMAS >>>`;
}

// Quita envoltorios habituales que añaden las IA: vallas de código ```json ...
// ``` y texto antes/después del array u objeto JSON.
function limpiarRespuesta(texto) {
  let t = String(texto || '').trim();
  // Valla de código con o sin etiqueta de lenguaje.
  const valla = /^```[a-zA-Z]*\s*([\s\S]*?)\s*```$/.exec(t);
  if (valla) t = valla[1].trim();
  // Si aún hay texto alrededor, recorta desde el primer [ o { hasta su cierre.
  if (t && t[0] !== '[' && t[0] !== '{') {
    const ini = t.search(/[[{]/);
    if (ini >= 0) {
      const abre = t[ini];
      const cierra = abre === '[' ? ']' : '}';
      const fin = t.lastIndexOf(cierra);
      if (fin > ini) t = t.slice(ini, fin + 1).trim();
    }
  }
  return t;
}

const DIFICULTADES = ['baja', 'media', 'alta'];

// Analiza el texto pegado y devuelve { ok, problemas, errores, avisos }.
// `problemas` son objetos crudos (la app los sanea antes de guardarlos).
export function analizarRespuestaIA(texto) {
  const errores = [];
  const avisos = [];
  const limpio = limpiarRespuesta(texto);
  if (!limpio) return { ok: false, problemas: [], errores: ['No hay nada que analizar: pega el JSON que te devolvió la IA.'], avisos };

  let datos;
  try {
    datos = JSON.parse(limpio);
  } catch (e) {
    // Mensaje de posición para ayudar a localizar el fallo.
    const m = /position (\d+)/.exec(e.message || '');
    let detalle = e.message || String(e);
    if (m) {
      const pos = Number(m[1]);
      const linea = limpio.slice(0, pos).split('\n').length;
      detalle += ` (cerca de la línea ${linea})`;
    }
    return { ok: false, problemas: [], errores: ['El JSON no es válido: ' + detalle + '. Revisa comas, comillas y llaves.'], avisos };
  }

  let arr;
  if (Array.isArray(datos)) arr = datos;
  else if (datos && Array.isArray(datos.problemas)) arr = datos.problemas;
  else if (datos && typeof datos === 'object') arr = [datos];
  else arr = [];

  if (arr.length === 0) {
    return { ok: false, problemas: [], errores: ['El JSON no contiene ningún problema. Debe ser una lista de objetos con al menos "enunciado".'], avisos };
  }

  const validos = [];
  arr.forEach((p, i) => {
    const n = i + 1;
    if (!p || typeof p !== 'object') { errores.push(`Problema ${n}: no es un objeto.`); return; }
    if (!p.enunciado || !String(p.enunciado).trim()) { errores.push(`Problema ${n}: falta el "enunciado" (es obligatorio).`); return; }
    if (p.dificultad && !DIFICULTADES.includes(String(p.dificultad).toLowerCase())) {
      avisos.push(`Problema ${n}: dificultad «${p.dificultad}» no reconocida; se dejará sin definir (usa baja, media o alta).`);
    }
    validos.push(p);
  });

  return { ok: validos.length > 0, problemas: validos, errores, avisos };
}
