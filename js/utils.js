// ============================================================
// REALM WALKER — Utility Functions
// ============================================================

const Utils = {
    // --- Math ---
    clamp(v, min, max) { return Math.max(min, Math.min(max, v)); },
    lerp(a, b, t) { return a + (b - a) * t; },
    inverseLerp(a, b, v) { return (v - a) / (b - a); },
    map(v, inMin, inMax, outMin, outMax) {
        return outMin + (outMax - outMin) * ((v - inMin) / (inMax - inMin));
    },
    rand(min = 0, max = 1) { return min + Math.random() * (max - min); },
    randInt(min, max) { return Math.floor(Utils.rand(min, max + 1)); },
    randSign() { return Math.random() < 0.5 ? -1 : 1; },
    randFrom(arr) { return arr[Math.floor(Math.random() * arr.length)]; },
    dist(x1, y1, x2, y2) { return Math.hypot(x2 - x1, y2 - y1); },
    angle(x1, y1, x2, y2) { return Math.atan2(y2 - y1, x2 - x1); },
    degToRad(d) { return d * Math.PI / 180; },
    radToDeg(r) { return r * 180 / Math.PI; },

    // --- Collision ---
    aabb(a, b) {
        return a.x < b.x + b.w && a.x + a.w > b.x &&
               a.y < b.y + b.h && a.y + a.h > b.y;
    },
    pointInRect(px, py, r) {
        return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
    },
    circleRect(cx, cy, cr, rx, ry, rw, rh) {
        const nearX = Utils.clamp(cx, rx, rx + rw);
        const nearY = Utils.clamp(cy, ry, ry + rh);
        return Utils.dist(cx, cy, nearX, nearY) <= cr;
    },

    // --- Easing ---
    ease: {
        linear(t) { return t; },
        inQuad(t) { return t * t; },
        outQuad(t) { return t * (2 - t); },
        inOutQuad(t) { return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t; },
        inCubic(t) { return t * t * t; },
        outCubic(t) { return (--t) * t * t + 1; },
        inOutCubic(t) { return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1; },
        inElastic(t) { return t === 0 ? 0 : t === 1 ? 1 : -Math.pow(2, 10 * t - 10) * Math.sin((t * 10 - 10.75) * (2 * Math.PI / 3)); },
        outElastic(t) { return t === 0 ? 0 : t === 1 ? 1 : Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1; },
        outBounce(t) {
            if (t < 1 / 2.75) return 7.5625 * t * t;
            if (t < 2 / 2.75) return 7.5625 * (t -= 1.5 / 2.75) * t + 0.75;
            if (t < 2.5 / 2.75) return 7.5625 * (t -= 2.25 / 2.75) * t + 0.9375;
            return 7.5625 * (t -= 2.625 / 2.75) * t + 0.984375;
        },
        inBack(t) { const s = 1.70158; return t * t * ((s + 1) * t - s); },
        outBack(t) { const s = 1.70158; return --t * t * ((s + 1) * t + s) + 1; },
    },

    // --- Color ---
    hsl(h, s, l, a = 1) {
        if (a < 1) return `hsla(${h}, ${s}%, ${l}%, ${a})`;
        return `hsl(${h}, ${s}%, ${l}%)`;
    },
    lerpColor(c1, c2, t) {
        // c1, c2 are {r,g,b,a}
        return {
            r: Utils.lerp(c1.r, c2.r, t),
            g: Utils.lerp(c1.g, c2.g, t),
            b: Utils.lerp(c1.b, c2.b, t),
            a: Utils.lerp(c1.a ?? 1, c2.a ?? 1, t)
        };
    },
    rgba(r, g, b, a = 1) { return `rgba(${r|0}, ${g|0}, ${b|0}, ${a})`; },

    // --- Noise (simple value noise) ---
    _noiseCache: {},
    noise(x, seed = 0) {
        const xi = Math.floor(x);
        const xf = x - xi;
        const key1 = `${xi}_${seed}`;
        const key2 = `${xi + 1}_${seed}`;
        if (!(key1 in Utils._noiseCache)) {
            Utils._noiseCache[key1] = Utils._hashRand(xi, seed);
        }
        if (!(key2 in Utils._noiseCache)) {
            Utils._noiseCache[key2] = Utils._hashRand(xi + 1, seed);
        }
        const t = xf * xf * (3 - 2 * xf); // smoothstep
        return Utils.lerp(Utils._noiseCache[key1], Utils._noiseCache[key2], t);
    },
    _hashRand(n, seed) {
        let x = Math.sin(n * 127.1 + seed * 311.7) * 43758.5453;
        return x - Math.floor(x);
    },

    // --- Tween System ---
    _tweens: [],
    tween(obj, props, duration, easing = 'outQuad', onComplete = null) {
        const start = {};
        for (const k in props) start[k] = obj[k];
        const tw = { obj, start, end: props, duration, elapsed: 0, easing, onComplete, done: false };
        Utils._tweens.push(tw);
        return tw;
    },
    updateTweens(dt) {
        for (let i = Utils._tweens.length - 1; i >= 0; i--) {
            const tw = Utils._tweens[i];
            tw.elapsed += dt;
            const t = Utils.clamp(tw.elapsed / tw.duration, 0, 1);
            const et = Utils.ease[tw.easing](t);
            for (const k in tw.end) {
                tw.obj[k] = Utils.lerp(tw.start[k], tw.end[k], et);
            }
            if (t >= 1) {
                tw.done = true;
                if (tw.onComplete) tw.onComplete();
                Utils._tweens.splice(i, 1);
            }
        }
    },
    clearTweens() { Utils._tweens = []; },

    // --- Timer helpers ---
    wait(seconds) {
        return new Promise(resolve => setTimeout(resolve, seconds * 1000));
    },

    // --- Canvas helpers ---
    drawRoundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.moveTo(x + r, y);
        ctx.lineTo(x + w - r, y);
        ctx.quadraticCurveTo(x + w, y, x + w, y + r);
        ctx.lineTo(x + w, y + h - r);
        ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
        ctx.lineTo(x + r, y + h);
        ctx.quadraticCurveTo(x, y + h, x, y + h - r);
        ctx.lineTo(x, y + r);
        ctx.quadraticCurveTo(x, y, x + r, y);
        ctx.closePath();
    },

    drawGlow(ctx, x, y, radius, color, intensity = 1) {
        const grad = ctx.createRadialGradient(x, y, 0, x, y, radius);
        grad.addColorStop(0, Utils.rgba(color.r || 255, color.g || 255, color.b || 255, 0.6 * intensity));
        grad.addColorStop(0.5, Utils.rgba(color.r || 255, color.g || 255, color.b || 255, 0.2 * intensity));
        grad.addColorStop(1, Utils.rgba(color.r || 255, color.g || 255, color.b || 255, 0));
        ctx.fillStyle = grad;
        ctx.fillRect(x - radius, y - radius, radius * 2, radius * 2);
    }
};
