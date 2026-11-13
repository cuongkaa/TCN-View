import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Award, BadgeCheck, Code2, Cpu } from 'lucide-react';
import { useSound } from '../context/SoundContext';
import PortfolioLightbox from './PortfolioLightbox';
import { GalleryTab, ProjectsTab, SkillsTab } from './PortfolioTabs';

const TABS = [
  { id: 'projects', label: 'Dự án', icon: Code2 },
  { id: 'certificates', label: 'Chứng chỉ', icon: BadgeCheck },
  { id: 'awards', label: 'Thành tích', icon: Award },
  { id: 'skills', label: 'Công nghệ', icon: Cpu },
];

export default function PortfolioSection({ onOpenProject }) {
  const sectionRef = useRef(null);
  const prevTabRef = useRef(null);
  const [activeTab, setActiveTab] = useState('projects');
  const [lightboxItem, setLightboxItem] = useState(null);
  const { playSound } = useSound();

  useEffect(() => {
    const prev = prevTabRef.current;
    prevTabRef.current = activeTab;
    if (!prev || prev === activeTab) return;

    const root = sectionRef.current;
    const view = root?.querySelector(`.portfolio-${activeTab}-view`);
    const sel =
      activeTab === 'projects'
        ? '.portfolio-project-card'
        : activeTab === 'skills'
          ? '.portfolio-skill-card'
          : '.portfolio-cert-card';
    const cards = view?.querySelectorAll(selectorString(sel));
    if (!cards?.length) return;

    const desktop = !window.matchMedia('(max-width: 767px)').matches;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        cards,
        { autoAlpha: 0, y: 28, scale: 0.94, ...(desktop ? { filter: 'blur(5px)' } : {}) },
        {
          autoAlpha: 1,
          y: 0,
          scale: 1,
          ...(desktop ? { filter: 'blur(0px)' } : {}),
          duration: 0.52,
          stagger: { each: 0.065, from: 'start' },
          ease: 'power3.out',
          clearProps: 'transform,opacity,visibility,filter',
        }
      );

      const media = view.querySelectorAll(
        '.portfolio-card-thumbnail-image, .portfolio-skill-logo, .portfolio-cert-preview-image'
      );
      if (media.length) {
        gsap.fromTo(
          media,
          { scale: 0.86, autoAlpha: 0 },
          {
            scale: 1,
            autoAlpha: 1,
            duration: 0.58,
            stagger: { each: 0.055, from: 'start' },
            ease: 'back.out(1.4)',
            clearProps: 'transform,opacity,visibility',
          }
        );
      }

      const btn = root.querySelector('.portfolio-tab-btn.is-active');
      if (btn) gsap.fromTo(btn, { scale: 0.95 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
    }, root);

    return () => ctx.revert();
  }, [activeTab]);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => ScrollTrigger.refresh());
    return () => window.cancelAnimationFrame(id);
  }, [activeTab]);

  const openLightbox = (item) => {
    playSound('click');
    setLightboxItem(item);
  };

  return (
    <section
      ref={sectionRef}
      className="portfolio-root-section"
      id="Portofolio"
      aria-labelledby="portfolio-section-heading"
    >
      <div className="portfolio-container-inner">
        <h2 className="section-display-title" id="portfolio-section-heading">
          Dự án & Thành tựu
        </h2>

        <div className="portfolio-tab-bar" role="tablist" aria-label="Danh mục portfolio">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={activeTab === id}
              onClick={() => {
                playSound('click');
                setActiveTab(id);
              }}
              onMouseEnter={() => playSound('hover')}
              className={`portfolio-tab-btn ${activeTab === id ? 'is-active' : ''}`}
            >
              <Icon size={22} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {activeTab === 'projects' && (
          <ProjectsTab onOpenProject={onOpenProject} playSound={playSound} />
        )}
        {activeTab === 'skills' && <SkillsTab />}
        {activeTab === 'certificates' && (
          <GalleryTab type="certificates" onSelect={openLightbox} />
        )}
        {activeTab === 'awards' && <GalleryTab type="awards" onSelect={openLightbox} />}
      </div>

      <PortfolioLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </section>
  );
}

function selectorString(sel) {
  return sel;
}
