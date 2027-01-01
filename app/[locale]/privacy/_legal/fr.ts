import type { SiteLegalSet } from './types'

export const fr: SiteLegalSet = {
  privacy: {
    title: "Politique de confidentialité",
    updated: "En vigueur le 31 décembre 2026. Remplace la version du 29 décembre 2026.",
    lead: "Cette politique explique ce que le site Web d'Awesoon recueille, pourquoi, qui nous aide à le traiter, combien de temps nous le conservons, ainsi que les choix et les droits dont vous disposez.",
    sections: [
      {
        id: 'who',
        h: "1. Qui nous sommes et ce que couvre cette politique",
        p: [
          "Awesoon Technologies Inc. est une société de la Colombie-Britannique, au Canada (numéro d'enregistrement BC1381961), qui exerce ses activités sous le nom d'Awesoon. Dans cette politique, « nous » et « Awesoon » désignent cette société. Nous décidons de l'utilisation des renseignements personnels décrits ici; nous en sommes donc responsables.",
          "Cette politique couvre le site Web awesoontechnologies.com : le formulaire de contact et les demandes de bilan des systèmes, les courriels que vous envoyez à nos adresses awesoontechnologies.com, les listes d'attente d'Ownvane et de TapBody, ainsi que les témoins utilisés par le site.",
          "Elle ne couvre pas les jeux Awesoon, le Multiverse ID ni les pages Jeux de ce site. Ceux-ci ont leur propre [politique de confidentialité des jeux](/games/privacy). Le travail que nous réalisons pour un client est régi par l'entente écrite conclue pour ce travail.",
          "Nous avons rédigé cette politique en fonction des lois sur la protection des renseignements personnels qui s'appliquent à nous et à nos visiteurs, notamment la LPRPDE (PIPEDA) du Canada, la Loi 25 du Québec, le RGPD pour les visiteurs d'Europe et du Royaume-Uni, et le CCPA de la Californie.",
        ],
      },
      {
        id: 'collect',
        h: "2. Ce que nous recueillons",
        p: ["Lorsque vous envoyez le formulaire de contact ou demandez un bilan des systèmes, nous recueillons ce que vous saisissez :"],
        list: [
          "Votre nom, le nom de votre entreprise et votre adresse courriel professionnelle",
          "Votre numéro de téléphone, si vous le donnez",
          "Votre secteur d'activité et la taille de votre entreprise",
          "Les défis que vous choisissez, votre échéancier et votre fourchette de budget",
          "Votre message, si vous en écrivez un",
          "Votre langue, la page à partir de laquelle vous l'avez envoyé, et l'heure",
        ],
        after: [
          "Avec chaque demande, nous conservons aussi les balises de campagne, la page d'arrivée et le site de provenance de votre première visite arrivée par un lien comportant des balises de campagne, afin de savoir quelle publicité ou quelle page vous a amené. Nous conservons une forme brouillée (hachée) de votre adresse IP, qui ne peut pas être reconvertie en adresse, ainsi que l'agent utilisateur de votre navigateur, pour prévenir le pourriel et les abus.",
          "Listes d'attente. Si vous vous inscrivez à la liste d'attente d'Ownvane ou de TapBody, nous conservons votre adresse courriel, votre prénom si vous le donnez, l'endroit où vous vous êtes inscrit (et, pour Ownvane, l'endroit où vous détenez votre permis), votre langue et le consentement que vous avez donné.",
          "Courriels. Si vous nous écrivez, nous conservons votre message, les fichiers joints et notre réponse.",
          "Analyse, seulement avec votre consentement à l'analyse. Google Analytics enregistre les pages que vous visitez, le temps que vous y passez, votre appareil et votre navigateur, ainsi qu'un emplacement approximatif déduit de votre adresse IP.",
          "Publicité, seulement avec votre consentement au marketing. Google Ads enregistre si vous êtes arrivé sur le site par l'une de nos publicités, et si vous avez ensuite envoyé le formulaire de contact ou cliqué sur notre lien courriel. Avec ce même consentement, Google peut ajouter votre navigateur à une liste afin que nos publicités puissent vous être présentées de nouveau sur d'autres sites.",
          "Publicités d'autres entreprises, seulement avec votre consentement au marketing. Google AdSense peut afficher des publicités dans nos articles, nos comparatifs et nos pages de réalisations. Des fournisseurs tiers, dont Google, utilisent des témoins pour diffuser des publicités selon vos visites antérieures sur ce site ou sur d'autres sites. Les témoins publicitaires de Google permettent à Google et à ses partenaires de vous présenter des publicités selon vos visites sur ce site et sur d'autres sites Internet. Avant de charger AdSense, notre serveur vérifie de quel pays provient votre requête. Nous ne conservons pas ce pays, et nous ne chargeons pas AdSense pour les visiteurs de l'Espace économique européen, du Royaume-Uni ou de la Suisse.",
          "Votre choix relatif aux témoins. Nous l'enregistrons dans le stockage local de votre navigateur sous le nom awesoon_consent, pour ne pas vous le redemander à chaque page.",
        ],
      },
      {
        id: 'use',
        h: "3. Comment nous les utilisons",
        list: [
          "Pour répondre à votre demande. Notre équipe lit chaque demande, et nous nous envoyons un avis par courriel à l'arrivée de chacune afin d'y répondre rapidement.",
          "Pour envoyer les courriels de la liste d'attente, seulement après que vous avez confirmé votre adresse courriel. Chaque courriel de la liste d'attente contient un lien de désabonnement.",
          "Pour comprendre, de façon globale, quels types d'entreprises communiquent avec nous et ce dont elles ont besoin.",
          "Pour voir comment le site est utilisé et l'améliorer, avec votre consentement à l'analyse.",
          "Pour mesurer et diffuser nos publicités, avec votre consentement au marketing.",
          "Pour afficher dans nos articles les publicités d'autres entreprises, ce qui aide à financer le site, avec votre consentement au marketing.",
          "Pour protéger le site et le formulaire contre le pourriel et les abus, et pour respecter nos obligations légales.",
        ],
        after: [
          "Nous ne vendons pas vos renseignements personnels. Nous ne les utilisons pas pour prendre des décisions automatisées à votre sujet. Nous les utilisons uniquement aux fins décrites ci-dessus, et nous vous demandons d'abord votre accord si nous voulons un jour les utiliser à une nouvelle fin.",
        ],
      },
      {
        id: 'share',
        h: "4. Qui nous aide à les traiter",
        p: ["Ces entreprises exploitent certaines parties du site pour nous. Elles ne peuvent utiliser vos renseignements que pour faire ce travail."],
        table: {
          head: ["Entreprise", "Ce qu'elle fait pour nous", "Quand"],
          rows: [
            ['Supabase', "Base de données qui conserve les demandes, les inscriptions aux listes d'attente et les courriels échangés avec nous. Ses serveurs sont situés aux États-Unis.", "Lorsque vous envoyez un formulaire ou un courriel"],
            ['Resend', "Achemine nos courriels. Elle reçoit ce que vous écrivez à nos adresses et envoie nos réponses, l'avis que nous recevons pour une nouvelle demande ou inscription, ainsi que les courriels de confirmation et de nouvelles de la liste d'attente. Elle voit le contenu et les adresses de chaque courriel.", "Lorsqu'un courriel est envoyé ou reçu"],
            ['Vercel', "Héberge le site Web. Elle traite chaque demande de page, y compris votre adresse IP, pour afficher la page et assurer la sécurité du site.", "À chaque visite"],
            ['Google Analytics', "Mesure l'utilisation du site.", "Seulement avec le consentement à l'analyse"],
            ['Google Ads', "Mesure quelles publicités amènent des visiteurs et des demandes, et peut présenter de nouveau nos publicités aux anciens visiteurs.", "Seulement avec le consentement au marketing"],
            ['Google AdSense', "Affiche les publicités de Google et de ses partenaires publicitaires dans nos articles, nos comparatifs et nos pages de réalisations.", "Seulement avec le consentement au marketing, et jamais dans l'Espace économique européen, au Royaume-Uni ou en Suisse"],
          ],
        },
        after: [
          "Pour désactiver les publicités personnalisées de Google, consultez les [paramètres des annonces de Google](https://www.google.com/settings/ads). Pour refuser les publicités personnalisées d'autres fournisseurs, consultez [aboutads.info](https://www.aboutads.info/choices/). D'autres fournisseurs et réseaux publicitaires peuvent aussi diffuser des publicités par l'entremise d'AdSense. Google en publie la liste, avec des liens vers leurs politiques, sur sa [page des fournisseurs de technologie publicitaire](https://support.google.com/adsense/answer/9012903).",
          "Google utilise les données selon sa propre politique, à [policies.google.com/privacy](https://policies.google.com/privacy). Les politiques des autres entreprises se trouvent à [supabase.com/privacy](https://supabase.com/privacy), [resend.com/legal/privacy-policy](https://resend.com/legal/privacy-policy) et [vercel.com/legal/privacy-policy](https://vercel.com/legal/privacy-policy).",
          "Nous n'utilisons pas de logiciel de gestion de la relation client (CRM) ni de plateforme d'automatisation du marketing. Nous pouvons aussi communiquer des renseignements lorsque la loi l'exige, pour protéger la sécurité d'une personne ou nos droits, ou à un acheteur si notre entreprise est vendue, auquel cas nous vous en informons d'abord.",
        ],
      },
      {
        id: 'where',
        h: "5. Où ils sont conservés",
        p: [
          "Nos fournisseurs conservent et traitent les renseignements aux États-Unis et dans d'autres pays. Lorsque des renseignements quittent le Canada ou votre pays, les lois de ces endroits peuvent permettre aux autorités d'y accéder. Nous choisissons des fournisseurs dont les contrats et les mesures de protection les protègent.",
          "Seules les personnes chez Awesoon qui ont besoin d'une demande pour y répondre peuvent la consulter. Les formulaires sont enregistrés uniquement par notre serveur; les parties publiques du site ne peuvent pas les lire.",
        ],
      },
      {
        id: 'retention',
        h: "6. Combien de temps nous les conservons",
        list: [
          "Les demandes et les courriels qui s'y rapportent : jusqu'à 3 ans après leur envoi, ou jusqu'à ce que vous nous demandiez de les supprimer, selon la première éventualité.",
          "Les autres courriels échangés avec nous : jusqu'à 3 ans, ou jusqu'à ce que vous nous demandiez de les supprimer, selon la première éventualité.",
          "Les inscriptions aux listes d'attente : jusqu'à ce que vous nous demandiez de les supprimer.",
          "Les données d'analyse et de publicité : conservées par Google selon ses propres règles de conservation.",
          "Votre choix relatif aux témoins : dans votre navigateur, jusqu'à ce que vous l'effaciez.",
        ],
      },
      {
        id: 'rights',
        h: "7. Vos droits",
        p: ["Selon l'endroit où vous vivez, vous pouvez nous demander de :"],
        list: [
          "Vous remettre une copie des renseignements personnels que nous détenons à votre sujet",
          "Les corriger",
          "Les supprimer",
          "Limiter leur utilisation, ou cesser de les utiliser",
          "Vous les transmettre dans un format que vous pouvez transférer à un autre service",
          "Retirer un consentement que vous avez donné, en tout temps",
        ],
        after: [
          "Écrivez à {privacyEmail} pour exercer l'un de ces droits. Nous pourrions vous demander de confirmer que la demande vient bien de vous. Nous répondons dans un délai de 30 jours. L'exercice de vos droits ne change jamais la façon dont nous vous traitons.",
          "Vous pouvez aussi porter plainte auprès d'un organisme de réglementation : le Commissariat à la protection de la vie privée du Canada, le Commissaire à l'information et à la protection de la vie privée de la Colombie-Britannique, la Commission d'accès à l'information du Québec, ou l'autorité de protection des données de votre lieu de résidence. Nous aimerions toutefois avoir d'abord la chance de corriger la situation.",
        ],
      },
      {
        id: 'cookies',
        h: "8. Les témoins et vos choix",
        p: [
          "Rien qui vous suit n'est activé avant que vous fassiez votre choix. L'analyse et le marketing sont des choix distincts, et vous pouvez modifier l'un ou l'autre en tout temps. Notre [politique des témoins](/cookies) énumère chaque témoin et contient le bouton pour modifier votre choix.",
        ],
      },
      {
        id: 'contact',
        h: "9. Contact et responsable de la protection des renseignements personnels",
        p: [
          "Nous avons désigné un responsable de la protection des renseignements personnels. Écrivez à {privacyEmail}, ou par la poste à Awesoon Technologies Inc., à l'attention du responsable de la protection des renseignements personnels, {address}.",
        ],
      },
      {
        id: 'changes',
        h: "10. Modifications de cette politique",
        p: [
          "Lorsque nous modifions cette politique, nous publions la nouvelle version ici avec une nouvelle date. Si une modification touche la façon dont nous utilisons des renseignements que vous nous avez déjà fournis, nous vous en informons avant qu'elle s'applique.",
        ],
      },
    ],
  },
  terms: {
    title: "Conditions d'utilisation",
    updated: "En vigueur le 9 décembre 2026. Remplacent la version du 21 mars 2026.",
    lead: "Ces conditions encadrent votre utilisation du site Web d'Awesoon. Elles sont courtes, et nous les avons rédigées pour qu'on les lise.",
    sections: [
      {
        id: 'agreement',
        h: "1. Qui nous sommes et la présente entente",
        p: [
          "Le site Web awesoontechnologies.com (le « site ») est exploité par Awesoon Technologies Inc., une société de la Colombie-Britannique, au Canada (numéro d'enregistrement BC1381961), qui exerce ses activités sous le nom d'Awesoon (« nous »). En utilisant le site, vous acceptez ces conditions. Si vous ne les acceptez pas, veuillez ne pas utiliser le site.",
          "Les jeux Awesoon et le Multiverse ID ont leurs propres [conditions pour les jeux](/games/terms). Le travail que nous réalisons pour un client est régi par l'entente écrite conclue pour ce travail, et non par ces conditions.",
        ],
      },
      {
        id: 'site',
        h: "2. À quoi sert le site",
        p: [
          "Awesoon est une firme de systèmes. Sur ce site, nous décrivons nos services (conseil en opérations, développement de logiciels, automatisation et intégration, ERP et CRM, design, publicité et soutien continu), publions des guides, des outils et des données publiques gratuits, présentons nos jeux, et recevons les demandes, les demandes de bilan des systèmes et les inscriptions aux listes d'attente d'Ownvane et de TapBody.",
          "Le site sert à informer et à entrer en contact. Rien sur le site ne constitue une offre de réaliser un travail. Le travail commence seulement lorsque nous signons tous les deux une entente.",
        ],
      },
      {
        id: 'information',
        h: "3. Guides, outils et données publiques",
        p: [
          "Nos guides, chiffres de coûts, avis d'appels d'offres, calculateurs et autres outils sont de l'information générale, tirée des sources publiques que nous nommons. Ils peuvent contenir des erreurs et devenir désuets. Ils ne constituent pas des conseils professionnels, juridiques, fiscaux ou financiers adaptés à votre situation; vérifiez donc toute information avant de vous y fier.",
        ],
      },
      {
        id: 'ip',
        h: "4. Notre contenu",
        p: [
          "Les textes, les images, les logos et les logiciels du site appartiennent à Awesoon ou aux personnes qui nous en ont accordé une licence, et sont protégés par les lois sur la propriété intellectuelle. Vous pouvez lire les pages, en partager les liens et les imprimer pour votre usage personnel. Veuillez ne pas les copier, les republier ni les vendre sans notre autorisation écrite.",
        ],
      },
      {
        id: 'forms',
        h: "5. Ce que vous nous envoyez",
        p: [
          "Lorsque vous envoyez le formulaire de contact ou demandez un bilan des systèmes, vous acceptez que nous communiquions avec vous au sujet de cette demande. Nous ne vous ajoutons pas à une liste d'envoi pour autant. Lorsque vous vous inscrivez à une liste d'attente, vous confirmez d'abord votre adresse courriel, et vous pouvez vous désabonner de n'importe quel courriel.",
          "Veuillez nous envoyer seulement ce dont nous avons besoin pour comprendre votre question, et ne pas nous envoyer de mots de passe ni de renseignements confidentiels que nous n'avons pas demandés. Notre [politique de confidentialité](/privacy) explique comment nous traitons ce que vous nous envoyez.",
        ],
      },
      {
        id: 'as-is',
        h: "6. Aucune garantie",
        p: [
          "Le site et tout son contenu sont fournis « tels quels ». Nous travaillons à ce qu'il soit exact et accessible, mais nous ne promettons pas qu'il soit complet, à jour, exempt d'erreurs ou toujours en ligne.",
        ],
      },
      {
        id: 'liability',
        h: "7. Limitation de responsabilité",
        p: [
          "Dans la mesure permise par la loi, nous ne sommes pas responsables des pertes indirectes, accessoires, spéciales ou consécutives découlant de votre utilisation du site. Notre responsabilité totale pour toute réclamation découlant de votre utilisation du site est limitée à 100 dollars canadiens.",
          "Rien dans ces conditions ne limite un droit que vous accorde la loi sur la protection du consommateur de votre lieu de résidence et qui ne peut pas être limité.",
        ],
      },
      {
        id: 'links',
        h: "8. Liens vers d'autres sites",
        p: [
          "Le site contient des liens vers d'autres sites Web, comme des boutiques d'applications et des sources de données publiques. Nous ne les contrôlons pas et ne sommes pas responsables de leur contenu ni de leurs pratiques en matière de protection des renseignements personnels.",
        ],
      },
      {
        id: 'law',
        h: "9. Droit applicable",
        p: [
          "Ces conditions sont régies par les lois de la Colombie-Britannique et les lois fédérales du Canada qui s'y appliquent, et les tribunaux de la Colombie-Britannique peuvent entendre tout différend à leur sujet. Si vous êtes un consommateur, vous conservez aussi la protection des lois impératives de votre lieu de résidence.",
        ],
      },
      {
        id: 'changes',
        h: "10. Modifications de ces conditions",
        p: [
          "Nous pouvons mettre à jour ces conditions lorsque le site ou la loi change. Nous publions la nouvelle version ici avec une nouvelle date. La version publiée au moment où vous utilisez le site est celle qui s'applique.",
        ],
      },
      {
        id: 'contact',
        h: "11. Contact",
        p: ["Questions sur ces conditions : {email}, ou Awesoon Technologies Inc., {address}."],
      },
    ],
  },
  cookies: {
    title: "Politique des témoins",
    updated: "En vigueur le 31 décembre 2026. Remplace la version du 9 décembre 2026.",
    lead: "Cette page énumère chaque témoin et élément semblable qu'utilise le site Web d'Awesoon, à quoi chacun sert, et comment modifier votre choix.",
    sections: [
      {
        id: 'what',
        h: "Ce que sont les témoins",
        p: [
          "Les témoins sont de petits fichiers texte qu'un site Web enregistre dans votre navigateur. Le stockage local fonctionne de façon semblable. Nous les utilisons pour mémoriser vos choix et, seulement si vous y consentez, pour mesurer l'utilisation du site et le rendement de nos publicités.",
          "Avant que vous fassiez votre choix, aucune balise Google n'est chargée et rien qui vous suit n'est enregistré. L'analyse et le marketing sont des choix distincts.",
        ],
      },
      {
        id: 'necessary',
        h: "Nécessaires : toujours activés",
        p: ["Ces éléments permettent au site de fonctionner. Ils ne vous suivent pas."],
        table: {
          head: ["Nom", "Type", "Ce qu'il fait", "Durée"],
          rows: [
            ['awesoon_consent', "Stockage local", "Mémorise votre choix relatif aux témoins.", "Jusqu'à ce que vous l'effaciez dans votre navigateur"],
            ['NEXT_LOCALE', "Témoin", "Mémorise la langue que vous avez choisie pour le site.", "Jusqu'à la fermeture de votre navigateur"],
          ],
        },
      },
      {
        id: 'analytics',
        h: "Analyse : seulement si vous y consentez",
        p: ["Déposés par Google Analytics pour compter les visites et voir quelles pages aident les gens."],
        table: {
          head: ["Nom", "Fournisseur", "Ce qu'il fait", "Durée"],
          rows: [
            ['_ga', 'Google', "Distingue le navigateur d'un visiteur de celui d'un autre à l'aide d'un nombre aléatoire.", "2 ans"],
            ['_ga_<id>', 'Google', "Suit votre visite en cours d'une page à l'autre.", "2 ans"],
          ],
        },
      },
      {
        id: 'marketing',
        h: "Marketing : seulement si vous y consentez",
        p: ["Déposés par Google Ads pour mesurer quelles publicités amènent des visiteurs et des demandes, et pour présenter de nouveau nos publicités aux personnes qui ont visité le site. Aussi déposés par Google AdSense, qui affiche les publicités d'autres entreprises dans nos articles, nos comparatifs et nos pages de réalisations."],
        table: {
          head: ["Nom", "Fournisseur", "Ce qu'il fait", "Durée"],
          rows: [
            ['_gcl_au', 'Google', "Relie une visite à la publicité qui l'a amenée, afin qu'une demande ultérieure puisse être comptée.", "90 jours"],
            ['test_cookie', 'Google (doubleclick.net)', "Vérifie si votre navigateur accepte les témoins.", "15 minutes"],
            ['__gads', 'Google AdSense', "Mesure les publicités affichées sur ce site et limite la répétition d'une même publicité.", "13 mois"],
            ['__gpi', 'Google AdSense', "Aide à choisir et à mesurer les publicités selon vos visites sur ce site.", "13 mois"],
            ['__eoi', 'Google AdSense', "Aide à détecter la fraude et les abus publicitaires.", "6 mois"],
            ['IDE', 'Google (doubleclick.net)', "Permet à Google et à ses partenaires de diffuser et de mesurer des publicités selon les sites que vous avez visités.", "Jusqu'à 24 mois"],
          ],
        },
        after: [
          "Vous pouvez désactiver les publicités personnalisées de Google dans les [paramètres des annonces de Google](https://www.google.com/settings/ads), et celles d'autres fournisseurs à [aboutads.info](https://www.aboutads.info/choices/). AdSense ne se charge pas pour les visiteurs de l'Espace économique européen, du Royaume-Uni ou de la Suisse.",
          "Avec le consentement au marketing, Google peut aussi lire ou déposer ses propres témoins sur ses domaines, comme google.com et doubleclick.net, pour diffuser et mesurer des publicités. Google les explique à [policies.google.com/technologies/cookies](https://policies.google.com/technologies/cookies).",
        ],
      },
      {
        id: 'manage',
        h: "Modifier votre choix",
        p: ["Vous pouvez modifier votre choix en tout temps. Désactiver une catégorie l'arrête dès ce moment."],
        manageButton: "Modifier les paramètres des témoins",
        after: [
          "Vous pouvez aussi bloquer ou supprimer les témoins dans les paramètres de votre navigateur. Le site fonctionne quand même.",
        ],
      },
      {
        id: 'more',
        h: "Pour en savoir plus",
        p: ["Notre [politique de confidentialité](/privacy) explique comment nous traitons les renseignements personnels. Questions : {privacyEmail}."],
      },
    ],
  },
}
