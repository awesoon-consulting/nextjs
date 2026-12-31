import type { LegalDoc } from './docs'

export const privacyPolicy: LegalDoc = {
  title: "Politique de confidentialité, jeux Awesoon et Multiverse ID",
  updated: "Version 5.3. En vigueur le 31 décembre 2026. Elle ajoute Putt Run et remplace la version 5.2. La version 1 reste publiée.",
  lead: "Cette politique explique ce qu'Awesoon recueille, enregistre, communique et vend lorsque vous jouez à nos jeux, utilisez un Multiverse ID ou consultez nos pages Jeux, pourquoi nous le faisons, combien de temps nous le conservons, ainsi que les choix et les droits dont vous disposez.",
  short: [
    "Ce qui quitte votre téléphone dépend de la version du jeu et des fonctions que vous utilisez. Le tableau ci-dessous présente chaque version. Certaines versions n'envoient rien du tout.",
    "Lorsque vous utilisez une fonction qui a besoin d'un serveur, comme un Multiverse ID, la sauvegarde, les amis ou la carte, nous recueillons et enregistrons les données dont cette fonction a besoin.",
    "Nous communiquons des données aux entreprises qui exploitent certaines parties de notre service pour nous, à des partenaires de publicité et d'analyse dans les versions qui les utilisent, à d'autres joueurs lorsqu'une fonction leur montre quelque chose, et lorsque la loi l'exige.",
    "Nous ne vendons jamais de données qui vous identifient par votre nom. Ce que nous vendons contre de l'argent, ce sont des données qui ne vous identifient pas, et des villes créées par notre moteur de jeu. Certaines lois d'États américains qualifient aussi de « vente » ou de « partage » le fait qu'un partenaire publicitaire utilise votre appareil pour personnaliser des publicités. Vous pouvez vous y opposer en tout temps.",
    "Les joueurs dont nous savons qu'ils ont moins de 18 ans ne reçoivent jamais de publicités personnalisées, et leurs renseignements personnels ne sont jamais vendus ni partagés à des fins publicitaires.",
  ],
  note: "Si cette version courte et la politique complète ci-dessous diffèrent, la politique complète l'emporte.",
  sections: [
    {
      id: 'who',
      h: "Qui nous sommes",
      p: [
        "Awesoon Technologies Inc. est une société de la Colombie-Britannique, au Canada (numéro d'enregistrement BC1381961), qui exerce ses activités sous le nom d'Awesoon Technologies. Nous publions les jeux Awesoon et exploitons le Multiverse ID, votre compte Awesoon pour nos jeux. Dans cette politique, « nous » et « Awesoon » désignent cette société. Nous décidons de l'utilisation de vos renseignements personnels; nous en sommes donc responsables (le « responsable du traitement » au sens du droit européen).",
        "Cette politique couvre chaque jeu Awesoon sur iPhone, iPad et Android, la version d'essai Web de Tower Draft, le Multiverse ID, le serveur qui le soutient, ainsi que les pages Jeux d'awesoontechnologies.com. Le reste de notre site Web a sa propre politique de confidentialité.",
      ],
    },
    {
      id: 'by-game',
      h: "Ce que chaque version de jeu envoie",
      p: [
        "Nous ajoutons chaque nouveau jeu ou nouvelle version à ce tableau, et mettons à jour cette politique, avant la sortie de cette version. Les lignes « prévue » décrivent des fonctions qui ne sont pas encore offertes. Les fonctions ne sont pas toutes offertes dans chaque version ni dans chaque pays.",
      ],
      table: {
        head: ["Jeu et version", "Ce qui quitte votre téléphone", "Ce qui reste sur votre téléphone"],
        rows: [
          [
            "Amber Drawers 1.0.1 et 1.0.2 (iPhone, Android)",
            "Rien. Ces versions n'ont ni connexion, ni serveur, ni outil d'analyse, et leur logiciel publicitaire est désactivé; elles ne font donc aucune demande de publicité.",
            "Votre progression, vos scores et vos paramètres, ainsi que votre groupe d'âge si le jeu vous le demande. Les rappels, si vous les activez, sont programmés sur le téléphone.",
          ],
          [
            "Livery Lanes 1.0.0 (iPhone, Android)",
            "Rien, comme pour Amber Drawers 1.0.1.",
            "Votre progression, vos scores et vos paramètres. Les rappels, si vous les activez, sont programmés sur le téléphone.",
          ],
          [
            "Chasework 1.0.0 (iPhone, Android)",
            "Rien, comme pour Amber Drawers 1.0.1.",
            "Votre progression, vos scores et vos paramètres. Les rappels, si vous les activez, sont programmés sur le téléphone.",
          ],
          [
            "Ringline 1.0.0 (iPhone, Android)",
            "Rien, comme pour Amber Drawers 1.0.1.",
            "Votre progression, vos scores et vos paramètres. Les rappels, si vous les activez, sont programmés sur le téléphone.",
          ],
          [
            "Corbel 1.0.0 et 1.0.1 (iPhone, Android)",
            "Rien, comme pour Amber Drawers 1.0.1.",
            "Votre progression, vos scores et vos paramètres. Les rappels, si vous les activez, sont programmés sur le téléphone.",
          ],
          [
            "Amber Drawers, Livery Lanes, Chasework, Ringline et Corbel 2.0.0 (iPhone, Android)",
            "Des rapports de plantage et des statistiques de jeu par Google, et des publicités par Google et Unity; aucune connexion et aucun serveur Awesoon. Les rapports de plantage (Firebase Crashlytics) partent de tous les joueurs jusqu'à ce que vous désactiviez « Share crash reports and play stats » dans Settings. Les statistiques de jeu (Google Analytics for Firebase) viennent seulement des joueurs de 18 ans et plus ou qui n'ont pas donné leur âge : dans l'Espace économique européen, au Royaume-Uni et en Suisse, seulement si vous dites oui dans le formulaire de consentement de Google, et ailleurs jusqu'à ce que vous désactiviez ce même interrupteur. Les publicités viennent de Google AdMob et d'Unity Ads, comme décrit plus bas.",
            "Votre progression, vos scores, vos paramètres et votre groupe d'âge. Les rappels, si vous les activez, sont programmés sur le téléphone.",
          ],
          [
            "Putt Run 1.0.0 (iPhone, Android)",
            "Des publicités par Unity Ads, uniquement pour les joueurs qui disent avoir 13 ans ou plus; aucune connexion, aucun rapport de plantage, aucune statistique de jeu et aucun serveur Awesoon. Les joueurs de moins de 13 ans ne reçoivent aucune publicité, et aucun logiciel de publicité, de consentement ou de suivi ne démarre pour eux.",
            "Votre progression, vos scores, vos réglages et votre tranche d'âge (moins de 13 ans, 13 à 17 ans, ou 18 ans et plus). Putt Run demande une fois votre mois et votre année de naissance et ne garde que la tranche d'âge, jamais la date, et ne l'envoie jamais.",
          ],
          [
            "Tower Draft 2.0.0 (iPhone, iPad, Android)",
            "Rien. Cette version n'a ni connexion, ni serveur, ni outil d'analyse, ni logiciel publicitaire. Lorsque vous touchez Confidentialité ou Mise à jour, votre téléphone ouvre notre site Web dans son navigateur.",
            "Votre progression, votre ville, vos bâtisseurs, vos pièces, vos paramètres et votre groupe d'âge. Les rappels sont programmés sur le téléphone. Les jeux Awesoon installés sur le même téléphone peuvent partager le dossier de votre ville.",
          ],
          [
            "Tower Draft 2.1 et versions ultérieures (prévue)",
            "Si vous choisissez un Multiverse ID : les détails de votre compte, une sauvegarde de votre ville et de votre progression, votre liste d'amis et vos codes d'ami, les blocages et les signalements, ainsi que les registres techniques énumérés ci-dessous.",
            "Tout ce qui se trouve dans votre ville reste sur votre téléphone. Sans Multiverse ID, rien ne change par rapport à la version 2.0.0.",
          ],
          [
            "Tower Draft 2.2 et versions ultérieures (prévue)",
            "Si votre ville figure sur la carte du Multiverse : une copie vérifiée, en lecture seule, des données de construction de votre ville que les visiteurs peuvent voir, ainsi que les tampons du livre d'or que vos amis laissent.",
            "Votre propre ville et tout son historique.",
          ],
          [
            "Versions ultérieures de Tower Draft (prévue)",
            "Les tâches d'entraide entre villes. Les publicités de Google AdMob, Google Analytics for Firebase après qu'un adulte a dit oui, et les achats par l'App Store ou Google Play, chacun seulement dans une version qui l'inclut.",
            "Comme ci-dessus.",
          ],
          [
            "Version d'essai Web de Tower Draft (navigateur)",
            "Rien. Votre ville est enregistrée seulement dans ce navigateur.",
            "Votre progression dans ce navigateur.",
          ],
        ],
      },
      after: [
        "Apple et Google peuvent sauvegarder votre téléphone, y compris les fichiers de jeu, dans votre propre compte iCloud ou Google. Ces sauvegardes vous appartiennent et suivent les politiques d'Apple et de Google; nous ne les recevons pas.",
      ],
    },
    {
      id: 'collect',
      h: "Ce que nous recueillons et d'où cela provient",
      p: [
        "Sur votre téléphone seulement. Votre progression, votre ville, vos paramètres et votre groupe d'âge restent sur votre téléphone, sauf si vous utilisez une fonction qui a besoin de notre serveur. Nous ne les recevons pas.",
        "La question sur l'âge. Le jeu vous demande votre âge une seule fois, sans rien remplir à votre place. Il ne garde qu'un groupe d'âge, jamais votre date de naissance. Nous utilisons ce groupe pour décider des fonctions et du type de publicités que vous recevez. Sur iPhone, un jeu peut aussi demander votre tranche d'âge à Apple. Certains jeux ne posent pas la question de l'âge, et un joueur qui n'a pas donné son âge est traité comme un adulte pour la publicité et les statistiques de jeu. Un joueur qui indique à un jeu qu'il a moins de 18 ans reçoit les réglages de son groupe d'âge.",
        "Multiverse ID. Vous vous connectez avec Apple ou Google. Nous recevons d'eux un code de connexion qui vous est propre, une adresse courriel (ou une adresse relais d'Apple si vous choisissez Masquer mon adresse courriel) et votre nom si votre compte le communique. Nous ne voyons jamais votre mot de passe Apple ou Google. Avec votre ID, nous conservons votre nom affiché, votre groupe d'âge, votre liste d'amis, les jeux Awesoon auxquels vous jouez, votre progression, votre ville, vos pièces et vos objets dans chaque jeu, vos offres de terrain et vos titres de propriété, ainsi que les registres de vos achats.",
        "La carte, les visites, les tampons et les tâches d'entraide. Lorsque votre ville figure sur la carte, nous conservons les données de construction de votre ville (ses bâtiments, ses routes, sa forme et son rang) et le nom de la ville tiré de la liste de mots du jeu. Nous conservons les tampons que vous envoyez et recevez, les tâches d'entraide que vous acceptez ou demandez, et le moment des visites.",
        "Registres de sécurité. Les signalements que vous faites ou qui vous concernent, les blocages, le contenu signalé, nos décisions et tout appel.",
        "Registres techniques. Lorsque vous vous connectez : le type d'appareil, son système et la version de l'application, votre adresse IP, les détails des plantages que notre serveur voit, et les choix que vous avez faits sur les écrans de consentement.",
        "Publicité, dans les versions qui en contiennent. Le logiciel de Google AdMob recueille l'identifiant publicitaire de votre appareil (lorsque c'est permis), l'adresse IP, des détails sur l'appareil comme le modèle, la version du système et la langue, ainsi que vos interactions avec les publicités. Dans les versions 2.0.0 d'Amber Drawers, Livery Lanes, Chasework, Ringline et Corbel, Unity Ads présente les publicités plein écran. Son logiciel recueille les mêmes types de données, un identifiant qu'Unity donne au jeu installé, votre position approximative d'après votre adresse IP et le bon fonctionnement de ses publicités sur votre appareil.",
        "Statistiques de jeu, dans les versions qui en contiennent, seulement auprès des joueurs de 18 ans et plus ou qui n'ont pas donné leur âge. Google Analytics for Firebase recueille quand vous ouvrez le jeu et y jouez, des scores et des temps de jeu arrondis, le modèle de l'appareil, la version du système et de l'application, votre emplacement approximatif d'après votre adresse IP, et un identifiant d'instance de l'application. Il ne recueille jamais votre identifiant publicitaire, et ces données ne sont ni liées à votre Multiverse ID ni utilisées pour la publicité. Dans l'Espace économique européen, au Royaume-Uni et en Suisse, il ne fonctionne que si vous dites oui dans le formulaire de consentement de Google, et vous pouvez changer cette réponse dans Settings, Ad choices. Ailleurs, il fonctionne jusqu'à ce que vous désactiviez « Share crash reports and play stats » dans Settings.",
        "Rapports de plantage, dans les versions qui en contiennent, auprès de tous les joueurs. Firebase Crashlytics recueille ce qui s'est mal passé lorsque le jeu plante ou rencontre une erreur, le modèle de l'appareil, la version du système et de l'application, et un identifiant d'installation. Les messages d'erreur sont raccourcis et tout ce qui pourrait vous identifier en est retiré. « Share crash reports and play stats » dans Settings désactive ensemble les rapports de plantage et les statistiques de jeu.",
        "Achats. L'App Store ou Google Play perçoit le paiement. Nous recevons le reçu de la boutique et ce que vous avez acheté, jamais les détails de votre carte.",
        "Messages qui nous sont adressés et inscriptions. Les courriels que vous envoyez au soutien et, si vous avez 16 ans ou plus et cochez la case sur notre site Web, votre adresse courriel pour un courriel de lancement.",
        "Registres d'entraînement, seulement auprès des joueurs de 18 ans et plus situés hors de l'Espace économique européen, du Royaume-Uni et de la Suisse qui disent oui. Des registres de votre façon de jouer, utilisés pour entraîner les propres modèles d'Awesoon.",
      ],
    },
    {
      id: 'use',
      h: "Comment nous les utilisons, et nos motifs juridiques",
      p: [
        "Pour faire fonctionner les jeux et les fonctions que vous choisissez, comme votre Multiverse ID, la sauvegarde, les amis, la carte, les tampons et les tâches d'entraide. Motif juridique : notre entente avec vous.",
        "Pour assurer la sécurité des joueurs, traiter les signalements et les appels, prévenir la tricherie, la fraude et les faux comptes, sécuriser nos systèmes et corriger les problèmes. Motif juridique : notre intérêt légitime à offrir un service sûr et fonctionnel, et nos obligations légales.",
        "Pour présenter des publicités. Les joueurs de moins de 13 ans reçoivent uniquement des publicités adaptées aux enfants, et les joueurs de 13 à 17 ans des publicités non personnalisées. Pour les joueurs de 18 ans et plus, et ceux qui n'ont pas donné leur âge, dans l'Espace économique européen, au Royaume-Uni et en Suisse, le formulaire de consentement de Google demande d'abord, et les publicités personnalisées exigent votre oui. Sur iPhone, les publicités personnalisées exigent aussi votre oui à la demande de suivi d'Apple. Sur Android hors de ces régions, les publicités sont personnalisées sauf si vous vous y opposez : dans les États américains dotés d'une loi sur la vie privée, dans Settings, Ad choices du jeu, et partout, avec la personnalisation des publicités ou votre identifiant publicitaire dans les paramètres de votre téléphone. Les publicités non personnalisées reposent sur notre intérêt légitime à financer des jeux gratuits. Les publicités d'Unity ne sont jamais personnalisées. Nous n'en présentons pas aux joueurs qui ont dit à un jeu avoir moins de 13 ans, ni sur les téléphones réglés sur l'Espace économique européen, le Royaume-Uni ou la Suisse. Les publicités personnalisées reposent sur votre consentement lorsque la loi l'exige, et vous pouvez le retirer en tout temps.",
        "Pour corriger et améliorer les jeux. Les rapports de plantage reposent sur notre intérêt légitime à offrir des jeux qui fonctionnent. Les statistiques de jeu reposent sur votre consentement dans l'Espace économique européen, au Royaume-Uni et en Suisse, et ailleurs sur notre intérêt légitime à améliorer les jeux. « Share crash reports and play stats » dans Settings désactive les deux. L'entraînement des propres modèles d'Awesoon repose sur votre consentement, demandé séparément. Les modèles servent uniquement aux jeux Awesoon et à notre moteur de jeu.",
        "Pour créer des données dépersonnalisées et agrégées et des villes créées par le moteur, et pour les vendre ou en concéder une licence, comme expliqué ci-dessous. Motif juridique : notre intérêt légitime; lorsque la loi exige un consentement, nous le demandons d'abord.",
        "Pour vous écrire au sujet de votre compte, d'une modification de ces conditions ou de cette politique, ou, si vous l'avez demandé, pour le courriel de lancement. Motif juridique : notre entente avec vous ou votre consentement.",
        "Pour respecter nos obligations légales, faire appliquer nos conditions, protéger nos droits et ceux d'autrui, et dans le cadre d'une vente ou d'une fusion de notre entreprise.",
        "Si nous voulons utiliser vos données à une nouvelle fin, nous vous en informons d'abord et, lorsque la loi l'exige, nous vous demandons de nouveau votre consentement. Chaque consentement est distinct et facultatif. Dire non ne vous empêche jamais de jouer, et retirer votre consentement est aussi simple que de le donner.",
      ],
    },
    {
      id: 'share',
      h: "À qui nous les communiquons",
      p: [
        "Aux autres joueurs. Seulement ce qu'une fonction affiche : vos amis voient votre nom affiché et les jeux Awesoon auxquels vous jouez tous les deux; les visiteurs de la carte voient les données de construction de votre ville et son nom tiré de la liste de mots, jamais votre nom de joueur, votre adresse courriel ni votre compte; le propriétaire d'une ville voit les tampons que vous laissez.",
        "Aux entreprises qui exploitent notre service pour nous, comme Supabase (notre serveur et la connexion), Apple et Google (connexion, boutiques, reçus et rappels), et aux entreprises qui hébergent les courriels ou aident à examiner le contenu signalé. Nos contrats ne leur permettent d'utiliser les données que pour travailler pour nous.",
        "Aux partenaires de publicité et d'analyse, dans les versions qui les utilisent : Google AdMob, Unity Ads (Unity Technologies) et Google Analytics for Firebase. Google utilise les données selon sa propre politique, à policies.google.com/privacy, et Unity selon la sienne, à unity.com/legal/game-player-and-app-user-privacy-policy.",
        "Aux acheteurs et aux titulaires de licence de données dépersonnalisées et agrégées et de villes créées par le moteur. Voir la section suivante.",
        "Aux autorités et à d'autres personnes lorsque la loi l'exige, pour protéger la sécurité d'une personne ou pour défendre nos droits. Nous signalons le matériel d'abus pédosexuel aux autorités lorsque la loi l'exige.",
        "À un acheteur ou à un successeur, si Awesoon ou une partie de l'entreprise est vendue, fusionnée ou réorganisée. Nous vous en informons avant que vos renseignements personnels passent sous une autre politique.",
        "Les données provenant de Se connecter avec Apple, et les données de tranche d'âge provenant d'Apple ou de Google, ne sont jamais transmises à des entreprises de publicité, à des courtiers en données ni à des revendeurs.",
      ],
    },
    {
      id: 'do-not-sell-or-share',
      h: "Vente et partage, et votre droit de vous y opposer",
      p: [
        "Ce que nous vendons contre de l'argent. Des villes que notre moteur de jeu crée à partir des règles du jeu et de valeurs de départ, et des données qui n'identifient plus personne : des totaux, des tendances et des décomptes sur la façon dont les joueurs utilisent les jeux, tirés des versions Android. Avant de vendre ces données ou d'en concéder une licence, nous prenons des mesures raisonnables pour qu'elles ne puissent pas être liées à vous ou à votre appareil. Nous nous engageons à les garder ainsi et à ne pas tenter d'identifier quiconque à partir de celles-ci, et chaque acheteur doit prendre le même engagement par écrit.",
        "Ce que certaines lois d'États qualifient de « vente » ou de « partage ». Dans les versions avec publicité, lorsqu'un joueur de 18 ans ou plus reçoit des publicités personnalisées (voir comment nous utilisons les données, plus haut), Google AdMob reçoit l'identifiant publicitaire et des données sur l'appareil pour choisir et mesurer les publicités d'une application à l'autre. La Californie qualifie cette pratique de « partage » à des fins de publicité comportementale intercontextuelle, et d'autres États américains parlent de « publicité ciblée » ou de « vente ». Les catégories de renseignements personnels en cause sont les identifiants (identifiant publicitaire, adresse IP), l'activité Internet (vos interactions avec les publicités) et les détails de l'appareil. Les destinataires sont des réseaux publicitaires.",
        "Les versions 2.0.0 d'Amber Drawers, Livery Lanes, Chasework, Ringline et Corbel intègrent Google AdMob et Unity Ads. Nous indiquons à Unity de ne pas personnaliser les publicités et que vous avez refusé la vente et le partage. À partir du jour où Google y diffuse des publicités, cela peut se produire pour les joueurs de 18 ans et plus qui reçoivent des publicités personnalisées. Aucun jeu Awesoon antérieur n'a diffusé de publicités réelles.",
        "Comment vous y opposer, en tout temps et sans compte : dans le jeu, ouvrez Settings, puis Ad choices (offert dans l'Espace économique européen, au Royaume-Uni, en Suisse et dans les États américains dotés d'une loi sur la vie privée), et modifiez-y vos choix; dites non à la demande de suivi d'Apple ou au formulaire de consentement de Google, ou désactivez Autoriser les demandes de suivi sur iPhone; désactivez la personnalisation des publicités ou supprimez votre identifiant publicitaire dans les paramètres de votre téléphone Android; ou écrivez-nous avec l'objet « Ne pas vendre ni partager mes renseignements personnels ». Après votre opposition, nous attendons au moins 12 mois avant de vous le redemander.",
        "Moins de 18 ans. Nous ne vendons ni ne partageons les renseignements personnels des joueurs dont nous savons qu'ils ont moins de 18 ans, et ceux-ci ne reçoivent jamais de publicités personnalisées ni de demande de suivi. Les joueurs de moins de 13 ans reçoivent uniquement des publicités adaptées aux enfants, sans identifiant publicitaire.",
        "Renseignements sensibles. Les seuls renseignements personnels sensibles que nous détenons sont ceux de la connexion à votre compte, et nous les utilisons uniquement pour vous connecter et protéger votre compte.",
      ],
    },
    {
      id: 'children',
      h: "Enfants et groupes d'âge",
      p: [
        "Amber Drawers, Livery Lanes, Chasework, Ringline et Corbel sont conçus pour les joueurs de 13 ans et plus. Ils ne s'adressent pas aux enfants de moins de 13 ans. Vous pouvez jouer à chaque jeu en entier sans compte.",
        "Putt Run est conçu pour tout le monde, y compris les enfants. Si vous indiquez à Putt Run que vous avez moins de 13 ans, il n'affiche aucune publicité et ne démarre aucun logiciel de publicité, de consentement ou de suivi, et rien vous concernant ne quitte votre téléphone. Vous avez quand même le jeu complet.",
        "Si un joueur a dit à une version antérieure d'un jeu qu'il a moins de 13 ans, nous gardons cette réponse sur le téléphone et continuons de le protéger. Les joueurs de moins de 13 ans gardent tout sur leur téléphone, sauf les rapports de plantage et les demandes de publicités adaptées aux enfants décrits plus haut. Ils ne peuvent pas créer de Multiverse ID, ajouter des amis, apparaître sur la carte sous leur nom, envoyer des tampons ni participer à des tâches d'entraide. Les rappels sont programmés sur le téléphone seulement. Dans les versions avec publicité, ils reçoivent uniquement des publicités adaptées aux enfants, sans identifiant publicitaire.",
        "Un Multiverse ID n'est offert qu'à partir de l'âge du consentement numérique de votre lieu de résidence : 13 ans aux États-Unis et au Royaume-Uni, 14 ans au Canada, en Italie et en Espagne, 15 ans en France, 16 ans dans de nombreux autres pays et partout où nous n'en sommes pas certains, et 18 ans en Inde. Nous nous fions au pays de votre boutique d'applications. Nous ne demandons pas à un parent de consentir à la place d'un joueur plus jeune.",
        "Chaque Multiverse ID est associé à un seul groupe d'âge : 13 à 15 ans, 16 à 17 ans, ou 18 ans et plus. Les amis, les voisins, les visites, les offres et les tâches d'entraide proviennent seulement de joueurs du même groupe d'âge. Un joueur passe au groupe supérieur à son anniversaire, et ne redescend jamais.",
        "Si nous apprenons qu'un joueur n'ayant pas l'âge du consentement possède un Multiverse ID, nous le supprimons. Un parent ou un tuteur peut nous écrire pour demander ce que nous détenons au sujet de son enfant, ou pour le faire supprimer.",
      ],
    },
    {
      id: 'retention',
      h: "Combien de temps nous les conservons",
      table: {
        head: ["Quoi", "Durée"],
        rows: [
          ["Données sur votre téléphone", "Jusqu'à ce que vous les effaciez dans Paramètres ou supprimiez le jeu."],
          ["Compte Multiverse ID, amis, progression, sauvegarde de la ville, pièces et objets", "Jusqu'à ce que vous supprimiez votre Multiverse ID."],
          ["Copie de votre ville sur la carte", "Jusqu'à ce que vous retiriez votre ville de la carte ou supprimiez votre ID. Toutes les copies que nous avons diffusées sont supprimées."],
          ["Tampons du livre d'or", "Tant qu'ils font partie des 20 derniers qu'une ville affiche, puis ils sont supprimés. Un tampon masqué, et tous les tampons d'un joueur qui supprime son ID, sont aussi supprimés."],
          ["Signalements, blocages et décisions de modération", "Un an après la clôture de la décision ou de l'appel."],
          ["Registres de connexion et adresses IP", "30 jours."],
          ["Registres de consentement", "2 ans après que vous avez remplacé votre choix."],
          ["Analyse, au niveau de l'utilisateur", "2 mois. Les rapports sommaires sont conservés."],
          ["Rapports de plantage", "90 jours."],
          ["Registres d'entraînement", "Jusqu'à 18 mois. Retirer votre consentement arrête la collecte et supprime vos registres dans un délai de 30 jours."],
          ["Courriels au soutien", "12 mois après notre dernière réponse."],
          ["Inscription au courriel de lancement", "Jusqu'à 30 jours après le courriel de lancement."],
          ["Registres d'achats et registres fiscaux", "Aussi longtemps que la loi l'exige."],
        ],
      },
      after: [
        "Les données supprimées disparaissent de nos sauvegardes dans un délai de 30 jours. Les données dépersonnalisées et agrégées et les villes créées par le moteur ne sont pas des renseignements personnels et peuvent être conservées et utilisées sans limite de temps.",
      ],
    },
    {
      id: 'delete',
      h: "Supprimer vos données",
      p: [
        "Sur votre téléphone : Paramètres, puis Effacer les données de Tower Draft. Supprimer le jeu retire aussi ce qu'il a enregistré sur le téléphone.",
        "Votre Multiverse ID : dans n'importe quel jeu Awesoon, Paramètres, Multiverse ID, Supprimer mon Multiverse ID, ou écrivez-nous. Cela supprime votre ID et tout ce qui y est enregistré dans l'ensemble des jeux Awesoon dans un délai de 30 jours, y compris la copie de votre ville sur la carte et vos tampons. La progression enregistrée sur votre téléphone reste, et le jeu continue de fonctionner sans ID.",
        "Nous pouvons conserver ce que la loi nous oblige à conserver, ou ce dont nous avons besoin pour traiter un signalement, un appel ou une réclamation juridique en cours, aussi longtemps que cela dure.",
      ],
    },
    {
      id: 'where',
      h: "Où vos données sont conservées et comment nous les protégeons",
      p: [
        "Les données du Multiverse ID seront conservées sur des serveurs exploités pour nous par Supabase, en vertu d'une entente de traitement des données signée avant la sortie de la première version comportant un Multiverse ID. Nous indiquerons sur cette page, avant ce moment, le pays où elles sont conservées. Google peut traiter les données de publicité et d'analyse aux États-Unis et dans d'autres pays. Lorsque des données quittent votre pays, nous utilisons les mesures de protection exigées par la loi, comme des contrats.",
        "Lorsqu'une version utilise notre serveur, nous appliquons des mesures de protection raisonnables : connexion par Apple ou Google sans conservation de mots de passe, chiffrement en transit, accès limité du personnel, et un stockage chiffré distinct pour les registres d'entraînement, avec une clé par joueur qui est supprimée lorsque vous supprimez votre ID. Aucun système n'est parfaitement sûr, et nous ne pouvons pas promettre que les données ne feront jamais l'objet d'un accès non autorisé. Si une atteinte crée un risque réel de préjudice grave pour vous, nous vous en informons, ainsi que les organismes de réglementation que la loi désigne.",
      ],
    },
    {
      id: 'rights',
      h: "Vos droits",
      p: [
        "Où que vous viviez, vous pouvez nous demander une copie des renseignements personnels que nous détenons à votre sujet, nous demander de les corriger ou de les supprimer, et retirer tout consentement que vous avez donné.",
        "Espace économique européen, Royaume-Uni et Suisse. Vous pouvez aussi vous opposer à l'utilisation de vos données ou la limiter, en transférer une copie à un autre service, et porter plainte auprès de votre autorité de protection des données. Vous pouvez vous opposer en tout temps à l'utilisation de vos données à des fins de prospection, y compris au profilage lié à celle-ci, et nous cessons alors cette utilisation.",
        "Californie. Vous pouvez demander quels renseignements personnels nous recueillons, utilisons, communiquons, vendons ou partageons, et nous demander de les supprimer ou de les corriger. Vous pouvez vous opposer à leur vente ou à leur partage comme expliqué ci-dessus. Une personne que vous autorisez peut faire une demande en votre nom.",
        "Autres États américains, dont la Virginie, le Colorado, le Connecticut et le Texas. Lorsque leurs lois s'appliquent, vous pouvez accéder à vos données, les corriger, les supprimer et en obtenir une copie, et vous opposer à la publicité ciblée, à la vente et au profilage. Si nous refusons une demande, vous pouvez faire appel en répondant à notre réponse, et si nous refusons toujours, vous pouvez communiquer avec le procureur général de votre État.",
        "Canada. Vous pouvez accéder à vos renseignements et les corriger, retirer votre consentement, et porter plainte auprès du Commissariat à la protection de la vie privée du Canada, du Commissaire à l'information et à la protection de la vie privée de la Colombie-Britannique ou de la Commission d'accès à l'information du Québec.",
        "Brésil et autres endroits. Vous avez les droits que vous accorde votre loi locale.",
        "Pour exercer un droit, faites la suppression dans l'application ou écrivez-nous. Nous vérifions que la demande vient de vous, généralement en vous demandant de la confirmer à partir de votre Multiverse ID ou de l'adresse courriel qu'il utilise. Nous répondons dans le délai fixé par votre loi locale. Nous ne vous traitons pas différemment parce que vous exercez vos droits.",
      ],
    },
    {
      id: 'limits',
      h: "Limites prévues dans nos conditions",
      p: [
        "Nos conditions pour ces jeux précisent l'étendue de notre responsabilité, y compris à l'égard du contenu des autres joueurs. Rien dans nos conditions ne limite les droits que vous accordent les lois sur la protection des renseignements personnels.",
      ],
    },
    {
      id: 'changes',
      h: "Modifications de cette politique",
      p: [
        "Nous publions chaque nouvelle version ici avec une nouvelle date avant la sortie de la version du jeu qui la nécessite. Pour un changement important, nous vous en informons aussi dans les jeux. Une nouvelle utilisation de vos données s'accompagne d'un nouvel avis et, lorsque la loi l'exige, d'un nouveau choix. Chaque version antérieure qui s'est appliquée à un jeu sorti reste publiée. Jusqu'à présent, il s'agit de la version 1; les versions 2 à 4 ne se sont jamais appliquées à un jeu sorti.",
      ],
    },
  ],
  links: [
    { href: '/games/terms', label: "Conditions pour ces jeux" },
    { href: '/games/tower-draft/rules', label: "Règles du jeu Tower Draft" },
    { href: '/games/privacy/v1', label: "Version 1 de cette politique" },
  ],
}

