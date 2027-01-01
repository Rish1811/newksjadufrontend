import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw } from 'lucide-react';
import { createGlassScene } from './intro/glassScene';
import { useInView } from '../hooks/useMotion';

const GOAL = 0.86;

const Hand = () => (
    <span className="window__hand"><span className="intro__sleeve" /><img src="/cut/wiping-hand.webp" alt="" draggable="false" /></span>
);

/** A dirty window the visitor can actually clean, using the intro's glass. */
const WipeGlass = () => {
    const [viewRef, inView] = useInView({ margin: '200px' });
    const paneRef = useRef(null);
    const fogRef = useRef(null);
    const fxRef = useRef(null);
    const clothRef = useRef(null);
    const sceneRef = useRef(null);
    const [round, setRound] = useState(0);
    const [percent, setPercent] = useState(0);
    const [started, setStarted] = useState(false);
    const done = percent >= 100;

    // Paint the dirt the first time the pane is near the screen, and again on
    // reset or when the layout width really changes.
    useEffect(() => {
        if (!inView) return undefined;
        const pane = paneRef.current;
        let width = 0;
        const build = () => {
            const r = { w: pane.clientWidth, h: pane.clientHeight };
            if (!r.w || Math.abs(r.w - width) < 2) return;
            width = r.w;
            sceneRef.current = createGlassScene({
                fogCanvas: fogRef.current, fxCanvas: fxRef.current,
                width: r.w, height: r.h, dpr: Math.min(window.devicePixelRatio || 1, 1.5), scripted: false,
            });
            sceneRef.current.round = round;
            setPercent(0);
            setStarted(false);
        };
        if (sceneRef.current?.round === round) width = pane.clientWidth;
        build();
        const ro = new ResizeObserver(build);
        ro.observe(pane);
        return () => ro.disconnect();
    }, [inView, round]);

    useEffect(() => {
        if (!inView) return undefined;
        let frame = 0;
        let last = performance.now();
        const loop = (now) => {
            sceneRef.current?.step(Math.min(0.05, (now - last) / 1000));
            last = now;
            frame = requestAnimationFrame(loop);
        };
        frame = requestAnimationFrame(loop);
        return () => cancelAnimationFrame(frame);
    }, [inView]);

    useEffect(() => {
        const pane = paneRef.current;
        let prev = null;
        let checked = 0;
        const at = (e) => { const r = pane.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
        const move = (e) => {
            const scene = sceneRef.current;
            if (!scene) return;
            const p = at(e);
            clothRef.current.style.transform = `translate(${p.x}px, ${p.y}px)`;
            pane.classList.add('is-wiping');
            if (prev) scene.wipe(prev.x, prev.y, p.x, p.y, Math.max(46, pane.clientHeight * 0.14));
            prev = p;
            setStarted(true);
            if (e.timeStamp - checked > 140) {
                checked = e.timeStamp;
                setPercent((cur) => (cur >= 100 ? 100 : Math.min(100, Math.round((scene.cleaned() / GOAL) * 100))));
            }
        };
        const leave = () => { prev = null; pane.classList.remove('is-wiping'); };
        pane.addEventListener('pointermove', move, { passive: true });
        pane.addEventListener('pointerleave', leave);
        pane.addEventListener('pointercancel', leave);
        pane.addEventListener('pointerup', (e) => { if (e.pointerType === 'touch') leave(); });
        return () => {
            pane.removeEventListener('pointermove', move);
            pane.removeEventListener('pointerleave', leave);
            pane.removeEventListener('pointercancel', leave);
        };
    }, []);

    useEffect(() => {
        if (!done || !sceneRef.current) return;
        const pane = paneRef.current;
        for (let i = 0; i < 8; i += 1) sceneRef.current.glintAt(pane.clientWidth * (0.1 + Math.random() * 0.8), pane.clientHeight * (0.1 + Math.random() * 0.8), 26 + Math.random() * 30);
    }, [done]);

    return (
        <section className="wipe section" ref={viewRef}>
            <div className="container wipe__grid">
                <div className="wipe__copy">
                    <h2 className="display">{done ? 'Spotless. Nice work.' : 'Your turn. Wipe the glass.'}</h2>
                    <p>{done ? 'The real thing takes one bottle and about the same amount of effort.' : 'Drag across the window to clean it. No bucket needed.'}</p>
                    <div className="meter" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label="Glass cleaned">
                        <span style={{ transform: `scaleX(${percent / 100})` }} />
                        <b>{percent}% clean</b>
                    </div>
                    <div className="wipe__actions">
                        <Link to="/shop?category=Glass%20cleaner" className="btn btn-primary btn-lg">Shop glass cleaner</Link>
                        {percent > 0 && (
                            <button type="button" className="text-link" onClick={() => { setPercent(0); setRound((r) => r + 1); }}><RotateCcw size={16} /> Get it dirty again</button>
                        )}
                    </div>
                </div>
                <div className="window">
                    <div ref={paneRef} className={`window__pane ${done ? 'is-done' : ''}`}>
                        <img src="/cut/laundry.webp" alt="A bright, tidy laundry room behind the glass" loading="lazy" decoding="async" draggable="false" />
                        <canvas ref={fogRef} aria-hidden="true" />
                        <canvas ref={fxRef} aria-hidden="true" />
                        {!started && <span className="window__hint" aria-hidden="true"><Hand /></span>}
                        <span ref={clothRef} className="window__cloth" aria-hidden="true"><Hand /></span>
                    </div>
                    <span className="window__sill" aria-hidden="true" />
                </div>
            </div>
        </section>
    );
};

export default WipeGlass;
