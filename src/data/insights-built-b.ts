import type { BuiltInsight } from './insights'

export const builtB: BuiltInsight[] = [
  {
    slug: 'stop-automations-sending-the-same-email-twice',
    category: 'technology',
    publishedAt: '2026-12-31',
    updatedAt: '2026-12-31',
    relatedSlugs: ['follow-up-every-inquiry-without-a-crm', 'system-integration-guide'],
    relatedSolutionSlugs: ['api-integrations', 'custom-api-development'],
    en: {
      title: 'How to stop an automation from sending the same email twice',
      excerpt: 'A review of our own follow-up system found four ways it could message a customer twice or undo someone’s work. The fixes are simple once you know where to look.',
      tags: ['Automation', 'Reliability', 'Email'],
      content: `
Sending an email from a program is easy. Sending it exactly once is harder than it looks. In December 2026 we reviewed the system that follows up our own inquiries before relying on it, and the review found four gaps. None had shown up in normal testing. Each is common, and you probably have at least one of them somewhere.

## Gap one: not knowing whether the email went out

Our system asks an email service to send a message, then records that it was sent. What if the connection drops after the request and before the answer? The email may have gone out. It may not have. From our side, both look the same.

Most automations treat "no answer" as "failed" and try again. That is how a customer gets the same note twice.

We split the outcomes into three instead of two:

- **Sent.** The service confirmed it. Record it and move on.
- **Refused.** The service clearly said no. It is safe to try again.
- **Unknown.** No clear answer. For a note to a customer, treat it as sent.

The third rule is a choice. For a message to a customer, we would rather miss one than send two, because a person can still follow up by hand. For an alert to ourselves, the opposite is true. A second alert costs nothing, and a missed one could cost a customer. Decide it message by message.

## Gap two: retries that the other side cannot recognise

When you do try again, the receiving service needs to know it is the same request and not a new one. Good email and payment services let you attach a unique key to each request. If the same key arrives twice, they act once.

We now send a key built from the inquiry and the type of message. The alert for a given inquiry always carries the same key, however many times it is tried. When the service replies that it has already handled that key, we count it as sent.

If you connect systems that create orders, invoices or payments, ask the supplier one question: "If we send the same request twice by accident, what happens?" If the answer is "you get two", you need a key, or a check before each send.

## Gap three: two copies of the job running together

Our follow-up job runs every 15 minutes. What if one run is slow and the next starts before it ends? Both look at the same list, both see the same open inquiry, and both send the reminder.

The fix is a lease. Before doing anything, the job writes "I am working" in the database, with a time limit. A second copy sees the note and leaves. If the first one crashes, the limit passes and the next run takes over.

The time limit matters. A lock with no expiry turns a single crash into a system that never runs again, and that kind of failure is silent.

## Gap four: old links moving things backward

Our alert emails contain links that update an inquiry: called, booked, not a fit. Suppose someone marks an inquiry as booked, then a week later opens an older email and taps "called". Without protection, the record goes back a step, and a finished inquiry returns to the to-do list.

So status only moves forward. Each link works once and expires. An old link can no longer undo newer work.

This one is not only about email. Any process where updates can arrive late or out of order, such as stock counts, delivery scans or approvals, needs a rule for what happens when yesterday's news arrives today.

## How we test for it now

You cannot find these gaps by using the system normally, because normally everything answers. You have to fake the bad day. Our tests use a pretend email service that we can tell to refuse, to hang or to say "I already have this one". No test ever contacts the real service.

Four questions cover most of it:

- What happens if the other side never answers?
- What happens if the same step runs twice?
- What happens if two copies run at once?
- What happens if an old update arrives after a new one?

Put those to whoever built your automations. If the answers come quickly, you are in good hands. If there is a pause, you have found your next piece of work, and it will be much cheaper to do now than after a customer forwards you the same email three times.
`.trim(),
    },
    fr: {
      title: 'Comment empêcher une automatisation d’envoyer deux fois le même courriel',
      excerpt: 'Une revue de notre propre système de suivi a trouvé quatre façons dont il pouvait écrire deux fois à un client ou annuler le travail de quelqu’un. Les correctifs sont simples quand on sait où regarder.',
      tags: ['Automatisation', 'Fiabilité', 'Courriel'],
      content: `
Envoyer un courriel à partir d’un programme est facile. L’envoyer exactement une fois est plus difficile qu’il n’y paraît. En décembre 2026, nous avons passé en revue le système qui suit nos propres demandes avant de nous y fier, et la revue a trouvé quatre failles. Aucune n’était apparue pendant les essais ordinaires. Elles sont toutes courantes, et vous en avez probablement au moins une quelque part.

## Première faille : ne pas savoir si le courriel est parti

Notre système demande à un service de messagerie d’envoyer un message, puis note qu’il a été envoyé. Et si la connexion tombe après la demande et avant la réponse? Le courriel est peut-être parti. Peut-être pas. De notre côté, les deux cas se ressemblent.

La plupart des automatisations traitent « pas de réponse » comme « échec » et recommencent. C’est ainsi qu’un client reçoit deux fois la même note.

Nous avons distingué trois résultats au lieu de deux :

- **Envoyé.** Le service l’a confirmé. On le note et on continue.
- **Refusé.** Le service a clairement dit non. On peut réessayer sans risque.
- **Inconnu.** Pas de réponse claire. Pour une note à un client, on considère qu’elle est partie.

La troisième règle est un choix. Pour un message à un client, nous préférons en manquer un plutôt que d’en envoyer deux, car une personne peut encore faire le suivi à la main. Pour une alerte qui nous est destinée, c’est l’inverse. Une alerte en double ne coûte rien, et une alerte manquée peut coûter un client. Décidez message par message.

## Deuxième faille : des reprises que l’autre côté ne reconnaît pas

Quand vous réessayez, le service qui reçoit doit savoir qu’il s’agit de la même demande et non d’une nouvelle. Les bons services de messagerie et de paiement permettent de joindre une clé unique à chaque demande. Si la même clé arrive deux fois, ils n’agissent qu’une fois.

Nous envoyons maintenant une clé formée de la demande du client et du type de message. L’alerte d’une demande donnée porte toujours la même clé, peu importe le nombre d’essais. Quand le service répond qu’il a déjà traité cette clé, nous comptons le message comme envoyé.

Si vous reliez des systèmes qui créent des commandes, des factures ou des paiements, posez une seule question au fournisseur : « Si nous envoyons deux fois la même demande par accident, que se passe-t-il? » Si la réponse est « vous en aurez deux », il vous faut une clé, ou une vérification avant chaque envoi.

## Troisième faille : deux copies de la tâche en même temps

Notre tâche de suivi tourne toutes les 15 minutes. Et si une exécution est lente et que la suivante démarre avant la fin? Les deux regardent la même liste, voient la même demande ouverte et envoient le rappel.

La solution est un bail. Avant de faire quoi que ce soit, la tâche écrit « je travaille » dans la base, avec une limite de temps. Une deuxième copie voit la note et s’en va. Si la première plante, la limite passe et l’exécution suivante prend le relais.

La limite de temps compte. Un verrou sans expiration fait d’une seule panne un système qui ne repart jamais, et ce genre de panne est silencieux.

## Quatrième faille : de vieux liens qui font reculer les choses

Nos courriels d’alerte contiennent des liens qui mettent une demande à jour : appelé, rendez-vous pris, ne convient pas. Supposons que quelqu’un marque une demande comme « rendez-vous pris », puis ouvre une semaine plus tard un courriel plus ancien et touche « appelé ». Sans protection, le dossier recule d’une étape, et une demande terminée revient dans la liste des choses à faire.

L’état ne peut donc qu’avancer. Chaque lien sert une fois et expire. Un vieux lien ne peut plus défaire un travail plus récent.

Cela ne concerne pas que les courriels. Tout processus où des mises à jour peuvent arriver en retard ou dans le désordre, comme les comptes de stock, les lectures de livraison ou les approbations, a besoin d’une règle pour le jour où la nouvelle d’hier arrive aujourd’hui.

## Comment nous testons cela maintenant

On ne trouve pas ces failles en utilisant le système normalement, parce que normalement tout répond. Il faut simuler la mauvaise journée. Nos tests utilisent un faux service de messagerie auquel nous pouvons dire de refuser, de rester muet ou de répondre « je l’ai déjà ». Aucun test ne contacte le vrai service.

Quatre questions couvrent l’essentiel :

- Que se passe-t-il si l’autre côté ne répond jamais?
- Que se passe-t-il si la même étape s’exécute deux fois?
- Que se passe-t-il si deux copies tournent en même temps?
- Que se passe-t-il si une vieille mise à jour arrive après une nouvelle?

Posez-les à la personne qui a construit vos automatisations. Si les réponses viennent vite, vous êtes entre bonnes mains. S’il y a un silence, vous avez trouvé votre prochain chantier, et il coûtera bien moins cher maintenant qu’après qu’un client vous aura transféré trois fois le même courriel.
`.trim(),
    },
    es: {
      title: 'Cómo evitar que una automatización envíe dos veces el mismo correo',
      excerpt: 'Una revisión de nuestro propio sistema de seguimiento encontró cuatro formas en que podía escribir dos veces a un cliente o deshacer el trabajo de alguien. Los arreglos son sencillos cuando se sabe dónde mirar.',
      tags: ['Automatización', 'Fiabilidad', 'Correo'],
      content: `
Enviar un correo desde un programa es fácil. Enviarlo exactamente una vez es más difícil de lo que parece. En diciembre de 2026 revisamos el sistema que da seguimiento a nuestras propias consultas antes de confiar en él, y la revisión encontró cuatro huecos. Ninguno había aparecido en las pruebas normales. Todos son comunes, y es probable que usted tenga al menos uno en algún lugar.

## Primer hueco: no saber si el correo salió

Nuestro sistema pide a un servicio de correo que envíe un mensaje y luego anota que se envió. ¿Y si la conexión se corta después de la solicitud y antes de la respuesta? Puede que el correo haya salido. Puede que no. Desde nuestro lado, los dos casos se ven iguales.

La mayoría de las automatizaciones tratan "sin respuesta" como "falló" y vuelven a intentar. Así es como un cliente recibe dos veces la misma nota.

Separamos los resultados en tres en lugar de dos:

- **Enviado.** El servicio lo confirmó. Se anota y se sigue.
- **Rechazado.** El servicio dijo claramente que no. Se puede reintentar sin riesgo.
- **Desconocido.** No hay respuesta clara. Para una nota a un cliente, se da por enviada.

La tercera regla es una elección. En un mensaje a un cliente, preferimos perder uno antes que enviar dos, porque una persona todavía puede dar seguimiento a mano. En un aviso para nosotros es al revés. Un aviso repetido no cuesta nada, y uno perdido puede costar un cliente. Decídalo mensaje por mensaje.

## Segundo hueco: reintentos que el otro lado no reconoce

Cuando se reintenta, el servicio que recibe necesita saber que es la misma solicitud y no una nueva. Los buenos servicios de correo y de pago permiten adjuntar una clave única a cada solicitud. Si la misma clave llega dos veces, actúan una sola vez.

Ahora enviamos una clave formada por la consulta y el tipo de mensaje. El aviso de una consulta lleva siempre la misma clave, sin importar cuántas veces se intente. Cuando el servicio responde que ya atendió esa clave, lo contamos como enviado.

Si conecta sistemas que crean pedidos, facturas o pagos, haga una pregunta al proveedor: "Si enviamos la misma solicitud dos veces por accidente, ¿qué pasa?". Si la respuesta es "tendrá dos", necesita una clave, o una comprobación antes de cada envío.

## Tercer hueco: dos copias de la tarea a la vez

Nuestra tarea de seguimiento se ejecuta cada 15 minutos. ¿Y si una ejecución va lenta y la siguiente empieza antes de que termine? Las dos miran la misma lista, las dos ven la misma consulta abierta y las dos envían el recordatorio.

La solución es un turno con vencimiento. Antes de hacer nada, la tarea escribe "estoy trabajando" en la base de datos, con un límite de tiempo. Una segunda copia ve la nota y se retira. Si la primera se cae, el límite pasa y la siguiente ejecución toma el relevo.

El límite de tiempo importa. Un candado sin vencimiento convierte una sola caída en un sistema que no vuelve a funcionar, y ese tipo de fallo es silencioso.

## Cuarto hueco: enlaces viejos que hacen retroceder las cosas

Nuestros correos de aviso traen enlaces que actualizan una consulta: llamé, cita agendada, no encaja. Supongamos que alguien marca una consulta como agendada y una semana después abre un correo más viejo y toca "llamé". Sin protección, el registro retrocede un paso y una consulta terminada vuelve a la lista de pendientes.

Por eso el estado solo avanza. Cada enlace funciona una vez y vence. Un enlace viejo ya no puede deshacer un trabajo más nuevo.

Esto no es solo cosa de correos. Todo proceso en el que las actualizaciones pueden llegar tarde o desordenadas, como conteos de inventario, lecturas de entrega o aprobaciones, necesita una regla para cuando la noticia de ayer llega hoy.

## Cómo lo probamos ahora

Estos huecos no se encuentran usando el sistema de forma normal, porque normalmente todo responde. Hay que simular el mal día. Nuestras pruebas usan un servicio de correo ficticio al que podemos pedir que rechace, que se quede callado o que diga "este ya lo tengo". Ninguna prueba contacta al servicio real.

Cuatro preguntas cubren casi todo:

- ¿Qué pasa si el otro lado nunca responde?
- ¿Qué pasa si el mismo paso se ejecuta dos veces?
- ¿Qué pasa si corren dos copias a la vez?
- ¿Qué pasa si una actualización vieja llega después de una nueva?

Hágaselas a quien construyó sus automatizaciones. Si las respuestas llegan rápido, está en buenas manos. Si hay una pausa, ha encontrado su próximo trabajo, y será mucho más barato hacerlo ahora que después de que un cliente le reenvíe tres veces el mismo correo.
`.trim(),
    },
  },
  {
    slug: 'cookie-consent-that-does-what-it-says',
    category: 'strategy',
    publishedAt: '2026-12-31',
    updatedAt: '2026-12-31',
    relatedSlugs: ['three-languages-one-source', 'vendor-selection-in-ai-and-integration-sprawl'],
    relatedSolutionSlugs: ['systems-audit', 'custom-api-development'],
    en: {
      title: 'Building a cookie banner that does what it says',
      excerpt: 'Many banners ask a question and ignore the answer. Here is how we built consent on this site so that a "no" means nothing loads, and how to check your own in five minutes.',
      tags: ['Privacy', 'Consent', 'Websites'],
      content: `
A cookie banner makes a promise. It says that what happens next depends on what you choose. On a lot of websites that is not true: the tracking scripts load with the page, and the banner only hides itself when you click.

Usually nobody meant to mislead anyone. The banner was added by one person, the scripts by another, and no one checked that the two were connected. Here is how we connected ours, and how you can check yours. This is about how to build it, not legal advice.

## Rule one: nothing loads until there is an answer

There are two ways to build consent. One is to load every script and tell it to behave until the visitor agrees. The other is to not load the script at all.

We do the second. Before you choose, this site requests nothing from Google Analytics or Google Ads. There is a small piece of our own code that knows how to load them, and it waits. If the answer is no, or if no answer ever comes, it never runs.

It is easier to trust because it is easier to check. Either a request was made or it was not.

## Rule two: separate choices must really be separate

Our banner has two optional categories. Analytics counts visits and shows us which pages help. Marketing measures our ads and can show ads.

Google's tools share one script, which makes it tempting to treat them as one choice. In an early version, saying yes to analytics was enough to bring the advertising side along. We fixed it so each category switches on only its own tool, and wrote automated tests for every combination: neither, only one, only the other, both, and adding one later.

If your banner has two switches, test all the combinations. The mixed ones are where mistakes hide.

## Rule three: a new purpose needs a new question

Consent covers what you told people at the time. When we add something new to a category, the old answers do not cover it.

So each saved choice carries a version number. When the meaning of a category changes, we raise the number, and everyone sees the banner once more with the new wording. It means asking people again. That is a fair price for being able to say that everyone who agreed knew what they agreed to.

## Rule four: changing your mind has to work

Visitors can reopen the settings from the cookie policy page at any time. Turning a category off has to actually stop it. This is harder than it sounds, because a script that is already running cannot be unloaded from a page. For ad scripts, our answer is to reload the page without them.

Many sites handle "yes" well and never test "yes, then no".

## Rule five: the policy, the banner and the code say the same thing

Our cookie policy lists each cookie by name, who sets it, what it does and how long it lasts. When the code changes, the policy changes in the same piece of work, in all three languages.

Treating the policy as part of the software, and not as a document someone updates once a year, is the only way we know to keep them in step.

## Check your own site in five minutes

You do not need a developer for this:

- Open your site in a private window, so no earlier choice is remembered.
- Open the browser's developer tools and choose the Network tab, then reload.
- Before touching the banner, type "google" or "facebook" in the filter box. If requests appear, they were sent without an answer.
- Click "Reject all" and visit two or three pages. The list should stay empty.
- Clear the site's data, accept only analytics, and look again. Advertising requests should not appear.

If something shows up that should not, the usual causes are a script pasted straight into the page template, a tag manager rule set to "all pages", or an embedded video or map that brings its own tracking.

## Why it is worth the effort

There are laws about this, and they differ by country, so ask a lawyer which ones apply to you. But there is a simpler reason. A banner is often the first thing a visitor reads on your site. If it is not true, it is a poor start, and anyone with a browser can find out.
`.trim(),
    },
    fr: {
      title: 'Construire une bannière de témoins qui tient parole',
      excerpt: 'Beaucoup de bannières posent une question et ignorent la réponse. Voici comment nous avons bâti le consentement sur ce site pour qu’un « non » signifie que rien ne se charge, et comment vérifier le vôtre en cinq minutes.',
      tags: ['Vie privée', 'Consentement', 'Sites web'],
      content: `
Une bannière de témoins fait une promesse. Elle dit que la suite dépend de votre choix. Sur bien des sites, ce n’est pas vrai : les scripts de suivi se chargent avec la page, et la bannière ne fait que disparaître quand on clique.

En général, personne ne voulait tromper qui que ce soit. Une personne a ajouté la bannière, une autre les scripts, et nul n’a vérifié que les deux étaient reliés. Voici comment nous avons relié les nôtres, et comment vérifier les vôtres. Il s’agit ici de construction, pas d’un avis juridique.

## Première règle : rien ne se charge avant une réponse

Il y a deux façons de bâtir le consentement. L’une consiste à charger tous les scripts et à leur demander de se tenir tranquilles jusqu’à l’accord du visiteur. L’autre consiste à ne pas les charger du tout.

Nous faisons la seconde. Avant votre choix, ce site ne demande rien à Google Analytics ni à Google Ads. Un petit morceau de notre propre code sait comment les charger, et il attend. Si la réponse est non, ou si aucune réponse ne vient, il ne s’exécute jamais.

C’est plus facile à croire parce que c’est plus facile à vérifier. Une requête a été envoyée, ou elle ne l’a pas été.

## Deuxième règle : des choix séparés doivent vraiment l’être

Notre bannière a deux catégories facultatives. L’analyse compte les visites et nous montre quelles pages aident. Le marketing mesure nos publicités et peut en afficher.

Les outils de Google partagent un même script, ce qui donne envie de les traiter comme un seul choix. Dans une première version, accepter l’analyse suffisait à entraîner la partie publicitaire. Nous avons corrigé cela pour que chaque catégorie n’active que son propre outil, et nous avons écrit des tests automatisés pour chaque combinaison : aucune, l’une seule, l’autre seule, les deux, et l’ajout de l’une plus tard.

Si votre bannière a deux interrupteurs, testez toutes les combinaisons. C’est dans les cas mixtes que se cachent les erreurs.

## Troisième règle : un nouvel usage exige une nouvelle question

Le consentement couvre ce que vous avez dit aux gens à ce moment-là. Quand nous ajoutons quelque chose à une catégorie, les anciennes réponses ne le couvrent pas.

Chaque choix enregistré porte donc un numéro de version. Quand le sens d’une catégorie change, nous augmentons le numéro, et tout le monde revoit la bannière une fois, avec le nouveau texte. Cela oblige à redemander. C’est un prix juste pour pouvoir dire que chaque personne qui a accepté savait ce qu’elle acceptait.

## Quatrième règle : changer d’avis doit fonctionner

Les visiteurs peuvent rouvrir les réglages depuis la politique des témoins en tout temps. Désactiver une catégorie doit réellement l’arrêter. C’est plus difficile qu’il n’y paraît, car un script déjà en marche ne peut pas être retiré d’une page. Pour les scripts publicitaires, notre réponse est de recharger la page sans eux.

Beaucoup de sites gèrent bien le « oui » et ne testent jamais « oui, puis non ».

## Cinquième règle : la politique, la bannière et le code disent la même chose

Notre politique des témoins nomme chaque témoin, qui le dépose, ce qu’il fait et combien de temps il dure. Quand le code change, la politique change dans le même travail, dans les trois langues.

Traiter la politique comme une partie du logiciel, et non comme un document qu’on met à jour une fois par an, est la seule façon que nous connaissions de les garder d’accord.

## Vérifiez votre propre site en cinq minutes

Aucun développeur n’est nécessaire :

- Ouvrez votre site dans une fenêtre privée, pour qu’aucun choix antérieur ne soit retenu.
- Ouvrez les outils de développement du navigateur, choisissez l’onglet Réseau, puis rechargez la page.
- Avant de toucher à la bannière, tapez « google » ou « facebook » dans le filtre. Si des requêtes apparaissent, elles sont parties sans réponse.
- Cliquez sur « Tout refuser » et visitez deux ou trois pages. La liste devrait rester vide.
- Effacez les données du site, n’acceptez que l’analyse, et regardez de nouveau. Aucune requête publicitaire ne devrait apparaître.

Si quelque chose apparaît alors que rien ne devrait, les causes habituelles sont un script collé directement dans le modèle de page, une règle de gestionnaire de balises réglée sur « toutes les pages », ou une vidéo ou une carte intégrée qui apporte son propre suivi.

## Pourquoi cela vaut l’effort

Des lois encadrent la question, et elles varient selon le pays; demandez à un avocat lesquelles vous concernent. Mais il y a une raison plus simple. La bannière est souvent la première chose qu’un visiteur lit sur votre site. Si elle n’est pas vraie, c’est un mauvais départ, et toute personne munie d’un navigateur peut le découvrir.
`.trim(),
    },
    es: {
      title: 'Cómo hacer un aviso de cookies que cumpla lo que dice',
      excerpt: 'Muchos avisos hacen una pregunta e ignoran la respuesta. Así construimos el consentimiento en este sitio para que un "no" signifique que nada se carga, y así puede revisar el suyo en cinco minutos.',
      tags: ['Privacidad', 'Consentimiento', 'Sitios web'],
      content: `
Un aviso de cookies hace una promesa. Dice que lo que ocurra después depende de lo que usted elija. En muchos sitios no es cierto: los scripts de seguimiento se cargan con la página, y el aviso solo se esconde al hacer clic.

Por lo general, nadie quiso engañar a nadie. Una persona añadió el aviso, otra los scripts, y nadie comprobó que estuvieran conectados. Así conectamos los nuestros, y así puede revisar los suyos. Esto trata de cómo construirlo, no es asesoría legal.

## Primera regla: nada se carga hasta que haya respuesta

Hay dos formas de construir el consentimiento. Una es cargar todos los scripts y pedirles que se comporten hasta que el visitante acepte. La otra es no cargarlos.

Hacemos la segunda. Antes de que usted elija, este sitio no pide nada a Google Analytics ni a Google Ads. Hay un pequeño fragmento de código nuestro que sabe cómo cargarlos, y espera. Si la respuesta es no, o si nunca llega, no se ejecuta.

Es más fácil de creer porque es más fácil de comprobar. O se hizo una solicitud o no se hizo.

## Segunda regla: las opciones separadas deben estarlo de verdad

Nuestro aviso tiene dos categorías opcionales. La analítica cuenta visitas y nos muestra qué páginas ayudan. El marketing mide nuestros anuncios y puede mostrar anuncios.

Las herramientas de Google comparten un mismo script, y eso invita a tratarlas como una sola opción. En una versión temprana, aceptar la analítica bastaba para que viniera también la parte publicitaria. Lo corregimos para que cada categoría active solo su propia herramienta, y escribimos pruebas automáticas para cada combinación: ninguna, solo una, solo la otra, las dos, y añadir una más tarde.

Si su aviso tiene dos interruptores, pruebe todas las combinaciones. En las mixtas es donde se esconden los errores.

## Tercera regla: un uso nuevo necesita una pregunta nueva

El consentimiento cubre lo que usted le dijo a la gente en ese momento. Cuando añadimos algo nuevo a una categoría, las respuestas anteriores no lo cubren.

Por eso cada elección guardada lleva un número de versión. Cuando cambia el significado de una categoría, subimos el número, y todos ven el aviso una vez más con el texto nuevo. Obliga a preguntar otra vez. Es un precio justo por poder decir que toda persona que aceptó sabía qué aceptaba.

## Cuarta regla: cambiar de opinión tiene que funcionar

Los visitantes pueden volver a abrir los ajustes desde la política de cookies en cualquier momento. Apagar una categoría tiene que detenerla de verdad. Es más difícil de lo que parece, porque un script que ya está en marcha no se puede sacar de una página. Para los scripts de anuncios, nuestra respuesta es recargar la página sin ellos.

Muchos sitios manejan bien el "sí" y nunca prueban "sí, y luego no".

## Quinta regla: la política, el aviso y el código dicen lo mismo

Nuestra política de cookies nombra cada cookie, quién la coloca, qué hace y cuánto dura. Cuando cambia el código, cambia la política en el mismo trabajo, en los tres idiomas.

Tratar la política como parte del software, y no como un documento que alguien actualiza una vez al año, es la única forma que conocemos de mantenerlos de acuerdo.

## Revise su propio sitio en cinco minutos

No hace falta un desarrollador:

- Abra su sitio en una ventana privada, para que no se recuerde ninguna elección anterior.
- Abra las herramientas de desarrollo del navegador, elija la pestaña Red y recargue.
- Antes de tocar el aviso, escriba "google" o "facebook" en el filtro. Si aparecen solicitudes, se enviaron sin respuesta.
- Haga clic en "Rechazar todo" y visite dos o tres páginas. La lista debería seguir vacía.
- Borre los datos del sitio, acepte solo la analítica y mire otra vez. No deberían aparecer solicitudes de publicidad.

Si aparece algo que no debería, las causas habituales son un script pegado directamente en la plantilla de la página, una regla del gestor de etiquetas puesta en "todas las páginas", o un video o mapa incrustado que trae su propio seguimiento.

## Por qué vale la pena

Hay leyes sobre esto y cambian según el país, así que pregunte a un abogado cuáles le aplican. Pero hay un motivo más simple. El aviso suele ser lo primero que un visitante lee en su sitio. Si no es cierto, es un mal comienzo, y cualquiera con un navegador puede descubrirlo.
`.trim(),
    },
  },
  {
    slug: 'three-languages-one-source',
    category: 'technology',
    publishedAt: '2026-12-31',
    updatedAt: '2026-12-31',
    relatedSlugs: ['cookie-consent-that-does-what-it-says', 'retire-spreadsheets-without-breaking-operations'],
    relatedSolutionSlugs: ['ecommerce-development', 'custom-api-development'],
    en: {
      title: 'Running one website in three languages without it drifting apart',
      excerpt: 'This site exists in English, French and Spanish. The hard part was never translation. It was keeping three versions true at the same time. These are the rules that hold it together.',
      tags: ['Websites', 'Languages', 'Content'],
      content: `
Every page on this site exists in English, French and Spanish. People assume the hard part is translating. Translating is the easy part. The hard part comes six months later, when the English page says one thing, the French page says what was true in the spring, and nobody knows which is right.

It is the same trouble companies have with product data kept in several systems. Here are the rules that keep ours together.

## One layout, three sets of words

There is one contact page, not three. The page decides where things go. The words come from three files, one per language, with the same list of labels in each.

Change the layout once and all three languages get it. Change a sentence and you can see its two partners on the same label in the other files.

Copying a whole page and translating it feels faster on the first day. It gives you three pages to fix on every day after.

## All three change together, or nothing changes

Our rule is that a change to the English text includes the French and Spanish in the same piece of work. Not later, not in a follow-up task.

The reason is simple. "We will translate it next week" creates a stretch of time when the site disagrees with itself, and follow-up tasks get forgotten. If the translation is not ready, the change is not ready.

## The parts people forget

The main text is easy to remember. These are the bits that get left in English:

- Error messages on forms
- Descriptions of images, which screen readers read aloud
- Button labels that only appear in special cases
- Dates and amounts, which are written differently in each language
- The title and summary that search engines show
- The "page not found" page

We keep that list in the project's rules, and it applies to every change. An error message is often the moment a visitor most needs to understand you, and it is the one most likely to be in the wrong language.

## Facts live in one place

Some things should not be translated at all: prices, phone numbers, addresses, legal names, dates. If a fact sits inside a sentence in three files, it will be updated in two of them.

Our address and contact emails live in one settings file. Each language's text has a slot where they go. When an address changes, we change it once.

## Tell search engines how the pages relate

Each page lists its three versions in its code, so a search engine can show French speakers the French page. Each page also names itself as the original of its own language. Without that, a search engine may decide the three are copies of one another and show whichever it likes.

While checking this we found a quiet mistake: addresses that did not exist were showing a "not found" message but telling search engines that everything was fine. To a person it looked right. To a search engine, every mistyped address was a real page. Now those addresses give a proper "not found" answer, in the visitor's language.

Type a made-up address on your own site and ask someone technical what status code it returns. It should be 404.

## Write English that can be translated

Short sentences survive translation. Idioms do not. We also leave room in the design, because French and Spanish usually need more space than English to say the same thing. A button that fits perfectly in English will break in French.

Agree early on the words that matter most and write them down. In Canadian French we say "témoins" for cookies. Spanish needs a decision on formal or informal address. If nobody decides, each page decides for itself.

## When three languages are not worth it

Every language is a permanent cost, not a one-time one. Before adding one, we would ask:

- Do customers in that language already contact you?
- Can someone answer them in it when they write back?
- Will you keep it current for years?

If the second answer is no, wait. A well-translated page that leads to an English-only reply is a promise you cannot keep.

## The same idea outside websites

Swap "language" for "sales channel", "region" or "price list". One structure, separate values, one home for each fact, and changes that go out together. Most of what people call a translation problem is really a question of where the truth is kept.
`.trim(),
    },
    fr: {
      title: 'Tenir un site en trois langues sans que les versions s’éloignent',
      excerpt: 'Ce site existe en anglais, en français et en espagnol. Le plus dur n’a jamais été de traduire. C’est de garder trois versions vraies en même temps. Voici les règles qui le permettent.',
      tags: ['Sites web', 'Langues', 'Contenu'],
      content: `
Chaque page de ce site existe en anglais, en français et en espagnol. On suppose que le plus difficile est de traduire. C’est la partie facile. Le plus difficile arrive six mois plus tard, quand la page anglaise dit une chose, que la page française dit ce qui était vrai au printemps, et que personne ne sait laquelle a raison.

Les entreprises vivent le même ennui avec des données de produits gardées dans plusieurs systèmes. Voici les règles qui tiennent notre site ensemble.

## Une mise en page, trois jeux de mots

Il y a une page de contact, pas trois. La page décide où vont les choses. Les mots viennent de trois fichiers, un par langue, avec la même liste d’étiquettes dans chacun.

Changez la mise en page une fois, et les trois langues en profitent. Changez une phrase, et vous voyez ses deux partenaires sous la même étiquette dans les autres fichiers.

Copier une page entière et la traduire semble plus rapide le premier jour. Cela vous laisse trois pages à corriger tous les jours suivants.

## Les trois changent ensemble, ou rien ne change

Notre règle : une modification du texte anglais comprend le français et l’espagnol dans le même travail. Pas plus tard, pas dans une tâche de suivi.

La raison est simple. « Nous traduirons la semaine prochaine » crée une période où le site se contredit, et les tâches de suivi s’oublient. Si la traduction n’est pas prête, la modification n’est pas prête.

## Ce qu’on oublie

On pense facilement au texte principal. Voici ce qui reste souvent en anglais :

- Les messages d’erreur des formulaires
- Les descriptions d’images, que les lecteurs d’écran lisent à voix haute
- Les boutons qui n’apparaissent que dans certains cas
- Les dates et les montants, qui s’écrivent autrement dans chaque langue
- Le titre et le résumé que montrent les moteurs de recherche
- La page « introuvable »

Nous gardons cette liste dans les règles du projet, et elle s’applique à chaque modification. Un message d’erreur est souvent le moment où un visiteur a le plus besoin de vous comprendre, et c’est le plus susceptible d’être dans la mauvaise langue.

## Les faits vivent à un seul endroit

Certaines choses ne devraient pas être traduites du tout : les prix, les numéros de téléphone, les adresses, les noms légaux, les dates. Si un fait se trouve dans une phrase de trois fichiers, il sera mis à jour dans deux d’entre eux.

Notre adresse et nos courriels de contact vivent dans un seul fichier de réglages. Le texte de chaque langue a un emplacement où ils s’insèrent. Quand une adresse change, nous la changeons une fois.

## Dire aux moteurs de recherche comment les pages se relient

Chaque page énumère ses trois versions dans son code, pour qu’un moteur de recherche montre la page française aux francophones. Chaque page se désigne aussi comme l’original de sa propre langue. Sans cela, un moteur peut conclure que les trois sont des copies et montrer celle qui lui plaît.

En vérifiant ce point, nous avons trouvé une erreur discrète : des adresses inexistantes affichaient un message « introuvable », mais disaient aux moteurs de recherche que tout allait bien. Pour une personne, tout semblait correct. Pour un moteur, chaque adresse mal tapée était une vraie page. Ces adresses donnent maintenant une vraie réponse « introuvable », dans la langue du visiteur.

Tapez une adresse inventée sur votre propre site et demandez à une personne technique quel code elle renvoie. Ce devrait être 404.

## Écrire un anglais qui se traduit

Les phrases courtes survivent à la traduction. Les expressions imagées, non. Nous laissons aussi de la place dans le design, car le français et l’espagnol demandent en général plus d’espace que l’anglais pour dire la même chose. Un bouton parfaitement ajusté en anglais débordera en français.

Entendez-vous tôt sur les mots importants et notez-les. En français canadien, nous disons « témoins ». L’espagnol exige de choisir entre le tutoiement et le vouvoiement. Si personne ne décide, chaque page décide pour elle-même.

## Quand trois langues n’en valent pas la peine

Chaque langue est un coût permanent, pas une dépense unique. Avant d’en ajouter une, nous poserions ces questions :

- Des clients vous écrivent-ils déjà dans cette langue?
- Quelqu’un peut-il leur répondre dans cette langue?
- La garderez-vous à jour pendant des années?

Si la deuxième réponse est non, attendez. Une page bien traduite qui mène à une réponse en anglais seulement est une promesse que vous ne pouvez pas tenir.

## La même idée hors du web

Remplacez « langue » par « canal de vente », « région » ou « liste de prix ». Une structure, des valeurs séparées, un seul foyer pour chaque fait, et des changements qui partent ensemble. La plupart de ce qu’on appelle un problème de traduction est en fait une question d’endroit où l’on garde la vérité.
`.trim(),
    },
    es: {
      title: 'Cómo llevar un sitio en tres idiomas sin que las versiones se separen',
      excerpt: 'Este sitio existe en inglés, francés y español. Lo difícil nunca fue traducir. Fue mantener tres versiones ciertas al mismo tiempo. Estas son las reglas que lo sostienen.',
      tags: ['Sitios web', 'Idiomas', 'Contenido'],
      content: `
Cada página de este sitio existe en inglés, francés y español. La gente supone que lo difícil es traducir. Traducir es la parte fácil. Lo difícil llega seis meses después, cuando la página en inglés dice una cosa, la francesa dice lo que era cierto en primavera y nadie sabe cuál tiene razón.

Es el mismo problema que tienen las empresas con datos de productos guardados en varios sistemas. Estas son las reglas que mantienen unido el nuestro.

## Un diseño, tres juegos de palabras

Hay una página de contacto, no tres. La página decide dónde va cada cosa. Las palabras vienen de tres archivos, uno por idioma, con la misma lista de etiquetas en cada uno.

Si se cambia el diseño una vez, los tres idiomas lo reciben. Si se cambia una frase, se ven sus dos parejas bajo la misma etiqueta en los otros archivos.

Copiar una página entera y traducirla parece más rápido el primer día. Deja tres páginas que arreglar todos los días siguientes.

## Las tres cambian juntas o no cambia nada

Nuestra regla es que un cambio en el texto en inglés incluye el francés y el español en el mismo trabajo. No después, no en una tarea aparte.

El motivo es sencillo. "Lo traducimos la semana que viene" crea un tiempo en que el sitio se contradice, y las tareas aparte se olvidan. Si la traducción no está lista, el cambio no está listo.

## Lo que se olvida

El texto principal es fácil de recordar. Esto es lo que suele quedarse en inglés:

- Los mensajes de error de los formularios
- Las descripciones de imágenes, que los lectores de pantalla leen en voz alta
- Los botones que solo aparecen en casos especiales
- Las fechas y los importes, que se escriben distinto en cada idioma
- El título y el resumen que muestran los buscadores
- La página de "no encontrado"

Tenemos esa lista en las reglas del proyecto y se aplica a cada cambio. Un mensaje de error suele ser el momento en que un visitante más necesita entenderle, y es el que más probablemente esté en el idioma equivocado.

## Los datos viven en un solo lugar

Algunas cosas no deberían traducirse: precios, teléfonos, direcciones, nombres legales, fechas. Si un dato está dentro de una frase en tres archivos, se actualizará en dos de ellos.

Nuestra dirección y nuestros correos de contacto viven en un solo archivo de ajustes. El texto de cada idioma tiene un hueco donde van. Cuando cambia una dirección, la cambiamos una vez.

## Decir a los buscadores cómo se relacionan las páginas

Cada página enumera sus tres versiones en su código, para que un buscador muestre la página en francés a quien habla francés. Cada página también se nombra como el original de su propio idioma. Sin eso, un buscador puede decidir que las tres son copias y mostrar la que quiera.

Al revisarlo encontramos un error silencioso: direcciones que no existían mostraban un mensaje de "no encontrado", pero decían a los buscadores que todo estaba bien. Para una persona se veía correcto. Para un buscador, cada dirección mal escrita era una página real. Ahora esas direcciones dan una respuesta de "no encontrado" de verdad, en el idioma del visitante.

Escriba una dirección inventada en su propio sitio y pregunte a alguien técnico qué código devuelve. Debería ser 404.

## Escribir un inglés que se pueda traducir

Las frases cortas sobreviven a la traducción. Los modismos no. También dejamos espacio en el diseño, porque el francés y el español suelen necesitar más lugar que el inglés para decir lo mismo. Un botón que encaja perfecto en inglés se romperá en francés.

Acuerde pronto las palabras que más importan y anótelas. En francés de Canadá, a las cookies les decimos "témoins". En español hay que decidir entre tú y usted. Si nadie decide, cada página decide por su cuenta.

## Cuándo no valen la pena tres idiomas

Cada idioma es un costo permanente, no un gasto único. Antes de añadir uno, preguntaríamos:

- ¿Ya le escriben clientes en ese idioma?
- ¿Alguien puede responderles en ese idioma?
- ¿Lo mantendrá al día durante años?

Si la segunda respuesta es no, espere. Una página bien traducida que lleva a una respuesta solo en inglés es una promesa que no puede cumplir.

## La misma idea fuera de la web

Cambie "idioma" por "canal de venta", "región" o "lista de precios". Una estructura, valores separados, un solo hogar para cada dato y cambios que salen juntos. Casi todo lo que se llama problema de traducción es en realidad una pregunta sobre dónde se guarda la verdad.
`.trim(),
    },
  },
  {
    slug: 'release-software-safely-with-a-small-team',
    category: 'technology',
    publishedAt: '2026-12-31',
    updatedAt: '2026-12-31',
    relatedSlugs: ['stop-automations-sending-the-same-email-twice', 'why-erp-projects-fail'],
    relatedSolutionSlugs: ['custom-api-development', 'project-management'],
    en: {
      title: 'How a small team can release software without holding its breath',
      excerpt: 'We moved our website releases off our host’s build service and onto our own machine. The move taught us four things about safe releases, including a safety check that was quietly doing nothing.',
      tags: ['Releases', 'Software', 'Operations'],
      content: `
Releasing software should be boring. For many small teams it is the opposite: someone presses a button late in the day, then refreshes the page and hopes.

In November 2026 we changed how this website is released. Our hosting company used to build each version for us. We now build it ourselves and hand over the finished result. The aim was to lower our build costs. What we gained was a better understanding of what a safe release needs, whatever tools you use.

## Build from a clean copy

Our release script does not use the folder we work in. It makes a fresh copy of the approved version in a temporary place, builds there, and deletes it afterwards.

This removes a whole family of surprises. Half-finished work cannot slip into a release. A file that exists only on one person's computer cannot make the build pass. What goes live is exactly the version that was approved.

## Build on the same kind of machine you run on

Our first attempt built the site directly on a Mac. The servers run Linux. Some parts of a modern website, such as the one that resizes images, come in a different version for each system. A build made on the wrong one can look complete and still fail when a page needs that part.

We now build inside a container that matches the servers. It is a little slower, and it means a result that works here works there.

The wider point is true of any system change. Test in conditions like the real ones. An ERP tested with twenty tidy sample orders has not been tested.

## Put the new version up before sending anyone to it

The release happens in two steps. First, the new version goes onto the servers at a private address, and no visitor sees it. The script opens it and checks that it answers properly. Only then does it point the public address at the new version.

If the new version is broken, we find out while everyone is still using the old one.

You can ask for this in any project. "Can we have the new one running beside the old one, and check it, before we switch?" is a fair question for a website, a warehouse system or a phone menu.

## Know how to go back before you go forward

Before switching, the script notes which version is live. After switching, it checks the public site again. If the site answers with a server error, the script puts the previous version back on its own.

Going back must not depend on someone working out how to do it under pressure. If the way back has never been written down, it does not exist.

## The safety check that did nothing

Here is the part we are least proud of, and the most useful. That final check, the one that looks at the public site after the switch, was being skipped.

The script asked the hosting company which web addresses belonged to the project, then checked the first one. For newer projects, that particular list comes back empty. With no address to check, the script skipped the check and reported success. The rollback depended on the check, so that would never have run either.

Nothing looked wrong. Every release said it had gone well.

We fixed it by asking for the address in a different way. The lesson is the one we keep: a check that has nothing to check should fail, loudly. Passing because there was nothing to look at is the most dangerous kind of pass.

It is worth looking for this in your own business. A backup job that reports success on an empty folder. An approval step that approves itself when nobody is assigned. A stock report that shows no errors because the feed stopped. Each one looks healthy precisely because it has stopped working.

## A short list for your next release

- Is it built from the approved version, and only that?
- Was it tested somewhere that resembles the real thing?
- Can we see it working before customers do?
- Do we know, in writing, how to go back, and who decides?
- After the switch, does something check the real address?
- If that check finds nothing to check, does it tell us?

None of this needs a large team. Ours is one script and a habit of asking what would happen if a step quietly did nothing.
`.trim(),
    },
    fr: {
      title: 'Comment une petite équipe peut publier un logiciel sans retenir son souffle',
      excerpt: 'Nous avons sorti la construction de notre site du service de notre hébergeur pour la faire sur notre propre machine. Ce changement nous a appris quatre choses, dont une vérification de sécurité qui, discrètement, ne faisait rien.',
      tags: ['Mises en ligne', 'Logiciel', 'Opérations'],
      content: `
Publier un logiciel devrait être ennuyeux. Pour beaucoup de petites équipes, c’est le contraire : quelqu’un appuie sur un bouton en fin de journée, puis recharge la page en espérant.

En novembre 2026, nous avons changé la façon dont ce site est mis en ligne. Notre hébergeur construisait chaque version pour nous. Nous la construisons maintenant nous-mêmes et lui remettons le résultat fini. Le but était de réduire nos coûts de construction. Nous y avons surtout gagné une meilleure compréhension de ce qu’exige une mise en ligne sûre, peu importe les outils.

## Construire à partir d’une copie propre

Notre script de mise en ligne n’utilise pas le dossier où nous travaillons. Il fait une copie fraîche de la version approuvée dans un endroit temporaire, construit là, puis l’efface.

Cela élimine toute une famille de surprises. Un travail à moitié fini ne peut pas se glisser dans la version publiée. Un fichier présent sur un seul ordinateur ne peut pas faire réussir la construction. Ce qui est mis en ligne est exactement la version approuvée.

## Construire sur le même genre de machine que celle qui sert

Notre premier essai construisait le site directement sur un Mac. Les serveurs utilisent Linux. Certaines pièces d’un site moderne, comme celle qui redimensionne les images, existent en versions différentes selon le système. Une construction faite sur le mauvais peut sembler complète et échouer quand même dès qu’une page a besoin de cette pièce.

Nous construisons maintenant dans un conteneur identique aux serveurs. C’est un peu plus lent, et ce qui fonctionne ici fonctionne là-bas.

Le principe vaut pour tout changement de système. Testez dans des conditions proches du réel. Un ERP testé avec vingt commandes bien rangées n’a pas été testé.

## Installer la nouvelle version avant d’y envoyer qui que ce soit

La mise en ligne se fait en deux temps. D’abord, la nouvelle version est installée sur les serveurs à une adresse privée, et aucun visiteur ne la voit. Le script l’ouvre et vérifie qu’elle répond bien. Ensuite seulement, il dirige l’adresse publique vers la nouvelle version.

Si la nouvelle version est brisée, nous l’apprenons pendant que tout le monde utilise encore l’ancienne.

Vous pouvez le demander dans n’importe quel projet. « Peut-on faire tourner le nouveau à côté de l’ancien, et le vérifier, avant de basculer? » est une question légitime pour un site web, un système d’entrepôt ou un menu téléphonique.

## Savoir revenir avant d’avancer

Avant de basculer, le script note quelle version est en ligne. Après, il vérifie de nouveau le site public. Si le site répond par une erreur de serveur, le script remet lui-même la version précédente.

Le retour en arrière ne doit pas dépendre d’une personne qui cherche comment faire sous pression. Si le chemin du retour n’a jamais été écrit, il n’existe pas.

## La vérification qui ne vérifiait rien

Voici la partie dont nous sommes le moins fiers, et la plus utile. Cette dernière vérification, celle du site public après la bascule, était sautée.

Le script demandait à l’hébergeur quelles adresses web appartenaient au projet, puis vérifiait la première. Pour les projets récents, cette liste revient vide. Sans adresse à vérifier, le script sautait la vérification et annonçait un succès. Le retour en arrière dépendait de cette vérification; il n’aurait donc jamais eu lieu non plus.

Rien ne semblait anormal. Chaque mise en ligne disait s’être bien passée.

Nous l’avons corrigé en demandant l’adresse autrement. La leçon que nous gardons : une vérification qui n’a rien à vérifier doit échouer, bruyamment. Réussir parce qu’il n’y avait rien à regarder est la réussite la plus dangereuse.

Cherchez cela dans votre entreprise. Une sauvegarde qui annonce un succès sur un dossier vide. Une étape d’approbation qui s’approuve elle-même quand personne n’est désigné. Un rapport de stock sans erreur parce que le flux s’est arrêté. Chacun a l’air en santé justement parce qu’il a cessé de fonctionner.

## Une courte liste pour votre prochaine mise en ligne

- Est-elle construite à partir de la version approuvée, et d’elle seule?
- A-t-elle été testée dans un endroit qui ressemble au vrai?
- Pouvons-nous la voir fonctionner avant les clients?
- Savons-nous, par écrit, comment revenir en arrière, et qui décide?
- Après la bascule, quelque chose vérifie-t-il la vraie adresse?
- Si cette vérification ne trouve rien à vérifier, nous le dit-elle?

Rien de cela n’exige une grande équipe. La nôtre, c’est un script et l’habitude de se demander ce qui arriverait si une étape, discrètement, ne faisait rien.
`.trim(),
    },
    es: {
      title: 'Cómo un equipo pequeño puede publicar software sin contener la respiración',
      excerpt: 'Sacamos la construcción de nuestro sitio del servicio de nuestro proveedor y la pasamos a nuestra propia máquina. El cambio nos enseñó cuatro cosas, entre ellas una comprobación de seguridad que, en silencio, no hacía nada.',
      tags: ['Publicaciones', 'Software', 'Operaciones'],
      content: `
Publicar software debería ser aburrido. Para muchos equipos pequeños es lo contrario: alguien pulsa un botón al final del día, recarga la página y espera que salga bien.

En noviembre de 2026 cambiamos la forma de publicar este sitio. Nuestra empresa de alojamiento construía cada versión por nosotros. Ahora la construimos nosotros y le entregamos el resultado terminado. El objetivo era bajar los costos de construcción. Lo que ganamos fue entender mejor qué necesita una publicación segura, sin importar las herramientas.

## Construir desde una copia limpia

Nuestro programa de publicación no usa la carpeta en la que trabajamos. Hace una copia nueva de la versión aprobada en un lugar temporal, construye allí y la borra al terminar.

Esto elimina toda una familia de sorpresas. Un trabajo a medias no puede colarse. Un archivo que existe solo en la computadora de una persona no puede hacer que la construcción pase. Lo que sale en vivo es exactamente la versión aprobada.

## Construir en el mismo tipo de máquina en que se ejecuta

Nuestro primer intento construía el sitio directamente en una Mac. Los servidores usan Linux. Algunas piezas de un sitio moderno, como la que cambia el tamaño de las imágenes, vienen en una versión distinta para cada sistema. Una construcción hecha en el sistema equivocado puede parecer completa y fallar cuando una página necesita esa pieza.

Ahora construimos dentro de un contenedor igual a los servidores. Es un poco más lento, y lo que funciona aquí funciona allá.

La idea vale para cualquier cambio de sistema. Pruebe en condiciones parecidas a las reales. Un ERP probado con veinte pedidos ordenados de muestra no se ha probado.

## Subir la versión nueva antes de enviar a nadie

La publicación ocurre en dos pasos. Primero, la versión nueva se sube a los servidores en una dirección privada y ningún visitante la ve. El programa la abre y comprueba que responde bien. Solo entonces apunta la dirección pública a la versión nueva.

Si la versión nueva está rota, nos enteramos mientras todos siguen usando la anterior.

Puede pedirlo en cualquier proyecto. "¿Podemos tener el nuevo funcionando junto al viejo, y revisarlo, antes de cambiar?" es una pregunta justa para un sitio web, un sistema de almacén o un menú telefónico.

## Saber volver antes de avanzar

Antes de cambiar, el programa anota qué versión está en vivo. Después, comprueba otra vez el sitio público. Si responde con un error de servidor, el programa vuelve a poner la versión anterior por su cuenta.

Volver atrás no debe depender de que alguien averigüe cómo hacerlo bajo presión. Si el camino de vuelta nunca se escribió, no existe.

## La comprobación que no hacía nada

Esta es la parte de la que menos orgullosos estamos, y la más útil. Esa última comprobación, la que mira el sitio público después del cambio, se estaba saltando.

El programa preguntaba a la empresa de alojamiento qué direcciones web pertenecían al proyecto y revisaba la primera. En los proyectos más nuevos, esa lista llega vacía. Sin dirección que revisar, el programa se saltaba la comprobación e informaba de éxito. La vuelta atrás dependía de esa comprobación, así que tampoco habría ocurrido nunca.

Nada parecía ir mal. Cada publicación decía que había salido bien.

Lo arreglamos pidiendo la dirección de otra manera. La lección con la que nos quedamos: una comprobación que no tiene nada que comprobar debe fallar, y hacerlo de forma visible. Aprobar porque no había nada que mirar es el aprobado más peligroso.

Vale la pena buscar esto en su propio negocio. Una copia de seguridad que informa de éxito con una carpeta vacía. Un paso de aprobación que se aprueba solo cuando no hay nadie asignado. Un informe de inventario sin errores porque la fuente se detuvo. Cada uno se ve sano justamente porque dejó de funcionar.

## Una lista corta para su próxima publicación

- ¿Se construyó desde la versión aprobada, y solo desde ella?
- ¿Se probó en un lugar que se parece al real?
- ¿Podemos verla funcionar antes que los clientes?
- ¿Sabemos, por escrito, cómo volver atrás y quién decide?
- Después del cambio, ¿algo comprueba la dirección real?
- Si esa comprobación no encuentra nada que comprobar, ¿nos lo dice?

Nada de esto exige un equipo grande. Lo nuestro es un programa y la costumbre de preguntar qué pasaría si un paso, en silencio, no hiciera nada.
`.trim(),
    },
  },
]
