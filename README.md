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
│   ├── app.js                      # Núcleo compartido: persistencia localStorage, sesión, toasts, navegación móvil
│   ├── iniciar-sesion.js           # Autenticación y redirección por rol
│   ├── recuperar-contrasena.js     # Flujo de recuperación de acceso
│   ├── panel-principal.js          # Cálculo dinámico de KPIs del dashboard
│   ├── usuarios.js                 # CRUD de usuarios
│   ├── matriculas.js               # Flujo secuencial y CRUD de matrículas
│   ├── cursos.js                   # Directorio y CRUD de cursos
│   ├── notas.js                    # Planilla y CRUD de calificaciones por periodo
│   ├── boletines.js                # Generación y descarga de boletines
│   ├── reportes.js                 # Generación y exportación CSV de informes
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
2. Haz clic en **Iniciar sesión** para acceder como **Administrador / Docente** (`pages/panel-principal.html`) o **Estudiante / Acudiente** (`pages/portal-familia.html`).
3. Todos los módulos CRUD persisten cambios en `localStorage`.
