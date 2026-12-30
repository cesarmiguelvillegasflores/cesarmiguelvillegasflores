# Perfil animado con sección de qode

- Objetivo: Portada solo con partículas, sección de qode con el pet y sus enlaces, y un diseño minimalista con animaciones y botones
- Rama: main
- Commits: al terminar cada tarea

## Plan

**Resultado:** el perfil sigue en negro y gris, en inglés y minimalista, pero con movimiento. Todo se hace con SVG animados, porque GitHub no permite CSS ni JavaScript en el README.

**1. Portada**
- Un SVG nuevo reemplaza `github_banner.jpeg`: «CESAR VILLEGAS / SOFTWARE DEVELOPER» y solo partículas a la derecha, sin el pet.
- Las partículas flotan y brillan despacio, y el texto entra con una transición suave.

**2. Sección de qode, justo debajo de la presentación**
- A la izquierda, el pet null hecho con su sprite original de qode.cli. Parpadea y flota un poco.
- A la derecha, «Founder of qode», una línea sobre la agencia y los botones en este orden:
  1. **Website**: `#`, sin destino por ahora
  2. **GitHub**: `https://github.com/qode-tech`
  3. **YouTube**: `https://www.youtube.com/@qode-12`
  4. **Instagram**: `https://www.instagram.com/qode.tech/`
  5. **Email**: `qode.software.tech@gmail.com`
- Los enlaces salen de tu perfil de la organización y del código de qode.page. La web va primero por ser el destino principal, y el correo al final como contacto.

**3. Resto del diseño**
- Botones con el mismo estilo para MonitorQ y tu correo personal.
- El stack conserva sus tecnologías, con una entrada escalonada.
- La línea «Founder of qode» sale de la presentación para no repetirla.

**Límites de GitHub**
- Los botones no pueden reaccionar al pasar el cursor, así que su animación será un brillo sutil y continuo.
- En pantallas estrechas, el pet y el texto pueden quedar uno debajo del otro.
- Las animaciones se detienen si la persona tiene activado «reducir movimiento».

**Fuera:** el contador de streak sigue igual, y no toco los repositorios de qode ni hago push.

**Archivos:** `README.md`, `tech_stack.svg`, imágenes nuevas en `assets/` y un script pequeño que las genera, para poder cambiarlas después. Se elimina `github_banner.jpeg`, que queda en el historial de git.

**Comprobación:** capturas en Chromium en ancho de escritorio y móvil, con temas claro y oscuro, en varios momentos de la animación. También revisaré que los SVG sean válidos y que los enlaces respondan. Cómo se ve en GitHub solo se confirma tras el push.

## Requisitos

- S1. "en la portada en vez del simbolo (el pet) solo sean particulas nada mas"
- S2. "debajo colocas un pet y al lado indicando que soy fundador de qode y un link a su pagina (que por ahora no lleva a nada) otro a su github, instagram correo de qode y youtube en el orden que creas conveniente"
- S3. "que siga siendo minimalista pero si puedes añadir animaciones, botones etc, seria bueno de ser posible"

## Tareas

- [x] T1 — Portada animada solo con partículas
  - Evidencia: Capturas de assets/banner.svg en Chromium a 0,3 s, 2,5 s y 7 s: solo partículas a la derecha, cambian de posición y el nombre queda legible
- [x] T2 — Sección de qode con pet y enlaces
  - Evidencia: README pasado por la API de Markdown de GitHub y capturado en Chromium a 880 px (claro y oscuro) y 390 px: pet a la izquierda, texto y cinco botones; el pet se forma con partículas y luego flota
- [x] T3 — Botones y stack con el mismo estilo
  - Evidencia: Capturas del README a 880 y 390 px con los botones MonitorQ y Email me; tech_stack.svg a 0,3 s y 3,9 s muestra la entrada escalonada y la onda
- [x] T4 — Comprobación final en escritorio y móvil
  - Evidencia: SVG válidos, todas las imágenes del README existen, enlaces externos con 200, reconstruir no cambia nada; con movimiento reducido las capturas a 0,1 s y 2,5 s son idénticas

## Riesgo

ninguno: solo imágenes y texto del perfil. Falta ver el resultado en GitHub tras el push.

## Registro

- 2026-12-30: Trabajo iniciado.
- 2026-12-30: El botón Website apunta a "#" hasta que exista la página de qode; se cambia en README.md. Las imágenes se regeneran con: cd scripts && npm install && npm run build.
