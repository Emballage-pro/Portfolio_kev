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
    barLabel: 'Passion —',
    barChess: 'Les échecs',
    barBoard: "L'échiquier céleste",
    barElo: 'Elo 1500 · tactique',
    scroll: 'Défiler',
    about: {
      eyebrow: 'À propos',
      title: title('Étudiant ingénieur, ', 'passionné de cybersécurité.'),
      lead: "Actuellement en 1re année d'école d'ingénieur (bac+3) en informatique et réseau, je me spécialise dans la cybersécurité. Mon parcours m'a permis de développer des compétences solides en sécurité offensive.",
      paragraphs: [
        "Je développe aussi des sites vitrines et des applications web avec backend.",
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
        { title: 'Développement', text: 'Création de sites vitrines et applications web avec backend.' },
      ),
      pathLabel: 'Parcours',
      path: [
        { when: 'Aujourd’hui', what: "École d'ingénieur en informatique et réseau, 1re année (bac+3), orientée cybersécurité", where: 'ESAIP Aix-en-Provence' },
      ],
    },
    skills: {
      eyebrow: 'Compétences',
      title: title('Ce que je sais faire, ', "preuves à l'appui."),
      toolsLabel: 'Outils',
      commandLabel: 'Exemple de commande',
      proofLabel: 'Mis en pratique',
      missions: {
        osint: { domain: 'OSINT', title: "Collecter l'information publique", text: "Retrouver et recouper ce qu'une cible laisse en ligne : domaines, comptes, métadonnées.", proof: 'Deducto', proofText: 'Un outil open source en Python qui collecte et analyse des informations publiques sur LinkedIn, avec un module DNS.' },
        network: { domain: 'Réseaux', title: 'Cartographier un réseau', text: 'Repérer les machines et les services actifs, puis lire le trafic pour comprendre ce qui circule.', proof: 'Scanneur de ports TCP/IP', proofText: 'Écrit en C, avec des sockets bas niveau, pour identifier les services actifs.' },
        pentest: { domain: 'Pentesting', title: 'Trouver et exploiter une faille', text: "Tester une application ou une machine, confirmer la vulnérabilité et montrer jusqu'où elle mène.", proof: '50+ challenges CTF résolus', proofText: 'Sur Root-Me, TryHackMe, HackTheBox et PicoCTF.' },
        forensic: { domain: 'Forensic & malware', title: 'Faire parler un fichier', text: 'Examiner une image, une capture réseau ou un programme suspect sans contaminer le reste.', proof: 'Lab isolé du Homelab', proofText: "Un environnement séparé, réservé à l'analyse de malware." },
        systems: { domain: 'Systèmes', title: 'Monter une infrastructure', text: 'Déployer des serveurs, gérer les comptes et les accès distants, surveiller le réseau.', proof: 'Homelab', proofText: "Serveurs virtualisés, environnements de test d'intrusion et monitoring réseau." },
        dev: { domain: 'Développement', title: "Développer l'outil ou le site", text: 'Écrire le script qui manque, ou une application web complète avec son backend.', proof: '5+ projets menés à terme', proofText: 'Outils de sécurité, sites et applications web, et un hackathon.' },
      },
    },
    contact: {
      eyebrow: 'Contact',
      title: title('Un projet en tête ? ', 'Discutons-en.'),
      lead: 'Je suis disponible pour des opportunités de stage, des projets de développement web ou toute collaboration en cybersécurité.',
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
    cats: { security: 'Sécurité', network: 'Réseau', web: 'Web' },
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
      websites: { title: 'Sites web', text: 'Développement de sites vitrines et applications web avec backend. Solutions sur mesure incluant gestion de contenu et e-commerce.', alt: 'Studio de création : personnes au travail sur ordinateur' },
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
    elo: 'Classement Elo',
    practice: 'Pratique · style',
    practiceValue: '5+ ans · tactique',
    profile: 'Profil',
    white: 'Blancs',
    black: 'Noirs',
    evalAria: "Barre d'évaluation (exemple)",
    opening: 'Partie espagnole · exemple',
    san: ['e4', 'e5', 'Cf3', 'Cc6', 'Fb5'],
    onPage: 'Sur cette page',
    mind: {
      nav: "Ce que j'en retire",
      title: title('Une passion qui ', "développe l'esprit."),
      paragraphs: [
        "Avec un classement Elo de 1500, j'ai participé à de nombreuses compétitions qui m'ont appris à gérer la pression, analyser rapidement des situations complexes et prendre des décisions stratégiques.",
        "Chaque partie est une opportunité d'apprendre, que ce soit en analysant mes erreurs ou en étudiant les tactiques des grands maîtres.",
      ],
      link: 'Profil Chess.com : bobby-pro',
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
