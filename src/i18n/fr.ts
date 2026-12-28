/**
 * Textes du site en français : la langue de référence.
 * `en.ts` et `hu.ts` suivent exactement la même forme (vérifiée par TypeScript).
 * Les titres sont des triplets [avant, partie en italique, après].
 */
export type Title = [string, string, string];
type Item = { title: string; text: string };

const title = (a: string, em: string, b = ''): Title => [a, em, b];
const items = (...list: Item[]): Item[] => list;

export const fr = {
  locale: 'fr-FR',
  titles: {
    home: 'Kevin SABERT — Portfolio',
    projects: 'Projets — Kevin SABERT',
    ctf: 'Système CTF — Kevin SABERT',
    passion: 'Passion : les échecs — Kevin SABERT',
  },
  nav: {
    home: 'Accueil', projects: 'Projets', ctf: 'CTF', passion: 'Passion',
    main: 'Navigation principale', footer: 'Pied de page', language: 'Langue du site', top: 'Remonter',
  },
  depth: { label: 'Profondeur', aria: 'Profondeur de lecture' },

  home: {
    tag: ['Objet SABERT-01', 'Sécurité offensive · OSINT'],
    role: 'Cybersécurité · Pentester',
    intro: "Étudiant en 1re année d'école d'ingénieur (bac+3) en informatique et réseau, orienté cybersécurité. Passionné par la sécurité offensive et l'OSINT.",
    quick: 'Accès rapides',
    seeProjects: 'Voir mes projets',
    enterCtf: 'Entrer dans la station CTF',
    cv: 'Télécharger mon CV',
    about: {
      eyebrow: 'À propos',
      title: title('Étudiant ingénieur, ', 'passionné de cybersécurité.'),
      lead: "Actuellement en 1re année d'école d'ingénieur (bac+3) en informatique et réseau, je me spécialise dans la cybersécurité. Mon parcours m'a permis de développer des compétences solides en sécurité offensive.",
      paragraphs: [
        "Quand je ne code pas, je perfectionne mes techniques de pentesting sur des plateformes comme Root-Me et TryHackMe, et je travaille sur des outils d'OSINT en Python.",
      ],
      photoAlt: 'Portrait de Kevin Sabert, Budapest en arrière-plan',
      photoRole: 'Étudiant ingénieur',
      facts: [
        { label: 'Spécialité', value: 'Sécurité offensive' },
        { label: 'Formation', value: 'ESAIP Aix-en-Provence' },
        { label: 'Niveau', value: '1re année · bac+3' },
      ],
      focusLabel: 'Axes',
      focus: items(
        { title: 'Cybersécurité', text: "Passionné par la sécurité offensive, l'analyse de vulnérabilités et la protection des systèmes." },
        { title: 'Pentesting', text: "Pratique régulière sur Root-Me et TryHackMe pour affiner mes compétences en tests d'intrusion." },
        { title: 'Développement', text: 'Création de mes propres outils en Python et en C, comme Deducto et mon scanneur de ports.' },
      ),
      pathLabel: 'Parcours',
      path: [
        { when: 'Aujourd’hui', what: "École d'ingénieur en informatique et réseau, 1re année (bac+3), orientée cybersécurité", where: 'ESAIP Aix-en-Provence' },
      ],
    },
    skills: {
      eyebrow: 'Compétences',
      title: title('Chaque savoir-faire ', "vient d'un projet."),
      lead: "Choisissez un projet : les compétences qu'il m'a fait pratiquer s'allument.",
      pickLabel: 'Choisir un projet',
      skillsLabel: 'Compétences pratiquées',
      goalLabel: 'Le but',
      builtLabel: "Ce que j'ai fait",
      learnedLabel: "Ce que j'ai appris",
      toolsTitle: 'Les outils que j\'utilise',
      nodes: {
        osint: 'OSINT', automation: 'Automatisation', dns: 'DNS', coding: 'Programmation', sockets: 'Sockets bas niveau', tcpip: 'TCP/IP',
        virtualization: 'Virtualisation', monitoring: 'Monitoring réseau', forensics: 'Forensic & malware', web: 'Failles web', crypto: 'Cryptanalyse', ad: 'Active Directory',
      },
      // `learned` peut rester vide : la ligne n'est alors pas affichée.
      cases: {
        deducto: { name: 'Deducto', goal: "Créer un scraper qui récupère l'en-tête des profils LinkedIn.", built: "Un outil open source en Python qui collecte et analyse ces informations publiques, avec un module DNS intégré.", learned: "Une information isolée ne prouve rien : c'est en recoupant plusieurs sources, DNS compris, qu'elle devient utile. Et une donnée publique reste personnelle, je me fixe donc des limites.", link: 'Voir le code' },
        scanner: { name: 'Scanneur de ports', goal: "Comprendre à bas niveau ce qui se passe quand on interroge une machine.", built: 'Un scanneur TCP/IP écrit en C, avec des sockets bas niveau, qui identifie les services actifs sur un réseau.', learned: "Un port ouvert, fermé ou filtré ne répond pas de la même façon. Gérer moi-même les connexions et les délais d'attente m'a appris à comprendre un résultat de Nmap, pas seulement à le lire.", link: 'Voir le projet' },
        homelab: { name: 'Homelab', goal: "Avoir mon propre environnement de test, pour essayer, casser et réparer sans risque.", built: "Des machines virtualisées sous ESXi, des environnements de test d'intrusion, du monitoring réseau et un lab isolé pour tester des malwares.", learned: "On défend mieux un réseau qu'on a monté soi-même : je sais ce qui est normal, donc je repère ce qui ne l'est pas. Et l'isolement se prépare avant de lancer un malware, pas après.", link: 'Voir le projet' },
        ctf: { name: 'CTF', goal: "M'entraîner sur de vraies failles, dans un cadre où c'est autorisé.", built: 'Plus de 50 challenges résolus sur Root-Me, TryHackMe, HackTheBox et PicoCTF.', learned: "Un outil ne sert à rien quand on ne sait pas ce qu'on cherche. J'observe, je pose une hypothèse, je la teste, et je recommence quand elle est fausse.", link: 'Entrer dans la station CTF' },
      },
      toolbox: { osint: 'OSINT', network: 'Réseaux', pentest: 'Pentesting', forensic: 'Forensic', systems: 'Systèmes', dev: 'Développement' },
    },
    contact: {
      eyebrow: 'Contact',
      title: title('Un projet en tête ? ', 'Discutons-en.'),
      lead: 'Je suis disponible pour des opportunités de stage ou toute collaboration en cybersécurité.',
      copy: "Copier l'adresse",
      copied: 'Adresse copiée',
    },
  },

  projects: {
    title: title('Objets ', 'observés'),
    subtitle: 'Une sélection de mes réalisations en cybersécurité et développement',
    filterLabel: 'Filtrer par catégorie',
    listLabel: 'Projets',
    all: 'Tous',
    cats: { security: 'Sécurité', network: 'Réseau' },
    description: 'Description',
    stack: 'Stack',
    category: 'Catégorie',
    code: 'Voir le code',
    github: 'Mon profil GitHub',
    networkTag: 'Réseau',
    virtualizationTag: 'Virtualisation',
    items: {
      deducto: { title: 'Deducto', text: "Un outil open source développé en Python pour la collecte et l'analyse d'informations publiques sur LinkedIn. Automatisation de la recherche d'informations, module DNS intégré.", alt: 'Bannière de Deducto : le logo et une silhouette de détective à la loupe sur un nuage de points bleus' },
      scanner: { title: 'Scanneur de ports TCP/IP', text: "Un scanneur de ports réseau performant développé en C, capable d'identifier les services actifs sur un réseau. Implémentation bas niveau avec sockets.", alt: 'Terminal affichant des lignes de texte vert' },
      homelab: { title: 'Homelab', text: "Infrastructure personnelle de cybersécurité avec serveurs virtualisés, environnements de test d'intrusion, monitoring réseau et lab de malware analysis en environnement isolé.", alt: 'Baies de serveurs et câblage réseau' },
    },
  },

  ctf: {
    meta: 'Système · 03 planètes',
    eyebrow: 'Cybersécurité — CTF',
    title: title('Système ', 'CTF'),
    lede: "Mon parcours sur les plateformes de cybersécurité. Chaque planète est une plateforme sur laquelle je m'entraîne : choisissez-en une pour ouvrir sa fiche.",
    loading: 'Calcul des orbites…',
    sceneAria: 'Système planétaire interactif : un trou noir et trois planètes, une par plateforme CTF',
    fallbackAria: 'Système planétaire (version simplifiée)',
    platformsAria: 'Plateformes CTF',
    orbits: 'Orbites',
    orbit: 'Orbite',
    hint: 'Glisser pour pivoter · molette ou pincement pour zoomer · cliquer une planète',
    tint: 'Teinte',
    tintAria: 'Teinte de la nébuleuse',
    tints: { rose: 'Rosé', glacier: 'Glacier', braise: 'Braise', aurore: 'Aurore', emeraude: 'Émeraude', cuivre: 'Cuivre', abysse: 'Abysse' },
    top: 'Top {n} %',
    panelKind: 'Plateforme CTF',
    close: 'Fermer le panneau',
    progress: 'Progression',
    profile: 'Voir mon profil',
    live: 'En direct',
    snapshot: 'Derniers chiffres relevés',
    syncLive: 'Root-Me : en direct',
    syncOff: 'Root-Me : chiffres enregistrés',
    stats: {
      challengesDone: 'Challenges validés', points: 'Points', categories: 'Catégories', ranking: 'Classement',
      machines: 'Machines pwned', challenges: 'Challenges', rank: 'Rang actuel',
      rooms: 'Rooms complétées', globalRank: 'Classement global', paths: 'Parcours suivis',
    },
    platforms: {
      'root-me': {
        text: 'Challenges validés dans plusieurs catégories, du web côté serveur au cracking.',
        list: 'Catégories maîtrisées',
        chips: ['Web - Serveur', 'Cryptanalyse', 'Forensic', 'Programmation', 'Cracking', 'Réseau'],
      },
      'hack-the-box': {
        text: "Machines et challenges pour travailler l'Active Directory, l'exploitation web et l'élévation de privilèges.",
        list: 'Compétences développées',
        chips: ['Active Directory', 'Web Exploitation', 'Privilege Escalation', 'Buffer Overflow', 'Reverse Engineering', 'Forensics'],
      },
      tryhackme: {
        text: "Rooms complétées et parcours suivis, de l'introduction à la cybersécurité jusqu'à la sécurité offensive.",
        list: 'Parcours suivis',
        chips: ['Introduction to Cyber Security', 'Web Fundamentals', 'Pentesting', 'Offensive Security', 'Network Security', 'Linux Fundamentals'],
      },
    },
  },

  passion: {
    eyebrow: 'Passion — 01',
    title: title("L'échiquier", 'céleste'),
    plays: 'Je joue pour',
    words: ["l'ouverture", 'le milieu de jeu', 'la finale'],
    body: "Les échecs sont bien plus qu'un simple jeu pour moi. C'est une passion qui développe la pensée stratégique, la concentration et l'anticipation : des compétences directement applicables à la cybersécurité.",
    elo: 'Elo rapide',
    practice: 'Pratique · style',
    practiceValue: '5+ ans · tactique',
    profile: 'Profil',
    white: 'Blancs',
    black: 'Noirs',
    evalAria: "Barre d'évaluation, estimation",
    board: {
      label: 'Échiquier : partie de Kevin, jouable',
      game: 'Partie',
      result: { win: 'Victoire', loss: 'Défaite', draw: 'Nulle' },
      speed: { rapid: 'Rapide', blitz: 'Blitz', bullet: 'Bullet', daily: 'Par correspondance' },
      versus: '{me} contre {foe}',
      see: 'Voir la partie',
      hint: 'Déplacez une pièce : la partie s\'arrête et vous jouez la suite.',
      play: 'Lancer la partie', pause: 'Mettre en pause', back: 'Coup précédent', next: 'Coup suivant', flip: "Retourner l'échiquier",
      yours: 'À vous de jouer', check: 'Échec, à vous de jouer', thinking: 'La réponse arrive…',
      won: 'Échec et mat, vous gagnez', lost: 'Échec et mat, vous perdez', drawn: 'Partie nulle',
      undo: 'Annuler le coup', resume: 'Reprendre ma partie',
      letters: { K: 'R', Q: 'D', R: 'T', B: 'F', N: 'C' },
      pieces: ['', 'pion', 'cavalier', 'fou', 'tour', 'dame', 'roi'],
      piece: { white: '{piece}, blancs', black: '{piece}, noirs' },
      empty: 'vide',
    },
    onPage: 'Sur cette page',
    mind: {
      nav: "Ce que j'en retire",
      title: title('Une passion qui ', "développe l'esprit."),
      paragraphs: [
        "Avec un classement de {elo} en rapide sur Chess.com, j'ai participé à de nombreuses compétitions qui m'ont appris à gérer la pression, analyser rapidement des situations complexes et prendre des décisions stratégiques.",
        "Chaque partie est une opportunité d'apprendre, que ce soit en analysant mes erreurs ou en étudiant les tactiques des grands maîtres.",
      ],
      link: 'Profil Chess.com : embalage_longman',
      qualities: items(
        { title: 'Pensée stratégique', text: "Développement d'une vision à long terme et anticipation des mouvements adverses." },
        { title: 'Analyse tactique', text: 'Repérage rapide des opportunités tactiques et calcul des variantes complexes.' },
        { title: 'Gestion du temps', text: 'Maîtrise de la cadence et optimisation du temps de réflexion en compétition.' },
        { title: 'Esprit compétitif', text: 'Participation active aux tournois et amélioration continue des compétences.' },
      ),
    },
    openings: {
      nav: 'Ouvertures préférées',
      title: title('La partie ', 'théorique'),
      names: ['Gambit Morra', 'Nimzo-indienne', 'Gambit Dame', 'Est-indienne', 'Ouverture italienne', 'Défense Caro-Kann'],
    },
    quote: {
      nav: 'Citation',
      text: "« Les échecs sont une gymnastique de l'esprit. »",
      note: "Tout comme en cybersécurité, les échecs nécessitent de penser plusieurs coups à l'avance, d'anticiper les mouvements de l'adversaire et de trouver des solutions créatives face à des situations complexes.",
    },
  },
};

export type Dict = typeof fr;
