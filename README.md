# School MAX — Panel Administrativo Web

Plataforma web educativa organizada bajo buenas prácticas de desarrollo frontend (separación de estructura, estilos, scripts y recursos gráficos).

## Estructura del proyecto

```text
stitch_panel_administrativo_web/
├── index.html                      # Portal institucional público (punto de entrada)
├── assets/
│   └── img/
│       └── logo-school-max.jpg     # Logotipo oficial de School MAX
├── css/
│   └── styles.css                  # Estilos globales compartidos (variables, modales, toasts, responsive, impresión)
├── js/
│   ├── tailwind-config.js          # Configuración compartida de diseño Tailwind CSS
│   ├── app.js                      # Núcleo compartido: persistencia localStorage, sesión y módulos habilitados
│   ├── iniciar-sesion.js           # Inicio de sesión y acceso a módulos habilitados
│   ├── recuperar-contrasena.js     # Flujo de recuperación de acceso
│   ├── panel-principal.js          # Cálculo dinámico de KPIs del dashboard
│   ├── usuarios.js                 # CRUD de usuarios
│   ├── matriculas.js               # Flujo secuencial y CRUD de matrículas
│   ├── cursos.js                   # Directorio y CRUD de cursos
│   ├── notas.js                    # Planilla y CRUD de calificaciones por periodo
│   ├── boletines.js                # Boletines de demostración: revisión, publicación e impresión
│   ├── reportes.js                 # Reportes de demostración: filtros, gráficas, CSV e impresión
│   ├── configuracion.js            # Preferencias generales del sistema
│   └── portal-familia.js           # Portal de consulta para estudiantes y acudientes
└── pages/
    ├── iniciar-sesion.html
    ├── recuperar-contrasena.html
    ├── panel-principal.html
    ├── usuarios.html
    ├── matriculas.html
    ├── cursos.html
    ├── notas.html
    ├── boletines.html
    ├── reportes.html
    ├── configuracion.html
    └── portal-familia.html
```

## Uso

1. Abre `index.html` en tu navegador (o sirve la carpeta con un servidor local como Live Server).
2. Haz clic en **Iniciar sesión** para entrar a los módulos habilitados: **Boletines** y **Reportes**.
3. Boletines y reportes usan registros simulados; sus historiales se guardan en `localStorage`. Puedes imprimirlos o guardarlos como PDF desde el diálogo del navegador, y descargar los reportes en CSV. No usar estos datos para decisiones oficiales.
