import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAllSlots } from '../hooks/useSave.js';

const SLOT_IDS = ['slot-1', 'slot-2', 'slot-3'];

function formatDate(ts) {
  if (!ts) return null;
  return new Intl.DateTimeFormat('fr-FR', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  }).format(new Date(ts));
}

function SaveSlotCard({ slotId, slotNum, data, onStart, onClear }) {
  const [confirmClear, setConfirmClear] = useState(false);
  const isEmpty = !data;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: slotNum * 0.1 }}
      style={{
        background: 'var(--color-surface)',
        border: '1px solid var(--color-border)',
        borderRadius: 12,
        padding: '24px',
        position: 'relative',
        overflow: 'hidden',
        transition: 'border-color 0.2s'
      }}
      whileHover={{ borderColor: 'var(--color-border-hover)' }}
    >
      {/* Accent line */}
      <div style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 2,
        background: isEmpty ? 'var(--color-border)' : 'linear-gradient(90deg, var(--color-accent), transparent)',
      }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-muted)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 4 }}>
            Sauvegarde {slotNum}
          </div>
          {!isEmpty ? (
            <>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 20, color: 'var(--color-text-primary)' }}>
                Chapitre {data.lastChapter}
              </div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: 13, color: 'var(--color-text-secondary)', marginTop: 4 }}>
                {data.progressPercent || 0}% · {data.unlockedObjects?.length || 0} objet{data.unlockedObjects?.length !== 1 ? 's' : ''}
              </div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-muted)', marginTop: 4 }}>
                {formatDate(data.timestamp)}
              </div>
            </>
          ) : (
            <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
              Vide
            </div>
          )}
        </div>

        {!isEmpty && (
          <div>
            {confirmClear ? (
              <div style={{ display: 'flex', gap: 8, flexDirection: 'column', alignItems: 'flex-end' }}>
                <span style={{ fontSize: 11, color: 'var(--color-text-secondary)' }}>Confirmer ?</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button onClick={() => { onClear(slotId); setConfirmClear(false); }} style={dangerBtnStyle}>Oui</button>
                  <button onClick={() => setConfirmClear(false)} style={ghostBtnStyle}>Non</button>
                </div>
              </div>
            ) : (
              <button onClick={() => setConfirmClear(true)} style={ghostBtnStyle}>Effacer</button>
            )}
          </div>
        )}
      </div>

      {/* Progress bar */}
      {!isEmpty && (
        <div style={{ height: 2, background: 'var(--color-border)', borderRadius: 1, marginBottom: 20 }}>
          <div style={{ height: '100%', width: `${data.progressPercent || 0}%`, background: 'var(--color-accent)', borderRadius: 1, transition: 'width 0.6s ease' }} />
        </div>
      )}

      <button
        onClick={() => onStart(slotId, slotNum, isEmpty)}
        style={{
          width: '100%', padding: '12px', borderRadius: 8,
          background: isEmpty ? 'transparent' : 'var(--color-accent-dim)',
          border: `1px solid ${isEmpty ? 'var(--color-border-hover)' : 'var(--color-accent)'}`,
          color: isEmpty ? 'var(--color-text-secondary)' : 'var(--color-accent)',
          fontFamily: 'var(--font-ui)', fontSize: 14, cursor: 'pointer',
          transition: 'all 0.2s', letterSpacing: '0.02em'
        }}
      >
        {isEmpty ? 'Nouvelle partie' : 'Continuer'}
      </button>
    </motion.div>
  );
}

const ghostBtnStyle = {
  padding: '4px 10px', borderRadius: 6, background: 'transparent',
  border: '1px solid var(--color-border)', color: 'var(--color-text-muted)',
  fontFamily: 'var(--font-ui)', fontSize: 12, cursor: 'pointer'
};
const dangerBtnStyle = {
  ...ghostBtnStyle, color: '#f87171', borderColor: 'rgba(248,113,113,0.3)'
};

export default function Home() {
  const navigate = useNavigate();
  const { slots, clearSlot, createSlot } = useAllSlots();

  const handleStart = (slotId, num, isEmpty) => {
    if (isEmpty) {
      createSlot(slotId, num);
    }
    navigate(`/reader/${slotId}`);
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--color-bg)', display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <div style={{
        flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        padding: '60px 24px 40px', textAlign: 'center', position: 'relative'
      }}>
        {/* Decorative circles */}
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: 600, height: 600, borderRadius: '50%',
          border: '1px solid var(--color-border)', opacity: 0.3, pointerEvents: 'none'
        }} />
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          width: 400, height: 400, borderRadius: '50%',
          border: '1px solid var(--color-border)', opacity: 0.2, pointerEvents: 'none'
        }} />

        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1 }}>
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(80px, 15vw, 180px)',
            fontWeight: 300, letterSpacing: '-0.02em', lineHeight: 1,
            color: 'var(--color-text-primary)', marginBottom: 8
          }}>
            S.
          </div>
          <div style={{
            fontFamily: 'var(--font-display)', fontSize: 'clamp(14px, 2.5vw, 18px)',
            color: 'var(--color-text-secondary)', letterSpacing: '0.2em',
            fontStyle: 'italic', marginBottom: 4
          }}>
            Le Bateau de Thésée
          </div>
          <div style={{
            fontFamily: 'var(--font-ui)', fontSize: 12, color: 'var(--color-text-muted)',
            letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 48
          }}>
            V.M. Straka
          </div>
        </motion.div>

        {/* Save Slots */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          style={{ width: '100%', maxWidth: 720 }}
        >
          <div style={{
            fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-muted)',
            letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 20, textAlign: 'left'
          }}>
            Sauvegardes
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
            {SLOT_IDS.map((id, i) => (
              <SaveSlotCard
                key={id}
                slotId={id}
                slotNum={i + 1}
                data={slots[id] || null}
                onStart={handleStart}
                onClear={clearSlot}
              />
            ))}
          </div>
        </motion.div>

        {/* Mode Cards */}
        <motion.div
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          style={{ width: '100%', maxWidth: 720, marginTop: 48 }}
        >
          <div style={{
            fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-muted)',
            letterSpacing: '0.15em', textTransform: 'uppercase', marginBottom: 20, textAlign: 'left'
          }}>
            Modes de lecture
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
            {[
              {
                name: 'Palimpseste',
                icon: '✦',
                desc: 'Texte intégral avec annotations révélables. Lisez les marges de Jen & Eric.'
              },
              {
                name: 'Cinéma',
                icon: '◈',
                desc: 'Expérience immersive avec images plein écran et sous-titres narratifs.'
              }
            ].map((m) => (
              <div key={m.name} style={{
                background: 'var(--color-surface)', border: '1px solid var(--color-border)',
                borderRadius: 12, padding: '20px', textAlign: 'left'
              }}>
                <div style={{ fontSize: 20, marginBottom: 10, color: 'var(--color-accent)' }}>{m.icon}</div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: 18, marginBottom: 8, color: 'var(--color-text-primary)' }}>
                  Mode {m.name}
                </div>
                <div style={{ fontFamily: 'var(--font-ui)', fontSize: 13, color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
                  {m.desc}
                </div>
              </div>
            ))}
          </div>
        </motion.div>
      </div>

      <footer style={{
        textAlign: 'center', padding: '20px', borderTop: '1px solid var(--color-border)',
        fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-muted)',
        letterSpacing: '0.08em'
      }}>
        Adaptation interactive — contenu original de J.J. Abrams &amp; Doug Dorst
      </footer>
    </div>
  );
}
