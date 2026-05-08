/**
 * @file ui.js
 * @description Capa 3 — Presentación (Interfaz de Usuario)
 *
 * Responsabilidad única: gestionar la interacción entre el usuario y el sistema.
 * Esta capa SOLO realiza dos tareas:
 *   1. Capturar eventos del usuario (clics, selecciones).
 *   2. Renderizar datos en el DOM (tablas, mensajes, selectores).
 *
 * Lo que esta capa NO hace:
 *   - No valida reglas de negocio.
 *   - No accede directamente a los arrays de data.js.
 *   - No toma decisiones sobre disponibilidad o límites de préstamo.
 *
 * Dependencias:
 *   - services.js: todas las funciones de lógica y consulta de datos.
 *   - DOM del index.html: IDs de elementos usados por cada función.
 */

// =============================================================================
// UTILIDADES DE PRESENTACIÓN
// =============================================================================

/**
 * Muestra un mensaje de resultado en un elemento del DOM con estilo visual.
 * Aplica la clase CSS "exito" (fondo verde) o "error" (fondo rojo)
 * según el campo ok del objeto resultado.
 *
 * @param {string}                    elementoId - ID del elemento <p> donde se muestra el mensaje
 * @param {{ ok: boolean, msg: string }} resultado  - Objeto retornado por services.js
 */
function mostrarMensaje(elementoId, resultado) {
  const el = document.getElementById(elementoId);
  el.textContent = resultado.msg;
  el.className   = "mensaje " + (resultado.ok ? "exito" : "error");
}

// =============================================================================
// FUNCIONES DE RENDERIZADO (Render)
// Cada función limpia el contenido previo del elemento y lo reconstruye
// con los datos actuales, garantizando que la vista siempre refleje
// el estado real de los arrays en data.js.
// =============================================================================

/**
 * Renderiza la tabla completa del catálogo de libros.
 * Lee todos los libros mediante obtenerTodosLibros() y genera una fila
 * por cada libro con su estado de disponibilidad como badge visual.
 *
 * Elemento DOM destino: <tbody id="tabla-libros">
 */
function renderTablaLibros() {
  const librosData = obtenerTodosLibros();
  const tbody      = document.getElementById("tabla-libros");
  tbody.innerHTML  = ""; // Limpia filas anteriores para evitar duplicados

  librosData.forEach(libro => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${libro.id}</td>
      <td>${libro.titulo}</td>
      <td>${libro.autor}</td>
      <td>${libro.isbn}</td>
      <td>
        <span class="badge ${libro.disponible ? "disponible" : "prestado"}">
          ${libro.disponible ? "Disponible" : "Prestado"}
        </span>
      </td>
    `;
    tbody.appendChild(fila);
  });
}

/**
 * Renderiza la tabla de estudiantes registrados.
 * Lee la lista mediante obtenerTodosEstudiantes() y genera una fila
 * por cada estudiante con su código y nombre.
 *
 * Elemento DOM destino: <tbody id="tabla-estudiantes">
 */
function renderTablaEstudiantes() {
  const estudiantesData = obtenerTodosEstudiantes();
  const tbody           = document.getElementById("tabla-estudiantes");
  tbody.innerHTML       = "";

  estudiantesData.forEach(est => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${est.id}</td>
      <td>${est.codigo}</td>
      <td>${est.nombre}</td>
    `;
    tbody.appendChild(fila);
  });
}

/**
 * Renderiza la tabla de préstamos activos con botón de devolución.
 * Obtiene los préstamos mediante obtenerPrestamosActivos(), que ya
 * resuelve los IDs a nombres legibles (libro y estudiante).
 *
 * Cada fila incluye un botón "Devolver" que llama a accionDevolver()
 * pasando el ID del préstamo como argumento.
 *
 * Elemento DOM destino: <tbody id="tabla-prestamos">
 */
function renderTablaPrestamos() {
  const activos       = obtenerPrestamosActivos();
  const tbody         = document.getElementById("tabla-prestamos");
  tbody.innerHTML     = "";

  // Mensaje informativo cuando no hay préstamos activos
  if (activos.length === 0) {
    tbody.innerHTML = `<tr><td colspan="5" style="text-align:center">No hay préstamos activos</td></tr>`;
    return;
  }

  activos.forEach(p => {
    const fila = document.createElement("tr");
    fila.innerHTML = `
      <td>${p.id}</td>
      <td>${p.libro}</td>
      <td>${p.estudiante}</td>
      <td>${p.fecha}</td>
      <td>
        <button class="btn-devolver" onclick="accionDevolver(${p.id})">Devolver</button>
      </td>
    `;
    tbody.appendChild(fila);
  });
}

/**
 * Puebla los elementos <select> del formulario de préstamo.
 *
 * - sel-estudiante: muestra todos los estudiantes registrados.
 * - sel-libro: muestra SOLO los libros disponibles (con disponible = true),
 *   evitando que el usuario intente prestar un libro ya prestado.
 *
 * Se reconstruye completamente cada vez que se llama actualizarVistas(),
 * garantizando que refleje el estado actual después de cada operación.
 */