export const gamesTerms: LegalDoc = {
  title: "Conditions de service, jeux Awesoon et Multiverse ID",
  updated: "Version 3. En vigueur le 23 novembre 2026. Elle remplace la version 1, qui reste publiée.",
  lead: "La version courte. Les conditions complètes ci-dessous l'emportent.",
  short: [
    "Vous pouvez jouer à chaque jeu sans compte. Un Multiverse ID est facultatif.",
    "Jouez franc jeu et soyez aimable. Les règles du jeu précisent ce qui entraîne l'exclusion d'un joueur, et vous pouvez faire appel.",
    "Les pièces, les lots, les titres de propriété et les autres objets de jeu sont une licence d'utilisation dans le jeu. Ils n'ont aucune valeur monétaire, ne vous appartiennent pas et ne peuvent pas être vendus contre de l'argent réel.",
    "Les achats passent par l'App Store ou Google Play. Ils sont définitifs, sauf lorsque la boutique ou la loi de votre lieu de résidence vous accorde un remboursement.",
    "Les jeux sont fournis tels quels, et notre responsabilité est limitée dans la mesure permise par la loi. La loi de votre lieu de résidence peut vous accorder des droits que ces conditions ne peuvent pas vous retirer.",
  ],
  note: "S'applique à chaque jeu Awesoon, à la version d'essai Web de Tower Draft et au Multiverse ID. La politique de confidentialité explique comment nous traitons les données; elle ne fait pas partie de ces conditions.",
  sections: [
    {
      id: 'agreement',
      h: "Qui nous sommes et la présente entente",
      p: [
        "Ces conditions constituent une entente entre vous et Awesoon Technologies Inc., une société de la Colombie-Britannique, au Canada (BC1381961), qui exerce ses activités sous le nom d'Awesoon Technologies (« nous »). En jouant à un jeu ou en utilisant un Multiverse ID, vous les acceptez. Les règles de chaque jeu, comme les règles du jeu Tower Draft, font partie de ces conditions.",
        "Si vous n'avez pas atteint l'âge de la majorité dans votre lieu de résidence, un parent ou un tuteur devrait lire ces conditions avec vous.",
      ],
    },
    {
      id: 'licence',
      h: "Votre licence",
      p: [
        "Les jeux font l'objet d'une licence; ils ne sont pas vendus. Nous vous accordons une licence personnelle, limitée, non exclusive, non transférable et révocable pour utiliser chaque jeu sur des appareils qui vous appartiennent ou que vous contrôlez, pour votre propre usage. Vous ne pouvez pas copier, vendre, louer, redistribuer un jeu ni en concéder une sous-licence, le désassembler pour accéder à son code, ni utiliser des robots, des scripts ou des versions modifiées. Nous et nos concédants de licence conservons tous les droits que nous ne vous accordons pas ici.",
        "Le contrat de licence standard d'Apple s'applique aussi aux jeux que vous obtenez dans l'App Store. Lorsque ce contrat et ces conditions diffèrent pour un jeu provenant de l'App Store, le contrat d'Apple l'emporte.",
      ],
    },
    {
      id: 'id',
      h: "Votre Multiverse ID",
      p: [
        "Un Multiverse ID est facultatif et n'est offert qu'à partir de l'âge du consentement numérique de votre lieu de résidence, comme l'explique la politique de confidentialité. Vous protégez votre connexion Apple ou Google et êtes responsable de ce qui se passe sous votre ID. Une personne, un ID. Vous ne pouvez pas vendre, partager ni transférer votre ID. Vous pouvez le supprimer en tout temps dans les Paramètres de n'importe quel jeu ou en nous écrivant.",
      ],
    },
    {
      id: 'conduct',
      h: "Règles pour tous",
      p: [
        "Ces règles s'appliquent à chaque joueur, quel que soit son âge. N'utilisez pas les jeux pour : enfreindre la loi; harceler, menacer, intimider ou blesser quiconque; partager du contenu sexuel ou tout contenu qui sexualise un mineur; encourager le suicide, l'automutilation ou les troubles alimentaires; partager les renseignements personnels de quiconque; envoyer du pourriel ou frauder; ou vous faire passer pour quelqu'un d'autre, y compris pour nous.",
        "Ne trichez pas, n'exploitez pas de bogues, n'utilisez pas de robots ni de comptes supplémentaires, et n'achetez, ne vendez ni n'échangez de comptes, de villes, de pièces ou d'objets contre de l'argent réel ou quoi que ce soit à l'extérieur du jeu. Les règles de chaque jeu ajoutent les détails propres à ce jeu.",
      ],
    },
    {
      id: 'items',
      h: "Pièces, lots, titres de propriété et autres objets de jeu",
      p: [
        "Les pièces, les lots, les titres de propriété, les bâtiments, les apparences et tous les autres objets de jeu font partie du jeu. Que vous les gagniez ou les obteniez par un achat, vous recevez seulement une licence limitée et révocable pour les utiliser dans nos jeux. Ils ne vous appartiennent pas, n'ont aucune valeur monétaire et ne peuvent pas être échangés contre de l'argent, vendus ni transférés en dehors des fonctions offertes par le jeu. Les pièces que vous achetez ne sont jamais échangées entre joueurs.",
        "Nous pouvons modifier, rééquilibrer, limiter ou retirer des objets de jeu, des prix en pièces et des fonctions, par exemple pour corriger un bogue, préserver l'équité du jeu ou respecter la loi. Nous pouvons retenir ou annuler des objets ou des résultats obtenus en enfreignant ces conditions. Les règles visant les villes inactives et les lots vides se trouvent dans les règles de chaque jeu et ne s'appliquent jamais à ce que vous avez payé ou construit.",
        "Rien dans nos jeux ne constitue une vente réelle, un produit financier ou un conseil financier, et vous ne pouvez pas y gagner d'argent réel.",
      ],
    },
    {
      id: 'purchases',
      h: "Achats et remboursements",
      p: [
        "Les achats se font par l'App Store ou Google Play, selon leurs conditions, et ce sont eux qui perçoivent le paiement. Les prix sont affichés dans la boutique avant l'achat. Tous les achats sont définitifs et non remboursables, sauf dans la mesure où le processus de remboursement de la boutique ou la loi de votre lieu de résidence l'exige. Pour demander un remboursement, utilisez le processus de la boutique.",
        "Si vous êtes un consommateur de l'Union européenne ou du Royaume-Uni, vous pourriez avoir le droit d'annuler un achat dans les 14 jours. Pour les objets numériques livrés immédiatement, ce droit peut prendre fin au début de la livraison, si vous l'avez accepté au moment de l'achat. Ces conditions ne vous retirent aucun droit que cette loi vous accorde.",
      ],
    },
    {
      id: 'content',
      h: "Ce que vous créez dans les jeux",
      p: [
        "Vos villes, vos constructions, vos tampons et tout ce que vous créez dans les jeux restent à vous, dans la mesure où ils vous appartiennent au départ. Vous nous accordez une licence mondiale, non exclusive et libre de redevances pour les héberger, les copier, les afficher, les adapter et les partager dans nos jeux et nos pages, y compris pour montrer votre ville aux visiteurs sur la carte du Multiverse, et pour en tirer des villes créées par le moteur et des données dépersonnalisées, aussi longtemps qu'ils se trouvent dans le service et, pour les données dépersonnalisées et les villes créées par le moteur, sans limite de temps. Les noms de ville proviennent de la liste de mots du jeu.",
      ],
    },
    {
      id: 'others',
      h: "Les autres joueurs",
      p: [
        "Les autres joueurs sont responsables de ce qu'ils font et envoient. Nous ne vérifions pas tout à l'avance et, dans la mesure permise par la loi, nous ne sommes pas responsables du contenu ni de la conduite des autres joueurs. Utilisez Masquer, Bloquer et Signaler chaque fois que vous en avez besoin.",
      ],
    },
    {
      id: 'enforcement',
      h: "Signalements, retraits et appels",
      p: [
        "Nous pouvons retirer du contenu, limiter des fonctions, ou suspendre ou fermer un Multiverse ID qui enfreint ces conditions, les règles du jeu ou la loi. Lorsque nous le faisons, nous vous indiquons ce que nous avons fait et pourquoi, sauf si la loi ou la sécurité d'une personne l'empêche. Vous pouvez faire appel une fois, comme l'expliquent les règles du jeu. Nous signalons le contenu illégal aux autorités lorsque la loi l'exige.",
      ],
    },
    {
      id: 'changes-to-games',
      h: "Modifications des jeux et fin du service",
      p: [
        "Nous pouvons modifier, mettre à jour ou arrêter tout jeu, toute fonction ou tout serveur en tout temps. Si nous mettons fin au service Multiverse ID ou aux fonctions en ligne d'un jeu, nous donnons un préavis d'au moins 30 jours dans les jeux, et les jeux continuent de fonctionner sur votre téléphone autant qu'ils le peuvent sans serveur.",
        "Vous pouvez cesser en tout temps en supprimant les jeux et votre Multiverse ID. Lorsque votre ID est fermé, votre licence sur ses objets de jeu prend fin et ceux-ci sont supprimés, sauf lorsque la loi vous accorde un recours.",
      ],
    },
    {
      id: 'as-is',
      h: "Aucune garantie",
      p: [
        "DANS TOUTE LA MESURE PERMISE PAR LA LOI, CHAQUE JEU, LE MULTIVERSE ID, LA CARTE ET CHAQUE FONCTION SONT FOURNIS « TELS QUELS » ET « SELON LEUR DISPONIBILITÉ », SANS GARANTIE D'AUCUNE SORTE, Y COMPRIS TOUTE GARANTIE IMPLICITE DE QUALITÉ MARCHANDE, D'ADÉQUATION À UN USAGE PARTICULIER OU D'ABSENCE DE CONTREFAÇON. Nous ne promettons pas qu'un jeu, un serveur ou une fonction sera toujours disponible ou exempt d'erreurs, ni que la progression ou les objets enregistrés ne seront jamais perdus.",
      ],
    },
    {
      id: 'liability',
      h: "Limitation de responsabilité",
      p: [
        "Si vous êtes un consommateur au Québec, cette section ne s'applique pas à vous.",
        "Dans toute la mesure permise par la loi, nous ne sommes pas responsables des pertes indirectes, accessoires, spéciales, consécutives ou punitives, ni de la perte de données, de progression, de pièces ou d'objets, découlant des jeux ou du Multiverse ID. Notre responsabilité totale envers vous pour l'ensemble des réclamations est limitée au plus élevé des montants suivants : ce que vous nous avez payé au cours des 12 mois précédant la réclamation, ou 50 dollars canadiens.",
        "Rien dans ces conditions ne limite ni n'exclut notre responsabilité en cas de décès ou de blessure causés par notre négligence, de fraude, de négligence grave ou de faute intentionnelle, ni aucun droit que vous accorde la loi sur la protection du consommateur de votre lieu de résidence et qui ne peut pas être limité, comme la Consumer Rights Act 2015 du Royaume-Uni, le droit de la consommation de l'Union européenne, l'Australian Consumer Law, la Business Practices and Consumer Protection Act de la Colombie-Britannique ou la Loi sur la protection du consommateur du Québec.",
      ],
    },
    {
      id: 'indemnity',
      h: "Votre responsabilité",
      p: [
        "Si vous êtes un consommateur au Québec, cette section ne s'applique pas à vous.",
        "Dans la mesure permise par la loi, si vous enfreignez ces conditions ou la loi, vous êtes responsable des réclamations et des coûts qui en découlent. Cela ne s'applique pas lorsque la loi sur la protection du consommateur de votre lieu de résidence ne le permet pas.",
      ],
    },
    {
      id: 'disputes',
      h: "Différends et droit applicable",
      p: [
        "Écrivez-nous d'abord; la plupart des problèmes se règlent ainsi. Ces conditions sont régies par les lois de la Colombie-Britannique et les lois fédérales du Canada qui s'y appliquent, et les tribunaux de la Colombie-Britannique peuvent entendre les différends. Si vous êtes un consommateur, vous conservez aussi la protection des lois impératives de votre lieu de résidence et pouvez intenter une action devant les tribunaux de votre région. Il n'y a ni arbitrage obligatoire ni renonciation aux recours collectifs.",
      ],
    },
    {
      id: 'stores',
      h: "Qui répond de quoi",
      p: [
        "Nous répondons des jeux, du Multiverse ID, du soutien, des réclamations qui s'y rapportent, de la propriété intellectuelle et de la protection des renseignements personnels. Apple et Google répondent du paiement, des remboursements et de la distribution par leurs boutiques, et ne sont pas responsables des jeux ni du soutien.",
      ],
    },
    {
      id: 'general',
      h: "Dispositions générales",
      p: [
        "Si une partie de ces conditions ne peut pas être appliquée, le reste continue de s'appliquer, et cette partie est appliquée dans la mesure permise par la loi. Si nous n'appliquons pas une condition immédiatement, nous pouvons toujours l'appliquer plus tard. Nous pouvons céder ces conditions à un acheteur ou à un successeur de notre entreprise. Nous ne sommes pas responsables des retards ou des manquements causés par des événements indépendants de notre volonté raisonnable. Ces conditions, les règles du jeu et le contrat de licence d'Apple, lorsqu'il s'applique, constituent l'entente complète au sujet des jeux.",
      ],
    },
    {
      id: 'changes',
      h: "Modifications de ces conditions",
      p: [
        "Nous pouvons modifier ces conditions lorsque les jeux, la loi ou nos services changent. Nous publions la nouvelle version ici et, avant qu'un changement qui vous touche entre en vigueur, nous donnons un préavis d'au moins 30 jours dans les jeux. Si vous n'acceptez pas un changement, vous pouvez cesser d'utiliser les jeux et supprimer votre Multiverse ID sans frais. Chaque version antérieure qui a été en vigueur reste publiée. Jusqu'à présent, il s'agit de la version 1.",
      ],
    },
  ],
  links: [
    { href: '/games/privacy', label: "Politique de confidentialité" },
    { href: '/games/tower-draft/rules', label: "Règles du jeu Tower Draft" },
    { href: '/games/terms/v1', label: "Version 1 de ces conditions" },
  ],
}

