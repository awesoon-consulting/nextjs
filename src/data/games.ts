/**
 * The ten Awesoon games (five new titles first, then the five that keep their names). Each entry drives /games and /games/[slug]:
 * hero, screenshots, how to play, who it is for, age rating and FAQ.
 *
 * Copy comes from the shipping store listings, so the site and the App Store
 * never drift apart. Screenshots are real captures from the shipping builds.
 */

export interface GameStep {
  title: string
  body: string
}

export interface GameFaq {
  q: string
  a: string
}

export interface GameScreenshot {
  src: string
  alt: string
}

export type GameTranslation = Pick<
  GameData,
  | 'tagline'
  | 'category'
  | 'sessionLength'
  | 'heroBlurb'
  | 'howToPlay'
  | 'features'
  | 'whoFor'
  | 'faq'
  | 'seoSummary'
  | 'screenshots'
>

export interface GameData {
  slug: string
  name: string
  /** Name as listed in the stores, where it differs from the short name. */
  storeName?: string
  appleId?: string
  /** Not launching yet: shown as "Coming later", with no price, age rating or store claims. */
  comingLater?: boolean
  androidPackage?: string
  bundleId?: string
  accent: string
  icon: string
  category: string
  ageRating: string
  players: string
  price: string
  sessionLength: string
  tagline: string
  heroBlurb: string
  howToPlay: GameStep[]
  features: string[]
  whoFor: string[]
  faq: GameFaq[]
  seoSummary: string
  keywords: string[]
  screenshots: GameScreenshot[]
  translations?: Partial<Record<'fr' | 'es', GameTranslation>>
}

