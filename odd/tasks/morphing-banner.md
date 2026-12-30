# Icono de Java y banner que se transforma

- Objetivo: Taza de Java en el stack y partículas del banner que forman IA, laptop, red neuronal y mundo en bucle
- Rama: main
- Commits: al terminar cada tarea

## Plan

**1. Icono de Java** (`tech_stack.svg`)
- Cambio el icono actual por la taza de café con vapor de Java, en el mismo blanco y tamaño que los demás.

**2. Banner con partículas que se transforman** (`scripts/build.mjs`, `assets/banner.svg`)
- Las mismas partículas viajan de una figura a la siguiente, a la derecha de tu nombre, en este orden:
  1. Las siglas **IA**
  2. Una **laptop**
  3. Una **red neuronal**: nodos en capas, unidos por líneas
  4. Un **mundo** como el icono de Website: círculo con meridianos y ecuador
  5. Vuelta a **IA**, en bucle y sin saltos
- Cada figura se mantiene unos 3 segundos para que se reconozca. El cambio dura cerca de 1,5 segundos y las partículas no salen todas a la vez, para que parezca polvo que se reordena.
- Alrededor queda algo de polvo suelto flotando, como ahora. Tu nombre no cambia y ninguna figura lo tapa.
- Con «reducir movimiento» activado, se ve una figura quieta.

**Fuera:** el pet, los botones, los textos y el contador de streak. Uso **IA** tal como lo escribiste, aunque el perfil esté en inglés; si prefieres **AI**, dímelo.

**Comprobación:** capturas en Chromium de cada figura, de las transiciones y del cierre del bucle, en escritorio y móvil. También reviso que el archivo siga siendo ligero y que la animación vaya fluida.

**Publicación:** no hago push hasta que me lo pidas.

## Requisitos

- S1. "mejora el icono de java, ya que este debe ser una taza"
- S2. "haz mejor que las particulas se vayan convirtiendo en esto: las sigas IA, laptop, unas redes neuraneles, un mundo tipo el icono de website y que se repita tipo loop"

## Tareas

- [x] T1 — Icono de Java con la taza
  - Evidencia: Captura de tech_stack.svg en Chromium: Java se muestra como la taza con vapor, alineada con el resto
- [x] T2 — Partículas del banner que se transforman
  - Evidencia: Capturas de assets/banner.svg en 8 momentos entre 1,5 s y 19,5 s: IA, laptop, red neuronal, mundo y vuelta a IA; a 17,95 s y 18,1 s no hay salto
- [x] T3 — Comprobación final en escritorio y móvil
  - Evidencia: README por la API de Markdown de GitHub en Chromium a 880 px (claro) y 390 px (oscuro); con movimiento reducido IA queda quieta (0 píxeles de diferencia); 30 fps sin fotogramas perdidos, igual que sin banner; 179 KB, 43 KB comprimido

## Riesgo

ninguno: solo imágenes del perfil. Falta verlo publicado, tras el push.

## Registro

- 2026-12-30: Trabajo iniciado.
- 2026-12-30: En Chromium la propiedad CSS translate no movió los círculos del SVG: se usa transform con el punto intermedio de cada viaje ya calculado.
