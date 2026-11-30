/**
 * School MAX — Generación de Boletines (CRUD + Descarga)
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const students = [
      { name: 'Juan Camilo Pérez — Grado 10°A', mat: 4.5, cie: 4.0, len: 4.8, soc: 4.3 },
      { name: 'Andrés Valenzuela — Grado 10°A', mat: 4.2, cie: 4.1, len: 4.4, soc: 4.0 },
      { name: 'Camila Osorio — Grado 10°A', mat: 3.9, cie: 4.2, len: 4.0, soc: 3.8 }
    ];

    let issued = SchoolMax.loadData(SchoolMax.KEYS.BULLETINS, SchoolMax.DEFAULTS.bulletins);

    const select = document.getElementById('bulletin-student');
    const tbody = document.getElementById('bulletins-tbody');
    const toast = document.getElementById('bulletin-toast');

    function persist() {
      SchoolMax.saveData(SchoolMax.KEYS.BULLETINS, issued);
    }

    function nextCode() {
      const maxNum = issued.reduce((max, b) => {
        const m = String(b.code).match(/(\d+)$/);
        return Math.max(max, m ? parseInt(m[1], 10) : 0);
      }, 0);
      return `BOL-2025-${String(maxNum + 1).padStart(3, '0')}`;
    }

    function updateSummary() {
      const s = students[Number(select.value)] || students[0];
      document.getElementById('b-mat').textContent = s.mat.toFixed(1);
      document.getElementById('b-cie').textContent = s.cie.toFixed(1);
      document.getElementById('b-len').textContent = s.len.toFixed(1);
      document.getElementById('b-soc').textContent = s.soc.toFixed(1);
      const avg = ((s.mat + s.cie + s.len + s.soc) / 4).toFixed(2);
      const statusText = Number(avg) >= 3.0 ? 'Aprobado' : 'En recuperación';
      document.getElementById('b-avg').textContent = `${avg} (${statusText})`;
    }

    function renderTable() {
      tbody.innerHTML = '';
      issued.forEach((b, idx) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-surface-container-low';
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${SchoolMax.escapeHtml(b.code)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(b.student)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-primary font-semibold tabular-nums">${SchoolMax.escapeHtml(b.avg)}</td>
          <td class="px-5 py-3.5"><span class="inline-flex px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">${SchoolMax.escapeHtml(b.status)}</span></td>
          <td class="px-5 py-3.5 text-right space-x-3">
            <button type="button" data-del="${idx}" class="font-label text-label-md text-error hover:underline">Anular</button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('[data-del]').forEach((btn) => btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-del'));
        const removed = issued[idx];
        issued.splice(idx, 1);
        persist();
        renderTable();
        if (removed) {
          SchoolMax.showToast(toast, `Boletín ${removed.code} anulado.`, 'info');
        }
      }));
    }

    document.getElementById('btn-generate-bulletin').addEventListener('click', () => {
      const s = students[Number(select.value)] || students[0];
      const studentName = s.name.split(' — ')[0];
      const avg = ((s.mat + s.cie + s.len + s.soc) / 4).toFixed(2);
      const code = nextCode();
      issued.unshift({ code, student: studentName, avg, status: 'Emitido' });
      persist();
      SchoolMax.showToast(toast, `Boletín ${code} generado correctamente para ${studentName}.`, 'success');
      renderTable();
    });

    document.getElementById('btn-download-pdf').addEventListener('click', () => {
      const s = students[Number(select.value)] || students[0];
      const studentName = s.name.split(' — ')[0];
      const avg = ((s.mat + s.cie + s.len + s.soc) / 4).toFixed(2);
      const summary = [
        'BOLETÍN ACADÉMICO — SCHOOL MAX (2025-1)',
        `Estudiante: ${s.name}`,
        'Periodo: Periodo 1',
        '----------------------------------------',
        `Matemáticas: ${s.mat.toFixed(1)}`,
        `Ciencias:    ${s.cie.toFixed(1)}`,
        `Lenguaje:    ${s.len.toFixed(1)}`,
        `Sociales:    ${s.soc.toFixed(1)}`,
        '----------------------------------------',
        `Promedio Ponderado: ${avg} (Aprobado)`
      ].join('\n');

      SchoolMax.downloadFile(
        `boletin-${studentName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.txt`,
        summary
      );
      SchoolMax.showToast(toast, `Boletín de ${studentName} descargado correctamente.`, 'success');
    });

    select.addEventListener('change', updateSummary);
    updateSummary();
    renderTable();
  });
})();
