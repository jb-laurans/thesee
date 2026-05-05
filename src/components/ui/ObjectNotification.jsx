import { AnimatePresence, motion } from 'framer-motion';

export default function ObjectNotification({ object, onClose }) {
  return (
    <AnimatePresence>
      {object && (
        <motion.div
          key={object.id}
          initial={{ opacity: 0, x: 80, y: 20 }}
          animate={{ opacity: 1, x: 0, y: 0 }}
          exit={{ opacity: 0, x: 80 }}
          transition={{ type: 'spring', stiffness: 300, damping: 24 }}
          style={{
            position: 'fixed', bottom: 90, right: 20, zIndex: 8000,
            background: 'var(--color-surface-2)',
            border: '1px solid var(--color-accent)',
            borderRadius: 12, padding: '14px 18px',
            maxWidth: 240, boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
          }}
        >
          <div style={{ fontFamily: 'var(--font-ui)', fontSize: 10, color: 'var(--color-accent)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: 6 }}>
            Objet découvert
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span style={{ fontSize: 22 }}>{object.emoji}</span>
            <div>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 15, color: 'var(--color-text-primary)' }}>
                {object.name}
              </div>
              <div style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color: 'var(--color-text-secondary)', marginTop: 2 }}>
                Ch. {object.chapter} · {object.type}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
