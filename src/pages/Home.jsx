import React, { useCallback, useState } from 'react';
import Hero from '../components/Hero';
import Marquee from '../components/Marquee';
import CategoryCircles from '../components/CategoryCircles';
import BannerSlider from '../components/BannerSlider';
import VideoReels from '../components/VideoReels';
import ConcernsSection from '../components/ConcernsSection';
import TrustedByFamilies from '../components/TrustedByFamilies';
import ProductRow from '../components/ProductRow';
import RangeBands from '../components/RangeBands';
import WipeGlass from '../components/WipeGlass';
import IngredientShelf from '../components/IngredientShelf';
import GlassIntro from '../components/intro/GlassIntro';
import { prefersReducedMotion } from '../hooks/useMotion';

const INTRO_KEY = 'ksjadu-intro-seen';

/** Once per browser session, never for reduced motion; ?intro=1 forces it. */
const shouldPlayIntro = () => {
    if (new URLSearchParams(window.location.search).has('intro')) return true;
    if (prefersReducedMotion()) return false;
    try {
        return !sessionStorage.getItem(INTRO_KEY);
    } catch {
        return false;
    }
};

/**
 * Every ProductRow requests the same product list, and the API client serves
 * them all from one shared, cached response - so this page makes a single
 * /api/products call rather than five.
 */
const Home = () => {
    const [intro, setIntro] = useState(shouldPlayIntro);

    const endIntro = useCallback(() => {
        try { sessionStorage.setItem(INTRO_KEY, '1'); } catch { /* private mode */ }
        setIntro(false);
    }, []);

    return (
        <div className="home">
            {intro && <GlassIntro onDone={endIntro} />}
            <Hero live={!intro} />
            <Marquee />
            <CategoryCircles />

            <ProductRow title="Mom's favourites" section="moms_favorite" />
            <BannerSlider />
            <RangeBands />
            <ProductRow title="New from K'S JADU" section="new_launch" />
            <WipeGlass />
            <ProductRow title="Mega saver packs" section="mega_saver" />

            <VideoReels />
            <ConcernsSection />
            <ProductRow title="Super saver refills" section="super_saver_refills" />
            <IngredientShelf />
            <ProductRow title="The whole range" section="" />
            <TrustedByFamilies />
        </div>
    );
};

export default Home;
