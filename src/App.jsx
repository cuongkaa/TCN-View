import { useEffect, useRef, useState } from 'react';
import { PROJECTS } from './data/showcaseData';
import { SoundProvider } from './context/SoundContext';
import { useScrollReveals } from './hooks/useScrollReveals';
import WelcomeScreen from './components/WelcomeScreen';
import SpaceBackground from './components/SpaceBackground';
import Navbar from './components/Navbar';
import HeroSection from './components/HeroSection';
import AboutSection from './components/AboutSection';
import ExperienceSection from './components/ExperienceSection';
import SpotifySection from './components/SpotifySection';
import PortfolioSection from './components/PortfolioSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import ProjectDetailPage from './components/ProjectDetailPage';

function HomePage({ onOpenProject }) {
  const containerRef = useRef(null);
  const [introFinished, setIntroFinished] = useState(
    () => sessionStorage.getItem('portfolio-intro-finished') === 'true'
  );
  const [lanyardStarted, setLanyardStarted] = useState(introFinished);

  useScrollReveals(containerRef, introFinished);

  return (
    <div ref={containerRef} className="home-page-container">
      <div className="gsap-ambient" aria-hidden="true">
        <span className="gsap-ambient-orb gsap-ambient-orb-one" />
        <span className="gsap-ambient-orb gsap-ambient-orb-two" />
        <span className="gsap-ambient-orb gsap-ambient-orb-three" />
      </div>

      <SpaceBackground />

      <div className="home-ui-scale">
        {!introFinished && (
          <WelcomeScreen
            onExitAnimationStart={() => setLanyardStarted(true)}
            onComplete={() => {
              sessionStorage.setItem('portfolio-intro-finished', 'true');
              setIntroFinished(true);
            }}
          />
        )}

        <Navbar />

        <main>
          <HeroSection lanyardIntroStarted={lanyardStarted} />
          <AboutSection />
          <ExperienceSection />
          <SpotifySection />
          <PortfolioSection onOpenProject={onOpenProject} />
          <ContactSection />
        </main>

        <Footer />
      </div>
    </div>
  );
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);

  useEffect(() => {
    const onPopState = () => setPathname(window.location.pathname);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const openProject = (id) => {
    window.history.pushState({ fromPortfolio: true }, '', `/project/${encodeURIComponent(id)}`);
    setPathname(window.location.pathname);
    window.scrollTo(0, 0);
  };

  const handleBack = () => {
    if (window.history.state?.fromPortfolio) {
      window.history.back();
    } else {
      window.history.pushState({}, '', '/#Portofolio');
      setPathname('/');
      window.requestAnimationFrame(() => {
        document.getElementById('Portofolio')?.scrollIntoView();
      });
    }
  };

  const match = pathname.match(/^\/project\/([^/]+)\/?$/);
  const projectId = match ? decodeURIComponent(match[1]) : null;
  const activeProject = PROJECTS.find((p) => p.id === projectId);

  return (
    <SoundProvider>
      {activeProject ? (
        <ProjectDetailPage project={activeProject} onBack={handleBack} />
      ) : (
        <HomePage onOpenProject={openProject} />
      )}
    </SoundProvider>
  );
}
