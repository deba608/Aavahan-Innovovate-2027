import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { gsap } from 'gsap';
import { Link } from 'wouter';
import { calm, phone } from '../lib/motion.js';
import { SHIRT } from '../content/fest.js';
import './royal-armoury.css';

const MERCH = {
  name: 'INNOVOVATE × AAVAHAN 2027',
  title: 'Official Edition T‑Shirt',
  description:
    'An exclusive fest edition crafted for the realm. Carry the spirit of innovation and culture with the official INNOVOVATE × AAVAHAN 2027 merchandise.',
  price: SHIRT.price,
  originalPrice: 499,
  frontImage: '/merch/merch-front.png',
  backImage: '/merch/merch-back.png',
  registrationUrl: '/tshirt',
};

export default function RoyalArmoury() {
  const sectionRef = useRef(null);
  const hasEnteredRef = useRef(false);
  const [isInView, setIsInView] = useState(false);
  const [view, setView] = useState('front');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return undefined;

    if (!('IntersectionObserver' in window)) {
      setIsInView(true);
      return undefined;
    }

    const observer = new IntersectionObserver(
      ([entry]) => setIsInView(entry.isIntersecting),
      { rootMargin: '100px 0px', threshold: 0.08 }
    );
    observer.observe(section);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !isInView || calm) return undefined;

    const animations = [];
    const context = gsap.context(() => {
      if (!hasEnteredRef.current) {
        const entrance = gsap.timeline({
          defaults: { ease: 'power2.out' },
          onComplete: () => { hasEnteredRef.current = true; },
        });
        entrance
          .fromTo('.ra-heading', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.65 }, 0)
          .fromTo('.ra-stage', { opacity: 0.82 }, { opacity: 1, duration: 1 }, 0)
          .fromTo('.ra-pedestal', { opacity: 0 }, { opacity: 1, duration: 0.8 }, 0.45)
          .fromTo('.ra-product-trigger', { opacity: 0, filter: 'blur(4px)' }, { opacity: 1, filter: 'blur(0px)', duration: 1.05 }, 0.95)
          .fromTo('.ra-view-controls', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.5 }, 1.55)
          .fromTo('.ra-product-info > *', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.55, stagger: 0.15 }, 1.7);
        animations.push(entrance);
      }

      const leftTorch = gsap.to('.ra-torch-light--left', {
        opacity: () => gsap.utils.random(0.24, 0.38),
        scale: () => gsap.utils.random(1, 1.045),
        duration: () => gsap.utils.random(0.55, 1.2),
        ease: 'sine.inOut',
        repeat: -1,
        repeatRefresh: true,
        yoyo: true,
      });
      const rightTorch = gsap.to('.ra-torch-light--right', {
        opacity: () => gsap.utils.random(0.2, 0.34),
        scale: () => gsap.utils.random(1, 1.04),
        duration: () => gsap.utils.random(0.65, 1.35),
        delay: 0.35,
        ease: 'sine.inOut',
        repeat: -1,
        repeatRefresh: true,
        yoyo: true,
      });
      const levitation = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: 'sine.inOut' } });
      levitation
        .to('.ra-product-float', { y: -8, duration: 3.4 }, 0)
        .to('.ra-product-shadow', { scaleX: 1.12, scaleY: 0.88, opacity: 0.46, duration: 3.4 }, 0);
      animations.push(leftTorch, rightTorch, levitation);
    }, section);

    const syncVisibility = () => {
      animations.forEach(animation => (
        document.hidden ? animation.pause() : animation.resume()
      ));
    };
    document.addEventListener('visibilitychange', syncVisibility);
    syncVisibility();

    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      context.revert();
    };
  }, [isInView]);

  const handlePointerMove = event => {
    if (calm || phone || event.pointerType !== 'mouse') return;
    const section = sectionRef.current;
    if (!section) return;
    const bounds = section.getBoundingClientRect();
    const x = (event.clientX - bounds.left - bounds.width / 2) / (bounds.width / 2);
    const y = (event.clientY - bounds.top - bounds.height / 2) / (bounds.height / 2);
    section.style.setProperty('--ra-bg-x', `${x * -4}px`);
    section.style.setProperty('--ra-bg-y', `${y * -3}px`);
    section.style.setProperty('--ra-stage-x', `${x * 3}px`);
    section.style.setProperty('--ra-stage-y', `${y * 2}px`);
    section.style.setProperty('--ra-pedestal-x', `${x * -2}px`);
    section.style.setProperty('--ra-pedestal-y', `${y}px`);
    section.style.setProperty('--ra-shirt-x', `${x * 5}px`);
    section.style.setProperty('--ra-shirt-y', `${y * 3}px`);
    section.style.setProperty('--ra-copy-x', `${x * -2}px`);
    section.style.setProperty('--ra-copy-y', `${y}px`);
  };

  const resetPointer = () => {
    const section = sectionRef.current;
    if (!section) return;
    for (const property of [
      '--ra-bg-x',
      '--ra-bg-y',
      '--ra-stage-x',
      '--ra-stage-y',
      '--ra-pedestal-x',
      '--ra-pedestal-y',
      '--ra-shirt-x',
      '--ra-shirt-y',
      '--ra-copy-x',
      '--ra-copy-y',
    ]) {
      section.style.setProperty(property, '0px');
    }
  };

  const closeLightbox = useCallback(() => setLightboxOpen(false), []);
  const saving = MERCH.originalPrice - MERCH.price;

  return (
    <section
      id="royal-armoury"
      ref={sectionRef}
      className="royal-armoury"
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
    >
      <div className="ra-backdrop" aria-hidden="true" />
      <div className="ra-vignette" aria-hidden="true" />

      <div className="wrap ra-content">
        <header className="ra-heading">
          <p className="ra-overline">AAVAHAN × INNOVOVATE 2027 · THE OFFICIAL COLLECTION</p>
          <div className="ra-title-lockup">
            <img className="ra-crest" src="/merch/royal-crest.webp" alt="" aria-hidden="true" />
            <h2 className="ra-title">The Royal Armoury</h2>
          </div>
          <span className="ra-rule" aria-hidden="true" />
        </header>

        <div className="ra-layout">
          <div className="ra-stage-column">
            <div className="ra-stage">
              <div className="ra-torch-light ra-torch-light--left" aria-hidden="true" />
              <div className="ra-torch-light ra-torch-light--right" aria-hidden="true" />
              <ArmouryAtmosphere active={isInView} />

              <img
                className="ra-pedestal"
                src="/merch/royal-pedestal.webp"
                alt=""
                aria-hidden="true"
              />
              <div className="ra-product-shadow" aria-hidden="true" />

              <button
                className="ra-product-trigger"
                type="button"
                aria-label={`Enlarge T-shirt, ${view} view`}
                aria-haspopup="dialog"
                onClick={() => setLightboxOpen(true)}
              >
                <span className="ra-product-float">
                  <span className={`ra-shirt ra-shirt--front ${view === 'front' ? 'is-active' : ''}`}>
                    <img src={MERCH.frontImage} alt="" />
                  </span>
                  <span className={`ra-shirt ra-shirt--back ${view === 'back' ? 'is-active' : ''}`}>
                    <img src={MERCH.backImage} alt="" />
                  </span>
                </span>
              </button>

            </div>

            <div className="ra-stage-meta">
              <div className="ra-view-controls" role="group" aria-label="Choose T-shirt view">
                {['front', 'back'].map(side => (
                  <button
                    key={side}
                    type="button"
                    aria-pressed={view === side}
                    onClick={() => setView(side)}
                  >
                    {side}
                  </button>
                ))}
                <span className="ra-view-hint">Select a view · Click the garment to enlarge</span>
              </div>
            </div>
          </div>

          <article className="ra-product-info">
            <p className="ra-product-overline">FORGED FOR THE REALM</p>
            <h3>{MERCH.title}</h3>
            <p className="ra-description">{MERCH.description}</p>

            <div className="ra-price" aria-label={`Official fest price ₹${MERCH.price}, reduced from ₹${MERCH.originalPrice}`}>
              <p>Official fest price</p>
              <div className="ra-price-line">
                <strong>₹{MERCH.price}</strong>
                <del>₹{MERCH.originalPrice}</del>
              </div>
              {saving > 0 && <span className="ra-saving">Save ₹{saving}</span>}
            </div>

            {MERCH.registrationUrl ? (
              <Link className="ra-claim" href={MERCH.registrationUrl}>
                <span>Claim your merch</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12h15m-6-6 6 6-6 6" />
                </svg>
              </Link>
            ) : (
              <button className="ra-claim" type="button" disabled>
                <span>Claim your merch</span>
                <svg viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 12h15m-6-6 6 6-6 6" />
                </svg>
              </button>
            )}
            <p className="ra-edition-note">Official merchandise · INNOVOVATE × AAVAHAN 2027</p>
          </article>
        </div>
      </div>

      {lightboxOpen && (
        <ProductLightbox
          view={view}
          setView={setView}
          onClose={closeLightbox}
        />
      )}
    </section>
  );
}

