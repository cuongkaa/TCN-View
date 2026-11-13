import { useEffect, useState } from 'react';
import { ImagePlus, MessageSquare, Send } from 'lucide-react';
import { INITIAL_COMMENTS } from '../data/communityData';
import GuestbookCommentsList from './GuestbookCommentsList';

const STORAGE_KEY = 'alfari-portfolio-guestbook-v1';
const COOLDOWN_SECONDS = 30;

export default function GuestbookPanel() {
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({ name: '', message: '', photo: '', photoName: '' });
  const [error, setError] = useState('');
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    const id = window.setTimeout(() => {
      try {
        const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
        if (Array.isArray(parsed) && parsed.length > 0) {
          setComments(parsed);
          setLoading(false);
          return;
        }
      } catch {
        // ignore storage errors
      }
      setComments(INITIAL_COMMENTS);
      setLoading(false);
    }, 280);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (cooldown <= 0) return;
    const id = window.setInterval(() => setCooldown((c) => (c <= 1 ? 0 : c - 1)), 1000);
    return () => window.clearInterval(id);
  }, [cooldown]);

  const handlePhotoChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setError('Dung lượng ảnh tối đa là 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setError('');
      setForm((p) => ({
        ...p,
        photo: typeof reader.result === 'string' ? reader.result : '',
        photoName: file.name,
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cooldown > 0) return setError(`Vui lòng đợi ${cooldown} giây trước khi gửi tiếp.`);
    const name = form.name.trim();
    const message = form.message.trim();
    if (!name || !message) return setError('Vui lòng nhập đầy đủ tên và lời nhắn.');

    setError('');
    const nextList = [
      {
        id: `local-${Date.now()}`,
        name,
        message,
        avatarUrl: form.photo || null,
        createdAt: new Date().toISOString(),
      },
      ...comments,
    ];
    setComments(nextList);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(nextList));
    } catch {
      // ignore quota errors
    }
    setForm({ name: '', message: '', photo: '', photoName: '' });
    setCooldown(COOLDOWN_SECONDS);
  };

  return (
    <div className="contact-panel contact-comments-panel">
      <div className="contact-comments-header">
        <span className="contact-comments-icon" aria-hidden="true">
          <MessageSquare size={18} />
        </span>
        <h2>
          Bình luận <span>({comments.length})</span>
        </h2>
      </div>

      <form onSubmit={handleSubmit} className="contact-comment-form">
        <div className="contact-form-field">
          <label htmlFor="guestbook-name">Tên *</label>
          <input
            id="guestbook-name"
            type="text"
            required
            maxLength={60}
            placeholder="Nhập tên của bạn"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
          />
        </div>

        <div className="contact-form-field">
          <label htmlFor="guestbook-message">Lời nhắn *</label>
          <textarea
            id="guestbook-message"
            required
            maxLength={500}
            placeholder="Viết lời nhắn của bạn tại đây..."
            value={form.message}
            onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
          />
        </div>

        <div className="contact-form-field">
          <label htmlFor="guestbook-photo">Ảnh đại diện (tùy chọn)</label>
          <input
            id="guestbook-photo"
            type="file"
            accept="image/*"
            className="contact-photo-input"
            onChange={handlePhotoChange}
          />
          <label htmlFor="guestbook-photo" className="contact-photo-picker">
            <ImagePlus size={18} aria-hidden="true" />
            <span>{form.photoName || 'Chọn ảnh đại diện'}</span>
          </label>
          <span className="contact-photo-hint">Dung lượng tệp tối đa: 5MB</span>
        </div>

        {error && <p className="contact-comment-error" role="alert">{error}</p>}

        {cooldown > 0 && (
          <>
            <div className="contact-comment-cooldown" aria-hidden="true">
              <span
                className="contact-comment-cooldown-progress"
                style={{ width: `${(cooldown / COOLDOWN_SECONDS) * 100}%` }}
              />
            </div>
            <p className="contact-comment-cooldown-label">Đợi thêm {cooldown} giây</p>
          </>
        )}

        <button type="submit" disabled={cooldown > 0} className="contact-submit-btn">
          <Send size={16} />
          <span>Gửi bình luận</span>
        </button>

        <p className="contact-storage-note">Được lưu cục bộ trên trình duyệt của bạn (Chế độ Demo).</p>
      </form>

      <GuestbookCommentsList loading={loading} comments={comments} />
    </div>
  );
}
