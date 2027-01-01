import React from 'react';
import PageHero from '../components/PageHero';
import Reveal from '../components/Reveal';
import { byKey } from '../data/lineup';

const POSTS = [
    { title: '5 tips for a toxin-free home', date: '2024-01-10', excerpt: 'Discover simple changes you can make today to reduce chemical exposure in your living space.', art: byKey.sanitizer },
    { title: 'Why plant-based? The science explained', date: '2024-01-25', excerpt: 'Understand the mechanism behind natural cleaners and why they are just as effective as chemical ones.', art: byKey.dish },
    { title: 'Spring cleaning checklist', date: '2024-02-01', excerpt: "Don't miss a spot! Here is your ultimate guide to deep cleaning your home this season.", art: byKey.floor },
];

const Blog = () => (
    <>
        <PageHero title="The clean blog." text="Short reads on keeping a home fresh without the harsh stuff." tone={byKey.hand.tone} img={byKey.hand.img} />
        <div className="container section posts" style={{ paddingTop: '1rem' }}>
            {POSTS.map((post, i) => (
                <Reveal as="article" key={post.title} delay={i * 90} className="post">
                    <div className="post__art" style={{ '--tone': post.art.tone }}><img src={post.art.img} alt="" loading="lazy" /></div>
                    <div>
                        <time dateTime={post.date}>{new Date(post.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}</time>
                        <h2>{post.title}</h2>
                        <p>{post.excerpt}</p>
                    </div>
                </Reveal>
            ))}
        </div>
    </>
);

export default Blog;
