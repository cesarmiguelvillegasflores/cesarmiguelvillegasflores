// Draws the animated images of the profile into assets/. GitHub shows them as plain images, so
// everything lives inside each SVG: text as outlines (no web fonts) and motion as CSS.
// Usage: cd scripts && npm install && npm run build
import { readFileSync, writeFileSync } from "node:fs";
import opentype from "opentype.js";

const here = (path) => new URL(path, import.meta.url);
const font = (style) => {
    const file = readFileSync(here(`node_modules/@expo-google-fonts/inter/${style}/Inter_${style}.ttf`));
    return opentype.parse(file.buffer.slice(file.byteOffset, file.byteOffset + file.byteLength));
};
const BOLD = font("700Bold");
const REGULAR = font("400Regular");
const MEDIUM = font("500Medium");

const WHITE = "#F4F4F2";
const GRAY = "#B4B6B8";
const LINE = "#2A3036";

const n = (value) => +value.toFixed(1);
const outline = (face, text, x, y, size, letterSpacing = 0) =>
    face.getPath(text, x, y, size, { letterSpacing }).toPathData(1);
const widthOf = (face, text, size) => face.getAdvanceWidth(text, size);
const save = (name, svg) => writeFileSync(here(`../assets/${name}.svg`), svg.replace(/\n\s*/g, "\n").trim() + "\n");

// The same particles on every build, so that a rebuild changes nothing by itself.
function random(seed) {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}
const STILL = "@media (prefers-reduced-motion:reduce){*{animation:none!important}}";

function banner() {
    const W = 1200;
    const H = 396;
    const next = random(12);
    const bell = () => (next() + next() + next()) / 1.5 - 1;

    // Each layer drifts as one piece: the near ones are bigger, brighter and travel further.
    const LAYERS = 10;
    const layers = Array.from({ length: LAYERS }, () => []);
    const twinkles = [];
    for (let i = 0; i < 900; i++) {
        const dust = i % 5 === 0;
        // A band that rises to the right and opens up; the dust fills the rest of that side.
        const t = Math.pow(next(), 0.62);
        const x = dust ? 640 + next() * 600 : 700 + t * 540;
        const middle = 285 - t * 175 + Math.sin(t * 6) * 34;
        const y = dust ? next() * H : middle + bell() * (40 + t * 135);
        const depth = Math.floor(next() * LAYERS);
        const near = depth / (LAYERS - 1);
        const r = 0.5 + near * 1.3 + Math.pow(next(), 6) * 2;
        // Fades out towards the name, which stays clean.
        const edge = Math.min(1, Math.max(0, (x - 660) / 260));
        const opacity = (0.25 + near * 0.55 + next() * 0.2) * edge * (dust ? 0.5 : 1);
        if (opacity < 0.04) continue;
        const dot = `cx="${n(x)}" cy="${n(y)}" r="${n(r)}"`;
        if (!dust && i % 9 === 0) {
            twinkles.push(`<circle ${dot} style="animation-delay:-${n(next() * 6)}s"/>`);
        } else {
            layers[depth].push(`<circle ${dot} opacity="${opacity.toFixed(2)}"/>`);
        }
    }
    const drift = layers.map((dots, i) => {
        const angle = next() * Math.PI * 2;
        const reach = 7 + i * 2;
        const move = `--x:${n(Math.cos(angle) * reach)}px;--y:${n(Math.sin(angle) * reach)}px`;
        return `<g class="d" style="${move};animation-duration:${9 + ((i * 7) % 11)}s">${dots.join("")}</g>`;
    });

    save("banner", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">Cesar Villegas, Software Developer</title>
  <style>
    .d{animation:d 12s ease-in-out infinite alternate}
    .k circle{animation:k 6s ease-in-out infinite}
    .n{animation:n 1.1s cubic-bezier(.16,1,.3,1) backwards}
    .s{animation-delay:.18s}
    @keyframes d{from{transform:translate(calc(var(--x)*-1),calc(var(--y)*-1))}to{transform:translate(var(--x),var(--y))}}
    @keyframes k{0%,100%{opacity:.25}50%{opacity:1}}
    @keyframes n{from{opacity:0;transform:translateY(14px)}}
    ${STILL}
  </style>
  <defs>
    <linearGradient id="b"><stop stop-color="#0A0E11"/><stop offset="1" stop-color="#1B1F22"/></linearGradient>
    <radialGradient id="g"><stop stop-color="#2A2F33"/><stop offset="1" stop-color="#2A2F33" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#b)"/>
  <ellipse cx="1040" cy="190" rx="420" ry="300" fill="url(#g)"/>
  <g fill="${WHITE}">${drift.join("\n")}
  <g class="k">${twinkles.join("")}</g></g>
  <path class="n" fill="${WHITE}" d="${outline(BOLD, "CESAR VILLEGAS", 72, 212, 84, -0.01)}"/>
  <path class="n s" fill="${GRAY}" d="${outline(REGULAR, "SOFTWARE DEVELOPER", 76, 264, 34)}"/>
</svg>`);
}

// null, the pet of qode: the sprite of qode.cli (src/shared/pet.ts). # is body or eyes.
const SPRITE = [
    "......####............####..",
    "......####............####..",
    "......######..........####..",
    "......######..........####..",
    "....########################",
    "....########################",
    "....#######..............###",
    "....#######..............###",
    "....######................##",
    "....######................##",
    "....######..##........##..##",
    "....######...##.......##..##",
    "....######....##......##..##",
    "....######...##.......##..##",
    "....######..##............##",
    "##..######................##",
    "##..######................##",
    "###########..............###",
    "###########..............###",
    "..##########################",
    "..##########################",
    "....######################..",
    "....######################..",
    "..........####......####....",
    "..........####......####....",
];

function pet() {
    const SIZE = 320;
    const CELL = 8;
    const left = (SIZE - 28 * CELL) / 2;
    const top = (SIZE - 25 * CELL) / 2;
    const next = random(5);
    const isEye = (x, y) => y >= 10 && y <= 14 && x >= 12 && x <= 23;

    let body = "";
    let eyes = "";
    const cells = [];
    SPRITE.forEach((row, y) => {
        for (const run of row.matchAll(/#+/g)) {
            // A row of the face holds the body and the eyes in separate runs.
            const path = `M${left + run.index * CELL} ${top + y * CELL}h${run[0].length * CELL}v${CELL}h-${run[0].length * CELL}z`;
            if (isEye(run.index, y)) eyes += path;
            else body += path;
        }
        if (y % 2) return;
        for (let x = 0; x < 28; x += 2) {
            if (row[x] !== "#") continue;
            const angle = next() * Math.PI * 2;
            const far = 60 + next() * 110;
            const move = `--x:${Math.round(Math.cos(angle) * far)}px;--y:${Math.round(Math.sin(angle) * far)}px`;
            cells.push(
                `<circle cx="${left + (x + 1) * CELL}" cy="${top + (y + 1) * CELL}" r="${n(3 + next() * 3)}" style="${move};animation-delay:${n(next() * 0.7)}s"/>`,
            );
        }
    });

    // The particles of the cover gather here once, turn into null and leave it alone. Without
    // animations only the finished null is seen.
    save("null", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-labelledby="t">
  <title id="t">null, the pet of qode</title>
  <style>
    .p circle{opacity:0;transform-box:fill-box;transform-origin:center;animation:p 1.5s cubic-bezier(.3,0,.1,1) backwards}
    .a{animation:a .5s 1.6s backwards}
    .f{animation:f 3.6s 2.4s infinite}
    .e{transform-origin:0 ${top + 12.5 * CELL}px;animation:e 5.2s 3s infinite}
    @keyframes p{0%{opacity:0;transform:translate(var(--x),var(--y)) scale(.3)}30%{opacity:.7}95%{opacity:1;transform:none}100%{opacity:1;transform:none}}
    @keyframes a{from{opacity:0}}
    @keyframes f{0%,24%{transform:none;animation-timing-function:step-end}25%{transform:translateY(-4px);animation-timing-function:step-end}50%{transform:translateY(-8px);animation-timing-function:step-end}75%{transform:translateY(-4px);animation-timing-function:step-end}100%{transform:none}}
    @keyframes e{0%,94%,100%{transform:none}96%,98%{transform:scaleY(.2)}}
    ${STILL}
  </style>
  <defs><linearGradient id="b"><stop stop-color="#0A0E11"/><stop offset="1" stop-color="#1B1F22"/></linearGradient></defs>
  <rect width="${SIZE}" height="${SIZE}" fill="url(#b)"/>
  <g fill="${WHITE}">
    <g class="p">${cells.join("\n")}</g>
    <g class="a"><g class="f" shape-rendering="crispEdges"><path d="${body}"/><path class="e" d="${eyes}"/></g></g>
  </g>
</svg>`);
}

