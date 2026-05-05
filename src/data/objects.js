export const OBJECTS = [
  {
    id: "obj1",
    name: "Le Manifeste du Sibilance",
    emoji: "📜",
    chapter: 1,
    type: "note",
    description: "Un document officiel du navire, partiellement brûlé. La liste de l'équipage a été effacée à l'encre noire. Seul subsiste le nom du navire — Sibilance — et une date illisible. Au bas de la page, une note manuscrite en petites lettres : 'Les noms n'ont aucune importance. Le voyage, tout.'",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    unlockedAt: "p1-3",
    metadata: {
      found: "Pont principal, chapitre 1",
      état: "Partiellement brûlé",
      langue: "Inconnu"
    }
  },
  {
    id: "obj2",
    name: "Livre Sans Titre (Vol. I)",
    emoji: "📕",
    chapter: 1,
    type: "other",
    description: "L'un des nombreux livres sans titre de la bibliothèque de la cale. Pages couvertes d'une écriture brun-rouge serrée, dans une langue qui ressemble au finnois mais ne l'est pas. Certains passages semblent être des instructions. D'autres, des aveux.",
    imageUrl: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=800&q=80",
    unlockedAt: "p1-7",
    metadata: {
      found: "Cale du Sibilance, chapitre 1",
      pages: "312 (estimées)",
      encre: "Sépia, brun-rouge"
    }
  },
  {
    id: "obj3",
    name: "Message des Coordonnées",
    emoji: "🗺️",
    chapter: 2,
    type: "note",
    description: "Un petit carré de papier glissé sous la porte de la cabine. L'encre a bavé — humidité ou larmes, difficile à dire. Les trois chiffres et la lettre semblent pointer vers un endroit précis de l'Atlantique Nord. Aucune signature.",
    imageUrl: "https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&q=80",
    unlockedAt: "p2-1",
    metadata: {
      contenu: "47° N",
      trouvé: "Sous la porte, aube du 3e jour",
      auteur: "Inconnu"
    }
  },
  {
    id: "obj4",
    name: "Carnet de Sola",
    emoji: "📓",
    chapter: 2,
    type: "map",
    description: "Un carnet à couverture noire que Sola laisse entrevoir brièvement. Rempli de cartes dessinées à la main avec une précision obsessionnelle. Les îles qu'il contient ne correspondent à aucune carte officielle. Au centre : un cercle rouge entourant un point en plein océan, annoté d'un seul mot : 'Envers'.",
    imageUrl: "https://images.unsplash.com/photo-1524661135-423995f22d0b?w=800&q=80",
    unlockedAt: "p2-5",
    metadata: {
      propriétaire: "Sola",
      contenu: "Cartes et coordonnées",
      particularité: "Îles inexistantes"
    }
  },
  {
    id: "obj5",
    name: "Carte Postale de São Paulo do Loanda",
    emoji: "📮",
    chapter: 2,
    type: "postcard",
    description: "Une carte postale sépia représentant le port colonial de São Paulo do Loanda (aujourd'hui Luanda). Au dos, une adresse griffonnée et illisible, et le message énigmatique : 'Chapitre IX. Tu y es presque.' Le timbre est d'un pays qui n'existe plus.",
    imageUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80",
    unlockedAt: "p2-7",
    metadata: {
      from: "Inconnu",
      date: "Années 1940 (estimé)",
      timbre: "Pays disparu",
      message: "Chapitre IX. Tu y es presque."
    }
  },
  {
    id: "obj6",
    name: "Serviette du Café Équinoxe",
    emoji: "☕",
    chapter: 1,
    type: "note",
    description: "Une serviette en papier froissée trouvée dans la poche intérieure du veston. On y lit des coordonnées notées au stylo bleu : 41.8919° N, 12.5113° E — soit Rome, au cœur du quartier Trastevere. En-dessous : un numéro de chambre et l'heure 23h15.",
    imageUrl: null,
    unlockedAt: null,
    metadata: {
      coordonnées: "41.8919° N, 12.5113° E",
      lieu: "Café Équinoxe, Roma",
      heure: "23h15"
    }
  },
  {
    id: "obj7",
    name: "Lettre de Filomela",
    emoji: "✉️",
    chapter: 2,
    type: "letter",
    description: "Une lettre en deux parties, l'une en tchèque, l'autre en espagnol. La partie tchèque parle de quelqu'un qui 'doit disparaître avant que l'organisation ne le trouve'. La partie espagnole répond à la première — mais elles semblent avoir été écrites par la même personne.",
    imageUrl: null,
    unlockedAt: null,
    metadata: {
      from: "Filomela Cruz",
      to: "V.M. Straka (?)",
      date: "1946",
      langues: "Tchèque / Espagnol"
    }
  }
];
