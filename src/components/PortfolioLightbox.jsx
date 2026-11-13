import { useEffect } from 'react';
import { X } from 'lucide-react';
import ResponsiveImage from './ResponsiveImage';

export default function PortfolioLightbox({ item, onClose }) {
  useEffect(() => {
    if (!item) return;
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div
      className="portfolio-cert-viewer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      onClick={onClose}
    >
      <button
        type="button"
        className="portfolio-cert-viewer-close"
        onClick={onClose}
        aria-label="Đóng trình xem chứng chỉ"
      >
        <X size={24} />
      </button>
      <div className="portfolio-cert-viewer" onClick={(e) => e.stopPropagation()}>
        <ResponsiveImage
          className="portfolio-cert-viewer-image"
          src={item.image}
          mobileSrc={item.mobileImage}
          alt={item.title}
          loading="eager"
        />
      </div>
    </div>
  );
}
