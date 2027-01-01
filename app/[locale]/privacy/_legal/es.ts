import type { SiteLegalSet } from './types'

export const es: SiteLegalSet = {
  privacy: {
    title: "Política de privacidad",
    updated: "Vigente desde el 31 de diciembre de 2026. Sustituye a la versión del 29 de diciembre de 2026.",
    lead: "Esta política explica qué recoge el sitio web de Awesoon, para qué, quién nos ayuda a gestionarlo, cuánto tiempo lo guardamos y qué opciones y derechos tienes.",
    sections: [
      {
        id: 'who',
        h: "1. Quiénes somos y qué cubre esta política",
        p: [
          "Awesoon Technologies Inc. es una empresa de Columbia Británica, Canadá (número de registro BC1381961), que opera con el nombre Awesoon. En esta política, «nosotros» y «Awesoon» se refieren a esa empresa. Decidimos cómo se usa la información personal que se describe aquí, así que somos responsables de ella.",
          "Esta política cubre el sitio web awesoontechnologies.com: el formulario de contacto y las solicitudes de diagnóstico de sistemas, los correos que envías a nuestras direcciones de awesoontechnologies.com, las listas de espera de Ownvane y TapBody, y las cookies que usa el sitio.",
          "No cubre los juegos de Awesoon, el Multiverse ID ni las páginas de juegos de este sitio. Tienen su propia [política de privacidad de los juegos](/games/privacy). El trabajo que hacemos para un cliente se rige por el acuerdo escrito de ese trabajo.",
          "Redactamos esta política conforme a las leyes de privacidad que se aplican a nosotros y a quienes nos visitan, entre ellas PIPEDA de Canadá, la Ley 25 de Quebec, el RGPD para visitantes de Europa y el Reino Unido, y la CCPA de California.",
        ],
      },
      {
        id: 'collect',
        h: "2. Qué recogemos",
        p: ["Cuando envías el formulario de contacto o pides un diagnóstico de sistemas, recogemos lo que escribes:"],
        list: [
          "Tu nombre, el nombre de tu empresa y tu correo de trabajo",
          "Tu número de teléfono, si lo das",
          "Tu sector y el tamaño de tu empresa",
          "Los retos que eliges, tu plazo y tu rango de presupuesto",
          "Tu mensaje, si escribes uno",
          "Tu idioma, la página desde la que lo enviaste y la hora",
        ],
        after: [
          "Con cada consulta también guardamos las etiquetas de campaña, la página de llegada y el sitio de referencia de tu primera visita que llegó por un enlace con etiquetas de campaña, para saber qué anuncio o página te trajo. Guardamos una forma codificada (hash) de tu dirección IP, que no se puede volver a convertir en la dirección, y el agente de usuario de tu navegador, para frenar el spam y los abusos.",
          "Listas de espera. Si te unes a la lista de espera de Ownvane o TapBody, guardamos tu correo, tu nombre de pila si lo das, dónde te registraste (y, para Ownvane, dónde tienes licencia), tu idioma y el consentimiento que diste.",
          "Correos. Si nos escribes, guardamos tu mensaje, los archivos que adjuntes y nuestra respuesta.",
          "Analítica, solo con tu consentimiento de analítica. Google Analytics registra las páginas que visitas, cuánto tiempo te quedas, tu dispositivo y navegador, y una ubicación aproximada calculada a partir de tu dirección IP.",
          "Anuncios, solo con tu consentimiento de marketing. Google Ads registra si llegaste al sitio desde uno de nuestros anuncios y si después enviaste el formulario de contacto o hiciste clic en nuestro enlace de correo. Con el mismo consentimiento, Google puede añadir tu navegador a una lista para que nuestros anuncios se te muestren de nuevo en otros sitios.",
          "Anuncios de otras empresas, solo con tu consentimiento de marketing. Google AdSense puede mostrar anuncios en nuestros artículos, comparativas y páginas de trabajos. Proveedores externos, incluido Google, usan cookies para mostrar anuncios según tus visitas anteriores a este sitio o a otros sitios. Las cookies publicitarias de Google permiten que Google y sus socios te muestren anuncios según tus visitas a este sitio y a otros sitios de internet. Antes de cargar AdSense, nuestro servidor comprueba de qué país viene tu solicitud. No guardamos el país, y no cargamos AdSense para visitantes del Espacio Económico Europeo, el Reino Unido o Suiza.",
          "Tu elección de cookies. La guardamos en el almacenamiento local de tu navegador con el nombre awesoon_consent, para no volver a preguntarte en cada página.",
        ],
      },
      {
        id: 'use',
        h: "3. Cómo lo usamos",
        list: [
          "Para responder a tu consulta. Nuestro equipo lee cada consulta, y nos enviamos un aviso por correo cuando llega una para responderla rápido.",
          "Para enviar los correos de la lista de espera, solo después de que confirmes tu dirección de correo. Cada correo de la lista de espera tiene un enlace para darte de baja.",
          "Para entender, en conjunto, qué tipos de empresas nos contactan y qué necesitan.",
          "Para ver cómo se usa el sitio y mejorarlo, con tu consentimiento de analítica.",
          "Para medir y mostrar nuestros anuncios, con tu consentimiento de marketing.",
          "Para mostrar anuncios de otras empresas en nuestros artículos, lo que ayuda a pagar el sitio, con tu consentimiento de marketing.",
          "Para proteger el sitio y el formulario del spam y los abusos, y para cumplir nuestras obligaciones legales.",
        ],
        after: [
          "No vendemos tu información personal. No la usamos para tomar decisiones automatizadas sobre ti. La usamos solo para los fines anteriores, y te preguntamos primero si alguna vez queremos usarla para algo nuevo.",
        ],
      },
      {
        id: 'share',
        h: "4. Quién nos ayuda a gestionarlo",
        p: ["Estas empresas gestionan partes del sitio por nosotros. Solo pueden usar tu información para hacer ese trabajo."],
        table: {
          head: ["Empresa", "Qué hace por nosotros", "Cuándo"],
          rows: [
            ["Supabase", "Base de datos que guarda las consultas, las inscripciones a las listas de espera y los correos que intercambias con nosotros. Sus servidores están en Estados Unidos.", "Cuando envías un formulario o un correo"],
            ["Resend", "Gestiona nuestro correo. Recibe lo que escribes a nuestras direcciones y envía nuestras respuestas, el aviso que recibimos de una nueva consulta o inscripción, y los correos de confirmación y novedades de la lista de espera. Ve el contenido y las direcciones de cada correo.", "Cuando se envía o se recibe un correo"],
            ["Vercel", "Aloja el sitio web. Gestiona cada solicitud de página, incluida tu dirección IP, para entregar la página y mantener el sitio seguro.", "En cada visita"],
            ["Google Analytics", "Mide cómo se usa el sitio.", "Solo con consentimiento de analítica"],
            ["Google Ads", "Mide qué anuncios traen visitas y consultas, y puede volver a mostrar nuestros anuncios a quienes ya visitaron el sitio.", "Solo con consentimiento de marketing"],
            ["Google AdSense", "Muestra anuncios de Google y sus socios publicitarios en nuestros artículos, comparativas y páginas de trabajos.", "Solo con consentimiento de marketing, y nunca en el Espacio Económico Europeo, el Reino Unido o Suiza"],
          ],
        },
        after: [
          "Para desactivar los anuncios personalizados de Google, visita la [configuración de anuncios de Google](https://www.google.com/settings/ads). Para rechazar los anuncios personalizados de otros proveedores, visita [aboutads.info](https://www.aboutads.info/choices/). Otros proveedores y redes publicitarias también pueden mostrar anuncios a través de AdSense. Google los enumera, con enlaces a sus políticas, en su [página de proveedores de tecnología publicitaria](https://support.google.com/adsense/answer/9012903).",
          "Google usa los datos según su propia política en [policies.google.com/privacy](https://policies.google.com/privacy). Las políticas de las demás empresas están en [supabase.com/privacy](https://supabase.com/privacy), [resend.com/legal/privacy-policy](https://resend.com/legal/privacy-policy) y [vercel.com/legal/privacy-policy](https://vercel.com/legal/privacy-policy).",
          "No usamos un CRM ni una plataforma de automatización de marketing. También podemos compartir información cuando la ley lo exige, para proteger la seguridad de alguien o nuestros derechos, o con un comprador si se vende nuestro negocio, en cuyo caso te avisamos primero.",
        ],
      },
      {
        id: 'where',
        h: "5. Dónde se guarda",
        p: [
          "Nuestros proveedores guardan y tratan la información en Estados Unidos y otros países. Cuando la información sale de Canadá o de tu país, las leyes de allí pueden permitir que las autoridades la vean. Elegimos proveedores con contratos y garantías que la protegen.",
          "Solo las personas de Awesoon que necesitan una consulta para responderla pueden verla. Los formularios los guarda solo nuestro servidor; las partes públicas del sitio no pueden leerlos.",
        ],
      },
      {
        id: 'retention',
        h: "6. Cuánto tiempo lo guardamos",
        list: [
          "Las consultas y los correos sobre ellas: hasta 3 años desde que las envías, o hasta que nos pidas borrarlas, lo que ocurra primero.",
          "Los demás correos que intercambias con nosotros: hasta 3 años, o hasta que nos pidas borrarlos, lo que ocurra primero.",
          "Las inscripciones a las listas de espera: hasta que nos pidas borrarlas.",
          "Los datos de analítica y anuncios: los guarda Google según sus propias reglas de conservación.",
          "Tu elección de cookies: en tu navegador hasta que la borres.",
        ],
      },
      {
        id: 'rights',
        h: "7. Tus derechos",
        p: ["Según dónde vivas, puedes pedirnos que:"],
        list: [
          "Te demos una copia de la información personal que tenemos sobre ti",
          "La corrijamos",
          "La borremos",
          "Limitemos cómo la usamos, o dejemos de usarla",
          "Te la enviemos en un formato que puedas llevar a otro servicio",
          "Retiremos un consentimiento que diste, en cualquier momento",
        ],
        after: [
          "Escribe a {privacyEmail} para ejercer cualquiera de estos derechos. Podemos pedirte que confirmes que la solicitud es tuya. Respondemos en un plazo de 30 días. Ejercer tus derechos nunca cambia cómo te tratamos.",
          "También puedes presentar una queja ante un regulador: la Office of the Privacy Commissioner of Canada (Comisionado de Privacidad de Canadá), el Information and Privacy Commissioner for British Columbia (Comisionado de Información y Privacidad de Columbia Británica), la Commission d'accès à l'information du Québec (Comisión de Acceso a la Información de Quebec) o la autoridad de protección de datos del lugar donde vives. Nos gustaría tener antes la oportunidad de solucionarlo.",
        ],
      },
      {
        id: 'cookies',
        h: "8. Cookies y tus opciones",
        p: [
          "Nada que te rastree se activa antes de que elijas. La analítica y el marketing son elecciones separadas, y puedes cambiar cualquiera de ellas en cualquier momento. Nuestra [política de cookies](/cookies) enumera cada cookie y tiene el botón para cambiar tu elección.",
        ],
      },
      {
        id: 'contact',
        h: "9. Contacto y responsable de privacidad",
        p: [
          "Tenemos un responsable de privacidad designado. Escribe a {privacyEmail}, o por correo postal a Awesoon Technologies Inc., a la atención del responsable de privacidad, {address}.",
        ],
      },
      {
        id: 'changes',
        h: "10. Cambios en esta política",
        p: [
          "Cuando cambiamos esta política, publicamos aquí la nueva versión con una nueva fecha. Si un cambio afecta a cómo usamos información que ya nos diste, te avisamos antes de que se aplique.",
        ],
      },
    ],
  },
  terms: {
    title: "Condiciones de uso",
    updated: "Vigentes desde el 9 de diciembre de 2026. Sustituyen a la versión del 21 de marzo de 2026.",
    lead: "Estas condiciones cubren tu uso del sitio web de Awesoon. Son breves y las escribimos para que se lean.",
    sections: [
      {
        id: 'agreement',
        h: "1. Quiénes somos y este acuerdo",
        p: [
          "El sitio web awesoontechnologies.com (el «sitio») lo gestiona Awesoon Technologies Inc., una empresa de Columbia Británica, Canadá (número de registro BC1381961), que opera con el nombre Awesoon («nosotros»). Al usar el sitio, aceptas estas condiciones. Si no las aceptas, te pedimos que no uses el sitio.",
          "Los juegos de Awesoon y el Multiverse ID tienen sus propias [condiciones de uso de los juegos](/games/terms). El trabajo que hacemos para un cliente se rige por el acuerdo escrito de ese trabajo, no por estas condiciones.",
        ],
      },
      {
        id: 'site',
        h: "2. Para qué sirve el sitio",
        p: [
          "Awesoon es una firma de sistemas. En este sitio describimos nuestros servicios (consultoría de operaciones, desarrollo de software, automatización e integración, ERP y CRM, diseño, publicidad y soporte continuo), publicamos guías, herramientas y datos públicos gratuitos, mostramos nuestros juegos y recibimos consultas, solicitudes de diagnóstico de sistemas e inscripciones a las listas de espera de Ownvane y TapBody.",
          "El sitio sirve para informar y para ponerse en contacto. Nada en él es una oferta de trabajo. El trabajo empieza solo cuando ambas partes firmamos un acuerdo.",
        ],
      },
      {
        id: 'information',
        h: "3. Guías, herramientas y datos públicos",
        p: [
          "Nuestras guías, cifras de costes, listados de contratación pública, calculadoras y demás herramientas son información general, tomada de las fuentes públicas que citamos. Pueden contener errores y quedar desactualizadas. No son asesoramiento profesional, legal, fiscal ni financiero para tu situación, así que comprueba cualquier dato antes de basarte en él.",
        ],
      },
      {
        id: 'ip',
        h: "4. Nuestro contenido",
        p: [
          "Los textos, gráficos, logotipos y software del sitio pertenecen a Awesoon o a quienes nos los cedieron bajo licencia, y están protegidos por la ley de propiedad intelectual. Puedes leer las páginas, compartir enlaces a ellas e imprimirlas para tu propio uso. No las copies, republiques ni vendas sin nuestro permiso por escrito.",
        ],
      },
      {
        id: 'forms',
        h: "5. Lo que nos envías",
        p: [
          "Cuando envías el formulario de contacto o pides un diagnóstico de sistemas, aceptas que podamos contactarte sobre esa consulta. No te añadimos a una lista de correo por ello. Cuando te unes a una lista de espera, primero confirmas tu correo, y puedes darte de baja de cualquier correo.",
          "Envía solo lo que necesitamos para entender tu pregunta, y no envíes contraseñas ni información confidencial que no te hayamos pedido. Nuestra [política de privacidad](/privacy) explica cómo tratamos lo que nos envías.",
        ],
      },
      {
        id: 'as-is',
        h: "6. Sin garantía",
        p: [
          "El sitio y todo su contenido se ofrecen «tal cual». Trabajamos para que sea preciso y esté disponible, pero no prometemos que esté completo, actualizado, libre de errores o siempre en línea.",
        ],
      },
      {
        id: 'liability',
        h: "7. Límite de responsabilidad",
        p: [
          "En la medida en que la ley lo permita, no somos responsables de ninguna pérdida indirecta, incidental, especial o consecuente derivada de tu uso del sitio. Nuestra responsabilidad total por cualquier reclamación derivada de tu uso del sitio se limita a 100 dólares canadienses.",
          "Nada en estas condiciones limita un derecho que tengas según la ley de protección al consumidor del lugar donde vives y que no se pueda limitar.",
        ],
      },
      {
        id: 'links',
        h: "8. Enlaces a otros sitios",
        p: [
          "El sitio enlaza a otros sitios web, como tiendas de aplicaciones y fuentes de datos públicos. No los controlamos y no somos responsables de su contenido ni de sus prácticas de privacidad.",
        ],
      },
      {
        id: 'law',
        h: "9. Ley aplicable",
        p: [
          "Estas condiciones se rigen por las leyes de Columbia Británica y las leyes federales de Canadá que se aplican allí, y los tribunales de Columbia Británica pueden conocer de cualquier disputa sobre ellas. Si eres consumidor, también conservas la protección de las leyes imperativas del lugar donde vives.",
        ],
      },
      {
        id: 'changes',
        h: "10. Cambios en estas condiciones",
        p: [
          "Podemos actualizar estas condiciones cuando cambien el sitio o la ley. Publicamos aquí la nueva versión con una nueva fecha. Se aplica la versión publicada en el momento en que usas el sitio.",
        ],
      },
      {
        id: 'contact',
        h: "11. Contacto",
        p: ["Preguntas sobre estas condiciones: {email}, o Awesoon Technologies Inc., {address}."],
      },
    ],
  },
  cookies: {
    title: "Política de cookies",
    updated: "Vigente desde el 31 de diciembre de 2026. Sustituye a la versión del 9 de diciembre de 2026.",
    lead: "Esta página enumera cada cookie y elemento similar que usa el sitio web de Awesoon, para qué sirve cada uno y cómo cambiar tu elección.",
    sections: [
      {
        id: 'what',
        h: "Qué son las cookies",
        p: [
          "Las cookies son pequeños archivos de texto que un sitio web guarda en tu navegador. El almacenamiento local funciona de forma parecida. Los usamos para recordar tus elecciones y, solo si estás de acuerdo, para medir cómo se usa el sitio y cómo funcionan nuestros anuncios.",
          "Antes de que elijas, no se carga ninguna etiqueta de Google y no se guarda nada que te rastree. La analítica y el marketing son elecciones separadas.",
        ],
      },
      {
        id: 'necessary',
        h: "Necesarias: siempre activas",
        p: ["Estas hacen que el sitio funcione. No te rastrean."],
        table: {
          head: ["Nombre", "Tipo", "Qué hace", "Duración"],
          rows: [
            ['awesoon_consent', "Almacenamiento local", "Recuerda tu elección de cookies.", "Hasta que la borres en tu navegador"],
            ['NEXT_LOCALE', "Cookie", "Recuerda el idioma que elegiste para el sitio.", "Hasta que cierres el navegador"],
          ],
        },
      },
      {
        id: 'analytics',
        h: "Analítica: solo si estás de acuerdo",
        p: ["Las coloca Google Analytics para contar visitas y ver qué páginas ayudan a la gente."],
        table: {
          head: ["Nombre", "Proveedor", "Qué hace", "Duración"],
          rows: [
            ['_ga', 'Google', "Distingue el navegador de un visitante del de otro con un número aleatorio.", "2 años"],
            ['_ga_<id>', 'Google', "Sigue tu visita actual entre páginas.", "2 años"],
          ],
        },
      },
      {
        id: 'marketing',
        h: "Marketing: solo si estás de acuerdo",
        p: ["Las coloca Google Ads para medir qué anuncios nuestros traen visitas y consultas, y para volver a mostrar nuestros anuncios a quienes visitaron el sitio. También las coloca Google AdSense, que muestra anuncios de otras empresas en nuestros artículos, comparativas y páginas de trabajos."],
        table: {
          head: ["Nombre", "Proveedor", "Qué hace", "Duración"],
          rows: [
            ['_gcl_au', 'Google', "Vincula una visita con el anuncio que la trajo, para poder contar una consulta posterior.", "90 días"],
            ['test_cookie', 'Google (doubleclick.net)', "Comprueba si tu navegador acepta cookies.", "15 minutos"],
            ['__gads', 'Google AdSense', "Mide los anuncios que se muestran en este sitio y limita cuántas veces ves el mismo.", "13 meses"],
            ['__gpi', 'Google AdSense', "Ayuda a elegir y medir anuncios según tus visitas a este sitio.", "13 meses"],
            ['__eoi', 'Google AdSense', "Ayuda a detectar fraude y abusos publicitarios.", "6 meses"],
            ['IDE', 'Google (doubleclick.net)', "Permite que Google y sus socios muestren y midan anuncios según los sitios que has visitado.", "Hasta 24 meses"],
          ],
        },
        after: [
          "Puedes desactivar los anuncios personalizados de Google en la [configuración de anuncios de Google](https://www.google.com/settings/ads), y los de otros proveedores en [aboutads.info](https://www.aboutads.info/choices/). AdSense no se carga para visitantes del Espacio Económico Europeo, el Reino Unido o Suiza.",
          "Con consentimiento de marketing, Google también puede leer o colocar sus propias cookies en sus dominios, como google.com y doubleclick.net, para mostrar y medir anuncios. Google las explica en [policies.google.com/technologies/cookies](https://policies.google.com/technologies/cookies).",
        ],
      },
      {
        id: 'manage',
        h: "Cambia tu elección",
        p: ["Puedes cambiar tu elección en cualquier momento. Desactivar una categoría la detiene desde ese momento."],
        manageButton: "Cambiar la configuración de cookies",
        after: [
          "También puedes bloquear o borrar cookies en la configuración de tu navegador. El sitio sigue funcionando si lo haces.",
        ],
      },
      {
        id: 'more',
        h: "Más información",
        p: ["Nuestra [política de privacidad](/privacy) explica cómo tratamos la información personal. Preguntas: {privacyEmail}."],
      },
    ],
  },
}
