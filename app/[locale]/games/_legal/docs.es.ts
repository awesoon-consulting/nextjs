import type { LegalDoc } from './docs'

export const privacyPolicy: LegalDoc = {
  title: "Política de privacidad, juegos de Awesoon y Multiverse ID",
  updated: "Versión 5.3. Vigente desde el 31 de diciembre de 2026. Añade Putt Run y sustituye a la versión 5.2. La versión 1 sigue publicada.",
  lead: "Esta política explica qué recoge, guarda, comparte y vende Awesoon cuando juegas a nuestros juegos, usas un Multiverse ID o usas nuestras páginas de juegos, por qué lo hacemos, cuánto tiempo lo guardamos y qué opciones y derechos tienes.",
  short: [
    "Lo que sale de tu teléfono depende de la versión del juego y de las funciones que uses. La tabla de abajo muestra cada versión. Algunas versiones no envían nada.",
    "Cuando usas una función que necesita un servidor, como un Multiverse ID, la copia de seguridad, los amigos o el mapa, recogemos y guardamos los datos que esa función necesita.",
    "Compartimos datos con empresas que gestionan partes de nuestro servicio por nosotros, con socios de publicidad y analítica en las versiones que los usan, con otros jugadores cuando una función les muestra algo, y cuando la ley lo exige.",
    "Nunca vendemos datos que te identifiquen por tu nombre. Lo que vendemos por dinero son datos que no te identifican y ciudades que crea nuestro motor de juego. Algunas leyes estatales de Estados Unidos también llaman «venta» o «compartir» a que un socio publicitario use tu dispositivo para personalizar anuncios. Puedes excluirte de eso en cualquier momento.",
    "Los jugadores que sabemos que son menores de 18 años nunca reciben anuncios personalizados, y su información personal nunca se vende ni se comparte para publicidad.",
  ],
  note: "Si esta versión breve y la política completa de abajo no coinciden, prevalece la política completa.",
  sections: [
    {
      id: 'who',
      h: "Quiénes somos",
      p: [
        "Awesoon Technologies Inc. es una empresa de Columbia Británica, Canadá (número de registro BC1381961), que opera con el nombre Awesoon Technologies. Publicamos los juegos de Awesoon y gestionamos el Multiverse ID, que es tu cuenta de Awesoon para nuestros juegos. En esta política, «nosotros» y «Awesoon» se refieren a esa empresa. Decidimos cómo se usa tu información personal, así que somos responsables de ella (el «responsable del tratamiento» en el derecho europeo).",
        "Esta política cubre todos los juegos de Awesoon en iPhone, iPad y Android, la demo web de Tower Draft, el Multiverse ID, el servidor que lo sostiene y las páginas de juegos de awesoontechnologies.com. El resto de nuestro sitio web tiene su propia política de privacidad.",
      ],
    },
    {
      id: 'by-game',
      h: "Qué envía cada versión de juego",
      p: [
        "Añadimos cada nuevo juego o versión a esta tabla, y actualizamos esta política, antes de que se publique esa versión. Las filas «Prevista» describen funciones que aún no se han publicado. No todas las funciones están en todas las versiones ni en todos los países.",
      ],
      table: {
        head: ["Juego y versión", "Qué sale de tu teléfono", "Qué se queda en tu teléfono"],
        rows: [
          [
            "Amber Drawers 1.0.1 y 1.0.2 (iPhone, Android)",
            "Nada. Estas versiones no tienen inicio de sesión, servidor ni analítica, y su software de anuncios está desactivado, así que no hacen solicitudes de anuncios.",
            "Tu progreso, puntuaciones y ajustes, y tu grupo de edad si el juego lo pregunta. Los recordatorios, si los activas, se programan en el teléfono.",
          ],
          [
            "Livery Lanes 1.0.0 (iPhone, Android)",
            "Nada, igual que Amber Drawers 1.0.1.",
            "Tu progreso, puntuaciones y ajustes. Los recordatorios, si los activas, se programan en el teléfono.",
          ],
          [
            "Chasework 1.0.0 (iPhone, Android)",
            "Nada, igual que Amber Drawers 1.0.1.",
            "Tu progreso, puntuaciones y ajustes. Los recordatorios, si los activas, se programan en el teléfono.",
          ],
          [
            "Ringline 1.0.0 (iPhone, Android)",
            "Nada, igual que Amber Drawers 1.0.1.",
            "Tu progreso, puntuaciones y ajustes. Los recordatorios, si los activas, se programan en el teléfono.",
          ],
          [
            "Corbel 1.0.0 y 1.0.1 (iPhone, Android)",
            "Nada, igual que Amber Drawers 1.0.1.",
            "Tu progreso, puntuaciones y ajustes. Los recordatorios, si los activas, se programan en el teléfono.",
          ],
          [
            "Amber Drawers, Livery Lanes, Chasework, Ringline y Corbel 2.0.0 (iPhone, Android)",
            "Informes de fallos y estadísticas de juego a través de Google, y anuncios a través de Google y Unity; sin inicio de sesión y sin servidor de Awesoon. Los informes de fallos (Firebase Crashlytics) se envían de todos los jugadores hasta que desactivas «Share crash reports and play stats» en Ajustes. Las estadísticas de juego (Google Analytics for Firebase) llegan solo de jugadores de 18 años o más o que no han dado su edad: en el Espacio Económico Europeo, el Reino Unido y Suiza solo si dices que sí en el formulario de consentimiento de Google, y en otros lugares hasta que desactivas ese mismo interruptor. Los anuncios vienen de Google AdMob y Unity Ads, como se explica más abajo.",
            "Tu progreso, puntuaciones, ajustes y grupo de edad. Los recordatorios, si los activas, se programan en el teléfono.",
          ],
          [
            "Putt Run 1.0.0 (iPhone, Android)",
            "Anuncios a través de Unity Ads, solo para jugadores que dicen tener 13 años o más; sin inicio de sesión, sin informes de fallos, sin estadísticas de juego y sin servidor de Awesoon. Los jugadores menores de 13 años no reciben anuncios, y no se inicia para ellos ningún software de anuncios, consentimiento o rastreo.",
            "Tu progreso, puntuaciones, ajustes y tu grupo de edad (menor de 13, de 13 a 17, o 18 o más). Putt Run pregunta tu mes y año de nacimiento una vez y solo guarda el grupo de edad, nunca la fecha, y nunca lo envía.",
          ],
          [
            "Tower Draft 2.0.0 (iPhone, iPad, Android)",
            "Nada. Esta versión no tiene inicio de sesión, servidor, analítica ni software de anuncios. Cuando tocas Privacidad o Actualizar, tu teléfono abre nuestro sitio web en su navegador.",
            "Tu progreso, ciudad, constructores, monedas, ajustes y tu grupo de edad. Los recordatorios se programan en el teléfono. Los juegos de Awesoon en el mismo teléfono pueden compartir la carpeta de tu ciudad.",
          ],
          [
            "Tower Draft 2.1 y posteriores (prevista)",
            "Si eliges un Multiverse ID: los datos de tu cuenta, una copia de seguridad de tu ciudad y tu progreso, tu lista de amigos y códigos de amigo, bloqueos y denuncias, y los registros técnicos que se indican abajo.",
            "Todo lo de tu ciudad sigue en tu teléfono. Sin un Multiverse ID nada cambia respecto a la 2.0.0.",
          ],
          [
            "Tower Draft 2.2 y posteriores (prevista)",
            "Si tu ciudad está en el mapa del Multiverse: una copia revisada y de solo lectura de los datos de construcción de tu ciudad que los visitantes pueden ver, y los sellos del libro de visitas que dejan tus amigos.",
            "Tu propia ciudad y todo su historial.",
          ],
          [
            "Versiones posteriores de Tower Draft (prevista)",
            "Trabajos de ayuda entre ciudades. Anuncios de Google AdMob, Google Analytics for Firebase después de que un adulto diga que sí, y compras a través de App Store o Google Play, cada uno solo en una versión que lo tenga.",
            "Igual que arriba.",
          ],
          [
            "Demo web de Tower Draft (navegador)",
            "Nada. Tu ciudad se guarda solo en ese navegador.",
            "Tu progreso en ese navegador.",
          ],
        ],
      },
      after: [
        "Apple y Google pueden hacer una copia de seguridad de tu teléfono, incluidos los archivos de los juegos, en tu propia cuenta de iCloud o de Google. Esas copias son tuyas y siguen las políticas de Apple y de Google; nosotros no las recibimos.",
      ],
    },
    {
      id: 'collect',
      h: "Qué recogemos y de dónde viene",
      p: [
        "Solo en tu teléfono. Tu progreso, ciudad, ajustes y grupo de edad se quedan en tu teléfono, salvo que uses una función que necesite nuestro servidor. No los recibimos.",
        "La pregunta de edad. El juego pregunta tu edad una vez, sin nada rellenado por ti. Guarda solo un grupo de edad, nunca tu fecha de nacimiento. Usamos el grupo para decidir qué funciones y qué tipo de anuncios recibes. En iPhone, un juego también puede pedir a Apple tu rango de edad. Algunos juegos no preguntan la edad, y a un jugador que no ha dado su edad se le trata como adulto para los anuncios y las estadísticas de juego. Un jugador que le dice a un juego que tiene menos de 18 años recibe los ajustes de su grupo de edad.",
        "Multiverse ID. Inicias sesión con Apple o Google. De ellos recibimos un código de inicio de sesión único para ti, una dirección de correo (o una dirección de reenvío de Apple si eliges Ocultar mi correo) y tu nombre si tu cuenta lo comparte. Nunca vemos tu contraseña de Apple o Google. Con tu ID guardamos tu nombre visible, grupo de edad, lista de amigos, a qué juegos de Awesoon juegas, tu progreso, ciudad, monedas y objetos en cada juego, tus ofertas de terreno y escrituras, y los registros de compras.",
        "El mapa, las visitas, los sellos y los trabajos de ayuda. Cuando tu ciudad está en el mapa, guardamos los datos de construcción de tu ciudad (sus edificios, calles, forma y rango) y el nombre de la ciudad sacado de la lista de palabras del juego. Guardamos los sellos que envías y recibes, los trabajos de ayuda que aceptas o pides, y cuándo ocurren las visitas.",
        "Registros de seguridad. Las denuncias que haces o que se hacen sobre ti, los bloqueos, el contenido denunciado, nuestras decisiones y cualquier apelación.",
        "Registros técnicos. Cuando inicias sesión, el tipo de dispositivo, su sistema y la versión de la app, tu dirección IP, los detalles de fallos que ve nuestro servidor y las elecciones que hiciste en las pantallas de consentimiento.",
        "Anuncios, en versiones con anuncios. El software de Google AdMob recoge el identificador de publicidad de tu dispositivo (cuando se permite), la dirección IP, detalles del dispositivo como el modelo, la versión del sistema y el idioma, y cómo interactúas con los anuncios. En las versiones 2.0.0 de Amber Drawers, Livery Lanes, Chasework, Ringline y Corbel, Unity Ads muestra los anuncios a pantalla completa. Su software recoge los mismos tipos de datos, un identificador que Unity da al juego instalado, tu ubicación aproximada según tu dirección IP y cómo funcionan sus anuncios en tu dispositivo.",
        "Estadísticas de juego, en versiones que las tienen, solo de jugadores de 18 años o más o que no han dado su edad. Google Analytics for Firebase recoge cuándo abres y juegas el juego, puntuaciones y tiempos de juego redondeados, el modelo del dispositivo, la versión del sistema y de la app, tu ubicación aproximada a partir de tu dirección IP y un identificador de instancia de la app. Nunca recoge tu identificador de publicidad, no se vincula a tu Multiverse ID y no se usa para anuncios. En el Espacio Económico Europeo, el Reino Unido y Suiza solo funciona si dices que sí en el formulario de consentimiento de Google, y puedes cambiar esa respuesta en Ajustes, Opciones de anuncios. En otros lugares funciona hasta que desactivas «Share crash reports and play stats» en Ajustes.",
        "Informes de fallos, en versiones que los tienen, de todos los jugadores. Firebase Crashlytics recoge qué salió mal cuando el juego se cierra o tiene un error, el modelo del dispositivo, la versión del sistema y de la app, y un identificador de instalación. Los mensajes de error se acortan y se quita todo lo que podría identificarte. «Share crash reports and play stats» en Ajustes desactiva juntos los informes de fallos y las estadísticas de juego.",
        "Compras. App Store o Google Play cobran el pago. Recibimos el recibo de la tienda y lo que compraste, nunca los datos de tu tarjeta.",
        "Mensajes y registros. Los correos que envías a soporte y, si tienes 16 años o más y marcas la casilla en nuestro sitio web, tu dirección de correo para un único correo de lanzamiento.",
        "Registros de entrenamiento, solo de jugadores de 18 años o más fuera del Espacio Económico Europeo, el Reino Unido y Suiza que digan que sí. Registros de cómo juegas, usados para entrenar los modelos propios de Awesoon.",
      ],
    },
    {
      id: 'use',
      h: "Cómo lo usamos y nuestras razones legales",
      p: [
        "Para que funcionen los juegos y las funciones que eliges, como tu Multiverse ID, la copia de seguridad, los amigos, el mapa, los sellos y los trabajos de ayuda. Razón legal: nuestro acuerdo contigo.",
        "Para proteger a los jugadores, gestionar denuncias y apelaciones, frenar las trampas, el fraude y las cuentas falsas, proteger nuestros sistemas y solucionar problemas. Razón legal: nuestro interés legítimo en un servicio seguro que funcione, y nuestras obligaciones legales.",
        "Para mostrar anuncios. Los jugadores menores de 13 años solo reciben anuncios aptos para niños, y los de 13 a 17 años reciben anuncios no personalizados. Para jugadores de 18 años o más, y jugadores que no han dado su edad, en el Espacio Económico Europeo, el Reino Unido y Suiza, el formulario de consentimiento de Google pregunta primero y los anuncios personalizados necesitan tu sí. En iPhone, los anuncios personalizados también necesitan tu sí en el aviso de rastreo de Apple. En Android fuera de esas regiones, los anuncios son personalizados salvo que te excluyas: en los estados de Estados Unidos con una ley de privacidad, en Ajustes, Opciones de anuncios del juego, y en todas partes, con la personalización de anuncios o tu identificador de publicidad en los ajustes de tu teléfono. Los anuncios no personalizados se basan en nuestro interés legítimo en financiar juegos gratuitos. Los anuncios de Unity nunca son personalizados. No los mostramos a jugadores que dijeron a un juego que tienen menos de 13 años, ni en teléfonos configurados para el Espacio Económico Europeo, el Reino Unido o Suiza. Los anuncios personalizados se basan en tu consentimiento cuando la ley lo pide, y puedes retirarlo en cualquier momento.",
        "Para corregir y mejorar los juegos. Los informes de fallos se basan en nuestro interés legítimo en juegos que funcionen. Las estadísticas de juego se basan en tu consentimiento en el Espacio Económico Europeo, el Reino Unido y Suiza, y en otros lugares en nuestro interés legítimo en mejorar los juegos. «Share crash reports and play stats» en Ajustes desactiva ambos. Entrenar los modelos propios de Awesoon se basa en tu consentimiento, pedido por separado. Los modelos sirven solo a los juegos de Awesoon y a nuestro motor de juego.",
        "Para crear datos desidentificados y agregados y ciudades creadas por el motor, y para venderlos o licenciarlos, como se explica abajo. Razón legal: nuestro interés legítimo; cuando la ley exige consentimiento, lo pedimos primero.",
        "Para escribirte sobre tu cuenta, un cambio en estas condiciones o en esta política o, si lo pediste, el correo de lanzamiento. Razón legal: nuestro acuerdo contigo o tu consentimiento.",
        "Para cumplir nuestras obligaciones legales, hacer cumplir nuestras condiciones, proteger nuestros derechos y los de otros, y en una venta o fusión de nuestro negocio.",
        "Si queremos usar tus datos para un fin nuevo, te avisamos primero y, cuando la ley lo exige, te volvemos a preguntar. Cada consentimiento es independiente y opcional. Decir que no nunca te impide jugar, y retirarlo es tan fácil como decir que sí.",
      ],
    },
    {
      id: 'share',
      h: "Con quién lo compartimos",
      p: [
        "Otros jugadores. Solo lo que muestra una función: tus amigos ven tu nombre visible y a qué juegos de Awesoon jugáis los dos; quienes visitan el mapa ven los datos de construcción de tu ciudad y su nombre de la lista de palabras, nunca tu nombre de jugador, correo ni cuenta; el dueño de una ciudad ve los sellos que dejas.",
        "Empresas que gestionan nuestro servicio por nosotros, como Supabase (nuestro servidor e inicio de sesión), Apple y Google (inicio de sesión, tiendas, recibos y recordatorios), y empresas que alojan el correo o ayudan a revisar el contenido denunciado. Nuestros contratos solo les permiten usar los datos para trabajar para nosotros.",
        "Socios de publicidad y analítica, en las versiones que los usan: Google AdMob, Unity Ads (Unity Technologies) y Google Analytics for Firebase. Google usa los datos según su propia política en policies.google.com/privacy, y Unity según la suya en unity.com/legal/game-player-and-app-user-privacy-policy.",
        "Compradores y licenciatarios de datos desidentificados y agregados y de ciudades creadas por el motor. Consulta la sección siguiente.",
        "Autoridades y otros cuando la ley lo exige, para proteger la seguridad de alguien o para defender nuestros derechos. Denunciamos el material de abuso sexual infantil a las autoridades cuando la ley lo exige.",
        "Un comprador o sucesor, si Awesoon o parte de ella se vende, se fusiona o se reorganiza. Te avisamos antes de que tu información personal pase a regirse por una política distinta.",
        "Los datos de Iniciar sesión con Apple, y los datos de rango de edad de Apple o Google, nunca van a empresas de publicidad, intermediarios de datos ni revendedores.",
      ],
    },
    {
      id: 'do-not-sell-or-share',
      h: "Venta y compartición, y tu derecho a excluirte",
      p: [
        "Lo que vendemos por dinero. Ciudades que nuestro motor de juego crea a partir de las reglas del juego y de semillas, y datos que ya no identifican a nadie: totales, tendencias y recuentos sobre cómo usan los jugadores los juegos, obtenidos de las versiones de Android. Antes de vender o licenciar estos datos, tomamos medidas razonables para que no se puedan vincular a ti ni a tu dispositivo. Nos comprometemos a mantenerlos así y a no intentar identificar a nadie a partir de ellos, y cada comprador debe prometer lo mismo por escrito.",
        "Lo que algunas leyes estatales llaman «venta» o «compartir». En las versiones con anuncios, cuando un jugador de 18 años o más recibe anuncios personalizados (ver cómo usamos los datos, más arriba), Google AdMob recibe el identificador de publicidad y datos del dispositivo para elegir y medir anuncios entre apps. California llama a esto «compartir» para publicidad conductual entre contextos, y otros estados de Estados Unidos lo llaman «publicidad dirigida» o «venta». Los tipos de información personal implicados son identificadores (identificador de publicidad, dirección IP), actividad en internet (cómo interactúas con los anuncios) y detalles del dispositivo. Los destinatarios son redes publicitarias.",
        "Las versiones 2.0.0 de Amber Drawers, Livery Lanes, Chasework, Ringline y Corbel incluyen Google AdMob y Unity Ads. Indicamos a Unity que no personalice los anuncios y que te has excluido de la venta y el intercambio. Desde el día en que Google muestre anuncios en ellas, esto puede ocurrir con jugadores de 18 años o más que reciban anuncios personalizados. Ningún juego anterior de Awesoon mostró anuncios reales.",
        "Cómo excluirte, en cualquier momento y sin cuenta: en el juego, abre Ajustes y luego Opciones de anuncios (aparece en el Espacio Económico Europeo, el Reino Unido, Suiza y los estados de Estados Unidos con una ley de privacidad), y cambia ahí tus opciones; di que no en el aviso de rastreo de Apple o en el formulario de consentimiento de Google, o desactiva Permitir solicitudes de rastreo en iPhone; desactiva la personalización de anuncios o borra tu identificador de publicidad en los ajustes de tu teléfono Android; o escríbenos con el asunto «Do Not Sell or Share My Personal Information» (No vender ni compartir mi información personal). Después de que te excluyas, esperamos al menos 12 meses antes de volver a preguntarte.",
        "Menores de 18 años. No vendemos ni compartimos la información personal de los jugadores que sabemos que son menores de 18 años, y nunca reciben anuncios personalizados ni un aviso de rastreo. Los jugadores menores de 13 años solo reciben anuncios aptos para niños, sin identificador de publicidad.",
        "Información sensible. La única información personal sensible que tenemos es el inicio de sesión de tu cuenta, y la usamos solo para que inicies sesión y para mantener tu cuenta segura.",
      ],
    },
    {
      id: 'children',
      h: "Niños y grupos de edad",
      p: [
        "Amber Drawers, Livery Lanes, Chasework, Ringline y Corbel están hechos para jugadores de 13 años o más. No están dirigidos a niños menores de 13 años. Puedes jugar a todos los juegos completos sin cuenta.",
        "Putt Run está hecho para todos, también para niños. Si le dices a Putt Run que tienes menos de 13 años, no muestra anuncios ni inicia ningún software de anuncios, consentimiento o rastreo, y nada sobre ti sale de tu teléfono. Igualmente tienes el juego completo.",
        "Si un jugador dijo a una versión anterior de un juego que tiene menos de 13 años, guardamos esa respuesta en el teléfono y seguimos protegiéndolo. Los jugadores menores de 13 años guardan todo en su teléfono, salvo los informes de fallos y las solicitudes de anuncios aptos para niños descritos más arriba. No pueden crear un Multiverse ID, añadir amigos, aparecer en el mapa con su nombre, enviar sellos ni unirse a trabajos de ayuda. Los recordatorios se programan solo en el teléfono. En las versiones con anuncios, solo reciben anuncios aptos para niños, sin identificador de publicidad.",
        "Un Multiverse ID solo está disponible a partir de la edad de consentimiento digital del lugar donde vives: 13 años en Estados Unidos y el Reino Unido, 14 en Canadá, Italia y España, 15 en Francia, 16 en muchos otros países y siempre que no estemos seguros, y 18 en la India. Nos guiamos por el país de tu tienda de aplicaciones. No pedimos a un padre o madre que dé su consentimiento en lugar de un jugador más joven.",
        "Cada Multiverse ID tiene un grupo de edad: de 13 a 15, de 16 a 17, o de 18 en adelante. Los amigos, vecinos, visitas, ofertas y trabajos de ayuda solo vienen de jugadores del mismo grupo de edad. Un jugador sube de grupo en su cumpleaños y nunca baja.",
        "Si sabemos que un jugador por debajo de la edad de consentimiento tiene un Multiverse ID, lo borramos. Un padre, madre o tutor puede escribirnos para preguntar qué tenemos sobre su hijo o hija, o para que lo borremos.",
      ],
    },
    {
      id: 'retention',
      h: "Cuánto tiempo lo guardamos",
      table: {
        head: ["Qué", "Cuánto tiempo"],
        rows: [
          ["Datos en tu teléfono", "Hasta que los borres en Ajustes o elimines el juego."],
          ["Cuenta de Multiverse ID, amigos, progreso, copia de seguridad de la ciudad, monedas y objetos", "Hasta que borres tu Multiverse ID."],
          ["Copia de tu ciudad en el mapa", "Hasta que quites tu ciudad del mapa o borres tu ID. Se elimina cada copia que hayamos mostrado."],
          ["Sellos del libro de visitas", "Mientras estén entre los últimos 20 que muestra una ciudad; después se borran. También se borran los sellos ocultos y todos los sellos de un jugador que borre su ID."],
          ["Denuncias, bloqueos y decisiones de moderación", "Un año después de que se cierre la decisión o la apelación."],
          ["Registros de inicio de sesión y direcciones IP", "30 días."],
          ["Registros de consentimiento", "2 años después de que cambies tu elección."],
          ["Analítica a nivel de usuario", "2 meses. Se conservan los informes resumidos."],
          ["Informes de fallos", "90 días."],
          ["Registros de entrenamiento", "Hasta 18 meses. Retirar tu sí detiene la recogida y borra tus registros en un plazo de 30 días."],
          ["Correos a soporte", "12 meses después de nuestra última respuesta."],
          ["Registro para el correo de lanzamiento", "Hasta 30 días después del correo de lanzamiento."],
          ["Registros de compras e impuestos", "El tiempo que exija la ley."],
        ],
      },
      after: [
        "Los datos borrados salen de nuestras copias de seguridad en un plazo de 30 días. Los datos desidentificados y agregados y las ciudades creadas por el motor no son información personal y pueden guardarse y usarse sin límite de tiempo.",
      ],
    },
    {
      id: 'delete',
      h: "Borrar tus datos",
      p: [
        "En tu teléfono: Ajustes, luego Borrar datos de Tower Draft. Eliminar el juego también quita lo que guardó en el teléfono.",
        "Tu Multiverse ID: en cualquier juego de Awesoon, Ajustes, Multiverse ID, Borrar mi Multiverse ID, o escríbenos. Esto borra tu ID y lo que esté guardado en él en todos los juegos de Awesoon en un plazo de 30 días, incluidas la copia de tu ciudad en el mapa y tus sellos. El progreso guardado en tu teléfono se queda, y el juego sigue funcionando sin ID.",
        "Podemos guardar lo que la ley nos obliga a guardar, o lo que necesitemos para gestionar una denuncia, apelación o reclamación legal abierta, mientras dure.",
      ],
    },
    {
      id: 'where',
      h: "Dónde se guardan tus datos y cómo los protegemos",
      p: [
        "Los datos del Multiverse ID se guardarán en servidores que Supabase gestiona por nosotros, bajo un acuerdo de tratamiento de datos firmado antes de que se publique la primera versión con Multiverse ID. Antes de esa fecha indicaremos en esta página el país donde se guardan. Google puede tratar datos de anuncios y analítica en Estados Unidos y otros países. Cuando los datos salen de tu país, usamos las garantías que exige la ley, como los contratos.",
        "Cuando una versión usa nuestro servidor, aplicamos medidas de seguridad razonables: inicio de sesión con Apple o Google sin contraseñas guardadas, cifrado en tránsito, acceso limitado del personal y un almacén cifrado aparte para los registros de entrenamiento con una clave por jugador que se borra cuando borras tu ID. Ningún sistema es perfectamente seguro, y no podemos prometer que nadie acceda nunca a los datos sin permiso. Si una brecha crea un riesgo real de daño significativo para ti, te lo comunicamos a ti y a los reguladores que exija la ley.",
      ],
    },
    {
      id: 'rights',
      h: "Tus derechos",
      p: [
        "Vivas donde vivas, puedes pedirnos una copia de la información personal que tenemos sobre ti, pedirnos que la corrijamos o la borremos, y retirar cualquier consentimiento que hayas dado.",
        "Espacio Económico Europeo, Reino Unido y Suiza. También puedes oponerte al uso de tus datos o limitarlo, llevar una copia a otro servicio y presentar una queja ante tu autoridad de protección de datos. Puedes oponerte en cualquier momento al uso de tus datos para marketing directo, incluida la elaboración de perfiles con ese fin, y entonces dejamos de hacerlo.",
        "California. Puedes preguntar qué información personal recogemos, usamos, divulgamos, vendemos o compartimos, y pedirnos que la borremos o la corrijamos. Puedes excluirte de su venta o compartición como se explica arriba. Una persona que autorices puede hacer una solicitud por ti.",
        "Otros estados de Estados Unidos, como Virginia, Colorado, Connecticut y Texas. Cuando sus leyes se apliquen, puedes acceder a tus datos, corregirlos, borrarlos y llevarte una copia, y excluirte de la publicidad dirigida, la venta y la elaboración de perfiles. Si rechazamos una solicitud, puedes apelar respondiendo a nuestra respuesta y, si seguimos rechazándola, puedes contactar con el fiscal general de tu estado.",
        "Canadá. Puedes acceder a tu información y corregirla, retirar tu consentimiento y presentar una queja ante la Office of the Privacy Commissioner of Canada (Comisionado de Privacidad de Canadá), el Information and Privacy Commissioner for British Columbia (Comisionado de Información y Privacidad de Columbia Británica) o la Commission d'accès à l'information du Québec (Comisión de Acceso a la Información de Quebec).",
        "Brasil y otros lugares. Tienes los derechos que te da tu ley local.",
        "Para ejercer un derecho, borra en la app o escríbenos. Comprobamos que la solicitud es tuya, normalmente pidiéndote que la confirmes desde tu Multiverse ID o desde el correo que usa. Respondemos en el plazo que fije tu ley local. No te tratamos de forma distinta por ejercer tus derechos.",
      ],
    },
    {
      id: 'limits',
      h: "Límites en nuestras condiciones",
      p: [
        "Nuestras condiciones para estos juegos establecen hasta dónde llega nuestra responsabilidad, incluido el contenido de otros jugadores. Nada en nuestras condiciones limita tus derechos según la ley de privacidad.",
      ],
    },
    {
      id: 'changes',
      h: "Cambios en esta política",
      p: [
        "Publicamos aquí cada nueva versión con una nueva fecha antes de que se publique la versión del juego que la necesita. Si un cambio es importante, también te avisamos en los juegos. Un nuevo uso de tus datos llega con un nuevo aviso y, cuando la ley lo exige, una nueva elección. Cada versión anterior que se aplicó a un juego publicado sigue publicada. Hasta ahora es la versión 1; las versiones 2 a 4 nunca se aplicaron a un juego publicado.",
      ],
    },
  ],
  links: [
    { href: '/games/terms', label: "Condiciones de uso de estos juegos" },
    { href: '/games/tower-draft/rules', label: "Reglas del juego de Tower Draft" },
    { href: '/games/privacy/v1', label: "Versión 1 de esta política" },
  ],
}

