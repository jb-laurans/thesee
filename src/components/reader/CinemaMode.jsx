import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Flatten all paragraphs that have cinemaSlide into slides
function buildSlides(chapter) {
  return chapter.paragraphs
    .filter(p => p.cinemaSlide)
    .map(p => ({
      ...p.cinemaSlide,
      paragraphId: p.id,
      text: p.text,
      annotations: p.annotations || [],
      triggerObject: p.triggerObject || null
    }));
}

export default function CinemaMode({ chapter, onNextChapter, hasNext, onObjectUnlock, unlockedObjects }) {
  const slides = buildSlides(chapter);
  const [current, setCurrent] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showAnnotation, setShowAnnotation] = useState(false);
  const [progress, setProgress] = useState(0);
  const timerRef = useRef(null);
  const progressRef = useRef(null);
  const progressStart = useRef(null);
  const touchStart = useRef(null);

  const slide = slides[current] || null;
  const duration = slide?.duration || 5000;

  useEffect(() => {
  setCurrent(0);
  setIsPlaying(true);
  setImageLoaded(false);
  setProgress(0);
}, [chapter.id]);

  const AUTHOR_STYLES = {
  jen: {
    label: 'Jen',
    color: 'var(--color-jen)',
    bg: 'var(--color-jen-bg)'
  },
  eric: {
    label: 'Eric',
    color: 'var(--color-eric)',
    bg: 'var(--color-eric-bg)'
  },
  fxc: {
    label: 'Fxc',
    color: '#eae4e4',
    bg: 'rgba(255,255,255,0.05)'
  }
};

  const goTo = useCallback((index) => {
    if (index < 0 || index >= slides.length) return;
    setCurrent(index);
    setImageLoaded(false);
    setShowAnnotation(false);
    setProgress(0);
    progressStart.current = null;
  }, [slides.length]);

  const goNext = useCallback(() => {
    if (current < slides.length - 1) goTo(current + 1);
    else if (hasNext) onNextChapter();
  }, [current, slides.length, hasNext, onNextChapter, goTo]);

  const goPrev = useCallback(() => goTo(current - 1), [current, goTo]);

  // Auto progress
  useEffect(() => {
    if (!isPlaying || !imageLoaded) return;
    setProgress(0);
    progressStart.current = Date.now();
    const tick = () => {
      const elapsed = Date.now() - progressStart.current;
      const pct = Math.min(elapsed / duration, 1);
      setProgress(pct);
      if (pct < 1) {
        progressRef.current = requestAnimationFrame(tick);
      } else {
        goNext();
      }
    };
    progressRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(progressRef.current);
  }, [isPlaying, imageLoaded, current, duration, goNext]);

  // Object unlock
  useEffect(() => {
    if (!slide?.triggerObject) return;
    if (!unlockedObjects.includes(slide.triggerObject)) {
      onObjectUnlock(slide.triggerObject);
    }
  }, [current, slide, unlockedObjects, onObjectUnlock]);

  // Keyboard
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'ArrowRight') goNext();
      if (e.key === 'ArrowLeft') goPrev();
      if (e.key === ' ') { e.preventDefault(); setIsPlaying(p => !p); }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [goNext, goPrev]);

  // Touch
  const handleTouchStart = (e) => { touchStart.current = e.touches[0].clientX; };
  const handleTouchEnd = (e) => {
    if (!touchStart.current) return;
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) { diff > 0 ? goNext() : goPrev(); }
    touchStart.current = null;
  };

  if (!slide) return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: 'var(--color-text-muted)', fontFamily: 'var(--font-display)', fontSize: 18, fontStyle: 'italic' }}>
      Aucune slide disponible pour ce chapitre
    </div>
  );

  return (
    <div
      style={{ position: 'relative', width: '100%', height: '100%', overflow: 'hidden', background: '#000', userSelect: 'none' }}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Progress bar */}
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, zIndex: 10, background: 'rgba(255,255,255,0.1)' }}>
        <motion.div
          key={current}
          style={{ height: '100%', background: 'var(--color-accent)', transformOrigin: 'left' }}
          animate={{ width: `${progress * 100}%` }}
          transition={{ duration: 0 }}
        />
      </div>

      {/* Background image with Ken Burns */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`img-${current}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6 }}
          style={{ position: 'absolute', inset: 0 }}
        >
          <img
            src={slide.imageUrl}
            alt=""
            onLoad={() => setImageLoaded(true)}
            style={{
              width: '100%', height: '100%', objectFit: 'cover',
              animation: imageLoaded ? 'kenburns 15s ease-out forwards' : 'none',
              filter: 'brightness(0.65) saturate(0.8)'
            }}
          />
        </motion.div>
      </AnimatePresence>

      {/* Bottom gradient */}
      <div style={{
        position: 'absolute', bottom: 0, left: 0, right: 0, height: '55%',
        background: 'linear-gradient(to top, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.4) 60%, transparent 100%)',
        pointerEvents: 'none'
      }} />

      {/* Slide label */}
      <div style={{
        position: 'absolute', top: 24, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 10
      }}>
        <div style={{
          fontFamily: 'var(--font-ui)', fontSize: 10, color: 'rgba(255,255,255,0.5)',
          letterSpacing: '0.2em', textTransform: 'uppercase',
          background: 'rgba(0,0,0,0.3)', backdropFilter: 'blur(4px)',
          padding: '4px 12px', borderRadius: 20
        }}>
          {slide.label}
        </div>
      </div>

      {/* Counter */}
      <div style={{
        position: 'absolute', bottom: 24, right: 24, zIndex: 10,
        fontFamily: 'var(--font-ui)', fontSize: 12, color: 'rgba(255,255,255,0.4)'
      }}>
        {current + 1} / {slides.length}
      </div>

      {/* Text */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`text-${current}`}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.4, delay: 0.2 }}
          style={{
            position: 'absolute', bottom: 80, left: 0, right: 0, zIndex: 10,
            padding: '0 clamp(24px, 8vw, 120px)', textAlign: 'center'
          }}
        >
          <p style={{
            fontFamily: 'var(--font-body)', fontSize: 'clamp(15px, 2.5vw, 20px)',
            lineHeight: 1.75, color: 'rgba(255,255,255,0.92)',
            textShadow: '0 2px 12px rgba(0,0,0,0.8)', margin: 0,
            maxWidth: 700, marginInline: 'auto'
          }}>
            {slide.text}
          </p>
          {slide.annotations.length > 0 && (
            <button
              onClick={() => setShowAnnotation(true)}
              style={{
                marginTop: 16, background: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(255,255,255,0.15)', borderRadius: 20,
                color: 'rgba(255,255,255,0.6)', fontFamily: 'var(--font-ui)',
                fontSize: 11, padding: '4px 14px', cursor: 'pointer',
                letterSpacing: '0.08em'
              }}
            >
              Annotations ({slide.annotations.length})
            </button>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Nav arrows */}
      <button
        onClick={goPrev}
        disabled={current === 0}
        style={{
          position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)',
          zIndex: 10, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '50%', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: current === 0 ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.8)',
          fontSize: 18, cursor: current === 0 ? 'default' : 'pointer'
        }}
      >←</button>
      <button
        onClick={goNext}
        style={{
          position: 'absolute', right: 16, top: '50%', transform: 'translateY(-50%)',
          zIndex: 10, background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(255,255,255,0.15)',
          borderRadius: '50%', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(255,255,255,0.8)', fontSize: 18, cursor: 'pointer'
        }}
      >→</button>

      {/* Play/Pause */}
      <button
        onClick={() => setIsPlaying(p => !p)}
        style={{
          position: 'absolute', bottom: 24, left: '50%', transform: 'translateX(-50%)',
          zIndex: 10, background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.2)',
          borderRadius: '50%', width: 44, height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: 'rgba(255,255,255,0.8)', fontSize: 16, cursor: 'pointer'
        }}
      >
        {isPlaying ? '⏸' : '▶'}
      </button>

      {/* Annotation panel */}
      <AnimatePresence>
        {showAnnotation && (
          <>
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 20 }}
              onClick={() => setShowAnnotation(false)}
            />
            <motion.div
              initial={{ y: '100%' }} animate={{ y: 0 }} exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              style={{
                position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 21,
                background: 'var(--color-surface)', borderRadius: '20px 20px 0 0',
                padding: '24px 20px 40px'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                <span style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--color-text-primary)' }}>Annotations</span>
                <button onClick={() => setShowAnnotation(false)} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: 20, cursor: 'pointer' }}>✕</button>
              </div>
              {slide.annotations.map(a => {
                // const isJen = a.author === 'jen';
                // const color = isJen ? 'var(--color-jen)' : 'var(--color-eric)';
                // const bg = isJen ? 'var(--color-jen-bg)' : 'var(--color-eric-bg)';


                const style = AUTHOR_STYLES[a.author] || AUTHOR_STYLES.eric;
                const color = a.inkColor === 'black' ? '#eae4e4' : style.color;
                const bg = style.bg;
                return (
                  <div key={a.id} style={{ borderLeft: `3px solid ${color}`, background: bg, borderRadius: '0 8px 8px 0', padding: '12px 16px', marginBottom: 10 }}>
                    <div style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color, marginBottom: 6 }}>
                      {style.label}
                    </div>
                    <p style={{ fontFamily: 'var(--font-body)', fontSize: 15, lineHeight: 1.7, color: 'var(--color-text-secondary)', fontStyle: 'italic', margin: 0 }}>
                      {a.text}
                    </p>
                  </div>
                );
              })}
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
