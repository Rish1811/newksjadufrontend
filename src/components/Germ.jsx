import React, { useEffect, useRef, useState } from 'react';

const BODIES = [
    'M50 8c9 0 12 9 20 11s16 1 20 9-3 15-2 23 9 14 4 22-14 7-20 13-9 14-20 13-13-8-21-11-17 1-22-7 3-15 1-23-9-14-4-22 14-6 20-12S39 8 50 8z',
    'M52 10c14-4 20 8 29 14s14 16 9 27 2 20-8 28-19 1-30 6-22 4-29-6 0-17-7-26-5-21 5-28 18-11 31-15z',
    'M48 7c12-1 14 11 24 14s21 7 20 19-9 15-9 25-9 20-21 19-14-7-25-5-22-3-24-15 7-14 5-25 2-20 13-22 9-9 17-10z',
];
const MOUTHS = ['M38 64q12 10 24 0', 'M40 67q10-9 20 0', 'M42 62q8 12 16 0z'];

/**
 * A nervous little germ. Its pupils follow the pointer, and clicking it pops
 * it into suds; another one wanders in a few seconds later.
 */
const Germ = ({ colour, size = 74, shape = 0, style, gone = false, delay = 0 }) => {
    const ref = useRef(null);
    const [popped, setPopped] = useState(false);

    useEffect(() => {
        if (!popped) return undefined;
        const t = setTimeout(() => setPopped(false), 3200);
        return () => clearTimeout(t);
    }, [popped]);

    useEffect(() => {
        const el = ref.current;
        if (!el || !window.matchMedia('(pointer: fine)').matches) return undefined;
        let frame = 0;
        const onMove = (e) => {
            if (frame) return;
            frame = requestAnimationFrame(() => {
                frame = 0;
                const r = el.getBoundingClientRect();
                const dx = e.clientX - (r.left + r.width / 2);
                const dy = e.clientY - (r.top + r.height / 2);
                const d = Math.hypot(dx, dy) || 1;
                el.style.setProperty('--ex', `${(dx / d) * 4}px`);
                el.style.setProperty('--ey', `${(dy / d) * 4}px`);
            });
        };
        window.addEventListener('pointermove', onMove, { passive: true });
        return () => { cancelAnimationFrame(frame); window.removeEventListener('pointermove', onMove); };
    }, []);

    return (
        <button
            ref={ref}
            type="button"
            className={`germ ${popped || gone ? 'is-popped' : ''}`}
            style={{ width: size, height: size, '--gd': `${delay}ms`, ...style }}
            onClick={() => setPopped(true)}
            aria-label="Pop this germ"
            tabIndex={-1}
        >
            <svg viewBox="0 0 100 100" aria-hidden="true" className="germ__body">
                <path d={BODIES[shape % 3]} fill={colour} stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
                <circle cx="27" cy="72" r="5" fill="#fff" opacity=".22" /><circle cx="76" cy="66" r="4" fill="#fff" opacity=".22" /><circle cx="68" cy="22" r="4" fill="#fff" opacity=".3" />
                <g className="germ__eyes">
                    <circle cx="37" cy="43" r="12" fill="#fff" stroke="var(--ink)" strokeWidth="3" />
                    <circle cx="63" cy="43" r="12" fill="#fff" stroke="var(--ink)" strokeWidth="3" />
                    <g className="germ__pupils"><circle cx="37" cy="43" r="5.5" fill="var(--ink)" /><circle cx="63" cy="43" r="5.5" fill="var(--ink)" /></g>
                </g>
                <path d={MOUTHS[shape % 3]} fill={shape % 3 === 2 ? 'var(--ink)' : 'none'} stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="germ__suds" aria-hidden="true">{[0, 1, 2, 3, 4, 5].map((i) => <i key={i} style={{ '--a': `${i * 60}deg` }} />)}</span>
        </button>
    );
};

export default Germ;
