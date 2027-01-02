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

// The colors of cesarmiguelvillegasflores.site, in its dark theme.
const GROUND = "#1A2332";
const SAND = "#E4D7C6";
const LIGHT = "#F8F0E4";
const GRAY = "#A5ACB9";
const LINE = "#364258";
const AURA = "#5D6677";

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

// The figures that the particles of the cover form, in order. Each one gives BOLD points for the
// big particles and FINE ones for the small, so that every particle has a place in all of them.
const BOLD_DOTS = 280;
const FINE_DOTS = 420;
const CENTER = { x: 985, y: 198 };

const inside = ([x, y], polygon) => {
    let is = false;
    polygon.forEach(([ax, ay], i) => {
        const [bx, by] = polygon[(i + 1) % polygon.length];
        if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) is = !is;
    });
    return is;
};
const circle = (x, y, r, from = 0, to = 2 * Math.PI, rx = r) =>
    Array.from({ length: 49 }, (_, i) => {
        const angle = from + ((to - from) * i) / 48;
        return [x + Math.cos(angle) * rx, y + Math.sin(angle) * r];
    });

function figures(next) {
    // Points at the same distance along lines, with a little noise across them.
    const along = (lines, count, noise) => {
        const pieces = lines.flatMap((line) => line.slice(1).map((end, i) => [line[i], end]));
        const lengths = pieces.map(([a, b]) => Math.hypot(b[0] - a[0], b[1] - a[1]));
        const step = lengths.reduce((sum, length) => sum + length, 0) / count;
        const points = [];
        let piece = 0;
        let passed = 0;
        for (let i = 0; i < count; i++) {
            const at = (i + 0.5) * step;
            while (at > passed + lengths[piece]) passed += lengths[piece++];
            const [a, b] = pieces[piece];
            const t = (at - passed) / lengths[piece];
            const off = () => (next() - 0.5) * noise;
            points.push([a[0] + (b[0] - a[0]) * t + off(), a[1] + (b[1] - a[1]) * t + off()]);
        }
        return points;
    };
    // Points that fill a shape, each one the farthest from the rest among a few candidates.
    const fill = (box, contains, count) => {
        const points = [];
        while (points.length < count) {
            let best;
            let farthest = -1;
            for (let tries = 0; tries < 14; ) {
                const point = [box[0] + next() * (box[2] - box[0]), box[1] + next() * (box[3] - box[1])];
                if (!contains(point)) continue;
                tries++;
                const near = Math.min(...points.map((p) => Math.hypot(p[0] - point[0], p[1] - point[1])), 1e9);
                if (near > farthest) [best, farthest] = [point, near];
            }
            points.push(best);
        }
        return points;
    };
    const shuffle = (points) => {
        for (let i = points.length - 1; i > 0; i--) {
            const j = Math.floor(next() * (i + 1));
            [points[i], points[j]] = [points[j], points[i]];
        }
        return points;
    };
    const split = (points) => {
        shuffle(points);
        return { bold: points.slice(0, BOLD_DOTS), fine: points.slice(BOLD_DOTS) };
    };
    const ALL = BOLD_DOTS + FINE_DOTS;

    const i = [[837, 98], [879, 98], [879, 298], [837, 298]];
    const a = [[913, 298], [1001, 98], [1045, 98], [1133, 298], [1088, 298], [1070, 255], [976, 255], [958, 298]];
    const hole = [[1023, 138], [1056, 219], [990, 219]];
    const letters = fill([837, 98, 1133, 298], (p) => inside(p, i) || (inside(p, a) && !inside(p, hole)), ALL);

    const base = [[846, 268], [1124, 268], [1144, 294], [826, 294]];
    const laptop = [
        ...along([[[872, 254], [872, 100], [1098, 100], [1098, 254], [872, 254]]], 330, 5),
        ...fill([826, 268, 1144, 294], (p) => inside(p, base), 230),
        // A prompt and some code on the screen.
        ...along([[[900, 130], [920, 146], [900, 162]]], 40, 3),
        ...along([[[938, 146], [1010, 146]], [[900, 186], [1050, 186]], [[900, 216], [980, 216]]], 100, 3),
    ];

    const columns = [[850, [118, 198, 278]], [985, [88, 161, 235, 308]], [1120, [158, 238]]];
    const nodes = columns.flatMap(([x, ys]) => ys.map((y) => [x, y]));
    const links = columns.slice(1).flatMap(([x, ys], c) =>
        columns[c][1].flatMap((from) => ys.map((y) => [[columns[c][0], from], [x, y]])),
    );
    // The big particles make the nodes, and the small ones the links.
    const network = {
        bold: shuffle(nodes.flatMap(([x, y], k) =>
            fill([x - 16, y - 16, x + 16, y + 16], (p) => Math.hypot(p[0] - x, p[1] - y) < 16, k < 1 ? 32 : 31),
        )),
        fine: shuffle(along(links, FINE_DOTS, 1.5)),
    };

    const { x, y } = CENTER;
    const R = 118;
    const world = along(
        [circle(x, y, R), [[x - R, y], [x + R, y]], circle(x, y, R, 0, 2 * Math.PI, R * 0.45)],
        ALL,
        5,
    );
    return [split(letters), split(laptop), network, split(world)];
}

