/**
 * The dirty-glass simulation behind the landing intro.
 *
 * Two stacked canvases:
 *   fog - the grime on the glass. It is painted once and then only ever erased,
 *         so the real page underneath shows through wherever it has been wiped.
 *   fx  - everything that moves: mist, droplets, runs of liquid, wet sheen.
 *
 * The scene knows nothing about React or the clock. Call step(dt) to advance
 * it, which also makes it possible to drive it frame by frame from a test.
 */

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const easeOut = (t) => 1 - (1 - t) ** 3;
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);

/* When each beat happens, in seconds. */
export const BEATS = {
    bottleIn: [0.25, 0.95],
    sprays: [1.05, 1.5, 1.95],
    sprayLength: 0.3,
    bottleOut: [2.4, 2.95],
    handIn: [2.55, 3.0],
    wipe: [3.0, 5.35],
    handOut: [5.35, 5.8],
    clear: [5.2, 5.9],
    end: 6.05,
};

/* ------------------------------ painted sprites ----------------------------- */

const makeCanvas = (w, h) => {
    const c = document.createElement('canvas');
    c.width = Math.max(1, Math.round(w));
    c.height = Math.max(1, Math.round(h));
    return c;
};

/** A bead of liquid: dark upper rim, light caustic below, hard highlight. */
const makeBead = (size) => {
    const c = makeCanvas(size, size);
    const g = c.getContext('2d');
    const r = size / 2;
    g.translate(r, r);

    const shadow = g.createRadialGradient(0, r * 0.16, r * 0.5, 0, r * 0.16, r);
    shadow.addColorStop(0, 'rgba(8,30,80,0.34)');
    shadow.addColorStop(1, 'rgba(8,30,80,0)');
    g.fillStyle = shadow;
    g.fillRect(-r, -r, size, size);

    g.save();
    g.beginPath();
    g.arc(0, 0, r * 0.78, 0, TAU);
    g.clip();
    const body = g.createLinearGradient(0, -r, 0, r);
    body.addColorStop(0, 'rgba(20,70,150,0.62)');
    body.addColorStop(0.45, 'rgba(90,175,235,0.34)');
    body.addColorStop(1, 'rgba(240,252,255,0.9)');
    g.fillStyle = body;
    g.fillRect(-r, -r, size, size);
    const rim = g.createRadialGradient(0, 0, r * 0.5, 0, 0, r * 0.78);
    rim.addColorStop(0, 'rgba(10,40,110,0)');
    rim.addColorStop(1, 'rgba(10,40,110,0.42)');
    g.fillStyle = rim;
    g.fillRect(-r, -r, size, size);
    g.restore();

    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.beginPath();
    g.ellipse(-r * 0.28, -r * 0.36, r * 0.17, r * 0.1, -0.6, 0, TAU);
    g.fill();
    return c;
};

/** Soft round eraser with slightly ragged, streaky edges like real cloth. */
const makeClothBrush = (size) => {
    const c = makeCanvas(size, size);
    const g = c.getContext('2d');
    const r = size / 2;
    const grad = g.createRadialGradient(r, r, r * 0.62, r, r, r);
    grad.addColorStop(0, 'rgba(0,0,0,0.9)');
    grad.addColorStop(0.7, 'rgba(0,0,0,0.4)');
    grad.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = grad;
    g.fillRect(0, 0, size, size);
    g.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 26; i += 1) {
        const a = rand(0, TAU);
        const d = r * rand(0.76, 1);
        g.fillStyle = `rgba(0,0,0,${rand(0.15, 0.5)})`;
        g.beginPath();
        g.ellipse(r + Math.cos(a) * d, r + Math.sin(a) * d, size * 0.05, size * 0.012, a, 0, TAU);
        g.fill();
    }
    return c;
};

/* ---------------------------------- grime ----------------------------------- */

