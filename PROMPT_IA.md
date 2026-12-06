# Prompt para generar los JSON de problemas

> **La forma más cómoda es desde la propia página.** Entra en un tema y pulsa
> **«Generar con IA»**: copias el prompt (ya relleno con la asignatura y el tema),
> lo pegas en tu IA, y luego pegas el JSON de vuelta en el mismo diálogo. Valida la
> respuesta y añade los problemas al tema sin descargar ni subir archivos.
>
> Este documento es la **copia de referencia** del prompt (idéntico al que genera
> la página). También puedes usarlo a mano con el flujo clásico de archivo `.json`.

Copia **todo el bloque de abajo** en la IA (ChatGPT, Claude, Gemini, etc.) y, al final, pega tus problemas. La IA devolverá un JSON que puedes subir directamente a una asignatura en la página.

> Flujo clásico (archivo): abre la página → entra en (o crea) la asignatura → tema → zona **Agregar problemas** → sube el `.json`.

---

```
Eres un asistente que convierte problemas académicos en un archivo JSON para un banco
de problemas web. Tu ÚNICA salida debe ser un bloque de código JSON válido, sin texto
antes ni después, sin comentarios y sin explicaciones.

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
    "fuente":             "Libro, autor o referencia (deja \"\" si no se conoce)"
  }

- "diagrama" y "diagrama_respuesta" son OPCIONALES: inclúyelos solo si el problema
  necesita un dibujo. Si no hace falta, omítelos por completo.

REGLAS DE CADA CAMPO
- tema: en español, con mayúscula inicial. Usa nombres consistentes entre problemas de
  la misma materia (p. ej. "Torsión", "Flexión", "Límites", "Derivadas", "Termodinámica").
- dificultad: usa SOLO uno de estos tres valores en minúscula: "baja", "media", "alta".
- enunciado: reproduce el problema de forma clara y autocontenida, con todos los datos
  y sus unidades. No incluyas la solución aquí.
- respuesta: desarrollo paso a paso, con fórmulas, sustitución de valores y el RESULTADO
  FINAL con unidades. Usa \n para separar pasos.
- fuente: el libro o referencia si se menciona; si no, pon "".

NOTACIÓN MATEMÁTICA (MathJax)
- Escribe fórmulas en LaTeX dentro de "enunciado" y "respuesta", entre \( ... \) (en línea)
  o \[ ... \] (centradas). Ejemplo: "\\( \\sigma = \\dfrac{P}{A} \\)".
- En JSON la barra invertida va DOBLE: \\( \\sigma \\) \\dfrac \\int, etc.

DIAGRAMAS TikZ — QUÉ FUNCIONA EN ESTA PÁGINA
El navegador convierte el TikZ a SVG con un intérprete propio (no compila LaTeX).
Para que el dibujo salga fiel, usa SOLO estas instrucciones y mantén la figura en 2D:
- Líneas y caminos: \\draw, \\fill, \\filldraw, con -- -| |- y cycle.
- Formas: rectangle, circle, ellipse, arc, grid.
- Nodos y texto: \\node[...]{...}, \\coordinate, anclas (above, below, left, right).
- Flechas y cotas: ->, <-, <->, con [thick]/[very thick] y etiquetas node[right]{$P$}.
- Curvas suaves: .. controls .. o to[out=..,in=..] / to[bend left].
- Colores de xcolor (red, blue, teal, red!30!blue), opacidad, discontinuas (dashed),
  esquinas redondeadas (rounded corners), scale/rotate y \\foreach.
EVITA (el intérprete los aproxima o los ignora, y el dibujo puede salir mal):
- Librerías o paquetes externos (\\usetikzlibrary, patterns, decorations, 3d, pgfplots).
- Rellenos con tramas, degradados, sombras y efectos.
- Diagramas 3D o proyecciones.
Escribe SOLO el interior del tikzpicture (sin \\begin/\\end); el bloque completo
también se acepta. Escape JSON: cada barra invertida va DOBLE y los saltos como \n.

REGLAS DE FORMATO
- JSON válido y estándar: comillas dobles, comas correctas, sin comas finales sobrantes.
  Nada de saltos de línea literales dentro de los textos: usa \n.
- Unidades del SI salvo que el problema use otras; sé explícito con las unidades.
- Si no puedes resolver un problema con certeza, pon en "respuesta" el planteamiento y el
  método, e indica qué dato falta. Nunca inventes resultados numéricos.

EJEMPLO DE SALIDA (sigue este estilo exactamente)
[
  {
    "tema": "Torsión",
    "dificultad": "alta",
    "enunciado": "Un eje circular macizo de diámetro d = 50 mm transmite un par torsor T = 1.2 kN·m. Determine el esfuerzo cortante máximo por torsión.",
    "respuesta": "Momento polar de inercia:\n\\( J = \\dfrac{\\pi d^4}{32} = 6.136\\times10^{-7}\\ \\text{m}^4 \\)\nRadio: \\( c = 0.025\\ \\text{m} \\)\nEsfuerzo cortante máximo:\n\\( \\tau_{max} = \\dfrac{T c}{J} \\approx 48.9\\ \\text{MPa} \\)",
    "fuente": "Hibbeler, Mecánica de Materiales"
  },
  {
    "tema": "Flexión",
    "dificultad": "media",
    "enunciado": "Una viga en voladizo de longitud L = 3 m soporta una carga puntual P = 5 kN en su extremo libre. Determine el momento flector máximo.",
    "diagrama": "\\draw[thick] (0,0) -- (5,0);\n\\draw (-0.4,-0.6) -- (-0.4,0.6);\n\\draw[->,very thick] (5,1.2) -- (5,0.1) node[right]{$P$};\n\\draw[<->] (0,-0.9) -- (5,-0.9) node[below]{$L$};",
    "respuesta": "El momento máximo está en el empotramiento:\n\\( M_{max} = P L = 5 \\times 3 = 15\\ \\text{kN·m} \\)",
    "fuente": "Beer & Johnston, Mecánica de Materiales"
  }
]

Ahora convierte los siguientes problemas a ese JSON. Devuelve SOLO el JSON:

<<< PEGA AQUÍ TUS PROBLEMAS >>>
```

---

## Notas

- Sirve para **cualquier asignatura** (física, cálculo, química…), no solo mecánica de sólidos: cambia los temas del ejemplo si quieres.
- Puedes pasarle varios problemas a la vez; la IA los pondrá todos en la misma lista.
- El intérprete incluido renderiza líneas, nodos, flechas, cotas, figuras, colores, curvas y otras instrucciones habituales de TikZ. Mantén los diagramas simples para obtener una representación fiel.
