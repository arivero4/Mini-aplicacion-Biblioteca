/**
 * @file services.js
 * @description Capa 2 — Lógica de Negocio
 *
 * Responsabilidad única: contener todas las reglas, validaciones y operaciones
 * del sistema de biblioteca. Esta capa NO interactúa con el DOM (HTML) de
 * ninguna forma; solo recibe datos, aplica reglas y retorna resultados.
 *
 * Dependencias: arrays declarados en data.js (libros, estudiantes, prestamos).
 *
 * Contrato de retorno:
 *   Todas las funciones de escritura retornan un objeto con la forma:
 *   { ok: boolean, msg: string }
 *   - ok:  true si la operación fue exitosa, false si fue rechazada
 *   - msg: mensaje descriptivo para mostrar al usuario
 */

/**
 * Registra un nuevo libro en el catálogo de la biblioteca.
 *
 * Reglas validadas:
 *   1. Los tres campos (titulo, autor, isbn) son obligatorios.
 *   2. El ISBN debe ser único; no se permiten duplicados en el catálogo.
 *
 * Generación de ID:
 *   Se toma el ID del último elemento del array y se incrementa en 1,
 *   garantizando unicidad sin necesidad de un generador externo.
 *
 * @param {string} titulo - Título del libro a registrar
 * @param {string} autor  - Nombre del autor del libro
 * @param {string} isbn   - Código ISBN único del ejemplar
 * @returns {{ ok: boolean, msg: string }} Resultado de la operación
 */
function registrarLibro(titulo, autor, isbn) {
  // Validación de campos obligatorios
  if (!titulo || !autor || !isbn) {
    return { ok: false, msg: "Todos los campos del libro son obligatorios" };
  }

  // Validación de unicidad del ISBN usando Array.find()
  const existe = libros.find(l => l.isbn === isbn);
  if (existe) {
    return { ok: false, msg: "Ya existe un libro con ese ISBN" };
  }

  // Generación de ID autoincremental basado en el último elemento del array
  const nuevoId = libros.length > 0 ? libros[libros.length - 1].id + 1 : 1;

  // Inserción en el array dinámico con estado disponible por defecto
  libros.push({ id: nuevoId, titulo, autor, isbn, disponible: true });

  return { ok: true, msg: `Libro "${titulo}" registrado correctamente` };
}

/**
 * Registra un nuevo estudiante habilitado para solicitar préstamos.
 *
 * Reglas validadas:
 *   1. El código y el nombre son campos obligatorios.
 *   2. El código estudiantil debe ser único en el sistema.
 *
 * @param {string} codigo - Código estudiantil institucional (ej: "EST003")
 * @param {string} nombre - Nombre completo del estudiante
 * @returns {{ ok: boolean, msg: string }} Resultado de la operación
 */
function registrarEstudiante(codigo, nombre) {
  // Validación de campos obligatorios
  if (!codigo || !nombre) {
    return { ok: false, msg: "El código y nombre del estudiante son obligatorios" };
  }

  // Validación de código único usando Array.find()
  const existe = estudiantes.find(e => e.codigo === codigo);
  if (existe) {
    return { ok: false, msg: "Ya existe un estudiante con ese código" };
  }

  // Generación de ID autoincremental
  const nuevoId = estudiantes.length > 0 ? estudiantes[estudiantes.length - 1].id + 1 : 1;

  // Inserción en el array dinámico con estado activo por defecto
  estudiantes.push({ id: nuevoId, codigo, nombre, activo: true });

  return { ok: true, msg: `Estudiante "${nombre}" registrado correctamente` };
}

/**
 * Registra un préstamo de libro a un estudiante.
 *
 * Reglas de negocio validadas (en orden de prioridad):
 *   1. El libro debe existir en el catálogo.
 *   2. El estudiante debe estar registrado en el sistema.
 *   3. El libro debe estar disponible (no prestado a otro estudiante).
 *   4. El estudiante no puede tener más de 3 préstamos activos simultáneos.
 *
 * Efectos sobre los datos al aprobar el préstamo:
 *   - libro.disponible pasa de true a false.
 *   - Se inserta un nuevo objeto en el array prestamos con devuelto = false.
 *
 * @param {number|string} estudianteId - ID del estudiante solicitante
 * @param {number|string} libroId      - ID del libro solicitado
 * @returns {{ ok: boolean, msg: string }} Resultado de la operación
 */