function banner() {
    const W = 1200;
    const H = 396;
    const next = random(12);

    // Loose dust that drifts behind the figures. It fades out towards the name, which stays clean.
    const dust = Array.from({ length: 5 }, () => []);
    for (let i = 0; i < 170; i++) {
        const x = 690 + next() * 540;
        const opacity = (0.12 + next() * 0.4) * Math.min(1, (x - 660) / 200);
        dust[i % 5].push(
            `<circle cx="${n(x)}" cy="${n(next() * H)}" r="${n(0.5 + next() * 1.1)}" opacity="${opacity.toFixed(2)}"/>`,
        );
    }
    const drift = dust.map((dots, i) => {
        const angle = next() * Math.PI * 2;
        const move = `--x:${n(Math.cos(angle) * (10 + i * 3))}px;--y:${n(Math.sin(angle) * (10 + i * 3))}px`;
        return `<g class="d" style="${move};animation-duration:${9 + ((i * 7) % 11)}s">${dots.join("")}</g>`;
    });

    // A particle travels between places that are about as far to the right, not at random, so
    // that a figure turns into the next one instead of exploding.
    const shapes = figures(next);
    const particles = ["bold", "fine"].flatMap((size) => {
        const lists = shapes.map((shape) =>
            shape[size]
                .map((point) => ({ point, order: point[0] + (next() - 0.5) * 90 }))
                .sort((a, b) => a.order - b.order)
                .map(({ point }) => point),
        );
        return lists[0].map((_, i) => {
            const places = lists.map((list) => list[i]);
            const angle = next() * Math.PI * 2;
            const far = 15 + next() * 55;
            // Where each trip bends: halfway, but out of the straight line.
            const bends = places.map((from, f) => {
                const to = places[(f + 1) % places.length];
                return [(from[0] + to[0]) / 2 + Math.cos(angle) * far, (from[1] + to[1]) / 2 + Math.sin(angle) * far];
            });
            const stops = [...places, ...bends]
                .map(([x, y], k) => `--${"abcdefgh"[k]}:${n(x)}px,${n(y)}px`)
                .join(";");
            const r = size === "bold" ? 1.9 + next() * 0.9 : 1.1 + next() * 0.7;
            const late = `animation-delay:-${(next() * 0.8).toFixed(2)}s`;
            return `<circle r="${n(r)}" opacity="${n(0.6 + next() * 0.4)}" style="${stops};${late}"/>`;
        });
    });

    save("banner", `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-labelledby="t">
  <title id="t">Cesar Villegas, desarrollador de software</title>
  <style>
    .d{animation:d 12s ease-in-out infinite alternate}
    .n{animation:n 1.1s cubic-bezier(.16,1,.3,1) backwards}
    .s{animation-delay:.18s}
    .f{animation:f 1.2s backwards}
    /* Every particle rests in each figure (a to d) and goes to the next through a bend (e to h). */
    .m circle{transform:translate(var(--a));animation:m 18s infinite}
    @keyframes m{
        0%{transform:translate(var(--a))}16%{transform:translate(var(--a));animation-timing-function:cubic-bezier(.55,0,.9,.6)}20.5%{transform:translate(var(--e));animation-timing-function:cubic-bezier(.1,.4,.3,1)}
        25%{transform:translate(var(--b))}41%{transform:translate(var(--b));animation-timing-function:cubic-bezier(.55,0,.9,.6)}45.5%{transform:translate(var(--f));animation-timing-function:cubic-bezier(.1,.4,.3,1)}
        50%{transform:translate(var(--c))}66%{transform:translate(var(--c));animation-timing-function:cubic-bezier(.55,0,.9,.6)}70.5%{transform:translate(var(--g));animation-timing-function:cubic-bezier(.1,.4,.3,1)}
        75%{transform:translate(var(--d))}91%{transform:translate(var(--d));animation-timing-function:cubic-bezier(.55,0,.9,.6)}95.5%{transform:translate(var(--h));animation-timing-function:cubic-bezier(.1,.4,.3,1)}
        100%{transform:translate(var(--a))}}
    @keyframes d{from{transform:translate(calc(var(--x)*-1),calc(var(--y)*-1))}to{transform:translate(var(--x),var(--y))}}
    @keyframes n{from{opacity:0;transform:translateY(14px)}}
    @keyframes f{from{opacity:0}}
    ${STILL}
  </style>
  <defs>
    <radialGradient id="g"><stop stop-color="${AURA}" stop-opacity=".7"/><stop offset="1" stop-color="${AURA}" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="${GROUND}"/>
  <ellipse cx="${CENTER.x}" cy="${CENTER.y}" rx="380" ry="300" fill="url(#g)"/>
  <g fill="${SAND}">${drift.join("\n")}
  <g class="f"><g class="m">${particles.join("\n")}</g></g></g>
  <path class="n" fill="${SAND}" d="${outline(BOLD, "CESAR VILLEGAS", 72, 212, 84, -0.01)}"/>
  <path class="n s" fill="${GRAY}" d="${outline(REGULAR, "DESARROLLADOR DE SOFTWARE", 76, 264, 34)}"/>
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

// With no background, it needs one color for each theme of GitHub.
function pet(theme, color) {
    const SIZE = 256;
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
    save(`null-${theme}`, `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${SIZE} ${SIZE}" role="img" aria-labelledby="t">
  <title id="t">null, la mascota de qode</title>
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
  <g fill="${color}">
    <g class="p">${cells.join("\n")}</g>
    <g class="a"><g class="f" shape-rendering="crispEdges"><path d="${body}"/><path class="e" d="${eyes}"/></g></g>
  </g>
</svg>`);
}

const simpleIcon = (name) => {
    const svg = readFileSync(here(`node_modules/simple-icons/icons/${name}.svg`), "utf8");
    return `<path fill="${SAND}" d="${svg.match(/ d="([^"]+)"/)[1]}"/>`;
};
const drawn = (d) => `<path fill="none" stroke="${SAND}" stroke-width="2" d="${d}"/>`;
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
  <defs><linearGradient id="g"><stop stop-color="${LIGHT}" stop-opacity="0"/><stop offset=".5" stop-color="${LIGHT}" stop-opacity=".22"/><stop offset="1" stop-color="${LIGHT}" stop-opacity="0"/></linearGradient></defs>
  <rect width="${width}" height="${H}" fill="${GROUND}"/>
  <path class="l" transform="translate(-70)" fill="url(#g)" d="M16 0h44L44 40H0z"/>
  <rect x=".5" y=".5" width="${width - 1}" height="${H - 1}" fill="none" stroke="${LINE}"/>
  <g transform="translate(15 11.5) scale(.7083)">${icon}</g>
  <path fill="${SAND}" d="${outline(MEDIUM, label, text, 25.4, 15)}"/>
</svg>`);
}

banner();
pet("dark", SAND);
pet("light", GROUND);
[
    ["website", "Sitio web", GLOBE],
    ["github", "GitHub", simpleIcon("github")],
    ["youtube", "YouTube", simpleIcon("youtube")],
    ["instagram", "Instagram", simpleIcon("instagram")],
    ["email", "Email", MAIL],
].forEach(([name, label, icon], order) => button(name, label, icon, order));
button("portfolio", "Mi sitio web", ARROW, 0);
button("contact", "Email", MAIL, 1);
