// Ejecuta las 8 pruebas de la actividad contra el servidor y muestra los resultados.
// Uso:  node pruebas.js                       (servidor local en el puerto 3000)
//       node pruebas.js https://tu-app.onrender.com   (servidor publicado)
const BASE = (process.argv[2] || process.env.BASE_URL || 'http://localhost:3000').replace(/\/$/, '');

let correctas = 0;
let total = 0;

async function peticion(titulo, metodo, ruta, cuerpo, esperado) {
  total++;
  const opciones = { method: metodo, headers: {} };
  if (cuerpo !== undefined) {
    opciones.headers['Content-Type'] = 'application/json';
    opciones.body = JSON.stringify(cuerpo);
  }
  const respuesta = await fetch(BASE + ruta, opciones);
  const datos = await respuesta.json().catch(() => null);
  const bien = respuesta.status === esperado;
  if (bien) correctas++;

  console.log('\n' + (bien ? '✔' : '✘') + ' ' + titulo);
  console.log('  ' + metodo + ' ' + ruta + '  ->  ' + respuesta.status + ' (esperado ' + esperado + ')');
  if (cuerpo !== undefined) console.log('  Enviado:  ' + JSON.stringify(cuerpo));
  console.log('  Respuesta: ' + JSON.stringify(datos));
  return datos;
}

async function main() {
  console.log('Probando el servidor en ' + BASE);

  console.log('\n===== 1. Registrar tres instrumentos diferentes =====');
  const a = await peticion('Registrar guitarra', 'POST', '/instrumentos',
    { nombre: 'Guitarra acústica', categoria: 'Cuerda', marca: 'Yamaha', anio: 2023, cantidad: 8 }, 201);
  await peticion('Registrar piano', 'POST', '/instrumentos',
    { nombre: 'Piano digital', categoria: 'Teclado', marca: 'Casio', anio: 2022, cantidad: 3 }, 201);
  const c = await peticion('Registrar ukelele', 'POST', '/instrumentos',
    { nombre: 'Ukelele soprano', categoria: 'Cuerda', marca: 'Kala', anio: 2024, cantidad: 10 }, 201);

  console.log('\n===== 2. Consultar todos los instrumentos =====');
  await peticion('Consultar todos', 'GET', '/instrumentos', undefined, 200);

  const idA = a && a.instrumento ? a.instrumento.id : 1;
  const idC = c && c.instrumento ? c.instrumento.id : 3;

  console.log('\n===== 3. Buscar un instrumento por su identificador =====');
  await peticion('Buscar por id', 'GET', '/instrumentos/' + idA, undefined, 200);

  console.log('\n===== 4. Modificar el nombre y la cantidad =====');
  await peticion('Actualizar', 'PUT', '/instrumentos/' + idA,
    { nombre: 'Guitarra electroacústica', categoria: 'Cuerda', marca: 'Yamaha', anio: 2023, cantidad: 12 }, 200);
  await peticion('Verificar el cambio', 'GET', '/instrumentos/' + idA, undefined, 200);

  console.log('\n===== 5. Eliminar un instrumento =====');
  await peticion('Eliminar', 'DELETE', '/instrumentos/' + idC, undefined, 200);
  await peticion('Verificar que ya no existe', 'GET', '/instrumentos/' + idC, undefined, 404);

  console.log('\n===== 6. Registrar un instrumento sin nombre =====');
  await peticion('Sin nombre', 'POST', '/instrumentos',
    { categoria: 'Viento', marca: 'Yamaha', anio: 2021, cantidad: 2 }, 400);

  console.log('\n===== 7. Registrar con cantidad negativa =====');
  await peticion('Cantidad negativa', 'POST', '/instrumentos',
    { nombre: 'Flauta', categoria: 'Viento', marca: 'Yamaha', anio: 2021, cantidad: -5 }, 400);

  console.log('\n===== 8. Consultar un identificador inexistente =====');
  await peticion('Id inexistente', 'GET', '/instrumentos/99999', undefined, 404);

  console.log('\n===== Validaciones adicionales =====');
  await peticion('Nombre solo con espacios', 'POST', '/instrumentos',
    { nombre: '   ', categoria: 'Viento', marca: 'Yamaha', anio: 2021, cantidad: 2 }, 400);
  await peticion('Año mayor al actual', 'POST', '/instrumentos',
    { nombre: 'Flauta', categoria: 'Viento', marca: 'Yamaha', anio: 2999, cantidad: 2 }, 400);
  await peticion('Año no entero', 'POST', '/instrumentos',
    { nombre: 'Flauta', categoria: 'Viento', marca: 'Yamaha', anio: 'abc', cantidad: 2 }, 400);

  console.log('\nResultado: ' + correctas + ' de ' + total + ' pruebas con el código HTTP esperado.');
  process.exit(correctas === total ? 0 : 1);
}

main().catch((error) => {
  console.error('\nNo se pudo conectar con el servidor:', error.message);
  process.exit(1);
});
