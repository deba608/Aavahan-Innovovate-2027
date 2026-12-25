import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'wouter';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { GALLERY_LOGOS, NIGHT_KING, cinematicCast, galleryPhotos } from '../../data/gallery.js';
import { useFrameSequence } from '../../hooks/useFrameSequence.js';
import NightKingCanvas from './NightKingCanvas.jsx';
import GalleryParticles from './GalleryParticles.jsx';
import FloatingPhoto from './FloatingPhoto.jsx';
import GalleryLightbox from './GalleryLightbox.jsx';
import { samplePhotoPose } from './gallery-formations.js';
import './gallery.css';

gsap.registerPlugin(ScrollTrigger);

/**
 * THE FROZEN ARCHIVES — Scroll-driven Cinematic Night King Gallery.
 * Home page renders ONLY the smooth pinned animation + floating photographs
 * (no duplicate archive grid below it). Full archive lives at /gallery.
 */
export default function CinematicGallery({ reducedMotion = false }) {
  const sectionRef = useRef(null);
  const pinRef = useRef(null);
  const stageRef = useRef(null);
  const nkCanvasRef = useRef(null);
  const titleRef = useRef(null);
  const realmsRef = useRef(null);
  const revealRef = useRef(null);
  const darkRef = useRef(null);
  const progressRef = useRef(0);
  const trailTargetsRef = useRef([]);
  const photoRefs = useRef([]);
  const lastFrameRef = useRef(-1);

  const [inView, setInView] = useState(false);
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.innerWidth < 768);
  const [lightboxIdx, setLightboxIdx] = useState(null);

  const allPhotos = useMemo(() => galleryPhotos, []);

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Preload frame sequence smoothly when approaching the gallery; pause particles off-screen
  useEffect(() => {
    const el = sectionRef.current;
    if (!el || reducedMotion) return;
    const obs = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { rootMargin: '900px 0px' }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reducedMotion]);

  const { getFrame, enqueueAround, posterReady } = useFrameSequence({
    active: inView && !reducedMotion,
    isMobile,
    frameCount: NIGHT_KING.frameCount,
    onFrameReady: (idx) => {
      nkCanvasRef.current?.redrawIfReady(idx);
    },
  });

  useEffect(() => {
    if (posterReady) nkCanvasRef.current?.drawFrame(0);
  }, [posterReady]);

  const applyProgress = useCallback((p) => {
    progressRef.current = p;

    const frameIndex = Math.round(p * (NIGHT_KING.frameCount - 1));
    if (frameIndex !== lastFrameRef.current) {
      lastFrameRef.current = frameIndex;
      nkCanvasRef.current?.drawFrame(frameIndex);
      enqueueAround(frameIndex);
    }

    if (titleRef.current) {
      let o = 1;
      let y = 0;
      if (p < 0.04) {
        o = 0.25 + (p / 0.04) * 0.75;
        y = (1 - p / 0.04) * 18;
      } else if (p > 0.13) {
        const t = Math.min(1, (p - 0.13) / 0.11);
        o = 1 - t;
        y = -t * 36;
      }
      titleRef.current.style.opacity = o.toFixed(3);
      titleRef.current.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
      titleRef.current.style.pointerEvents = o > 0.1 ? 'auto' : 'none';
    }

    if (darkRef.current) {
      const fadeEnd = p > 0.88 ? Math.min(1, (p - 0.88) / 0.12) : 0;
      darkRef.current.style.opacity = (fadeEnd * 0.92).toFixed(3);
    }

    if (realmsRef.current) {
      let ro = 0;
      if (p >= 0.78 && p <= 0.85) ro = (p - 0.78) / 0.07;
      else if (p > 0.85 && p < 0.92) ro = 1;
      else if (p >= 0.92 && p <= 0.98) ro = 1 - (p - 0.92) / 0.06;
      ro = Math.max(0, Math.min(1, ro));
      realmsRef.current.style.opacity = ro.toFixed(3);
    }

    if (revealRef.current) {
      const rv = p > 0.9 ? Math.min(1, (p - 0.9) / 0.08) : 0;
      revealRef.current.style.opacity = rv.toFixed(3);
      revealRef.current.style.transform = `translate3d(0, ${((1 - rv) * 24).toFixed(1)}px, 0)`;
      revealRef.current.style.pointerEvents = rv > 0.2 ? 'auto' : 'none';
    }

    const stage = stageRef.current;
    if (!stage) return;
    const sw = stage.clientWidth || window.innerWidth;
    const sh = stage.clientHeight || window.innerHeight;
    const mobileNow = sw < 768;
    const trails = [];

    for (let i = 0; i < cinematicCast.length; i++) {
      const el = photoRefs.current[i];
      if (!el) continue;
      const pose = samplePhotoPose(i, p, mobileNow);
      const tx = pose.x * (sw * 0.5);
      const ty = pose.y * (sh * 0.5);
      el.style.transform = `translate3d(calc(-50% + ${tx.toFixed(1)}px), calc(-50% + ${ty.toFixed(1)}px), 0) scale(${pose.scale.toFixed(3)}) rotate(${pose.rotation.toFixed(2)}deg)`;
      el.style.opacity = pose.opacity.toFixed(3);
      el.style.zIndex = String(pose.zIndex);
      el.style.pointerEvents = pose.opacity > 0.25 ? 'auto' : 'none';
      el.style.visibility = pose.opacity < 0.01 ? 'hidden' : 'visible';

      if (i < 3 && p > 0.12 && p < 0.34) {
        trails.push({
          x: sw * 0.5 + tx,
          y: sh * 0.5 + ty,
          side: pose.x <= 0 ? 'left' : 'right',
          opacity: pose.opacity,
        });
      }
    }
    trailTargetsRef.current = trails;
  }, [enqueueAround]);

  useEffect(() => {
    if (reducedMotion || !pinRef.current || !stageRef.current) return;

    const trigger = ScrollTrigger.create({
      trigger: pinRef.current,
      start: 'top top',
      end: 'bottom bottom',
      scrub: 0.2,
      invalidateOnRefresh: true,
      onUpdate: (self) => applyProgress(self.progress),
    });

    applyProgress(trigger.progress || 0);

    const onResize = () => applyProgress(progressRef.current);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('resize', onResize);
      trigger.kill();
    };
  }, [reducedMotion, applyProgress, isMobile]);

  const openPhoto = useCallback((photo) => {
    const idx = allPhotos.findIndex(p => p.id === photo.id);
    if (idx >= 0) setLightboxIdx(idx);
  }, [allPhotos]);

  if (reducedMotion) {
    return (
      <section ref={sectionRef} id="gallery" className="fa-section fa-reduced" aria-label="The Frozen Archives gallery">
        <div className="fa-static-hero">
          <img src={NIGHT_KING.poster} alt="The Night King standing amid drifting snow" />
          <div className="fa-vignette" aria-hidden="true" />
          <div className="fa-title-block">
            <p className="fa-kicker">SUIIT, Sambalpur University</p>
            <h2>The Frozen Archives</h2>
            <p className="fa-subtitle">Memories of INNOVOVATE × AAVAHAN</p>
            <Link className="btn fa-view-all" href="/gallery">View all photos</Link>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="gallery" className="fa-section" aria-label="The Frozen Archives gallery">
      <div ref={pinRef} className={`fa-pin-track ${isMobile ? 'is-mobile' : ''}`}>
        <div ref={stageRef} className="fa-stage">
          <NightKingCanvas ref={nkCanvasRef} getFrame={getFrame} isMobile={isMobile} />
          <div className="fa-atmosphere" aria-hidden="true" />
          <div ref={darkRef} className="fa-fade-out" aria-hidden="true" />

          <GalleryParticles
            active={inView}
            isMobile={isMobile}
            progressRef={progressRef}
            canvasApiRef={nkCanvasRef}
            trailTargetsRef={trailTargetsRef}
          />

          <div className="fa-float-layer" aria-label="Featured fest memories">
            {cinematicCast.map((photo, i) => (
              <FloatingPhoto
                key={photo.id}
                ref={el => { photoRefs.current[i] = el; }}
                photo={photo}
                onSelect={openPhoto}
              />
            ))}
          </div>

          <div ref={titleRef} className="fa-title-block fa-overlay-title">
            <p className="fa-kicker">SUIIT, Sambalpur University</p>
            <h2>The Frozen Archives</h2>
            <p className="fa-subtitle">Memories of INNOVOVATE × AAVAHAN</p>
            <span className="fa-scroll-cue">
              <span>Scroll to awaken the archives</span>
              <i aria-hidden="true" />
            </span>
          </div>

          <div ref={realmsRef} className="fa-realms-overlay" aria-hidden="true">
            <div className="fa-realm-head is-inno">
              <img src={GALLERY_LOGOS.INNOVOVATE} alt="" />
              <span>Technical Realm</span>
            </div>
            <div className="fa-realm-divider">
              <span />
              <img src={GALLERY_LOGOS.cross} alt="" />
              <span />
            </div>
            <div className="fa-realm-head is-aavahan">
              <img src={GALLERY_LOGOS.AAVAHAN} alt="" />
              <span>Cultural Realm</span>
            </div>
          </div>

          <div ref={revealRef} className="fa-reveal-head">
            <h3>The Legacy Continues</h3>
            <p>INNOVOVATE × AAVAHAN 2027</p>
            <Link className="btn fa-view-all" href="/gallery">View all photos</Link>
          </div>
        </div>
      </div>

      <GalleryLightbox
        photos={allPhotos}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onNavigate={setLightboxIdx}
      />
    </section>
  );
}
