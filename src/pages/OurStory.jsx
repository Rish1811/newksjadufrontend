import React from 'react';
import { Link } from 'react-router-dom';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import { byKey } from '../data/lineup';

const OurStory = () => (
    <>
        <PageHero title="Clean, minus the catch." text="A clean home shouldn't come at the cost of your health or the environment." tone={byKey.floor.tone} img={byKey.floor.img} />
        <div className="container section story" style={{ paddingTop: '1.5rem' }}>
            <div>
                <p>It all started when our founder realized that most cleaning products on the market were filled with harsh chemicals that triggered allergies and were harmful to pets.</p>
                <p>We set out on a mission to create effective, plant-based cleaners that actually work. After months of research and testing, we developed our proprietary blend of natural enzymes and plant extracts that tackle tough stains while being gentle on your skin.</p>
                <p>Today, thousands of homes trust K'S JADU for a safe, sparkling clean. We are proud to be 100% toxin-free, cruelty-free, and made with love.</p>
                <p><Link to="/shop" className="btn btn-primary btn-lg">Shop the range</Link></p>
            </div>
            <Reveal className="story__photo">
                <img src="https://images.unsplash.com/photo-1556911220-e15b29be8c8f?w=900&auto=format&fit=crop&q=70" alt="A bright, tidy home kitchen" loading="lazy" />
            </Reveal>
        </div>
    </>
);

export default OurStory;
