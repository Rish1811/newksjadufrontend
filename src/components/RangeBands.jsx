import React from 'react';
import { Link } from 'react-router-dom';
import { byKey } from '../data/lineup';
import { useInView, useScrollProgress } from '../hooks/useMotion';

/* ------------------------------- vignettes -------------------------------- */

const Mop = () => (
    <svg className="vig vig--mop" viewBox="0 0 420 150" aria-hidden="true">
        <g stroke="var(--ink)" strokeWidth="3">
            {[0, 1, 2, 3, 4].map((i) => <path key={i} d={`M${20 + i * 84} 104h74l10 34h-94z`} fill={i % 2 ? '#fff' : '#efe4ff'} />)}
        </g>
        <rect className="vig__dirt" x="12" y="106" width="398" height="30" fill="#6b4a2a" opacity=".55" />
        <g className="vig__mop">
            <path d="M60 92 118-40" stroke="var(--ink)" strokeWidth="13" strokeLinecap="round" /><path d="M60 92 118-40" stroke="#ffd84a" strokeWidth="6" strokeLinecap="round" />
            <path d="M28 92h66l16 38c-10 8-16-4-24 3s-16-4-25 3-16-5-25 2-18-2-22-8z" fill="#fff" stroke="var(--ink)" strokeWidth="4" strokeLinejoin="round" />
            <path d="M44 98l-8 28M58 98l-3 32M73 98l4 32M86 98l9 28" stroke="var(--ink)" strokeWidth="2.5" strokeLinecap="round" />
        </g>
        {[150, 250, 350].map((x, i) => <path key={x} className="vig__star" style={{ '--i': i }} d={`M${x} 96l4 10 10 4-10 4-4 10-4-10-10-4 10-4z`} fill="#fff" stroke="var(--ink)" strokeWidth="2" />)}
    </svg>
);

const Plates = () => (
    <svg className="vig vig--plates" viewBox="0 0 420 170" aria-hidden="true">
        {[80, 205, 330].map((x, i) => (
            <g key={x} className="vig__plate" style={{ '--i': i, transformOrigin: `${x}px 95px` }}>
                <circle cx={x} cy="95" r="54" fill="#fff" stroke="var(--ink)" strokeWidth="4" />
                <circle cx={x} cy="95" r="33" fill="none" stroke="var(--ink)" strokeWidth="3" opacity=".35" />
                <g className="vig__grease"><path d={`M${x - 22} 84c12-16 34-10 34 4s18 8 12 22-30 12-38 4-18-16-8-30z`} fill="#c26a12" stroke="var(--ink)" strokeWidth="3" /><circle cx={x + 22} cy="78" r="6" fill="#c26a12" stroke="var(--ink)" strokeWidth="3" /></g>
                <path d={`M${x - 34} 80a38 38 0 0 1 22-22`} fill="none" stroke="var(--sky)" strokeWidth="6" strokeLinecap="round" />
            </g>
        ))}
    </svg>
);

const Suds = () => (
    <div className="vig vig--suds" aria-hidden="true">
        {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ '--x': `${(i * 37) % 100}%`, '--s': `${18 + ((i * 13) % 38)}px`, '--d': `${-(i * 0.7)}s`, '--t': `${4.5 + (i % 4)}s` }} />)}
    </div>
);

const Swirl = () => (
    <svg className="vig vig--swirl" viewBox="0 0 420 160" aria-hidden="true">
        <ellipse cx="210" cy="84" rx="150" ry="62" fill="#fff" stroke="var(--ink)" strokeWidth="5" />
        <ellipse cx="210" cy="88" rx="112" ry="42" fill="#bfeaff" stroke="var(--ink)" strokeWidth="4" />
        <g className="vig__whirl" fill="none" stroke="var(--royal)" strokeWidth="5" strokeLinecap="round">
            <ellipse cx="210" cy="88" rx="88" ry="31" pathLength="100" /><ellipse cx="210" cy="90" rx="60" ry="20" pathLength="100" /><ellipse cx="210" cy="92" rx="32" ry="10" pathLength="100" />
        </g>
    </svg>
);

/* ---------------------------------- bands --------------------------------- */

const BANDS = [
    { key: 'floor', title: 'Floors that glide.', text: 'Lavender Fresh cuts the sticky patches and leaves the room smelling like you tried harder than you did.', cta: 'Shop floor cleaners', Art: Mop },
    { key: 'dish', title: 'Grease, gone.', text: 'Lemon Dishwash Liquid takes on last night’s kadhai so you don’t have to soak it till tomorrow.', cta: 'Shop dishwash', Art: Plates },
    { key: 'hand', title: 'Soft on hands.', text: 'Rose Delight Hand Wash is gentle and moisturizing, for the hands doing all this cleaning.', cta: 'Shop hand wash', Art: Suds },
    { key: 'toilet', title: 'Brave the bathroom.', text: 'Flowerence Toilet Cleaner brings superior cleaning and a fresh fragrance to the room nobody volunteers for.', cta: 'Shop toilet cleaners', Art: Swirl },
];

const Band = ({ band, i }) => {
    const p = byKey[band.key];
    const ref = useScrollProgress();
    const [viewRef, inView] = useInView({ threshold: 0.25 });
    const { Art } = band;
    return (
        <section className={`band ${i % 2 ? 'band--flip' : ''} ${inView ? 'is-in' : ''}`} style={{ '--tone': p.tone }} ref={viewRef}>
            <div className="container band__grid" ref={ref}>
                <div className="band__copy">
                    <h2 className="display">{band.title}</h2>
                    <p>{band.text}</p>
                    <Link to={`/shop?category=${encodeURIComponent(p.category)}`} className="btn btn-primary btn-lg">{band.cta}</Link>
                    <Art />
                </div>
                <div className="band__bottle">
                    <span className="band__disc" aria-hidden="true" />
                    <img src={p.img} alt={p.name} loading="lazy" decoding="async" style={{ aspectRatio: p.ratio }} />
                </div>
            </div>
        </section>
    );
};

const RangeBands = () => <div className="bands">{BANDS.map((b, i) => <Band key={b.key} band={b} i={i} />)}</div>;

export default RangeBands;
