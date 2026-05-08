/**
 * @file data.js
 * @description Capa 1 — Persistencia de Datos
 *
 * Responsabilidad única: declarar y exponer los arrays dinámicos que actúan
 * como almacenamiento en memoria durante la ejecución de la aplicación.
 *
 * Principio de diseño:
 *   Ninguna otra capa modifica estos arrays directamente. Solo la capa de
 *   lógica de negocio (services.js) puede leer o escribir sobre ellos,
 *   garantizando consistencia e integridad de los datos.
 *
 * Tipo de almacenamiento: Arrays dinámicos de JavaScript.
 *   A diferencia de un array estático (tamaño fijo en compilación), los arrays
 *   de JS crecen en tiempo de ejecución mediante push(), lo que permite
 *   registrar cantidades variables de libros, estudiantes y préstamos sin
 *   declarar un límite previo.
 */

/**
 * @typedef {Object} Libro
 * @property {number}  id         - Identificador único autoincremental
 * @property {string}  titulo     - Título del libro
 * @property {string}  autor      - Nombre del autor
 * @property {string}  isbn       - Código ISBN único del ejemplar
 * @property {boolean} disponible - true = disponible para préstamo | false = prestado
 */

/**
 * Catálogo de libros físicos registrados en la biblioteca.
 * Array dinámico: crece con cada llamada a registrarLibro() en services.js.
 * @type {Libro[]}
 */
const libros = [
  { id: 1, titulo: "Clean Code",               autor: "Robert C. Martin", isbn: "001", disponible: true },
  { id: 2, titulo: "Estructuras de Datos",      autor: "Luis Joyanes",     isbn: "002", disponible: true },
  { id: 3, titulo: "JavaScript Avanzado",       autor: "David Flanagan",   isbn: "003", disponible: true },
  { id: 4, titulo: "Algoritmos y Programación", autor: "Osvaldo Cairo",    isbn: "004", disponible: true }
];

/**
 * @typedef {Object} Estudiante
 * @property {number}  id     - Identificador único autoincremental
 * @property {string}  codigo - Código estudiantil institucional (ej: "EST001")
 * @property {string}  nombre - Nombre completo del estudiante
 * @property {boolean} activo - Estado de la cuenta del estudiante
 */

/**
 * Registro de estudiantes habilitados para solicitar préstamos.
 * Array dinámico: crece con cada llamada a registrarEstudiante() en services.js.
 * @type {Estudiante[]}
 */
const estudiantes = [
  { id: 1, codigo: "EST001", nombre: "Ana García",    activo: true },
  { id: 2, codigo: "EST002", nombre: "Carlos López",  activo: true }
];

/**
 * @typedef {Object} Prestamo
 * @property {number}  id              - Identificador único del préstamo
 * @property {number}  estudianteId    - ID del estudiante que solicitó el libro
 * @property {number}  libroId         - ID del libro prestado
 * @property {string}  fecha           - Fecha de préstamo en formato local (es-CO)
 * @property {boolean} devuelto        - false = activo | true = devuelto
 * @property {string}  [fechaDevolucion] - Fecha de devolución (solo si devuelto = true)
 */

/**
 * Historial completo de préstamos realizados en el sistema.
 * Array dinámico: empieza vacío y crece con cada préstamo registrado.
 * Los registros devueltos permanecen con devuelto = true para mantener historial.
 * @type {Prestamo[]}
 */
const prestamos = [];
