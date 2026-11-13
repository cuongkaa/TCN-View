import { useState } from 'react';
import confetti from 'canvas-confetti';
import { Check, Mail, MessageSquare, Send, User } from 'lucide-react';
import { SOCIAL_CARDS } from '../data/communityData';
import GuestbookPanel from './GuestbookPanel';

const FORMSPREE_ENDPOINT = import.meta.env.VITE_FORMSPREE_ENDPOINT || '';

export default function ContactSection() {
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSending(true);
    const payload = {
      name: form.name.trim(),
      email: form.email.trim(),
      message: form.message.trim(),
    };

    try {
      if (FORMSPREE_ENDPOINT) {
        const res = await fetch(FORMSPREE_ENDPOINT, {
          method: 'POST',
          headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...payload,
            _replyto: payload.email,
            _subject: `Tin nhắn portfolio từ ${payload.name}`,
          }),
        });
        if (!res.ok) throw new Error(`Formspree từ chối tin nhắn (HTTP ${res.status}).`);
      } else {
        await new Promise((r) => setTimeout(r, 450));
      }

      setForm({ name: '', email: '', message: '' });
      setSent(true);
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#2c67ed', '#38bdf8', '#818cf8', '#00f0ff'],
        });
      } catch {
        // ignore
      }
      window.setTimeout(() => setSent(false), 5000);
    } catch (err) {
      setError(err.message || 'Gửi tin nhắn thất bại. Vui lòng thử lại sau.');
    } finally {
      setSending(false);
    }
  };

  return (
    <section className="contact-root-section" id="Contact" aria-labelledby="contact-section-heading">
      <div className="contact-container-inner">
        <h2 className="section-display-title" id="contact-section-heading">
          Liên hệ với tôi
        </h2>

        <div className="contact-main-grid contact-layout">
          <div className="contact-panel contact-message-panel">
            <h2 className="contact-section-title">Kết nối</h2>
            <p className="contact-panel-intro">
              Bạn có điều gì muốn trao đổi? Hãy gửi tin nhắn trực tiếp cho tôi nhé...
            </p>

            <form onSubmit={handleSubmit} className="contact-actual-form">
              <div className="contact-form-field">
                <label htmlFor="user-name">Họ và tên</label>
                <div className="contact-input-wrap">
                  <User size={17} aria-hidden="true" />
                  <input id="user-name" name="name" type="text" required maxLength={100} placeholder="Tên của bạn" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                </div>
              </div>

              <div className="contact-form-field">
                <label htmlFor="user-email">Email</label>
                <div className="contact-input-wrap">
                  <Mail size={17} aria-hidden="true" />
                  <input id="user-email" name="email" type="email" required maxLength={120} placeholder="email@cuaban.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
              </div>

              <div className="contact-form-field">
                <label htmlFor="user-message">Tin nhắn</label>
                <div className="contact-input-wrap contact-textarea-wrap">
                  <MessageSquare size={17} aria-hidden="true" />
                  <textarea id="user-message" name="message" required maxLength={1500} placeholder="Nhập tin nhắn của bạn tại đây..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
                </div>
              </div>

              {error && <p className="contact-comment-error" role="alert">{error}</p>}

              <button type="submit" disabled={sending} className="contact-submit-btn">
                {sent ? (
                  <>
                    <Check size={17} />
                    <span>Đã gửi tin nhắn!</span>
                  </>
                ) : (
                  <>
                    <Send size={16} />
                    <span>{sending ? 'Đang gửi...' : 'Gửi tin nhắn'}</span>
                  </>
                )}
              </button>
            </form>

            <div className="contact-find-me">
              <h3>Tìm tôi tại</h3>
              <div className="contact-social-grid">
                {SOCIAL_CARDS.map((card) => (
                  <a key={card.name} href={card.url} target="_blank" rel="noopener noreferrer" className={`contact-social-card contact-social-card--${card.name.toLowerCase()}`}>
                    <div className="contact-social-icon-box">
                      <img src={card.logo} alt="" className={`contact-social-logo contact-social-logo--${card.name.toLowerCase()}`} loading="lazy" />
                    </div>
                    <div className="contact-social-copy">
                      <span className="contact-social-label">{card.label}</span>
                      <span className="contact-social-sub">{card.sub}</span>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          </div>

          <GuestbookPanel />
        </div>
      </div>
    </section>
  );
}
