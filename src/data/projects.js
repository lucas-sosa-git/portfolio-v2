const projectImages = {
  vla: new URL("../../assets/projects/vla.png", import.meta.url).href,
  sticky: new URL("../../assets/projects/sticky.webp", import.meta.url).href,
  rojas: new URL("../../assets/projects/rojas.png", import.meta.url).href,
  ids: new URL("../../assets/projects/ids-turnos.svg", import.meta.url).href,
};

export const projects = [
  {
    id: "vla-mermas",
    title: "Control de mermas en retail",
    eyebrow: "Automatización y BI",
    status: "En producción",
    impact:
      "Reduje de varios días a cerca de una hora el procesamiento manual de datos para reportes confiables.",
    cardRole: "Automatización y análisis · Python, Pandas, SQL, Power BI",
    summary:
      "Automatización del procesamiento y la validación de datos de productos y mermas para generar reportes confiables.",
    problem:
      "Preparar, cruzar y corregir datos que antes demandaban varios días de trabajo manual.",
    role: "Automatización y análisis de datos",
    challenge:
      "Convertir fuentes heterogéneas y errores de calidad en un proceso trazable y repetible para alimentar el reporte.",
    result:
      "El proceso pasó de varios días de trabajo manual a ejecutarse en aproximadamente una hora.",
    learning:
      "Un buen reporte empieza con validación, trazabilidad y control de errores; la visualización viene después.",
    technologies: ["Python", "Pandas", "SQL", "Power BI"],
    image: projectImages.vla,
    imageAlt: "Gráfico anual de mermas y sus indicadores principales en Power BI",
    liveUrl:
      "https://app.powerbi.com/view?r=eyJrIjoiYjFkZWJjZjQtOGZjNi00NDg5LWJkOTUtNDExYTEyNzAxMGViIiwidCI6ImEyMmNjNzFiLTA5MjQtNDQ4YS1hOTJhLTRiNjNlYjZkOWE3NiIsImMiOjR9",
    primaryLabel: "Ver reporte",
  },
  {
    id: "sticky",
    title: "stIKKY · Ventas en ferias",
    eyebrow: "Aplicación web",
    status: "Proyecto propio",
    impact:
      "Creé una app para registrar ventas y controlar el stock desde el celular, incluso si se corta internet.",
    cardRole: "Desarrollo full-stack · React, FastAPI, PostgreSQL",
    summary:
      "Desarrollé stIKKY para IKKY Studio 3D. Desde el puesto se pueden vender productos y combos, consultar existencias y comparar la recaudación de distintas ferias.",
    problem:
      "Quien atiende el puesto necesita saber qué queda en stock mientras cobra y consultar el historial de ventas para entender cómo le fue en cada feria.",
    role:
      "Diseñé la interfaz móvil, desarrollé la API y modelé las ventas y el inventario en PostgreSQL.",
    challenge:
      "Tuve que entender cómo se aplican promociones y combos en el puesto sin perder el detalle de cada venta. Con esos datos, el equipo necesitaba saber qué producto se vende más, qué hay que reponer y cuánto se gana después de descontar el costo de los productos.",
    result:
      "Desarrollé la aplicación de punta a punta. Permite registrar cada compra, conservar las ventas aunque se corte internet y seguir cada operación desde el cobro hasta el cierre de la feria.",
    learning:
      "Aprendí lo importante que es mantener varios dispositivos sincronizados. Si alguien registra una venta desde el celular, el resto del equipo necesita ver el cambio en su pantalla.",
    technologies: [
      "React",
      "TypeScript",
      "Python",
      "FastAPI",
      "PostgreSQL",
      "IndexedDB",
      "WebSocket",
    ],
    image: projectImages.sticky,
    imageAlt: "Panel de stIKKY con las ventas del día y el stock disponible",
    screenshots: [
      {
        label: "Historial",
        image: new URL("../../assets/projects/sticky-history.webp", import.meta.url).href,
        imageAlt: "Ventas confirmadas con fecha, producto, cantidad, medio de pago e importe",
      },
      {
        label: "Analíticas",
        image: new URL("../../assets/projects/sticky-analytics.webp", import.meta.url).href,
        imageAlt: "Facturación, ganancia bruta, margen y evolución de las ventas por hora",
      },
    ],
  },
  {
    id: "gestor-turnos-ids",
    title: "Sistema de turnos y reservas",
    eyebrow: "Aplicación web · Equipo",
    status: "Proyecto universitario",
    impact:
      "Integré reservas, roles de usuario, cancelaciones, reseñas y confirmaciones por email y QR en una sola aplicación.",
    cardRole: "Desarrollo full-stack · Flask, SQL, JWT, Supabase Storage",
    summary:
      "En la facultad desarrollamos en equipo una aplicación para gestionar turnos. Integré reservas, cancelaciones y reseñas con confirmaciones por correo y código QR.",
    problem:
      "Resolver un flujo de turnos real con permisos diferenciados para clientes, profesionales y administración.",
    role:
      "Desarrollo full-stack en equipo: integración de frontend, backend, autenticación, permisos, almacenamiento y control de versiones.",
    challenge:
      "Coordinar los flujos entre interfaces, API y persistencia, sostener los roles con JWT e integrar Supabase Storage dentro de una base compartida por el equipo.",
    result:
      "Aplicación operativa desarrollada en equipo, con roles diferenciados, autenticación y almacenamiento de imágenes.",
    learning:
      "Aprendí a integrar mi trabajo con el del equipo. Usamos Git para coordinar cambios y Docker para el desarrollo y la integración local.",
    technologies: [
      "Flask",
      "Jinja",
      "SQL",
      "JWT",
      "Supabase Storage",
      "Git",
      "Docker",
    ],
    image: projectImages.ids,
    imageAlt:
      "Mockup de la agenda y arquitectura del sistema de turnos con Flask, JWT, SQL y Supabase Storage",
    githubUrl: "https://github.com/lucas-sosa-git/gestor-de-turnos-IDS",
  },
  {
    id: "proyecto-rojas",
    title: "Dental Rojas",
    eyebrow: "Secundaria · 2021",
    status: "Cliente real",
    impact:
      "Mi primera experiencia en desarrollo web. En 2021, durante la secundaria, creamos en equipo un sitio para un consultorio odontológico.",
    cardRole: "Desarrollo web en equipo · HTML, CSS, JavaScript",
    summary:
      "En 2021, cuando todavía estaba en la secundaria, tuve mi primera experiencia en desarrollo web con un cliente real. Con mis compañeros creamos el sitio de Dental Rojas.",
    problem:
      "Traducir las necesidades de un cliente en una presencia web simple, clara y accesible.",
    role: "Desarrollo web en equipo",
    challenge:
      "Ordenar contenido y decisiones visuales con el equipo para responder a una necesidad concreta del cliente.",
    result:
      "Los pacientes podían consultar los tratamientos y encontrar cómo pedir un turno desde el celular o la computadora.",
    learning:
      "Desarrollar para otras personas implica escuchar, simplificar, priorizar y adaptar la solución a una necesidad concreta.",
    technologies: ["HTML", "CSS", "JavaScript", "Responsive"],
    image: projectImages.rojas,
    imageAlt: "Portada del sitio del consultorio odontológico Rojas",
    githubUrl: "https://github.com/XeonnNK/Dental_Rojas",
  },
];
