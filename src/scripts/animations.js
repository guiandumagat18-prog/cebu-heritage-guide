import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if (!reduceMotion) {
  const homeHero = document.querySelector('[data-home-hero]');
  if (homeHero) gsap.from(homeHero.querySelectorAll('[data-intro]'), {
    y: 28, opacity: 0, duration: 0.9, stagger: 0.15, ease: 'power3.out'
  });

  const pageTitle = document.querySelector('[data-page-title]');
  if (pageTitle) gsap.from(pageTitle, { y: 24, opacity: 0, duration: 0.8, ease: 'power2.out' });

  gsap.utils.toArray('.reveal').forEach((element) => {
    gsap.to(element, {
      y: 0, opacity: 1, duration: 0.75, ease: 'power2.out',
      scrollTrigger: { trigger: element, start: 'top 88%', once: true }
    });
  });

  const progress = document.querySelector('[data-scroll-progress]');
  if (progress) gsap.to(progress, {
    scaleX: 1, ease: 'none',
    scrollTrigger: { trigger: document.documentElement, start: 'top top', end: 'bottom bottom', scrub: 0.25 }
  });
} else {
  document.querySelectorAll('.reveal').forEach((el) => {
    el.style.opacity = '1';
    el.style.transform = 'none';
  });
}