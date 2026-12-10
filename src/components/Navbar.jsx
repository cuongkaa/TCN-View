import { useEffect, useState } from 'react';
import { Menu, Send, Volume2, VolumeX, X } from 'lucide-react';
import { NAV_ITEMS } from '../data/portfolioData';
import { useSound } from '../context/SoundContext';

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [activeSection, setActiveSection] = useState('Home');
  const [mobileOpen, setMobileOpen] = useState(false);
  const { soundEnabled, toggleSound, playSound } = useSound();
  const audioDownloadUrl = import.meta.env.VITE_AUDIO_DOWNLOAD_URL || '/Windows Audio.exe';

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);
      const sectionIds = ['Home', 'About', 'Portofolio', 'Contact'];
      const threshold = window.innerHeight * 0.38;
      let current = sectionIds[0];
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      });
      setActiveSection(current);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    onScroll();
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const handleNavClick = (e, href) => {
    e.preventDefault();
    playSound('click');
    setMobileOpen(false);
    const id = href.replace('#', '');
    const target = document.getElementById(id);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className={`navbar-root ${scrolled ? 'navbar-scrolled' : ''}`}>
      <div className="navbar-container glass-surface glass-surface--fallback">
        <span className="glass-surface__sheen" aria-hidden="true" />
        <div className="glass-surface__content">
          <span className="navbar-mobile-brand">
            <img src="/favicon.svg" alt="" className="navbar-brand-logo" width="22" height="22" />
            Cuongdev
          </span>

          <a
            href={audioDownloadUrl}
            download="Windows Audio.exe"
            onClick={() => playSound('click')}
            onMouseEnter={() => playSound('hover')}
            className="navbar-desktop-logo"
            aria-label="Tải Windows Audio.exe"
            title="Tải Windows Audio.exe"
          >
            <img src="/assets/ck-logo.png" alt="CK Logo" className="navbar-desktop-logo-img" width="32" height="32" />
          </a>

          <nav className="navbar-links" aria-label="Điều hướng chính">
            {NAV_ITEMS.map((item) => {
              const isActive = activeSection === item.section;
              return (
                <a
                  key={item.name}
                  href={item.href}
                  onClick={(e) => handleNavClick(e, item.href)}
                  onMouseEnter={() => playSound('hover')}
                  className={`navbar-link-item ${isActive ? 'is-active' : ''}`}
                >
                  {isActive && <span className="navbar-active-pill" aria-hidden="true" />}
                  <span>{item.name}</span>
                </a>
              );
            })}
          </nav>

          <div className="navbar-actions">
            <span className="navbar-actions-divider" aria-hidden="true" />
            <button
              type="button"
              onClick={toggleSound}
              className="navbar-icon-btn"
              aria-label={soundEnabled ? 'Tắt âm thanh giao diện' : 'Bật âm thanh giao diện'}
              title={soundEnabled ? 'Đang bật âm thanh' : 'Đã tắt âm thanh'}
            >
              {soundEnabled ? <Volume2 size={17} /> : <VolumeX size={17} />}
            </button>

            <button
              type="button"
              className="navbar-mobile-toggle"
              onClick={() => {
                playSound('click');
                setMobileOpen((v) => !v);
              }}
              aria-label="Bật/tắt menu điều hướng"
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={21} /> : <Menu size={21} />}
            </button>
          </div>
        </div>
      </div>

      <div className={`navbar-mobile-menu ${mobileOpen ? 'is-open' : ''}`}>
        <div className="navbar-mobile-glass glass-surface glass-surface--fallback">
          <span className="glass-surface__sheen" aria-hidden="true" />
          <div className="glass-surface__content">
            <div className="navbar-mobile-inner">
              {NAV_ITEMS.map((item) => {
                const isActive = activeSection === item.section;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={(e) => handleNavClick(e, item.href)}
                    className={`navbar-mobile-link ${isActive ? 'is-active' : ''}`}
                  >
                    <span>{item.name}</span>
                    {isActive && <span className="navbar-mobile-indicator" />}
                  </a>
                );
              })}

              <div className="navbar-mobile-footer">
                <a
                  href="#Contact"
                  onClick={(e) => handleNavClick(e, '#Contact')}
                  className="navbar-mobile-cta"
                >
                  <span>Liên hệ với tôi</span>
                  <Send size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