const paintGrime = (g, w, h) => {
    const unit = Math.min(w, h);

    const base = g.createLinearGradient(0, 0, w * 0.35, h);
    base.addColorStop(0, '#c9dbe4');
    base.addColorStop(0.5, '#b4cbd6');
    base.addColorStop(1, '#a9bfca');
    g.fillStyle = base;
    g.fillRect(0, 0, w, h);

    // Blurred hints of the bright page behind the dirt, so it reads as glass.
    const glow = (x, y, r, colour) => {
        const grad = g.createRadialGradient(x, y, 0, x, y, r);
        grad.addColorStop(0, colour);
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.fillRect(0, 0, w, h);
    };
    glow(w * 0.8, h * 0.45, unit * 0.75, 'rgba(45,160,240,0.42)');
    glow(w * 0.2, h * 0.4, unit * 0.6, 'rgba(255,255,255,0.55)');
    glow(w * 0.24, h * 0.72, unit * 0.34, 'rgba(18,48,214,0.2)');
    glow(w * 0.5, h * 1.02, unit * 0.5, 'rgba(11,20,80,0.24)');

    // Fine dust.
    const specks = Math.min(5200, Math.round((w * h) / 320));
    for (let i = 0; i < specks; i += 1) {
        const light = Math.random() > 0.45;
        g.fillStyle = light ? `rgba(255,255,255,${rand(0.08, 0.4)})` : `rgba(74,70,58,${rand(0.06, 0.3)})`;
        const s = rand(0.5, 2) * (unit / 800);
        g.fillRect(Math.random() * w, Math.random() * h, s, s);
    }

    // Broad greasy smears.
    g.lineCap = 'round';
    for (let i = 0; i < 16; i += 1) {
        const x = Math.random() * w;
        const y = Math.random() * h;
        const len = unit * rand(0.14, 0.42);
        const a = rand(-0.7, 0.3);
        for (let k = 0; k < 9; k += 1) {
            const off = (k - 4) * unit * 0.006;
            g.strokeStyle = k % 3 === 0 ? `rgba(112,104,84,${rand(0.03, 0.1)})` : `rgba(255,255,255,${rand(0.04, 0.16)})`;
            g.lineWidth = unit * rand(0.002, 0.007);
            g.beginPath();
            g.moveTo(x + off, y + off * 2);
            g.quadraticCurveTo(x + Math.cos(a) * len * 0.5, y + Math.sin(a) * len * 0.5 + unit * 0.04 + off * 2, x + Math.cos(a) * len, y + Math.sin(a) * len + off * 2);
            g.stroke();
        }
    }

    // Dried water marks.
    for (let i = 0; i < 34; i += 1) {
        const r = unit * rand(0.008, 0.032);
        g.strokeStyle = `rgba(255,255,255,${rand(0.12, 0.38)})`;
        g.lineWidth = unit * 0.0018;
        g.beginPath();
        g.ellipse(Math.random() * w, Math.random() * h, r, r * rand(0.8, 1.1), 0, 0, TAU);
        g.stroke();
    }

    // Fingerprints, in the cluster a hand actually leaves.
    const print = (x, y, r, rot) => {
        g.save();
        g.translate(x, y);
        g.rotate(rot);
        g.lineWidth = r * 0.07;
        for (let k = 1; k <= 7; k += 1) {
            g.strokeStyle = `rgba(92,86,72,${0.3 - k * 0.022})`;
            g.beginPath();
            g.ellipse(0, r * 0.12, (r * 0.72 * k) / 7, (r * k) / 7, 0, Math.PI * 0.94, TAU * 1.02);
            g.stroke();
            g.beginPath();
            g.ellipse(0, r * 0.12, (r * 0.72 * k) / 7, (r * 0.8 * k) / 7, 0, 0.16, Math.PI * 0.86);
            g.stroke();
        }
        g.restore();
    };
    const pr = unit * 0.034;
    const px = w * 0.3;
    const py = h * 0.62;
    [[0, 0.06, -0.3], [0.075, -0.02, -0.12], [0.155, -0.03, 0.05], [0.23, 0.03, 0.24]].forEach(([dx, dy, rot]) =>
        print(px + dx * unit, py + dy * unit, pr, rot));
    print(w * 0.72, h * 0.24, pr, 0.4);
    print(w * 0.78, h * 0.2, pr * 0.9, 0.55);

    // Thicker dirt collects at the edges of a pane.
    const edge = g.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.42, w / 2, h / 2, Math.hypot(w, h) * 0.55);
    edge.addColorStop(0, 'rgba(70,82,84,0)');
    edge.addColorStop(1, 'rgba(70,82,84,0.42)');
    g.fillStyle = edge;
    g.fillRect(0, 0, w, h);
};

