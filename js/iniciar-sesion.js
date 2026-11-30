/**
 * School MAX — Lógica de Inicio de Sesión
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const toggleBtn = document.getElementById('toggle-password');
    const pwdInput = document.getElementById('login-password');
    const userInput = document.getElementById('login-user');
    const rememberCheck = document.getElementById('login-remember');
    const form = document.getElementById('login-form');
    const alertBox = document.getElementById('login-alert');
    const roleSelect = document.getElementById('login-role');

    try {
      const remembered = localStorage.getItem(SchoolMax.KEYS.REMEMBERED_USER);
      if (remembered) {
        userInput.value = remembered;
      }
    } catch (_err) {
      // Ignorar
    }

    roleSelect.addEventListener('change', function () {
      if (roleSelect.value === 'familia' && userInput.value === 'admin.general') {
        userInput.value = 'acudiente.perez';
      } else if (roleSelect.value === 'admin' && userInput.value === 'acudiente.perez') {
        userInput.value = 'admin.general';
      }
    });

    toggleBtn.addEventListener('click', function () {
      const isPwd = pwdInput.type === 'password';
      pwdInput.type = isPwd ? 'text' : 'password';
      const icon = toggleBtn.querySelector('span');
      if (icon) {
        icon.textContent = isPwd ? 'visibility_off' : 'visibility';
      }
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const user = userInput.value.trim();
      const pwd = pwdInput.value.trim();

      if (!user || !pwd) {
        alertBox.textContent = 'Por favor ingresa tu usuario y contraseña para continuar.';
        alertBox.classList.remove('hidden');
        return;
      }

      alertBox.classList.add('hidden');
      try {
        if (rememberCheck && rememberCheck.checked) {
          localStorage.setItem(SchoolMax.KEYS.REMEMBERED_USER, user);
        } else {
          localStorage.removeItem(SchoolMax.KEYS.REMEMBERED_USER);
        }
      } catch (_err) {
        // Ignorar
      }

      SchoolMax.setSession({
        user,
        role: roleSelect.value,
        loggedInAt: new Date().toISOString()
      });

      window.location.href = roleSelect.value === 'familia'
        ? 'portal-familia.html'
        : 'panel-principal.html';
    });
  });
})();