export const games: GameData[] = [
  {
    slug: 'amber-drawers',
    name: 'Amber Drawers',
    storeName: 'Amber Drawers',
    appleId: '6840837657',
    androidPackage: 'com.awesoontechnologies.dtpscwx',
    bundleId: 'com.awesoontechnologies.dtpscwx',
    accent: '#B7791F',
    icon: '/images/games/amber-drawers/icon.webp',
    category: 'Sorting puzzle',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'One endless run against the clock',
    tagline: 'An endless sorting puzzle',
    heroBlurb:
      'Pour tinctures between glass vessels in an apothecary shop until every colour sits in one glass. Each sorted shelf jumbles into a harder one, and each solve buys time for the next, so quick, tidy pours keep the run going.',
    howToPlay: [
      {
        title: 'Drag or tap to pour',
        body: 'Drag a glass over another, or tap one and then the other. The run of matching colour on top pours across, as far as the space allows.',
      },
      {
        title: 'Beat the clock',
        body: 'Sort a shelf and it jumbles into a harder one on the same screen. The time you have left carries over, and each solve adds more.',
      },
      {
        title: 'Meet new rules',
        body: 'Clouded layers, glasses of different heights, decanters that only pour out and funnel jars that only take in arrive as the run goes on.',
      },
    ],
    features: [
      'Every shelf is built backwards from a finished one, so every one can be solved, and a pour that would corner you is poured back',
      'Your score climbs with every shelf, and your best is kept to beat',
      'A daily drawer each day, with a private calendar of the days you played',
      'Unlimited undo, a hint when you want one, and Symbols mode for colour-blind play',
    ],
    whoFor: [
      'Players who like a puzzle with a clock on it',
      'Anyone who wants to beat their own best score',
      'Colour-blind players, with a symbols mode built in',
    ],
    faq: [
      {
        q: 'Is there a timer?',
        a: 'Yes. Play is one endless run against the clock. Each shelf you sort buys time for the next, and the time you have left carries over.',
      },
      {
        q: 'Can every shelf be solved?',
        a: 'Yes. Each one is built backwards from a finished shelf, and a pour that would corner you is poured back.',
      },
      {
        q: 'Does it work offline?',
        a: 'Yes. There is no account, and it plays fully offline.',
      },
    ],
    seoSummary:
      'Amber Drawers is a free sorting puzzle set in an apothecary shop. Pour tinctures between glasses, sort shelf after shelf against the clock and beat your best score. Offline, no account.',
    keywords: ['sorting puzzle', 'color sort', 'potion puzzle', 'timed puzzle', 'offline game'],
    screenshots: [
      {
        src: '/images/games/amber-drawers/01.webp',
        alt: 'Home screen with a tall vessel of stacked colours and the Play button',
      },
      {
        src: '/images/games/amber-drawers/02.webp',
        alt: 'A shelf of glass vessels mid-sort, with the clock and score at the top',
      },
      {
        src: '/images/games/amber-drawers/03.webp',
        alt: 'One vessel pouring cream tincture into another',
      },
      {
        src: '/images/games/amber-drawers/04.webp',
        alt: 'A harder shelf with glasses of different heights and clouded layers',
      },
      {
        src: '/images/games/amber-drawers/05.webp',
        alt: 'The end of a run: out of time, with the score, best, shelves cleared and moves',
      },
      {
        src: '/images/games/amber-drawers/06.webp',
        alt: 'The daily puzzle with a calendar of the days played',
      },
    ],
    translations: {
      fr: {
        category: 'Puzzle de tri',
        sessionLength: 'Une partie sans fin, contre la montre',
        tagline: 'Un puzzle de tri sans fin',
        heroBlurb:
          "Versez des teintures entre des flacons de verre dans une boutique d'apothicaire, jusqu'à ce que chaque couleur soit dans un seul flacon. Chaque étagère triée se mélange en une plus difficile, et chaque réussite vous donne du temps pour la suivante : des versements rapides et propres font durer la partie.",
        howToPlay: [
          {
            title: 'Glissez ou touchez pour verser',
            body: "Glissez un flacon sur un autre, ou touchez l'un puis l'autre. La série de la même couleur, au-dessus, se verse aussi loin que la place le permet.",
          },
          {
            title: 'Battez la montre',
            body: 'Triez une étagère et elle se mélange en une plus difficile, sur le même écran. Le temps qui reste est conservé, et chaque réussite en ajoute.',
          },
          {
            title: 'Découvrez de nouvelles règles',
            body: 'Couches troubles, flacons de hauteurs différentes, carafes qui ne font que verser et entonnoirs qui ne font que recevoir arrivent au fil de la partie.',
          },
        ],
        features: [
          "Chaque étagère est construite à rebours à partir d'une étagère terminée, donc chacune a une solution, et un versement qui vous bloquerait est annulé",
          'Votre score monte à chaque étagère, et votre record est gardé pour être battu',
          'Un tiroir du jour chaque jour, avec un calendrier privé des jours joués',
          'Annulation illimitée, un indice quand vous le voulez, et un mode symboles pour les joueurs daltoniens',
        ],
        whoFor: [
          'Ceux qui aiment un puzzle avec un chrono',
          'Ceux qui veulent battre leur propre record',
          'Les joueurs daltoniens, avec un mode symboles intégré',
        ],
        faq: [
          {
            q: 'Y a-t-il un minuteur ?',
            a: 'Oui. Le jeu est une partie sans fin contre la montre. Chaque étagère triée donne du temps pour la suivante, et le temps qui reste est conservé.',
          },
          {
            q: 'Chaque étagère a-t-elle une solution ?',
            a: "Oui. Chacune est construite à rebours à partir d'une étagère terminée, et un versement qui vous bloquerait est annulé.",
          },
          {
            q: 'Le jeu fonctionne-t-il hors ligne ?',
            a: 'Oui. Aucun compte, et il se joue entièrement hors ligne.',
          },
        ],
        seoSummary:
          "Amber Drawers est un puzzle de tri gratuit dans une boutique d'apothicaire. Versez les teintures entre des flacons, triez étagère après étagère contre la montre et battez votre record. Hors ligne, sans compte.",
        screenshots: [
          {
            src: '/images/games/amber-drawers/01.webp',
            alt: "Écran d'accueil avec un grand flacon de couleurs empilées et le bouton Jouer",
          },
          {
            src: '/images/games/amber-drawers/02.webp',
            alt: 'Une étagère de flacons en cours de tri, avec le chrono et le score en haut',
          },
          {
            src: '/images/games/amber-drawers/03.webp',
            alt: 'Un flacon qui verse une teinture crème dans un autre',
          },
          {
            src: '/images/games/amber-drawers/04.webp',
            alt: 'Une étagère plus difficile, avec des flacons de hauteurs différentes et des couches troubles',
          },
          {
            src: '/images/games/amber-drawers/05.webp',
            alt: "La fin d'une partie : temps écoulé, avec le score, le record, les étagères terminées et les coups",
          },
          {
            src: '/images/games/amber-drawers/06.webp',
            alt: 'Le puzzle du jour avec un calendrier des jours joués',
          },
        ],
      },
      es: {
        category: 'Puzle de clasificar',
        sessionLength: 'Una partida sin fin contra el reloj',
        tagline: 'Un puzle de clasificar sin fin',
        heroBlurb:
          'Vierte tinturas entre frascos de vidrio en una botica hasta que cada color quede en un solo frasco. Cada balda ordenada se mezcla en una más difícil, y cada acierto te da tiempo para la siguiente, así que verter rápido y limpio mantiene viva la partida.',
        howToPlay: [
          {
            title: 'Arrastra o toca para verter',
            body: 'Arrastra un frasco sobre otro, o toca uno y luego el otro. La tanda de color igual de arriba se vierte hasta donde haya sitio.',
          },
          {
            title: 'Gana al reloj',
            body: 'Ordena una balda y se mezcla en una más difícil en la misma pantalla. El tiempo que te queda se conserva, y cada acierto suma más.',
          },
          {
            title: 'Descubre reglas nuevas',
            body: 'Capas turbias, frascos de distintas alturas, garrafas que solo vierten y embudos que solo reciben llegan a medida que avanza la partida.',
          },
        ],
        features: [
          'Cada balda se construye hacia atrás desde una terminada, así que todas tienen solución, y un vertido que te dejaría sin salida se deshace',
          'Tu puntuación sube con cada balda, y tu récord se guarda para batirlo',
          'Un cajón diario cada día, con un calendario privado de los días jugados',
          'Deshacer sin límite, una pista cuando la quieras y un modo de símbolos para jugadores daltónicos',
        ],
        whoFor: [
          'Quien disfruta de un puzle con reloj',
          'Quien quiere batir su propio récord',
          'Jugadores daltónicos, con un modo de símbolos incluido',
        ],
        faq: [
          {
            q: '¿Hay temporizador?',
            a: 'Sí. El juego es una partida sin fin contra el reloj. Cada balda ordenada da tiempo para la siguiente, y el tiempo que te queda se conserva.',
          },
          {
            q: '¿Todas las baldas tienen solución?',
            a: 'Sí. Cada una se construye hacia atrás desde una terminada, y un vertido que te dejaría sin salida se deshace.',
          },
          {
            q: '¿Funciona sin conexión?',
            a: 'Sí. No hay cuenta y se juega totalmente sin conexión.',
          },
        ],
        seoSummary:
          'Amber Drawers es un puzle gratuito de clasificar en una botica. Vierte tinturas entre frascos, ordena balda tras balda contra el reloj y bate tu récord. Sin conexión y sin cuenta.',
        screenshots: [
          {
            src: '/images/games/amber-drawers/01.webp',
            alt: 'Pantalla de inicio con un frasco alto de colores apilados y el botón Jugar',
          },
          {
            src: '/images/games/amber-drawers/02.webp',
            alt: 'Una balda de frascos a medio ordenar, con el reloj y la puntuación arriba',
          },
          {
            src: '/images/games/amber-drawers/03.webp',
            alt: 'Un frasco vierte tintura crema en otro',
          },
          {
            src: '/images/games/amber-drawers/04.webp',
            alt: 'Una balda más difícil con frascos de distintas alturas y capas turbias',
          },
          {
            src: '/images/games/amber-drawers/05.webp',
            alt: 'El final de una partida: sin tiempo, con la puntuación, el récord, las baldas completadas y los movimientos',
          },
          {
            src: '/images/games/amber-drawers/06.webp',
            alt: 'El puzle diario con un calendario de los días jugados',
          },
        ],
      },
    },
  },
  {
    slug: 'livery-lanes',
    name: 'Livery Lanes',
    storeName: 'Livery Lanes',
    appleId: '6840838744',
    androidPackage: 'com.awesoontechnologies.knbj3d3',
    bundleId: 'com.awesoontechnologies.knbj3d3',
    accent: '#1E4F8F',
    icon: '/images/games/livery-lanes/icon.webp',
    category: 'Arcade driving',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'A run lasts as long as you stay on the road',
    tagline: 'Thread the gap, beat your best',
    heroBlurb:
      'You are behind the wheel on a road that keeps getting faster. Swipe or tap to change lane, thread the gaps and pick up coins on the way. A new road every day is the same for everyone, and your own best is the only score.',
    howToPlay: [
      {
        title: 'Change lane',
        body: 'Swipe or tap to move between lanes and thread the gaps.',
      },
      {
        title: 'Chain close calls',
        body: 'Close calls build a wake that bends the view and pays a spare, so skilled driving earns a second chance.',
      },
      {
        title: 'Spend your coins',
        body: "Buy liveries, eight to a series, and watch your car's paint wrap the track under you.",
      },
    ],
    features: [
      'A rear chase camera, a speed that never stops climbing and a new place every 400 metres',
      'Close-call chains that pay coins and a spare',
      'A daily road with a private calendar, and nothing lost for a missed day',
      'Procedural liveries, cosmetic only',
    ],
    whoFor: [
      'Players who like to chase their own best',
      'Anyone who wants a quick run they can pick up and put down',
    ],
    faq: [
      {
        q: 'What do coins buy?',
        a: 'Liveries for your car. They are cosmetic only.',
      },
      {
        q: 'What is the daily road?',
        a: 'A new road every day, the same for everyone. Nothing is lost if you miss a day.',
      },
      {
        q: 'Does it work offline?',
        a: 'Yes. There is no account, and it plays fully offline.',
      },
    ],
    seoSummary:
      'Livery Lanes is a free arcade driving game. Swipe to change lane, thread the gaps, chain close calls and collect coins for new liveries. A new road every day. Offline, no account.',
    keywords: ['driving game', 'lane game', 'arcade racer', 'daily road', 'offline game'],
    screenshots: [
      {
        src: '/images/games/livery-lanes/01.webp',
        alt: 'Title screen with the car on the road and the Go button',
      },
      {
        src: '/images/games/livery-lanes/02.webp',
        alt: 'The car between lanes with coins on the road ahead',
      },
      {
        src: '/images/games/livery-lanes/03.webp',
        alt: 'Coins lined up along the lane',
      },
      {
        src: '/images/games/livery-lanes/04.webp',
        alt: 'A new best distance at the end of a run',
      },
      {
        src: '/images/games/livery-lanes/05.webp',
        alt: 'The garage with liveries and their coin prices',
      },
      {
        src: '/images/games/livery-lanes/06.webp',
        alt: 'The daily road, the same for everyone, with a calendar',
      },
    ],
    translations: {
      fr: {
        tagline: 'Passez la brèche, battez votre record',
        category: 'Arcade de conduite',
        sessionLength: "Une course dure aussi longtemps que vous tenez la route",
        heroBlurb:
          "Vous êtes au volant d'une route qui ne cesse d'accélérer. Glissez ou touchez pour changer de voie, passez les brèches et ramassez des pièces. Chaque jour, une nouvelle route, la même pour tout le monde, et votre propre record est le seul score.",
        howToPlay: [
          {
            title: 'Changez de voie',
            body: 'Glissez ou touchez pour passer de voie en voie et vous faufiler dans les brèches.',
          },
          {
            title: 'Enchaînez les frôlements',
            body: "Les frôlements créent un sillage qui courbe la vue et rapporte une roue de secours : bien conduire offre une seconde chance.",
          },
          {
            title: 'Dépensez vos pièces',
            body: 'Achetez des livrées, huit par série, et regardez la peinture de votre voiture envelopper la piste.',
          },
        ],
        features: [
          'Une caméra de poursuite arrière, une vitesse qui ne cesse de grimper et un nouveau décor tous les 400 mètres',
          'Des séries de frôlements qui rapportent des pièces et une roue de secours',
          "Une route quotidienne avec un calendrier privé, et rien de perdu si vous manquez un jour",
          'Des livrées procédurales, purement esthétiques',
        ],
        whoFor: [
          'Les joueurs qui aiment battre leur propre record',
          'Tous ceux qui veulent une course rapide, à prendre et à laisser',
        ],
        faq: [
          {
            q: 'Que permettent d\'acheter les pièces ?',
            a: 'Des livrées pour votre voiture. Elles sont purement esthétiques.',
          },
          {
            q: 'Quelle est la route quotidienne ?',
            a: 'Une nouvelle route chaque jour, la même pour tous. Rien de perdu si vous manquez un jour.',
          },
          {
            q: 'Le jeu fonctionne-t-il hors ligne ?',
            a: 'Oui. Aucun compte, et il se joue entièrement hors ligne.',
          },
        ],
        seoSummary:
          "Livery Lanes est un jeu d'arcade de conduite gratuit. Glissez pour changer de voie, passez les brèches, enchaînez les frôlements et gagnez des pièces pour de nouvelles livrées. Une nouvelle route chaque jour. Hors ligne, sans compte.",
        screenshots: [
          {
            src: '/images/games/livery-lanes/01.webp',
            alt: 'Écran titre avec la voiture sur la route et le bouton Go',
          },
          {
            src: '/images/games/livery-lanes/02.webp',
            alt: 'La voiture entre les voies, avec des pièces sur la route devant',
          },
          {
            src: '/images/games/livery-lanes/03.webp',
            alt: 'Des pièces alignées le long de la voie',
          },
          {
            src: '/images/games/livery-lanes/04.webp',
            alt: "Un nouveau record de distance à la fin d'une course",
          },
          {
            src: '/images/games/livery-lanes/05.webp',
            alt: 'Le garage, avec les livrées et leur prix en pièces',
          },
          {
            src: '/images/games/livery-lanes/06.webp',
            alt: 'La route du jour, la même pour tous, avec un calendrier',
          },
        ],
      },
      es: {
        tagline: 'Cuélate por el hueco, supera tu marca',
        category: 'Arcade de conducción',
        sessionLength: 'Una carrera dura lo que aguantes en la carretera',
        heroBlurb:
          'Vas al volante de una carretera que no deja de acelerar. Desliza o toca para cambiar de carril, pasa por los huecos y recoge monedas. Cada día hay una carretera nueva, igual para todos, y tu propia marca es la única puntuación.',
        howToPlay: [
          {
            title: 'Cambia de carril',
            body: 'Desliza o toca para moverte entre carriles y colarte por los huecos.',
          },
          {
            title: 'Encadena rozones',
            body: 'Los rozones crean una estela que curva la vista y da un repuesto, así que conducir bien te regala una segunda oportunidad.',
          },
          {
            title: 'Gasta tus monedas',
            body: 'Compra decoraciones, ocho por serie, y mira cómo la pintura de tu coche envuelve la pista.',
          },
        ],
        features: [
          'Cámara de persecución trasera, una velocidad que no deja de subir y un lugar nuevo cada 400 metros',
          'Cadenas de rozones que dan monedas y un repuesto',
          'Una carretera diaria con calendario privado, y nada se pierde si faltas un día',
          'Decoraciones procedurales, solo estéticas',
        ],
        whoFor: [
          'Jugadores a quienes les gusta superar su propia marca',
          'Quien quiere una carrera rápida para coger y dejar',
        ],
        faq: [
          {
            q: '¿Qué se compra con las monedas?',
            a: 'Decoraciones para tu coche. Son solo estéticas.',
          },
          {
            q: '¿Qué es la carretera diaria?',
            a: 'Una carretera nueva cada día, igual para todos. No se pierde nada si faltas un día.',
          },
          {
            q: '¿Funciona sin conexión?',
            a: 'Sí. No hay cuenta y se juega totalmente sin conexión.',
          },
        ],
        seoSummary:
          'Livery Lanes es un juego arcade de conducción gratuito. Desliza para cambiar de carril, pasa por los huecos, encadena rozones y gana monedas para nuevas decoraciones. Una carretera nueva cada día. Sin conexión y sin cuenta.',
        screenshots: [
          {
            src: '/images/games/livery-lanes/01.webp',
            alt: 'Pantalla de título con el coche en la carretera y el botón Go',
          },
          {
            src: '/images/games/livery-lanes/02.webp',
            alt: 'El coche entre carriles con monedas en la carretera',
          },
          {
            src: '/images/games/livery-lanes/03.webp',
            alt: 'Monedas en fila a lo largo del carril',
          },
          {
            src: '/images/games/livery-lanes/04.webp',
            alt: 'Una nueva mejor distancia al final de una carrera',
          },
          {
            src: '/images/games/livery-lanes/05.webp',
            alt: 'El garaje con las decoraciones y su precio en monedas',
          },
          {
            src: '/images/games/livery-lanes/06.webp',
            alt: 'La carretera del día, la misma para todos, con un calendario',
          },
        ],
      },
    },
  },
  {
    slug: 'chasework',
    name: 'Chasework',
    storeName: 'Chasework',
    appleId: '6840840195',
    androidPackage: 'com.awesoontechnologies.ky55vpn',
    bundleId: 'com.awesoontechnologies.ky55vpn',
    accent: '#8A4B2A',
    icon: '/images/games/chasework/icon.webp',
    category: 'Word game',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'Six words a game',
    tagline: 'Daily tap-to-spell word chain',
    heroBlurb:
      'A word chain set in a letterpress print shop. Six words in a row, each starting with the last letter of the one before. You spell by tapping wooden type from a case, one-handed, with no keyboard.',
    howToPlay: [
      {
        title: 'Tap the type',
        body: 'Spell each word by tapping wooden type from a case. No keyboard needed.',
      },
      {
        title: 'Chain the letters',
        body: 'Each word starts with the last letter of the one before. Longer words score much more, and a long chain raises your points.',
      },
      {
        title: "Play today's word",
        body: 'Every day has one starting word, the same for everyone, and one attempt at it. Then play as many more games as you like.',
      },
    ],
    features: [
      'Timed mode puts a clock on it when you want one',
      'A hint is there when the case goes quiet',
      'Your best score, your next goal and a calendar of the days you played, kept on your phone',
      'Share a picture of your words that shows only the first and last letters',
    ],
    whoFor: [
      'Word lovers who would rather tap than type',
      'Anyone who likes one small daily ritual',
    ],
    faq: [
      {
        q: 'Do I need a keyboard?',
        a: 'No. You spell by tapping wooden type from a case, one-handed.',
      },
      {
        q: 'How many tries do I get each day?',
        a: 'One attempt at the daily word. After that you can play as many more games as you like.',
      },
      {
        q: 'What if I miss a day?',
        a: 'Missed days stay empty and nothing is lost. It plays fully offline, with no account.',
      },
    ],
    seoSummary:
      'Chasework is a free daily word chain set in a letterpress print shop. Tap wooden type to spell six linked words, one-handed. Offline, no account.',
    keywords: ['word game', 'word chain', 'daily word', 'letterpress', 'offline game'],
    screenshots: [
      {
        src: '/images/games/chasework/01.webp',
        alt: "Home screen with the best score, the next goal and today's first letter",
      },
      {
        src: '/images/games/chasework/02.webp',
        alt: 'A chain in progress, five of six words spelled in wooden type',
      },
      {
        src: '/images/games/chasework/03.webp',
        alt: 'A finished run with the score and the chain of words',
      },
      {
        src: '/images/games/chasework/04.webp',
        alt: 'Timed mode with the clock running',
      },
      {
        src: '/images/games/chasework/05.webp',
        alt: 'The progress screen with a calendar of the days played',
      },
      {
        src: '/images/games/chasework/06.webp',
        alt: 'The rule: the last letter of one word starts the next',
      },
    ],
    translations: {
      fr: {
        tagline: 'Une chaîne de mots quotidienne, à toucher',
        category: 'Jeu de mots',
        sessionLength: 'Six mots par partie',
        heroBlurb:
          "Une chaîne de mots dans une imprimerie typographique. Six mots d'affilée, chacun commençant par la dernière lettre du précédent. Vous épelez en touchant des caractères en bois dans une casse, d'une seule main, sans clavier.",
        howToPlay: [
          {
            title: 'Touchez les caractères',
            body: 'Épelez chaque mot en touchant des caractères en bois dans une casse. Aucun clavier nécessaire.',
          },
          {
            title: 'Enchaînez les lettres',
            body: 'Chaque mot commence par la dernière lettre du précédent. Les mots longs rapportent bien plus, et une longue chaîne augmente vos points.',
          },
          {
            title: 'Jouez le mot du jour',
            body: "Chaque jour, un mot de départ, le même pour tous, et un seul essai. Ensuite, jouez autant de parties que vous voulez.",
          },
        ],
        features: [
          "Un mode chronométré ajoute une horloge quand vous le voulez",
          'Un indice est là quand la casse se tait',
          'Votre meilleur score, votre prochain objectif et un calendrier des jours joués, gardés sur votre téléphone',
          "Partagez une image de vos mots qui n'en montre que la première et la dernière lettre",
        ],
        whoFor: [
          'Les amateurs de mots qui préfèrent toucher que taper',
          'Ceux qui aiment un petit rituel quotidien',
        ],
        faq: [
          {
            q: 'Faut-il un clavier ?',
            a: "Non. Vous épelez en touchant des caractères en bois dans une casse, d'une seule main.",
          },
          {
            q: 'Combien d\'essais par jour ?',
            a: "Un essai pour le mot du jour. Ensuite, autant de parties que vous voulez.",
          },
          {
            q: 'Et si je manque un jour ?',
            a: 'Les jours manqués restent vides et rien n\'est perdu. Le jeu fonctionne hors ligne, sans compte.',
          },
        ],
        seoSummary:
          "Chasework est une chaîne de mots quotidienne gratuite dans une imprimerie typographique. Touchez des caractères en bois pour épeler six mots liés, d'une seule main. Hors ligne, sans compte.",
        screenshots: [
          {
            src: '/images/games/chasework/01.webp',
            alt: "Écran d'accueil avec le meilleur score, le prochain objectif et la première lettre du jour",
          },
          {
            src: '/images/games/chasework/02.webp',
            alt: 'Une chaîne en cours, cinq mots sur six composés en caractères de bois',
          },
          {
            src: '/images/games/chasework/03.webp',
            alt: 'Une partie terminée, avec le score et la chaîne de mots',
          },
          {
            src: '/images/games/chasework/04.webp',
            alt: 'Le mode chrono, avec le temps qui défile',
          },
          {
            src: '/images/games/chasework/05.webp',
            alt: "L'écran de progression avec un calendrier des jours joués",
          },
          {
            src: '/images/games/chasework/06.webp',
            alt: "La règle : la dernière lettre d'un mot commence le suivant",
          },
        ],
      },
      es: {
        tagline: 'Una cadena de palabras diaria, a toques',
        category: 'Juego de palabras',
        sessionLength: 'Seis palabras por partida',
        heroBlurb:
          'Una cadena de palabras en una imprenta tipográfica. Seis palabras seguidas, cada una empieza con la última letra de la anterior. Deletreas tocando tipos de madera de una caja, con una sola mano y sin teclado.',
        howToPlay: [
          {
            title: 'Toca los tipos',
            body: 'Deletrea cada palabra tocando tipos de madera de una caja. No hace falta teclado.',
          },
          {
            title: 'Encadena las letras',
            body: 'Cada palabra empieza con la última letra de la anterior. Las palabras largas puntúan mucho más, y una cadena larga sube tus puntos.',
          },
          {
            title: 'Juega la palabra del día',
            body: 'Cada día hay una palabra de partida, igual para todos, y un solo intento. Después juega tantas partidas como quieras.',
          },
        ],
        features: [
          'Un modo cronometrado pone un reloj cuando lo quieres',
          'Hay una pista cuando la caja se queda callada',
          'Tu mejor puntuación, tu próxima meta y un calendario de los días jugados, guardados en tu teléfono',
          'Comparte una imagen de tus palabras que solo muestra la primera y la última letra',
        ],
        whoFor: [
          'Amantes de las palabras que prefieren tocar a teclear',
          'Quien disfruta de un pequeño ritual diario',
        ],
        faq: [
          {
            q: '¿Hace falta teclado?',
            a: 'No. Deletreas tocando tipos de madera de una caja, con una sola mano.',
          },
          {
            q: '¿Cuántos intentos hay al día?',
            a: 'Un intento con la palabra del día. Después puedes jugar tantas partidas como quieras.',
          },
          {
            q: '¿Y si me salto un día?',
            a: 'Los días perdidos quedan vacíos y no se pierde nada. Funciona sin conexión y sin cuenta.',
          },
        ],
        seoSummary:
          'Chasework es una cadena de palabras diaria y gratuita en una imprenta tipográfica. Toca tipos de madera para deletrear seis palabras enlazadas, con una sola mano. Sin conexión y sin cuenta.',
        screenshots: [
          {
            src: '/images/games/chasework/01.webp',
            alt: 'Pantalla de inicio con la mejor puntuación, la próxima meta y la primera letra del día',
          },
          {
            src: '/images/games/chasework/02.webp',
            alt: 'Una cadena en curso, cinco de seis palabras compuestas con tipos de madera',
          },
          {
            src: '/images/games/chasework/03.webp',
            alt: 'Una partida terminada con la puntuación y la cadena de palabras',
          },
          {
            src: '/images/games/chasework/04.webp',
            alt: 'El modo contrarreloj con el reloj en marcha',
          },
          {
            src: '/images/games/chasework/05.webp',
            alt: 'La pantalla de progreso con un calendario de los días jugados',
          },
          {
            src: '/images/games/chasework/06.webp',
            alt: 'La regla: la última letra de una palabra empieza la siguiente',
          },
        ],
      },
    },
  },
  {
    slug: 'ringline',
    name: 'Ringline',
    storeName: 'Ringline: Loop Puzzle',
    appleId: '6840851680',
    androidPackage: 'com.awesoontechnologies.dpvtaj4',
    bundleId: 'com.awesoontechnologies.dpvtaj4',
    accent: '#1F6B4A',
    icon: '/images/games/ringline/icon.webp',
    category: 'Line puzzle',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'No timer, no way to lose',
    tagline: 'Join stations, fill the board',
    heroBlurb:
      'A line puzzle laid in glazed tiles. Drag from a station to its twin, join every pair and fill every square to close the ring and earn three stars. There is no timer and no way to lose.',
    howToPlay: [
      {
        title: 'Drag to join',
        body: 'Drag from a station to its twin.',
      },
      {
        title: 'Fill the board',
        body: 'Join every pair and fill every square to close the ring and earn three stars.',
      },
      {
        title: 'Learn new rules',
        body: 'Closed squares, fixed track and a ring edge where the sides meet arrive as you go.',
      },
    ],
    features: [
      'Boards come from the board number, so they never run out, growing from four by five to eight by eleven',
      'Undo as often as you like, restart, or use a hint that completes a whole route, earned by solving boards',
      'Every station carries its own symbol, so lines never rely on colour alone',
      'A daily board with a calendar of the days you played, and new looks for stations and walls bought with tickets you earn',
    ],
    whoFor: [
      'People who like to take their time over a puzzle',
      'Players who want clues beyond colour alone',
    ],
    faq: [
      {
        q: 'Can I lose?',
        a: 'No. There is no timer and no way to lose. The only question is how neatly you tile the board.',
      },
      {
        q: 'How do hints work?',
        a: 'A hint completes a whole route. Hints are earned by solving boards.',
      },
      {
        q: 'Does it work offline?',
        a: 'Yes. There is no account, and it plays fine on a plane with no signal.',
      },
    ],
    seoSummary:
      'Ringline is a free line puzzle laid in glazed tiles. Join every pair of stations, fill the board and close the ring, with no timer and no way to lose. Offline, no account.',
    keywords: ['line puzzle', 'path puzzle', 'connect puzzle', 'no timer', 'offline game'],
    screenshots: [
      {
        src: '/images/games/ringline/01.webp',
        alt: 'Home screen with the ring of boards and the Play button',
      },
      {
        src: '/images/games/ringline/02.webp',
        alt: 'A board of glazed tiles with pairs of stations to join',
      },
      {
        src: '/images/games/ringline/03.webp',
        alt: 'A solved board with three stars and the tickets earned',
      },
      {
        src: '/images/games/ringline/04.webp',
        alt: 'The ring map, stop by stop',
      },
      {
        src: '/images/games/ringline/05.webp',
        alt: 'The depot, where tickets buy new looks for stations and walls',
      },
    ],
    translations: {
      fr: {
        tagline: 'Reliez les stations, remplissez le plateau',
        category: 'Puzzle de lignes',
        sessionLength: 'Sans minuteur, sans moyen de perdre',
        heroBlurb:
          "Un puzzle de lignes posé sur des carreaux émaillés. Glissez d'une station à sa jumelle, reliez chaque paire et remplissez chaque case pour fermer la boucle et gagner trois étoiles. Pas de minuteur, aucun moyen de perdre.",
        howToPlay: [
          {
            title: 'Glissez pour relier',
            body: "Glissez d'une station à sa jumelle.",
          },
          {
            title: 'Remplissez le plateau',
            body: 'Reliez chaque paire et remplissez chaque case pour fermer la boucle et gagner trois étoiles.',
          },
          {
            title: 'Apprenez de nouvelles règles',
            body: "Des cases fermées, des rails fixes et un bord en anneau où les côtés se rejoignent arrivent au fil du jeu.",
          },
        ],
        features: [
          "Les plateaux viennent du numéro de plateau, donc ils ne manquent jamais, de quatre sur cinq à huit sur onze",
          "Annulez autant que vous voulez, recommencez, ou prenez un indice qui complète tout un trajet, gagné en résolvant des plateaux",
          "Chaque station porte son propre symbole, donc les lignes ne reposent jamais sur la couleur seule",
          "Un plateau quotidien avec un calendrier des jours joués, et de nouveaux aspects pour stations et murs achetés avec des tickets gagnés",
        ],
        whoFor: [
          'Ceux qui aiment prendre leur temps sur un puzzle',
          'Les joueurs qui veulent des repères au-delà de la couleur',
        ],
        faq: [
          {
            q: 'Puis-je perdre ?',
            a: "Non. Ni minuteur ni moyen de perdre. Reste à paver le plateau le plus proprement possible.",
          },
          {
            q: 'Comment fonctionnent les indices ?',
            a: 'Un indice complète tout un trajet. Les indices se gagnent en résolvant des plateaux.',
          },
          {
            q: 'Le jeu fonctionne-t-il hors ligne ?',
            a: "Oui. Aucun compte, et il se joue très bien en avion, sans signal.",
          },
        ],
        seoSummary:
          "Ringline est un puzzle de lignes gratuit posé sur des carreaux émaillés. Reliez chaque paire de stations, remplissez le plateau et fermez la boucle, sans minuteur ni moyen de perdre. Hors ligne, sans compte.",
        screenshots: [
          {
            src: '/images/games/ringline/01.webp',
            alt: "Écran d'accueil avec l'anneau des plateaux et le bouton Jouer",
          },
          {
            src: '/images/games/ringline/02.webp',
            alt: 'Un plateau de carreaux vernissés avec des paires de stations à relier',
          },
          {
            src: '/images/games/ringline/03.webp',
            alt: 'Un plateau résolu avec trois étoiles et les tickets gagnés',
          },
          {
            src: '/images/games/ringline/04.webp',
            alt: "La carte de l'anneau, arrêt par arrêt",
          },
          {
            src: '/images/games/ringline/05.webp',
            alt: 'Le dépôt, où les tickets achètent de nouveaux styles pour les stations et les murs',
          },
        ],
      },
      es: {
        tagline: 'Une estaciones, llena el tablero',
        category: 'Puzle de líneas',
        sessionLength: 'Sin temporizador, sin forma de perder',
        heroBlurb:
          'Un puzle de líneas sobre azulejos vidriados. Arrastra de una estación a su gemela, une cada pareja y llena cada casilla para cerrar el anillo y ganar tres estrellas. No hay temporizador ni forma de perder.',
        howToPlay: [
          {
            title: 'Arrastra para unir',
            body: 'Arrastra de una estación a su gemela.',
          },
          {
            title: 'Llena el tablero',
            body: 'Une cada pareja y llena cada casilla para cerrar el anillo y ganar tres estrellas.',
          },
          {
            title: 'Aprende reglas nuevas',
            body: 'Casillas cerradas, vía fija y un borde en anillo donde se unen los lados llegan según avanzas.',
          },
        ],
        features: [
          'Los tableros salen del número de tablero, así que nunca se acaban, y crecen de cuatro por cinco a ocho por once',
          'Deshaz tantas veces como quieras, reinicia, o usa una pista que completa una ruta entera, ganada resolviendo tableros',
          'Cada estación lleva su propio símbolo, así que las líneas nunca dependen solo del color',
          'Un tablero diario con calendario de los días jugados, y looks nuevos para estaciones y muros comprados con billetes que ganas',
        ],
        whoFor: [
          'Quien disfruta tomándose su tiempo con un puzle',
          'Jugadores que quieren pistas más allá del color',
        ],
        faq: [
          {
            q: '¿Puedo perder?',
            a: 'No. No hay temporizador ni forma de perder. Solo queda ver con qué pulcritud cubres el tablero.',
          },
          {
            q: '¿Cómo funcionan las pistas?',
            a: 'Una pista completa una ruta entera. Las pistas se ganan resolviendo tableros.',
          },
          {
            q: '¿Funciona sin conexión?',
            a: 'Sí. No hay cuenta y se juega bien en un avión sin señal.',
          },
        ],
        seoSummary:
          'Ringline es un puzle de líneas gratuito sobre azulejos vidriados. Une cada pareja de estaciones, llena el tablero y cierra el anillo, sin temporizador ni forma de perder. Sin conexión y sin cuenta.',
        screenshots: [
          {
            src: '/images/games/ringline/01.webp',
            alt: 'Pantalla de inicio con el anillo de tableros y el botón Jugar',
          },
          {
            src: '/images/games/ringline/02.webp',
            alt: 'Un tablero de azulejos esmaltados con pares de estaciones que unir',
          },
          {
            src: '/images/games/ringline/03.webp',
            alt: 'Un tablero resuelto con tres estrellas y los tickets ganados',
          },
          {
            src: '/images/games/ringline/04.webp',
            alt: 'El mapa del anillo, parada a parada',
          },
          {
            src: '/images/games/ringline/05.webp',
            alt: 'El depósito, donde los tickets compran nuevos estilos para estaciones y muros',
          },
        ],
      },
    },
  },
  {
    slug: 'corbel',
    name: 'Corbel',
    storeName: 'Corbel: Stack & Balance',
    appleId: '6840852022',
    androidPackage: 'com.awesoontechnologies.cdcgt4c',
    bundleId: 'com.awesoontechnologies.cdcgt4c',
    accent: '#D9622B',
    icon: '/images/games/corbel/icon.webp',
    category: 'One-tap stacker',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'About a minute a run',
    tagline: 'Drop slabs. Cut the overhang.',
    heroBlurb:
      'A one-tap stacker drawn on a drafting sheet. A slab slides across the sheet, you tap to drop it, and whatever hangs over the slab beneath is cut away. Land a few in a row dead on and the next slab earns a little width back.',
    howToPlay: [
      {
        title: 'Tap to drop',
        body: 'A slab slides across the sheet. Tap to drop it.',
      },
      {
        title: 'Mind the overhang',
        body: 'Whatever hangs over the slab beneath is cut away, so every sloppy drop leaves the tower narrower.',
      },
      {
        title: 'Reach the daily height',
        body: 'Every day brings the same tower to everyone, with a new height to reach. Clear it to earn a drafting stamp and keep your streak going.',
      },
    ],
    features: [
      'The game reads how you play: a steady climb for a steady player, a gentler one for a player who struggles',
      'Wind, narrowing slabs and a stricter overlap arrive one at a time as the tower grows',
      'Stamps unlock new sheet tints: Trace, Blueprint and Mylar',
      'Short goals come up as you play',
    ],
    whoFor: [
      'Players who like timing and precision',
      'People who would rather look at a drafting sheet than a cartoon',
    ],
    faq: [
      {
        q: 'How long is a run?',
        a: 'About a minute.',
      },
      {
        q: 'What is the daily tower?',
        a: 'The same tower for everyone each day, with a new height to reach. Clear it to earn a drafting stamp and keep your streak going.',
      },
      {
        q: 'Does it work offline?',
        a: 'Yes. There is no account and no timers, and it plays fully offline.',
      },
    ],
    seoSummary:
      'Corbel is a free one-tap stacker drawn on a drafting sheet. Drop slabs, cut the overhang and climb to a new height every day. Offline, no account.',
    keywords: ['stacking game', 'one tap game', 'tower stacker', 'daily challenge', 'offline game'],
    screenshots: [
      {
        src: '/images/games/corbel/01.webp',
        alt: 'Home screen with Play, the daily tower and a short goal',
      },
      {
        src: '/images/games/corbel/02.webp',
        alt: 'A slab sliding across the sheet above the tower',
      },
      {
        src: '/images/games/corbel/03.webp',
        alt: 'The overhang cut away after a drop',
      },
      {
        src: '/images/games/corbel/04.webp',
        alt: 'The end of a run with the tower height and a new best',
      },
      {
        src: '/images/games/corbel/05.webp',
        alt: 'The sheets screen: Vellum, Trace, Blueprint and Mylar',
      },
    ],
    translations: {
      fr: {
        tagline: 'Déposez les dalles. Coupez le débord.',
        category: 'Empilement à une touche',
        sessionLength: 'Environ une minute par partie',
        heroBlurb:
          "Un jeu d'empilement à une touche dessiné sur une planche d'architecte. Une dalle glisse sur la feuille, vous touchez pour la déposer, et tout ce qui dépasse de la dalle du dessous est coupé. Quelques dépôts parfaits d'affilée et la dalle suivante regagne un peu de largeur.",
        howToPlay: [
          {
            title: 'Touchez pour déposer',
            body: 'Une dalle glisse sur la feuille. Touchez pour la déposer.',
          },
          {
            title: 'Surveillez le débord',
            body: 'Tout ce qui dépasse de la dalle du dessous est coupé : chaque dépôt approximatif rétrécit la tour.',
          },
          {
            title: 'Atteignez la hauteur du jour',
            body: 'Chaque jour, la même tour pour tous, avec une nouvelle hauteur à atteindre. Réussissez pour gagner un tampon de dessin et prolonger votre série.',
          },
        ],
        features: [
          "Le jeu lit votre façon de jouer : une montée régulière pour un joueur régulier, plus douce pour qui peine",
          "Vent, dalles qui rétrécissent et recouvrement plus strict arrivent un à un à mesure que la tour grandit",
          'Les tampons débloquent de nouvelles teintes de feuille : Trace, Blueprint et Mylar',
          'De courts objectifs apparaissent en jouant',
        ],
        whoFor: [
          'Les joueurs qui aiment le timing et la précision',
          'Ceux qui préfèrent une planche à dessin à un dessin animé',
        ],
        faq: [
          {
            q: 'Combien de temps dure une partie ?',
            a: 'Environ une minute.',
          },
          {
            q: 'Quelle est la tour du jour ?',
            a: 'La même tour pour tous chaque jour, avec une nouvelle hauteur à atteindre. Réussissez pour gagner un tampon et prolonger votre série.',
          },
          {
            q: 'Le jeu fonctionne-t-il hors ligne ?',
            a: 'Oui. Aucun compte, aucun minuteur, et il se joue entièrement hors ligne.',
          },
        ],
        seoSummary:
          "Corbel est un jeu d'empilement gratuit à une touche, dessiné sur une planche d'architecte. Déposez les dalles, coupez le débord et grimpez à une nouvelle hauteur chaque jour. Hors ligne, sans compte.",
        screenshots: [
          {
            src: '/images/games/corbel/01.webp',
            alt: "Écran d'accueil avec Jouer, la tour du jour et un petit objectif",
          },
          {
            src: '/images/games/corbel/02.webp',
            alt: 'Une dalle qui glisse sur la feuille au-dessus de la tour',
          },
          {
            src: '/images/games/corbel/03.webp',
            alt: 'Le débord découpé après une chute',
          },
          {
            src: '/images/games/corbel/04.webp',
            alt: "La fin d'une partie, avec la hauteur de la tour et un nouveau record",
          },
          {
            src: '/images/games/corbel/05.webp',
            alt: "L'écran des feuilles : Vellum, Trace, Blueprint et Mylar",
          },
        ],
      },
      es: {
        tagline: 'Suelta losas. Corta el saliente.',
        category: 'Apilar de un toque',
        sessionLength: 'Cerca de un minuto por partida',
        heroBlurb:
          'Un juego de apilar de un toque dibujado en una hoja de arquitecto. Una losa se desliza por la hoja, tocas para soltarla y todo lo que sobresale de la losa de abajo se recorta. Acierta unas cuantas seguidas y la siguiente recupera un poco de anchura.',
        howToPlay: [
          {
            title: 'Toca para soltar',
            body: 'Una losa se desliza por la hoja. Toca para soltarla.',
          },
          {
            title: 'Vigila el saliente',
            body: 'Lo que sobresale de la losa de abajo se recorta, así que cada suelta descuidada estrecha la torre.',
          },
          {
            title: 'Alcanza la altura del día',
            body: 'Cada día trae la misma torre para todos, con una altura nueva que alcanzar. Supérala para ganar un sello de dibujo y mantener la racha.',
          },
        ],
        features: [
          'El juego lee cómo juegas: una subida constante para quien es constante, una más suave para quien lo pasa mal',
          'Viento, losas que se estrechan y un solape más estricto llegan de uno en uno según crece la torre',
          'Los sellos desbloquean nuevos tonos de hoja: Trace, Blueprint y Mylar',
          'Aparecen metas cortas mientras juegas',
        ],
        whoFor: [
          'Jugadores a quienes les gustan el ritmo y la precisión',
          'Quien prefiera mirar una hoja de dibujo antes que un dibujo animado',
        ],
        faq: [
          {
            q: '¿Cuánto dura una partida?',
            a: 'Cerca de un minuto.',
          },
          {
            q: '¿Qué es la torre diaria?',
            a: 'La misma torre para todos cada día, con una altura nueva que alcanzar. Supérala para ganar un sello y mantener la racha.',
          },
          {
            q: '¿Funciona sin conexión?',
            a: 'Sí. No hay cuenta ni temporizadores, y se juega totalmente sin conexión.',
          },
        ],
        seoSummary:
          'Corbel es un juego gratuito de apilar de un toque dibujado en una hoja de arquitecto. Suelta losas, corta el saliente y sube a una altura nueva cada día. Sin conexión y sin cuenta.',
        screenshots: [
          {
            src: '/images/games/corbel/01.webp',
            alt: 'Pantalla de inicio con Jugar, la torre del día y una meta corta',
          },
          {
            src: '/images/games/corbel/02.webp',
            alt: 'Una losa se desliza por la hoja sobre la torre',
          },
          {
            src: '/images/games/corbel/03.webp',
            alt: 'El voladizo cortado tras soltar una losa',
          },
          {
            src: '/images/games/corbel/04.webp',
            alt: 'El final de una partida con la altura de la torre y un nuevo récord',
          },
          {
            src: '/images/games/corbel/05.webp',
            alt: 'La pantalla de hojas: Vellum, Trace, Blueprint y Mylar',
          },
        ],
      },
    },
  },
  {
    slug: 'idle-bakery',
    comingLater: true,
    name: 'Penny Loaf',
    bundleId: 'com.awesoontechnologies.idlebakery',
    accent: '#6E1A20',
    icon: '/images/games/idle-bakery/icon.webp',
    category: 'Idle simulation',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'Short visits, earns while closed',
    tagline: 'Bake, build, buy the town',
    heroBlurb:
      'A 3D town of rival bakeries. Bake in your own shop, build on empty lots, win market share and buy rivals out, then open new districts across the canal.',
    howToPlay: [
      {
        title: 'Bake in your shop',
        body: 'Tap to bake in your hero bakery. Each upgrade adds a floor and raises what you earn every second.',
      },
      {
        title: 'Take the town',
        body: 'Build on empty lots, grow your share of the market, and buy rival bakeries out one by one.',
      },
      {
        title: 'Open the next district',
        body: 'Win a district and the bridge across the canal unlocks a new neighbourhood. Then franchise for a permanent multiplier.',
      },
    ],
    features: [
      'A living 3D town where computer-run rival bakeries grow on their own',
      'Market share you can see, with buyouts that turn rival shops into yours',
      'New districts that open across the canal as you win the last one',
      'Earns while closed, with a chest of coins waiting when you return',
    ],
    whoFor: [
      'Idle and tycoon players who want a town to grow, not just a number',
      'Anyone who likes beating their own best a little more each visit',
      'People who want a calm game that plays offline with no account',
    ],
    faq: [
      {
        q: 'Does it keep earning when closed?',
        a: 'Yes, for up to eight hours. A chest shows exactly what came in when you return.',
      },
      {
        q: 'What does franchising do?',
        a: 'It restarts the town with a permanent multiplier, so each run is faster than the last.',
      },
    ],
    seoSummary:
      'Penny Loaf is a 3D idle bakery tycoon: build a town, take market share, buy out rival bakeries and open new districts. Plays offline, no account.',
    keywords: [
      'idle game',
      'bakery tycoon',
      'town builder',
      'clicker game',
      'offline earnings',
      'incremental game',
    ],
    screenshots: [
      {
        src: '/images/games/idle-bakery/01-counter.webp',
        alt: 'The bakery counter with two cake orders waiting and three baking stations',
      },
      {
        src: '/images/games/idle-bakery/02-upgrades.webp',
        alt: 'The upgrades price board listing ovens and staff',
      },
      {
        src: '/images/games/idle-bakery/03-welcome-back.webp',
        alt: 'The Welcome Back card showing coins earned while away',
      },
      {
        src: '/images/games/idle-bakery/04-the-books.webp',
        alt: 'The Books, a lifetime ledger of coins, orders and streaks',
      },
    ],
    translations: {
      fr: {
        tagline: 'Cuisez, bâtissez, rachetez la ville',
        category: 'Simulation idle',
        sessionLength: 'Courtes visites, gagne même fermé',
        heroBlurb:
          "Une ville en 3D de boulangeries rivales. Cuisez dans votre boutique, bâtissez sur les terrains libres, gagnez des parts de marché et rachetez vos rivaux, puis ouvrez de nouveaux quartiers de l'autre côté du canal.",
        howToPlay: [
          {
            title: 'Cuisez dans votre boutique',
            body: 'Touchez pour cuire dans votre boulangerie. Chaque amélioration ajoute un étage et augmente vos gains par seconde.',
          },
          {
            title: 'Prenez la ville',
            body: 'Bâtissez sur les terrains libres, augmentez votre part de marché et rachetez les boulangeries rivales une à une.',
          },
          {
            title: 'Ouvrez le quartier suivant',
            body: 'Gagnez un quartier et le pont sur le canal ouvre un nouveau voisinage. Puis franchisez pour un multiplicateur permanent.',
          },
        ],
        features: [
          "Une ville 3D vivante où des boulangeries rivales gérées par l'ordinateur grandissent seules",
          'Des parts de marché visibles, et des rachats qui font des boutiques rivales les vôtres',
          "De nouveaux quartiers qui ouvrent de l'autre côté du canal",
          'Gagne même fermé, avec un coffre de pièces à votre retour',
        ],
        whoFor: [
          'Les amateurs de jeux idle et de gestion qui veulent faire grandir une ville',
          'Ceux qui aiment battre leur propre record à chaque visite',
          'Ceux qui veulent un jeu calme, hors ligne et sans compte',
        ],
        faq: [
          {
            q: 'La boutique gagne-t-elle pendant la fermeture ?',
            a: "Oui, jusqu'à huit heures. Un coffre montre le montant exact à votre retour.",
          },
          {
            q: 'À quoi sert la franchise ?',
            a: 'Elle relance la ville avec un multiplicateur permanent : chaque partie va plus vite que la précédente.',
          },
        ],
        seoSummary:
          'Penny Loaf est un jeu de gestion idle en 3D : bâtissez une ville, gagnez des parts de marché, rachetez les boulangeries rivales et ouvrez de nouveaux quartiers. Hors ligne, sans compte.',
        screenshots: [
          {
            src: '/images/games/idle-bakery/01-counter.webp',
            alt: 'Le comptoir avec deux commandes de gâteau en attente et trois postes de cuisson',
          },
          {
            src: '/images/games/idle-bakery/02-upgrades.webp',
            alt: 'Le tableau des prix listant fours et personnel',
          },
          {
            src: '/images/games/idle-bakery/03-welcome-back.webp',
            alt: "La carte Bon retour indiquant les pièces gagnées pendant l'absence",
          },
          {
            src: '/images/games/idle-bakery/04-the-books.webp',
            alt: 'Les Livres, registre des pièces, des commandes et des séries',
          },
        ],
      },
      es: {
        tagline: 'Hornea, construye, compra la ciudad',
        category: 'Simulación idle',
        sessionLength: 'Visitas cortas, gana incluso cerrado',
        heroBlurb:
          'Una ciudad en 3D de panaderías rivales. Hornea en tu tienda, construye en solares vacíos, gana cuota de mercado y compra a tus rivales, y abre nuevos barrios al otro lado del canal.',
        howToPlay: [
          {
            title: 'Hornea en tu tienda',
            body: 'Toca para hornear en tu panadería. Cada mejora añade una planta y sube lo que ganas por segundo.',
          },
          {
            title: 'Conquista la ciudad',
            body: 'Construye en solares vacíos, aumenta tu cuota de mercado y compra las panaderías rivales una a una.',
          },
          {
            title: 'Abre el siguiente barrio',
            body: 'Gana un barrio y el puente sobre el canal abre un nuevo vecindario. Después franquicia para un multiplicador permanente.',
          },
        ],
        features: [
          'Una ciudad 3D viva donde panaderías rivales controladas por el ordenador crecen solas',
          'Cuota de mercado visible, con compras que convierten tiendas rivales en tuyas',
          'Nuevos barrios que se abren al otro lado del canal',
          'Gana incluso cerrado, con un cofre de monedas al volver',
        ],
        whoFor: [
          'Aficionados a los juegos idle y de gestión que quieren hacer crecer una ciudad',
          'Quien disfruta superando su propio récord en cada visita',
          'Quien quiere un juego tranquilo, sin conexión y sin cuenta',
        ],
        faq: [
          {
            q: '¿Sigue ganando con la aplicación cerrada?',
            a: 'Sí, hasta ocho horas. Un cofre muestra exactamente lo que entró al volver.',
          },
          {
            q: '¿Para qué sirve franquiciar?',
            a: 'Reinicia la ciudad con un multiplicador permanente, así cada partida va más rápido que la anterior.',
          },
        ],
        seoSummary:
          'Penny Loaf es un juego idle de panadería en 3D: construye una ciudad, gana cuota de mercado, compra panaderías rivales y abre nuevos barrios. Sin conexión, sin cuenta.',
        screenshots: [
          {
            src: '/images/games/idle-bakery/01-counter.webp',
            alt: 'El mostrador con dos pedidos de pastel esperando y tres estaciones de horneado',
          },
          {
            src: '/images/games/idle-bakery/02-upgrades.webp',
            alt: 'El tablón de precios con hornos y personal',
          },
          {
            src: '/images/games/idle-bakery/03-welcome-back.webp',
            alt: 'La tarjeta de Bienvenido de nuevo con las monedas ganadas durante la ausencia',
          },
          {
            src: '/images/games/idle-bakery/04-the-books.webp',
            alt: 'Los Libros, registro de monedas, pedidos y rachas',
          },
        ],
      },
    },
  },
  {
    slug: 'chalk-round',
    comingLater: true,
    name: 'Chalk Round',
    accent: '#B08A3E',
    icon: '/images/games/chalk-round/icon.webp',
    category: 'Trivia',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'One minute a round',
    tagline: 'Sixty seconds, six categories',
    heroBlurb:
      'A pub quiz on a chalkboard, sixty seconds at a time. Answer as many questions as you can before the bell, with a multiplier that climbs while you keep getting them right.',
    howToPlay: [
      {
        title: 'Pick a category',
        body: 'Six categories plus a Mixed Bag. One is the Category of the Day and pays a quarter more.',
      },
      {
        title: 'Answer against the clock',
        body: 'Four beer mats, one right answer. A wrong tap costs three seconds off a sixty second clock.',
      },
      {
        title: 'Build the chain',
        body: 'Right answers in a row raise your multiplier, up to five times. Quick answers earn a bonus on top.',
      },
    ],
    features: [
      '360 questions across General Knowledge, History, Geography, Science & Nature, Sport, and Screen & Song',
      'Questions you have not seen come up first',
      'A daily streak, with one chance to revive it if it breaks',
      'Your best score kept for every category',
    ],
    whoFor: [
      'Pub quiz regulars and anyone who shouts answers at the television',
      'Players with exactly one minute free',
      'People who want general knowledge, not obscure trivia about one franchise',
    ],
    faq: [
      {
        q: 'How many questions are there?',
        a: '360, sixty in each of six categories, all written for this game.',
      },
      {
        q: 'Is it multiplayer?',
        a: 'No. You play against the clock and your own best scores.',
      },
      {
        q: 'Does it need a connection?',
        a: 'No. The whole question bank ships inside the app.',
      },
    ],
    seoSummary:
      'Chalk Round is a sixty second pub quiz with 360 questions across six categories, a daily category and a daily streak. No account, plays offline.',
    keywords: ['trivia game', 'pub quiz', 'general knowledge', 'quiz game', 'timed quiz'],
    screenshots: [],
    translations: {
      fr: {
        tagline: 'Soixante secondes, six catégories',
        category: 'Quiz',
        sessionLength: 'Une minute par manche',
        heroBlurb:
          'Un quiz de pub sur ardoise, soixante secondes à la fois. Répondez à un maximum de questions avant la cloche, avec un multiplicateur qui grimpe tant que vous enchaînez les bonnes réponses.',
        howToPlay: [
          {
            title: 'Choisissez une catégorie',
            body: "Six catégories et un panier mixte. L'une est la catégorie du jour et rapporte un quart de plus.",
          },
          {
            title: 'Répondez contre la montre',
            body: 'Quatre sous-bocks, une seule bonne réponse. Une erreur coûte trois secondes sur une horloge de soixante.',
          },
          {
            title: 'Enchaînez',
            body: "Les bonnes réponses consécutives font monter le multiplicateur, jusqu'à cinq fois. Les réponses rapides ajoutent un bonus.",
          },
        ],
        features: [
          '360 questions en Culture générale, Histoire, Géographie, Sciences et nature, Sport, et Écran et chanson',
          'Les questions jamais vues passent en premier',
          'Une série quotidienne, avec une chance de la ranimer si elle se rompt',
          'Votre meilleur score conservé pour chaque catégorie',
        ],
        whoFor: [
          'Les habitués des quiz de pub et ceux qui crient les réponses devant la télé',
          'Les joueurs qui ont exactement une minute',
          'Ceux qui veulent de la culture générale, pas des détails obscurs sur une seule franchise',
        ],
        faq: [
          {
            q: 'Combien y a-t-il de questions ?',
            a: '360, soixante dans chacune des six catégories, toutes écrites pour ce jeu.',
          },
          {
            q: 'Est-ce multijoueur ?',
            a: "Non. Vous jouez contre l'horloge et contre vos propres records.",
          },
          {
            q: 'Faut-il une connexion ?',
            a: "Non. Toute la banque de questions est dans l'application.",
          },
        ],
        seoSummary:
          'Chalk Round est un quiz de pub de soixante secondes : 360 questions, six catégories, une catégorie du jour et une série quotidienne. Sans compte, hors ligne.',
        screenshots: [],
      },
      es: {
        tagline: 'Sesenta segundos, seis categorías',
        category: 'Preguntas y respuestas',
        sessionLength: 'Un minuto por ronda',
        heroBlurb:
          'Un concurso de bar sobre pizarra, de sesenta segundos. Responde a cuantas preguntas puedas antes de la campana, con un multiplicador que sube mientras sigas acertando.',
        howToPlay: [
          {
            title: 'Elige una categoría',
            body: 'Seis categorías y una mezcla. Una es la categoría del día y paga una cuarta parte más.',
          },
          {
            title: 'Responde contra el reloj',
            body: 'Cuatro posavasos, una sola respuesta correcta. Un fallo cuesta tres segundos de un reloj de sesenta.',
          },
          {
            title: 'Encadena aciertos',
            body: 'Los aciertos seguidos suben el multiplicador hasta cinco veces. Responder rápido añade un extra.',
          },
        ],
        features: [
          '360 preguntas de Cultura general, Historia, Geografía, Ciencia y naturaleza, Deporte, y Pantalla y canción',
          'Las preguntas que no has visto salen primero',
          'Una racha diaria, con una oportunidad de recuperarla si se rompe',
          'Tu mejor puntuación guardada en cada categoría',
        ],
        whoFor: [
          'Habituales de los concursos de bar y de gritarle respuestas a la tele',
          'Jugadores que tienen exactamente un minuto',
          'Quien quiere cultura general y no datos oscuros de una sola saga',
        ],
        faq: [
          {
            q: '¿Cuántas preguntas hay?',
            a: '360, sesenta en cada una de las seis categorías, escritas para este juego.',
          },
          {
            q: '¿Es multijugador?',
            a: 'No. Juegas contra el reloj y contra tus propios récords.',
          },
          {
            q: '¿Necesita conexión?',
            a: 'No. Todo el banco de preguntas viene dentro de la aplicación.',
          },
        ],
        seoSummary:
          'Chalk Round es un concurso de sesenta segundos con 360 preguntas, seis categorías, una categoría del día y una racha diaria. Sin cuenta y sin conexión.',
        screenshots: [],
      },
    },
  },
  {
    slug: 'hue-frame',
    comingLater: true,
    name: 'Hue Frame',
    accent: '#0B5FD1',
    icon: '/images/games/hue-frame/icon.webp',
    category: 'Focus and reaction',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'Forty five seconds a test',
    tagline: 'Beat your own reaction time',
    heroBlurb:
      'The Stroop test as a short game. A colour word appears in the wrong ink. Read the word, ignore the ink, and tap the matching lens before the window closes.',
    howToPlay: [
      {
        title: 'Read the word',
        body: 'The word names one colour and is printed in another. The word is what counts.',
      },
      {
        title: 'Tap the lens',
        body: 'Six trial lenses sit below. Tap the one matching the word, not the ink.',
      },
      {
        title: 'Beat the window',
        body: 'The window starts at two seconds and narrows as you go. One wrong lens ends the run.',
      },
    ],
    features: [
      'Every run records your median reaction time and an interference score',
      'An Exam Record of your last fifty runs with a trend line',
      'A warm-up mode that is never recorded',
      'High contrast mode and four card stock themes',
    ],
    whoFor: [
      'Anyone curious how their focus shifts with sleep, coffee and time of day',
      'Players who like a number that moves for real reasons',
      'People who want a short test rather than a long game',
    ],
    faq: [
      {
        q: 'What is the interference score?',
        a: 'How much slower you answer when the word and the ink disagree. It is the cost of overriding what you see.',
      },
      {
        q: 'Is this a medical or clinical test?',
        a: 'No. It is a self-comparison focus game and nothing more. It is not a medical, clinical or diagnostic tool.',
      },
      {
        q: 'Am I compared with other people?',
        a: 'Never. Every figure is from your own runs, and nothing leaves your device.',
      },
    ],
    seoSummary:
      'Hue Frame is a Stroop-style reaction game. Each 45 second run records your median reaction time and interference score, compared only with your own history.',
    keywords: ['reaction time game', 'stroop test', 'focus game', 'attention game', 'reflex test'],
    screenshots: [],
    translations: {
      fr: {
        tagline: 'Battez votre propre temps de réaction',
        category: 'Concentration et réflexes',
        sessionLength: 'Quarante-cinq secondes par test',
        heroBlurb:
          "Le test de Stroop sous forme de jeu court. Un nom de couleur apparaît dans la mauvaise encre. Lisez le mot, ignorez l'encre et touchez la lentille correspondante avant la fin du délai.",
        howToPlay: [
          {
            title: 'Lisez le mot',
            body: "Le mot nomme une couleur et il est imprimé dans une autre. C'est le mot qui compte.",
          },
          {
            title: 'Touchez la lentille',
            body: "Six lentilles d'essai se trouvent en bas. Touchez celle qui correspond au mot, pas à l'encre.",
          },
          {
            title: 'Devancez le délai',
            body: 'Le délai part de deux secondes et se resserre. Une seule erreur met fin à la partie.',
          },
        ],
        features: [
          "Chaque partie enregistre votre temps de réaction médian et un score d'interférence",
          "Un dossier d'examen de vos cinquante dernières parties, avec une courbe de tendance",
          "Un mode d'échauffement qui n'est jamais enregistré",
          'Un mode contraste élevé et quatre habillages de papier',
        ],
        whoFor: [
          "Ceux qui veulent voir comment leur concentration varie selon le sommeil, le café et l'heure",
          'Les joueurs qui aiment un chiffre qui bouge pour de vraies raisons',
          'Ceux qui préfèrent un test court à un long jeu',
        ],
        faq: [
          {
            q: "Qu'est-ce que le score d'interférence ?",
            a: "L'écart de vitesse quand le mot et l'encre se contredisent. C'est le coût de passer outre ce que vous voyez.",
          },
          {
            q: 'Est-ce un test médical ou clinique ?',
            a: "Non. C'est un jeu de concentration à comparaison personnelle, rien de plus. Ce n'est ni un outil médical, ni clinique, ni diagnostique.",
          },
          {
            q: "Suis-je comparé à d'autres personnes ?",
            a: 'Jamais. Chaque chiffre vient de vos propres parties et rien ne quitte votre appareil.',
          },
        ],
        seoSummary:
          "Hue Frame est un jeu de réaction inspiré du test de Stroop. Chaque partie de 45 secondes enregistre votre temps de réaction médian et votre score d'interférence, comparés à votre seul historique.",
        screenshots: [],
      },
      es: {
        tagline: 'Supera tu propio tiempo de reacción',
        category: 'Concentración y reflejos',
        sessionLength: 'Cuarenta y cinco segundos por prueba',
        heroBlurb:
          'El test de Stroop convertido en un juego breve. Aparece el nombre de un color impreso en otra tinta. Lee la palabra, ignora la tinta y toca la lente correspondiente antes de que se cierre la ventana.',
        howToPlay: [
          {
            title: 'Lee la palabra',
            body: 'La palabra nombra un color y está impresa en otro. Lo que cuenta es la palabra.',
          },
          {
            title: 'Toca la lente',
            body: 'Abajo hay seis lentes de prueba. Toca la que coincide con la palabra, no con la tinta.',
          },
          {
            title: 'Gana a la ventana',
            body: 'La ventana empieza en dos segundos y se estrecha. Una sola lente equivocada termina la partida.',
          },
        ],
        features: [
          'Cada partida registra tu tiempo de reacción mediano y una puntuación de interferencia',
          'Un historial de tus últimas cincuenta partidas con línea de tendencia',
          'Un modo de calentamiento que nunca se registra',
          'Modo de alto contraste y cuatro acabados de papel',
        ],
        whoFor: [
          'Quien siente curiosidad por cómo cambia su concentración con el sueño, el café y la hora',
          'Jugadores que disfrutan de un número que se mueve por razones reales',
          'Quien prefiere una prueba corta a un juego largo',
        ],
        faq: [
          {
            q: '¿Qué es la puntuación de interferencia?',
            a: 'Cuánto más lento respondes cuando la palabra y la tinta no coinciden. Es el coste de imponerte a lo que ves.',
          },
          {
            q: '¿Es una prueba médica o clínica?',
            a: 'No. Es un juego de concentración de comparación personal, nada más. No es una herramienta médica, clínica ni diagnóstica.',
          },
          {
            q: '¿Se me compara con otras personas?',
            a: 'Nunca. Cada cifra sale de tus propias partidas y nada sale de tu dispositivo.',
          },
        ],
        seoSummary:
          'Hue Frame es un juego de reacción basado en el test de Stroop. Cada partida de 45 segundos registra tu tiempo de reacción mediano y tu puntuación de interferencia, comparados solo con tu historial.',
        screenshots: [],
      },
    },
  },
  {
    slug: 'pinthread',
    comingLater: true,
    name: 'Pinthread',
    accent: '#3E7C7C',
    icon: '/images/games/pinthread/icon.webp',
    category: 'Logic puzzle',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'A few minutes a board, no timer',
    tagline: 'Pins, threads, no crossings',
    heroBlurb:
      'Drag the pins on a corkboard until no thread crosses another. Every board is generated, always solvable, and they get properly knotty as you go.',
    howToPlay: [
      {
        title: 'Drag a pin',
        body: 'Pins move freely. The threads between them follow.',
      },
      {
        title: 'Clear the snags',
        body: 'Every crossing is marked with a red snag, and a counter shows how many are left.',
      },
      {
        title: 'Beat the par',
        body: 'Each board has a move par. Solve it at or under par for three stars.',
      },
    ],
    features: [
      'Generated boards that are always solvable and never repeat',
      'Boards grow from five pins up to eighteen',
      'A move par and three star scoring, so solved boards are worth replaying',
      'A hint that places a pin for you, and a reduce motion setting',
    ],
    whoFor: [
      'Logic puzzle players who like an untangling or planarity puzzle',
      'Anyone who wants one clear goal and no clock',
      'People who replay a puzzle to do it in fewer moves',
    ],
    faq: [
      {
        q: 'Can a board be impossible?',
        a: 'No. Each one is built so that a crossing-free arrangement exists.',
      },
      {
        q: 'What is par?',
        a: 'The number of moves a clean solution takes. Match it or beat it for three stars.',
      },
      {
        q: 'Is there a timer?',
        a: 'No. Take as long as you want.',
      },
    ],
    seoSummary:
      'Pinthread is a planarity puzzle. Drag pins on a corkboard until no thread crosses, with generated boards up to eighteen pins, move par and three star scoring.',
    keywords: [
      'untangle game',
      'planarity puzzle',
      'logic puzzle',
      'brain teaser',
      'offline puzzle',
    ],
    screenshots: [],
    translations: {
      fr: {
        tagline: 'Des épingles, des fils, aucun croisement',
        category: 'Casse-tête logique',
        sessionLength: 'Quelques minutes par tableau, sans chrono',
        heroBlurb:
          "Déplacez les épingles sur un tableau de liège jusqu'à ce qu'aucun fil n'en croise un autre. Chaque tableau est généré, toujours soluble, et devient franchement emmêlé.",
        howToPlay: [
          {
            title: 'Déplacez une épingle',
            body: 'Les épingles bougent librement. Les fils suivent.',
          },
          {
            title: 'Éliminez les accrocs',
            body: "Chaque croisement est marqué d'un accroc rouge, et un compteur indique combien il en reste.",
          },
          {
            title: 'Visez le par',
            body: 'Chaque tableau a un nombre de coups de référence. Faites aussi bien ou mieux pour trois étoiles.',
          },
        ],
        features: [
          'Des tableaux générés, toujours solubles et jamais identiques',
          'Des tableaux qui passent de cinq épingles à dix-huit',
          'Un par de coups et trois étoiles, pour donner envie de refaire un tableau',
          'Un indice qui place une épingle, et un réglage de réduction des animations',
        ],
        whoFor: [
          'Les amateurs de casse-tête logique et de planarité',
          'Ceux qui veulent un objectif clair et aucune horloge',
          'Ceux qui refont une énigme pour la résoudre en moins de coups',
        ],
        faq: [
          {
            q: 'Un tableau peut-il être insoluble ?',
            a: "Non. Chacun est construit de façon qu'une disposition sans croisement existe.",
          },
          {
            q: "Qu'est-ce que le par ?",
            a: "Le nombre de coups d'une solution propre. Égalez-le ou faites mieux pour trois étoiles.",
          },
          {
            q: 'Y a-t-il un chronomètre ?',
            a: 'Non. Prenez tout votre temps.',
          },
        ],
        seoSummary:
          "Pinthread est un casse-tête de planarité. Déplacez des épingles sur un tableau de liège jusqu'à ce qu'aucun fil ne se croise, avec des tableaux jusqu'à dix-huit épingles et un par de coups.",
        screenshots: [],
      },
      es: {
        tagline: 'Alfileres, hilos, ningún cruce',
        category: 'Puzle de lógica',
        sessionLength: 'Unos minutos por tablero, sin reloj',
        heroBlurb:
          'Arrastra los alfileres de un tablero de corcho hasta que ningún hilo cruce otro. Cada tablero es generado, siempre tiene solución y se enreda de verdad según avanzas.',
        howToPlay: [
          {
            title: 'Arrastra un alfiler',
            body: 'Los alfileres se mueven libremente. Los hilos los siguen.',
          },
          {
            title: 'Elimina los enganches',
            body: 'Cada cruce se marca con un enganche rojo, y un contador indica cuántos quedan.',
          },
          {
            title: 'Iguala el par',
            body: 'Cada tablero tiene un par de movimientos. Iguálalo o mejóralo para conseguir tres estrellas.',
          },
        ],
        features: [
          'Tableros generados, siempre con solución y nunca repetidos',
          'Tableros que crecen de cinco alfileres a dieciocho',
          'Un par de movimientos y tres estrellas, para que apetezca repetir',
          'Una pista que coloca un alfiler, y un ajuste para reducir el movimiento',
        ],
        whoFor: [
          'Aficionados a los puzles de lógica y de planaridad',
          'Quien quiere un objetivo claro y ningún reloj',
          'Quien repite un puzle para resolverlo en menos movimientos',
        ],
        faq: [
          {
            q: '¿Puede un tablero no tener solución?',
            a: 'No. Cada uno se construye de modo que exista una disposición sin cruces.',
          },
          {
            q: '¿Qué es el par?',
            a: 'Los movimientos que necesita una solución limpia. Iguálalo o mejóralo para tres estrellas.',
          },
          {
            q: '¿Hay cronómetro?',
            a: 'No. Tómate el tiempo que quieras.',
          },
        ],
        seoSummary:
          'Pinthread es un puzle de planaridad. Arrastra alfileres por un tablero de corcho hasta que ningún hilo se cruce, con tableros de hasta dieciocho alfileres y par de movimientos.',
        screenshots: [],
      },
    },
  },
  {
    slug: 'mulligan-rail',
    comingLater: true,
    name: 'Mulligan Rail',
    accent: '#3E7A4E',
    icon: '/images/games/mulligan-rail/icon.webp',
    category: 'Physics puzzle',
    ageRating: '4+',
    players: 'One player',
    price: 'Free',
    sessionLength: 'A minute a hole, forty holes',
    tagline: 'Retro trick-shot mini golf',
    heroBlurb:
      'Trick-shot mini golf on a painted retro course. Pull back, let go, and bank the ball off walls, pegs and bumpers into the cup in as few bounces as you can.',
    howToPlay: [
      {
        title: 'Pull back to aim',
        body: 'Touch anywhere and drag away from the tee. A preview shows your line and the power.',
      },
      {
        title: 'Let the physics work',
        body: 'Release and watch. The ball does exactly what you aimed, off every wall and peg.',
      },
      {
        title: 'Shave a bounce',
        body: 'Every hole has a par bounce count. Match or beat it for three stars, then come back to do it in one fewer.',
      },
    ],
    features: [
      'Forty hand-built holes in four packs, unlocked with stars',
      'Replays of your shots at full speed or in slow motion, which you can share',
      'An aim preview while you pull back, and a full flight path assist after a few misses',
      'Left-handed controls and a reduce motion setting',
    ],
    whoFor: [
      'Players who like trick shots and bank shots more than power meters',
      'Anyone who replays a level to do it more cleanly',
      'People who want hand-designed holes rather than endless random ones',
    ],
    faq: [
      {
        q: 'Are the holes randomly generated?',
        a: "No. All forty are hand-built, with a designer's bounce count on each one.",
      },
      {
        q: 'How do I unlock the later packs?',
        a: 'With stars earned on earlier holes.',
      },
      {
        q: 'Can I see my shot again?',
        a: 'Yes. Every shot can be replayed in slow motion and shared.',
      },
    ],
    seoSummary:
      'Mulligan Rail is a trick-shot mini golf game with forty hand-built holes, honest physics, par bounce counts, three star scoring and slow motion replays.',
    keywords: ['mini golf game', 'trick shot', 'physics puzzle', 'bank shot', 'putting game'],
    screenshots: [],
    translations: {
      fr: {
        tagline: "Mini-golf rétro de coups d'adresse",
        category: 'Casse-tête de physique',
        sessionLength: 'Une minute par trou, quarante trous',
        heroBlurb:
          "Du mini-golf d'adresse sur un parcours peint rétro. Tirez vers l'arrière, lâchez, et faites rebondir la balle sur les murs, les plots et les butoirs jusqu'au trou, en un minimum de rebonds.",
        howToPlay: [
          {
            title: 'Tirez pour viser',
            body: "Touchez n'importe où et éloignez le doigt du départ. Un aperçu montre la trajectoire et la puissance.",
          },
          {
            title: 'Laissez la physique agir',
            body: 'Lâchez et regardez. La balle fait exactement ce que vous avez visé, sur chaque mur et chaque plot.',
          },
          {
            title: 'Gagnez un rebond',
            body: 'Chaque trou a un nombre de rebonds de référence. Égalez-le ou faites mieux pour trois étoiles, puis revenez en retrancher un.',
          },
        ],
        features: [
          'Quarante trous conçus à la main, en quatre séries débloquées avec des étoiles',
          'Des rediffusions de vos coups en vitesse normale ou au ralenti, à partager',
          'Un aperçu de visée pendant la traction, et une trajectoire complète après quelques échecs',
          'Des commandes pour gaucher et un réglage de réduction des animations',
        ],
        whoFor: [
          "Les joueurs qui préfèrent les coups d'adresse aux jauges de puissance",
          'Ceux qui refont un niveau pour le réussir plus proprement',
          "Ceux qui veulent des trous dessinés à la main plutôt qu'une infinité de trous aléatoires",
        ],
        faq: [
          {
            q: 'Les trous sont-ils générés au hasard ?',
            a: 'Non. Les quarante sont conçus à la main, avec un nombre de rebonds défini par le concepteur.',
          },
          {
            q: 'Comment débloquer les séries suivantes ?',
            a: 'Avec les étoiles gagnées sur les trous précédents.',
          },
          {
            q: 'Puis-je revoir mon coup ?',
            a: 'Oui. Chaque coup peut être rejoué au ralenti et partagé.',
          },
        ],
        seoSummary:
          "Mulligan Rail est un jeu de mini-golf d'adresse : quarante trous conçus à la main, une physique honnête, un par de rebonds, trois étoiles et des rediffusions au ralenti.",
        screenshots: [],
      },
      es: {
        tagline: 'Minigolf retro de tiros de precisión',
        category: 'Puzle de física',
        sessionLength: 'Un minuto por hoyo, cuarenta hoyos',
        heroBlurb:
          'Minigolf de tiros de precisión sobre un campo pintado retro. Tira hacia atrás, suelta y haz rebotar la bola en muros, topes y parachoques hasta el hoyo con los menos rebotes posibles.',
        howToPlay: [
          {
            title: 'Tira hacia atrás para apuntar',
            body: 'Toca en cualquier parte y arrastra alejándote del tee. Una vista previa muestra la línea y la potencia.',
          },
          {
            title: 'Deja actuar a la física',
            body: 'Suelta y observa. La bola hace exactamente lo que apuntaste, en cada muro y cada tope.',
          },
          {
            title: 'Ahorra un rebote',
            body: 'Cada hoyo tiene un par de rebotes. Iguálalo o mejóralo para tres estrellas, y vuelve para quitarle uno más.',
          },
        ],
        features: [
          'Cuarenta hoyos hechos a mano en cuatro paquetes que se desbloquean con estrellas',
          'Repeticiones de tus tiros a velocidad normal o a cámara lenta, para compartir',
          'Vista previa de puntería al tirar, y trayectoria completa tras varios fallos',
          'Controles para zurdos y un ajuste para reducir el movimiento',
        ],
        whoFor: [
          'Quien prefiere los tiros de precisión a las barras de potencia',
          'Quien repite un nivel para hacerlo más limpio',
          'Quien quiere hoyos diseñados a mano y no infinitos hoyos aleatorios',
        ],
        faq: [
          {
            q: '¿Los hoyos son aleatorios?',
            a: 'No. Los cuarenta están hechos a mano, con un número de rebotes fijado por el diseñador.',
          },
          {
            q: '¿Cómo desbloqueo los paquetes siguientes?',
            a: 'Con las estrellas ganadas en los hoyos anteriores.',
          },
          {
            q: '¿Puedo volver a ver mi tiro?',
            a: 'Sí. Cada tiro se puede repetir a cámara lenta y compartir.',
          },
        ],
        seoSummary:
          'Mulligan Rail es un juego de minigolf de precisión con cuarenta hoyos hechos a mano, física honesta, par de rebotes, tres estrellas y repeticiones a cámara lenta.',
        screenshots: [],
      },
    },
  },
]

export const storeLinksLive = true

export function appStoreUrl(game: GameData): string | null {
  return game.appleId ? `https://apps.apple.com/app/id${game.appleId}` : null
}

export function googlePlayUrl(game: GameData): string | null {
  return game.androidPackage
    ? `https://play.google.com/store/apps/details?id=${game.androidPackage}`
    : null
}

export function webPlayPath(game: GameData): string | null {
  return game.androidPackage ? `/games/${game.slug}/play/` : null
}

export function getGameBySlug(slug: string): GameData | undefined {
  return games.find((g) => g.slug === slug)
}

export function getAllGameSlugs(): string[] {
  return games.map((g) => g.slug)
}

export function getLocalizedGameBySlug(slug: string, locale: string): GameData | undefined {
  const game = getGameBySlug(slug)
  if (!game) return undefined
  if (locale !== 'fr' && locale !== 'es') return game

  const translated = game.translations?.[locale]
  if (!translated) return game

  return { ...game, ...translated }
}

export function getLocalizedGames(locale: string): GameData[] {
  return games.map((game) => {
    if (locale !== 'fr' && locale !== 'es') return game
    const translated = game.translations?.[locale]
    return translated ? { ...game, ...translated } : game
  })
}