function registrarPrestamo(estudianteId, libroId) {
  // Búsqueda de entidades; parseInt convierte valores string del DOM a número
  const libro      = libros.find(l => l.id === parseInt(libroId));
  const estudiante = estudiantes.find(e => e.id === parseInt(estudianteId));

  // Validaciones de existencia
  if (!libro)      return { ok: false, msg: "El libro no existe" };
  if (!estudiante) return { ok: false, msg: "El estudiante no existe" };

  // Validación de disponibilidad del libro
  if (!libro.disponible) return { ok: false, msg: "El libro no está disponible actualmente" };

  // Validación del límite de préstamos activos por estudiante (máximo 3)
  // Array.filter() recorre el array y retorna solo los préstamos no devueltos del estudiante
  const prestamosActivos = prestamos.filter(
    p => p.estudianteId === parseInt(estudianteId) && !p.devuelto
  );
  if (prestamosActivos.length >= 3) {
    return { ok: false, msg: "El estudiante ya tiene 3 préstamos activos (límite máximo)" };
  }

  // Actualización del estado del libro en la capa de datos
  libro.disponible = false;

  // Registro del préstamo en el array dinámico
  prestamos.push({
    id:           prestamos.length + 1,
    estudianteId: parseInt(estudianteId),
    libroId:      parseInt(libroId),
    fecha:        new Date().toLocaleDateString("es-CO"), // Formato: dd/mm/aaaa
    devuelto:     false
  });

  return { ok: true, msg: `Préstamo registrado: "${libro.titulo}" para ${estudiante.nombre}` };
}

/**
 * Procesa la devolución de un libro prestado.
 *
 * Reglas validadas:
 *   1. El préstamo debe existir en el historial.
 *   2. El préstamo no debe haber sido devuelto previamente (evita duplicados).
 *
 * Efectos sobre los datos al aprobar la devolución:
 *   - libro.disponible pasa de false a true (disponible para nuevo préstamo).
 *   - prestamo.devuelto pasa a true.
 *   - Se agrega fechaDevolucion al registro del préstamo.
 *
 * @param {number|string} prestamoId - ID del préstamo a devolver
 * @returns {{ ok: boolean, msg: string }} Resultado de la operación
 */
function devolverLibro(prestamoId) {
  const prestamo = prestamos.find(p => p.id === parseInt(prestamoId));

  if (!prestamo)        return { ok: false, msg: "Préstamo no encontrado" };
  if (prestamo.devuelto) return { ok: false, msg: "Este préstamo ya fue devuelto" };

  // Recuperar el libro asociado y marcarlo como disponible
  const libro = libros.find(l => l.id === prestamo.libroId);
  libro.disponible = true;

  // Actualizar el registro del préstamo con fecha de devolución
  prestamo.devuelto        = true;
  prestamo.fechaDevolucion = new Date().toLocaleDateString("es-CO");

  return { ok: true, msg: `Libro "${libro.titulo}" devuelto correctamente` };
}

/**
 * Retorna todos los libros cuyo estado disponible es true.
 * Utiliza Array.filter() para recorrer el catálogo y seleccionar
 * solo los ejemplares que pueden ser prestados en este momento.
 *
 * @returns {Libro[]} Array con los libros disponibles para préstamo
 */
function consultarDisponibilidad() {
  return libros.filter(l => l.disponible === true);
}

/**
 * Retorna el catálogo completo de libros registrados.
 * La capa de presentación utiliza esta función para renderizar
 * la tabla del catálogo sin acceder directamente al array libros.
 *
 * @returns {Libro[]} Referencia al array completo de libros
 */
function obtenerTodosLibros() {
  return libros;
}

/**
 * Retorna la lista completa de estudiantes registrados.
 * La capa de presentación utiliza esta función para renderizar
 * la tabla de estudiantes y poblar los selectores del formulario de préstamo.
 *
 * @returns {Estudiante[]} Referencia al array completo de estudiantes
 */
function obtenerTodosEstudiantes() {
  return estudiantes;
}

/**
 * Retorna los préstamos activos enriquecidos con nombres legibles.
 *
 * Proceso interno:
 *   1. Array.filter() selecciona solo los préstamos con devuelto = false.
 *   2. Array.map() transforma cada préstamo crudo (con IDs) en un objeto
 *      con nombres de libro y estudiante para facilitar la visualización.
 *
 * @returns {{ id: number, libro: string, estudiante: string, fecha: string }[]}
 *          Array de objetos listos para ser renderizados en la tabla de préstamos
 */
function obtenerPrestamosActivos() {
  return prestamos
    .filter(p => !p.devuelto) // Solo préstamos sin devolver
    .map(p => {
      // Resolución de IDs a nombres legibles mediante Array.find()
      const libro      = libros.find(l => l.id === p.libroId);
      const estudiante = estudiantes.find(e => e.id === p.estudianteId);
      return {
        id:         p.id,
        libro:      libro      ? libro.titulo      : "Desconocido",
        estudiante: estudiante ? estudiante.nombre : "Desconocido",
        fecha:      p.fecha
      };
    });
}
