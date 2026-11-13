import { useEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

export function useScrollReveals(containerRef, ready) {
  useEffect(() => {
    const container = containerRef.current;
    if (!ready || !container || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const isMobile = window.matchMedia('(max-width: 767px)').matches;
    const useBlur = !isMobile;

    const ctx = gsap.context(() => {
      if (!isMobile) {
        gsap.utils.toArray('.gsap-ambient-orb', container).forEach((orb, idx) => {
          gsap.to(orb, {
            x: idx % 2 === 0 ? 28 : -24,
            y: idx === 1 ? -34 : 26,
            scale: idx === 2 ? 1.12 : 1.06,
            autoAlpha: idx === 1 ? 0.72 : 0.9,
            duration: 7 + idx * 1.8,
            repeat: -1,
            yoyo: true,
            ease: 'sine.inOut',
            delay: idx * -1.4,
          });
        });
      }

      const sections = [
        ['.about-root-section', '.section-display-title', '.about-intro, .about-portrait-stage, .about-bio'],
        ['.experience-section', '.experience-group h2', '.experience-card, .experience-stat-card'],
        ['.spotify-section', '.spotify-copy h2', '.spotify-card'],
        [
          '.portfolio-root-section',
          '.section-display-title',
          '.portfolio-tab-bar, .portfolio-projects-view, .portfolio-skills-view, .portfolio-certificates-view, .portfolio-awards-view',
        ],
        ['.contact-root-section', '.section-display-title', '.contact-panel'],
      ];

      sections.forEach(([secSel, headSel, itemSel]) => {
        const sec = container.querySelector(secSel);
        if (!sec) return;
        const heads = sec.querySelectorAll(headSel);
        const items = sec.querySelectorAll(itemSel);
        const triggerEl = heads[0] || sec;
        const fromVars = { autoAlpha: 0, y: 24, ...(useBlur ? { filter: 'blur(6px)' } : {}) };
        const toBase = {
          autoAlpha: 1,
          y: 0,
          ...(useBlur ? { filter: 'blur(0px)' } : {}),
          duration: 0.65,
          ease: 'power3.out',
        };

        if (heads.length) {
          gsap.fromTo(heads, fromVars, {
            ...toBase,
            stagger: 0.08,
            scrollTrigger: { trigger: triggerEl, start: 'top bottom-=120', toggleActions: 'play none none reverse' },
          });
        }
        if (items.length) {
          gsap.fromTo(items, fromVars, {
            ...toBase,
            stagger: 0.12,
            scrollTrigger: { trigger: triggerEl, start: 'top bottom-=210', toggleActions: 'play none none reverse' },
          });
        }
      });

      const commentsPanel = container.querySelector('.contact-comments-panel');
      if (commentsPanel) {
        gsap.fromTo(
          commentsPanel,
          { autoAlpha: 0, y: 24, ...(useBlur ? { filter: 'blur(6px)' } : {}) },
          {
            autoAlpha: 1,
            y: 0,
            ...(useBlur ? { filter: 'blur(0px)' } : {}),
            duration: 0.65,
            ease: 'power3.out',
            scrollTrigger: { trigger: commentsPanel, start: 'top bottom-=210', toggleActions: 'play none none reverse' },
          }
        );
      }
    }, container);

    ScrollTrigger.refresh();
    return () => ctx.revert();
  }, [ready, containerRef]);
}
