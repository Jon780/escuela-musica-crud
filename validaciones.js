// Reglas de validación del backend (las mismas que se revisan en el frontend)

function esEnteroValido(valor) {
  if (typeof valor === 'number') return Number.isInteger(valor);
  if (typeof valor === 'string') return /^-?\d+$/.test(valor.trim());
  return false;
}

function estaVacio(valor) {
  return valor === undefined || valor === null || String(valor).trim() === '';
}

// Devuelve { errores: [...], datos: {...limpios} }
function validarInstrumento(entrada, anioActual = new Date().getFullYear()) {
  const errores = [];
  const datos = {};
  const body = entrada && typeof entrada === 'object' ? entrada : {};

  const textos = [
    ['nombre', 'El nombre', 150],
    ['categoria', 'La categoría', 100],
    ['marca', 'La marca', 100]
  ];

  for (const [campo, etiqueta, maximo] of textos) {
    const valor = body[campo];
    if (typeof valor !== 'string' || valor.trim() === '') {
      errores.push(`${etiqueta} es obligatorio y no puede contener solo espacios`);
    } else if (valor.trim().length > maximo) {
      errores.push(`${etiqueta} no puede tener más de ${maximo} caracteres`);
    } else {
      datos[campo] = valor.trim();
    }
  }

  if (estaVacio(body.anio)) {
    errores.push('El año es obligatorio');
  } else if (!esEnteroValido(body.anio)) {
    errores.push('El año debe ser un número entero válido');
  } else {
    const anio = Number(body.anio);
    if (anio < 1) {
      errores.push('El año debe ser mayor que cero');
    } else if (anio > anioActual) {
      errores.push(`El año no puede ser mayor al año actual (${anioActual})`);
    } else {
      datos.anio = anio;
    }
  }

  if (estaVacio(body.cantidad)) {
    errores.push('La cantidad es obligatoria');
  } else if (!esEnteroValido(body.cantidad)) {
    errores.push('La cantidad debe ser un número entero');
  } else {
    const cantidad = Number(body.cantidad);
    if (cantidad < 0) {
      errores.push('La cantidad debe ser mayor o igual a cero');
    } else if (cantidad > 2147483647) {
      errores.push('La cantidad es demasiado grande');
    } else {
      datos.cantidad = cantidad;
    }
  }

  return { errores, datos };
}

// Valida el id que llega en la URL (/instrumentos/:id). Devuelve número o null.
function validarId(texto) {
  if (!/^\d+$/.test(String(texto))) return null;
  const id = Number(texto);
  return id > 0 && id <= 2147483647 ? id : null;
}

module.exports = { validarInstrumento, validarId };