export const gamesTerms: LegalDoc = {
  title: "Condiciones de uso, juegos de Awesoon y Multiverse ID",
  updated: "Versión 3. Vigentes desde el 23 de noviembre de 2026. Sustituyen a la versión 1, que sigue publicada.",
  lead: "La versión breve. Prevalecen las condiciones completas de abajo.",
  short: [
    "Puedes jugar a todos los juegos sin cuenta. El Multiverse ID es opcional.",
    "Juega limpio y sé amable. Las reglas del juego dicen qué hace que se expulse a un jugador, y puedes apelar.",
    "Las monedas, parcelas, escrituras y demás objetos del juego son una licencia de uso dentro del juego. No tienen valor en dinero, no son tu propiedad y no se pueden vender por dinero real.",
    "Las compras se hacen a través de App Store o Google Play. Son definitivas, salvo cuando la tienda o la ley del lugar donde vives te dan un reembolso.",
    "Los juegos se ofrecen tal como son, y nuestra responsabilidad se limita en la medida en que la ley lo permita. La ley del lugar donde vives puede darte derechos que estas condiciones no pueden quitarte.",
  ],
  note: "Se aplican a todos los juegos de Awesoon, a la demo web de Tower Draft y al Multiverse ID. La política de privacidad explica cómo tratamos los datos; no forma parte de estas condiciones.",
  sections: [
    {
      id: 'agreement',
      h: "Quiénes somos y este acuerdo",
      p: [
        "Estas condiciones son un acuerdo entre tú y Awesoon Technologies Inc., una empresa de Columbia Británica, Canadá (BC1381961), que opera con el nombre Awesoon Technologies («nosotros»). Al jugar a un juego o usar un Multiverse ID, las aceptas. Las reglas de cada juego, como las reglas del juego de Tower Draft, forman parte de estas condiciones.",
        "Si eres menor de edad según la ley del lugar donde vives, un padre, madre o tutor debería leer estas condiciones contigo.",
      ],
    },
    {
      id: 'licence',
      h: "Tu licencia",
      p: [
        "Los juegos se licencian, no se venden. Te damos una licencia personal, limitada, no exclusiva, intransferible y revocable para usar cada juego en dispositivos que posees o controlas, para tu propio juego. No puedes copiar, vender, alquilar, redistribuir ni sublicenciar un juego, desmontarlo para acceder a su código, ni usar bots, scripts o versiones modificadas. Nosotros y nuestros licenciantes conservamos todos los derechos que no te damos aquí.",
        "El acuerdo de licencia estándar de Apple también se aplica a los juegos que obtienes de App Store. Cuando ese acuerdo y estas condiciones difieran para un juego de App Store, prevalece el acuerdo de Apple.",
      ],
    },
    {
      id: 'id',
      h: "Tu Multiverse ID",
      p: [
        "El Multiverse ID es opcional y solo está disponible a partir de la edad de consentimiento digital del lugar donde vives, como explica la política de privacidad. Tú mantienes seguro tu inicio de sesión de Apple o Google y eres responsable de lo que ocurra con tu ID. Una persona, un ID. No puedes vender, compartir ni transferir tu ID. Puedes borrarlo en cualquier momento desde los Ajustes de cualquier juego o escribiéndonos.",
      ],
    },
    {
      id: 'conduct',
      h: "Reglas para todos",
      p: [
        "Estas reglas se aplican a todos los jugadores de todas las edades. No uses los juegos para: infringir la ley; acosar, amenazar, intimidar o hacer daño a nadie; compartir contenido sexual o cualquier cosa que sexualice a un menor; incitar al suicidio, las autolesiones o los trastornos alimentarios; compartir información personal de nadie; enviar spam o estafar; o hacerte pasar por otra persona, incluidos nosotros.",
        "No hagas trampas, no aproveches errores, no uses bots ni cuentas extra, ni compres, vendas o intercambies cuentas, ciudades, monedas u objetos por dinero real o por cualquier cosa fuera del juego. Las reglas de cada juego añaden los detalles de ese juego.",
      ],
    },
    {
      id: 'items',
      h: "Monedas, parcelas, escrituras y demás objetos del juego",
      p: [
        "Las monedas, parcelas, escrituras, edificios, aspectos y todos los demás objetos del juego forman parte del juego. Tanto si los ganas como si los obtienes con una compra, solo recibes una licencia limitada y revocable para usarlos en nuestros juegos. No son tu propiedad, no tienen valor en dinero y no se pueden cambiar por dinero, vender ni transferir fuera de las funciones que ofrece el juego. Las monedas que compras nunca se intercambian entre jugadores.",
        "Podemos cambiar, reequilibrar, limitar o quitar objetos del juego, precios en monedas y funciones, por ejemplo para corregir un error, mantener el juego justo o cumplir la ley. Podemos retener o revertir objetos o resultados obtenidos infringiendo estas condiciones. Las reglas sobre ciudades inactivas y parcelas vacías están en las reglas de cada juego y nunca se aplican a lo que pagaste o construiste.",
        "Nada en nuestros juegos es una venta en el mundo real, un producto financiero ni asesoramiento financiero, y no puedes ganar dinero real en ellos.",
      ],
    },
    {
      id: 'purchases',
      h: "Compras y reembolsos",
      p: [
        "Las compras se hacen a través de App Store o Google Play, según sus condiciones, y ellas cobran el pago. Los precios se muestran en la tienda antes de comprar. Todas las compras son definitivas y no reembolsables, salvo lo que exijan el proceso de reembolso de la tienda o la ley del lugar donde vives. Para pedir un reembolso, usa el proceso de la tienda.",
        "Si eres consumidor en la Unión Europea o el Reino Unido, puedes tener derecho a cancelar una compra en un plazo de 14 días. Para los artículos digitales que se entregan al momento, ese derecho puede terminar cuando empieza la entrega, si lo aceptaste al comprar. Estas condiciones no te quitan ningún derecho que te dé esa ley.",
      ],
    },
    {
      id: 'content',
      h: "Lo que creas en los juegos",
      p: [
        "Tus ciudades, construcciones, sellos y cualquier otra cosa que crees en los juegos siguen siendo tuyos, en la medida en que lo fueran desde el principio. Nos das una licencia mundial, no exclusiva y libre de regalías para alojarlos, copiarlos, mostrarlos, adaptarlos y compartirlos en nuestros juegos y páginas, incluido mostrar tu ciudad a los visitantes en el mapa del Multiverse, y para crear a partir de ellos ciudades creadas por el motor y datos desidentificados, mientras estén en el servicio y, para los datos desidentificados y las ciudades creadas por el motor, sin límite de tiempo. Los nombres de las ciudades salen de la lista de palabras del juego.",
      ],
    },
    {
      id: 'others',
      h: "Otros jugadores",
      p: [
        "Los demás jugadores son responsables de lo que hacen y envían. No revisamos todo por adelantado y, en la medida en que la ley lo permita, no somos responsables del contenido ni de la conducta de otros jugadores. Usa Ocultar, Bloquear y Denunciar siempre que lo necesites.",
      ],
    },
    {
      id: 'enforcement',
      h: "Denuncias, retiradas y apelaciones",
      p: [
        "Podemos retirar contenido, limitar funciones, o suspender o cerrar un Multiverse ID que infrinja estas condiciones, las reglas del juego o la ley. Cuando lo hacemos, te decimos qué hicimos y por qué, salvo que la ley o la seguridad de alguien lo impidan. Puedes apelar una vez, como explican las reglas del juego. Denunciamos el contenido ilegal a las autoridades cuando la ley lo exige.",
      ],
    },
    {
      id: 'changes-to-games',
      h: "Cambios en los juegos y fin del servicio",
      p: [
        "Podemos cambiar, actualizar o detener cualquier juego, función o servidor en cualquier momento. Si ponemos fin al servicio del Multiverse ID o a las funciones en línea de un juego, avisamos con al menos 30 días de antelación en los juegos, y los juegos siguen funcionando en tu teléfono en la medida en que puedan sin servidor.",
        "Puedes dejarlo en cualquier momento borrando los juegos y tu Multiverse ID. Cuando se cierra tu ID, termina tu licencia sobre sus objetos del juego y estos se borran, salvo cuando la ley te dé una solución.",
      ],
    },
    {
      id: 'as-is',
      h: "Sin garantía",
      p: [
        "EN LA MÁXIMA MEDIDA QUE PERMITA LA LEY, CADA JUEGO, EL MULTIVERSE ID, EL MAPA Y CADA FUNCIÓN SE OFRECEN «TAL CUAL» Y «SEGÚN DISPONIBILIDAD», SIN GARANTÍAS DE NINGÚN TIPO, INCLUIDA CUALQUIER GARANTÍA IMPLÍCITA DE COMERCIABILIDAD, IDONEIDAD PARA UN FIN DETERMINADO O NO INFRACCIÓN. No prometemos que un juego, servidor o función esté siempre disponible ni libre de errores, ni que el progreso u objetos guardados nunca se pierdan.",
      ],
    },
    {
      id: 'liability',
      h: "Límite de responsabilidad",
      p: [
        "Si eres consumidor en Quebec, esta sección no se aplica a ti.",
        "En la máxima medida que permita la ley, no somos responsables de ninguna pérdida indirecta, incidental, especial, consecuente o punitiva, ni de la pérdida de datos, progreso, monedas u objetos, derivada de los juegos o del Multiverse ID. Nuestra responsabilidad total ante ti por todas las reclamaciones juntas se limita a la cantidad mayor entre lo que nos pagaste en los 12 meses anteriores a la reclamación y 50 dólares canadienses.",
        "Nada en estas condiciones limita ni excluye nuestra responsabilidad por muerte o lesiones personales causadas por nuestra negligencia, por fraude, o por negligencia grave o conducta dolosa, ni ningún derecho que tengas según la ley de consumo del lugar donde vives y que no se pueda limitar, como la UK Consumer Rights Act 2015 (Ley de Derechos del Consumidor del Reino Unido), la ley de consumo de la Unión Europea, la Australian Consumer Law (Ley del Consumidor de Australia), la BC Business Practices and Consumer Protection Act (Ley de Prácticas Comerciales y Protección del Consumidor de Columbia Británica) o la Loi sur la protection du consommateur de Quebec (Ley de Protección del Consumidor de Quebec).",
      ],
    },
    {
      id: 'indemnity',
      h: "Tu responsabilidad",
      p: [
        "Si eres consumidor en Quebec, esta sección no se aplica a ti.",
        "En la medida en que la ley lo permita, si infringes estas condiciones o la ley, eres responsable de las reclamaciones y los costes que resulten. Esto no se aplica cuando tu ley de consumo local no lo permite.",
      ],
    },
    {
      id: 'disputes',
      h: "Disputas y ley aplicable",
      p: [
        "Escríbenos primero; la mayoría de los problemas se resuelven así. Estas condiciones se rigen por las leyes de Columbia Británica y las leyes federales de Canadá que se aplican allí, y los tribunales de Columbia Británica pueden conocer de las disputas. Si eres consumidor, también conservas la protección de las leyes imperativas del lugar donde vives y puedes presentar una reclamación ante tus tribunales locales. No hay arbitraje obligatorio ni renuncia a demandas colectivas.",
      ],
    },
    {
      id: 'stores',
      h: "Quién responde de qué",
      p: [
        "Nosotros respondemos de los juegos, el Multiverse ID, el soporte, las reclamaciones sobre ellos, la propiedad intelectual y la privacidad. Apple y Google responden del pago, los reembolsos y la distribución a través de sus tiendas, y no son responsables de los juegos ni del soporte.",
      ],
    },
    {
      id: 'general',
      h: "Disposiciones generales",
      p: [
        "Si una parte de estas condiciones no se puede hacer cumplir, el resto sigue aplicándose, y esa parte se hace cumplir en la medida en que la ley lo permita. Si no hacemos cumplir una condición de inmediato, podemos hacerla cumplir más adelante. Podemos transferir estas condiciones a un comprador o sucesor de nuestro negocio. No somos responsables de retrasos o fallos causados por hechos fuera de nuestro control razonable. Estas condiciones, las reglas del juego y el acuerdo de licencia de Apple, cuando se aplique, son el acuerdo completo sobre los juegos.",
      ],
    },
    {
      id: 'changes',
      h: "Cambios en estas condiciones",
      p: [
        "Podemos cambiar estas condiciones cuando cambien los juegos, la ley o nuestros servicios. Publicamos aquí la nueva versión y, antes de que un cambio que te afecte entre en vigor, avisamos con al menos 30 días de antelación en los juegos. Si no aceptas un cambio, puedes dejar de usar los juegos y borrar tu Multiverse ID sin coste. Cada versión anterior que estuvo en vigor sigue publicada. Hasta ahora es la versión 1.",
      ],
    },
  ],
  links: [
    { href: '/games/privacy', label: "Política de privacidad" },
    { href: '/games/tower-draft/rules', label: "Reglas del juego de Tower Draft" },
    { href: '/games/terms/v1', label: "Versión 1 de estas condiciones" },
  ],
}