function ArmouryAtmosphere({ active }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !active || calm) return undefined;
    const context = canvas.getContext('2d');
    if (!context) return undefined;

    const particles = Array.from({ length: phone ? 12 : 24 }, () => ({
      x: Math.random(),
      y: Math.random(),
      radius: phone ? 0.8 + Math.random() * 1.1 : 0.8 + Math.random() * 1.6,
      speed: 0.000012 + Math.random() * 0.000025,
      drift: (Math.random() - 0.5) * 0.00008,
      phase: Math.random() * Math.PI * 2,
      ember: Math.random() > 0.55,
    }));
    let width = 1;
    let height = 1;
    let pixelRatio = 1;
    let frame = 0;
    let lastDraw = 0;
    let elapsed = 0;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const draw = now => {
      frame = 0;
      if (document.hidden) return;
      if (now - lastDraw >= 1000 / 30) {
        const delta = lastDraw ? Math.min(now - lastDraw, 50) : 32;
        lastDraw = now;
        elapsed += delta / 1000;
        context.clearRect(0, 0, width, height);

        for (const particle of particles) {
          particle.y -= particle.speed * delta;
          particle.x += particle.drift * delta + Math.sin(elapsed * 0.55 + particle.phase) * 0.000015 * delta;
          if (particle.y < -0.02) {
            particle.y = 1.02;
            particle.x = Math.random();
          }
          if (particle.x < -0.03) particle.x = 1.03;
          if (particle.x > 1.03) particle.x = -0.03;

          const fade = 0.16 + (Math.sin(elapsed + particle.phase) + 1) * 0.09;
          context.beginPath();
          context.fillStyle = particle.ember
            ? `rgba(238, 156, 66, ${fade})`
            : `rgba(238, 220, 184, ${fade * 0.58})`;
          context.arc(particle.x * width, particle.y * height, particle.radius, 0, Math.PI * 2);
          context.fill();
        }
      }
      frame = requestAnimationFrame(draw);
    };

    const syncVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(frame);
        frame = 0;
      } else if (!frame) {
        lastDraw = 0;
        frame = requestAnimationFrame(draw);
      }
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', syncVisibility);
    syncVisibility();

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', syncVisibility);
    };
  }, [active]);

  return <canvas ref={canvasRef} className="ra-particles" aria-hidden="true" />;
}

