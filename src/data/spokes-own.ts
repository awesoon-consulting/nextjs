import type { FaqItem, Lang } from './spokes'

type Own = { howItRuns: string[]; keep: string[]; faq: FaqItem[] }

const o = (howItRuns: string[], keep: string[], faq: [string, string][]): Own => ({ howItRuns, keep, faq: faq.map(([q, a]) => ({ q, a })) })

/** How each service runs, what stays with the client, and its own questions. Every service page needs an entry here or in spokes.ts. */
export const OWN: Record<string, Record<Lang, Own>> = {
  'system-integration': {
    en: o(
      ['We draw every system and every place where data is typed twice', 'We connect one flow first, usually orders, and run it beside the manual way', 'Once the numbers agree, we switch the manual step off and start the next flow'],
      ['A map of your systems and what moves between them', 'A written rule for which system is right when two disagree', 'An error list your team can read and clear'],
      [['Do we have to replace our software?', 'Usually not. Integration is for companies whose tools work well alone and badly together. If one of them cannot be connected, we say so before you spend money on it.'], ['What happens when a connection fails?', 'The message is kept, someone is told, and it can be sent again. We agree on who that someone is before launch.'], ['Which flow should go first?', 'The one that is typed most often and causes the most corrections. For many companies that is orders into the ERP.']]
    ),
    fr: o(
      ['Nous dessinons chaque système et chaque endroit où une donnée est tapée deux fois', 'Nous relions d’abord un seul flux, souvent les commandes, et le faisons tourner à côté de la méthode manuelle', 'Quand les chiffres concordent, nous retirons l’étape manuelle et passons au flux suivant'],
      ['Une carte de vos systèmes et de ce qui circule entre eux', 'Une règle écrite qui dit quel système a raison quand deux se contredisent', 'Une liste d’erreurs que votre équipe peut lire et régler'],
      [['Faut-il remplacer nos logiciels?', 'En général, non. L’intégration s’adresse aux entreprises dont les outils vont bien seuls et mal ensemble. Si l’un d’eux ne peut pas être relié, nous le disons avant que vous dépensiez.'], ['Que se passe-t-il quand une connexion échoue?', 'Le message est conservé, quelqu’un est averti, et il peut être renvoyé. Nous décidons qui est ce quelqu’un avant le lancement.'], ['Par quel flux commencer?', 'Celui qu’on tape le plus souvent et qui cause le plus de corrections. Pour beaucoup d’entreprises, ce sont les commandes vers l’ERP.']]
    ),
    es: o(
      ['Dibujamos cada sistema y cada lugar donde un dato se escribe dos veces', 'Conectamos primero un flujo, casi siempre pedidos, y lo hacemos funcionar junto al método manual', 'Cuando los números coinciden, apagamos el paso manual y empezamos el siguiente flujo'],
      ['Un mapa de sus sistemas y de lo que se mueve entre ellos', 'Una regla escrita sobre qué sistema tiene razón cuando dos no coinciden', 'Una lista de errores que su equipo puede leer y resolver'],
      [['¿Tenemos que reemplazar nuestro software?', 'Por lo general, no. La integración es para empresas cuyas herramientas funcionan bien solas y mal juntas. Si una no se puede conectar, lo decimos antes de que gaste dinero en ella.'], ['¿Qué pasa cuando falla una conexión?', 'El mensaje se guarda, se avisa a alguien y se puede enviar de nuevo. Acordamos quién es ese alguien antes del lanzamiento.'], ['¿Qué flujo debería ir primero?', 'El que se escribe más veces y causa más correcciones. En muchas empresas son los pedidos hacia el ERP.']]
    ),
  },
  'api-integrations': {
    en: o(
      ['We read the documentation of both systems and check the limits before promising anything', 'We choose the lightest option that will hold: a native connector, a platform such as an iPaaS, or custom code', 'We test with your awkward cases, such as refunds, split shipments and missing fields'],
      ['The accounts and keys for every connection, in your name', 'A page for each integration: what it moves, when, and what can go wrong', 'The test cases, so the next person can repeat them'],
      [['Native connector, iPaaS or custom?', 'A native connector if it covers your case without workarounds. An iPaaS when you have several simple flows. Custom code when your rules do not fit either one.'], ['What if a vendor changes its API?', 'Vendors usually announce changes ahead of time. We note which version each integration uses, so an announcement can be matched to what it affects.'], ['Can our IT team look after it?', 'Yes, and that is the aim. The documentation is written for them, and we go through it together before we step back.']]
    ),
    fr: o(
      ['Nous lisons la documentation des deux systèmes et vérifions leurs limites avant de promettre quoi que ce soit', 'Nous choisissons l’option la plus légère qui tiendra : un connecteur natif, une plateforme de type iPaaS ou du code sur mesure', 'Nous testons avec vos cas difficiles, comme les remboursements, les envois partiels et les champs vides'],
      ['Les comptes et les clés de chaque connexion, à votre nom', 'Une page par intégration : ce qu’elle déplace, quand, et ce qui peut mal tourner', 'Les cas de test, pour que la personne suivante puisse les refaire'],
      [['Connecteur natif, iPaaS ou sur mesure?', 'Un connecteur natif s’il couvre votre cas sans contournement. Un iPaaS quand vous avez plusieurs flux simples. Du code sur mesure quand vos règles n’entrent dans ni l’un ni l’autre.'], ['Et si un fournisseur change son API?', 'Les fournisseurs annoncent en général leurs changements à l’avance. Nous notons la version qu’utilise chaque intégration, pour relier une annonce à ce qu’elle touche.'], ['Notre équipe TI peut-elle s’en occuper?', 'Oui, et c’est le but. La documentation est écrite pour elle, et nous la parcourons ensemble avant de nous retirer.']]
    ),
    es: o(
      ['Leemos la documentación de los dos sistemas y revisamos sus límites antes de prometer nada', 'Elegimos la opción más ligera que aguante: un conector nativo, una plataforma iPaaS o código a medida', 'Probamos con sus casos difíciles, como reembolsos, envíos parciales y campos vacíos'],
      ['Las cuentas y claves de cada conexión, a su nombre', 'Una página por integración: qué mueve, cuándo y qué puede salir mal', 'Los casos de prueba, para que la siguiente persona pueda repetirlos'],
      [['¿Conector nativo, iPaaS o a medida?', 'Un conector nativo si cubre su caso sin rodeos. Un iPaaS cuando hay varios flujos sencillos. Código a medida cuando sus reglas no caben en ninguno de los dos.'], ['¿Y si un proveedor cambia su API?', 'Los proveedores suelen anunciar los cambios con tiempo. Anotamos qué versión usa cada integración, para relacionar un anuncio con lo que afecta.'], ['¿Puede mantenerlo nuestro equipo de TI?', 'Sí, y ese es el objetivo. La documentación está escrita para ellos y la repasamos juntos antes de retirarnos.']]
    ),
  },
  'ai-operations': {
    en: o(
      ['We pick one task where a wrong answer is cheap and easy to spot', 'We check whether the documents and data behind it are good enough to answer from', 'We run a small pilot with a person approving each result, then decide together whether it has earned more'],
      ['A list of tasks that are ready for AI, not ready, and should stay with people', 'Rules on what the tool may read and what it may do alone', 'A set of test questions with known answers, to run after every change'],
      [['Where should we start?', 'With something repeated, text-heavy and checked by a person anyway, such as sorting incoming requests or finding an answer in your own manuals.'], ['Will it make things up?', 'It can. That is why answers should point to the document they came from, and why a person approves anything that reaches a customer or moves money.'], ['What if our data is a mess?', 'Then the first project is the data. We would rather tell you that than sell you a pilot that fails for a reason we could see coming.']]
    ),
    fr: o(
      ['Nous choisissons une tâche où une mauvaise réponse coûte peu et se voit facilement', 'Nous vérifions si les documents et les données derrière elle sont assez bons pour y répondre', 'Nous menons un petit pilote où une personne approuve chaque résultat, puis décidons ensemble s’il mérite plus'],
      ['Une liste des tâches prêtes pour l’IA, pas encore prêtes, et à laisser aux personnes', 'Des règles sur ce que l’outil peut lire et ce qu’il peut faire seul', 'Une série de questions aux réponses connues, à refaire après chaque changement'],
      [['Par où commencer?', 'Par quelque chose de répétitif, riche en texte et déjà vérifié par une personne, comme trier les demandes reçues ou trouver une réponse dans vos propres manuels.'], ['Va-t-il inventer des choses?', 'C’est possible. Voilà pourquoi une réponse doit renvoyer au document dont elle vient, et pourquoi une personne approuve tout ce qui atteint un client ou déplace de l’argent.'], ['Et si nos données sont en désordre?', 'Alors le premier projet, ce sont les données. Nous préférons vous le dire plutôt que de vous vendre un pilote qui échouera pour une raison prévisible.']]
    ),
    es: o(
      ['Elegimos una tarea en la que una mala respuesta cueste poco y se note fácilmente', 'Revisamos si los documentos y datos que hay detrás son lo bastante buenos para responder', 'Hacemos un piloto pequeño con una persona que aprueba cada resultado y luego decidimos juntos si merece más'],
      ['Una lista de tareas listas para la IA, no listas y que deben seguir en manos de personas', 'Reglas sobre qué puede leer la herramienta y qué puede hacer sola', 'Un conjunto de preguntas con respuestas conocidas, para repetir tras cada cambio'],
      [['¿Por dónde empezar?', 'Por algo repetido, con mucho texto y que una persona ya revisa, como clasificar solicitudes o encontrar una respuesta en sus propios manuales.'], ['¿Inventará cosas?', 'Puede hacerlo. Por eso las respuestas deben señalar el documento del que salieron, y por eso una persona aprueba todo lo que llega a un cliente o mueve dinero.'], ['¿Y si nuestros datos son un desorden?', 'Entonces el primer proyecto son los datos. Preferimos decírselo antes que venderle un piloto que fallará por un motivo que se veía venir.']]
    ),
  },
  'spreadsheet-operations': {
    en: o(
      ['We list the spreadsheets people open every week and what would stop without each one', 'We sort them: replace, fix the process behind it, or leave alone', 'We move the riskiest one first and keep the old file as read-only until everyone trusts the new place'],
      ['The list of spreadsheets, with an owner and a decision for each', 'The formulas and rules that were hidden in the cells, written in plain words', 'The old files, archived with the date they stopped being used'],
      [['Do all our spreadsheets have to go?', 'No. Spreadsheets are very good for one-time analysis. They are a poor home for orders, stock and anything several people edit at once.'], ['What do we replace them with?', 'Often a system you already pay for and use only in part. We look there before suggesting something new.'], ['What if the person who built it has left?', 'That is common. We work backwards from what the file produces and check the results with the people who use them.']]
    ),
    fr: o(
      ['Nous dressons la liste des tableurs ouverts chaque semaine et de ce qui s’arrêterait sans chacun', 'Nous les trions : à remplacer, processus à corriger, ou à laisser tels quels', 'Nous déplaçons d’abord le plus risqué et gardons l’ancien fichier en lecture seule jusqu’à ce que tous se fient au nouvel endroit'],
      ['La liste des tableurs, avec un responsable et une décision pour chacun', 'Les formules et les règles cachées dans les cellules, écrites en mots simples', 'Les anciens fichiers, archivés avec la date de fin d’utilisation'],
      [['Faut-il abandonner tous nos tableurs?', 'Non. Un tableur est excellent pour une analyse ponctuelle. Il convient mal aux commandes, aux stocks et à tout ce que plusieurs personnes modifient en même temps.'], ['Par quoi les remplacer?', 'Souvent par un système que vous payez déjà et n’utilisez qu’en partie. Nous regardons là avant de proposer du nouveau.'], ['Et si la personne qui l’a construit est partie?', 'C’est fréquent. Nous partons de ce que le fichier produit, puis vérifions les résultats avec les personnes qui s’en servent.']]
    ),
    es: o(
      ['Listamos las hojas que se abren cada semana y qué se detendría sin cada una', 'Las clasificamos: reemplazar, arreglar el proceso que hay detrás o dejar como está', 'Movemos primero la de mayor riesgo y dejamos el archivo viejo en solo lectura hasta que todos confíen en el lugar nuevo'],
      ['La lista de hojas, con un responsable y una decisión para cada una', 'Las fórmulas y reglas que estaban escondidas en las celdas, escritas con palabras sencillas', 'Los archivos viejos, guardados con la fecha en que dejaron de usarse'],
      [['¿Hay que eliminar todas las hojas de cálculo?', 'No. Son muy buenas para un análisis puntual. Son mal hogar para pedidos, inventario y todo lo que varias personas editan a la vez.'], ['¿Con qué las reemplazamos?', 'Muchas veces con un sistema que ya paga y usa solo en parte. Miramos ahí antes de sugerir algo nuevo.'], ['¿Y si quien la hizo ya no está?', 'Es común. Partimos de lo que el archivo produce y comprobamos los resultados con quienes lo usan.']]
    ),
  },
  'mobile-warehouse-barcoding': {
    en: o(
      ['We walk the floor during a normal shift and watch how goods really move', 'We label one zone, set up its bins and run it with scanners for a trial', 'We fix what slowed people down, then extend zone by zone'],
      ['A label standard: what goes on a label, and where it is stuck', 'A bin map that matches the signs on the racks', 'Short picture guides for receiving, picking and counting'],
      [['Do we need special scanners?', 'Not always. Phones are fine for low volumes. For hundreds of scans a shift, or for cold or dusty areas, purpose-built devices pay for themselves in comfort and speed.'], ['Do we have to stop the warehouse?', 'No. Working zone by zone means most of the floor runs as usual while one part changes.'], ['Our products have no barcodes. Is that a problem?', 'No. You can print your own labels at receiving. What matters is that each code points to exactly one item and pack size.']]
    ),
    fr: o(
      ['Nous parcourons l’entrepôt pendant un quart normal et observons comment les biens circulent vraiment', 'Nous étiquetons une zone, organisons ses emplacements et la faisons tourner avec des lecteurs à l’essai', 'Nous corrigeons ce qui a ralenti les gens, puis avançons zone par zone'],
      ['Une norme d’étiquetage : ce qui figure sur l’étiquette et où on la colle', 'Un plan des emplacements qui correspond aux affiches sur les étagères', 'De courts guides illustrés pour la réception, la préparation et le comptage'],
      [['Faut-il des lecteurs spéciaux?', 'Pas toujours. Un téléphone convient pour de faibles volumes. Pour des centaines de lectures par quart, ou dans des zones froides ou poussiéreuses, un appareil dédié se rentabilise en confort et en vitesse.'], ['Faut-il arrêter l’entrepôt?', 'Non. En avançant zone par zone, la plus grande partie tourne comme d’habitude pendant qu’une partie change.'], ['Nos produits n’ont pas de code-barres. Est-ce un problème?', 'Non. Vous pouvez imprimer vos propres étiquettes à la réception. L’important est que chaque code désigne un seul article et un seul format.']]
    ),
    es: o(
      ['Recorremos el almacén en un turno normal y vemos cómo se mueve de verdad la mercancía', 'Etiquetamos una zona, organizamos sus ubicaciones y la probamos con lectores', 'Arreglamos lo que frenó a la gente y luego avanzamos zona por zona'],
      ['Una norma de etiquetas: qué lleva la etiqueta y dónde se pega', 'Un mapa de ubicaciones que coincide con los letreros de los estantes', 'Guías cortas con imágenes para recibir, preparar y contar'],
      [['¿Necesitamos lectores especiales?', 'No siempre. Un teléfono sirve para volúmenes bajos. Para cientos de lecturas por turno, o en zonas frías o con polvo, un equipo dedicado se paga solo en comodidad y velocidad.'], ['¿Hay que detener el almacén?', 'No. Al trabajar zona por zona, la mayor parte sigue como siempre mientras cambia una.'], ['Nuestros productos no tienen código de barras. ¿Es un problema?', 'No. Puede imprimir sus propias etiquetas al recibir. Lo importante es que cada código señale un solo artículo y tamaño de paquete.']]
    ),
  },
  'custom-api-development': {
    en: o(
      ['We write down the rules your business uses, including the exceptions people handle from memory', 'We agree on the contract first: what goes in, what comes out and what each error means', 'We build in short steps, with tests for each rule, and launch beside the current way'],
      ['The source code, in a repository you own', 'Documentation another developer could start from without calling us', 'Tests that describe your business rules, one by one'],
      [['When is custom worth it?', 'When your rules are what make your business different, or when the workaround costs more each month than the build would. If a ready-made connector does the job, we will point you to it.'], ['Who maintains it later?', 'Your team, us or another developer. We use common languages and tools so you are free to choose.'], ['How is access protected?', 'Each system that connects gets its own key with only the rights it needs, so one can be switched off without touching the others.']]
    ),
    fr: o(
      ['Nous écrivons les règles de votre entreprise, y compris les exceptions que les gens gèrent de mémoire', 'Nous convenons d’abord du contrat : ce qui entre, ce qui sort et ce que signifie chaque erreur', 'Nous construisons par petites étapes, avec des tests pour chaque règle, et lançons à côté de la méthode actuelle'],
      ['Le code source, dans un dépôt qui vous appartient', 'Une documentation dont un autre développeur pourrait partir sans nous appeler', 'Des tests qui décrivent vos règles d’affaires, une par une'],
      [['Quand le sur-mesure en vaut-il la peine?', 'Quand vos règles sont ce qui vous distingue, ou quand le contournement coûte plus chaque mois que la construction. Si un connecteur existant suffit, nous vous y dirigerons.'], ['Qui l’entretient ensuite?', 'Votre équipe, nous ou un autre développeur. Nous utilisons des langages et des outils courants pour que vous restiez libre de choisir.'], ['Comment l’accès est-il protégé?', 'Chaque système relié reçoit sa propre clé avec les seuls droits nécessaires : on peut en couper une sans toucher aux autres.']]
    ),
    es: o(
      ['Escribimos las reglas que usa su negocio, incluidas las excepciones que la gente maneja de memoria', 'Acordamos primero el contrato: qué entra, qué sale y qué significa cada error', 'Construimos en pasos cortos, con pruebas para cada regla, y lanzamos junto al método actual'],
      ['El código fuente, en un repositorio suyo', 'Documentación con la que otro desarrollador podría empezar sin llamarnos', 'Pruebas que describen sus reglas de negocio, una por una'],
      [['¿Cuándo vale la pena a medida?', 'Cuando sus reglas son lo que distingue a su negocio, o cuando el rodeo cuesta más cada mes que la construcción. Si un conector ya hecho sirve, se lo diremos.'], ['¿Quién lo mantiene después?', 'Su equipo, nosotros u otro desarrollador. Usamos lenguajes y herramientas comunes para que pueda elegir.'], ['¿Cómo se protege el acceso?', 'Cada sistema que se conecta recibe su propia clave con solo los permisos que necesita, así se puede apagar una sin tocar las demás.']]
    ),
  },
  'ecommerce-development': {
    en: o(
      ['We follow one order from click to delivery to refund, and note every hand it passes through', 'We build the store around that path, with real products, prices and tax rules from the first week', 'We move to the new store at a quiet time, with old addresses redirected and a way back ready'],
      ['The store, domain and payment accounts in your name', 'A guide for daily jobs: adding products, changing prices, handling returns', 'A list of old page addresses and where each one now leads'],
      [['Will we lose our search ranking if we move?', 'Some movement is normal after any change. Most lasting losses come from old addresses that lead nowhere, so we map them all before launch.'], ['Which platform do you recommend?', 'It depends on your catalogue, your price rules and the systems behind the store. We take no commission from any of them.'], ['Can you work with our designer?', 'Yes. We need their files early, and a say in the steps that touch stock, shipping and payment.']]
    ),
    fr: o(
      ['Nous suivons une commande du clic à la livraison puis au remboursement, et notons chaque main par laquelle elle passe', 'Nous construisons la boutique autour de ce parcours, avec de vrais produits, prix et règles de taxe dès la première semaine', 'Nous basculons à un moment calme, avec les anciennes adresses redirigées et un retour en arrière prêt'],
      ['La boutique, le domaine et les comptes de paiement à votre nom', 'Un guide des tâches courantes : ajouter un produit, changer un prix, traiter un retour', 'La liste des anciennes adresses et de la page où chacune mène maintenant'],
      [['Perdrons-nous notre place dans les moteurs de recherche?', 'Un certain mouvement est normal après tout changement. Les pertes durables viennent surtout d’anciennes adresses qui ne mènent nulle part; nous les relions donc toutes avant le lancement.'], ['Quelle plateforme recommandez-vous?', 'Cela dépend de votre catalogue, de vos règles de prix et des systèmes derrière la boutique. Nous ne touchons de commission d’aucune.'], ['Pouvez-vous travailler avec notre designer?', 'Oui. Il nous faut ses fichiers tôt, et un mot à dire sur les étapes qui touchent aux stocks, à l’expédition et au paiement.']]
    ),
    es: o(
      ['Seguimos un pedido del clic a la entrega y al reembolso, y anotamos cada mano por la que pasa', 'Construimos la tienda alrededor de ese camino, con productos, precios e impuestos reales desde la primera semana', 'Cambiamos a la tienda nueva en un momento tranquilo, con las direcciones viejas redirigidas y una vuelta atrás lista'],
      ['La tienda, el dominio y las cuentas de pago a su nombre', 'Una guía de tareas diarias: añadir productos, cambiar precios, atender devoluciones', 'Una lista de las direcciones viejas y a dónde lleva cada una ahora'],
      [['¿Perderemos posición en los buscadores?', 'Algo de movimiento es normal tras cualquier cambio. Las pérdidas duraderas suelen venir de direcciones viejas que no llevan a ningún lado, así que las relacionamos todas antes de lanzar.'], ['¿Qué plataforma recomiendan?', 'Depende de su catálogo, sus reglas de precios y los sistemas que hay detrás. No cobramos comisión de ninguna.'], ['¿Pueden trabajar con nuestro diseñador?', 'Sí. Necesitamos sus archivos pronto y voz en los pasos que tocan inventario, envíos y pagos.']]
    ),
  },
  'erp-implementation': {
    en: o(
      ['We write your requirements from how the work runs, before any vendor shows a demo', 'We set up the core first, load a real copy of your data and rehearse a full week of work in it', 'We go live with a checklist, people on the floor, and a date by which the old system is closed'],
      ['Your requirements, ranked, and how the chosen system met each one', 'A list of every setting and customization, with the reason', 'Training notes by job, such as buyer, picker or bookkeeper'],
      [['How long does it take?', 'It depends on the number of sites, the state of your data and how much you change at once. We give you a dated plan after the requirements are written. A date given before that is a guess.'], ['Everything at once, or in stages?', 'Stages are safer when parts can stand alone. When stock and accounting are tied closely together, one well-rehearsed switch can be less painful than months of running two systems.'], ['What causes the most trouble?', 'Data that was not cleaned in time, and people who first see the system in the last week. We start both early.']]
    ),
    fr: o(
      ['Nous écrivons vos besoins à partir du travail réel, avant toute démonstration d’un fournisseur', 'Nous montons d’abord le cœur du système, chargeons une vraie copie de vos données et y répétons une semaine complète de travail', 'Nous démarrons avec une liste de contrôle, des gens sur le terrain et une date de fermeture de l’ancien système'],
      ['Vos besoins, classés, et la façon dont le système choisi répond à chacun', 'La liste de chaque réglage et personnalisation, avec sa raison', 'Des notes de formation par poste, comme acheteur, préparateur ou commis comptable'],
      [['Combien de temps cela prend-il?', 'Cela dépend du nombre de sites, de l’état de vos données et de tout ce que vous changez à la fois. Nous donnons un plan daté une fois les besoins écrits. Avant cela, une date est une supposition.'], ['Tout d’un coup, ou par étapes?', 'Les étapes sont plus sûres quand les parties peuvent vivre seules. Quand le stock et la comptabilité sont très liés, une seule bascule bien répétée peut être moins pénible que des mois avec deux systèmes.'], ['Qu’est-ce qui cause le plus d’ennuis?', 'Des données nettoyées trop tard, et des gens qui découvrent le système la dernière semaine. Nous commençons les deux tôt.']]
    ),
    es: o(
      ['Escribimos sus requisitos a partir de cómo se trabaja, antes de que ningún proveedor muestre una demostración', 'Montamos primero el núcleo, cargamos una copia real de sus datos y ensayamos en él una semana completa de trabajo', 'Arrancamos con una lista de control, gente en el piso y una fecha de cierre del sistema viejo'],
      ['Sus requisitos, ordenados, y cómo cumplió cada uno el sistema elegido', 'Una lista de cada ajuste y personalización, con su motivo', 'Notas de capacitación por puesto, como comprador, preparador o auxiliar contable'],
      [['¿Cuánto tarda?', 'Depende del número de sedes, del estado de sus datos y de cuánto cambie a la vez. Damos un plan con fechas cuando los requisitos están escritos. Una fecha antes de eso es una suposición.'], ['¿Todo de una vez o por etapas?', 'Las etapas son más seguras cuando las partes pueden funcionar solas. Cuando inventario y contabilidad están muy unidos, un solo cambio bien ensayado puede doler menos que meses con dos sistemas.'], ['¿Qué causa más problemas?', 'Datos que no se limpiaron a tiempo y personas que ven el sistema por primera vez en la última semana. Empezamos pronto con ambos.']]
    ),
  },
  'crm-implementation': {
    en: o(
      ['We sit with the people who sell and write down the steps a deal really goes through', 'We set up those steps and nothing more, then import clean contacts and open deals', 'We review real use after a few weeks and remove the fields nobody fills in'],
      ['Your sales steps, with a plain rule for moving a deal from one to the next', 'A short list of required fields, and why each one matters', 'Reports that answer the questions your managers ask each week'],
      [['Our last CRM failed because nobody used it. What changes?', 'We ask sales for as little typing as possible and give them something back, such as reminders and call lists. If it only serves managers, people stop filling it in.'], ['Should it connect to our ERP?', 'Usually later. Connect them once the sales steps are stable, starting with customers and orders, so sales can see what was delivered and paid.'], ['How much history should we import?', 'Open deals, active customers and recent notes. Older records can stay in a file you can search.']]
    ),
    fr: o(
      ['Nous nous asseyons avec les vendeurs et écrivons les étapes que suit vraiment une vente', 'Nous configurons ces étapes et rien de plus, puis importons des contacts propres et les ventes en cours', 'Après quelques semaines, nous regardons l’usage réel et retirons les champs que personne ne remplit'],
      ['Vos étapes de vente, avec une règle simple pour passer de l’une à l’autre', 'Une courte liste de champs obligatoires, et la raison de chacun', 'Des rapports qui répondent aux questions que vos gestionnaires posent chaque semaine'],
      [['Notre dernier CRM a échoué parce que personne ne l’utilisait. Qu’est-ce qui change?', 'Nous demandons aux vendeurs le moins de saisie possible et leur donnons quelque chose en retour, comme des rappels et des listes d’appels. S’il ne sert qu’aux gestionnaires, les gens cessent de le remplir.'], ['Faut-il le relier à notre ERP?', 'Plus tard, en général. Reliez-les une fois les étapes stables, en commençant par les clients et les commandes, pour que les vendeurs voient ce qui a été livré et payé.'], ['Combien d’historique importer?', 'Les ventes en cours, les clients actifs et les notes récentes. Le reste peut demeurer dans un fichier consultable.']]
    ),
    es: o(
      ['Nos sentamos con quienes venden y escribimos los pasos por los que pasa de verdad una venta', 'Configuramos esos pasos y nada más, luego importamos contactos limpios y ventas abiertas', 'A las pocas semanas revisamos el uso real y quitamos los campos que nadie llena'],
      ['Sus etapas de venta, con una regla sencilla para pasar de una a otra', 'Una lista corta de campos obligatorios y el motivo de cada uno', 'Informes que responden a lo que sus gerentes preguntan cada semana'],
      [['Nuestro último CRM fracasó porque nadie lo usaba. ¿Qué cambia?', 'Pedimos a ventas que escriba lo menos posible y le devolvemos algo, como recordatorios y listas de llamadas. Si solo sirve a los gerentes, la gente deja de llenarlo.'], ['¿Debe conectarse con nuestro ERP?', 'Por lo general, más adelante. Conéctelos cuando las etapas sean estables, empezando por clientes y pedidos, para que ventas vea qué se entregó y se cobró.'], ['¿Cuánto historial importamos?', 'Ventas abiertas, clientes activos y notas recientes. Lo más viejo puede quedar en un archivo que se pueda consultar.']]
    ),
  },
  'systems-audit': {
    en: o(
      ['A free 30-minute call about how the work runs and where it hurts', 'We sort what you told us into causes and symptoms, because several complaints often share one cause', 'You get a short written list of what to fix first, within 2 business days'],
      ['The written list, in plain language, yours to use with anyone', 'A simple picture of your systems and the handoffs between them', 'Our reasons for the order, so you can disagree with them'],
      [['Is it really free?', 'Yes. The call and the written list are free, and you can take the list to another company. Deeper work is paid, and is scoped and priced in writing first.'], ['What should we prepare?', 'Nothing formal. It helps to have someone who does the daily work on the call, and one recent example of something that went wrong.'], ['Will you try to sell us software?', 'No. We do not resell software or take commissions. Sometimes the first fix is to use something you already own.']]
    ),
    fr: o(
      ['Un appel gratuit de 30 minutes sur la façon dont le travail se fait et sur ce qui fait mal', 'Nous trions ce que vous avez dit entre causes et symptômes, car plusieurs plaintes ont souvent une seule cause', 'Vous recevez une courte liste écrite de ce qu’il faut régler d’abord, en 2 jours ouvrables'],
      ['La liste écrite, en langage simple, à utiliser avec qui vous voulez', 'Un schéma simple de vos systèmes et des passages de l’un à l’autre', 'Nos raisons pour cet ordre, afin que vous puissiez les contester'],
      [['Est-ce vraiment gratuit?', 'Oui. L’appel et la liste écrite sont gratuits, et vous pouvez confier la liste à une autre entreprise. Un travail plus poussé est payant, et d’abord défini et chiffré par écrit.'], ['Que faut-il préparer?', 'Rien d’officiel. Il est utile qu’une personne qui fait le travail quotidien soit présente, avec un exemple récent de ce qui a mal tourné.'], ['Allez-vous essayer de nous vendre un logiciel?', 'Non. Nous ne revendons aucun logiciel et ne touchons aucune commission. Parfois, le premier correctif est d’utiliser ce que vous avez déjà.']]
    ),
    es: o(
      ['Una llamada gratuita de 30 minutos sobre cómo se trabaja y dónde duele', 'Separamos lo que nos contó en causas y síntomas, porque varias quejas suelen compartir una causa', 'Recibe una lista corta por escrito de qué arreglar primero, en 2 días hábiles'],
      ['La lista por escrito, en lenguaje sencillo, para usarla con quien quiera', 'Un dibujo simple de sus sistemas y los traspasos entre ellos', 'Nuestros motivos para ese orden, para que pueda no estar de acuerdo'],
      [['¿De verdad es gratis?', 'Sí. La llamada y la lista son gratuitas, y puede llevar la lista a otra empresa. El trabajo más profundo se paga, y antes se define y se cotiza por escrito.'], ['¿Qué debemos preparar?', 'Nada formal. Ayuda que participe alguien que hace el trabajo diario y tener un ejemplo reciente de algo que salió mal.'], ['¿Intentarán vendernos software?', 'No. No revendemos software ni cobramos comisiones. A veces el primer arreglo es usar algo que ya tiene.']]
    ),
  },
  'ops-outgrown-tools': {
    en: o(
      ['We find the limit you will hit next: people, stock accuracy, order volume or reporting', 'We relieve that one with the smallest change that will last a few years', 'We plan the larger steps in order, so each one pays off before the next begins'],
      ['A picture of how work runs now, and how it should run at twice the volume', 'A phased plan with a reason to stop or continue after each phase', 'Written processes for the steps that lived in people’s heads'],
      [['Do we need an ERP?', 'Maybe not yet. Some companies need two existing tools connected and one process written down. We will tell you which signs point to an ERP and which do not.'], ['We are too busy to change anything. What then?', 'Then we start with whatever gives your busiest person a few hours back. Larger changes need that time.'], ['How do we know we have outgrown our tools?', 'When adding orders means adding people at the same rate, when two reports disagree, or when one person’s holiday is a risk.']]
    ),
    fr: o(
      ['Nous trouvons la prochaine limite que vous atteindrez : personnel, exactitude des stocks, volume de commandes ou rapports', 'Nous la soulageons par le plus petit changement qui tiendra quelques années', 'Nous planifions les grandes étapes dans l’ordre, pour que chacune rapporte avant la suivante'],
      ['Un portrait du travail actuel, et de ce qu’il devrait être au double du volume', 'Un plan par phases, avec une raison d’arrêter ou de continuer après chacune', 'Des processus écrits pour les étapes qui n’existaient que dans la tête des gens'],
      [['Avons-nous besoin d’un ERP?', 'Peut-être pas encore. Certaines entreprises ont besoin que deux outils existants soient reliés et qu’un processus soit écrit. Nous vous dirons quels signes pointent vers un ERP, et lesquels non.'], ['Nous sommes trop occupés pour changer quoi que ce soit. Que faire?', 'Commencer par ce qui redonne quelques heures à la personne la plus chargée. Les grands changements ont besoin de ce temps.'], ['Comment savoir que nos outils sont dépassés?', 'Quand plus de commandes exige autant de personnes en plus, quand deux rapports se contredisent, ou quand les vacances d’une personne sont un risque.']]
    ),
    es: o(
      ['Encontramos el próximo límite que va a tocar: personal, exactitud del inventario, volumen de pedidos o informes', 'Lo aliviamos con el cambio más pequeño que dure unos años', 'Planeamos los pasos grandes en orden, para que cada uno rinda antes de empezar el siguiente'],
      ['Un retrato de cómo se trabaja hoy y cómo debería ser al doble de volumen', 'Un plan por fases, con un motivo para parar o seguir después de cada una', 'Procesos escritos para los pasos que vivían en la cabeza de la gente'],
      [['¿Necesitamos un ERP?', 'Quizá todavía no. Algunas empresas necesitan conectar dos herramientas que ya tienen y escribir un proceso. Le diremos qué señales apuntan a un ERP y cuáles no.'], ['Estamos demasiado ocupados para cambiar nada. ¿Entonces?', 'Empezamos por lo que devuelva unas horas a su persona más ocupada. Los cambios grandes necesitan ese tiempo.'], ['¿Cómo sabemos que nuestras herramientas se quedaron cortas?', 'Cuando más pedidos exigen más personas en la misma proporción, cuando dos informes no coinciden o cuando las vacaciones de alguien son un riesgo.']]
    ),
  },
  'software-selection': {
    en: o(
      ['We turn your daily work into a list of must-haves, each with an example from last month', 'We give every vendor the same script, built from your examples, and score them side by side', 'We speak with customers they did not choose for us where we can, then help you read the contract'],
      ['The scorecard, with the reason behind every score', 'The demo script, which you can reuse for training', 'A list of contract points to settle before signing, for your lawyer to review'],
      [['Do you get paid by vendors?', 'No. We take no commissions or referral fees from any software company.'], ['How many products should we look at?', 'Three to five in detail. More than that and the demos blur together. Fewer, and you have nothing to compare.'], ['What do buyers most often miss?', 'The cost after year one, how to get their data out if they leave, and who does the work of setting it up.']]
    ),
    fr: o(
      ['Nous transformons votre travail quotidien en liste d’exigences, chacune avec un exemple du mois dernier', 'Nous donnons à chaque fournisseur le même scénario, tiré de vos exemples, et les notons côte à côte', 'Nous parlons, quand c’est possible, à des clients qu’ils n’ont pas choisis pour nous, puis vous aidons à lire le contrat'],
      ['La grille de notes, avec la raison de chaque note', 'Le scénario de démonstration, réutilisable pour la formation', 'La liste des points du contrat à régler avant de signer, à faire revoir par votre avocat'],
      [['Êtes-vous payés par les fournisseurs?', 'Non. Nous n’acceptons ni commission ni frais de recommandation d’aucun éditeur.'], ['Combien de produits faut-il regarder?', 'De trois à cinq en détail. Au-delà, les démonstrations se confondent. En dessous, il n’y a rien à comparer.'], ['Qu’oublient le plus souvent les acheteurs?', 'Le coût après la première année, la façon de récupérer leurs données s’ils partent, et qui fera le travail de mise en place.']]
    ),
    es: o(
      ['Convertimos su trabajo diario en una lista de requisitos, cada uno con un ejemplo del mes pasado', 'Damos a cada proveedor el mismo guion, hecho con sus ejemplos, y los puntuamos lado a lado', 'Hablamos, cuando se puede, con clientes que ellos no eligieron por nosotros, y luego le ayudamos a leer el contrato'],
      ['La tabla de puntuación, con el motivo de cada nota', 'El guion de demostración, que puede reutilizar para capacitar', 'Una lista de puntos del contrato por resolver antes de firmar, para que la revise su abogado'],
      [['¿Les pagan los proveedores?', 'No. No aceptamos comisiones ni pagos por recomendación de ninguna empresa de software.'], ['¿Cuántos productos conviene mirar?', 'De tres a cinco en detalle. Con más, las demostraciones se confunden. Con menos, no hay con qué comparar.'], ['¿Qué se les escapa más a los compradores?', 'El costo después del primer año, cómo sacar sus datos si se van y quién hará el trabajo de ponerlo en marcha.']]
    ),
  },
  'project-management': {
    en: o(
      ['We find out what was promised, to whom and by when, including promises nobody wrote down', 'We set one plan, one list of open decisions and one short weekly meeting', 'We chase decisions, report plainly when something slips, and hand over when it runs without us'],
      ['A decision log: what was decided, by whom and why', 'The current plan and list of risks, in tools you already use', 'A closing note on what is finished, what is not and who owns it'],
      [['The project is already late. Can you still help?', 'Yes. We start by agreeing what "done" means now. Late projects are often carrying work nobody needs any more.'], ['Will you manage our vendor?', 'Yes. We hold them to the written scope, and hold your side to the answers they are waiting for. Delays usually come from both.'], ['Do we have to adopt your tools?', 'No. We work in yours, unless there are none.']]
    ),
    fr: o(
      ['Nous cherchons ce qui a été promis, à qui et pour quand, y compris ce que personne n’a écrit', 'Nous établissons un seul plan, une seule liste de décisions en attente et une courte réunion hebdomadaire', 'Nous relançons les décisions, disons clairement quand quelque chose glisse, et passons le relais quand tout roule sans nous'],
      ['Un registre des décisions : ce qui a été décidé, par qui et pourquoi', 'Le plan à jour et la liste des risques, dans les outils que vous utilisez déjà', 'Une note de clôture sur ce qui est fini, ce qui ne l’est pas et qui en est responsable'],
      [['Le projet est déjà en retard. Pouvez-vous aider?', 'Oui. Nous commençons par convenir de ce que « terminé » veut dire maintenant. Les projets en retard traînent souvent du travail dont plus personne n’a besoin.'], ['Gérerez-vous notre fournisseur?', 'Oui. Nous le tenons à l’entente écrite, et tenons votre côté aux réponses qu’il attend. Les retards viennent en général des deux.'], ['Faut-il adopter vos outils?', 'Non. Nous travaillons dans les vôtres, sauf s’il n’y en a pas.']]
    ),
    es: o(
      ['Averiguamos qué se prometió, a quién y para cuándo, incluido lo que nadie escribió', 'Fijamos un solo plan, una sola lista de decisiones abiertas y una reunión semanal corta', 'Perseguimos las decisiones, decimos con claridad cuando algo se atrasa y entregamos el relevo cuando marcha sin nosotros'],
      ['Un registro de decisiones: qué se decidió, quién y por qué', 'El plan actual y la lista de riesgos, en las herramientas que ya usa', 'Una nota de cierre sobre qué está terminado, qué no y quién se encarga'],
      [['El proyecto ya va tarde. ¿Pueden ayudar?', 'Sí. Empezamos por acordar qué significa "terminado" ahora. Los proyectos atrasados suelen arrastrar trabajo que ya nadie necesita.'], ['¿Gestionarán a nuestro proveedor?', 'Sí. Le exigimos lo escrito en el alcance, y exigimos a su lado las respuestas que él espera. Los retrasos suelen venir de ambos.'], ['¿Hay que adoptar sus herramientas?', 'No. Trabajamos en las suyas, salvo que no haya.']]
    ),
  },
  'operational-process-foundations': {
    en: o(
      ['We watch the work being done, because the written process and the real one are rarely the same', 'We agree on one way for each step with the people who do it', 'We train on your own system with your own orders, then come back to see what stuck'],
      ['One-page procedures with pictures, kept where the work happens', 'A named owner for each procedure', 'A short monthly check that shows whether people still follow them'],
      [['We have procedures. Nobody follows them.', 'Usually they describe how someone wished the work ran. We start from what people do and change only what causes errors.'], ['Do we need new software for this?', 'Most often not. This work is about using what you have consistently, and it makes any later software project easier.'], ['How do you deal with people who resist?', 'We ask them first. The person who objects most often knows an exception that nobody wrote down.']]
    ),
    fr: o(
      ['Nous regardons le travail se faire, car le processus écrit et le vrai sont rarement les mêmes', 'Nous convenons d’une seule façon de faire chaque étape avec ceux qui la font', 'Nous formons sur votre système avec vos commandes, puis revenons voir ce qui est resté'],
      ['Des procédures d’une page, avec images, gardées là où se fait le travail', 'Un responsable nommé pour chaque procédure', 'Une courte vérification mensuelle qui montre si elles sont encore suivies'],
      [['Nous avons des procédures. Personne ne les suit.', 'Le plus souvent, elles décrivent le travail tel qu’on le souhaitait. Nous partons de ce que les gens font et changeons seulement ce qui cause des erreurs.'], ['Faut-il un nouveau logiciel?', 'Généralement pas. Il s’agit d’utiliser de façon constante ce que vous avez, et cela facilite tout projet logiciel par la suite.'], ['Que faites-vous des personnes qui résistent?', 'Nous leur parlons en premier. La personne qui s’oppose le plus connaît souvent une exception que nul n’a écrite.']]
    ),
    es: o(
      ['Vemos cómo se hace el trabajo, porque el proceso escrito y el real rara vez son iguales', 'Acordamos una sola forma para cada paso con quienes lo hacen', 'Capacitamos en su propio sistema con sus propios pedidos y volvemos para ver qué quedó'],
      ['Procedimientos de una página con imágenes, guardados donde se trabaja', 'Un responsable con nombre para cada procedimiento', 'Una revisión mensual corta que muestra si todavía se siguen'],
      [['Tenemos procedimientos. Nadie los sigue.', 'Por lo general describen cómo alguien quería que fuera el trabajo. Partimos de lo que la gente hace y cambiamos solo lo que causa errores.'], ['¿Hace falta software nuevo?', 'Casi nunca. Se trata de usar lo que tiene de forma constante, y eso facilita cualquier proyecto de software posterior.'], ['¿Qué hacen con quienes se resisten?', 'Les preguntamos primero. Quien más se opone suele conocer una excepción que nadie escribió.']]
    ),
  },
}
