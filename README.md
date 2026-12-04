# Escuela de Música Armonía – Sistema de gestión de instrumentos

CRUD con Node.js, Express y MySQL. El sitio web de la escuela se sirve desde `public/`
y la página `inventario.html` consume la API con Fetch.

## Estructura

```
escuela-musica-crud/
├── public/
│   ├── index.html, nosotros.html, menu.html, promociones.html, contacto.html
│   ├── inventario.html        <- página del CRUD
│   ├── css/estilos.css
│   └── js/script.js, js/app.js
├── .env                       <- datos de conexión (no se sube a Git)
├── app.js                     <- servidor Express y rutas
├── conexion.js                <- conexión a MySQL (mysql2)
├── validaciones.js            <- reglas de validación del backend
├── database.sql               <- script de creación de la base de datos
├── pruebas.js                 <- ejecuta las 8 pruebas y muestra los resultados
└── package.json
```

## Cómo ejecutarlo en tu computadora

1. Instala Node.js y MySQL (o XAMPP) y enciende MySQL.
2. Crea la base de datos: ejecuta `database.sql` en MySQL Workbench, phpMyAdmin o con
   `mysql -u root -p < database.sql`.
3. Revisa `.env` (usuario y contraseña de tu MySQL).
4. En la carpeta del proyecto:
   ```
   npm install
   npm start
   ```
5. Abre http://localhost:3000/inventario.html
6. Para las evidencias de las pruebas, con el servidor encendido, en otra terminal: `npm run probar`

## API

| Operación | Método | Endpoint | Códigos |
|---|---|---|---|
| Consultar todos | GET | /instrumentos | 200 |
| Consultar uno | GET | /instrumentos/:id | 200, 400, 404 |
| Registrar | POST | /instrumentos | 201, 400 |
| Actualizar | PUT | /instrumentos/:id | 200, 400, 404 |
| Eliminar | DELETE | /instrumentos/:id | 200, 400, 404 |

Cualquier error inesperado responde 500.

## Publicarlo gratis (Render + TiDB Cloud)

Render no ofrece MySQL gratis, así que la base de datos va en otro servicio compatible con MySQL.

1. **Base de datos:** crea un clúster gratuito en TiDB Cloud, ejecuta ahí el contenido de
   `database.sql` (en su consola SQL) y copia host, puerto, usuario, contraseña y nombre de la base de datos.
2. **GitHub:** sube la carpeta del proyecto a un repositorio (el `.gitignore` ya excluye `node_modules` y `.env`).
3. **Render:** New + > Web Service > elige el repositorio. Build Command: `npm install`.
   Start Command: `npm start`. Plan: Free.
4. En *Environment* agrega: `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` y `DB_SSL=true`.
5. Cuando termine el despliegue, abre `https://TU-APP.onrender.com/inventario.html`.
   Con el servicio gratuito, la primera visita después de un rato sin uso puede tardar cerca de un minuto.
6. Puedes correr las pruebas contra la versión publicada: `node pruebas.js https://TU-APP.onrender.com`
