import { useCallback, useEffect, useState } from 'react';
import { ExternalLink, Send } from 'lucide-react';
import { HERO_SOCIALS, TYPEWRITER_PHRASES } from '../data/portfolioData';
import { useSound } from '../context/SoundContext';
import Lanyard3D from './Lanyard3D';
import { GitHubIcon, InstagramIcon, TikTokIcon } from './SocialIcons';

const SOCIAL_ICON_MAP = {
  GitHub: GitHubIcon,
  Instagram: InstagramIcon,
  TikTok: TikTokIcon,
};

export default function HeroSection({ lanyardIntroStarted }) {
  const [typedText, setTypedText] = useState('');
  const [isTyping, setIsTyping] = useState(true);
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charIndex, setCharIndex] = useState(0);
  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(max-width: 767px)').matches
  );
  const { playSound } = useSound();

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const onChange = (e) => setIsMobile(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const stepTypewriter = useCallback(() => {
    const phrase = TYPEWRITER_PHRASES[phraseIndex];
    if (isTyping) {
      if (charIndex < phrase.length) {
        setTypedText((prev) => prev + phrase[charIndex]);
        setCharIndex((c) => c + 1);
      } else {
        setTimeout(() => setIsTyping(false), 2000);
      }
    } else if (charIndex > 0) {
      setTypedText((prev) => prev.slice(0, -1));
      setCharIndex((c) => c - 1);
    } else {
      setPhraseIndex((idx) => (idx + 1) % TYPEWRITER_PHRASES.length);
      setIsTyping(true);
    }
  }, [charIndex, isTyping, phraseIndex]);

  useEffect(() => {
    const timer = setTimeout(stepTypewriter, isTyping ? 90 : 45);
    return () => clearTimeout(timer);
  }, [stepTypewriter, isTyping]);

  return (
    <section className="hero-root-section" id="Home">
      <div className={`lanyard-card-container ${isMobile ? 'is-mobile' : ''}`}>
        <div className="lanyard-viewport">
          <Lanyard3D isMobile={isMobile} intro={lanyardIntroStarted} />
        </div>
      </div>

      <div className="hero-container-inner">
        <div className="hero-text-col">
          <div className="hero-heading-group">
            <h1 className="hero-h1-gradient">Chào mừng đến với</h1>
            <h1 className="hero-h1-white">Portfolio của tôi</h1>
          </div>

          <div className="hero-typewriter-row">
            <span className="hero-typewriter-text">{typedText}</span>
            <span className="hero-typewriter-cursor" />
          </div>

          <p className="hero-description-copy">
            Bắt đầu từ sự tò mò, giờ đây trở thành niềm đam mê. Tôi thích thử nghiệm với từng dòng
            mã, khám phá công nghệ mới và biến ý tưởng thành hiện thực. Từ giao diện web thu hút đến
            những tương tác 3D sống động, tôi luôn nỗ lực tạo ra sản phẩm không chỉ đẹp mắt mà còn
            mượt mà và dễ sử dụng.
          </p>

          <div className="hero-action-row">
            <a
              href="#Portofolio"
              className="hero-btn-primary"
              onClick={() => playSound('click')}
              onMouseEnter={() => playSound('hover')}
            >
              <span>Xem Dự án</span>
              <ExternalLink size={16} />
            </a>
            <a
              href="#Contact"
              className="hero-btn-secondary"
              onClick={() => playSound('click')}
              onMouseEnter={() => playSound('hover')}
            >
              <span>Liên hệ ngay</span>
              <Send size={15} />
            </a>
          </div>

          <div className="hero-find-me-wrap">
            <span className="hero-find-me-label">Tìm tôi tại</span>
            <div className="hero-social-buttons">
              {HERO_SOCIALS.map((soc) => {
                const Icon = SOCIAL_ICON_MAP[soc.name] || GitHubIcon;
                return (
                  <a
                    key={soc.name}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hero-social-icon-btn"
                    aria-label={soc.name}
                    title={soc.name}
                    onMouseEnter={() => playSound('hover')}
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
