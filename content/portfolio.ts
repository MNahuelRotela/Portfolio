export type Language = "es" | "en";

export const portfolioCopy = {
  es: {
    nav: {
      work: "Proyectos",
      experience: "Trayectoria",
      scale: "Escala",
      about: "Historia",
      contact: "Contacto",
    },
    identity: {
      eyebrow: "Nahuel Matías Rotela · Tarragona, España",
      title: "Entiendo el problema. Diseño el sistema. Ayudo al equipo a construirlo.",
      summary:
        "Backend / Full Stack Engineer y Tech Lead hands-on. Conecto negocio, producto y arquitectura para construir sistemas distribuidos, interfaces empresariales y flujos de datos de alto volumen de extremo a extremo.",
      availability: "Abierto a oportunidades remotas, híbridas y equipos internacionales.",
      primaryCta: "Explorar proyectos",
      secondaryCta: "Contactar",
      signalLabel: "Enfoque actual",
      signals: [
        "Backend, APIs & sistemas distribuidos",
        "Frontend enterprise: Angular & React",
        "Datos, performance & procesos batch",
        "Delivery técnica, cloud e IA aplicada",
      ],
    },
    work: {
      eyebrow: "Selected work / 01",
      title: "Sistemas reales, decisiones visibles.",
      intro:
        "Casos anonimizados que muestran el problema, mi rol y el razonamiento técnico sin exponer información confidencial.",
      confidential: "Caso anonimizado",
      role: "Mi rol",
      challenge: "Desafío",
      contribution: "Contribución",
      stack: "Sistema",
      projects: [
        {
          index: "01",
          title: "Plataforma empresarial de compensaciones",
          subtitle: "Módulo de simulaciones y flujos de alto volumen",
          role: "Tech Lead hands-on · Full Stack Developer · Module Owner",
          challenge:
            "Aterrizar procesos funcionales incompletos y mantener consistencia entre interfaz, APIs, reglas de negocio, workers, base de datos y archivos exportados.",
          contribution:
            "Tomé ownership del módulo, detecté vacíos funcionales, diseñé soluciones y conecté Angular, microservicios Node.js, PostgreSQL, BullMQ y procesos batch de extremo a extremo.",
          tags: ["Angular", "Node.js", "TypeScript", "PostgreSQL", "BullMQ", "Redis"],
          accent: "cyan",
        },
        {
          index: "02",
          title: "Modernización de garantías financieras",
          subtitle: "Discovery técnico y evolución desde una plataforma legacy",
          role: "Tech Lead hands-on · Solution Design · Technical Discovery",
          challenge:
            "Comprender un dominio financiero regulado, reglas dispersas, múltiples bases legacy e integraciones externas antes de definir una arquitectura moderna y trazable.",
          contribution:
            "Lideré análisis con cliente, modelado de procesos y estados, revisión de datos legacy, identificación de ambigüedades y definición de arquitectura y estrategia de migración.",
          tags: ["NestJS", "React", "PostgreSQL", "Keycloak", "AWS", "Legacy Java"],
          accent: "amber",
        },
        {
          index: "03",
          title: "Procesamiento asíncrono y exportaciones",
          subtitle: "Workers, colas y tareas intensivas fuera del ciclo HTTP",
          role: "Backend Engineer · Architecture & Reliability",
          challenge:
            "Procesar cargas masivas, recalculaciones y archivos sin bloquear requests, manteniendo trazabilidad, progreso y recuperación ante errores.",
          contribution:
            "Diseñé y mantuve flujos batch con BullMQ, Redis y workers, mejorando el seguimiento de jobs y la integración con PostgreSQL y almacenamiento de archivos.",
          tags: ["Node.js", "BullMQ", "Redis", "Workers", "PostgreSQL", "Storage"],
          accent: "green",
        },
      ],
    },
    scale: {
      eyebrow: "Product scale / 02",
      title: "La escala también es una decisión de producto.",
      intro:
        "Cuando una plataforma calcula, filtra, simula y exporta sobre grandes volúmenes, el reto no es solo responder rápido. Es mantener contexto, progreso y confianza mientras el trabajo sucede.",
      representativeLabel: "Flujo representativo · sin datos de cliente",
      phases: [
        {
          id: "simulate",
          label: "Simular",
          title: "Muchos cálculos. Una sola fuente de verdad.",
          description:
            "Reglas, dependencias y escenarios deben producir el mismo resultado en la grilla, la API, la base de datos y cada exportación.",
          practices: ["Reglas explícitas", "Cálculos reproducibles", "Consistencia extremo a extremo"],
          statusText: "Motor de cálculo preparado",
        },
        {
          id: "explore",
          label: "Explorar",
          title: "La densidad solo sirve si ayuda a decidir.",
          description:
            "Grillas, búsquedas y filtros nacen de cómo trabaja la persona usuaria, no de cuántas columnas permite la tecnología.",
          practices: ["Filtros de producto", "Contexto persistente", "Lectura progresiva"],
          statusText: "Vista operativa sincronizada",
        },
        {
          id: "process",
          label: "Procesar",
          title: "Lo pesado no debería bloquear lo urgente.",
          description:
            "Cargas, recalculaciones y exportaciones salen del ciclo HTTP para convertirse en jobs observables, recuperables y controlados.",
          practices: ["Colas y workers", "Retries con criterio", "Progreso persistido"],
          statusText: "Workers procesando",
        },
        {
          id: "deliver",
          label: "Entregar",
          title: "El resultado también necesita trazabilidad.",
          description:
            "Cada reporte debe poder explicarse: qué se procesó, qué falló, dónde está el archivo y cuándo puede descargarse.",
          practices: ["Reportes masivos", "Auditoría", "Entrega recuperable"],
          statusText: "Resultados listos",
        },
      ],
      closing:
        "El rendimiento no termina en el benchmark. Termina cuando una persona puede seguir trabajando sin esperar ni perder contexto.",
      ctaLabel: "Explorar el recorrido técnico",
    },
    topology: {
      eyebrow: "System topology / 03",
      title: "No pienso en capas aisladas. Pienso en el recorrido completo.",
      body:
        "Esta visualización resume el tipo de sistemas que construyo: una acción de usuario atraviesa interfaces, APIs, servicios y procesos asíncronos hasta convertirse en un resultado observable y trazable.",
      hint: "Recorrido 01 → 07 · arrastra para orbitar",
      selectedLabel: "Nodo seleccionado",
      practicesLabel: "Qué cuido aquí",
      routeLabel: "Recorrido del sistema",
      previousLabel: "Anterior",
      nextLabel: "Siguiente",
      recenterLabel: "Recentrar",
      nodes: [
        {
          label: "Usuario",
          kicker: "Intent & feedback",
          summary: "El sistema empieza y termina en una necesidad real, no en un endpoint.",
          practices: ["Flujo comprensible", "Estados visibles", "Feedback de errores"],
        },
        {
          label: "Angular",
          kicker: "Experience layer",
          summary: "La interfaz traduce reglas de negocio en decisiones claras para quien opera el producto.",
          practices: ["Componentes con límites", "RxJS con propósito", "Permisos y validación"],
        },
        {
          label: "Gateway",
          kicker: "Entry & orchestration",
          summary: "Coordina contratos y contexto sin absorber la lógica que pertenece a cada dominio.",
          practices: ["Contratos explícitos", "Autenticación", "Observabilidad"],
        },
        {
          label: "Servicio",
          kicker: "Business domain",
          summary: "Aquí viven invariantes, decisiones y reglas que deben seguir siendo legibles al evolucionar.",
          practices: ["Límites de dominio", "Idempotencia", "Errores tipados"],
        },
        {
          label: "Cola",
          kicker: "Async boundary",
          summary: "Desacopla el tiempo de respuesta del trabajo intensivo y permite absorber picos de carga.",
          practices: ["Retries controlados", "Backoff", "Dead-letter strategy"],
        },
        {
          label: "Worker",
          kicker: "Background execution",
          summary: "Procesa lotes y exportaciones con progreso, recuperación y trazabilidad operativa.",
          practices: ["Jobs reanudables", "Progreso persistido", "Logs correlacionados"],
        },
        {
          label: "PostgreSQL",
          kicker: "Source of truth",
          summary: "El modelo de datos preserva consistencia, historial y capacidad de explicar cada resultado.",
          practices: ["Transacciones", "Índices medidos", "Auditoría"],
        },
      ],
      principles: [
        ["01", "Contexto antes que código", "Entender reglas, actores y restricciones antes de decidir la solución."],
        ["02", "Límites explícitos", "APIs, servicios y responsabilidades que el equipo pueda razonar."],
        ["03", "Operación visible", "Estados, logs y trazabilidad como parte del diseño, no como parche."],
      ],
    },
    experience: {
      eyebrow: "Trayectoria / 04",
      title: "Una evolución hacia más contexto y responsabilidad.",
      intro:
        "Mi carrera creció desde resolver necesidades directas de clientes hasta liderar módulos críticos y participar en decisiones de arquitectura y producto.",
      items: [
        {
          stage: "Jun 2025 — Actualidad",
          company: "Inspiration Factory",
          role: "Tech Lead · Backend Engineer",
          location: "Remoto · España / equipos internacionales",
          description:
            "Lidero un equipo de 6–7 desarrolladores y realizo entre 3 y 4 revisiones de PR por semana. Propongo decisiones estructurales al CTO, diseño APIs REST, reglas complejas, optimización SQL y workflows asíncronos, y resuelvo personalmente hotfixes urgentes. Aplico SDD, agentes y MCP con revisión humana y regresiones.",
          tags: ["Node.js", "TypeScript", "PostgreSQL", "REST APIs", "Microservices", "Queues & workers"],
        },
        {
          stage: "Sep 2023 — Ene 2025",
          company: "AWAQ ONGD",
          role: "Full Stack Developer · IT Lead",
          location: "Remoto",
          description:
            "Construí y evolucioné una plataforma web para una organización de impacto social, combinando desarrollo full stack, gestión de herramientas, buenas prácticas, cumplimiento y liderazgo técnico.",
          tags: ["Angular", "React", "Full Stack", "IT Leadership", "Compliance", "Social Impact"],
        },
        {
          stage: "Ene 2021 — Ago 2023",
          company: "Clientes locales · Buenos Aires",
          role: "Freelance Backend / Full Stack Developer",
          location: "Buenos Aires, Argentina",
          description:
            "Construcción de soluciones web, APIs y aplicaciones con datos. Esta etapa desarrolló autonomía, comunicación directa con clientes y resolución práctica de problemas.",
          tags: ["Node.js", "Express.js", "React", "SQL", "REST APIs", "Deployment"],
        },
      ],
    },
    stackBreadth: {
      eyebrow: "Stack breadth / práctica real",
      title: "Backend como profundidad. Full stack como alcance.",
      intro:
        "No estoy atado a una herramienta. Trabajo sobre el recorrido completo y elijo la combinación que mejor resuelve el producto, su operación y su evolución.",
      groups: [
        {
          number: "01",
          name: "Backend & APIs",
          description: "Servicios, contratos y lógica de negocio.",
          items: ["Node.js", "TypeScript", "NestJS", "Express.js", "REST APIs", "Microservices"],
        },
        {
          number: "02",
          name: "Frontend",
          description: "Interfaces empresariales conectadas a procesos reales.",
          items: ["Angular", "React", "RxJS", "TypeScript", "HTML", "CSS"],
        },
        {
          number: "03",
          name: "Datos",
          description: "Modelado, consultas y procesamiento intensivo.",
          items: ["PostgreSQL", "SQL", "Redis", "BullMQ", "Batch processing", "MongoDB (básico)"],
        },
        {
          number: "04",
          name: "Cloud & delivery",
          description: "Entornos reproducibles y entrega continua.",
          items: ["Docker", "Kubernetes (intermedio)", "AWS", "GCP (básico)", "GitHub", "GitLab", "CI/CD"],
        },
        {
          number: "05",
          name: "Arquitectura & operación",
          description: "Sistemas que pueden evolucionar y explicarse.",
          items: ["Distributed systems", "API design", "Performance", "Scalability", "Production debugging"],
        },
        {
          number: "06",
          name: "Delivery & liderazgo",
          description: "Decisiones técnicas conectadas al equipo y al negocio.",
          items: ["Tech Lead", "Sprint planning", "Backlog", "Stakeholders", "Jira", "Agile"],
        },
      ],
      note:
        "No es una colección de logos: es el conjunto de herramientas y prácticas con el que conecto interfaz, API, datos, infraestructura y personas.",
    },
    capabilities: {
      eyebrow: "Capabilities / 03",
      title: "Profundidad backend, alcance full stack.",
      intro:
        "No uso porcentajes de dominio. Estas son las áreas donde aporto contexto, implementación y criterio técnico.",
      groups: [
        {
          number: "01",
          name: "Backend systems",
          description: "Servicios, reglas de negocio y procesos que deben seguir siendo legibles bajo presión.",
          items: ["Node.js", "TypeScript", "NestJS", "REST APIs", "Microservices", "BullMQ", "Redis"],
        },
        {
          number: "02",
          name: "Frontend enterprise",
          description: "Interfaces conectadas a flujos reales, permisos, datos y comportamiento de negocio.",
          items: ["Angular", "RxJS", "Forms", "Tables", "API Integration", "React"],
        },
        {
          number: "03",
          name: "Data & architecture",
          description: "Modelos, integraciones y límites que sostienen la evolución del producto.",
          items: ["PostgreSQL", "SQL", "Data modelling", "Workers", "Batch processing", "Solution design"],
        },
        {
          number: "04",
          name: "Delivery & leadership",
          description: "Alinear contexto, decisiones y ejecución entre cliente, producto y desarrollo.",
          items: ["Tech Lead", "Code reviews", "Client-facing", "Discovery", "Docker", "CI/CD concepts"],
        },
      ],
    },
    ai: {
      eyebrow: "AI workflow / 05",
      title: "IA como multiplicador. La spec como contrato.",
      body:
        "Trabajo con SDD (Spec-Driven Development) para convertir contexto, restricciones y decisiones en una especificación verificable antes de acelerar la ejecución con IA.",
      quote:
        "La IA puede proponer y ejecutar. La spec conserva intención, límites y responsabilidad técnica.",
      method: {
        label: "SDD / Spec-driven development",
        title: "Primero especifico. Después acelero.",
        body:
          "La especificación funciona como artefacto vivo: define comportamiento, invariantes, criterios de aceptación y evidencia esperada para que cada cambio pueda implementarse y revisarse con contexto.",
        flow: ["Intención", "Spec", "Plan", "Código", "Evidencia"],
      },
      steps: [
        ["01", "Enmarcar", "Problema, restricciones, datos disponibles y resultado esperado."],
        ["02", "Especificar", "Comportamiento, contratos, invariantes y criterios de aceptación."],
        ["03", "Ejecutar", "Plan, código, pruebas y documentación asistidos por IA."],
        ["04", "Verificar", "Evidencia contra la spec, revisión humana y decisión técnica final."],
      ],
      tools: ["SDD", "Living specs", "ChatGPT", "Codex", "Claude", "OpenCode"],
    },
    about: {
      eyebrow: "Historia / 06",
      title: "No llegué al software por el camino tradicional.",
      chapters: [
        ["01", "Buenos Aires", "Aprender construyendo"],
        ["02", "AWAQ", "Tecnología con propósito"],
        ["03", "Tarragona", "Sistemas y liderazgo"],
      ],
      paragraphs: [
        "Empecé cerca de la administración y la contabilidad. Con el tiempo entendí que lo que realmente me motivaba era desarmar problemas y construir soluciones mediante tecnología.",
        "Me formé de manera autodidacta, hice cursos, construí proyectos y trabajé como freelance para clientes locales en Buenos Aires. Ahí aprendí a escuchar necesidades reales y a responder directamente por lo que entregaba.",
        "Después pasé por tecnología con impacto social y por sistemas empresariales cada vez más complejos. Hoy disfruto especialmente del punto donde negocio, producto y arquitectura se encuentran.",
      ],
      closing: "Mi trabajo no termina cuando el código compila. Termina cuando el sistema resuelve el problema correcto.",
    },
    contact: {
      eyebrow: "Contacto / 07",
      title: "Hablemos de sistemas que merecen ser construidos bien.",
      body:
        "Estoy abierto a roles Full Stack, Backend, Tech Lead y Solutions Engineering donde pueda combinar desarrollo, arquitectura, producto e IA aplicada.",
      emailLabel: "Escríbeme",
      linkedinLabel: "LinkedIn",
      whatsappLabel: "WhatsApp",
      cvLabel: "Descargar CV en español",
      location: "Tarragona, España · Remoto / Híbrido / Internacional",
      note: "Español nativo · Inglés B2 profesional",
    },
    footer: "Diseñado y desarrollado por Nahuel Matías Rotela.",
  },
  en: {
    nav: {
      work: "Work",
      experience: "Experience",
      scale: "Scale",
      about: "Story",
      contact: "Contact",
    },
    identity: {
      eyebrow: "Nahuel Matías Rotela · Tarragona, Spain",
      title: "I understand the problem. Design the system. Help the team build it.",
      summary:
        "Backend / Full Stack Engineer and hands-on Tech Lead. I connect business, product and architecture to build distributed systems, enterprise interfaces and high-volume data workflows end to end.",
      availability: "Open to remote, hybrid and international teams.",
      primaryCta: "Explore projects",
      secondaryCta: "Get in touch",
      signalLabel: "Current focus",
      signals: [
        "Backend, APIs & distributed systems",
        "Enterprise frontend: Angular & React",
        "Data, performance & batch processing",
        "Technical delivery, cloud & applied AI",
      ],
    },
    work: {
      eyebrow: "Selected work / 01",
      title: "Real systems, visible decisions.",
      intro:
        "Anonymized case studies showing the problem, my role and the technical reasoning without exposing confidential information.",
      confidential: "Anonymized case",
      role: "My role",
      challenge: "Challenge",
      contribution: "Contribution",
      stack: "System",
      projects: [
        {
          index: "01",
          title: "Enterprise compensation platform",
          subtitle: "Simulations module and high-volume workflows",
          role: "Hands-on Tech Lead · Full Stack Developer · Module Owner",
          challenge:
            "Turn incomplete functional processes into a consistent flow across UI, APIs, business rules, workers, database and exported files.",
          contribution:
            "I took ownership of the module, uncovered functional gaps, designed solutions and connected Angular, Node.js microservices, PostgreSQL, BullMQ and batch processes end to end.",
          tags: ["Angular", "Node.js", "TypeScript", "PostgreSQL", "BullMQ", "Redis"],
          accent: "cyan",
        },
        {
          index: "02",
          title: "Financial guarantees modernization",
          subtitle: "Technical discovery and evolution from a legacy platform",
          role: "Hands-on Tech Lead · Solution Design · Technical Discovery",
          challenge:
            "Understand a regulated financial domain, scattered rules, multiple legacy databases and external integrations before defining a modern, traceable architecture.",
          contribution:
            "I led client analysis, process and state modelling, legacy data review, ambiguity discovery, and contributed to the target architecture and migration strategy.",
          tags: ["NestJS", "React", "PostgreSQL", "Keycloak", "AWS", "Legacy Java"],
          accent: "amber",
        },
        {
          index: "03",
          title: "Asynchronous processing & exports",
          subtitle: "Workers, queues and intensive tasks outside the HTTP cycle",
          role: "Backend Engineer · Architecture & Reliability",
          challenge:
            "Process mass uploads, recalculations and files without blocking requests while preserving traceability, progress and error recovery.",
          contribution:
            "I designed and maintained batch flows with BullMQ, Redis and workers, improving job tracking and integration with PostgreSQL and file storage.",
          tags: ["Node.js", "BullMQ", "Redis", "Workers", "PostgreSQL", "Storage"],
          accent: "green",
        },
      ],
    },
    scale: {
      eyebrow: "Product scale / 02",
      title: "Scale is also a product decision.",
      intro:
        "When a platform calculates, filters, simulates and exports at high volume, the challenge is not only responding fast. It is preserving context, progress and trust while the work happens.",
      representativeLabel: "Representative flow · no client data",
      phases: [
        {
          id: "simulate",
          label: "Simulate",
          title: "Many calculations. One source of truth.",
          description:
            "Rules, dependencies and scenarios must produce the same result in the grid, the API, the database and every export.",
          practices: ["Explicit rules", "Reproducible calculations", "End-to-end consistency"],
          statusText: "Calculation engine ready",
        },
        {
          id: "explore",
          label: "Explore",
          title: "Density only works when it helps people decide.",
          description:
            "Grids, search and filters come from how people operate the product, not from how many columns the technology allows.",
          practices: ["Product-led filters", "Persistent context", "Progressive reading"],
          statusText: "Operational view synchronized",
        },
        {
          id: "process",
          label: "Process",
          title: "Heavy work should not block urgent work.",
          description:
            "Uploads, recalculations and exports leave the HTTP cycle to become observable, recoverable and controlled jobs.",
          practices: ["Queues and workers", "Intentional retries", "Persisted progress"],
          statusText: "Workers processing",
        },
        {
          id: "deliver",
          label: "Deliver",
          title: "The result also needs traceability.",
          description:
            "Every report should be explainable: what was processed, what failed, where the file lives and when it is ready to download.",
          practices: ["Mass reporting", "Audit trail", "Recoverable delivery"],
          statusText: "Results ready",
        },
      ],
      closing:
        "Performance does not end at the benchmark. It ends when someone can keep working without waiting or losing context.",
      ctaLabel: "Explore the technical journey",
    },
    topology: {
      eyebrow: "System topology / 03",
      title: "I do not think in isolated layers. I think in complete journeys.",
      body:
        "This visualization summarizes the systems I build: a user action travels through interfaces, APIs, services and asynchronous processes until it becomes an observable, traceable result.",
      hint: "Journey 01 → 07 · drag to orbit",
      selectedLabel: "Selected node",
      practicesLabel: "What matters here",
      routeLabel: "System journey",
      previousLabel: "Previous",
      nextLabel: "Next",
      recenterLabel: "Recenter",
      nodes: [
        {
          label: "User",
          kicker: "Intent & feedback",
          summary: "The system begins and ends with a real need, not an endpoint.",
          practices: ["Understandable flow", "Visible states", "Error feedback"],
        },
        {
          label: "Angular",
          kicker: "Experience layer",
          summary: "The interface translates business rules into clear decisions for the people operating the product.",
          practices: ["Bounded components", "Purposeful RxJS", "Permissions & validation"],
        },
        {
          label: "Gateway",
          kicker: "Entry & orchestration",
          summary: "Coordinates contracts and context without absorbing logic that belongs to each domain.",
          practices: ["Explicit contracts", "Authentication", "Observability"],
        },
        {
          label: "Service",
          kicker: "Business domain",
          summary: "Invariants, decisions and rules live here and must remain legible as the product evolves.",
          practices: ["Domain boundaries", "Idempotency", "Typed errors"],
        },
        {
          label: "Queue",
          kicker: "Async boundary",
          summary: "Decouples response time from intensive work and provides room to absorb load spikes.",
          practices: ["Controlled retries", "Backoff", "Dead-letter strategy"],
        },
        {
          label: "Worker",
          kicker: "Background execution",
          summary: "Processes batches and exports with progress, recovery and operational traceability.",
          practices: ["Resumable jobs", "Persisted progress", "Correlated logs"],
        },
        {
          label: "PostgreSQL",
          kicker: "Source of truth",
          summary: "The data model preserves consistency, history and the ability to explain every result.",
          practices: ["Transactions", "Measured indexes", "Audit trail"],
        },
      ],
      principles: [
        ["01", "Context before code", "Understand rules, actors and constraints before choosing a solution."],
        ["02", "Explicit boundaries", "APIs, services and responsibilities the team can reason about."],
        ["03", "Visible operations", "State, logs and traceability designed in from the start."],
      ],
    },
    experience: {
      eyebrow: "Experience / 04",
      title: "An evolution toward more context and responsibility.",
      intro:
        "My career grew from solving direct client needs to leading critical modules and contributing to architecture and product decisions.",
      items: [
        {
          stage: "Jun 2025 — Present",
          company: "Inspiration Factory",
          role: "Tech Lead · Backend Engineer",
          location: "Remote · Spain / international teams",
          description:
            "I lead 6–7 developers and review 3–4 PRs each week. I propose structural decisions to the CTO, design REST APIs, complex business rules, SQL optimization and asynchronous workflows, and personally handle urgent hotfixes. I apply SDD, agents and MCP with human review and regression tests.",
          tags: ["Node.js", "TypeScript", "PostgreSQL", "REST APIs", "Microservices", "Queues & workers"],
        },
        {
          stage: "Sep 2023 — Jan 2025",
          company: "AWAQ ONGD",
          role: "Full Stack Developer · IT Lead",
          location: "Remote",
          description:
            "I built and evolved a web platform for a social-impact organization, combining full stack development, tooling management, engineering practices, compliance and technical leadership.",
          tags: ["Angular", "React", "Full Stack", "IT Leadership", "Compliance", "Social Impact"],
        },
        {
          stage: "Jan 2021 — Aug 2023",
          company: "Local clients · Buenos Aires",
          role: "Freelance Backend / Full Stack Developer",
          location: "Buenos Aires, Argentina",
          description:
            "Built web solutions, APIs and data-backed applications. This stage developed autonomy, direct client communication and practical problem-solving.",
          tags: ["Node.js", "Express.js", "React", "SQL", "REST APIs", "Deployment"],
        },
      ],
    },
    stackBreadth: {
      eyebrow: "Stack breadth / applied practice",
      title: "Backend depth. Full stack reach.",
      intro:
        "I am not tied to one tool. I work across the complete journey and choose the combination that best serves the product, its operation and its evolution.",
      groups: [
        {
          number: "01",
          name: "Backend & APIs",
          description: "Services, contracts and business logic.",
          items: ["Node.js", "TypeScript", "NestJS", "Express.js", "REST APIs", "Microservices"],
        },
        {
          number: "02",
          name: "Frontend",
          description: "Enterprise interfaces connected to real workflows.",
          items: ["Angular", "React", "RxJS", "TypeScript", "HTML", "CSS"],
        },
        {
          number: "03",
          name: "Data",
          description: "Modelling, queries and intensive processing.",
          items: ["PostgreSQL", "SQL", "Redis", "BullMQ", "Batch processing", "MongoDB (basic)"],
        },
        {
          number: "04",
          name: "Cloud & delivery",
          description: "Reproducible environments and continuous delivery.",
          items: ["Docker", "Kubernetes (intermediate)", "AWS", "GCP (basic)", "GitHub", "GitLab", "CI/CD"],
        },
        {
          number: "05",
          name: "Architecture & operations",
          description: "Systems that can evolve and be explained.",
          items: ["Distributed systems", "API design", "Performance", "Scalability", "Production debugging"],
        },
        {
          number: "06",
          name: "Delivery & leadership",
          description: "Technical decisions connected to teams and business.",
          items: ["Tech Lead", "Sprint planning", "Backlog", "Stakeholders", "Jira", "Agile"],
        },
      ],
      note:
        "This is not a collection of logos. It is the set of tools and practices I use to connect interface, API, data, infrastructure and people.",
    },
    capabilities: {
      eyebrow: "Capabilities / 03",
      title: "Backend depth, full stack reach.",
      intro:
        "I do not use skill percentages. These are the areas where I contribute context, implementation and engineering judgement.",
      groups: [
        {
          number: "01",
          name: "Backend systems",
          description: "Services, business rules and processes that must remain legible under pressure.",
          items: ["Node.js", "TypeScript", "NestJS", "REST APIs", "Microservices", "BullMQ", "Redis"],
        },
        {
          number: "02",
          name: "Enterprise frontend",
          description: "Interfaces connected to real workflows, permissions, data and business behavior.",
          items: ["Angular", "RxJS", "Forms", "Tables", "API Integration", "React"],
        },
        {
          number: "03",
          name: "Data & architecture",
          description: "Models, integrations and boundaries supporting product evolution.",
          items: ["PostgreSQL", "SQL", "Data modelling", "Workers", "Batch processing", "Solution design"],
        },
        {
          number: "04",
          name: "Delivery & leadership",
          description: "Aligning context, decisions and execution across clients, product and development.",
          items: ["Tech Lead", "Code reviews", "Client-facing", "Discovery", "Docker", "CI/CD concepts"],
        },
      ],
    },
    ai: {
      eyebrow: "AI workflow / 05",
      title: "AI as a multiplier. The spec as the contract.",
      body:
        "I use SDD (Spec-Driven Development) to turn context, constraints and decisions into a verifiable specification before accelerating execution with AI.",
      quote: "AI can propose and execute. The spec preserves intent, boundaries and technical responsibility.",
      method: {
        label: "SDD / Spec-driven development",
        title: "Specify first. Accelerate second.",
        body:
          "The specification is a living artifact: it defines behavior, invariants, acceptance criteria and expected evidence so every change can be implemented and reviewed with context.",
        flow: ["Intent", "Spec", "Plan", "Build", "Evidence"],
      },
      steps: [
        ["01", "Frame", "Problem, constraints, available data and expected outcome."],
        ["02", "Specify", "Behavior, contracts, invariants and acceptance criteria."],
        ["03", "Execute", "AI-assisted plan, code, tests and documentation."],
        ["04", "Verify", "Evidence against the spec, human review and final technical decision."],
      ],
      tools: ["SDD", "Living specs", "ChatGPT", "Codex", "Claude", "OpenCode"],
    },
    about: {
      eyebrow: "Story / 06",
      title: "I did not take the traditional path into software.",
      chapters: [
        ["01", "Buenos Aires", "Learning by building"],
        ["02", "AWAQ", "Technology with purpose"],
        ["03", "Tarragona", "Systems and leadership"],
      ],
      paragraphs: [
        "I started close to business administration and accounting. Over time, I realized what truly motivated me was breaking down problems and building solutions through technology.",
        "I learned independently, took courses, built projects and worked as a freelancer for local clients in Buenos Aires. That is where I learned to listen to real needs and take direct responsibility for what I delivered.",
        "I later moved through social-impact technology and increasingly complex enterprise systems. Today, I especially enjoy the point where business, product and architecture meet.",
      ],
      closing: "My work does not end when the code compiles. It ends when the system solves the right problem.",
    },
    contact: {
      eyebrow: "Contact / 07",
      title: "Let’s talk about systems worth building well.",
      body:
        "I am open to Full Stack, Backend, Tech Lead and Solutions Engineering roles where I can combine development, architecture, product thinking and applied AI.",
      emailLabel: "Email me",
      linkedinLabel: "LinkedIn",
      whatsappLabel: "WhatsApp",
      cvLabel: "Download CV in English",
      location: "Tarragona, Spain · Remote / Hybrid / International",
      note: "Native Spanish · Professional English B2",
    },
    footer: "Designed and developed by Nahuel Matías Rotela.",
  },
} as const;
