import React, { useState } from 'react';
import API_BASE from '../config';
import PageHero from '../components/PageHero';
import { byKey } from '../data/lineup';

const Wholesale = () => {
    const [formData, setFormData] = useState({
        businessName: '',
        email: '',
        subject: 'Wholesale Inquiry',
        message: ''
    });
    const [submitStatus, setSubmitStatus] = useState(null); // 'sending', 'success', 'error'

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitStatus('sending');

        try {
            const res = await fetch(`${API_BASE}/api/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    name: formData.businessName,
                    email: formData.email,
                    subject: formData.subject,
                    message: formData.message,
                    label: 'Wholesale Request' // To identify in backend email
                })
            });

            if (res.ok) {
                setSubmitStatus('success');
                setFormData({ businessName: '', email: '', subject: 'Wholesale Inquiry', message: '' });
            } else {
                setSubmitStatus('error');
            }
        } catch (error) {
            console.error('Error submitting wholesale form:', error);
            setSubmitStatus('error');
        }
    };

    const set = (key) => (e) => setFormData((f) => ({ ...f, [key]: e.target.value }));

    return (
        <>
            <PageHero title="Stock the magic." text="Interested in selling K'S JADU products? Tell us what you need and we will get in touch." tone={byKey.black.tone} img={byKey.black.img} />
            <div className="container section" style={{ maxWidth: 720, paddingTop: '1rem' }}>
                {submitStatus === 'success' ? (
                    <div className="card state-panel" role="status">
                        <h2 className="section-title">Request received</h2>
                        <p className="state-panel__text">Thank you for your interest in K'S JADU wholesale. We will review your request and reply by email soon.</p>
                        <button type="button" className="btn btn-primary" onClick={() => setSubmitStatus(null)}>Send another inquiry</button>
                    </div>
                ) : (
                    <form onSubmit={handleSubmit} className="card" style={{ display: 'grid', gap: '1.3rem', padding: 'clamp(1.4rem, 4vw, 2.6rem)' }}>
                        <div className="field">
                            <label className="field__label" htmlFor="ws-name">Business name</label>
                            <input id="ws-name" className="input" type="text" required autoComplete="organization" placeholder="Your company name" value={formData.businessName} onChange={set('businessName')} />
                        </div>
                        <div className="field">
                            <label className="field__label" htmlFor="ws-email">Business email</label>
                            <input id="ws-email" className="input" type="email" required autoComplete="email" placeholder="email@company.com" value={formData.email} onChange={set('email')} />
                        </div>
                        <div className="field">
                            <label className="field__label" htmlFor="ws-msg">Products and quantities</label>
                            <textarea id="ws-msg" className="input" rows="5" required placeholder="Which products, and roughly how many?" value={formData.message} onChange={set('message')} style={{ resize: 'vertical' }} />
                        </div>
                        <button type="submit" className="btn btn-primary btn-lg btn-block" disabled={submitStatus === 'sending'}>
                            {submitStatus === 'sending' ? 'Sending…' : 'Send wholesale request'}
                        </button>
                        {submitStatus === 'error' && <p className="field__error" role="alert">That did not send. Please check your connection and try again.</p>}
                    </form>
                )}
            </div>
        </>
    );
};

export default Wholesale;
