/**
 * School MAX — Preferencias generales del sistema
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const form = document.getElementById('settings-form');
    const periodInput = document.getElementById('active-period');
    const toast = document.getElementById('settings-toast');
    const settings = SchoolMax.getSettings();

    if (Array.from(periodInput.options).some((option) => option.value === settings.activePeriod)) {
      periodInput.value = settings.activePeriod;
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      SchoolMax.setSettings({ ...settings, activePeriod: periodInput.value });
      settings.activePeriod = periodInput.value;
      SchoolMax.showToast(toast, 'La configuración se guardó correctamente.', 'success');
    });
  });
})();