function ProductLightbox({ view, setView, onClose }) {
  const closeButtonRef = useRef(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const previousOverflow = document.documentElement.style.overflow;
    document.documentElement.style.overflow = 'hidden';
    closeButtonRef.current?.focus({ preventScroll: true });

    const getFocusable = () => Array.from(
      document.querySelectorAll('.ra-lightbox button:not(:disabled)')
    );
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (!document.querySelector('.ra-lightbox')?.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      } else if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.documentElement.style.overflow = previousOverflow;
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  const image = view === 'front' ? MERCH.frontImage : MERCH.backImage;

  return createPortal(
    <div
      className="ra-lightbox"
      role="dialog"
      aria-modal="true"
      aria-label={`${MERCH.title} preview`}
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <button
        ref={closeButtonRef}
        className="ra-lightbox-close"
        type="button"
        aria-label="Close T-shirt preview"
        onClick={onClose}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="m6 6 12 12M18 6 6 18" />
        </svg>
      </button>
      <div className="ra-lightbox-content">
        <p className="ra-product-overline">{MERCH.name}</p>
        <img className="ra-lightbox-image" src={image} alt={`${view} of ${MERCH.title}`} />
        <div className="ra-view-controls" role="group" aria-label="Choose T-shirt view">
          {['front', 'back'].map(side => (
            <button
              key={side}
              type="button"
              aria-pressed={view === side}
              onClick={() => setView(side)}
            >
              {side}
            </button>
          ))}
        </div>
      </div>
    </div>,
    document.body
  );
}
