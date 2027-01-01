import type { BuiltInsight } from './insights'

export const builtA: BuiltInsight[] = [
  {
    slug: 'public-data-pipeline-one-connector-per-source',
    category: 'integration',
    publishedAt: '2026-12-31',
    updatedAt: '2026-12-31',
    relatedSlugs: ['database-bill-read-only-what-a-page-shows', 'system-integration-guide'],
    relatedSolutionSlugs: ['system-integration', 'api-integrations'],
    en: {
      title: 'How we pull public data from four countries without it falling over',
      excerpt: 'Our site reads contract notices and wage figures from government sources in Canada, the US, the UK and Australia. Here is the shape that keeps one broken source from breaking the rest.',
      tags: ['Data pipeline', 'Integration', 'Public data'],
      content: `
This website shows government contract notices and wage figures from Canada, the United States, the United Kingdom and Australia. None of those sources were designed to work together. One publishes a spreadsheet file, another an API that returns pages of results, another a bulk download. They use different codes for the same kind of work, and they change without telling us.

This is the same problem most companies have with their own systems: several sources, each with its own habits, feeding one place people need to trust. Here is how we built ours.

## One small connector per source

Every source has its own connector: one file that knows how to fetch that source and turn it into our format. The file also carries the source's name, web address, licence and the credit line the licence asks for.

Everything else is shared. The connectors do not know about the database, the schedule or each other. They return rows, and a shared runner does the rest.

The result is that adding a source means adding a file. Removing one means deleting a file. When the UK feed changes its layout, we open the UK connector and nothing else.

## Agree on the shape before you fetch anything

We decided what a tender, an award and a wage figure look like before writing the first connector. A tender has a title, a buyer, a closing date and a link back to the original notice. Each connector's job is to fill that shape.

Some sources cannot fill every field. CanadaBuys open notices, for example, do not give us a value, so the value stays empty. We do not guess. A blank field on the page is honest, and a guessed one would spoil every total built on top of it.

## Expect the source to be slow, busy or down

Each request goes through one shared function that follows a few rules:

- It leaves a gap between requests to the same site, one second by default.
- It gives up waiting after a set time instead of hanging.
- If the site says it is busy, it waits for as long as the site asks, then tries again.
- After several failed tries it stops and reports the error.
- It says who we are and how to reach us, so a site owner can complain to a person.

These are manners as much as engineering. Public sources are shared, and the ones that get hammered tend to add locks.

## Check that you received what you asked for

A source in trouble often answers with a web page saying sorry. The request looks successful, and the content is useless. Our fetch function checks that a data source really sent data, and raises an error if it sent a web page. Without that check, a bad morning at a government site would become a quiet hole in our tables.

## Make it safe to run twice

Every row has a key made from the source and the source's own reference number. When a run brings in a row we already have, it updates that row. It does not add a second one.

This matters more than it sounds. Jobs fail halfway. Someone runs one by hand to check something. If running twice creates duplicates, people become afraid to run it at all. If running twice is harmless, the fix for most problems is to run it again.

## Write down every run

Each run leaves a line in a log table: which source, when it started, when it finished, how many rows, and the error if there was one. A source that fails is marked as failed, and the run moves on to the next one. One country having a bad day does not stop the other three.

The same log feeds the "last updated" line that visitors see under the data. We did not build a separate status page. The page tells the reader how fresh the data is, using the record the job already keeps.

## Run each group on the schedule it deserves

Contract notices change daily, so they refresh daily. Wage figures and code lists change far less often, so they refresh weekly. Refreshing everything every hour would cost more and tell nobody anything new.

## What to take from this for your own systems

Replace "government source" with "online store", "warehouse system" and "accounting package", and the list holds:

- Keep one connector per system, and keep what is special about that system inside it.
- Agree on the shared shape first.
- Leave gaps empty. Never fill them with guesses.
- Make every job safe to repeat.
- Record every run, and show people how old the data is.

Integrations rarely fail because someone chose the wrong tool. They fail because nobody decided what should happen on the day a source misbehaves. Decide that first, while it is calm.
`.trim(),
    },
    fr: {
      title: 'Comment nous récupérons des données publiques de quatre pays sans que tout s’écroule',
      excerpt: 'Notre site lit des avis de marchés et des données salariales de sources gouvernementales du Canada, des États-Unis, du Royaume-Uni et de l’Australie. Voici la structure qui empêche une source en panne de bloquer les autres.',
      tags: ['Pipeline de données', 'Intégration', 'Données publiques'],
      content: `
Ce site affiche des avis de marchés publics et des données salariales du Canada, des États-Unis, du Royaume-Uni et de l’Australie. Aucune de ces sources n’a été conçue pour fonctionner avec les autres. L’une publie un fichier de type tableur, une autre une API qui renvoie des pages de résultats, une autre un téléchargement en bloc. Elles emploient des codes différents pour le même genre de travail, et elles changent sans nous prévenir.

C’est le problème que vivent la plupart des entreprises avec leurs propres systèmes : plusieurs sources, chacune avec ses habitudes, qui alimentent un endroit auquel les gens doivent pouvoir se fier. Voici comment nous avons construit le nôtre.

## Un petit connecteur par source

Chaque source a son propre connecteur : un fichier qui sait comment la lire et la convertir dans notre format. Ce fichier contient aussi le nom de la source, son adresse web, sa licence et la mention exigée par cette licence.

Tout le reste est commun. Les connecteurs ne connaissent ni la base de données, ni l’horaire, ni les autres connecteurs. Ils renvoient des lignes, et un programme commun fait le reste.

Ajouter une source revient donc à ajouter un fichier. En retirer une revient à supprimer un fichier. Quand le flux britannique change de structure, nous ouvrons le connecteur britannique et rien d’autre.

## S’entendre sur la forme avant de récupérer quoi que ce soit

Nous avons décidé à quoi ressemblent un appel d’offres, un contrat attribué et une donnée salariale avant d’écrire le premier connecteur. Un appel d’offres a un titre, un acheteur, une date de clôture et un lien vers l’avis d’origine. Le travail de chaque connecteur est de remplir cette forme.

Certaines sources ne peuvent pas remplir tous les champs. Les avis ouverts d’AchatsCanada, par exemple, ne nous donnent pas de valeur, alors la valeur reste vide. Nous ne devinons pas. Un champ vide est honnête, tandis qu’un champ deviné fausserait tous les totaux calculés à partir de lui.

## Prévoir une source lente, occupée ou en panne

Chaque requête passe par une seule fonction commune, qui suit quelques règles :

- Elle laisse un délai entre deux requêtes au même site, une seconde par défaut.
- Elle cesse d’attendre après un temps fixé au lieu de rester bloquée.
- Si le site se dit occupé, elle attend le temps demandé, puis réessaie.
- Après plusieurs échecs, elle s’arrête et signale l’erreur.
- Elle indique qui nous sommes et comment nous joindre, pour que le responsable du site puisse écrire à une vraie personne.

C’est autant de la politesse que de la technique. Les sources publiques sont partagées, et celles qu’on surcharge finissent par ajouter des verrous.

## Vérifier qu’on a reçu ce qu’on a demandé

Une source en difficulté répond souvent par une page web d’excuses. La requête semble réussie, mais le contenu est inutilisable. Notre fonction vérifie qu’une source de données a bien envoyé des données, et déclenche une erreur si elle a reçu une page web. Sans ce contrôle, une mauvaise matinée sur un site gouvernemental deviendrait un trou silencieux dans nos tables.

## Pouvoir relancer sans risque

Chaque ligne a une clé composée de la source et du numéro de référence de cette source. Quand une exécution rapporte une ligne que nous avons déjà, elle la met à jour. Elle n’en ajoute pas une deuxième.

C’est plus important qu’il n’y paraît. Des tâches échouent à mi-chemin. Quelqu’un en lance une à la main pour vérifier un point. Si une deuxième exécution crée des doublons, les gens n’osent plus la lancer. Si elle est sans danger, la solution à la plupart des problèmes est de recommencer.

## Noter chaque exécution

Chaque exécution laisse une ligne dans un journal : la source, l’heure de début, l’heure de fin, le nombre de lignes et l’erreur, s’il y en a une. Une source qui échoue est marquée en échec, et le programme passe à la suivante. La mauvaise journée d’un pays n’arrête pas les trois autres.

Ce même journal alimente la mention de mise à jour que les visiteurs voient sous les données. Nous n’avons pas construit de page d’état séparée. La page indique la fraîcheur des données à partir du registre que la tâche tient déjà.

## Donner à chaque groupe l’horaire qu’il mérite

Les avis de marchés changent chaque jour, alors ils sont actualisés chaque jour. Les salaires et les listes de codes changent beaucoup moins souvent, alors ils le sont chaque semaine. Tout actualiser chaque heure coûterait plus cher sans rien apprendre à personne.

## Ce que vous pouvez en retenir pour vos systèmes

Remplacez « source gouvernementale » par « boutique en ligne », « système d’entrepôt » et « logiciel comptable », et la liste tient toujours :

- Gardez un connecteur par système, et laissez-y ce que ce système a de particulier.
- Entendez-vous d’abord sur la forme commune.
- Laissez les trous vides. Ne les remplissez jamais avec des suppositions.
- Faites en sorte que chaque tâche puisse être relancée sans danger.
- Notez chaque exécution, et montrez aux gens l’âge des données.

Les intégrations échouent rarement parce qu’on a choisi le mauvais outil. Elles échouent parce que personne n’a décidé quoi faire le jour où une source se comporte mal. Décidez-le d’abord, pendant que tout est calme.
`.trim(),
    },
    es: {
      title: 'Cómo reunimos datos públicos de cuatro países sin que todo se caiga',
      excerpt: 'Nuestro sitio lee licitaciones y datos salariales de fuentes oficiales de Canadá, Estados Unidos, Reino Unido y Australia. Esta es la estructura que evita que una fuente caída arrastre a las demás.',
      tags: ['Canal de datos', 'Integración', 'Datos públicos'],
      content: `
Este sitio muestra licitaciones públicas y datos salariales de Canadá, Estados Unidos, Reino Unido y Australia. Ninguna de esas fuentes se diseñó para trabajar con las otras. Una publica un archivo de tipo hoja de cálculo, otra una API que devuelve páginas de resultados, otra una descarga masiva. Usan códigos distintos para el mismo tipo de trabajo y cambian sin avisar.

Es el mismo problema que tienen la mayoría de las empresas con sus propios sistemas: varias fuentes, cada una con sus costumbres, que alimentan un lugar en el que la gente necesita confiar. Así construimos el nuestro.

## Un conector pequeño por fuente

Cada fuente tiene su propio conector: un archivo que sabe cómo leerla y convertirla a nuestro formato. Ese archivo también guarda el nombre de la fuente, su dirección web, su licencia y el texto de reconocimiento que la licencia pide.

Todo lo demás es común. Los conectores no conocen la base de datos, ni el calendario, ni a los otros conectores. Devuelven filas, y un programa compartido hace el resto.

Por eso, sumar una fuente es sumar un archivo. Quitar una es borrar un archivo. Cuando la fuente británica cambia su estructura, abrimos el conector británico y nada más.

## Acordar la forma antes de traer nada

Decidimos cómo se ven una licitación, una adjudicación y un dato salarial antes de escribir el primer conector. Una licitación tiene un título, un comprador, una fecha de cierre y un enlace al aviso original. El trabajo de cada conector es llenar esa forma.

Algunas fuentes no pueden llenar todos los campos. Los avisos abiertos de CanadaBuys, por ejemplo, no nos dan un valor, así que el valor queda vacío. No adivinamos. Un campo vacío es honesto, y uno adivinado echaría a perder todos los totales que se calculan con él.

## Contar con que la fuente esté lenta, ocupada o caída

Cada solicitud pasa por una sola función común que sigue unas pocas reglas:

- Deja una pausa entre solicitudes al mismo sitio, un segundo por defecto.
- Deja de esperar después de un tiempo fijo en lugar de quedarse colgada.
- Si el sitio dice que está ocupado, espera lo que el sitio pide y vuelve a intentar.
- Tras varios intentos fallidos, se detiene e informa del error.
- Dice quiénes somos y cómo contactarnos, para que el responsable del sitio pueda escribir a una persona.

Esto es tanto cortesía como ingeniería. Las fuentes públicas son compartidas, y las que reciben demasiada carga acaban poniendo candados.

## Comprobar que llegó lo que se pidió

Una fuente con problemas suele responder con una página web que pide disculpas. La solicitud parece correcta, pero el contenido no sirve. Nuestra función comprueba que una fuente de datos envió datos de verdad, y da un error si recibió una página web. Sin ese control, una mala mañana en un sitio oficial se convertiría en un hueco silencioso en nuestras tablas.

## Que se pueda ejecutar dos veces sin riesgo

Cada fila tiene una clave formada por la fuente y el número de referencia de esa fuente. Cuando una ejecución trae una fila que ya tenemos, la actualiza. No añade otra.

Importa más de lo que parece. Las tareas fallan a la mitad. Alguien lanza una a mano para revisar algo. Si repetirla crea duplicados, la gente deja de atreverse. Si repetirla es inofensivo, la solución a la mayoría de los problemas es volver a ejecutarla.

## Anotar cada ejecución

Cada ejecución deja una línea en un registro: la fuente, la hora de inicio, la hora de fin, cuántas filas y el error, si lo hubo. Una fuente que falla queda marcada como fallida y el programa sigue con la siguiente. El mal día de un país no detiene a los otros tres.

Ese mismo registro alimenta la línea de actualización que los visitantes ven debajo de los datos. No construimos una página de estado aparte. La página dice qué tan recientes son los datos usando el registro que la tarea ya lleva.

## Dar a cada grupo el calendario que merece

Las licitaciones cambian a diario, así que se actualizan a diario. Los salarios y las listas de códigos cambian mucho menos, así que se actualizan cada semana. Actualizar todo cada hora costaría más y no le diría nada nuevo a nadie.

## Qué puede aprovechar para sus propios sistemas

Cambie "fuente oficial" por "tienda en línea", "sistema de almacén" y "programa de contabilidad", y la lista sigue valiendo:

- Tenga un conector por sistema, y deje dentro de él lo que ese sistema tiene de especial.
- Acuerde primero la forma común.
- Deje vacíos los huecos. Nunca los llene con suposiciones.
- Haga que cada tarea se pueda repetir sin peligro.
- Anote cada ejecución y muestre a la gente la edad de los datos.

Las integraciones rara vez fallan por elegir la herramienta equivocada. Fallan porque nadie decidió qué debe pasar el día en que una fuente se porta mal. Decídalo primero, mientras todo está en calma.
`.trim(),
    },
  },
  {
    slug: 'database-bill-read-only-what-a-page-shows',
    category: 'operations',
    publishedAt: '2026-12-31',
    updatedAt: '2026-12-31',
    relatedSlugs: ['public-data-pipeline-one-connector-per-source', 'move-leads-from-spreadsheet-to-database'],
    relatedSolutionSlugs: ['system-integration', 'custom-api-development'],
    en: {
      title: 'Our pages read 20 million database rows in seven weeks. Here is what fixed it',
      excerpt: 'Nothing was broken and no page was slow. Then we passed our hosting plan’s data limit. The cause was a habit most systems share: reading everything to show a little.',
      tags: ['Databases', 'Performance', 'Cost control'],
      content: `
In December 2026 we went over our database plan's data transfer limit. Nothing looked wrong. Pages loaded quickly, no job had failed, and we do not have a large amount of data.

When we added it up, our public pages had read about 20 million rows in seven weeks. Here is where they came from, and the three changes that fixed it.

## Many pages, each doing one wasteful thing

Our site has pages that show what it costs to run a manual process in a given region, and pages that show what a given public buyer has purchased. There are hundreds of them, in three languages.

Each regional page needs to compare its region with the rest of the country. So each one asked the database for the whole country's wage list, then used a small part of it. Each buyer page had to match the name in its web address to a real buyer. So each one asked for the full list of buyers, found one, and threw the rest away.

One page doing this is nothing. Hundreds of pages, in three languages, rebuilt as their saved copies expired and as search engines visited, is 20 million rows.

## Why nobody noticed

Each single query was fast. That is what makes this kind of problem hard to see. We were watching page speed and errors, and both were fine. The thing that was growing, the amount of data leaving the database, was not on any screen we looked at.

If you run systems with a usage limit, whether it is rows, messages, API calls or storage, the limit needs to be on a dashboard. Otherwise the first alert is the invoice, or the day the service stops.

## Change one: read shared lists once a day

The wage list changes weekly at most. The buyer list changes daily. There was no reason to read either of them every time a page was built.

We now read each list once, keep the copy for a day, and let every page share it. This was most of the saving, and it was a few lines of code.

The question to ask of any repeated read is simple: how often does this change? If the answer is "weekly", nothing should be reading it every minute.

## Change two: ask only for the columns you show

Many of our queries asked for every column in the table. It is the easy way to write a query, and it is fine while you are building. But our contract tables carry classification codes and internal ids that no visitor ever sees. Those unseen columns were about a third of every row.

We listed the columns each page displays and asked for only those. Nobody can see the difference, and every read became lighter.

## Change three: let the database count

One page showed a total: how many software interfaces we track. To get that number, the code fetched every name and counted them. The database can count by itself and send back one number. So now it does.

It is a small thing, but it is the same mistake in miniature. Moving data so you can work on it somewhere else is the expensive part. Do the work where the data lives.

## How to look for this in your own systems

You do not need to be technical to ask these questions:

- Which of our services have a usage limit, and where can we see how close we are?
- Which reports pull a full export to show one number?
- Which syncs copy every record each time, when only a few changed?
- What is the slowest-changing list we have, and how often do we read it?

The pattern shows up well beyond websites. A nightly job that copies every customer to another system when twelve changed. A spreadsheet that imports a whole ledger to show one balance. They work, until volume doubles or a plan limit arrives.

## The lesson we kept

We had tested that the pages were right and that they were quick. We had not tested what they cost. Before adding a page that will exist hundreds of times, work out what one copy reads, and multiply. It takes a minute, and it would have caught this on day one.
`.trim(),
    },
    fr: {
      title: 'Nos pages ont lu 20 millions de lignes en sept semaines. Voici ce qui a réglé le problème',
      excerpt: 'Rien n’était en panne et aucune page n’était lente. Puis nous avons dépassé la limite de données de notre forfait. La cause est une habitude très répandue : tout lire pour en montrer un peu.',
      tags: ['Bases de données', 'Performance', 'Maîtrise des coûts'],
      content: `
En décembre 2026, nous avons dépassé la limite de transfert de données de notre forfait de base de données. Rien ne semblait anormal. Les pages se chargeaient vite, aucune tâche n’avait échoué, et nous n’avons pas énormément de données.

En faisant le calcul, nous avons constaté que nos pages publiques avaient lu environ 20 millions de lignes en sept semaines. Voici d’où elles venaient, et les trois changements qui ont réglé le problème.

## Beaucoup de pages, chacune avec le même gaspillage

Notre site a des pages qui montrent ce que coûte un processus manuel dans une région, et d’autres qui montrent ce qu’un acheteur public a acheté. Il y en a des centaines, en trois langues.

Chaque page régionale doit comparer sa région au reste du pays. Chacune demandait donc à la base la liste des salaires du pays entier, puis n’en utilisait qu’une petite partie. Chaque page d’acheteur devait faire correspondre le nom dans son adresse web à un acheteur réel. Chacune demandait donc la liste complète des acheteurs, en trouvait un et jetait le reste.

Une seule page qui fait cela, ce n’est rien. Des centaines de pages, en trois langues, reconstruites à mesure que leurs copies expirent et que les moteurs de recherche passent, cela donne 20 millions de lignes.

## Pourquoi personne ne l’a vu

Chaque requête, prise seule, était rapide. C’est ce qui rend ce genre de problème difficile à voir. Nous surveillions la vitesse des pages et les erreurs, et les deux allaient bien. Ce qui augmentait, la quantité de données qui sortait de la base, n’apparaissait sur aucun écran que nous regardions.

Si vos systèmes ont une limite d’utilisation, en lignes, en messages, en appels d’API ou en stockage, cette limite doit figurer sur un tableau de bord. Sinon, la première alerte est la facture, ou le jour où le service s’arrête.

## Premier changement : lire les listes communes une fois par jour

La liste des salaires change au plus une fois par semaine. Celle des acheteurs change chaque jour. Il n’y avait aucune raison de les lire chaque fois qu’une page était construite.

Nous lisons maintenant chaque liste une fois, nous gardons la copie pendant une journée, et toutes les pages la partagent. C’est l’essentiel de l’économie, et cela tient en quelques lignes de code.

La question à poser pour toute lecture répétée est simple : à quelle fréquence cette donnée change-t-elle? Si la réponse est « chaque semaine », rien ne devrait la lire chaque minute.

## Deuxième changement : ne demander que les colonnes affichées

Beaucoup de nos requêtes demandaient toutes les colonnes de la table. C’est la façon facile d’écrire une requête, et elle convient pendant la construction. Mais nos tables de contrats contiennent des codes de classification et des identifiants internes qu’aucun visiteur ne voit. Ces colonnes invisibles représentaient environ le tiers de chaque ligne.

Nous avons dressé la liste des colonnes que chaque page affiche, et nous ne demandons plus que celles-là. Personne ne voit la différence, et chaque lecture est plus légère.

## Troisième changement : laisser la base compter

Une page affichait un total : le nombre d’interfaces logicielles que nous suivons. Pour l’obtenir, le code récupérait chaque nom, puis les comptait. La base sait compter seule et renvoyer un seul nombre. C’est ce qu’elle fait maintenant.

C’est un détail, mais c’est la même erreur en miniature. Ce qui coûte cher, c’est de déplacer les données pour les traiter ailleurs. Faites le travail là où elles se trouvent.

## Comment chercher cela dans vos systèmes

Ces questions n’exigent aucune compétence technique :

- Lesquels de nos services ont une limite d’utilisation, et où voyons-nous à quel point nous en sommes proches?
- Quels rapports tirent une exportation complète pour montrer un seul chiffre?
- Quelles synchronisations copient tous les enregistrements chaque fois, alors que quelques-uns seulement ont changé?
- Quelle est la liste qui change le moins, et à quelle fréquence la lisons-nous?

Le phénomène dépasse largement les sites web. Une tâche de nuit qui copie tous les clients vers un autre système alors que douze ont changé. Un tableur qui importe un grand livre entier pour afficher un solde. Tout cela fonctionne, jusqu’à ce que le volume double ou qu’une limite arrive.

## La leçon que nous avons gardée

Nous avions vérifié que les pages étaient justes et rapides. Nous n’avions pas vérifié ce qu’elles coûtaient. Avant d’ajouter une page qui existera en centaines d’exemplaires, calculez ce que lit un exemplaire, puis multipliez. Cela prend une minute, et nous aurions repéré le problème dès le premier jour.
`.trim(),
    },
    es: {
      title: 'Nuestras páginas leyeron 20 millones de filas en siete semanas. Esto fue lo que lo arregló',
      excerpt: 'Nada estaba roto y ninguna página iba lenta. Entonces superamos el límite de datos de nuestro plan. La causa es un hábito muy común: leerlo todo para mostrar un poco.',
      tags: ['Bases de datos', 'Rendimiento', 'Control de costos'],
      content: `
En diciembre de 2026 superamos el límite de transferencia de datos de nuestro plan de base de datos. Nada parecía ir mal. Las páginas cargaban rápido, ninguna tarea había fallado y no tenemos una gran cantidad de datos.

Al sumar, vimos que nuestras páginas públicas habían leído unos 20 millones de filas en siete semanas. Esto es de dónde salieron y los tres cambios que lo arreglaron.

## Muchas páginas, cada una con el mismo desperdicio

Nuestro sitio tiene páginas que muestran cuánto cuesta un proceso manual en una región, y otras que muestran qué ha comprado un organismo público. Son cientos, en tres idiomas.

Cada página regional necesita comparar su región con el resto del país. Así que cada una pedía a la base la lista de salarios del país entero y usaba una parte pequeña. Cada página de comprador tenía que relacionar el nombre de su dirección web con un comprador real. Así que cada una pedía la lista completa de compradores, encontraba uno y descartaba el resto.

Una sola página que hace esto no es nada. Cientos de páginas, en tres idiomas, reconstruidas a medida que sus copias vencen y los buscadores las visitan, son 20 millones de filas.

## Por qué nadie lo notó

Cada consulta, por separado, era rápida. Eso es lo que hace que este tipo de problema sea difícil de ver. Vigilábamos la velocidad de las páginas y los errores, y ambos estaban bien. Lo que crecía, la cantidad de datos que salía de la base, no estaba en ninguna pantalla que miráramos.

Si sus sistemas tienen un límite de uso, sea de filas, mensajes, llamadas a una API o almacenamiento, ese límite tiene que estar en un panel. Si no, el primer aviso es la factura, o el día en que el servicio se detiene.

## Primer cambio: leer las listas comunes una vez al día

La lista de salarios cambia como mucho cada semana. La de compradores cambia a diario. No había motivo para leerlas cada vez que se construía una página.

Ahora leemos cada lista una vez, guardamos la copia durante un día y todas las páginas la comparten. Esto fue la mayor parte del ahorro, y son unas pocas líneas de código.

La pregunta para cualquier lectura repetida es sencilla: ¿cada cuánto cambia esto? Si la respuesta es "cada semana", nada debería leerlo cada minuto.

## Segundo cambio: pedir solo las columnas que se muestran

Muchas de nuestras consultas pedían todas las columnas de la tabla. Es la forma fácil de escribir una consulta, y está bien mientras se construye. Pero nuestras tablas de contratos llevan códigos de clasificación e identificadores internos que ningún visitante ve. Esas columnas invisibles eran cerca de un tercio de cada fila.

Hicimos la lista de las columnas que muestra cada página y ahora pedimos solo esas. Nadie nota la diferencia, y cada lectura pesa menos.

## Tercer cambio: dejar que la base cuente

Una página mostraba un total: cuántas interfaces de software seguimos. Para obtenerlo, el código traía todos los nombres y los contaba. La base sabe contar sola y devolver un único número. Ahora lo hace.

Es un detalle, pero es el mismo error en pequeño. Lo caro es mover los datos para trabajar con ellos en otro lugar. Haga el trabajo donde están los datos.

## Cómo buscar esto en sus propios sistemas

No hace falta ser técnico para hacer estas preguntas:

- ¿Cuáles de nuestros servicios tienen un límite de uso y dónde vemos qué tan cerca estamos?
- ¿Qué informes sacan una exportación completa para mostrar un solo número?
- ¿Qué sincronizaciones copian todos los registros cada vez, cuando solo cambiaron unos pocos?
- ¿Cuál es la lista que menos cambia y cada cuánto la leemos?

El patrón va mucho más allá de los sitios web. Una tarea nocturna que copia todos los clientes a otro sistema cuando cambiaron doce. Una hoja de cálculo que importa un libro mayor completo para mostrar un saldo. Funcionan, hasta que el volumen se duplica o llega un límite del plan.

## La lección con la que nos quedamos

Habíamos probado que las páginas eran correctas y rápidas. No habíamos probado cuánto costaban. Antes de añadir una página que existirá cientos de veces, calcule qué lee una copia y multiplique. Lleva un minuto, y habría detectado esto el primer día.
`.trim(),
    },
  },
  {
    slug: 'move-leads-from-spreadsheet-to-database',
    category: 'operations',
    publishedAt: '2026-12-31',
    updatedAt: '2026-12-31',
    relatedSlugs: ['spreadsheet-to-erp-migration', 'follow-up-every-inquiry-without-a-crm'],
    relatedSolutionSlugs: ['spreadsheet-operations', 'ops-outgrown-tools'],
    en: {
      title: 'We moved our own inquiries off a Google Sheet. This is the order we did it in',
      excerpt: 'We tell clients to retire the spreadsheets that run their business. In November we did it to ourselves. These are the steps, including the ones that are easy to skip.',
      tags: ['Spreadsheets', 'Migration', 'Databases'],
      content: `
Until November 2026, every inquiry from our contact form was added as a row in a Google Sheet. It worked. It was free, and everyone knows how to open one.

We also spend our working days telling companies to retire the spreadsheets that run their business. So we moved ours. It was a small migration, which makes it a good one to learn from, because the steps are the same at any size.

## Why a sheet that worked had to go

The sheet had three problems, and none of them was that it was broken.

- **Access was all or nothing.** Anyone who could open the sheet could read every inquiry, with names, emails and phone numbers. There was no way to show a person only what they needed.
- **Nothing stopped a bad edit.** A sort applied to one column, or a row deleted by accident, would look perfectly normal the next day.
- **It could not act.** A sheet stores an inquiry. It does not notice that nobody has answered one.

That last point was the real reason. We wanted reminders, and reminders need a record that knows its own status.

## Step one: write down what each column means

Before creating a table we went through the sheet column by column. Some were clear. Some held several things at once: the "problems" column was a list of choices separated by commas. In a database that becomes a proper list, so you can count how many people picked each one.

This is the step people rush. A column that means two things in a spreadsheet will mean two things in the new system too, unless you separate them now.

## Step two: decide who can touch the new table

In our new table, only the server can read or write inquiries. The public parts of the website cannot see them at all, even by mistake. We set that rule before the first row arrived. Access rules added later tend to have holes, because something already depends on the loose version.

## Step three: point new records at the new place first

We switched the form to the database first, and copied the history afterwards. That order matters. If you copy first, new rows keep landing in the old place while you work, and you have to copy again.

We also kept an optional second copy going to the sheet, behind a switch. It was a safety net. If the new table had failed us in the first days, we could have gone back. Later we turned the switch off.

## Step four: copy the history so that it is safe to repeat

The copy script follows two rules. It only reads from the sheet and never writes to it, so the original cannot be damaged. And it skips rows that were already copied, by checking the email and the time sent together.

The second rule means the script can run twice, or stop halfway and start again, without creating duplicates. We would not run any migration that cannot be repeated.

The script also skips rows with no email or no readable date. Every old spreadsheet has a few. It is better to see them in a list and decide than to let them in as half-empty records.

## Step five: say out loud that the old one is retired

The sheet still exists. What changed is that our documentation now says, in one sentence, that it stopped receiving rows on 12 November and that nothing reads it.

That sentence is worth more than it looks. Retired spreadsheets come back to life when somebody finds one, assumes it is current, and builds a report on it.

## What we would tell a larger company

Swap "inquiries" for orders, stock or job tickets, and the order of work is the same:

- Agree on what each column means.
- Set access before the data arrives.
- Send new records to the new system first, then copy the old ones.
- Make the copy repeatable, and never write to the original.
- Keep a way back for a short time, then close it.
- Announce the end date, in writing, where people will find it.

The difference at scale is the number of people who quietly rely on the sheet. Before the switch, ask who opens it each week. There is usually one person nobody mentioned, and their report is the one that breaks.
`.trim(),
    },
    fr: {
      title: 'Nous avons sorti nos propres demandes d’une feuille Google. Voici dans quel ordre',
      excerpt: 'Nous conseillons à nos clients de retirer les tableurs qui font tourner leur entreprise. En novembre, nous l’avons fait chez nous. Voici les étapes, y compris celles qu’on saute facilement.',
      tags: ['Tableurs', 'Migration', 'Bases de données'],
      content: `
Jusqu’en novembre 2026, chaque demande envoyée par notre formulaire de contact s’ajoutait à une feuille Google. Cela fonctionnait. C’était gratuit, et tout le monde sait ouvrir une feuille.

Nous passons aussi nos journées à dire à des entreprises de retirer les tableurs qui les font tourner. Nous avons donc déplacé le nôtre. C’était une petite migration, ce qui en fait un bon exemple, car les étapes sont les mêmes à toutes les tailles.

## Pourquoi remplacer une feuille qui fonctionnait

La feuille avait trois problèmes, et aucun n’était une panne.

- **L’accès était tout ou rien.** Toute personne qui pouvait ouvrir la feuille pouvait lire chaque demande, avec les noms, les courriels et les numéros de téléphone. Impossible de montrer à quelqu’un seulement ce dont il avait besoin.
- **Rien n’empêchait une mauvaise modification.** Un tri appliqué à une seule colonne, ou une ligne supprimée par accident, aurait eu l’air tout à fait normal le lendemain.
- **Elle ne pouvait pas agir.** Une feuille conserve une demande. Elle ne remarque pas que personne n’y a répondu.

Ce dernier point était la vraie raison. Nous voulions des rappels, et un rappel a besoin d’un dossier qui connaît son propre état.

## Première étape : écrire ce que signifie chaque colonne

Avant de créer une table, nous avons parcouru la feuille colonne par colonne. Certaines étaient claires. D’autres contenaient plusieurs choses à la fois : la colonne « problèmes » était une liste de choix séparés par des virgules. Dans une base, cela devient une vraie liste, et on peut compter combien de personnes ont coché chaque choix.

C’est l’étape que l’on bâcle. Une colonne qui a deux sens dans un tableur en aura deux dans le nouveau système aussi, sauf si vous les séparez maintenant.

## Deuxième étape : décider qui peut toucher à la nouvelle table

Dans notre nouvelle table, seul le serveur peut lire ou écrire les demandes. Les parties publiques du site ne peuvent pas les voir du tout, même par erreur. Nous avons fixé cette règle avant l’arrivée de la première ligne. Les règles d’accès ajoutées après coup ont souvent des trous, parce que quelque chose dépend déjà de la version trop ouverte.

## Troisième étape : diriger d’abord les nouvelles entrées vers le nouvel endroit

Nous avons d’abord branché le formulaire sur la base, puis copié l’historique. Cet ordre compte. Si vous copiez d’abord, de nouvelles lignes continuent d’arriver à l’ancien endroit pendant que vous travaillez, et il faut recommencer.

Nous avons aussi gardé une deuxième copie facultative vers la feuille, derrière un interrupteur. C’était un filet de sécurité. Si la nouvelle table nous avait fait défaut dans les premiers jours, nous aurions pu revenir en arrière. Nous avons coupé l’interrupteur plus tard.

## Quatrième étape : copier l’historique de façon répétable

Le script de copie suit deux règles. Il ne fait que lire la feuille et n’y écrit jamais, donc l’original ne peut pas être abîmé. Et il ignore les lignes déjà copiées, en vérifiant ensemble le courriel et l’heure d’envoi.

Grâce à la deuxième règle, le script peut tourner deux fois, ou s’arrêter à mi-chemin et reprendre, sans créer de doublons. Nous ne lancerions aucune migration impossible à répéter.

Le script ignore aussi les lignes sans courriel ou sans date lisible. Tout vieux tableur en contient quelques-unes. Mieux vaut les voir dans une liste et décider que de les laisser entrer comme des dossiers à moitié vides.

## Cinquième étape : dire clairement que l’ancien est retiré

La feuille existe toujours. Ce qui a changé, c’est que notre documentation dit maintenant, en une phrase, qu’elle a cessé de recevoir des lignes le 12 novembre et que rien ne la lit.

Cette phrase vaut plus qu’il n’y paraît. Un tableur retiré reprend vie quand quelqu’un le trouve, le croit à jour et bâtit un rapport dessus.

## Ce que nous dirions à une plus grande entreprise

Remplacez « demandes » par commandes, stocks ou bons de travail, et l’ordre reste le même :

- Entendez-vous sur le sens de chaque colonne.
- Fixez les accès avant l’arrivée des données.
- Envoyez d’abord les nouvelles entrées dans le nouveau système, puis copiez les anciennes.
- Rendez la copie répétable, et n’écrivez jamais dans l’original.
- Gardez un retour en arrière pendant une courte période, puis fermez-le.
- Annoncez la date de fin, par écrit, là où les gens la trouveront.

À grande échelle, ce qui change, c’est le nombre de personnes qui comptent discrètement sur la feuille. Avant de basculer, demandez qui l’ouvre chaque semaine. Il y a presque toujours une personne que nul n’a mentionnée, et c’est son rapport qui cassera.
`.trim(),
    },
    es: {
      title: 'Sacamos nuestras propias consultas de una hoja de Google. Este fue el orden',
      excerpt: 'Aconsejamos a los clientes retirar las hojas de cálculo que mueven su negocio. En noviembre lo hicimos con la nuestra. Estos son los pasos, incluidos los que es fácil saltarse.',
      tags: ['Hojas de cálculo', 'Migración', 'Bases de datos'],
      content: `
Hasta noviembre de 2026, cada consulta de nuestro formulario de contacto se añadía como una fila en una hoja de Google. Funcionaba. Era gratis, y todo el mundo sabe abrir una.

También pasamos nuestros días diciendo a las empresas que retiren las hojas de cálculo que mueven su negocio. Así que movimos la nuestra. Fue una migración pequeña, y por eso sirve de ejemplo: los pasos son los mismos en cualquier tamaño.

## Por qué reemplazar una hoja que funcionaba

La hoja tenía tres problemas, y ninguno era que estuviera rota.

- **El acceso era todo o nada.** Quien podía abrir la hoja podía leer todas las consultas, con nombres, correos y teléfonos. No había forma de mostrar a una persona solo lo que necesitaba.
- **Nada impedía una mala edición.** Un orden aplicado a una sola columna, o una fila borrada por accidente, se vería normal al día siguiente.
- **No podía actuar.** Una hoja guarda una consulta. No se da cuenta de que nadie la ha respondido.

Ese último punto fue el motivo real. Queríamos recordatorios, y un recordatorio necesita un registro que conozca su propio estado.

## Primer paso: escribir qué significa cada columna

Antes de crear una tabla, recorrimos la hoja columna por columna. Algunas eran claras. Otras guardaban varias cosas a la vez: la columna de "problemas" era una lista de opciones separadas por comas. En una base de datos eso pasa a ser una lista de verdad, y se puede contar cuántas personas eligieron cada opción.

Este es el paso que la gente hace con prisa. Una columna que significa dos cosas en una hoja significará dos cosas también en el sistema nuevo, a menos que las separe ahora.

## Segundo paso: decidir quién puede tocar la tabla nueva

En nuestra tabla nueva, solo el servidor puede leer o escribir consultas. Las partes públicas del sitio no pueden verlas, ni siquiera por error. Fijamos esa regla antes de que llegara la primera fila. Las reglas de acceso que se añaden después suelen tener huecos, porque algo ya depende de la versión abierta.

## Tercer paso: enviar primero lo nuevo al lugar nuevo

Primero conectamos el formulario a la base de datos y después copiamos el historial. Ese orden importa. Si se copia primero, siguen llegando filas al lugar viejo mientras se trabaja, y hay que copiar otra vez.

También mantuvimos una segunda copia opcional hacia la hoja, detrás de un interruptor. Era una red de seguridad. Si la tabla nueva nos hubiera fallado los primeros días, podríamos haber vuelto atrás. Más tarde apagamos el interruptor.

## Cuarto paso: copiar el historial de forma repetible

El programa de copia sigue dos reglas. Solo lee la hoja y nunca escribe en ella, así que el original no puede dañarse. Y omite las filas que ya se copiaron, comprobando juntos el correo y la hora de envío.

Gracias a la segunda regla, el programa puede ejecutarse dos veces, o detenerse a la mitad y volver a empezar, sin crear duplicados. No ejecutaríamos ninguna migración que no se pueda repetir.

El programa también omite las filas sin correo o sin una fecha legible. Toda hoja vieja tiene algunas. Es mejor verlas en una lista y decidir que dejarlas entrar como registros a medio llenar.

## Quinto paso: decir en voz alta que la vieja está retirada

La hoja todavía existe. Lo que cambió es que nuestra documentación ahora dice, en una frase, que dejó de recibir filas el 12 de noviembre y que nada la lee.

Esa frase vale más de lo que parece. Las hojas retiradas vuelven a la vida cuando alguien encuentra una, cree que está al día y construye un informe sobre ella.

## Qué le diríamos a una empresa más grande

Cambie "consultas" por pedidos, inventario u órdenes de trabajo, y el orden es el mismo:

- Acuerde qué significa cada columna.
- Fije los accesos antes de que lleguen los datos.
- Envíe primero los registros nuevos al sistema nuevo y luego copie los viejos.
- Haga que la copia se pueda repetir y nunca escriba en el original.
- Conserve una vuelta atrás por poco tiempo y después ciérrela.
- Anuncie la fecha de cierre, por escrito, donde la gente la encuentre.

A mayor escala, lo que cambia es cuántas personas dependen en silencio de la hoja. Antes del cambio, pregunte quién la abre cada semana. Casi siempre hay alguien a quien nadie mencionó, y su informe es el que se rompe.
`.trim(),
    },
  },
  {
    slug: 'follow-up-every-inquiry-without-a-crm',
    category: 'operations',
    publishedAt: '2026-12-31',
    updatedAt: '2026-12-31',
    relatedSlugs: ['move-leads-from-spreadsheet-to-database', 'stop-automations-sending-the-same-email-twice'],
    relatedSolutionSlugs: ['crm-implementation', 'ops-outgrown-tools'],
    en: {
      title: 'How we follow up every inquiry without a CRM',
      excerpt: 'We promise a reply within one business day. Instead of buying a CRM to keep that promise, we built a small ladder of reminders. Here is how it works and when it stops being enough.',
      tags: ['Lead follow-up', 'Automation', 'CRM'],
      content: `
Our contact page promises a reply within one business day. That is an easy promise to write and an easy one to break. Inquiries arrive during meetings, on Friday evenings and while someone is away. The usual answer is to buy a CRM. We help companies choose and set those up, and we did not buy one for ourselves. Our volume does not need it.

What we needed was smaller: a guarantee that no inquiry is forgotten. This is what we built.

## Save first, then tell someone

When a form arrives, the system saves it before doing anything else. Only then does it send us an email with the full inquiry.

The order is deliberate. If the email fails, the inquiry is safe and the alert can be sent again. If it were the other way round, an error between the two steps could lose the inquiry and leave no trace.

There is one more case: what if saving fails? Then the system emails us the inquiry anyway, clearly marked as unsaved, so a person can enter it. The visitor is only told that something went wrong if both routes fail.

## A ladder, not a stream

If nobody has marked an inquiry as handled, this happens:

- After four hours, one reminder goes out, the same day.
- The next morning, one more message says it is due today.
- After that, it stays in a daily summary until someone closes it.

That is all, on purpose. People learn to ignore a system that nags, and once they ignore it, it protects nothing. Two reminders and a daily list get read.

The ladder also respects quiet hours. A form sent at midnight does not wake anyone up. It is waiting in the morning.

## Let people act from the email

Each alert has a few links: called, booked, not a fit, remind me later. A tap opens a page with one confirm button, and the inquiry is updated. There is nothing to log in to.

This is the part that matters most. A follow-up system fails when updating it is more work than doing the follow-up. If marking a call takes thirty seconds and a password, nobody marks calls, and after a month the records mean nothing.

The links only work once and expire after a while, so an old email cannot change a record by accident. The confirm page is there for a reason too. Some email programs open links by themselves to check them for safety. Without that page, the security scanner would be marking our calls as done.

## The daily summary arrives even when it is empty

Every morning we get a short digest. On a quiet day it says there is nothing open.

Sending an empty report sounds wasteful, but it is the part that lets us trust the rest. If the email only came when there was something to do, then silence could mean "all clear" or "the system stopped last Tuesday". Because it comes every day, a missing digest is itself the alarm.

If you take one idea from this article, take that one. Any automated check that only speaks when there is trouble needs a way to show that it is still alive.

## Put a limit on it

There is a cap on how many emails the system sends in a day. Past that, further inquiries are grouped into one message. It protects us from a flood of spam, and from our own mistakes. Any automation that sends messages should have a ceiling, because the day it goes wrong, it will go wrong quickly.

## When this is not enough

This setup suits a small team with a modest number of inquiries and a short path from first call to decision. You have outgrown it when:

- Several people work on the same customer and need to see each other's notes.
- Deals take months, with stages you need to forecast.
- You want to know which source brings the best customers, not only the most.
- Marketing needs to contact the same people later, with their permission.

At that point a CRM earns its cost. But the questions you answered here carry over: what counts as handled, who is responsible, how long is too long, and what happens when nobody acts. A CRM that is set up without those answers turns into an expensive address book.

Start with the rules. Then choose the smallest tool that can keep them.
`.trim(),
    },
    fr: {
      title: 'Comment nous suivons chaque demande sans CRM',
      excerpt: 'Nous promettons une réponse en un jour ouvrable. Plutôt que d’acheter un CRM pour tenir cette promesse, nous avons construit une petite échelle de rappels. Voici comment elle fonctionne, et quand elle ne suffit plus.',
      tags: ['Suivi des demandes', 'Automatisation', 'CRM'],
      content: `
Notre page de contact promet une réponse en un jour ouvrable. C’est une promesse facile à écrire et facile à briser. Les demandes arrivent pendant les réunions, le vendredi soir et quand quelqu’un est absent. La réponse habituelle est d’acheter un CRM. Nous aidons des entreprises à en choisir et à en mettre en place, et nous n’en avons pas acheté pour nous. Notre volume ne le justifie pas.

Ce qu’il nous fallait était plus modeste : la garantie qu’aucune demande ne soit oubliée. Voici ce que nous avons construit.

## Enregistrer d’abord, prévenir ensuite

Quand un formulaire arrive, le système l’enregistre avant toute autre chose. C’est seulement ensuite qu’il nous envoie un courriel avec la demande complète.

Cet ordre est voulu. Si le courriel échoue, la demande est en sécurité et l’alerte peut être renvoyée. Dans l’ordre inverse, une erreur entre les deux étapes pourrait faire disparaître la demande sans laisser de trace.

Il reste un cas : et si l’enregistrement échoue? Le système nous envoie alors la demande par courriel quand même, clairement marquée comme non enregistrée, pour qu’une personne la saisisse. Le visiteur ne voit un message d’erreur que si les deux voies échouent.

## Une échelle, pas un flot

Si personne n’a marqué une demande comme traitée, voici ce qui se passe :

- Après quatre heures, un rappel part, le jour même.
- Le lendemain matin, un dernier message indique qu’elle est à traiter aujourd’hui.
- Ensuite, elle reste dans un résumé quotidien jusqu’à ce que quelqu’un la ferme.

C’est tout, et c’est voulu. Les gens apprennent à ignorer un système qui insiste, et une fois ignoré, il ne protège plus rien. Deux rappels et une liste quotidienne sont lus.

L’échelle respecte aussi les heures de repos. Un formulaire envoyé à minuit ne réveille personne. Il attend le matin.

## Permettre d’agir depuis le courriel

Chaque alerte contient quelques liens : appelé, rendez-vous pris, ne convient pas, me le rappeler plus tard. Un toucher ouvre une page avec un seul bouton de confirmation, et la demande est mise à jour. Il n’y a rien où se connecter.

C’est la partie qui compte le plus. Un système de suivi échoue quand le mettre à jour demande plus de travail que le suivi lui-même. Si noter un appel prend trente secondes et un mot de passe, personne ne note ses appels, et après un mois les dossiers ne veulent plus rien dire.

Les liens ne servent qu’une fois et expirent après un certain temps, donc un vieux courriel ne peut pas modifier un dossier par accident. La page de confirmation a aussi sa raison d’être. Certains logiciels de messagerie ouvrent eux-mêmes les liens pour en vérifier la sécurité. Sans cette page, c’est l’outil de sécurité qui marquerait nos appels comme faits.

## Le résumé quotidien arrive même quand il est vide

Chaque matin, nous recevons un court résumé. Les jours calmes, il dit qu’il n’y a rien en attente.

Envoyer un rapport vide semble inutile, mais c’est ce qui nous permet de faire confiance au reste. Si le courriel n’arrivait que lorsqu’il y a quelque chose à faire, le silence pourrait vouloir dire « tout va bien » ou « le système s’est arrêté mardi dernier ». Comme il arrive tous les jours, son absence est elle-même l’alarme.

Si vous ne retenez qu’une idée de cet article, prenez celle-là. Tout contrôle automatique qui ne parle qu’en cas de problème doit pouvoir montrer qu’il est encore en vie.

## Fixer une limite

Le système ne peut envoyer qu’un certain nombre de courriels par jour. Au-delà, les demandes suivantes sont regroupées dans un seul message. Cela nous protège d’une vague de pourriels, et de nos propres erreurs. Toute automatisation qui envoie des messages devrait avoir un plafond, car le jour où elle se trompe, elle se trompe vite.

## Quand cela ne suffit plus

Ce montage convient à une petite équipe, avec un nombre modéré de demandes et un chemin court entre le premier appel et la décision. Vous l’avez dépassé quand :

- Plusieurs personnes travaillent avec le même client et doivent voir les notes des autres.
- Les ventes prennent des mois, avec des étapes à prévoir.
- Vous voulez savoir quelle source amène les meilleurs clients, pas seulement le plus grand nombre.
- Le marketing doit recontacter ces personnes plus tard, avec leur permission.

À ce moment-là, un CRM vaut son prix. Mais les questions auxquelles vous avez répondu ici restent utiles : qu’est-ce qu’une demande traitée, qui en est responsable, à partir de quand est-ce trop long, et que se passe-t-il quand personne n’agit. Un CRM mis en place sans ces réponses devient un carnet d’adresses coûteux.

Commencez par les règles. Choisissez ensuite le plus petit outil capable de les tenir.
`.trim(),
    },
    es: {
      title: 'Cómo damos seguimiento a cada consulta sin un CRM',
      excerpt: 'Prometemos responder en un día hábil. En lugar de comprar un CRM para cumplirlo, construimos una pequeña escalera de recordatorios. Así funciona, y así se sabe cuándo ya no alcanza.',
      tags: ['Seguimiento de consultas', 'Automatización', 'CRM'],
      content: `
Nuestra página de contacto promete una respuesta en un día hábil. Es una promesa fácil de escribir y fácil de romper. Las consultas llegan durante reuniones, los viernes por la noche y cuando alguien está de viaje. La respuesta habitual es comprar un CRM. Ayudamos a empresas a elegirlos y ponerlos en marcha, y no compramos uno para nosotros. Nuestro volumen no lo necesita.

Lo que necesitábamos era más pequeño: la garantía de que ninguna consulta se olvida. Esto es lo que construimos.

## Primero guardar, después avisar

Cuando llega un formulario, el sistema lo guarda antes de hacer cualquier otra cosa. Solo entonces nos envía un correo con la consulta completa.

El orden es intencional. Si el correo falla, la consulta está a salvo y el aviso se puede enviar otra vez. Si fuera al revés, un error entre los dos pasos podría perder la consulta sin dejar rastro.

Queda un caso: ¿y si falla el guardado? Entonces el sistema nos envía la consulta por correo de todos modos, marcada claramente como no guardada, para que una persona la registre. El visitante solo ve un error si fallan los dos caminos.

## Una escalera, no un chorro

Si nadie ha marcado una consulta como atendida, pasa esto:

- A las cuatro horas sale un recordatorio, el mismo día.
- A la mañana siguiente, un mensaje más dice que hay que atenderla hoy.
- Después queda en un resumen diario hasta que alguien la cierra.

Eso es todo, a propósito. La gente aprende a ignorar un sistema que insiste, y una vez ignorado no protege nada. Dos recordatorios y una lista diaria sí se leen.

La escalera también respeta las horas de descanso. Un formulario enviado a medianoche no despierta a nadie. Espera a la mañana.

## Dejar que la gente actúe desde el correo

Cada aviso trae unos pocos enlaces: llamé, cita agendada, no encaja, recordármelo después. Un toque abre una página con un solo botón de confirmación y la consulta queda actualizada. No hay que iniciar sesión en nada.

Esta es la parte que más importa. Un sistema de seguimiento fracasa cuando actualizarlo cuesta más que hacer el seguimiento. Si anotar una llamada exige treinta segundos y una contraseña, nadie anota llamadas, y al cabo de un mes los registros no significan nada.

Los enlaces funcionan una sola vez y vencen después de un tiempo, así que un correo viejo no puede cambiar un registro por accidente. La página de confirmación también tiene su motivo. Algunos programas de correo abren los enlaces por su cuenta para revisar si son seguros. Sin esa página, el revisor de seguridad estaría marcando nuestras llamadas como hechas.

## El resumen diario llega aunque esté vacío

Cada mañana recibimos un resumen corto. En un día tranquilo dice que no hay nada pendiente.

Enviar un informe vacío parece un desperdicio, pero es la parte que nos permite confiar en el resto. Si el correo solo llegara cuando hay algo que hacer, el silencio podría significar "todo en orden" o "el sistema se detuvo el martes pasado". Como llega todos los días, su ausencia es la alarma.

Si se lleva una sola idea de este artículo, que sea esa. Todo control automático que solo habla cuando hay problemas necesita una forma de mostrar que sigue vivo.

## Ponerle un límite

Hay un tope de correos que el sistema puede enviar en un día. Pasado ese tope, las consultas siguientes se agrupan en un solo mensaje. Nos protege de una ola de correo basura y de nuestros propios errores. Toda automatización que envía mensajes debería tener un techo, porque el día que se equivoque, se equivocará rápido.

## Cuándo esto no alcanza

Este montaje sirve para un equipo pequeño, con un número moderado de consultas y un camino corto entre la primera llamada y la decisión. Ya lo ha superado cuando:

- Varias personas trabajan con el mismo cliente y necesitan ver las notas de las demás.
- Las ventas tardan meses, con etapas que hay que proyectar.
- Quiere saber qué fuente trae los mejores clientes, no solo la mayor cantidad.
- Marketing necesita contactar a esas personas más adelante, con su permiso.

En ese punto, un CRM vale lo que cuesta. Pero las preguntas que respondió aquí siguen sirviendo: qué cuenta como atendido, quién es responsable, cuánto es demasiado tiempo y qué pasa cuando nadie actúa. Un CRM montado sin esas respuestas se convierte en una agenda cara.

Empiece por las reglas. Después elija la herramienta más pequeña que pueda cumplirlas.
`.trim(),
    },
  },
]
