import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { createGlassScene } from './glassScene';

const BOTTLE = '/cut/glass.webp';
const HAND = '/cut/wiping-hand.webp';
/* Where the middle of the cloth sits inside the hand image. */
const CLOTH = { x: 0.42, y: 0.36 };

/* However slow the device, the page is never covered longer than this. */
const MAX_MS = 9000;

const ready = (src) => {
    const img = new Image();
    img.src = src;
    return img.decode().catch(() => {});
};

/**
 * Landing intro: the visitor arrives behind a filthy pane of glass. The Glass
 * Cleaner sprays it, a gloved hand wipes it, and the real page is revealed.
 *
 * The page underneath is already rendered, so nothing waits on this. It can be
 * skipped at any time, and the visitor can wipe the glass themselves too.
 */
const GlassIntro = ({ onDone }) => {
    const rootRef = useRef(null);
    const fogRef = useRef(null);
    const fxRef = useRef(null);
    const bottleRef = useRef(null);
    const handRef = useRef(null);
    const finishRef = useRef(() => {});

    useLayoutEffect(() => {
        const root = rootRef.current;
        const { clientWidth: width, clientHeight: height } = root;
        const dpr = Math.min(window.devicePixelRatio || 1, width * height > 1.6e6 ? 1 : 1.5);
        const scene = createGlassScene({ fogCanvas: fogRef.current, fxCanvas: fxRef.current, width, height, dpr });

        const bottle = bottleRef.current;
        const hand = handRef.current;
        bottle.style.width = `${scene.actors.bottle.w}px`;
        hand.style.width = `${scene.actors.hand.size}px`;

        const previousOverflow = document.documentElement.style.overflow;
        document.documentElement.style.overflow = 'hidden';

        let frame = 0;
        let last = 0;
        let startedAt = 0;
        let running = false;
        let finished = false;

        const finish = () => {
            if (finished) return;
            finished = true;
            cancelAnimationFrame(frame);
            onDone();
        };
        finishRef.current = () => {
            if (finished) return;
            root.classList.add('is-leaving');
            setTimeout(finish, 320);
        };

        const render = () => {
            const b = scene.actors.bottle;
            bottle.style.opacity = b.opacity;
            bottle.style.transform = `translate3d(${b.x}px, ${b.y}px, 0) rotate(${b.rot}deg) scale(${1 + b.squeeze * 0.012}, ${1 - b.squeeze * 0.012})`;
            const h = scene.actors.hand;
            hand.style.opacity = h.opacity;
            hand.style.transform = `translate3d(${h.x - h.size * CLOTH.x}px, ${h.y - h.size * CLOTH.y}px, 0) rotate(${h.rot}deg)`;
            fogRef.current.style.opacity = 1 - scene.clearing;
        };

        const tick = (now) => {
            // Keep to real time on slow devices by taking several small steps
            // per frame, so a low frame rate never makes the intro longer.
            let left = Math.min(0.3, (now - last) / 1000 || 0);
            last = now;
            while (left > 0 && !scene.done) {
                scene.step(Math.min(left, 1 / 30));
                left -= 1 / 30;
            }
            render();
            if (scene.done || now - startedAt > MAX_MS) finish();
            else frame = requestAnimationFrame(tick);
        };

        render();
        document.fonts?.load('100px "Caveat Brush"').catch(() => {}).then(() => { if (!finished) scene.write('clean me!'); });

        // Start once the two photos are decoded, but never hold the visitor up.
        Promise.race([
            Promise.all([ready(BOTTLE), ready(HAND)]),
            new Promise((resolve) => setTimeout(resolve, 2500)),
        ]).then(() => {
            if (finished || running) return;
            running = true;
            last = performance.now();
            startedAt = last;
            frame = requestAnimationFrame(tick);
        });

        let pointer = null;
        const onMove = (e) => {
            const p = { x: e.clientX, y: e.clientY };
            if (pointer) scene.wipe(pointer.x, pointer.y, p.x, p.y, scene.clothR * 0.32);
            pointer = p;
        };
        const onKey = (e) => { if (e.key === 'Escape') finishRef.current(); };
        const onResize = () => finishRef.current();
        root.addEventListener('pointermove', onMove, { passive: true });
        window.addEventListener('keydown', onKey);
        window.addEventListener('orientationchange', onResize);

        // Lets tests and the console drive the scene a frame at a time.
        if (import.meta.env.DEV) {
            window.__glass = {
                scene,
                pause() { cancelAnimationFrame(frame); running = true; },
                seek(t) { while (scene.time < t) scene.step(1 / 60); render(); },
            };
        }

        return () => {
            finished = true;
            cancelAnimationFrame(frame);
            document.documentElement.style.overflow = previousOverflow;
            root.removeEventListener('pointermove', onMove);
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('orientationchange', onResize);
        };
    }, [onDone]);

    useEffect(() => { rootRef.current?.focus({ preventScroll: true }); }, []);

    return (
        <div ref={rootRef} className="intro" role="dialog" aria-label="Opening animation" tabIndex={-1}>
            <canvas ref={fogRef} className="intro__layer" aria-hidden="true" />
            <canvas ref={fxRef} className="intro__layer" aria-hidden="true" />
            <div ref={handRef} className="intro__hand" aria-hidden="true">
                <span className="intro__sleeve" />
                <img src={HAND} alt="" draggable="false" />
            </div>
            <img ref={bottleRef} className="intro__bottle" src={BOTTLE} alt="" draggable="false" aria-hidden="true" />
            <button type="button" className="intro__skip" onClick={() => finishRef.current()}>Skip intro</button>
        </div>
    );
};

export default GlassIntro;
