export interface ProjectCapture {
  src: string
  alt: string
  caption: string
}

export interface Project {
  id: 'mauti' | 'cipolat' | 'reportes'
  slug: string
  name: string
  category: string
  status: string
  summary: string
  subtitle: string
  technologies: string[]
  stack: string[]
  gallery: readonly [ProjectCapture, ...ProjectCapture[]]
  problem: string
  solution: string
  features: string[]
  contribution: string
  architecture: string
  challenges: string
  context: string
  url?: string
}

function capture(folder: string, file: string, alt: string, caption: string): ProjectCapture {
  return { src: `/casos/${folder}/${file}.webp`, alt, caption }
}

export const projectHref = (project: Project) => `/proyectos/${project.slug}`

export const projects: Project[] = [
  {
    id: 'mauti',
    slug: 'mauti-automotores',
    name: 'Mauti Automotores',
    category: 'Catálogo y gestión',
    status: 'En producción',
    subtitle: 'Catálogo público y gestión de inventario para una concesionaria.',
    summary: 'Catálogo de vehículos conectado a un panel para administrar publicaciones, multimedia y vendedores.',
    technologies: ['Next.js', 'React', 'TypeScript', 'Supabase'],
    stack: ['Next.js App Router', 'React', 'TypeScript', 'CSS Modules', 'Supabase Auth', 'PostgreSQL', 'Supabase Storage'],
    gallery: [
      capture('mauti', 'inicio', 'Portada pública con un vehículo destacado y acceso al catálogo', 'Inicio del sitio público'),
      capture('mauti', 'admin', 'Panel con indicadores del inventario', 'Panel administrativo · datos ficticios'),
      capture('mauti', 'inventario', 'Inventario con estados, precios y controles de edición', 'Gestión de inventario · datos ficticios'),
      capture('mauti', 'vendedores', 'Listado con contactos de demostración y sus estados', 'Gestión de vendedores · datos ficticios'),
    ],
    problem: 'La concesionaria necesitaba actualizar su stock en un solo lugar y ofrecer al público datos, precios y una vía de consulta por vehículo.',
    solution: 'Un catálogo público comparte el inventario con un panel administrativo. Las fichas organizan los datos de cada unidad y ofrecen consultas por WhatsApp.',
    features: [
      'Búsqueda, filtros y paginación del catálogo por marca, modelo, año, moneda y precio.',
      'Fichas con características, ofertas y gestión de fotos y video.',
      'Panel de inventario, publicaciones y vendedores.',
    ],
    contribution: 'Participé en el desarrollo de la aplicación web que reúne el catálogo y el panel de la concesionaria.',
    architecture: 'Next.js App Router separa las rutas públicas de las administrativas. Supabase reúne autenticación, datos relacionales y almacenamiento de multimedia. El panel usa acciones de servidor para las escrituras.',
    challenges: 'Paginar el stock con filtros combinados, distinguir precios en ARS y USD y coordinar la validación, carga y eliminación de adjuntos.',
    context: 'El sitio público está en producción. Las pantallas administrativas muestran una demostración local con datos ficticios.',
    url: 'https://mauti.com.ar/',
  },
  {
    id: 'cipolat',
    slug: 'cipolat',
    name: 'Sistema de gestión Cipolat',
    category: 'Sistema web',
    status: 'En desarrollo',
    subtitle: 'Gestión de taller mecánico con sitio público y API modular.',
    summary: 'Sistema web para vincular clientes, vehículos, turnos y órdenes de trabajo, con catálogo de cubiertas.',
    technologies: ['React', 'NestJS', 'TypeScript', 'MySQL'],
    stack: ['React', 'React Router', 'TypeScript', 'Vite', 'NestJS', 'TypeORM', 'MySQL', 'Jest', 'Playwright'],
    gallery: [
      capture('cipolat', 'inicio', 'Portada del sitio del taller Cipolat', 'Inicio · demostración'),
      capture('cipolat', 'panel-clientes', 'Panel de gestión con una tabla de clientes ficticios', 'Clientes · demostración'),
      capture('cipolat', 'vehiculos', 'Listado de vehículos asociados a clientes ficticios', 'Vehículos · demostración'),
      capture('cipolat', 'ordenes', 'Órdenes con motivo, estado y total de ejemplo', 'Órdenes de trabajo · demostración'),
      capture('cipolat', 'turnos', 'Tabla de turnos con fechas y estados ficticios', 'Turnos · demostración'),
      capture('cipolat', 'catalogo', 'Catálogo de cubiertas con filtros y artículos de ejemplo', 'Catálogo de cubiertas · demostración'),
    ],
    problem: 'El taller necesita vincular cada vehículo con su cliente y seguir los turnos y trabajos desde el ingreso hasta el cierre.',
    solution: 'Un panel por módulos centraliza la gestión. La API valida relaciones y estados, y el sitio público presenta los servicios y el catálogo de cubiertas.',
    features: [
      'Clientes, vehículos asociados y turnos con estados.',
      'Órdenes de trabajo con diagnóstico, costos y transiciones de estado.',
      'Catálogo de cubiertas con disponibilidad, retiro lógico y gestión de fotografía.',
    ],
    contribution: 'Desarrollo el sistema como parte de mi trabajo final integrador.',
    architecture: 'Un frontend React consume una API NestJS organizada por módulos. TypeORM modela las relaciones en MySQL. El repositorio incluye pruebas unitarias, HTTP y de navegador.',
    challenges: 'Validar la pertenencia del vehículo al cliente, controlar conflictos al reservar turnos y proteger registros con relaciones activas. Las fotos de cubiertas se gestionan por separado del registro relacional.',
    context: 'Las capturas corresponden a una demostración con datos ficticios y una API simulada. El catálogo está implementado en código y su activación y almacenamiento reales siguen pendientes.',
  },
  {
    id: 'reportes',
    slug: 'automatizacion-reportes',
    name: 'Automatización de reportes comerciales',
    category: 'Automatización',
    status: 'Desarrollado',
    subtitle: 'Aplicación de escritorio para consolidar planillas Excel mensuales.',
    summary: 'Aplicación Python que consolida planillas de ventas y decomiso en un Excel con resúmenes por vendedor y empresa.',
    technologies: ['Python', 'Tkinter', 'pandas', 'openpyxl'],
    stack: ['Python', 'Tkinter', 'pandas', 'xlrd', 'openpyxl'],
    gallery: [
      capture('automatizacion', 'archivos-seleccionados', 'Interfaz de escritorio con carpetas de prueba y período seleccionado', 'Selección de archivos · demostración'),
      capture('automatizacion', 'resumen-mensual', 'Hoja Excel con totales mensuales de ejemplo', 'Resumen mensual · cifras ficticias'),
      capture('automatizacion', 'clasificacion-empresas', 'Hoja de Excel con filas agrupadas por empresas ficticias', 'Clasificación por empresa · cifras ficticias'),
      capture('automatizacion', 'reportes-por-vendedor', 'Bloques de Excel separados por vendedor ficticio', 'Reportes por vendedor · cifras ficticias'),
    ],
    problem: 'El cierre mensual exigía revisar varias planillas y repetir los cálculos de ventas, costos, diferencias y retorno.',
    solution: 'Una interfaz permite seleccionar carpetas e ingresar el período y el retorno recibido. El programa procesa los archivos y genera un libro con fórmulas y tablas de lectura.',
    features: [
      'Lectura de archivos .xls y normalización de encabezados y valores numéricos.',
      'Consolidación por vendedor, clasificación por empresa y conciliación de decomiso y retorno.',
      'Exportación .xlsx con resumen mensual y bloques por vendedor dentro del mismo libro.',
    ],
    contribution: 'Desarrollé el programa de automatización para una clienta.',
    architecture: 'La interfaz Tkinter llama a un generador separado de la capa visual. pandas y xlrd cargan y agrupan las entradas, y openpyxl escribe y formatea el libro Excel.',
    challenges: 'Interpretar archivos Excel heredados, reconocer empresas por prefijo e incluir aquellas sin movimientos. Las fórmulas contemplan casos de costo cero.',
    context: 'Las capturas y los importes provienen de planillas sintéticas procesadas por la aplicación.',
  },
]
