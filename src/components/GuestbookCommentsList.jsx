import { User } from 'lucide-react';

function formatRelativeDate(iso) {
  try {
    const diff = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
    if (diff < 60) return 'Vừa xong';
    if (diff < 3600) return `${Math.floor(diff / 60)} phút trước`;
    if (diff < 86400) return `${Math.floor(diff / 3600)} giờ trước`;
    return new Intl.DateTimeFormat('vi-VN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(iso));
  } catch {
    return 'Vừa xong';
  }
}

export default function GuestbookCommentsList({ loading, comments }) {
  return (
    <div className="contact-comments-list" aria-live="polite">
      {loading ? (
        <div className="contact-comment-skeleton-list">
          {[0, 1].map((i) => (
            <div key={i} className="contact-comment-skeleton">
              <span className="skeleton-block contact-comment-skeleton-avatar" />
              <div className="contact-comment-skeleton-copy">
                <span className="skeleton-block contact-comment-skeleton-name" />
                <span className="skeleton-block contact-comment-skeleton-line" />
                <span className="skeleton-block contact-comment-skeleton-line contact-comment-skeleton-line-short" />
              </div>
            </div>
          ))}
        </div>
      ) : comments.length > 0 ? (
        comments.map((item) => (
          <div key={item.id} className="contact-comment-item">
            {item.avatarUrl ? (
              <img src={item.avatarUrl} alt={item.name} className="contact-comment-avatar" />
            ) : (
              <span className="contact-comment-avatar contact-comment-avatar-fallback">
                <User size={16} aria-hidden="true" />
              </span>
            )}
            <div className="contact-comment-content">
              <div className="contact-comment-meta">
                <strong>{item.name}</strong>
                <time dateTime={item.createdAt}>{formatRelativeDate(item.createdAt)}</time>
              </div>
              <p>{item.message}</p>
            </div>
          </div>
        ))
      ) : (
        <p className="contact-comments-empty">Chưa có bình luận nào. Hãy là người đầu tiên!</p>
      )}
    </div>
  );
}
