# StreamFlix · versión Noir

Recomendador de películas y series con inteligencia artificial, hecho en Java 17 sin frameworks.
Esta versión mantiene todo el sistema (IA, cuentas, perfiles, comentarios, encuestas, pruebas)
y cambia por completo la presentación: diseño negro carbón con acento ámbar, pantalla de carga
con un muro 3D de portadas y un carrusel 3D de recomendaciones en el inicio.

Cuenta de ejemplo: **demo2025** / **Demo2025x**

## Qué cambió en esta versión

| Antes | Ahora |
|---|---|
| Entrada con video animado y música | Muro 3D de portadas (three.js) detrás del logo, sin sonido |
| Diseño de colores pastel con degradados | Diseño Noir: negro, gris carbón y un solo acento ámbar |
| Logo de letras de colores | Logo propio (`1-codigo/web/img/logo.svg`) |
| Banner fijo en el inicio | Carrusel 3D con inclinación que muestra las recomendaciones de la IA |
| Efectos de sonido en botones y avisos | Sin sonidos |
| Portadas y video desde un servicio en la nube | Todo sale de la carpeta `web`, funciona sin internet |
| Catálogo en el orden original (IDs 1, 2, 3...) | Mismos pósters reales, pero el catálogo está reordenado: cada título tiene otro ID y otra posición |
| Paneles planos | Efecto vidrio: menú, paneles y tarjetas translúcidos con desenfoque |
| Nombres de los usuarios de ejemplo | Nombres nuevos elegidos al azar (personas ficticias) |

Los dos componentes nuevos (pantalla de carga y carrusel) vienen de código propio:
el carrusel se pasó de React + TypeScript a JavaScript puro para que el proyecto siga sin
necesitar compilador web.

## Avance (capturas)

Capturas de la versión actual, tomadas con la cuenta de ejemplo.

| Pantalla de carga (muro 3D) | Ingresar |
|---|---|
| ![Pantalla de carga](capturas/01-entrada.png) | ![Ingresar](capturas/02-ingresar.png) |
| **Elegir perfil** | **Inicio con carrusel 3D** |
| ![Perfiles](capturas/03-perfiles.png) | ![Inicio](capturas/04-inicio.png) |
| **Filas de recomendaciones** | **Detalle de un título** |
| ![Filas](capturas/05-inicio-filas.png) | ![Película](capturas/06-pelicula.png) |
| **Buscar** | **Mis gustos** |
| ![Buscar](capturas/07-buscar.png) | ![Gustos](capturas/08-gustos.png) |
| **Cómo funciona la IA** | **Crear cuenta** |
| ![IA](capturas/09-ia.png) | ![Registro](capturas/10-registro.png) |

En celular:

<p>
  <img src="capturas/11-celular-inicio.png" width="260" alt="Inicio en celular">
  <img src="capturas/12-celular-pelicula.png" width="260" alt="Película en celular">
</p>

## Qué hace la IA (sin cambios)

- **Filtrado colaborativo:** busca perfiles con gustos parecidos (por usuarios y por películas).
- **Filtrado por contenido:** compara géneros, tipo y clasificación.
- **Árbol de decisión y factorización de matrices:** predicen cuántas estrellas le darías a cada título.
- **Recursividad:** ordenamiento merge sort y el árbol de decisión se construyen de forma recursiva.
- **Validación cruzada (5 partes):** compara cada técnica con el sistema actual (más populares).
- **Análisis de comentarios:** lee si un comentario es positivo o negativo.
- **Aprendizaje continuo:** con cada calificación nueva se vuelve a medir y mejora.

## Abrir en tu PC

1. Instala **Java 17** (o más nuevo) y **MySQL 8.4**.
2. En MySQL Workbench ejecuta, en este orden:
   `2-base-de-datos/1-crear-tablas.sql` y luego `2-base-de-datos/2-datos-ejemplo.sql`.
3. Doble clic en `iniciar.bat`. La primera vez crea `1-codigo/configuracion/conexion.properties`
   a partir del ejemplo y te pide que pongas ahí tu contraseña de MySQL (línea `clave=`).
4. Vuelve a abrir `iniciar.bat`. Se abre `http://localhost:8095`.

Si sale un error de conexión, revisa que el servicio **MySQL84** esté encendido
(Windows → "Servicios") y que la contraseña en `conexion.properties` sea la correcta.

## Carpetas

- `1-codigo/java`: servidor en Java 17 y toda la IA.
- `1-codigo/web`: la página (HTML, CSS, JS, portadas, logo y three.js en `vendor/`).
- `2-base-de-datos`: tablas y datos de ejemplo para MySQL; `nube-postgres` tiene lo mismo para PostgreSQL.
- `3-pruebas/resultados`: resultados de las pruebas de la IA.
- `capturas`: imágenes del avance que se muestran en este README.

## Créditos

- Base del sistema (servidor Java, IA y base de datos): proyecto StreamFlix original de otro estudiante.
- Pantalla de carga 3D y carrusel 3D: código propio, adaptado.
- three.js (licencia MIT, ver `1-codigo/web/vendor/three-LICENSE.txt`).
- Portadas: pertenecen a sus estudios; se usan solo como muestra en un trabajo educativo.
