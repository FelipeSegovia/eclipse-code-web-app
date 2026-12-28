import { config, collection, singleton, fields } from '@keystatic/core';

const githubRepo = import.meta.env.PUBLIC_KEYSTATIC_GITHUB_REPO as
  | `${string}/${string}`
  | undefined;

const storage =
  githubRepo && githubRepo.includes('/')
    ? ({
        kind: 'github',
        repo: githubRepo,
      } as const)
    : ({
        kind: 'local',
      } as const);

export default config({
  storage,
  ui: {
    brand: {
      name: 'EclipseCode CMS',
    },
    navigation: {
      Catálogo: ['productos', 'categorias'],
      Páginas: ['inicio', 'nosotros'],
      Ajustes: ['configuracion'],
    },
  },
  collections: {
    productos: collection({
      label: 'Productos',
      slugField: 'nombre',
      path: 'src/content/productos/*',
      format: { contentField: 'descripcionCompleta' },
      entryLayout: 'content',
      columns: ['estado', 'destacado', 'orden'],
      schema: {
        nombre: fields.slug({
          name: {
            label: 'Nombre del producto',
            validation: { isRequired: true },
          },
          slug: {
            label: 'Identificador URL (slug)',
            description: 'Se usará en /productos/este-identificador',
          },
        }),
        resumenCorto: fields.text({
          label: 'Resumen corto',
          description: 'Descripción breve de 1 o 2 líneas para tarjetas y cabecera.',
          multiline: true,
          validation: { isRequired: true },
        }),
        categoria: fields.relationship({
          label: 'Categoría',
          collection: 'categorias',
          validation: { isRequired: true },
        }),
        estado: fields.select({
          label: 'Estado',
          options: [
            { label: 'Disponible (publicado y activo)', value: 'disponible' },
            { label: 'Próximamente (en desarrollo)', value: 'proximamente' },
            { label: 'Oculto (borrador)', value: 'oculto' },
          ],
          defaultValue: 'disponible',
        }),
        destacado: fields.checkbox({
          label: 'Marcar como producto protagonista',
          description: 'Se destaca en la portada y al principio del catálogo.',
          defaultValue: false,
        }),
        orden: fields.integer({
          label: 'Orden de visualización',
          description: 'Número más bajo aparece primero.',
          defaultValue: 10,
        }),
        urlExterna: fields.url({
          label: 'URL externa del producto',
          description: 'Landing page o aplicación a la que redirige el botón principal.',
        }),
        textoBotonExterno: fields.text({
          label: 'Texto del botón externo',
          defaultValue: 'Ir a la plataforma',
        }),
        etiquetaEstadoFuturo: fields.text({
          label: 'Etiqueta de avance (solo si está Próximamente)',
          description: 'Ej: En diseño, En desarrollo, Beta privada.',
          defaultValue: 'En desarrollo',
        }),
        publicoObjetivo: fields.text({
          label: 'Público objetivo',
          description: 'Ej: Colegios, liceos y redes educacionales.',
        }),
        videoCatalogo: fields.file({
          label: 'Video vertical del catálogo (MP4)',
          directory: 'public/videos/productos',
          publicPath: '/videos/productos/',
        }),
        posterVideo: fields.image({
          label: 'Portada vertical del video',
          directory: 'public/images/productos',
          publicPath: '/images/productos/',
        }),
        imagenPortada: fields.image({
          label: 'Imagen principal o captura',
          directory: 'public/images/productos',
          publicPath: '/images/productos/',
        }),
        imagenAlt: fields.text({
          label: 'Descripción de la imagen (accesibilidad)',
        }),
        galeria: fields.array(
          fields.object({
            imagen: fields.image({
              label: 'Imagen',
              directory: 'public/images/productos/galeria',
              publicPath: '/images/productos/galeria/',
            }),
            titulo: fields.text({ label: 'Pie de imagen' }),
          }),
          {
            label: 'Galería adicional (opcional)',
            itemLabel: (props) => props.fields.titulo.value || 'Captura',
          }
        ),
        caracteristicas: fields.array(
          fields.object({
            titulo: fields.text({
              label: 'Nombre del módulo o capacidad',
              validation: { isRequired: true },
            }),
            descripcion: fields.text({
              label: 'Qué resuelve en concreto',
              multiline: true,
              validation: { isRequired: true },
            }),
          }),
          {
            label: 'Capacidades y módulos clave',
            itemLabel: (props) => props.fields.titulo.value || 'Capacidad',
          }
        ),
        beneficiosClave: fields.array(
          fields.text({
            label: 'Beneficio',
            validation: { isRequired: true },
          }),
          {
            label: 'Resultados clave para el cliente',
            itemLabel: (props) => props.value || 'Beneficio',
          }
        ),
        descripcionCompleta: fields.markdoc({
          label: 'Descripción completa del producto',
          description: 'Se muestra en la ficha individual /productos/[slug].',
        }),
      },
    }),

    categorias: collection({
      label: 'Categorías',
      slugField: 'nombre',
      path: 'src/content/categorias/*',
      columns: ['orden'],
      schema: {
        nombre: fields.slug({
          name: {
            label: 'Nombre de la categoría',
            validation: { isRequired: true },
          },
        }),
        descripcion: fields.text({
          label: 'Descripción breve',
          multiline: true,
        }),
        orden: fields.integer({
          label: 'Orden',
          defaultValue: 10,
        }),
      },
    }),
  },

  singletons: {
    inicio: singleton({
      label: 'Portada (Inicio)',
      path: 'src/content/singletons/inicio',
      schema: {
        heroTitulo: fields.text({
          label: 'Titular principal',
          multiline: true,
          validation: { isRequired: true },
        }),
        heroSubtitulo: fields.text({
          label: 'Subtítulo descriptivo',
          multiline: true,
          validation: { isRequired: true },
        }),
        heroBotonPrimario: fields.text({
          label: 'Texto del botón primario',
          defaultValue: 'Conversar sobre tu proyecto',
        }),
        heroBotonSecundario: fields.text({
          label: 'Texto del botón secundario',
          defaultValue: 'Ver productos propios',
        }),
        heroServiciosTitulo: fields.text({
          label: 'Título del panel "Qué construimos" en el Hero',
          defaultValue: 'Qué construimos',
        }),
        heroServicios: fields.array(
          fields.object({
            titulo: fields.text({ label: 'Línea de servicio', validation: { isRequired: true } }),
            descripcion: fields.text({
              label: 'Descripción breve',
              multiline: true,
              validation: { isRequired: true },
            }),
          }),
          {
            label: 'Bloques de "Qué construimos" (recomendado: 3)',
            itemLabel: (props) => props.fields.titulo.value || 'Servicio',
          }
        ),
        metodologiaTitulo: fields.text({
          label: 'Título de metodología de trabajo',
          defaultValue: 'Cómo trabajamos con cada cliente',
        }),
        metodologiaSubtitulo: fields.text({
          label: 'Subtítulo de metodología',
          multiline: true,
        }),
        metodologiaEtapas: fields.array(
          fields.object({
            titulo: fields.text({ label: 'Etapa', validation: { isRequired: true } }),
            descripcion: fields.text({
              label: 'Descripción breve',
              multiline: true,
              validation: { isRequired: true },
            }),
          }),
          {
            label: 'Etapas del ciclo (4 iterativas + 1 cierre final)',
            itemLabel: (props) => props.fields.titulo.value || 'Etapa',
          }
        ),
        mostrarProximosLanzamientos: fields.checkbox({
          label: 'Mostrar sección de próximas líneas en portada',
          description: 'Desactívalo cuando ya tengas varios productos publicados.',
          defaultValue: true,
        }),
        proximosTitulo: fields.text({
          label: 'Título de próximas líneas',
          defaultValue: 'Próximas líneas en desarrollo',
        }),
        proximosSubtitulo: fields.text({
          label: 'Subtítulo de próximas líneas',
          multiline: true,
        }),
        pilaresTitulo: fields.text({
          label: 'Título de pilares de ingeniería',
          defaultValue: 'Cómo construimos software en EclipseCode',
        }),
        pilaresSubtitulo: fields.text({
          label: 'Subtítulo de pilares',
          multiline: true,
        }),
        pilares: fields.array(
          fields.object({
            titulo: fields.text({ label: 'Título', validation: { isRequired: true } }),
            descripcion: fields.text({
              label: 'Descripción',
              multiline: true,
              validation: { isRequired: true },
            }),
          }),
          {
            label: 'Pilares (recomendado: 3)',
            itemLabel: (props) => props.fields.titulo.value || 'Pilar',
          }
        ),
        ctaTitulo: fields.text({
          label: 'Título del cierre',
          validation: { isRequired: true },
        }),
        ctaDescripcion: fields.text({
          label: 'Descripción del cierre',
          multiline: true,
        }),
        ctaBotonTexto: fields.text({
          label: 'Texto del botón de cierre',
          defaultValue: 'Contactar al equipo',
        }),
        faqTitulo: fields.text({
          label: 'Título de Preguntas Frecuentes',
          defaultValue: 'Preguntas frecuentes antes de partir',
        }),
        faqSubtitulo: fields.text({
          label: 'Subtítulo de Preguntas Frecuentes',
          multiline: true,
        }),
        preguntasFrecuentes: fields.array(
          fields.object({
            pregunta: fields.text({
              label: 'Pregunta',
              validation: { isRequired: true },
            }),
            respuesta: fields.text({
              label: 'Respuesta',
              multiline: true,
              validation: { isRequired: true },
            }),
          }),
          {
            label: 'Preguntas frecuentes comerciales (SEO & conversión)',
            itemLabel: (props) => props.fields.pregunta.value || 'Pregunta frecuente',
          }
        ),
      },
    }),

    nosotros: singleton({
      label: 'Página Nosotros',
      path: 'src/content/singletons/nosotros',
      schema: {
        titulo: fields.text({
          label: 'Titular',
          multiline: true,
          validation: { isRequired: true },
        }),
        introduccion: fields.text({
          label: 'Introducción',
          multiline: true,
          validation: { isRequired: true },
        }),
        historiaTitulo: fields.text({
          label: 'Título de enfoque / historia',
        }),
        historiaParrafos: fields.array(
          fields.text({ label: 'Párrafo', multiline: true }),
          {
            label: 'Párrafos',
            itemLabel: (props) => props.value?.slice(0, 48) || 'Párrafo',
          }
        ),
        principiosTitulo: fields.text({
          label: 'Título de principios técnicos',
        }),
        principios: fields.array(
          fields.object({
            titulo: fields.text({ label: 'Principio', validation: { isRequired: true } }),
            descripcion: fields.text({
              label: 'Explicación',
              multiline: true,
              validation: { isRequired: true },
            }),
          }),
          {
            label: 'Principios',
            itemLabel: (props) => props.fields.titulo.value || 'Principio',
          }
        ),
        visionTitulo: fields.text({
          label: 'Título de visión de portafolio',
        }),
        visionTexto: fields.text({
          label: 'Texto de visión',
          multiline: true,
        }),
      },
    }),

    configuracion: singleton({
      label: 'Configuración del sitio',
      path: 'src/content/singletons/configuracion',
      schema: {
        nombreMarca: fields.text({
          label: 'Nombre de la startup',
          defaultValue: 'EclipseCode',
          validation: { isRequired: true },
        }),
        eslogan: fields.text({
          label: 'Línea descriptiva corta',
          defaultValue: 'Estudio de productos de software',
        }),
        descripcionSeo: fields.text({
          label: 'Descripción SEO general',
          multiline: true,
          validation: { isRequired: true },
        }),
        correo: fields.text({
          label: 'Correo de contacto',
          defaultValue: 'contacto@eclipsecode.cl',
        }),
        telefonoWhatsapp: fields.text({
          label: 'Número de WhatsApp (con código de país, sin + ni espacios)',
          description: 'Ejemplo para Chile: 56912345678',
          defaultValue: '56900000000',
        }),
        mensajeWhatsapp: fields.text({
          label: 'Mensaje inicial prellenado para WhatsApp',
          defaultValue: 'Hola equipo de EclipseCode, me gustaría conocer más sobre sus productos.',
        }),
        ubicacion: fields.text({
          label: 'Ubicación / cobertura',
          defaultValue: 'Chile · Atención remota para Latinoamérica',
        }),
        horarioAtencion: fields.text({
          label: 'Horario de respuesta',
          defaultValue: 'Lunes a viernes, 9:00 a 18:00 hrs',
        }),
        proveedorFormulario: fields.select({
          label: 'Proveedor del formulario de contacto ($0/mes)',
          options: [
            { label: 'Web3Forms (gratis, usa Access Key)', value: 'web3forms' },
            { label: 'Formspree (gratis, usa URL del endpoint)', value: 'formspree' },
            { label: 'Solo redirección a WhatsApp / Correo', value: 'solo-whatsapp' },
          ],
          defaultValue: 'web3forms',
        }),
        endpointOClaveFormulario: fields.text({
          label: 'Access Key de Web3Forms o URL de Formspree',
          description:
            'Déjalo vacío si aún no creas tu cuenta gratuita: el formulario ofrecerá enviar por WhatsApp o correo automáticamente.',
        }),
        linkedin: fields.url({ label: 'LinkedIn (opcional)' }),
        github: fields.url({ label: 'GitHub (opcional)' }),
        instagram: fields.url({ label: 'Instagram (opcional)' }),
      },
    }),
  },
});
