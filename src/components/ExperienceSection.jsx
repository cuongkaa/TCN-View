import { Award, BadgeCheck, Code2 } from 'lucide-react';
import { EDUCATION_ITEMS, EXPERIENCE_ITEMS, PORTFOLIO_STATS } from '../data/portfolioData';
import LiquidMetalBorder from './LiquidMetalBorder';
import ResponsiveImage from './ResponsiveImage';

const STAT_ICONS = {
  projects: Code2,
  certificates: BadgeCheck,
  awards: Award,
};

export default function ExperienceSection() {
  return (
    <section className="experience-section" aria-labelledby="experience-section-heading">
      <div className="experience-container">
        <div className="experience-columns">
          <div className="experience-group">
            <h2 id="experience-section-heading">Học vấn</h2>
            {EDUCATION_ITEMS.map((item) => (
              <article key={item.institution} className="experience-card">
                <div className="experience-logo">
                  <ResponsiveImage
                    src={item.logo}
                    mobileSrc={item.mobileLogo}
                    alt={item.alt}
                  />
                </div>
                <div className="experience-card-copy">
                  <h3>{item.institution}</h3>
                  <p>{item.subtitle}</p>
                  <span className="experience-date">{item.date}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="experience-group">
            <h2>Kinh nghiệm</h2>
            {EXPERIENCE_ITEMS.map((item) => (
              <article key={item.organization} className="experience-card">
                <div className="experience-logo">
                  <ResponsiveImage
                    src={item.logo}
                    mobileSrc={item.mobileLogo}
                    alt={item.alt}
                  />
                </div>
                <div className="experience-card-copy">
                  <h3>{item.organization}</h3>
                  <p>{item.role}</p>
                </div>
              </article>
            ))}
          </div>
        </div>

        <div className="experience-stats" aria-label="Thống kê portfolio">
          {PORTFOLIO_STATS.map(({ id, label, detail, value }) => {
            const Icon = STAT_ICONS[id] || Code2;
            return (
              <article key={label} className="experience-stat-card">
                <LiquidMetalBorder />
                <div className="experience-stat-top">
                  <span className="experience-stat-icon">
                    <Icon size={24} aria-hidden="true" />
                  </span>
                  <strong>{value}</strong>
                </div>
                <h3>{label}</h3>
                <p>{detail}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
