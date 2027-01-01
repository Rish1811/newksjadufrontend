import { useEffect, useRef, useState } from 'react';

export const prefersReducedMotion = () =>
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** True while (or once) the element is on screen. */
export const useInView = ({ once = false, margin = '0px', threshold = 0 } = {}) => {
    const ref = useRef(null);
    const [inView, setInView] = useState(false);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const io = new IntersectionObserver(([entry]) => {
            setInView(entry.isIntersecting);
            if (entry.isIntersecting && once) io.disconnect();
        }, { rootMargin: margin, threshold });
        io.observe(el);
        return () => io.disconnect();
    }, [once, margin, threshold]);

    return [ref, inView];
};

/**
 * Writes the element's progress through the viewport to a CSS variable (--p,
 * -1 below the fold, 0 centred, 1 above), so scroll effects stay in CSS and
 * never cause a React render.
 */
export const useScrollProgress = () => {
    const ref = useRef(null);

    useEffect(() => {
        const el = ref.current;
        if (!el || prefersReducedMotion()) return undefined;
        let frame = 0;
        const update = () => {
            frame = 0;
            const r = el.getBoundingClientRect();
            const vh = window.innerHeight;
            const p = (vh / 2 - (r.top + r.height / 2)) / ((vh + r.height) / 2);
            el.style.setProperty('--p', Math.max(-1, Math.min(1, p)).toFixed(4));
        };
        const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
        update();
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        return () => {
            cancelAnimationFrame(frame);
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, []);

    return ref;
};
