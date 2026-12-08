# Manual de mantenimiento y operación (DevOps Lite)

Este manual permite al personal técnico operar y mantener SpillTheStats y facilita
la continuidad del proyecto por parte de otros ingenieros. Describe la arquitectura
actual; no presupone autenticación de usuarios, integración continua ni procesos
automáticos de despliegue que el repositorio no tenga configurados. Los cambios
legales o regulatorios deben revisarse con asesoría competente: este documento es
una guía técnica, no asesoría legal.

> **Aviso de uso de IA:** Este documento se generó con asistencia de GitHub
> Copilot, fue revisado y editado por las personas encargas del proyecto para 
> contrastar su contenido con el estado actual del repositorio y garantizar su
> calidad y veracidad.

## 1. Stack tecnológico y justificación

| Herramienta | Uso y justificación |
| --- | --- |
| React 19 y TypeScript | Interfaz por componentes y contratos tipados compartidos entre frontend y API. TypeScript reduce errores al evolucionar el modelo de análisis. |
| Vite 8 | Servidor de desarrollo rápido y empaquetado estático del frontend. |
| Bootstrap 5 y CSS del proyecto | Utilidades responsivas junto con estilos propios para conservar la identidad visual y las opciones de accesibilidad existentes. |
| Vercel Functions | API serverless en `api/`, desplegada junto al frontend y compatible con el enrutamiento del proyecto. Evita administrar servidores persistentes para las rutas actuales. |
| Riot Games API | Fuente de Riot ID, cuenta y partidas para el servidor LAN. Las claves y los límites de uso son responsabilidad de la API y su configuración, no del navegador. |
| Supabase (PostgreSQL) | Persistencia de análisis compactos y partidas elegibles como JSONB. RLS está habilitado; la aplicación accede desde el backend con una clave de servicio. |
| Data Dragon | Datos estáticos de campeones, objetos, runas y parches. Las instantáneas generadas se conservan en `api/_data/` para que la API pueda servir recomendaciones sin depender de una descarga en cada solicitud. |
| npm, `tsx` y Oxlint | npm administra dependencias mediante `package-lock.json`; `tsx` ejecuta pruebas Node/TypeScript; Oxlint aplica las reglas de lint configuradas. |

La arquitectura mantiene las credenciales fuera del cliente y separa el contrato
de la API en `shared/analysis.types.ts`. Esta combinación es suficiente para el
alcance actual y deja que el equipo actualice cada capa sin introducir servicios
adicionales que aún no son necesarios.

## 2. Mapa técnico

- `src/`: aplicación React, páginas, componentes, accesibilidad y estilos.
- `shared/analysis.types.ts`: tipos de solicitudes, respuestas y errores compartidos.
- `api/analysis.ts`: `GET` obtiene un análisis guardado y `POST` lo calcula;
  `POST` acepta `remake: true` para recalcular tras el período de espera.
- `api/health.ts`: `GET /api/health` informa el estado básico y el parche de los
  datos estáticos.
- `api/_lib/`: integración Riot, parseo y validación de Riot ID, estadísticas,
  recomendaciones, configuración, errores y acceso a Supabase.
- `api/_data/`: instantáneas generadas y ajustes editables de campeones y runas.
- `scripts/build-static-data.ts`: actualización de datos de Data Dragon.
- `supabase/schema.sql`: esquema de persistencia (`public.analyses`).
- `tests/` y `api/_lib/*.test.ts`: pruebas del frontend y del backend.
- `vercel.json`: duración máxima de la función de análisis y fallback de rutas del
  frontend a `index.html`.

El backend actual procesa cuentas LAN, consulta partidas Ranked Solo/Duo, genera
etiquetas y recomendaciones y guarda el resultado compacto. No crea cuentas
propias ni conserva los payloads completos de Riot. Antes de cambiar el tratamiento
o la retención de datos, la persona responsable debe confirmar estas propiedades.

## 3. Preparación y validación local

Requisitos: Node.js 20 o posterior, npm, una cuenta/proyecto de Vercel para
ejecutar la API local y credenciales de Riot y Supabase para probar flujos que las
necesiten.

Desde `spillthestats/`:

```sh
npm ci
```

