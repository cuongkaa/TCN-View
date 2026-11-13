import { useEffect, useRef } from 'react';
import { ArrowRight, Code2, User } from 'lucide-react';
import { ABOUT_ASSETS } from '../data/portfolioData';
import { useSound } from '../context/SoundContext';
import ResponsiveImage from './ResponsiveImage';

export default function AboutSection() {
  const sectionRef = useRef(null);
  const stageRef = useRef(null);
  const leaveTimerRef = useRef(null);
  const { playSound } = useSound();

  useEffect(() => {
    const el = sectionRef.current;
    const stage = stageRef.current;
    if (!el || !stage) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          stage.classList.add('is-in-view');
        } else {
          stage.classList.remove('is-in-view');
        }
      },
      { threshold: 0.25 }
    );

    observer.observe(el);
    return () => {
      observer.disconnect();
      window.clearTimeout(leaveTimerRef.current);
    };
  }, []);

  const handlePointerMove = (e) => {
    const stage = stageRef.current;
    const portrait = stage?.querySelector('.about-portrait');
    if (!stage || !portrait) return;

    window.clearTimeout(leaveTimerRef.current);
    const rect = portrait.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;

    stage.style.setProperty('--hover-x', `${x}%`);
    stage.style.setProperty('--hover-y', `${y}%`);
    stage.classList.add('spider-hovered');
    stage.dataset.spiderVisible = 'true';
  };

  const handlePointerLeave = () => {
    const stage = stageRef.current;
    if (!stage) return;
    delete stage.dataset.spiderVisible;
    window.clearTimeout(leaveTimerRef.current);
    leaveTimerRef.current = window.setTimeout(() => {
      stage.classList.remove('spider-hovered');
    }, 7000);
  };

  return (
    <section
      ref={sectionRef}
      className="about-root-section"
      id="About"
      aria-labelledby="about-section-heading"
    >
      <h2 className="section-display-title" id="about-section-heading">
        Về tôi
      </h2>

      <div className="about-container-inner">
        <div className="about-intro">
          <h2 className="about-title" id="about-title">
            <span className="about-title-greeting">Xin chào, tôi là</span>
            <span>
              Trịnh
              <br />
              Xuân Cường
            </span>
          </h2>

          <a
            href="#Contact"
            className="about-action about-action-primary"
            onClick={() => playSound('click')}
            onMouseEnter={() => playSound('hover')}
          >
            <User size={17} />
            <span>Liên hệ với tôi</span>
          </a>
        </div>

        <div
          ref={stageRef}
          className="about-portrait-stage"
          aria-label="Ảnh chân dung với hiệu ứng trang phục Người Nhện khi di chuột"
          onPointerMove={handlePointerMove}
          onPointerLeave={handlePointerLeave}
        >
          <div className="about-portrait-glow" />
          <div className="about-portrait">
            <ResponsiveImage
              className="about-person-image"
              src={ABOUT_ASSETS.portrait}
              alt="Trịnh Xuân Cường"
            />
            <ResponsiveImage
              className="about-spider-image"
              src={ABOUT_ASSETS.spiderDesktop}
              mobileSrc={ABOUT_ASSETS.spiderMobile}
              alt=""
              aria-hidden="true"
            />
          </div>
          <span className="about-portrait-orbit about-portrait-orbit-one" />
          <span className="about-portrait-orbit about-portrait-orbit-two" />
          <span className="about-portrait-spark" />
        </div>

        <div className="about-bio">
          <p>
            Tôi là <strong>Lập trình viên Junior</strong> tập trung vào việc phát triển các giải
            pháp công nghệ vừa hữu ích vừa thu hút. Tôi yêu thích việc kết hợp lập trình, thiết kế
            và trải nghiệm 3D để tạo ra những sản phẩm số ấn tượng.
          </p>
          <p>
            Với React, Three.js và các công nghệ web hiện đại, tôi biến ý tưởng thành những trải
            nghiệm số trực quan, phản hồi nhanh và giàu giá trị.
          </p>
          <a
            href="#Portofolio"
            className="about-action about-action-secondary"
            onClick={() => playSound('click')}
            onMouseEnter={() => playSound('hover')}
          >
            <Code2 size={17} />
            <span>Xem Dự án</span>
            <ArrowRight size={16} />
          </a>
        </div>
      </div>
    </section>
  );
}
