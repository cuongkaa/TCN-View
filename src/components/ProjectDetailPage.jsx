import { useEffect } from 'react';
import { ArrowLeft, ChevronRight, Code2 } from 'lucide-react';
import { TECH_ICONS } from '../data/showcaseData';
import BorderGlowCard from './BorderGlowCard';
import ResponsiveImage from './ResponsiveImage';

export default function ProjectDetailPage({ project, onBack }) {
  useEffect(() => {
    const onPointerMove = (e) => {
      const root = document.documentElement;
      const x = e.clientX.toFixed(2);
      const y = e.clientY.toFixed(2);
      const ratio = e.clientX / window.innerWidth;
      root.style.setProperty('--tech-glow-x', `${x}px`);
      root.style.setProperty('--tech-glow-y', `${y}px`);
      root.style.setProperty('--tech-glow-hue', `${210 + ratio * 100}`);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      document.documentElement.style.removeProperty('--tech-glow-x');
      document.documentElement.style.removeProperty('--tech-glow-y');
      document.documentElement.style.removeProperty('--tech-glow-hue');
    };
  }, []);

  return (
    <main className="project-detail-page">
      <div className="project-detail-inner">
        <div className="project-detail-breadcrumbs">
          <button type="button" className="project-detail-back" onClick={onBack}>
            <ArrowLeft size={20} aria-hidden="true" />
            <span>Quay lại</span>
          </button>
          <span className="project-detail-crumb-muted">Dự án</span>
          <ChevronRight size={18} aria-hidden="true" className="project-detail-crumb-chevron" />
          <span className="project-detail-crumb-current">{project.title}</span>
        </div>

        <div className="project-detail-layout">
          <div className="project-detail-copy">
            <h1 className="project-detail-title">{project.title}</h1>
            <p className="project-detail-description">{project.longDesc}</p>

            <div className="project-detail-tech">
              <h2>
                <Code2 size={20} aria-hidden="true" />
                Công nghệ sử dụng
              </h2>
              <div className="project-detail-tech-list">
                {project.tags.map((tag) => {
                  const iconSrc = TECH_ICONS[tag];
                  return (
                    <span key={tag} className="project-detail-tech-chip" data-glow="true">
                      {iconSrc ? (
                        <ResponsiveImage
                          className={tag === 'Vercel' ? 'is-light' : ''}
                          src={iconSrc}
                          alt=""
                          aria-hidden="true"
                        />
                      ) : (
                        <Code2 size={18} aria-hidden="true" />
                      )}
                      {tag}
                    </span>
                  );
                })}
              </div>
            </div>
          </div>

          {project.image ? (
            <BorderGlowCard
              className="project-detail-preview-glow"
              edgeSensitivity={8}
              glowColor="205 90 75"
              backgroundColor="#050814"
              borderRadius={20}
              glowRadius={28}
              glowIntensity={1.5}
              coneSpread={23}
              colors={['#38bdf8', '#6366f1', '#c084fc']}
            >
              <div
                className="project-detail-preview has-image"
                style={{ background: project.gradient }}
              >
                <ResponsiveImage
                  src={project.image}
                  mobileSrc={project.mobileImage}
                  alt={`Giao diện ${project.title}`}
                />
              </div>
            </BorderGlowCard>
          ) : (
            <div className="project-detail-preview" style={{ background: project.gradient }}>
              <div className="project-detail-preview-placeholder">
                <div className="project-detail-preview-window">
                  <span />
                  <span />
                  <span />
                </div>
                <Code2 size={54} aria-hidden="true" />
                <span>{project.categoryLabel}</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}