Para ejecutar solo el frontend, se utiliza `npm run dev`. Para ejecutar las
funciones API junto con la aplicación, se utiliza `vercel dev`; Vite por sí solo
no ejecuta `api/`. Las variables de entorno se configuran en `.env.local` (el
archivo no debe subirse al repositorio):

```text
RIOT_API_KEY=
SUPABASE_URL=
SUPABASE_SERVICE_ROLE_KEY=
DDRAGON_LOCALE=en_US
COOLDOWN_SECONDS=30
MATCH_COUNT=20
```

La clave Riot y la clave `service_role` de Supabase son secretos de servidor:
no deben tener prefijo `VITE_`, exponerse en el navegador, añadirse a logs ni
compartirse en tickets. En despliegues, deben configurarse en el almacén de
variables protegidas del proyecto Vercel. El archivo `.env.local` debe mantenerse
fuera de Git.

Antes de integrar un cambio, la persona responsable debe ejecutar los controles:

```sh
npm run build:data
npm run test:frontend
npm run test:backend
npx tsc -b
npx tsc -p api --noEmit
npm run lint
npm run build
```

`npm run build` ejecuta `prebuild`, que genera datos antes de compilar el
frontend. Si Data Dragon no está disponible, el generador conserva los datos
existentes; compruebe el resultado antes de publicar. Las pruebas deben ejecutarse
sin credenciales reales siempre que sea posible; las pruebas de integración que
llamen servicios externos deben usar cuentas y entornos autorizados.

## 4. Operación, despliegue y recuperación

### Comprobación operativa

1. Se debe verificar que el despliegue responde en `GET /api/health` y que el
   parche devuelto es el esperado.
2. Se debe probar el flujo de análisis en un entorno autorizado y comprobar la
   respuesta de `/api/analysis`, los mensajes de error y la persistencia.
3. Ante fallos, se debe determinar si provienen de configuración, límites o
   disponibilidad de Riot, Supabase, datos estáticos o código. La API registra
   errores de persistencia y errores no controlados en los logs de funciones.
4. No se deben registrar Riot IDs completos, PUUID, credenciales, claves ni
   respuestas privadas en incidencias públicas. Cuando sea suficiente, se deben
   utilizar identificadores de despliegue y códigos de error.

### Entrega de cambios

1. Se debe crear una rama de trabajo y mantener el cambio enfocado.
2. Las pruebas y los tipos compartidos deben actualizarse junto con el
   comportamiento afectado. Para cambios de esquema, se debe incluir una
   migración revisable y un plan de compatibilidad/recuperación; los datos de
   producción no deben modificarse manualmente sin copia de seguridad y
   autorización.
3. Antes de abrir un pull request, se deben ejecutar todos los controles de la
   sección anterior y revisar el diff y los datos generados.
4. El despliegue debe realizarse primero en el entorno de revisión/staging
   configurado para el proyecto. Se deben validar `/api/health`, el análisis y
   las rutas cambiadas; luego, la promoción a producción debe seguir los permisos
   del equipo.
5. Si la versión causa errores, se debe detener la promoción y volver a desplegar
   la última versión estable desde el historial de despliegues de Vercel. Si hubo
   cambios de base de datos, la reversión de la migración debe evaluarse por
   separado: un rollback de frontend no revierte datos automáticamente.

El repositorio no incluye actualmente un workflow de CI en `.github/workflows/`.
Hasta que se configure uno, quien proponga un cambio debe ejecutar y reportar los
comandos anteriores; no se debe asumir que un pull request ya pasó validaciones
automáticas.

## 5. Actualización de tecnología y datos

- **Dependencias:** antes de actualizar, se deben revisar los cambios y avisos de
  seguridad; `package.json` y `package-lock.json` deben actualizarse en el mismo
  cambio. La verificación debe incluir `npm ci`, las pruebas, el type-check, lint
  y build. Las actualizaciones mayores no deben aplicarse automáticamente en
  producción.
- **Node y herramientas de build:** se debe confirmar la compatibilidad con Vercel
  Functions, Vite y TypeScript, actualizar la versión de Node documentada y probar
  tanto la API como el frontend.
- **Riot API:** antes de cambiar la integración o región, se deben revisar la
  documentación, las políticas, los límites y los endpoints oficiales. El acceso
  debe mantenerse en el servidor; los cambios de contrato deben incluir manejo
  de errores y pruebas, y validarse con credenciales autorizadas.
