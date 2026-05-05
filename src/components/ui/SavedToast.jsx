import { AnimatePresence, motion } from 'framer-motion';

export default function SavedToast({ visible }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          style={{
            position: 'fixed', bottom: 80, left: 20, zIndex: 9000,
            background: 'var(--color-surface-2)',
            border: '1px solid var(--color-border)',
            borderRadius: 8, padding: '6px 14px',
            fontFamily: 'var(--font-ui)', fontSize: 12,
            color: 'var(--color-text-muted)',
            display: 'flex', alignItems: 'center', gap: 6
          }}
        >
          <span style={{ color: 'var(--color-accent)', fontSize: 10 }}>●</span>
          Sauvegardé
        </motion.div>
      )}
    </AnimatePresence>
  );
}
