import { Eye, ExternalLink } from 'lucide-react';
import { PROJECTS, TECH_STACK_GROUPS } from '../data/showcaseData';
import { AWARDS, CERTIFICATES } from '../data/communityData';
import BorderGlowCard from './BorderGlowCard';
import LiquidMetalBorder from './LiquidMetalBorder';
import ResponsiveImage from './ResponsiveImage';

export function ProjectsTab({ onOpenProject, playSound }) {
  return (
    <div className="portfolio-projects-view">
      <div className="portfolio-cards-grid">
        {PROJECTS.map((project) => (
          <article key={project.id} className="portfolio-project-card">
            <LiquidMetalBorder className="portfolio-project-metal-border" />
            <div className="portfolio-project-card-content">
              <div
                className="portfolio-card-thumbnail"
                style={{ background: project.image ? '#000' : project.gradient }}
              >
                {project.image && (
                  <ResponsiveImage
                    className="portfolio-card-thumbnail-image"
                    src={project.image}
                    mobileSrc={project.mobileImage}
                    alt={`Ảnh thu nhỏ ${project.title}`}
                  />
                )}
              </div>
              <div className="portfolio-card-body">
                <h3 className="portfolio-card-title">{project.title}</h3>
                <p className="portfolio-card-desc">{project.description}</p>
                <button
                  type="button"
                  className="portfolio-details-btn"
                  onMouseEnter={() => playSound('hover')}
                  onClick={(e) => {
                    e.stopPropagation();
                    playSound('click');
                    onOpenProject?.(project.id);
                  }}
                >
                  <span>Chi tiết</span>
                  <ExternalLink size={20} aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

export function SkillsTab() {
  const allSkills = TECH_STACK_GROUPS.flatMap((g) => g.skills).filter((s) => s.logo);
  return (
    <div className="portfolio-skills-view">
      <div className="portfolio-skills-grid">
        {allSkills.map((skill) => (
          <BorderGlowCard
            key={skill.name}
            as="article"
            className="portfolio-skill-card"
            edgeSensitivity={0}
            glowColor="40 80 80"
            backgroundColor="#0e1625"
            borderRadius={20}
            glowRadius={28}
            glowIntensity={2.2}
            coneSpread={23}
            colors={['#c084fc', '#f472b6', '#38bdf8']}
          >
            <div className="portfolio-skill-card-content">
              <div className="portfolio-skill-mark">
                <ResponsiveImage
                  className={`portfolio-skill-logo ${skill.logoClass || ''}`}
                  src={skill.logo}
                  alt=""
                />
              </div>
              <h3 className="portfolio-skill-name">{skill.name}</h3>
            </div>
          </BorderGlowCard>
        ))}
      </div>
    </div>
  );
}

export function GalleryTab({ type, onSelect }) {
  const items = type === 'certificates' ? CERTIFICATES : AWARDS;
  const viewClass =
    type === 'certificates' ? 'portfolio-certificates-view' : 'portfolio-awards-view';
  const labelPrefix = type === 'certificates' ? 'Xem chứng chỉ' : 'Xem bằng khen';

  return (
    <div className={viewClass}>
      <div className="portfolio-certificates-grid">
        {items.map((item, idx) => (
          <article
            key={`${item.id}-${idx}`}
            className="portfolio-cert-card"
            role="button"
            tabIndex={0}
            aria-label={`${labelPrefix} ${item.title}`}
            onClick={() => onSelect(item)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onSelect(item);
              }
            }}
          >
            <div className="portfolio-cert-preview">
              <ResponsiveImage
                className="portfolio-cert-preview-image"
                src={item.image}
                mobileSrc={item.mobileImage}
                alt={`Xem trước ${item.title}`}
              />
              <span className="portfolio-cert-preview-overlay">
                {labelPrefix}
                <Eye size={18} aria-hidden="true" />
              </span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