export const towerDraftRules: LegalDoc = {
  title: "Règles du jeu Tower Draft",
  updated: "En vigueur le 23 novembre 2026. Chaque règle s'applique à partir de la version du jeu qui comporte la fonction.",
  lead: "Ces règles gardent Tower Draft équitable et convivial. Elles font partie des conditions des jeux Awesoon.",
  short: [
    "Jouez franc jeu : pas de triche, de robots ni de comptes supplémentaires.",
    "Votre ville est affichée sous son nom tiré de la liste de mots, jamais sous votre nom.",
    "Seuls les amis et les voisins du même âge peuvent visiter, laisser un tampon ou aider.",
    "Les pièces et les lots sont des objets de jeu sans valeur monétaire.",
    "Masquer, Bloquer et Signaler figurent sur chaque carte. Vous pouvez faire appel de toute décision une fois.",
  ],
  sections: [
    {
      id: 'fair-play',
      h: "Franc jeu",
      p: [
        "Jouez au jeu tel qu'il est conçu. N'utilisez pas de tricheries, de robots, de scripts, d'applications modifiées ni de bogues pour obtenir des pièces, des lots, des rangs ou des résultats. N'utilisez pas de comptes supplémentaires, et ne demandez pas à d'autres de le faire, pour récolter des paies d'entraide, des tampons ou des offres. N'achetez, ne vendez ni n'échangez votre Multiverse ID, votre ville, vos pièces ou vos lots contre de l'argent réel ou quoi que ce soit à l'extérieur du jeu.",
        "Si vous trouvez un bogue qui donne un avantage injuste, signalez-le-nous à l'adresse ci-dessous. Le signaler ne vous est jamais reproché.",
      ],
    },
    {
      id: 'names',
      h: "Noms de ville et ce que voient les visiteurs",
      p: [
        "Votre ville reçoit son nom à partir de la liste de mots du jeu. Vous ne pouvez pas saisir un nom libre; personne ne peut donc mettre des renseignements personnels ou des mots grossiers dans un nom de ville.",
        "Lorsque votre ville figure sur la carte du Multiverse, les visiteurs voient une image en lecture seule de votre ville, tirée de ses données de construction : bâtiments, routes, forme et insigne de rang. Ils ne voient jamais votre nom de joueur, votre adresse courriel, votre compte Apple ou Google, ni l'endroit où vous vivez. La carte n'affiche aucun classement d'inconnus.",
        "Vous choisissez si votre ville figure sur la carte, et vous pouvez l'en retirer en tout temps. La retirer supprime toutes les copies que nous avons affichées.",
      ],
    },
    {
      id: 'visits',
      h: "Visites",
      p: [
        "Vos amis, et les voisins de la carte de votre groupe d'âge, peuvent visiter votre ville. Une visite permet seulement de regarder. Aucun visiteur ne peut construire, modifier ou prendre quoi que ce soit dans votre ville.",
      ],
    },
    {
      id: 'stamps',
      h: "Tampons du livre d'or",
      p: [
        "Un ami qui vous visite peut laisser l'un des 8 tampons prédéfinis. Il n'y a pas de texte. Les voisins qui ne sont pas vos amis ne peuvent pas laisser de tampon.",
        "Vous voyez les 20 derniers tampons. Chacun comporte Masquer et Signaler. Bloquer un joueur retire tous les tampons qu'il a laissés.",
      ],
    },
    {
      id: 'help-jobs',
      h: "Tâches d'entraide",
      p: [
        "Une ville peut demander un bâtisseur pour l'une de ses propres tâches. Un ami, ou un voisin du même groupe d'âge, peut prêter un bâtisseur inoccupé. Le jeu verse à l'aidant la paie normale de la tâche. La ville qui a fait la demande paie les matériaux comme d'habitude et renonce à la paie de cette tâche pour la terminer plus vite.",
        "Aucune pièce ne passe d'un joueur à l'autre, et les pièces achetées ne servent jamais à une tâche d'entraide. Il y a des limites quotidiennes, ainsi que des limites pour chaque paire de joueurs. Seuls vos amis et vos voisins voient le tableau des tâches de votre ville.",
      ],
    },
    {
      id: 'friends',
      h: "Amis",
      p: [
        "Vous ajoutez un ami seulement au moyen d'un lien d'invitation ou d'un code d'ami que vous partagez. Les deux personnes doivent accepter. Les amitiés ne sont possibles qu'au sein du même groupe d'âge; une demande entre groupes d'âge différents est donc refusée. Personne ne peut vous trouver en cherchant votre nom, et nous ne suggérons jamais d'inconnus.",
        "Vous pouvez retirer un ami en tout temps.",
      ],
    },
    {
      id: 'land',
      h: "Offres de terrain et villes inactives",
      p: [
        "Les offres de terrain proviennent seulement d'amis ou de voisins de votre groupe d'âge, et utilisent des pièces gagnées en jouant.",
        "Si une ville associée à un Multiverse ID n'a ni connexion ni synchronisation pendant 180 jours, un voisin peut acheter l'un de ses lots vides au prix affiché. Vous êtes averti à 150 et à 170 jours, et vous connecter remet le compteur à zéro. Les bâtiments, les apparences, les pièces achetées et les lots de départ ne sont jamais libérés. À votre retour, vous recevez un nouveau lot à côté de votre ville et des pièces gagnées d'une valeur égale au plus élevé du prix que vous aviez payé ou du prix de vente. Les villes sans Multiverse ID ne deviennent jamais inactives.",
      ],
    },
    {
      id: 'no-real-money',
      h: "Pas d'argent réel",
      p: [
        "Les pièces, les lots, les titres de propriété et les bâtiments sont des objets de jeu. Ils n'ont aucune valeur monétaire et ne vous appartiennent pas. Les rues, les villes et les citoyens sont inventés, et rien dans Tower Draft n'est un lieu réel, une transaction réelle ou un conseil financier. Vous ne pouvez pas gagner d'argent réel dans Tower Draft.",
      ],
    },
    {
      id: 'report-block',
      h: "Signaler et bloquer",
      p: [
        "Masquer, Bloquer et Signaler figurent sur chaque carte qui montre un autre joueur. Le blocage s'applique à tous les jeux Awesoon à la fois : ce joueur ne peut plus visiter votre ville, laisser de tampon, vous aider ni vous envoyer de demandes, et ses tampons sont retirés.",
        "Lorsque vous faites un signalement, vous recevez un accusé de réception. Une personne de notre équipe examine le signalement et vous informe du résultat.",
      ],
    },
    {
      id: 'removal',
      h: "Ce qui entraîne l'exclusion d'un joueur",
      p: [
        "Selon la gravité du manquement et s'il s'est déjà produit, nous pouvons vous donner un avertissement, masquer votre ville sur la carte, désactiver pour vous les visites, les tampons ou les tâches d'entraide, annuler des pièces ou des résultats, suspendre votre Multiverse ID, ou le fermer.",
        "Nous fermons immédiatement un ID, et avisons les autorités lorsque la loi l'exige, pour tout ce qui met un enfant en danger, les menaces de violence, la fraude, ou la vente de comptes, de villes ou d'objets contre de l'argent réel. Le jeu sur votre propre téléphone ne vous est jamais retiré; un ID fermé met seulement fin aux fonctions en ligne.",
        "Lorsque nous agissons, nous vous indiquons ce que nous avons fait, en vertu de quelle règle et pourquoi, sauf si la loi ou la sécurité d'une personne l'empêche.",
      ],
    },
    {
      id: 'appeals',
      h: "Appels",
      p: [
        "Vous pouvez faire appel de toute décision une fois, dans un délai de 6 mois, en répondant à notre avis ou en écrivant à l'adresse ci-dessous. Dites-nous ce que nous avons mal fait selon vous. Une personne qui n'a pas pris la première décision l'examine lorsque c'est possible, et nous vous informons du résultat et de ses motifs. Si nous avions tort, nous annulons ce que nous avons fait.",
        "Si vous vivez dans un endroit où la loi vous offre d'autres recours, comme un organisme de règlement extrajudiciaire dans l'Union européenne, vous les conservez.",
      ],
    },
    {
      id: 'rule-changes',
      h: "Modifications de ces règles",
      p: [
        "Nous pouvons modifier ces règles à mesure que le jeu évolue. Nous publions la nouvelle version ici et vous en informons dans le jeu avant qu'un changement qui vous touche s'applique.",
      ],
    },
  ],
  links: [
    { href: '/games/terms', label: "Conditions" },
    { href: '/games/privacy', label: "Politique de confidentialité" },
  ],
}

export const contact = {
  h: "Contact",
  email: "Courriel",
  officer: "Notre responsable de la protection des renseignements personnels lit chaque demande relative à la vie privée envoyée à cette adresse.",
}
