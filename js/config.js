/* =========================================================================
 *  CONFIGURACIÓN PRINCIPAL — EDITAR SOLO ESTE ARCHIVO POR CADA CLIENTE
 *  Plantilla: San Valentín Pro Max (Edición 10/10)
 *
 *  CONSEJO DE VENTA:
 *  - Para tu DEMO en TikTok/WhatsApp deja `demoMode: true` (muestra el
 *    selector de 3 estilos para que el cliente elija su favorito).
 *  - Para entregar a un cliente real pon `demoMode: false`.
 *  - Activa o desactiva módulos en `modulos` para vender Plan Básico,
 *    Plan Pro o Plan Premium usando exactamente esta misma carpeta.
 * ========================================================================= */

window.VALENTINE_CONFIG = {
  // ---- MODO DEMO Y TEMA ----
  demoMode: true,                 // true = muestra botón flotante para cambiar tema en vivo
  tema: "midnight-rose",          // Opciones: "midnight-rose" | "ivory-blush" | "starlight-indigo"
  tituloPestana: "Mateo & Sofía — Nuestra Historia ✨",
  edicion: "EDICIÓN ESPECIAL • 14 DE FEBRERO DE 2027",

  // ---- MÓDULOS (Enciende/apaga según el paquete que pagó el cliente) ----
  modulos: {
    sobreIntro: true,             // Pantalla inicial del sobre con sello de lacre
    contador: true,               // Contador de amor en tiempo real
    carta: true,                  // Carta principal con efecto máquina de escribir
    historia: true,               // Línea de tiempo + galería Polaroid con lightbox
    razones: true,                // Baraja interactiva "Razones por las que te amo"
    sobresEmergencia: true,       // 4 sobres "Ábrelo cuando..."
    juegos: true,                 // Atrapa corazones + Trivia + Raspadita digital
    cupones: true,                // Cuponera canjeable guardada en el navegador
    preguntaFinal: true,          // "¿Quieres ser mi San Valentín?" con botón NO que huye
    buzonWhatsApp: true,          // Respuesta enviada directo al WhatsApp del cliente
    musica: true,                 // Reproductor vinilo flotante
    botonTarjetaQR: true          // Botón discreto en el pie (también funciona ?tarjeta=1)
  },

  // ---- DATOS DE LA PAREJA ----
  pareja: {
    de: "Mateo",
    para: "Sofía",
    nombreCompletoPara: "Sofía Mendoza",
    inicialesSello: "M & S",
    subtituloHero: "Cada instante a tu lado se volvió mi lugar favorito del mundo.",
    frasePie: "Hecho con todo mi corazón para ti, hoy y siempre.",
    ciudad: "La Paz, Bolivia",
    fechaInicio: "2024-03-14T18:30:00",  // Formato ISO: AAAA-MM-DDTHH:MM:SS
    fotoHero: "https://images.pexels.com/photos/28961734/pexels-photo-28961734.jpeg?auto=compress&cs=tinysrgb&w=1200",
    fotoFondoSobre: "https://images.pexels.com/photos/30895097/pexels-photo-30895097.jpeg?auto=compress&cs=tinysrgb&w=1400"
  },

  // ---- CINTA POÉTICA EN MOVIMIENTO (Opcional) ----
  frasesMarquesina: [
    "Tu risa favorita",
    "Cada amanecer contigo",
    "Nuestros cafés eternos",
    "Tu mano en la mía",
    "Por mil capítulos más",
    "Mi lugar seguro eres tú",
    "Eligiéndonos cada día"
  ],

  // ---- WHATSAPP PARA RESPUESTAS Y CANJES ----
  contacto: {
    whatsapp: "59170000000",      // Código país + número sin "+" ni espacios (Bolivia: 591...)
    // Opcional: si algún día conectas Supabase Edge Function / Webhook propio
    webhookUrl: ""
  },

  // ---- PLAYLIST ROMÁNTICA (YouTube ID = lo que va después de ?v=) ----
  musica: [
    {
      titulo: "Canción de Amor",
      artista: "Viniloversus ft. Simón Grossmann",
      youtubeId: "9GyiVcFQ6yo",
      portada: "https://images.pexels.com/photos/8903643/pexels-photo-8903643.jpeg?auto=compress&cs=tinysrgb&w=400"
    },
    {
      titulo: "Solamente Tú",
      artista: "Pablo Alborán",
      youtubeId: "F0rwOsAteXM",
      portada: "https://images.pexels.com/photos/12802223/pexels-photo-12802223.jpeg?auto=compress&cs=tinysrgb&w=400"
    },
    {
      titulo: "Perfect",
      artista: "Ed Sheeran",
      youtubeId: "2Vv-BfVoq4g",
      portada: "https://images.pexels.com/photos/30895097/pexels-photo-30895097.jpeg?auto=compress&cs=tinysrgb&w=400"
    }
  ],

  // ---- CARTA PRINCIPAL (Efecto máquina de escribir) ----
  carta: {
    titulo: "Mi amor, Sofía",
    fechaEtiqueta: "14 de Febrero, 2027",
    parrafos: [
      "A veces me detengo a pensar en lo curioso que es el destino: un día cualquiera coincidimos sin saber que esa sonrisa iba a cambiar por completo mi forma de ver la vida.",
      "Contigo descubrí que el amor no vive solo en las grandes fechas, sino en los cafés calientes de tarde fría, en las risas que nos dejan sin aire, en tu mano buscando la mía cuando caminamos sin prisa y en la calma infinita que siento cuando me miras.",
      "Gracias por ser mi compañera de aventuras, mi paz en los días difíciles y mi persona favorita para compartir hasta el silencio. Si volviera a nacer, te buscaría mucho antes solo para quererte más tiempo."
    ],
    firma: "Siempre tuyo, Mateo",
    posdata: "P.D.: No te vayas sin descubrir todas las sorpresas que escondí abajo."
  },

  // ---- LÍNEA DE TIEMPO ----
  historia: [
    {
      fecha: "14 Mar 2024",
      lugar: "Nuestro primer café",
      titulo: "La tarde en que empezó todo",
      texto: "Dijimos que sería solo una hora para conversar y terminaron cerrando la cafetería antes de que pudiéramos callarnos.",
      foto: "https://images.pexels.com/photos/16122179/pexels-photo-16122179.jpeg?auto=compress&cs=tinysrgb&w=900",
      inclinacion: -2.2
    },
    {
      fecha: "21 Jun 2024",
      lugar: "Tarde de sol y parque",
      titulo: "Tu risa contagiosa",
      texto: "Entre un picnic improvisado, canciones compartidas y promesas de futuro, entendí que quería coleccionar cada estación contigo.",
      foto: "https://images.pexels.com/photos/16190540/pexels-photo-16190540.jpeg?auto=compress&cs=tinysrgb&w=900",
      inclinacion: 1.8
    },
    {
      fecha: "19 Oct 2024",
      lugar: "Bajo las luces de la ciudad",
      titulo: "Nuestro baile favorito",
      texto: "El frío ni se sentía porque tenía tus ojos brillando frente a mí y la certeza de que ningún paisaje supera estar a tu lado.",
      foto: "https://images.pexels.com/photos/8673032/pexels-photo-8673032.jpeg?auto=compress&cs=tinysrgb&w=900",
      inclinacion: -1.5
    },
    {
      fecha: "14 Feb 2026",
      lugar: "Una noche inolvidable",
      titulo: "Brindis por nosotros",
      texto: "Velas, rosas, una cena eterna y la promesa intacta de seguir eligiéndonos en cada capítulo que venga.",
      foto: "https://images.pexels.com/photos/6662938/pexels-photo-6662938.jpeg?auto=compress&cs=tinysrgb&w=900",
      inclinacion: 2.1
    }
  ],

  // ---- GALERÍA POLAROID EXTRA ----
  galeria: [
    {
      foto: "https://images.pexels.com/photos/31027124/pexels-photo-31027124.jpeg?auto=compress&cs=tinysrgb&w=900",
      pie: "Mañanas contigo ☕"
    },
    {
      foto: "https://images.pexels.com/photos/16190548/pexels-photo-16190548.jpeg?auto=compress&cs=tinysrgb&w=900",
      pie: "Risas que curan todo ✨"
    },
    {
      foto: "https://images.pexels.com/photos/30025376/pexels-photo-30025376.jpeg?auto=compress&cs=tinysrgb&w=900",
      pie: "La ciudad a nuestros pies 🌙"
    },
    {
      foto: "https://images.pexels.com/photos/30827478/pexels-photo-30827478.jpeg?auto=compress&cs=tinysrgb&w=900",
      pie: "Cartas guardadas 💌"
    },
    {
      foto: "https://images.pexels.com/photos/12802223/pexels-photo-12802223.jpeg?auto=compress&cs=tinysrgb&w=900",
      pie: "Detalles para ti 🌹"
    },
    {
      foto: "https://images.pexels.com/photos/8903643/pexels-photo-8903643.jpeg?auto=compress&cs=tinysrgb&w=900",
      pie: "Siempre brindando 🍷"
    }
  ],

  // ---- RAZONES POR LAS QUE TE AMO (Baraja interactiva) ----
  razones: [
    { numero: "01", titulo: "Tu forma de mirar", texto: "Porque incluso en silencio, tus ojos siempre saben contarme cómo te sientes." },
    { numero: "02", titulo: "Tu risa sincera", texto: "Es literalmente mi sonido favorito del planeta y la cura instantánea para cualquier mal día." },
    { numero: "03", titulo: "Tus pequeños detalles", texto: "Cómo recuerdas lo que me gusta, cómo me preguntas si ya comí y cómo celebras mis logros." },
    { numero: "04", titulo: "Tu paciencia y dulzura", texto: "Contigo puedo ser 100% yo mismo, sin máscaras y sin miedo a equivocarme." },
    { numero: "05", titulo: "Nuestra complicidad", texto: "Las bromas internas que nadie más entiende y una mirada basta para reírnos." },
    { numero: "06", titulo: "Tu valentía", texto: "Admiro la fuerza con la que persigues tus metas y el corazón enorme que pones en todo." },
    { numero: "07", titulo: "Tus abrazos", texto: "Donde desaparece el ruido del mundo y el reloj parece ir más lento." },
    { numero: "08", titulo: "Que me elijas cada día", texto: "Porque amar no es solo coincidir, sino decidir construir algo hermoso juntos." }
  ],

  // ---- SOBRES DE EMERGENCIA ("Ábrelo cuando...") ----
  sobresEmergencia: [
    {
      id: "mal-dia",
      etiqueta: "Ábrelo cuando",
      titulo: "Tengas un día pesado",
      icono: "☁️",
      mensaje: "Respira hondo, mi amor. Nada de lo que hoy pesa durará para siempre. Estoy demasiado orgulloso de ti, y esta noche tienes derecho a descansar, quejarte todo lo que quieras y recibir un abrazo de los que reinician el alma.",
      cita: "“Después de toda tormenta, siempre nos queda nuestra calma.”",
      foto: "https://images.pexels.com/photos/31027124/pexels-photo-31027124.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    {
      id: "extranas",
      etiqueta: "Ábrelo cuando",
      titulo: "Me extrañes un poquito",
      icono: "🌙",
      mensaje: "Si abriste este sobre, probablemente yo también esté pensando en ti ahora mismo. Cierra los ojos un segundo: imagina que te tomo de la mano, te doy un beso en la frente y te recuerdo que la próxima vez que nos veamos lo vamos a recuperar todo.",
      cita: "“La distancia es solo un pretexto para abrazarnos más fuerte.”",
      foto: "https://images.pexels.com/photos/30025376/pexels-photo-30025376.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    {
      id: "reir",
      etiqueta: "Ábrelo cuando",
      titulo: "Necesites sonreír",
      icono: "✨",
      mensaje: "Solo vengo a recordarte tres verdades científicas irrefutables: (1) eres la persona más bonita que he visto, (2) siempre tengo razón excepto cuando dices que tú tienes razón, y (3) me debes un café por sacarte una sonrisa ahora mismo.",
      cita: "“Si lograste sonreír leyendo esto, misión cumplida.”",
      foto: "https://images.pexels.com/photos/16190548/pexels-photo-16190548.jpeg?auto=compress&cs=tinysrgb&w=800"
    },
    {
      id: "celebrar",
      etiqueta: "Ábrelo cuando",
      titulo: "Estemos por celebrar",
      icono: "🥂",
      mensaje: "No importa si es un aniversario, una meta cumplida o simplemente un viernes cualquiera: siempre voy a querer levantar mi copa por ti, aplaudir en primera fila cada triunfo tuyo y seguir creando motivos para festejar la vida juntos.",
      cita: "“Por todos los capítulos que ya escribimos y los que faltan.”",
      foto: "https://images.pexels.com/photos/6662938/pexels-photo-6662938.jpeg?auto=compress&cs=tinysrgb&w=800"
    }
  ],

  // ---- JUEGOS & SORPRESAS ----
  juegos: {
    metaCorazones: 10,
    mensajePremioJuego: "¡Lo lograste, mi vida! Atrapas mi corazón todos los días igual de fácil. Tu premio secreto es un beso interminable y un postre extra hoy. 💛",
    raspadita: {
      titulo: "Cena Romántica Sorpresa",
      detalle: "A la luz de las velas este 14 de febrero • Yo reservo, tú eliges el postre y la canción.",
      codigo: "VALE-14FEB-AMOR"
    },
    trivia: [
      {
        pregunta: "¿Dónde fue nuestra primera cita inolvidable?",
        opciones: ["En el cine viendo terror", "En nuestra cafetería favorita", "En una lluvia de domingo"],
        correcta: 1,
        nota: "¡Exacto! Pedimos café y terminamos hablando hasta que cerraron."
      },
      {
        pregunta: "¿Qué es lo que más amo hacer contigo?",
        opciones: ["Pelear por qué ver en Netflix", "Reírme hasta que duela la panza", "Ambas, pero sobre todo abrazarte"],
        correcta: 2,
        nota: "Cualquier plan contigo automáticamente se vuelve el mejor."
      },
      {
        pregunta: "¿Cuál es nuestra canción oficial en esta página?",
        opciones: ["Canción de Amor", "Una de cumbia para zapatear", "Solo silencio absoluto"],
        correcta: 0,
        nota: "Dale play al vinilo de la esquina si aún no la escuchaste."
      },
      {
        pregunta: "¿Cuánto tiempo pienso seguir eligiéndote?",
        opciones: ["Solo este 14 de febrero", "Hasta que se acabe el café", "Toda la vida y un poco más"],
        correcta: 2,
        nota: "Respuesta correcta certificada por el corazón. ♥"
      }
    ]
  },

  // ---- CUPONERA DIGITAL CANJEABLE ----
  cupones: [
    {
      id: "c-cena",
      codigo: "CUPÓN 01",
      titulo: "Cita Sorpresa Completa",
      descripcion: "Yo planeo el lugar, la comida y el paseo. Tú solo disfruta.",
      vence: "Sin fecha de vencimiento"
    },
    {
      id: "c-masaje",
      codigo: "CUPÓN 02",
      titulo: "Masaje de 30 Minutos",
      descripcion: "Relajante, sin excusas, con música suave incluida.",
      vence: "Canjeable cuando quieras"
    },
    {
      id: "c-peli",
      codigo: "CUPÓN 03",
      titulo: "Noche de Película (Tú Eliges)",
      descripcion: "Pipocas, mantas y cero quejas por la película elegida.",
      vence: "Uso único (o negociable)"
    },
    {
      id: "c-abrazos",
      codigo: "CUPÓN 04",
      titulo: "100 Abrazos + Postre Favorito",
      descripcion: "Aplicable en días felices o cuando necesites recargar energías.",
      vence: "Siempre vigente"
    }
  ],

  // ---- PREGUNTA FINAL ----
  preguntaFinal: {
    sobretitulo: "UNA ÚLTIMA PREGUNTA",
    pregunta: "¿Quieres ser mi San Valentín?",
    subtexto: "Prometo risas, buenos recuerdos, tu postre favorito y quererte bonito todos los días.",
    textoSi: "¡Sí, acepto! 💖",
    textosNo: [
      "No",
      "¿Segura? 🥺",
      "Piénsalo bien...",
      "Ese botón no sirve 😅",
      "Te doy chocolates",
      "Intenta con el otro 💘",
      "¡Ya casi dices que sí!"
    ],
    tituloExito: "¡Sabía que dirías que sí!",
    mensajeExito: "Gracias por regalarme la sonrisa más grande de este 14 de febrero. Ahora déjame un mensajito secreto para guardarlo por siempre."
  },

  // ---- TARJETA QR IMPRIMIBLE (Para entregar con flores/chocolates) ----
  tarjetaQR: {
    tituloSuperior: "14 DE FEBRERO • PARA TI",
    frase: "Escanea este código con tu celular y abre la sorpresa que guardé para nosotros.",
    pie: "Te amo infinito"
  }
};