const simpleIcon = (name) => {
    const svg = readFileSync(here(`node_modules/simple-icons/icons/${name}.svg`), "utf8");
    return `<path fill="${WHITE}" d="${svg.match(/ d="([^"]+)"/)[1]}"/>`;
};
const drawn = (d) => `<path fill="none" stroke="${WHITE}" stroke-width="2" d="${d}"/>`;
const GLOBE = drawn("M12 2a10 10 0 1 0 0 20a10 10 0 1 0 0-20zM2 12h20M12 2c-6 6-6 14 0 20c6-6 6-14 0-20");
const MAIL = drawn("M2 4h20v16H2zM2 5l10 8L22 5");
const ARROW = drawn("M6 18L18 6M8 6h10v10");

function button(name, label, icon, order) {
    const H = 40;
    const text = 42;
    const width = Math.ceil(text + widthOf(MEDIUM, label, 15) + 16);
    // The light goes through the row from the first button to the last, then rests.
    save(`button-${name}`, `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${H}" width="${width}" height="${H}" role="img" aria-labelledby="t">
  <title id="t">${label}</title>
  <style>
    .l{animation:l 7s ${n(1.5 + order * 0.22)}s ease-in-out infinite backwards}
    @keyframes l{0%{transform:translateX(-70px)}18%,100%{transform:translateX(${width + 10}px)}}
    ${STILL}
  </style>
  <defs><linearGradient id="g"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".5" stop-color="#fff" stop-opacity=".22"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <rect width="${width}" height="${H}" fill="#14191D"/>
  <path class="l" transform="translate(-70)" fill="url(#g)" d="M16 0h44L44 40H0z"/>
  <rect x=".5" y=".5" width="${width - 1}" height="${H - 1}" fill="none" stroke="${LINE}"/>
  <g transform="translate(15 11.5) scale(.7083)">${icon}</g>
  <path fill="${WHITE}" d="${outline(MEDIUM, label, text, 25.4, 15)}"/>
</svg>`);
}

banner();
pet();
[
    ["website", "Website", GLOBE],
    ["github", "GitHub", simpleIcon("github")],
    ["youtube", "YouTube", simpleIcon("youtube")],
    ["instagram", "Instagram", simpleIcon("instagram")],
    ["email", "Email", MAIL],
].forEach(([name, label, icon], order) => button(name, label, icon, order));
button("monitorq", "MonitorQ", ARROW, 0);
button("contact", "Email me", MAIL, 1);