function cargarSelectores() {
  const selEstudiante = document.getElementById("sel-estudiante");
  const selLibro      = document.getElementById("sel-libro");

  // Reconstruir selector de estudiantes
  selEstudiante.innerHTML = `<option value="">-- Seleccionar estudiante --</option>`;
  obtenerTodosEstudiantes().forEach(e => {
    selEstudiante.innerHTML += `<option value="${e.id}">${e.nombre} (${e.codigo})</option>`;
  });

  // Reconstruir selector de libros (solo disponibles)
  selLibro.innerHTML = `<option value="">-- Seleccionar libro --</option>`;
  consultarDisponibilidad().forEach(l => {
    selLibro.innerHTML += `<option value="${l.id}">${l.titulo}</option>`;
  });
}

/**
 * Actualiza todas las vistas del sistema simultáneamente.
 * Se invoca después de cualquier operación que modifique los datos
 * (registrar, prestar, devolver) para mantener sincronía entre
 * los arrays de data.js y lo que ve el usuario en pantalla.
 */
function actualizarVistas() {
  renderTablaLibros();
  renderTablaEstudiantes();
  renderTablaPrestamos();
  cargarSelectores();
}

// =============================================================================
// ACCIONES DE USUARIO
// Cada función captura los valores del DOM, delega la operación a services.js
// y muestra el resultado. No contienen lógica propia de validación.
// =============================================================================

/**
 * Acción disparada por el botón "Registrar Libro".
 * Extrae los valores del formulario, llama a registrarLibro() de services.js
 * y actualiza la vista si la operación fue exitosa.
 *
 * Elementos DOM leídos: #inp-titulo, #inp-autor, #inp-isbn
 * Elemento DOM escrito: #msg-libro (mensaje de resultado)
 */
function accionRegistrarLibro() {
  const titulo = document.getElementById("inp-titulo").value.trim();
  const autor  = document.getElementById("inp-autor").value.trim();
  const isbn   = document.getElementById("inp-isbn").value.trim();

  // Delegar la operación a la capa de lógica de negocio
  const resultado = registrarLibro(titulo, autor, isbn);
  mostrarMensaje("msg-libro", resultado);

  if (resultado.ok) {
    document.getElementById("form-libro").reset(); // Limpiar formulario
    actualizarVistas();
  }
}

/**
 * Acción disparada por el botón "Registrar Estudiante".
 * Extrae código y nombre del formulario, delega a registrarEstudiante()
 * y actualiza la vista si la operación fue exitosa.
 *
 * Elementos DOM leídos: #inp-codigo, #inp-nombre
 * Elemento DOM escrito: #msg-estudiante (mensaje de resultado)
 */
function accionRegistrarEstudiante() {
  const codigo = document.getElementById("inp-codigo").value.trim();
  const nombre = document.getElementById("inp-nombre").value.trim();

  const resultado = registrarEstudiante(codigo, nombre);
  mostrarMensaje("msg-estudiante", resultado);

  if (resultado.ok) {
    document.getElementById("form-estudiante").reset();
    actualizarVistas();
  }
}

/**
 * Acción disparada por el botón "Registrar Préstamo".
 * Lee los valores seleccionados en los <select> y delega a registrarPrestamo().
 * Si es exitoso, actualiza todas las vistas (el selector de libros
 * dejará de mostrar el libro prestado automáticamente).
 *
 * Elementos DOM leídos: #sel-estudiante, #sel-libro
 * Elemento DOM escrito: #msg-prestamo (mensaje de resultado)
 */
function accionRealizarPrestamo() {
  const estudianteId = document.getElementById("sel-estudiante").value;
  const libroId      = document.getElementById("sel-libro").value;

  const resultado = registrarPrestamo(estudianteId, libroId);
  mostrarMensaje("msg-prestamo", resultado);

  if (resultado.ok) {
    actualizarVistas();
  }
}

/**
 * Acción disparada por el botón "Devolver" en cada fila de préstamo activo.
 * Recibe el ID del préstamo directamente desde el atributo onclick del botón.
 *
 * @param {number} prestamoId - ID del préstamo a devolver
 */
function accionDevolver(prestamoId) {
  const resultado = devolverLibro(prestamoId);
  mostrarMensaje("msg-prestamo", resultado);
  actualizarVistas(); // El libro vuelve a aparecer como disponible en el selector
}

// =============================================================================
// NAVEGACIÓN
// =============================================================================

/**
 * Controla la visibilidad de las secciones de la aplicación (SPA simulada).
 * Oculta todas las secciones con clase "seccion" y desactiva todos los
 * botones de navegación, luego activa únicamente la sección solicitada.
 *
 * Patrón: Single Page Application sin recarga de página.
 *
 * @param {string} id - ID del elemento <section> a mostrar (ej: "sec-libros")
 */
function mostrarSeccion(id) {
  // Ocultar todas las secciones
  document.querySelectorAll(".seccion").forEach(s => s.classList.remove("activa"));
  // Desactivar todos los botones del menú
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.remove("activo"));
  // Mostrar solo la sección seleccionada y marcar su botón
  document.getElementById(id).classList.add("activa");
  document.querySelector(`[data-seccion="${id}"]`).classList.add("activo");
}

// =============================================================================
// INICIALIZACIÓN
// =============================================================================

/**
 * Punto de entrada de la aplicación.
 * Se ejecuta automáticamente cuando el navegador termina de cargar el DOM.
 * Carga los datos iniciales en todas las tablas y activa la sección de libros
 * como vista predeterminada.
 */
window.onload = function () {
  actualizarVistas();
  mostrarSeccion("sec-libros");
};
