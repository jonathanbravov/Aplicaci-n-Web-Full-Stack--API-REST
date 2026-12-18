# AutoGestión – Sistema de gestión de vehículos

Aplicación web que permite registrar, consultar, actualizar y eliminar vehículos mediante una API REST. Utiliza HTML, CSS y JavaScript en el frontend, Python y FastAPI en el backend, y MySQL como base de datos. Docker Compose administra los tres contenedores y Docker Volume conserva los datos.

## 1. Estructura del proyecto

```text
GestionVehiculos/
├── backend/
│   ├── main.py              # Endpoints de la API REST
│   ├── conexion.py          # Conexión con MySQL
│   ├── modelos.py           # Modelos y validaciones
│   ├── catalogo.json        # Marcas, modelos y colores
│   ├── requirements.txt     # Dependencias de Python
│   ├── Dockerfile           # Imagen del backend
│   └── .dockerignore
├── frontend/
│   ├── index.html           # Interfaz del sistema
│   ├── estilos.css          # Estilos de la interfaz
│   ├── script.js            # CRUD mediante Fetch y DOM
│   └── Dockerfile           # Imagen del frontend con Nginx
├── database/
│   └── ProyectoWebVehiculos.sql  # Estructura y datos iniciales
├── postman/
│   └── API REST - Gestion de Vehiculos.postman_collection.json
├── docker-compose.yml       # Configuración de los tres servicios
├── .env.example             # Plantilla de variables de entorno
├── .env                     # Configuración local (se crea al instalar)
├── .gitignore
└── README.md
```

## 2. Requisitos

- Docker Desktop instalado y en ejecución, o Docker Engine con Docker Compose v2.
- Conexión a Internet para descargar las imágenes y dependencias durante la primera construcción.
- Puertos locales 5500 y 8000 disponibles; también el 2006 si se utiliza MySQL Workbench.

No es necesario instalar Python, FastAPI, MySQL ni Nginx por separado. El sistema está configurado para ejecutarse localmente en el equipo que utiliza Docker.

## 3. Construcción y primera ejecución

Descomprimir el proyecto y abrir una terminal en la carpeta que contiene `docker-compose.yml`. Ejecutar los siguientes comandos en PowerShell:

```powershell
Copy-Item .env.example .env
```

En Linux o macOS, utilizar `cp .env.example .env` en su lugar. Este paso se realiza una sola vez. Las credenciales de la plantilla son de ejemplo para uso local; pueden ajustarse antes de inicializar MySQL. Mantener `MYSQL_DATABASE=gestion_vehiculos`.

```bash
docker compose config --quiet
docker compose up -d --build --wait
docker compose ps
docker volume ls
```

Docker Compose construye las imágenes del frontend y backend, descarga MySQL, crea los contenedores, la red interna y el volumen `autogestion_mysql_datos`. El backend espera a que MySQL esté disponible. En la primera inicialización se ejecuta el archivo SQL, que crea la tabla `vehiculo` e inserta cinco registros de ejemplo.

### Acceso al sistema

| Servicio | Dirección |
|---|---|
| Frontend | http://localhost:5500 |
| API REST | http://localhost:8000/vehiculos |
| Documentación Swagger | http://localhost:8000/docs |
| Catálogo | http://localhost:8000/catalogo |

## 4. Contenedores y almacenamiento

| Servicio | Contenedor | Puerto |
|---|---|---|
| Frontend (Nginx) | `autogestion-frontend-1` | 5500 → 80 |
| Backend (FastAPI) | `autogestion-backend-1` | 8000 → 8000 |
| Base de datos (MySQL) | `autogestion-db-1` | 3306 interno; 2006 → 3306 para Workbench |

El backend se conecta a MySQL mediante `db:3306` en la red interna de Docker Compose. El volumen `autogestion_mysql_datos` almacena las tablas y registros en `/var/lib/mysql`, independientemente del ciclo de vida del contenedor.

### Conexión opcional con MySQL Workbench

La versión actual utilizada localmente publica el puerto 2006. Si el archivo Compose aún no contiene este mapeo, agregarlo dentro del servicio `db`, conservando el resto de la configuración:

```yaml
    ports:
      - "127.0.0.1:2006:3306"
```

Guardar y ejecutar `docker compose up -d --wait` para aplicar el cambio. El puerto 2006 debe estar libre; si está ocupado por el antiguo contenedor MySQL, detenerlo sin eliminarlo.

Crear una conexión Standard (TCP/IP) en Workbench con host `127.0.0.1`, puerto `2006`, usuario y contraseña definidos en `MYSQL_USER` y `MYSQL_PASSWORD` del archivo `.env`, y esquema `gestion_vehiculos`.

```sql
USE gestion_vehiculos;
SELECT * FROM vehiculo;
```

## 5. Eliminar y recrear contenedores sin perder datos

Para comprobar la persistencia, registrar un vehículo nuevo desde el frontend y verificar que aparece en el listado. Después ejecutar:

```bash
docker compose down
docker compose ps -a
docker volume ls
```

Los contenedores y la red se eliminan, pero el volumen `autogestion_mysql_datos` debe seguir existiendo. Para recrear el sistema:

```bash
docker compose up -d --wait
docker compose ps
```

Ingresar nuevamente a http://localhost:5500 y verificar que el vehículo registrado permanece. MySQL reutiliza el volumen existente y no vuelve a ejecutar el SQL de inicialización.

**Importante:** no ejecutar `docker compose down -v` ni eliminar el volumen si se desea conservar la información. Mantener el mismo nombre de proyecto, volumen y credenciales al recrear los contenedores. No es necesario volver a crear el archivo `.env`.

## 6. Comandos de uso habitual

| Comando | Función |
|---|---|
| `docker compose up -d --wait` | Crear o iniciar los servicios |
| `docker compose up -d --build --wait` | Reconstruir y ejecutar tras modificar el código |
| `docker compose stop` | Detener los contenedores sin eliminarlos |
| `docker compose down` | Eliminar contenedores y red, conservando el volumen |
| `docker compose ps` | Consultar el estado de los servicios |
| `docker volume ls` | Listar los volúmenes |
| `docker compose logs --tail=100` | Consultar mensajes y errores de los servicios |

## 7. Ejecución en otro equipo

Entregar la carpeta completa, incluida la plantilla `.env.example`, los Dockerfile, el archivo Compose y el SQL. La otra persona deberá seguir los pasos de la primera ejecución. No compartir el `.env` con credenciales reales.

El volumen es local a cada equipo: una instalación nueva contiene los cinco registros iniciales del SQL, no los vehículos registrados posteriormente en otra computadora. Para trasladar esos datos se necesita exportar e importar un respaldo SQL.
