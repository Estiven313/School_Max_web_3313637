/**
 * School MAX — Núcleo compartido de estado, persistencia y utilidades UI
 */
(function (global) {
  'use strict';

  const STORAGE_KEYS = {
    USERS: 'schoolmax_users_v1',
    ENROLLMENTS: 'schoolmax_enrollments_v1',
    COURSES: 'schoolmax_courses_v1',
    GRADES: 'schoolmax_grades_v1',
    BULLETINS: 'schoolmax_bulletins_v1',
    REPORTS: 'schoolmax_reports_v1',
    SETTINGS: 'schoolmax_settings_v1',
    SESSION: 'schoolmax_session_v1',
    REMEMBERED_USER: 'schoolmax_remembered_user_v1',
    THEME: 'schoolmax_theme_v1'
  };

  const DEFAULT_DATA = {
    users: [
      { id: '001', name: 'Carlos Gómez R.', doc: '1014258963 · c.gomez@institucion.edu.co', role: 'Estudiante', status: 'Activo' },
      { id: '002', name: 'Elena Morales V.', doc: '52841920 · e.morales@institucion.edu.co', role: 'Profesor', status: 'Activo' },
      { id: '003', name: 'Mateo Herrera D.', doc: '1015369852 · m.herrera@institucion.edu.co', role: 'Estudiante', status: 'Activo' },
      { id: '004', name: 'Patricia Alarcón', doc: '39741258 · p.alarcon@institucion.edu.co', role: 'Administrador', status: 'Activo' }
    ],
    enrollments: [
      { code: 'EST-2025-042', name: 'Andrés Valenzuela', course: '10° Grado - Grupo A (Jornada Mañana)', status: 'Matriculado' },
      { code: 'EST-2025-051', name: 'Camila Osorio', course: '10° Grado - Grupo A (Jornada Mañana)', status: 'Matriculado' },
      { code: 'EST-2025-067', name: 'Diego Cárdenas', course: '11° Grado - Grupo A (Jornada Mañana)', status: 'Matriculado' }
    ],
    courses: [
      { name: 'Matemáticas 10°A', teacher: 'Prof. Ramiro Silva', enrolled: 32, cap: 35 },
      { name: 'Ciencias Naturales 9°B', teacher: 'Prof. Sandra Restrepo', enrolled: 30, cap: 30 },
      { name: 'Lengua Castellana 11°A', teacher: 'Prof. Fernando Celis', enrolled: 28, cap: 32 },
      { name: 'Física Cuántica 11°B', teacher: 'Prof. Arturo Duarte', enrolled: 25, cap: 30 }
    ],
    grades: {
      'Periodo 1 (2025)': [
        { student: 'Andrés Valenzuela', n1: 4.5, n2: 4.0, ex: 4.2 },
        { student: 'Camila Osorio', n1: 3.8, n2: 4.2, ex: 3.9 },
        { student: 'Diego Cárdenas', n1: 4.8, n2: 5.0, ex: 4.7 }
      ],
      'Periodo 2 (2025)': [
        { student: 'Andrés Valenzuela', n1: 4.3, n2: 4.4, ex: 4.5 },
        { student: 'Camila Osorio', n1: 4.0, n2: 4.1, ex: 4.2 },
        { student: 'Diego Cárdenas', n1: 4.6, n2: 4.8, ex: 4.9 }
      ],
      'Periodo 3 (2025)': [
        { student: 'Andrés Valenzuela', n1: 4.4, n2: 4.6, ex: 4.5 },
        { student: 'Camila Osorio', n1: 4.2, n2: 4.3, ex: 4.4 },
        { student: 'Diego Cárdenas', n1: 4.9, n2: 4.7, ex: 4.8 }
      ]
    },
    bulletins: [
      { code: 'BOL-2025-001', student: 'Juan Camilo Pérez', avg: '4.40', status: 'Emitido' },
      { code: 'BOL-2025-002', student: 'Andrés Valenzuela', avg: '4.18', status: 'Emitido' }
    ],
    reports: [
      { id: 'REP-01', title: 'Reporte de Rendimiento Académico Consolidado', filter: 'Todos los grados · Periodo 1 - 2025' },
      { id: 'REP-02', title: 'Reporte de Cobertura y Matrículas', filter: '10° Grado - Grupo A · Periodo 1 - 2025' }
    ],
    settings: { activePeriod: '2025-1' }
  };

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadData(key, fallback) {
    try {
      const raw = global.localStorage.getItem(key);
      if (!raw) return clone(fallback);
      return JSON.parse(raw);
    } catch (_err) {
      return clone(fallback);
    }
  }

  function saveData(key, value) {
    try {
      global.localStorage.setItem(key, JSON.stringify(value));
    } catch (_err) {
      // Ignorar errores de cuota/modo privado sin romper la UI
    }
  }

  function escapeHtml(text) {
    return String(text ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(target, message, variant = 'success', autoHideMs = 4500) {
    const el = typeof target === 'string' ? document.getElementById(target) : target;
    if (!el) return;

    const variantClasses = {
      success: 'bg-success-container text-on-success-container',
      error: 'bg-error-container text-on-error-container',
      warning: 'bg-warning-container text-on-warning-container',
      info: 'bg-secondary-container text-on-secondary-container'
    };

    el.className = `rounded p-3 font-body text-body-sm toast-visible ${variantClasses[variant] || variantClasses.success}`;
    el.textContent = message;
    el.classList.remove('hidden');

    if (el._toastTimer) {
      clearTimeout(el._toastTimer);
    }
    if (autoHideMs > 0) {
      el._toastTimer = setTimeout(() => {
        el.classList.add('hidden');
      }, autoHideMs);
    }
  }

  function downloadFile(filename, content, mimeType = 'text/plain;charset=utf-8') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getSession() {
    try {
      const raw = global.sessionStorage.getItem(STORAGE_KEYS.SESSION);
      return raw ? JSON.parse(raw) : null;
    } catch (_err) {
      return null;
    }
  }

  function setSession(sessionObj) {
    try {
      global.sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(sessionObj));
    } catch (_err) {
      // Ignorar si sessionStorage no está disponible
    }
  }

  function clearSession() {
    try {
      global.sessionStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch (_err) {
      // Ignorar
    }
  }

  function getSettings() {
    const savedSettings = loadData(STORAGE_KEYS.SETTINGS, DEFAULT_DATA.settings);
    return savedSettings && typeof savedSettings === 'object'
      ? { ...DEFAULT_DATA.settings, ...savedSettings }
      : clone(DEFAULT_DATA.settings);
  }

  function setSettings(settings) {
    saveData(STORAGE_KEYS.SETTINGS, settings);
    document.querySelectorAll('[data-active-period]').forEach((el) => {
      el.textContent = settings.activePeriod;
    });
  }

  function getTheme() {
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    try {
      global.localStorage.setItem(STORAGE_KEYS.THEME, isDark ? 'dark' : 'light');
    } catch (_err) {
      // Ignorar si localStorage no está disponible
    }
    syncThemeButtons();
  }

  function toggleTheme() {
    applyTheme(getTheme() === 'dark' ? 'light' : 'dark');
  }

  function syncThemeButtons() {
    const isDark = getTheme() === 'dark';
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      const icon = btn.querySelector('[data-theme-icon]');
      const label = btn.querySelector('[data-theme-label]');
      if (icon) {
        icon.textContent = isDark ? 'light_mode' : 'dark_mode';
      }
      if (label) {
        label.textContent = isDark ? 'Claro' : 'Oscuro';
      }
      btn.setAttribute('aria-pressed', isDark ? 'true' : 'false');
      btn.setAttribute('aria-label', isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
      btn.setAttribute('title', isDark ? 'Cambiar a tema claro' : 'Cambiar a tema oscuro');
    });
  }

  function initShell() {
    const pageName = global.location.pathname.split('/').pop().toLowerCase();
    const appPages = global.location.pathname.toLowerCase().includes('/pages/');
    const availablePages = ['boletines.html', 'reportes.html', 'iniciar-sesion.html', 'recuperar-contrasena.html'];

    if (appPages && !availablePages.includes(pageName)) {
      global.location.replace('boletines.html');
    }

    const settings = getSettings();
    document.querySelectorAll('[data-active-period]').forEach((el) => {
      el.textContent = settings.activePeriod;
    });

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.addEventListener('click', toggleTheme);
    });
    syncThemeButtons();

    global.addEventListener('storage', (e) => {
      if (e.key === STORAGE_KEYS.THEME && (e.newValue === 'dark' || e.newValue === 'light')) {
        document.documentElement.classList.toggle('dark', e.newValue === 'dark');
        syncThemeButtons();
      }
    });

    const sidebar = document.querySelector('.app-sidebar');
    const menuBtn = document.getElementById('mobile-menu-btn');
    const backdrop = document.getElementById('sidebar-backdrop');

    if (sidebar && menuBtn && backdrop) {
      const isMobile = () => global.matchMedia('(max-width: 1023px)').matches;
      const updateMenuButton = (expanded) => {
        menuBtn.setAttribute('aria-expanded', expanded ? 'true' : 'false');
        menuBtn.setAttribute('aria-label', expanded ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
        const icon = menuBtn.querySelector('.material-symbols-outlined');
        if (icon) icon.textContent = expanded ? 'close' : 'menu';
      };

      const closeMenu = () => {
        sidebar.classList.remove('is-open');
        sidebar.classList.remove('is-collapsed');
        backdrop.classList.add('hidden');
        updateMenuButton(false);
      };

      const openMenu = () => {
        if (isMobile()) {
          sidebar.classList.add('is-open');
          backdrop.classList.remove('hidden');
        } else {
          sidebar.classList.remove('is-collapsed');
        }
        updateMenuButton(true);
      };

      updateMenuButton(!isMobile());
      menuBtn.addEventListener('click', () => {
        const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
        if (!isExpanded) {
          openMenu();
        } else if (isMobile()) {
          closeMenu();
        } else {
          sidebar.classList.add('is-collapsed');
          updateMenuButton(false);
        }
      });

      backdrop.addEventListener('click', closeMenu);
      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && sidebar.classList.contains('is-open')) closeMenu();
      });
      sidebar.querySelectorAll('nav a').forEach((link) => {
        link.addEventListener('click', () => {
          if (isMobile()) closeMenu();
        });
      });

      global.addEventListener('resize', () => {
        if (!isMobile()) {
          sidebar.classList.remove('is-open');
          backdrop.classList.add('hidden');
          updateMenuButton(!sidebar.classList.contains('is-collapsed'));
        } else {
          sidebar.classList.remove('is-collapsed');
          updateMenuButton(sidebar.classList.contains('is-open'));
        }
      });
    }

    const session = getSession();
    const roleBadge = document.getElementById('header-role-badge');
    if (session && roleBadge) {
      const roleLabel = session.role === 'familia' ? 'Acudiente' : 'Administrador';
      roleBadge.textContent = session.user ? `Rol: ${roleLabel} · ${session.user}` : `Rol: ${roleLabel}`;
    }

    document.querySelectorAll('[data-logout]').forEach((el) => {
      el.addEventListener('click', () => {
        clearSession();
      });
    });
  }

  document.addEventListener('DOMContentLoaded', initShell);

  global.SchoolMax = {
    KEYS: STORAGE_KEYS,
    DEFAULTS: DEFAULT_DATA,
    loadData,
    saveData,
    escapeHtml,
    showToast,
    downloadFile,
    getSession,
    setSession,
    clearSession,
    getSettings,
    setSettings,
    getTheme,
    setTheme: applyTheme,
    toggleTheme
  };
})(window);