/* ---------------------------------- scene ----------------------------------- */

export const createGlassScene = ({ fogCanvas, fxCanvas, width, height, dpr = 1, scripted = true }) => {
    const W = Math.max(1, width);
    const H = Math.max(1, height);
    const unit = Math.min(W, H);
    const landscape = W > H;

    for (const c of [fogCanvas, fxCanvas]) {
        c.width = Math.round(W * dpr);
        c.height = Math.round(H * dpr);
    }
    const fog = fogCanvas.getContext('2d');
    const fx = fxCanvas.getContext('2d');
    fog.setTransform(dpr, 0, 0, dpr, 0, 0);
    fx.setTransform(dpr, 0, 0, dpr, 0, 0);
    paintGrime(fog, W, H);

    const bead = makeBead(96);
    const clothR = landscape ? H * 0.235 : Math.min(W * 0.36, H * 0.2);
    const brush = makeClothBrush(Math.min(512, clothR * 2));

    /* Actors: where the DOM images for bottle and hand should be drawn. */
    const bottleH = landscape ? H * 0.74 : H * 0.46;
    const bottleW = bottleH * (359 / 900);
    const bottleHome = {
        x: landscape ? Math.min(W * 0.7, W - bottleW * 1.15) : W - bottleW * 1.02,
        y: landscape ? H * 0.24 : H * 0.5,
    };
    const actors = {
        bottle: { x: W * 1.1, y: bottleHome.y, w: bottleW, h: bottleH, rot: 0, opacity: 1, squeeze: 0 },
        hand: { x: W * 1.3, y: H * 1.2, size: clothR * 3.7, rot: 0, opacity: 0 },
    };

    /* The wipe: a zig-zag across the pane, sampled by distance along it. */
    const rows = landscape ? 3 : 5;
    const pts = [];
    for (let i = 0; i < rows; i += 1) {
        const y = H * (rows === 1 ? 0.5 : 0.13 + (0.76 * i) / (rows - 1));
        const left = { x: clothR * 0.35, y: y + clothR * 0.16 };
        const right = { x: W - clothR * 0.35, y: y - clothR * 0.1 };
        if (i % 2 === 0) pts.push(right, left);
        else pts.push(left, right);
    }
    const wipeAt = (t) => {
        // Equal time per stroke, each with its own ease, so the hand slows
        // into the turns the way an arm does.
        const segs = pts.length - 1;
        const weights = Array.from({ length: segs }, (_, i) => (i % 2 === 0 ? 1 : 0.24));
        const total = weights.reduce((a, b) => a + b, 0);
        let u = clamp01(t) * total;
        let i = 0;
        while (i < segs - 1 && u > weights[i]) { u -= weights[i]; i += 1; }
        const k = clamp01(u / weights[i]);
        const e = k * k * (3 - 2 * k);
        const a = pts[i];
        const b = pts[i + 1];
        const bow = i % 2 === 0 ? Math.sin(e * Math.PI) * -clothR * 0.22 : 0;
        return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e + bow };
    };

    const mist = [];
    const beads = [];
    const sheen = [];
    const glints = [];
    let time = 0;
    let lastWipe = null;
    let wiped = 0;

    const nozzle = () => {
        const b = actors.bottle;
        return { x: b.x + b.w * 0.02, y: b.y + b.h * 0.052 };
    };

    const addBead = (x, y, r) => {
        if (beads.length > 420) return;
        beads.push({ x, y, r, grow: 0, run: r > unit * 0.0085 && Math.random() < 0.34 ? rand(0.25, 1.1) : Infinity, v: 0, wob: rand(0, 9) });
    };

    /** One puff of spray aimed across the glass. */
    const spray = (amount, origin, target, spread) => {
        for (let i = 0; i < amount; i += 1) {
            const a = rand(0, TAU);
            const d = Math.sqrt(Math.random()) * spread;
            mist.push({
                x0: origin.x,
                y0: origin.y,
                x1: target.x + Math.cos(a) * d * 1.15,
                y1: target.y + Math.sin(a) * d,
                t: 0,
                life: rand(0.16, 0.34),
                r: rand(0.6, 2.4) * (unit / 800),
                lands: Math.random() < 0.42,
            });
        }
    };

    /** Cleaner settling on the dirt as a patch of fine white foam. */
    const foam = (x, y, r, count) => {
        for (let i = 0; i < count; i += 1) {
            const a = rand(0, TAU);
            const d = (Math.random() + Math.random()) * 0.5 * r;
            const s = unit * (Math.random() < 0.12 ? rand(0.006, 0.014) : rand(0.0015, 0.005));
            const px = x + Math.cos(a) * d * 1.15;
            const py = y + Math.sin(a) * d;
            fog.fillStyle = `rgba(255,255,255,${rand(0.12, 0.5)})`;
            fog.beginPath();
            fog.arc(px, py, s, 0, TAU);
            fog.fill();
        }
    };

    /** Drag the cloth from one point to another, cleaning as it goes. */
    const wipe = (x0, y0, x1, y1, radius = clothR) => {
        const dist = Math.hypot(x1 - x0, y1 - y0);
        const n = Math.max(1, Math.ceil(dist / (radius * 0.16)));
        fog.save();
        fog.globalCompositeOperation = 'destination-out';
        for (let i = 1; i <= n; i += 1) {
            const k = i / n;
            fog.drawImage(brush, x0 + (x1 - x0) * k - radius, y0 + (y1 - y0) * k - radius, radius * 2, radius * 2);
        }
        fog.restore();

        for (let i = beads.length - 1; i >= 0; i -= 1) {
            const b = beads[i];
            // Distance from the bead to the swept segment.
            const vx = x1 - x0;
            const vy = y1 - y0;
            const k = clamp01(((b.x - x0) * vx + (b.y - y0) * vy) / (vx * vx + vy * vy || 1));
            if (Math.hypot(b.x - (x0 + vx * k), b.y - (y0 + vy * k)) < radius * 0.9) beads.splice(i, 1);
        }

        if (dist > 1) {
            sheen.push({ x0, y0, x1, y1, r: radius, life: 0 });
            wiped += dist;
        }
    };

    const actBottle = () => {
        const b = actors.bottle;
        const tin = clamp01((time - BEATS.bottleIn[0]) / (BEATS.bottleIn[1] - BEATS.bottleIn[0]));
        const tout = clamp01((time - BEATS.bottleOut[0]) / (BEATS.bottleOut[1] - BEATS.bottleOut[0]));
        const from = W + b.w * 0.4;
        b.x = from + (bottleHome.x - from) * easeOut(tin) + (W * 0.5) * tout * tout;
        b.y = bottleHome.y + H * 0.1 * (1 - easeOut(tin)) + H * 0.12 * tout * tout + Math.sin(time * 5) * unit * 0.003;
        b.rot = 9 * (1 - easeOut(tin)) + 10 * tout;
        b.opacity = tout >= 1 || tin <= 0 ? 0 : 1;
        b.squeeze = 0;
        BEATS.sprays.forEach((s) => {
            const k = (time - s) / BEATS.sprayLength;
            if (k > -0.25 && k < 1.3) b.squeeze = Math.max(b.squeeze, Math.sin(clamp01((k + 0.25) / 1.55) * Math.PI));
        });
        b.rot += b.squeeze * 3.2;
        b.x += b.squeeze * unit * 0.014;
    };

    const actSpray = (dt) => {
        const aims = landscape
            ? [[0.4, 0.3], [0.22, 0.62], [0.52, 0.72]]
            : [[0.34, 0.26], [0.58, 0.44], [0.3, 0.66]];
        BEATS.sprays.forEach((s, i) => {
            if (time >= s && time < s + BEATS.sprayLength) {
                const target = { x: W * aims[i][0], y: H * aims[i][1] };
                spray(Math.round(900 * dt), nozzle(), target, unit * 0.25);
                foam(target.x, target.y, unit * 0.34, Math.round(3000 * dt));
            }
        });
    };

    const actHand = () => {
        const h = actors.hand;
        const start = wipeAt(0);
        const stop = wipeAt(1);
        if (time < BEATS.handIn[0] || time > BEATS.handOut[1]) { h.opacity = 0; return; }
        h.opacity = 1;
        const tin = clamp01((time - BEATS.handIn[0]) / (BEATS.handIn[1] - BEATS.handIn[0]));
        const tw = clamp01((time - BEATS.wipe[0]) / (BEATS.wipe[1] - BEATS.wipe[0]));
        const tout = clamp01((time - BEATS.handOut[0]) / (BEATS.handOut[1] - BEATS.handOut[0]));

        let p;
        if (tin < 1) {
            const e = easeOut(tin);
            p = { x: start.x + W * 0.4 * (1 - e), y: start.y + H * 0.7 * (1 - e) };
        } else if (tw < 1) {
            p = wipeAt(tw);
            if (lastWipe) wipe(lastWipe.x, lastWipe.y, p.x, p.y);
        } else {
            const e = easeInOut(tout);
            p = { x: stop.x + W * 0.45 * e, y: stop.y + H * 0.9 * e };
        }
        const vx = lastWipe ? p.x - lastWipe.x : 0;
        // The wrist trails the direction of travel.
        const lean = Math.max(-9, Math.min(9, (vx / unit) * 190));
        h.rot += (lean - h.rot) * 0.18;
        h.x = p.x;
        h.y = p.y;
        lastWipe = p;
    };

    const drawFx = (dt) => {
        fx.clearRect(0, 0, W, H);

        // Wet film left behind the cloth, evaporating.
        fx.lineCap = 'round';
        for (let i = sheen.length - 1; i >= 0; i -= 1) {
            const s = sheen[i];
            s.life += dt / 0.6;
            if (s.life >= 1) { sheen.splice(i, 1); continue; }
            const a = (1 - s.life) ** 2;
            for (let k = -3; k <= 3; k += 1) {
                fx.strokeStyle = `rgba(${k % 2 ? '255,255,255' : '150,215,250'},${a * 0.2})`;
                fx.lineWidth = s.r * (k % 2 ? 0.03 : 0.12);
                const o = (k / 3.4) * s.r * 0.86;
                fx.beginPath();
                fx.moveTo(s.x0, s.y0 + o);
                fx.lineTo(s.x1, s.y1 + o);
                fx.stroke();
            }
        }

        // Mist in flight.
        for (let i = mist.length - 1; i >= 0; i -= 1) {
            const m = mist[i];
            m.t += dt / m.life;
            if (m.t >= 1) {
                if (m.lands) addBead(m.x1, m.y1, unit * (Math.random() < 0.12 ? rand(0.008, 0.015) : rand(0.0025, 0.007)));
                mist.splice(i, 1);
                continue;
            }
            const e = easeOut(m.t);
            const x = m.x0 + (m.x1 - m.x0) * e;
            const y = m.y0 + (m.y1 - m.y0) * e;
            fx.fillStyle = `rgba(255,255,255,${0.75 * (1 - m.t * 0.5)})`;
            fx.beginPath();
            fx.arc(x, y, m.r * (0.7 + e), 0, TAU);
            fx.fill();
        }

        // A soft cone of vapour while the trigger is held.
        BEATS.sprays.forEach((s, i) => {
            if (!scripted || time < s || time > s + BEATS.sprayLength + 0.16) return;
            const k = (time - s) / (BEATS.sprayLength + 0.16);
            const n = nozzle();
            const tx = W * (landscape ? [0.4, 0.22, 0.52] : [0.34, 0.58, 0.3])[i];
            const ty = H * (landscape ? [0.3, 0.62, 0.72] : [0.26, 0.44, 0.66])[i];
            for (let j = 1; j <= 8; j += 1) {
                const f = j / 8;
                const cx = n.x + (tx - n.x) * f;
                const cy = n.y + (ty - n.y) * f;
                const r = unit * (0.018 + 0.2 * f);
                const g = fx.createRadialGradient(cx, cy, 0, cx, cy, r);
                g.addColorStop(0, `rgba(255,255,255,${0.3 * (1 - k) * (1.1 - f * 0.55)})`);
                g.addColorStop(1, 'rgba(255,255,255,0)');
                fx.fillStyle = g;
                fx.fillRect(cx - r, cy - r, r * 2, r * 2);
            }
        });

        // Beads sitting on the glass, some of which let go and run.
        for (let i = beads.length - 1; i >= 0; i -= 1) {
            const b = beads[i];
            b.grow = Math.min(1, b.grow + dt * 7);
            b.run -= dt;
            if (b.run <= 0) {
                b.v = Math.min(b.v + H * 0.5 * dt, H * rand(0.16, 0.34));
                const ny = b.y + b.v * dt;
                const nx = b.x + Math.sin(ny * 0.05 + b.wob) * 0.35;
                fog.save();
                fog.globalCompositeOperation = 'destination-out';
                fog.strokeStyle = 'rgba(0,0,0,0.3)';
                fog.lineWidth = b.r * 1.5;
                fog.lineCap = 'round';
                fog.beginPath();
                fog.moveTo(b.x, b.y);
                fog.lineTo(nx, ny);
                fog.stroke();
                fog.restore();
                b.x = nx;
                b.y = ny;
                b.r *= 1 - dt * 0.28;
                if (b.y > H + b.r * 2) { beads.splice(i, 1); continue; }
            }
            const r = b.r * (0.4 + 0.6 * easeOut(b.grow)) * 1.28;
            const stretch = 1 + Math.min(0.75, (b.v / H) * 2.6);
            fx.drawImage(bead, b.x - r, b.y - r * stretch, r * 2, r * 2 * stretch);
        }

        // Squeaky-clean glints once the pane is clear.
        for (let i = glints.length - 1; i >= 0; i -= 1) {
            const s = glints[i];
            s.t += dt / 0.55;
            if (s.t < 0) continue;
            if (s.t >= 1) { glints.splice(i, 1); continue; }
            const k = Math.sin(s.t * Math.PI);
            const r = s.r * k;
            fx.save();
            fx.translate(s.x, s.y);
            fx.rotate(s.t * 0.7);
            fx.fillStyle = `rgba(255,255,255,${k})`;
            fx.beginPath();
            for (let q = 0; q < 8; q += 1) {
                const rr = q % 2 === 0 ? r : r * 0.16;
                fx.lineTo(Math.cos((q * Math.PI) / 4) * rr, Math.sin((q * Math.PI) / 4) * rr);
            }
            fx.closePath();
            fx.fill();
            fx.restore();
        }
    };

    let glinted = false;

    return {
        actors,
        clothR,
        wipe,
        spray,
        get time() { return time; },
        get wiped() { return wiped; },
        get done() { return scripted && time >= BEATS.end; },
        /** 0..1, how far the leftover film should have faded at the very end. */
        get clearing() { return clamp01((time - BEATS.clear[0]) / (BEATS.clear[1] - BEATS.clear[0])); },
        step(dt) {
            time += dt;
            if (scripted) {
                actBottle();
                actSpray(dt);
                actHand();
                if (!glinted && time > BEATS.wipe[1] - 0.15) {
                    glinted = true;
                    for (let i = 0; i < 9; i += 1) glints.push({ x: W * rand(0.08, 0.92), y: H * rand(0.1, 0.85), r: unit * rand(0.03, 0.075), t: -rand(0, 0.5) });
                }
            }
            drawFx(dt);
        },
        /** Share of the grime already removed, sampled coarsely. */
        cleaned() {
            const s = 24;
            const probe = makeCanvas(s, s);
            const p = probe.getContext('2d', { willReadFrequently: true });
            p.drawImage(fogCanvas, 0, 0, s, s);
            const data = p.getImageData(0, 0, s, s).data;
            let clear = 0;
            for (let i = 3; i < data.length; i += 4) clear += 1 - data[i] / 255;
            return clear / (s * s);
        },
        /** A finger-drawn message in the dirt. */
        write(text) {
            const size = landscape ? H * 0.2 : W * 0.2;
            fog.save();
            fog.translate(landscape ? W * 0.3 : W * 0.44, H * (landscape ? 0.4 : 0.34));
            fog.rotate(-0.09);
            fog.textAlign = 'center';
            fog.textBaseline = 'middle';
            fog.font = `${size}px "Caveat Brush", cursive`;
            // Dirt pushed to the edges of the stroke, then the cleaner track.
            fog.fillStyle = 'rgba(74,86,92,0.35)';
            fog.fillText(text, size * 0.014, size * 0.022);
            fog.shadowColor = 'rgba(236,249,255,0.8)';
            fog.shadowBlur = size * 0.05 * dpr;
            fog.fillStyle = 'rgba(232,247,255,0.86)';
            fog.fillText(text, 0, 0);
            fog.restore();
        },
        glintAt(x, y, r) { glints.push({ x, y, r, t: 0 }); },
    };
};
