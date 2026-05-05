import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { CHAPTERS, TOTAL_PARAGRAPHS } from '../data/chapters.js';
import { OBJECTS } from '../data/objects.js';
import { useSave } from '../hooks/useSave.js';
import PalimpsestMode from '../components/reader/PalimpsestMode.jsx';
import CinemaMode from '../components/reader/CinemaMode.jsx';
import Journal from '../components/journal/Journal.jsx';
import SavedToast from '../components/ui/SavedToast.jsx';
import ObjectNotification from '../components/ui/ObjectNotification.jsx';

export default function Reader() {
  const { slotId } = useParams();
  const navigate = useNavigate();
  const { saveData, save, unlockObject, showSavedToast } = useSave(slotId);

  const [chapterIndex, setChapterIndex] = useState(0);
  const [mode, setMode] = useState('palimpsest');
  const [journalOpen, setJournalOpen] = useState(false);
  const [unlockedObjects, setUnlockedObjects] = useState([]);
  const [newObject, setNewObject] = useState(null);
  const notifTimer = useRef(null);
  const scrollRef = useRef(null);

  const queueRef = useRef([]);
const timerRef = useRef(null);

  // Load from save
  useEffect(() => {
    if (!saveData) return;
    const savedChapter = saveData.lastChapter || 1;
    const idx = CHAPTERS.findIndex(c => c.number === savedChapter);
    setChapterIndex(idx >= 0 ? idx : 0);
    setMode(saveData.preferredMode || 'palimpsest');
    setUnlockedObjects(saveData.unlockedObjects || []);
  }, [saveData]);

  const chapter = CHAPTERS[chapterIndex];
  const hasNext = chapterIndex < CHAPTERS.length - 1;

  // Progress
  const progressPercent = Math.round(((chapterIndex + 1) / CHAPTERS.length) * 100);

  const processQueue = () => {
  if (timerRef.current) return;
  if (queueRef.current.length === 0) return;

  const next = queueRef.current.shift();
  setNewObject(next);

  timerRef.current = setTimeout(() => {
    setNewObject(null);
    timerRef.current = null;
    processQueue();
  }, 4000);
};
  

  // const handleObjectUnlock = useCallback((objId) => {
  //   const isNew = unlockObject(objId);
  //   if (isNew === false) return; // already unlocked
  //   setUnlockedObjects(prev => [...prev, objId]);
  //   const obj = OBJECTS.find(o => o.id === objId);
  //   if (obj) {
  //     clearTimeout(notifTimer.current);
  //     setNewObject(obj);
  //     notifTimer.current = setTimeout(() => setNewObject(null), 4000);
  //   }
  // }, [unlockObject]);


  const handleObjectUnlock = useCallback((objId) => {
  const isNew = unlockObject(objId);
  if (isNew === false) return;

  setUnlockedObjects(prev => [...prev, objId]);

  const obj = OBJECTS.find(o => o.id === objId);
  if (!obj) return;

  queueRef.current.push(obj);

  if (!newObject) processQueue();
}, [unlockObject, newObject]);

  const handleNextChapter = useCallback(() => {
    if (!hasNext) return;
    const nextIdx = chapterIndex + 1;
    setChapterIndex(nextIdx);

    requestAnimationFrame(() => {
      const el = scrollRef.current;
      if (el) el.scrollTo({ top: 0, behavior: 'auto' });
    });
    save({ lastChapter: CHAPTERS[nextIdx].number, progressPercent: Math.round(((nextIdx + 1) / CHAPTERS.length) * 100) });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [chapterIndex, hasNext, save]);




  const toggleMode = () => {
    const next = mode === 'palimpsest' ? 'cinema' : 'palimpsest';
    setMode(next);
    save({ preferredMode: next });
  };

  if (!saveData && !chapter) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', background: 'var(--color-bg)' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, color: 'var(--color-text-muted)', fontStyle: 'italic', marginBottom: 20 }}>
            Sauvegarde introuvable
          </div>
          <Link to="/" style={{ color: 'var(--color-accent)', fontFamily: 'var(--font-ui)', fontSize: 14 }}>
            ← Retour à l'accueil
          </Link>
        </div>
      </div>
    );
  }

  if (!chapter) return null;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: 'var(--color-bg)', overflow: 'hidden' }}>
      {/* Top Nav */}
      <div style={{
        flexShrink: 0, height: 56, display: 'flex', alignItems: 'center',
        borderBottom: '1px solid var(--color-border)',
        background: 'rgba(10,10,15,0.9)', backdropFilter: 'blur(8px)',
        padding: '0 16px', position: 'relative', zIndex: 100
      }}>
        {/* Left */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1 }}>
          <Link to="/" style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            width: 32, height: 32, borderRadius: 8,
            background: 'transparent', border: '1px solid var(--color-border)',
            color: 'var(--color-text-secondary)', textDecoration: 'none', fontSize: 14
          }}>←</Link>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: 16, color: 'var(--color-text-primary)', fontStyle: 'italic' }}>
            S.
          </span>
        </div>

        {/* Center */}
        <div style={{ textAlign: 'center', flex: 2 }}>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--color-text-primary)', fontStyle: 'italic' }}>
            {chapter.title}
          </div>
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10, color: 'var(--color-text-muted)', letterSpacing: '0.1em' }}>
            Ch. {chapter.number} · {progressPercent}%
          </div>
        </div>

        {/* Right */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, justifyContent: 'flex-end' }}>
          <button
            onClick={toggleMode}
            style={{
              padding: '5px 10px', borderRadius: 6,
              background: 'transparent', border: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)', fontFamily: 'var(--font-ui)', fontSize: 11,
              cursor: 'pointer', letterSpacing: '0.05em'
            }}
          >
            {mode === 'palimpsest' ? '◈ Cinéma' : '✦ Palimpseste'}
          </button>
          <button
            onClick={() => setJournalOpen(true)}
            style={{
              width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)', cursor: 'pointer', fontSize: 14
            }}
          >📖</button>
          <Link
            to={`/map/${slotId}`}
            style={{
              width: 34, height: 34, borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: 'transparent', border: '1px solid var(--color-border)',
              color: 'var(--color-text-secondary)', textDecoration: 'none', fontSize: 14
            }}
          >🗺</Link>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height: 2, background: 'var(--color-border)', flexShrink: 0 }}>
        <div style={{ height: '100%', width: `${progressPercent}%`, background: 'var(--color-accent)', transition: 'width 0.6s ease' }} />
      </div>

      {/* Content */}
      <div ref={scrollRef} style={{ flex: 1, overflow: mode === 'palimpsest' ? 'auto' : 'hidden', position: 'relative' }}>
        <AnimatePresence mode="wait">
          {mode === 'palimpsest' ? (
            <motion.div key="palimpsest" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ minHeight: '100%' }}>
              <PalimpsestMode
                chapter={chapter}
                onNextChapter={handleNextChapter}
                hasNext={hasNext}
                onObjectUnlock={handleObjectUnlock}
                unlockedObjects={unlockedObjects}
                scrollRef={scrollRef}
              />
            </motion.div>
          ) : (
            <motion.div key="cinema" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} style={{ height: '100%' }}>
              <CinemaMode
                chapter={chapter}
                onNextChapter={handleNextChapter}
                hasNext={hasNext}
                onObjectUnlock={handleObjectUnlock}
                unlockedObjects={unlockedObjects}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Mobile bottom nav */}
      <div className="mobile-only" style={{
        flexShrink: 0, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-around',
        borderTop: '1px solid var(--color-border)', background: 'var(--color-surface)',
        padding: '0 8px'
      }}>
        <Link to="/" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 10, fontFamily: 'var(--font-ui)' }}>
          <span style={{ fontSize: 18 }}>🏠</span>
          Accueil
        </Link>
        <button onClick={() => setJournalOpen(true)} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, color: 'var(--color-text-muted)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, fontFamily: 'var(--font-ui)' }}>
          <span style={{ fontSize: 18 }}>📖</span>
          Journal
        </button>
        <Link to={`/map/${slotId}`} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, color: 'var(--color-text-muted)', textDecoration: 'none', fontSize: 10, fontFamily: 'var(--font-ui)' }}>
          <span style={{ fontSize: 18 }}>🗺</span>
          Carte
        </Link>
        <button onClick={toggleMode} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, color: 'var(--color-accent)', background: 'none', border: 'none', cursor: 'pointer', fontSize: 10, fontFamily: 'var(--font-ui)' }}>
          <span style={{ fontSize: 18 }}>{mode === 'palimpsest' ? '◈' : '✦'}</span>
          {mode === 'palimpsest' ? 'Cinéma' : 'Texte'}
        </button>
      </div>

      {/* Journal panel */}
      <Journal isOpen={journalOpen} onClose={() => setJournalOpen(false)} unlockedObjects={unlockedObjects} />

      {/* Notifications */}
      <SavedToast visible={showSavedToast} />
      <ObjectNotification object={newObject} />
    </div>
  );
}
