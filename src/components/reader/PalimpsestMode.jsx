import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { OBJECTS } from '../../data/objects.js';

const INK_LABELS = {
  pencil: 'Crayon',
  blue: 'Encre bleue',
  black: 'Encre blanche',
  red: 'Encre rouge'
};



function AnnotationBox({ annotation }) {
  let color = 'var(--color-eric)';
  let bg = 'var(--color-eric-bg)';

  if (annotation.author === 'jen') {
    color = 'var(--color-jen)';
    bg = 'var(--color-jen-bg)';
  }

  // ✅ override noir
  if (annotation.inkColor === 'white') {
    color = '#eae4e4';
    bg = 'rgba(0,0,0,0.05)';
  }


   if (annotation.inkColor === 'green') {
    color = '#13c313';
    bg = 'rgba(0,0,0,0.05)';
  }

  return (
    <div style={{
      borderLeft: `3px solid ${color}`,
      background: bg,
      borderRadius: '0 8px 8px 0',
      padding: '12px 16px',
      marginBottom: 8
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          background: color
        }} />
        <span style={{
          fontFamily: 'var(--font-ui)',
          fontSize: 11,
          color,
          letterSpacing: '0.08em'
        }}>
          {annotation.author} · {INK_LABELS[annotation.inkColor] || annotation.inkColor}
        </span>
      </div>

      <p style={{
        fontFamily: 'var(--font-body)',
        fontSize: 15,
        lineHeight: 1.75,
        color: 'var(--color-text-secondary)',
        fontStyle: 'italic',
        margin: 0
      }}>
        {annotation.text}
      </p>
    </div>
  );
}

function ParagraphBlock({ para, onObjectUnlock, unlockedObjects }) {
  const [openAuthors, setOpenAuthors] = useState(new Set());
  const [objectUnlocked, setObjectUnlocked] = useState(false);
  const blockRef = useRef(null);

  // ✅ dynamique : groupe par auteur
  const annotationsByAuthor = (para.annotations || []).reduce((acc, a) => {
    if (!acc[a.author]) acc[a.author] = [];
    acc[a.author].push(a);
    return acc;
  }, {});

  const toggle = (author) => {
    setOpenAuthors(prev => {
      const next = new Set(prev);
      next.has(author) ? next.delete(author) : next.add(author);
      return next;
    });
  };

  useEffect(() => {
    if (!para.triggerObject || objectUnlocked || unlockedObjects.includes(para.triggerObject)) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setObjectUnlocked(true);
        onObjectUnlock(para.triggerObject);
        observer.disconnect();
      }
    }, { threshold: 0.5 });

    if (blockRef.current) observer.observe(blockRef.current);
    return () => observer.disconnect();
  }, [para.triggerObject, objectUnlocked, unlockedObjects, onObjectUnlock]);

  return (
    <div ref={blockRef} style={{ marginBottom: 32 }}>
      <p style={{
        fontFamily: 'var(--font-body)',
        fontSize: 17,
        lineHeight: 1.85,
        color: 'var(--color-text-primary)',
        margin: 0,
        textAlign: 'justify'
      }}>
        <span dangerouslySetInnerHTML={{ __html: para.text }} />

        {Object.keys(annotationsByAuthor).length > 0 && (
          <span style={{
            display: 'inline-flex',
            gap: 4,
            marginLeft: 8,
            verticalAlign: 'middle'
          }}>
            {Object.keys(annotationsByAuthor).map(author => (
              <button
                key={author}
                onClick={() => toggle(author)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 3,
                  padding: '2px 8px',
                  borderRadius: 20,
                  background: openAuthors.has(author) ? 'rgba(255,255,255,0.08)' : 'transparent',
                  border: '1px solid rgba(255,255,255,0.2)',
                  color: 'var(--color-text-secondary)',
                  fontFamily: 'var(--font-ui)',
                  fontSize: 10,
                  cursor: 'pointer',
                  transition: 'all 0.15s'
                }}
              >
                {author}
              </button>
            ))}
          </span>
        )}
      </p>

      {/* ✅ affichage dynamique */}
      <AnimatePresence>
        {Object.entries(annotationsByAuthor).map(([author, list]) =>
          openAuthors.has(author) &&
          list.map(a => (
            <motion.div
              key={a.id}
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.25 }}
              style={{ overflow: 'hidden', marginTop: 12 }}
            >
              <AnnotationBox annotation={a} />
            </motion.div>
          ))
        )}
      </AnimatePresence>
    </div>
  );
}

export default function PalimpsestMode({ chapter, onNextChapter, hasNext, onObjectUnlock, unlockedObjects }) {

 


  return (
    <div style={{ minHeight: '100%', padding: '40px 20px 100px' }}>
      <div style={{ maxWidth: 680, margin: '0 auto' }}>
        
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <div style={{
            fontFamily: 'var(--font-ui)',
            fontSize: 11,
            color: 'var(--color-text-muted)',
            letterSpacing: '0.2em',
            textTransform: 'uppercase',
            marginBottom: 12
          }}>
            Chapitre {chapter.number}
          </div>

          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(28px, 5vw, 42px)',
            fontWeight: 300,
            color: 'var(--color-text-primary)',
            marginBottom: 24
          }}>
            {chapter.title}
          </h1>

          <div style={{
            width: 60,
            height: 1,
            background: 'var(--color-accent)',
            margin: '0 auto',
            opacity: 0.5
          }} />
        </div>

        {chapter.paragraphs.map((para, i) => (
          <motion.div
            key={para.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
          >
            <ParagraphBlock
              para={para}
              onObjectUnlock={onObjectUnlock}
              unlockedObjects={unlockedObjects}
            />
          </motion.div>
        ))}

        <div style={{
          textAlign: 'center',
          marginTop: 60,
          paddingTop: 40,
          borderTop: '1px solid var(--color-border)'
        }}>
          {hasNext ? (
            <button
              onClick={onNextChapter}
              style={{
                padding: '14px 40px',
                borderRadius: 8,
                background: 'var(--color-accent-dim)',
                border: '1px solid var(--color-accent)',
                color: 'var(--color-accent)',
                fontFamily: 'var(--font-display)',
                fontSize: 18,
                cursor: 'pointer',
                letterSpacing: '0.04em',
                fontStyle: 'italic'
              }}
            >
              Chapitre suivant →
            </button>
          ) : (
            <div style={{
              fontFamily: 'var(--font-display)',
              fontSize: 18,
              color: 'var(--color-text-muted)',
              fontStyle: 'italic'
            }}>
              Fin du chapitre disponible
            </div>
          )}
        </div>
      </div>
    </div>
  );
}