import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const INK_LABELS = {
  pencil: 'Crayon',
  blue: 'Encre bleue',
  black: 'Encre noire',
  red: 'Encre rouge'
};

function AnnotationBox({ annotation }) {
  const isJen = annotation.author === 'jen';
  const color = isJen ? 'var(--color-jen)' : 'var(--color-eric)';
  const bg = isJen ? 'var(--color-jen-bg)' : 'var(--color-eric-bg)';

  return (
    <div style={{
      borderLeft: `3px solid ${color}`, background: bg,
      borderRadius: '0 8px 8px 0', padding: '12px 16px', marginBottom: 8
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{
          width: 6, height: 6, borderRadius: '50%', background: color
        }} />
        <span style={{ fontFamily: 'var(--font-ui)', fontSize: 11, color, letterSpacing: '0.08em' }}>
          {isJen ? 'Jen' : 'Eric'} · {INK_LABELS[annotation.inkColor]}
        </span>
      </div>
      <p style={{
        fontFamily: 'var(--font-body)', fontSize: 15, lineHeight: 1.7,
        color: 'var(--color-text-secondary)', fontStyle: 'italic', margin: 0
      }}>
        {annotation.text}
      </p>
    </div>
  );
}

export default function AnnotationBubble({ annotations }) {
  const [openAuthors, setOpenAuthors] = useState(new Set());

  const jenAnnotations = annotations.filter(a => a.author === 'jen');
  const ericAnnotations = annotations.filter(a => a.author === 'eric');

  const toggle = (author) => {
    setOpenAuthors(prev => {
      const next = new Set(prev);
      if (next.has(author)) next.delete(author);
      else next.add(author);
      return next;
    });
  };

  return (
    <span style={{ display: 'inline-flex', gap: 4, marginLeft: 6, verticalAlign: 'middle' }}>
      {jenAnnotations.length > 0 && (
        <button
          onClick={() => toggle('jen')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            padding: '2px 8px', borderRadius: 20,
            background: openAuthors.has('jen') ? 'var(--color-jen-bg)' : 'transparent',
            border: `1px solid ${openAuthors.has('jen') ? 'var(--color-jen)' : 'rgba(133,183,235,0.3)'}`,
            color: 'var(--color-jen)', fontFamily: 'var(--font-ui)', fontSize: 10,
            cursor: 'pointer', transition: 'all 0.15s', letterSpacing: '0.05em'
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--color-jen)' }} />
          J
        </button>
      )}
      {ericAnnotations.length > 0 && (
        <button
          onClick={() => toggle('eric')}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 3,
            padding: '2px 8px', borderRadius: 20,
            background: openAuthors.has('eric') ? 'var(--color-eric-bg)' : 'transparent',
            border: `1px solid ${openAuthors.has('eric') ? 'var(--color-eric)' : 'rgba(240,153,123,0.3)'}`,
            color: 'var(--color-eric)', fontFamily: 'var(--font-ui)', fontSize: 10,
            cursor: 'pointer', transition: 'all 0.15s', letterSpacing: '0.05em'
          }}
        >
          <span style={{ width: 5, height: 5, borderRadius: '50%', background: 'var(--color-eric)' }} />
          E
        </button>
      )}

      {/* Render annotations below — done in ParagraphBlock */}
      <AnnotationExpander openAuthors={openAuthors} jenAnnotations={jenAnnotations} ericAnnotations={ericAnnotations} />
    </span>
  );
}

// Separate component to render expanded annotations outside inline span
export function AnnotationExpander({ openAuthors, jenAnnotations, ericAnnotations }) {
  return null; // Handled by ParagraphBlock
}

export { AnnotationBox };
