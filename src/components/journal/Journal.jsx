import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OBJECTS } from '../../data/objects.js';

function ObjectDetail({ obj, onClose }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.75)', display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: 20
      }}
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.92, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.92, y: 20 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: 'var(--color-surface)', border: '1px solid var(--color-border)',
          borderRadius: 16, padding: '32px', maxWidth: 480, width: '100%',
          maxHeight: '80vh', overflowY: 'auto'
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <span style={{ fontSize: 36 }}>{obj.emoji}</span>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--color-text-primary)' }}>{obj.name}</div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                Chapitre {obj.chapter} · {obj.type}
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: 20, cursor: 'pointer', padding: 4 }}>✕</button>
        </div>

        {obj.imageUrl && (
          <div style={{ borderRadius: 10, overflow: 'hidden', marginBottom: 20, aspectRatio: '16/9' }}>
            <img src={obj.imageUrl} alt={obj.name} style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'sepia(0.3) brightness(0.8)' }} />
          </div>
        )}

        <p style={{ fontFamily: 'var(--font-body)', fontSize: 16, lineHeight: 1.75, color: 'var(--color-text-secondary)', marginBottom: 20 }}>
          {obj.description}
        </p>

        {obj.metadata && (
          <div style={{ borderTop: '1px solid var(--color-border)', paddingTop: 16 }}>
            <div style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 10 }}>Métadonnées</div>
            {Object.entries(obj.metadata).map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--color-border)', gap: 12 }}>
                <span style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--color-text-muted)', textTransform: 'capitalize' }}>{k}</span>
                <span style={{ fontFamily: 'var(--font-body)', fontSize: 13, color: 'var(--color-text-secondary)', fontStyle: 'italic', textAlign: 'right' }}>{v}</span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}

export default function Journal({ isOpen, onClose, unlockedObjects }) {
  const [selectedObj, setSelectedObj] = useState(null);

  const isMobile = window.innerWidth < 768;

  const panelStyle = isMobile ? {
    position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 500,
    background: 'var(--color-surface)', borderTop: '1px solid var(--color-border)',
    borderRadius: '20px 20px 0 0', padding: '24px 20px 40px',
    maxHeight: '80vh', overflowY: 'auto'
  } : {
    position: 'fixed', top: 0, right: 0, bottom: 0, width: 340, zIndex: 500,
    background: 'var(--color-surface)', borderLeft: '1px solid var(--color-border)',
    padding: '24px 20px', overflowY: 'auto'
  };

  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ position: 'fixed', inset: 0, zIndex: 499, background: 'rgba(0,0,0,0.4)' }}
              onClick={onClose}
            />
            <motion.div
              initial={isMobile ? { y: '100%' } : { x: '100%' }}
              animate={isMobile ? { y: 0 } : { x: 0 }}
              exit={isMobile ? { y: '100%' } : { x: '100%' }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              style={panelStyle}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontSize: 22, color: 'var(--color-text-primary)' }}>Journal de Bord</div>
                  <div style={{ fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--color-text-muted)', marginTop: 2 }}>
                    {unlockedObjects.length} / {OBJECTS.length} objets
                  </div>
                </div>
                <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', fontSize: 20, cursor: 'pointer' }}>✕</button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {OBJECTS.map(obj => {
                  const isUnlocked = unlockedObjects.includes(obj.id);
                  return (
                    <motion.div
                      key={obj.id}
                      whileHover={isUnlocked ? { x: 2 } : {}}
                      onClick={() => isUnlocked && setSelectedObj(obj)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 14,
                        padding: '14px 16px', borderRadius: 10,
                        background: 'var(--color-surface-2)',
                        border: `1px solid ${isUnlocked ? 'var(--color-border-hover)' : 'var(--color-border)'}`,
                        cursor: isUnlocked ? 'pointer' : 'default',
                        opacity: isUnlocked ? 1 : 0.4, transition: 'opacity 0.2s'
                      }}
                    >
                      <span style={{ fontSize: 22, filter: isUnlocked ? 'none' : 'grayscale(1)' }}>
                        {isUnlocked ? obj.emoji : '?'}
                      </span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, color: isUnlocked ? 'var(--color-text-primary)' : 'var(--color-text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                          {isUnlocked ? obj.name : '???'}
                        </div>
                        <div style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-muted)', marginTop: 2 }}>
                          Ch. {obj.chapter} · {isUnlocked ? obj.type : '—'}
                        </div>
                      </div>
                      {isUnlocked && (
                        <span style={{ color: 'var(--color-text-muted)', fontSize: 12 }}>›</span>
                      )}
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedObj && <ObjectDetail obj={selectedObj} onClose={() => setSelectedObj(null)} />}
      </AnimatePresence>
    </>
  );
}
