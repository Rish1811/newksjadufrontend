import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Pause, Play } from 'lucide-react';
import { LINEUP } from '../data/lineup';
import { prefersReducedMotion } from '../hooks/useMotion';
import Germ from './Germ';

const CYCLE_MS = 5200;

/* Where the germs loiter, as a share of the stage. */
const SPOTS = [
    { left: '5%', top: '56%', size: 92, shape: 0 },
    { left: '76%', top: '60%', size: 104, shape: 1 },
    { left: '15%', top: '17%', size: 64, shape: 2 },
    { left: '80%', top: '24%', size: 72, shape: 0 },
    { left: '24%', top: '80%', size: 58, shape: 1 },
];

/** `live` turns on once the landing intro has wiped the glass clean. */
const Hero = ({ live = true }) => {
    const [index, setIndex] = useState(0);
    const [playing, setPlaying] = useState(() => !prefersReducedMotion());
    const [hidden, setHidden] = useState(false);
    const product = LINEUP[index];
    const running = live && playing && !hidden;

    useEffect(() => {
        const onVis = () => setHidden(document.hidden);
        document.addEventListener('visibilitychange', onVis);
        return () => document.removeEventListener('visibilitychange', onVis);
    }, []);

    useEffect(() => {
        if (!running) return undefined;
        const t = setTimeout(() => setIndex((i) => (i + 1) % LINEUP.length), CYCLE_MS);
        return () => clearTimeout(t);
    }, [index, running]);

    const choose = useCallback((i) => setIndex(i), []);

    return (
        <section className={`hero ${live ? 'is-live' : ''}`} style={{ '--tone': product.tone }}>
            <div className="hero__panel" aria-hidden="true" />

            <div className="container hero__grid">
                <div className="hero__copy">
                    <h1 className="hero__title">
                        <span>Stains vanish.</span>
                        <span>{"That's the "} <em className="sticker">jadu.</em></span>
                    </h1>
                    <p className="hero__lede">
                        Plant-based cleaners that are tough on stains and safe for loved ones, made for modern homes.
                    </p>
                    <div className="hero__actions">
                        <Link to="/shop" className="btn btn-primary btn-lg">Shop the range</Link>
                        <Link to="/ingredients" className="text-link">See what’s inside</Link>
                    </div>

                    <div className="hero__picker">
                        <div className="hero__chips" role="group" aria-label="Choose a product to preview">
                            {LINEUP.map((p, i) => (
                                <button
                                    key={p.key}
                                    type="button"
                                    className={`chip ${i === index ? 'is-on' : ''} ${i === index && running ? 'is-filling' : ''}`}
                                    style={{ '--chip': p.tone, '--cycle': `${CYCLE_MS}ms` }}
                                    aria-pressed={i === index}
                                    onClick={() => choose(i)}
                                >
                                    <span>{p.chip}</span>
                                </button>
                            ))}
                        </div>
                        <div className="hero__now">
                            <Link className="text-link" to={`/shop?category=${encodeURIComponent(product.category)}`}>{product.name}</Link>
                            <button
                                type="button"
                                className="icon-btn icon-btn--sm"
                                onClick={() => setPlaying((v) => !v)}
                                aria-label={playing ? 'Pause the product tour' : 'Play the product tour'}
                            >
                                {playing ? <Pause size={16} fill="currentColor" /> : <Play size={16} fill="currentColor" />}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="hero__stage">
                    {/* Remounting on key change replays the entrance. */}
                    <div className="hero__scene" key={product.key}>
                        <span className="hero__burst" aria-hidden="true">
                            {Array.from({ length: 14 }, (_, i) => <i key={i} style={{ '--a': `${i * 25.7}deg`, '--s': 0.6 + ((i * 7) % 5) / 5 }} />)}
                        </span>
                        {SPOTS.map((s, i) => (
                            <Germ
                                key={i}
                                colour={product.germ}
                                size={s.size}
                                shape={s.shape}
                                delay={350 + i * 110}
                                style={{ left: s.left, top: s.top }}
                            />
                        ))}
                        <span className="hero__shadow" aria-hidden="true" />
                        <img className="hero__bottle" src={product.img} alt={product.name} style={{ aspectRatio: product.ratio }} fetchPriority={index === 0 ? 'high' : 'auto'} />
                        <span className="tag tag--a">{product.tags[0]}</span>
                        <span className="tag tag--b">{product.tags[1]}</span>
                    </div>
                </div>
            </div>

            {/* Fetch the other bottles quietly so switching never flashes. */}
            {live && <div hidden>{LINEUP.slice(1).map((p) => <img key={p.key} src={p.img} alt="" loading="eager" fetchPriority="low" />)}</div>}
        </section>
    );
};

export default Hero;
