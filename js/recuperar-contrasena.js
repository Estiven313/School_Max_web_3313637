/**
 * School MAX — Lógica de Recuperación de Contraseña
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('recovery-form');
    const emailInput = document.getElementById('recovery-email');
    const errorBox = document.getElementById('recovery-error');
    const successBox = document.getElementById('recovery-success');
    const sentTarget = document.getElementById('sent-target');

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      const val = emailInput.value.trim();
      if (!val) {
        if (errorBox) {
          errorBox.textContent = 'Por favor ingresa tu correo institucional, usuario o número de documento.';
          errorBox.classList.remove('hidden');
        }
        emailInput.focus();
        return;
      }

      if (errorBox) {
        errorBox.classList.add('hidden');
      }
      sentTarget.textContent = val;
      form.classList.add('hidden');
      successBox.classList.remove('hidden');
    });
  });
})();
