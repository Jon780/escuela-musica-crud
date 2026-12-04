// Frontend del inventario: se comunica con el servidor usando Fetch API
const URL_API = '/instrumentos';

const formulario = document.getElementById('formulario');
const cuerpoTabla = document.getElementById('cuerpo-tabla');
const cajaMensaje = document.getElementById('mensaje');
const textoTotal = document.getElementById('total');
const tituloFormulario = document.getElementById('titulo-formulario');
const botonGuardar = document.getElementById('btn-guardar');

let idEditando = null; // null = modo registro, número = modo edición
let temporizadorMensaje = null;

// Muestra un mensaje de confirmación (tipo "ok") o de error (tipo "error")
function mostrarMensaje(texto, tipo = 'ok') {
  cajaMensaje.textContent = texto;
  cajaMensaje.className = tipo === 'error' ? 'mensaje error' : 'mensaje';
  cajaMensaje.hidden = false;
  clearTimeout(temporizadorMensaje);
  temporizadorMensaje = setTimeout(() => { cajaMensaje.hidden = true; }, 6000);
}

// Lee los campos del formulario
function obtenerDatosFormulario() {
  return {
    nombre: document.getElementById('nombre').value,
    categoria: document.getElementById('categoria').value,
    marca: document.getElementById('marca').value,
    anio: document.getElementById('anio').value,
    cantidad: document.getElementById('cantidad').value
  };
}

// Validaciones del lado del cliente. Devuelve una lista de errores.
function validarFormulario(datos) {
  const errores = [];
  const anioActual = new Date().getFullYear();

  if (datos.nombre.trim() === '') errores.push('El nombre es obligatorio');
  if (datos.categoria.trim() === '') errores.push('La categoría es obligatoria');
  if (datos.marca.trim() === '') errores.push('La marca es obligatoria');

  if (datos.anio.trim() === '') {
    errores.push('El año es obligatorio');
  } else if (!/^\d+$/.test(datos.anio.trim())) {
    errores.push('El año debe ser un número entero válido');
  } else if (Number(datos.anio) < 1) {
    errores.push('El año debe ser mayor que cero');
  } else if (Number(datos.anio) > anioActual) {
    errores.push('El año no puede ser mayor al año actual (' + anioActual + ')');
  }

  if (datos.cantidad.trim() === '') {
    errores.push('La cantidad es obligatoria');
  } else if (!/^-?\d+$/.test(datos.cantidad.trim())) {
    errores.push('La cantidad debe ser un número entero');
  } else if (Number(datos.cantidad) < 0) {
    errores.push('La cantidad debe ser mayor o igual a cero');
  }

  return errores;
}

// Arma el texto de error a partir de la respuesta del servidor
async function textoDeError(respuesta) {
  try {
    const cuerpo = await respuesta.json();
    if (cuerpo.detalles && cuerpo.detalles.length > 0) {
      return cuerpo.detalles.join('. ');
    }
    return cuerpo.error || 'Ocurrió un error';
  } catch (e) {
    return 'Ocurrió un error (código ' + respuesta.status + ')';
  }
}

// Dibuja las filas de la tabla (se usa textContent para evitar inyectar HTML)
function dibujarTabla(lista) {
  cuerpoTabla.innerHTML = '';

  if (lista.length === 0) {
    const fila = document.createElement('tr');
    const celda = document.createElement('td');
    celda.colSpan = 7;
    celda.textContent = 'No hay instrumentos registrados';
    fila.appendChild(celda);
    cuerpoTabla.appendChild(fila);
    return;
  }

  lista.forEach((instrumento) => {
    const fila = document.createElement('tr');

    [instrumento.id, instrumento.nombre, instrumento.categoria,
     instrumento.marca, instrumento.anio, instrumento.cantidad].forEach((valor) => {
      const celda = document.createElement('td');
      celda.textContent = valor;
      fila.appendChild(celda);
    });

    const celdaAcciones = document.createElement('td');

    const botonEditar = document.createElement('button');
    botonEditar.textContent = 'Editar';
    botonEditar.className = 'btn-editar';
    botonEditar.addEventListener('click', () => seleccionarInstrumento(instrumento.id));

    const botonEliminar = document.createElement('button');
    botonEliminar.textContent = 'Eliminar';
    botonEliminar.className = 'btn-eliminar';
    botonEliminar.addEventListener('click', () => eliminarInstrumento(instrumento.id));

    celdaAcciones.appendChild(botonEditar);
    celdaAcciones.appendChild(botonEliminar);
    fila.appendChild(celdaAcciones);
    cuerpoTabla.appendChild(fila);
  });
}

// GET /instrumentos: recupera todos los instrumentos
async function consultarInstrumentos() {
  try {
    const respuesta = await fetch(URL_API);
    if (!respuesta.ok) {
      mostrarMensaje(await textoDeError(respuesta), 'error');
      return;
    }
    const lista = await respuesta.json();
    dibujarTabla(lista);
    textoTotal.textContent = 'Total de instrumentos registrados: ' + lista.length;
  } catch (error) {
    mostrarMensaje('No se pudo conectar con el servidor', 'error');
  }
}