- **Data Dragon:** se debe ejecutar `npm run build:data` e inspeccionar el parche
  y los cambios en `api/_data/`; también se deben revisar las plantillas/overrides
  locales para preservar ajustes intencionales.
- **Supabase:** los cambios de `supabase/schema.sql` deben versionarse y revisarse
  como migraciones compatibles. Los permisos RLS y las consultas del backend
  deben verificarse antes y después de aplicarlos.

## 6. Cambios legales o regulatorios

Si cambian leyes, reglamentos, términos de Riot, políticas de privacidad o
requisitos de protección de datos:

1. Se debe registrar la jurisdicción, el requisito, la fecha efectiva, los sistemas
   y los datos afectados. La interpretación debe solicitarse a asesoría
   legal/compliance; las obligaciones no deben inferirse únicamente del código.
2. Se debe inventariar el flujo de datos vigente: Riot ID, PUUID, partidas
   elegibles, resultados guardados en Supabase, región LAN, logs y
   proveedores/subprocesadores. Las personas responsables deben confirmar la
   ubicación, el acceso, la retención y la eliminación.
3. Las personas responsables deben definir y aprobar los cambios necesarios en
   avisos de privacidad, consentimiento, retención/borrado, acceso de usuarios,
   controles de seguridad y contratos con proveedores. La decisión y su fecha
   deben quedar documentadas.
4. Los requisitos aprobados deben convertirse en tickets y cambios concretos.
   Según corresponda, deben actualizarse tipos, validaciones, API,
   esquema/migraciones, controles de acceso, interfaz y documentación. Se deben
   minimizar los datos y evitar el almacenamiento de campos innecesarios.
5. Se deben añadir pruebas que demuestren el comportamiento requerido; las
   migraciones y el borrado deben probarse en un entorno no productivo. También
   se deben revisar permisos, secretos, logs y dependencias.
6. El despliegue debe contar con aprobación; el requisito debe validarse en
   producción sin exponer datos personales y los registros de revisión deben
   conservarse. Si no puede cumplirse antes de la fecha efectiva, se debe escalar
   al responsable legal/producto para decidir una mitigación o la suspensión de
   la función afectada.

La retención no debe cambiarse ni deben eliminarse datos de producción hasta que
la persona responsable de datos/legal confirme el alcance, el procedimiento y las
obligaciones de respaldo.

## 7. Cómo continuar una mejora funcional

1. Se debe localizar la página/componente en `src/`, el endpoint en `api/` y los
   contratos en `shared/analysis.types.ts`; antes de modificar el flujo, se debe
   trazar de extremo a extremo.
2. Se deben aclarar los criterios de aceptación, la accesibilidad, los estados de
   carga/error y si el cambio requiere persistencia o una migración.
3. La lógica debe implementarse en el servidor cuando utilice secretos o
   Riot/Supabase; el cliente debe mantenerse sin claves y deben reutilizarse los
   contratos/helpers existentes.
4. Se deben añadir pruebas focalizadas en `tests/` o junto al módulo de
   `api/_lib/`. Se deben mantener las etiquetas de accesibilidad, la navegación
   por teclado y las preferencias del panel de accesibilidad.
5. Este manual debe actualizarse cuando cambien la operación, los datos, la
   arquitectura o la recuperación; `BACKEND_README.md` debe actualizarse cuando
   cambien la configuración o la API de backend.
6. Se debe seguir el proceso de entrega de cambios de la sección 4 y comunicar
   explícitamente las limitaciones pendientes (por ejemplo, integraciones
   externas no verificadas).

## 8. Referencias de mantenimiento

- Configuración y API de backend: [`BACKEND_README.md`](./BACKEND_README.md).
- Contratos de la API: [`shared/analysis.types.ts`](./shared/analysis.types.ts).
- Esquema de persistencia: [`supabase/schema.sql`](./supabase/schema.sql).
- Reglas de configuración de Vercel: [`vercel.json`](./vercel.json).
- Políticas oficiales: se debe consultar la documentación vigente de [Riot Games API](https://developer.riotgames.com/)
  y de [Vercel](https://vercel.com/docs) antes de cambios operativos.
