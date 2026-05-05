# S. — Le Bateau de Thésée
### Expérience de lecture interactive

Adaptation interactive du roman *S.* (Le Bateau de Thésée) de J.J. Abrams & Doug Dorst.

---

## Installation

```bash
npm install
npm run dev
```

## Build production

```bash
npm run build
npm run preview
```

Déployable sur Vercel ou Netlify avec un simple push.

---

## Fonctionnalités

- **3 slots de sauvegarde** avec persistence localStorage
- **Mode Palimpseste** — texte intégral avec annotations Jen/Eric révélables au clic
- **Mode Cinéma** — slides plein écran avec effet Ken Burns, navigation clavier/swipe
- **Journal de Bord** — objets collectibles débloqués au fil de la lecture
- **Carte du Monde** — Leaflet.js avec marqueurs thématiques et ajout de points personnalisés
- **Responsive complet** — mobile iOS/Android optimisé
- **Autosave** toutes les 15 secondes

---

## Stack

- React 18 + React Router v6
- Framer Motion
- Leaflet.js + react-leaflet
- Vite
- localStorage (no backend)

---

*Adaptation interactive — contenu original de J.J. Abrams & Doug Dorst*
