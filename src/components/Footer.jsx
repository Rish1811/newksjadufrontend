import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client';
import { useApp } from '../context/AppContext';

const SHOP_LINKS = [
    ['Dishwash', '/shop?category=dishwash'],
    ['Floor cleaner', '/shop?category=Floor%20cleaner'],
    ['Hand wash', '/shop?category=handwash'],
    ['Toilet cleaner', '/shop?category=Toilet%20cleaner'],
];

const COMPANY_LINKS = [
    ['Our Story', '/our-story'],
    ['Ingredients', '/ingredients'],
    ['Blog', '/blog'],
    ['Wholesale', '/wholesale'],
];

const POLICY_LINKS = [
    ['Terms of Service', '/policy/terms-of-service'],
    ['Refund & Return Policy', '/policy/refund-policy'],
    ['Privacy Policy', '/policy/privacy-policy'],
];

/* Deterministic bubbles: [x, y, radius]. */
const FOAM = Array.from({ length: 46 }, (_, i) => [i * 32.5 - 8, 2 + ((i * 29) % 17), 24 + ((i * 17) % 23)]);

const Footer = () => {
    const { toast } = useApp();
    const [isContactOpen, setContactOpen] = useState(false);
    const [contactForm, setContactForm] = useState({ name: '', email: '', subject: '', message: '' });
    const [status, setStatus] = useState(null);
    const [newsletterEmail, setNewsletterEmail] = useState('');
    const [subscribing, setSubscribing] = useState(false);

    const handleContactSubmit = async (e) => {
        e.preventDefault();
        setStatus('sending');
        try {
            await api.post('/api/contact', { ...contactForm, label: 'Contact Request' }, { auth: false });
            setStatus('success');
            setTimeout(() => {
                setContactOpen(false);
                setStatus(null);
                setContactForm({ name: '', email: '', subject: '', message: '' });
            }, 2500);
        } catch (err) {
            setStatus('error');
            toast(err.message || 'Message could not be sent.', 'error');
        }
    };

    // The newsletter box used to be a decorative input wired to nothing.
    // It now goes through the same contact endpoint so a signup actually lands.
    const handleSubscribe = async (e) => {
        e.preventDefault();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(newsletterEmail.trim())) {
            toast('Please enter a valid email address.', 'error');
            return;
        }
        setSubscribing(true);
        try {
            await api.post('/api/contact', {
                name: 'Newsletter subscriber',
                email: newsletterEmail.trim(),
                subject: 'Newsletter signup',
                message: `Please add ${newsletterEmail.trim()} to the newsletter list.`,
                label: 'Newsletter',
            }, { auth: false });
            setNewsletterEmail('');
            toast("You're on the list. Thanks!");
        } catch (err) {
            toast(err.message || 'Could not subscribe right now.', 'error');
        } finally {
            setSubscribing(false);
        }
    };

    return (
        <footer className="footer">
            {/* Soap suds running along the top edge. */}
            <svg className="footer__foam" viewBox="0 0 1440 74" preserveAspectRatio="xMidYMin slice" aria-hidden="true">
                <g fill="#fff" stroke="#0b1450" strokeWidth="3">
                    {FOAM.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}
                </g>
            </svg>

            <div className="container">
                <div className="footer__grid">
                    <div>
                        <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 12 }}>
                            <span style={{ display: 'grid', placeItems: 'center', width: 58, height: 58, borderRadius: 18, background: '#fff' }}>
                                <img src="/cut/logo.webp" alt="" width="44" height="45" />
                            </span>
                            <span style={{ fontFamily: 'var(--display-font)', fontSize: '1.9rem' }}>K'S JADU</span>
                        </Link>
                        <p style={{ color: '#dbe6ff', marginTop: '1rem', maxWidth: '24em' }}>
                            Plant-based cleaning products that are safe for your family and kind to the planet.
                        </p>
                    </div>

                    {[['Shop', SHOP_LINKS], ['Company', COMPANY_LINKS], ['Policies', POLICY_LINKS]].map(([heading, links]) => (
                        <nav key={heading} aria-label={heading}>
                            <h3>{heading}</h3>
                            <ul style={{ display: 'grid', gap: '0.65rem' }}>
                                {links.map(([label, to]) => <li key={label}><Link to={to} className="footer-link">{label}</Link></li>)}
                                {heading === 'Company' && (
                                    <li><button type="button" onClick={() => setContactOpen(true)} className="footer-link">Contact us</button></li>
                                )}
                            </ul>
                        </nav>
                    ))}

                    <div>
                        <h3>Stay clean</h3>
                        <p style={{ marginBottom: '0.9rem', color: '#dbe6ff' }}>Subscribe for offers and new launches.</p>
                        <form onSubmit={handleSubscribe} className="footer__news">
                            <input
                                type="email"
                                placeholder="Enter your email"
                                aria-label="Email address for newsletter"
                                value={newsletterEmail}
                                onChange={(e) => setNewsletterEmail(e.target.value)}
                            />
                            <button type="submit" disabled={subscribing}>{subscribing ? 'Sending' : 'Subscribe'}</button>
                        </form>
                    </div>
                </div>

                <div className="footer__base">
                    <span>© {new Date().getFullYear()} K'S JADU. All rights reserved.</span>
                    {/* A real page load, so the intro starts from a clean slate. */}
                    <a href="/?intro=1" className="footer-link">Replay the glass cleaning</a>
                </div>
            </div>
            <span className="footer__word" aria-hidden="true">K'S JADU</span>

            {isContactOpen && (
                <div className="modal-backdrop" onClick={(e) => e.target === e.currentTarget && setContactOpen(false)}>
                    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="contact-heading" style={{ color: 'var(--color-text)' }}>
                        <button type="button" className="modal__close" onClick={() => setContactOpen(false)} aria-label="Close">✕</button>

                        {status === 'success' ? (
                            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                                <div style={{ fontSize: '3.5rem', marginBottom: '1rem' }}>✅</div>
                                <h3 style={{ color: 'var(--color-success)', fontSize: '1.4rem', fontWeight: 800 }}>Message sent</h3>
                                <p style={{ color: 'var(--color-text-muted)', marginTop: 6 }}>We'll get back to you shortly.</p>
                            </div>
                        ) : (
                            <>
                                <h2 id="contact-heading" style={{ marginBottom: 6, fontSize: '1.5rem', fontWeight: 800 }}>Contact us</h2>
                                <p style={{ marginBottom: '1.5rem', color: 'var(--color-text-muted)', fontSize: '0.92rem' }}>
                                    Have a question? Drop us a message.
                                </p>

                                <form onSubmit={handleContactSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                    <div className="field">
                                        <label className="field__label" htmlFor="ct-name">Your name</label>
                                        <input id="ct-name" className="input" required autoComplete="name" value={contactForm.name}
                                            onChange={(e) => setContactForm((f) => ({ ...f, name: e.target.value }))} />
                                    </div>
                                    <div className="field">
                                        <label className="field__label" htmlFor="ct-email">Your email</label>
                                        <input id="ct-email" className="input" type="email" required autoComplete="email" value={contactForm.email}
                                            onChange={(e) => setContactForm((f) => ({ ...f, email: e.target.value }))} />
                                    </div>
                                    <div className="field">
                                        <label className="field__label" htmlFor="ct-subject">Subject</label>
                                        <input id="ct-subject" className="input" value={contactForm.subject}
                                            onChange={(e) => setContactForm((f) => ({ ...f, subject: e.target.value }))} />
                                    </div>
                                    <div className="field">
                                        <label className="field__label" htmlFor="ct-message">Message</label>
                                        <textarea id="ct-message" className="input" required rows={4} style={{ resize: 'vertical' }} value={contactForm.message}
                                            onChange={(e) => setContactForm((f) => ({ ...f, message: e.target.value }))} />
                                    </div>

                                    <button type="submit" className="btn btn-primary btn-block" disabled={status === 'sending'} style={{ marginTop: 6 }}>
                                        {status === 'sending' ? 'Sending…' : 'Send message'}
                                    </button>
                                </form>
                            </>
                        )}
                    </div>
                </div>
            )}

        </footer>
    );
};

export default Footer;