// GET /instrumentos/:id: busca uno por su identificador y lo muestra en la tabla
async function buscarPorId() {
  const texto = document.getElementById('buscar-id').value.trim();
  if (!/^\d+$/.test(texto) || Number(texto) < 1) {
    mostrarMensaje('Escribe un ID válido (número entero mayor que cero)', 'error');
    return;
  }
  try {
    const respuesta = await fetch(URL_API + '/' + texto);
    if (!respuesta.ok) {
      mostrarMensaje(await textoDeError(respuesta), 'error');
      return;
    }
    const instrumento = await respuesta.json();
    dibujarTabla([instrumento]);
    textoTotal.textContent = 'Mostrando 1 resultado de la búsqueda por ID';
  } catch (error) {
    mostrarMensaje('No se pudo conectar con el servidor', 'error');
  }
}

// POST /instrumentos: envía un instrumento nuevo
async function guardarInstrumento() {
  const datos = obtenerDatosFormulario();
  const errores = validarFormulario(datos);
  if (errores.length > 0) {
    mostrarMensaje(errores.join('. '), 'error');
    return;
  }
  try {
    const respuesta = await fetch(URL_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    if (!respuesta.ok) {
      mostrarMensaje(await textoDeError(respuesta), 'error');
      return;
    }
    const resultado = await respuesta.json();
    mostrarMensaje(resultado.mensaje);
    limpiarFormulario();
    consultarInstrumentos();
  } catch (error) {
    mostrarMensaje('No se pudo conectar con el servidor', 'error');
  }
}

// GET /instrumentos/:id: carga un instrumento en el formulario para editarlo
async function seleccionarInstrumento(id) {
  try {
    const respuesta = await fetch(URL_API + '/' + id);
    if (!respuesta.ok) {
      mostrarMensaje(await textoDeError(respuesta), 'error');
      return;
    }
    const instrumento = await respuesta.json();
    document.getElementById('nombre').value = instrumento.nombre;
    document.getElementById('categoria').value = instrumento.categoria;
    document.getElementById('marca').value = instrumento.marca;
    document.getElementById('anio').value = instrumento.anio;
    document.getElementById('cantidad').value = instrumento.cantidad;

    idEditando = instrumento.id;
    tituloFormulario.textContent = 'Modificar instrumento (ID ' + instrumento.id + ')';
    botonGuardar.textContent = 'Actualizar';
    formulario.scrollIntoView({ behavior: 'smooth' });
  } catch (error) {
    mostrarMensaje('No se pudo conectar con el servidor', 'error');
  }
}

// PUT /instrumentos/:id: envía las modificaciones
async function actualizarInstrumento() {
  const datos = obtenerDatosFormulario();
  const errores = validarFormulario(datos);
  if (errores.length > 0) {
    mostrarMensaje(errores.join('. '), 'error');
    return;
  }
  try {
    const respuesta = await fetch(URL_API + '/' + idEditando, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(datos)
    });
    if (!respuesta.ok) {
      mostrarMensaje(await textoDeError(respuesta), 'error');
      return;
    }
    const resultado = await respuesta.json();
    mostrarMensaje(resultado.mensaje);
    limpiarFormulario();
    consultarInstrumentos();
  } catch (error) {
    mostrarMensaje('No se pudo conectar con el servidor', 'error');
  }
}

// DELETE /instrumentos/:id: elimina, pidiendo confirmación antes
async function eliminarInstrumento(id) {
  if (!confirm('¿Seguro que deseas eliminar el instrumento con ID ' + id + '?')) {
    return;
  }
  try {
    const respuesta = await fetch(URL_API + '/' + id, { method: 'DELETE' });
    if (!respuesta.ok) {
      mostrarMensaje(await textoDeError(respuesta), 'error');
      return;
    }
    const resultado = await respuesta.json();
    mostrarMensaje(resultado.mensaje);
    if (idEditando === id) {
      limpiarFormulario();
    }
    consultarInstrumentos();
  } catch (error) {
    mostrarMensaje('No se pudo conectar con el servidor', 'error');
  }
}

// Vacía los campos y regresa el formulario al modo registro
function limpiarFormulario() {
  formulario.reset();
  idEditando = null;
  tituloFormulario.textContent = 'Registrar instrumento';
  botonGuardar.textContent = 'Guardar';
}

// Eventos
formulario.addEventListener('submit', (evento) => {
  evento.preventDefault();
  if (idEditando === null) {
    guardarInstrumento();
  } else {
    actualizarInstrumento();
  }
});
document.getElementById('btn-limpiar').addEventListener('click', limpiarFormulario);
document.getElementById('btn-buscar').addEventListener('click', buscarPorId);
document.getElementById('btn-todos').addEventListener('click', consultarInstrumentos);

consultarInstrumentos();