export const towerDraftRules: LegalDoc = {
  title: "Reglas del juego de Tower Draft",
  updated: "Vigentes desde el 23 de noviembre de 2026. Cada regla se aplica desde la versión del juego que tiene esa función.",
  lead: "Estas reglas mantienen Tower Draft justo y amable. Forman parte de las condiciones de uso de los juegos de Awesoon.",
  short: [
    "Juega limpio: sin trampas, bots ni cuentas extra.",
    "Tu ciudad se muestra con su nombre de la lista de palabras, nunca con tu nombre.",
    "Solo los amigos y los vecinos de tu misma edad pueden visitar, sellar o ayudar.",
    "Las monedas y las parcelas son objetos del juego sin valor en dinero.",
    "Ocultar, Bloquear y Denunciar están en cada tarjeta. Puedes apelar cualquier decisión una vez.",
  ],
  sections: [
    {
      id: 'fair-play',
      h: "Juego limpio",
      p: [
        "Juega al juego tal como está hecho. No uses trampas, bots, scripts, apps modificadas ni errores para conseguir monedas, parcelas, rangos o resultados. No uses cuentas extra, ni pidas a otros que lo hagan, para cobrar pagos de ayuda, sellos u ofertas. No compres, vendas ni intercambies tu Multiverse ID, tu ciudad, monedas o parcelas por dinero real o por cualquier cosa fuera del juego.",
        "Si encuentras un error que da una ventaja injusta, avísanos en la dirección de abajo. Denunciarlo nunca se tiene en cuenta en tu contra.",
      ],
    },
    {
      id: 'names',
      h: "Nombres de ciudades y lo que ven los visitantes",
      p: [
        "Tu ciudad recibe su nombre de la lista de palabras del juego. No puedes escribir un nombre libre, así que nadie puede poner datos personales ni palabras groseras en el nombre de una ciudad.",
        "Cuando tu ciudad está en el mapa del Multiverse, los visitantes ven una imagen de solo lectura de tu ciudad dibujada a partir de sus datos de construcción: edificios, calles, forma y su insignia de rango. Nunca ven tu nombre de jugador, correo, cuenta de Apple o Google, ni dónde vives. El mapa no muestra clasificaciones de desconocidos.",
        "Tú eliges si tu ciudad está en el mapa, y puedes quitarla en cualquier momento. Quitarla elimina cada copia que hayamos mostrado.",
      ],
    },
    {
      id: 'visits',
      h: "Visitas",
      p: [
        "Tus amigos, y los vecinos del mapa de tu grupo de edad, pueden visitar tu ciudad. Una visita solo mira. Ningún visitante puede construir, cambiar ni llevarse nada de tu ciudad.",
      ],
    },
    {
      id: 'stamps',
      h: "Sellos del libro de visitas",
      p: [
        "Un amigo que te visita puede dejar uno de 8 sellos predefinidos. No hay texto. Los vecinos que no son tus amigos no pueden sellar.",
        "Ves los últimos 20 sellos. Cada uno tiene Ocultar y Denunciar. Bloquear a un jugador quita todos los sellos que dejó.",
      ],
    },
    {
      id: 'help-jobs',
      h: "Trabajos de ayuda",
      p: [
        "Una ciudad puede pedir un constructor para uno de sus propios trabajos. Un amigo, o un vecino del mismo grupo de edad, puede prestar un constructor libre. El juego paga al que ayuda el pago normal del trabajo. La ciudad que lo pidió paga las piezas como siempre y renuncia al pago de ese trabajo para terminar antes.",
        "No se mueven monedas entre jugadores, y las monedas compradas nunca tocan un trabajo de ayuda. Hay límites diarios, y límites para cada pareja de jugadores. Solo tus amigos y vecinos ven el tablón de trabajos de tu ciudad.",
      ],
    },
    {
      id: 'friends',
      h: "Amigos",
      p: [
        "Solo añades a un amigo con un enlace de invitación o un código de amigo que compartes. Las dos personas tienen que aceptar. Los amigos son solo dentro del mismo grupo de edad, así que se rechaza una solicitud entre grupos de edad distintos. Nadie puede encontrarte buscando tu nombre, y nunca sugerimos desconocidos.",
        "Puedes quitar a un amigo en cualquier momento.",
      ],
    },
    {
      id: 'land',
      h: "Ofertas de terreno y ciudades inactivas",
      p: [
        "Las ofertas de terreno solo llegan de amigos o vecinos de tu grupo de edad, y se pagan con monedas ganadas jugando.",
        "Si una ciudad con Multiverse ID pasa 180 días sin inicio de sesión ni sincronización, un vecino puede comprar una de sus parcelas vacías al precio publicado. Recibes un aviso a los 150 y a los 170 días, e iniciar sesión reinicia la cuenta. Los edificios, aspectos, monedas compradas y parcelas iniciales nunca se liberan. Cuando vuelves, recibes una parcela nueva junto a tu ciudad y monedas ganadas por el valor más alto entre el precio que pagaste y el precio de venta. Las ciudades sin Multiverse ID nunca pasan a estar inactivas.",
      ],
    },
    {
      id: 'no-real-money',
      h: "Sin dinero real",
      p: [
        "Las monedas, parcelas, escrituras y edificios son objetos del juego. No tienen valor en dinero y no son tu propiedad. Las calles, ciudades y ciudadanos son inventados, y nada en Tower Draft es un lugar real, una operación del mundo real ni asesoramiento financiero. No puedes ganar dinero real en Tower Draft.",
      ],
    },
    {
      id: 'report-block',
      h: "Denunciar y bloquear",
      p: [
        "Ocultar, Bloquear y Denunciar están en cada tarjeta que muestra a otro jugador. Bloquear funciona en todos los juegos de Awesoon a la vez: ese jugador ya no puede visitarte, sellar, ayudarte ni enviarte solicitudes, y se quitan sus sellos.",
        "Cuando denuncias, recibes un justificante. Una persona de nuestro equipo revisa la denuncia y te dice el resultado.",
      ],
    },
    {
      id: 'removal',
      h: "Qué hace que se expulse a un jugador",
      p: [
        "Según la gravedad y si ya ocurrió antes, podemos avisarte, ocultar tu ciudad del mapa, desactivarte las visitas, los sellos o los trabajos de ayuda, revertir monedas o resultados, suspender tu Multiverse ID o cerrarlo.",
        "Cerramos un ID de inmediato, y avisamos a las autoridades cuando la ley lo exige, por cualquier cosa que ponga en riesgo a un menor, amenazas de violencia, fraude, o la venta de cuentas, ciudades u objetos por dinero real. Jugar en tu propio teléfono nunca se te quita; un ID cerrado solo pone fin a las funciones en línea.",
        "Cuando actuamos, te decimos qué hicimos, según qué regla y por qué, salvo que la ley o la seguridad de alguien lo impidan.",
      ],
    },
    {
      id: 'appeals',
      h: "Apelaciones",
      p: [
        "Puedes apelar cualquier decisión una vez, en un plazo de 6 meses, respondiendo a nuestro aviso o escribiendo a la dirección de abajo. Di qué crees que hicimos mal. Siempre que podamos, la revisa una persona que no tomó la primera decisión, y te decimos el resultado y por qué. Si nos equivocamos, deshacemos lo que hicimos.",
        "Si vives en un lugar donde la ley te da otras vías, como un organismo extrajudicial en la Unión Europea, las conservas.",
      ],
    },
    {
      id: 'rule-changes',
      h: "Cambios en estas reglas",
      p: [
        "Podemos cambiar estas reglas a medida que cambie el juego. Publicamos aquí la nueva versión y te avisamos en el juego antes de un cambio que te afecte.",
      ],
    },
  ],
  links: [
    { href: '/games/terms', label: "Condiciones de uso" },
    { href: '/games/privacy', label: "Política de privacidad" },
  ],
}

export const contact = {
  h: "Contacto",
  email: "Correo",
  officer: "Nuestro responsable de privacidad lee cada solicitud de privacidad enviada a esta dirección.",
}
