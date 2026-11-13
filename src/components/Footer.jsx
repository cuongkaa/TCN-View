import { ArrowUp } from 'lucide-react';
import { GitHubIcon, InstagramIcon, TikTokIcon } from './SocialIcons';

export default function Footer() {
  return (
    <footer className="footer-root">
      <div className="footer-container">
        <div className="footer-top-row">
          <div className="footer-brand-wrap">
            <div className="footer-logo">
              <img src="/favicon.svg" alt="Cuongdev Logo" className="footer-logo-img" width="28" height="28" />
              <span className="footer-brand-title">Cuongdev</span>
            </div>
            <p className="footer-tagline">
              Xây dựng trải nghiệm web hiện đại với độ chính xác trong từng dòng mã, kiểu chữ sắc
              nét và không gian 3D tương tác.
            </p>
          </div>

          <div className="footer-nav-col">
            <span className="footer-col-heading">Điều hướng</span>
            <div className="footer-links-list">
              <a href="#Home">Trang chủ</a>
              <a href="#About">Giới thiệu</a>
              <a href="#Portofolio">Dự án</a>
              <a href="#Contact">Liên hệ</a>
            </div>
          </div>

          <div className="footer-nav-col">
            <span className="footer-col-heading">Kết nối</span>
            <div className="footer-social-row">
              <a
                href="https://github.com/cuongkaa"
                target="_blank"
                rel="noopener noreferrer"
                title="GitHub"
                aria-label="GitHub"
              >
                <GitHubIcon size={16} />
              </a>
              <a
                href="https://www.instagram.com/xcuncute?psln=bmI4ZHg5Mmw2Nndn"
                target="_blank"
                rel="noopener noreferrer"
                title="Instagram"
                aria-label="Instagram"
              >
                <InstagramIcon size={16} />
              </a>
              <a
                href="https://www.tiktok.com/@samii_1706?_r=1&_t=ZS-9BMT0IuPFOH"
                target="_blank"
                rel="noopener noreferrer"
                title="TikTok"
                aria-label="TikTok"
              >
                <TikTokIcon size={16} />
              </a>
            </div>
          </div>
        </div>

        <div className="footer-bottom-row">
          <p className="footer-copyright">
            © {new Date().getFullYear()} cuongdev. Bảo lưu mọi quyền.
          </p>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="footer-back-to-top"
          >
            <span>Lên đầu trang</span>
            <ArrowUp size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
