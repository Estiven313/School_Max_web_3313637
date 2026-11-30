/**
 * School MAX — Gestión de Matrículas (CRUD y flujo secuencial)
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    let enrollments = SchoolMax.loadData(SchoolMax.KEYS.ENROLLMENTS, SchoolMax.DEFAULTS.enrollments);
    const knownCandidates = [
      { code: 'EST-2025-089', name: 'Juan Camilo Pérez', grade: '9° Grado', status: 'Promovido' },
      { code: 'EST-2025-042', name: 'Andrés Valenzuela', grade: '9° Grado', status: 'Promovido' },
      { code: 'EST-2025-051', name: 'Camila Osorio', grade: '9° Grado', status: 'Promovido' },
      { code: 'EST-2025-067', name: 'Diego Cárdenas', grade: '10° Grado', status: 'Promovido' }
    ];

    const tbody = document.getElementById('enroll-tbody');
    const countEl = document.getElementById('enroll-count');
    const modal = document.getElementById('edit-enroll-modal');
    const toast = document.getElementById('enroll-toast');
    const searchInput = document.getElementById('enroll-search');

    function persist() {
      SchoolMax.saveData(SchoolMax.KEYS.ENROLLMENTS, enrollments);
    }

    function findStudent() {
      const val = searchInput.value.trim();
      if (!val) {
        SchoolMax.showToast(toast, 'Ingresa un código o nombre de estudiante para buscar.', 'warning');
        return;
      }

      const lower = val.toLowerCase();
      const users = SchoolMax.loadData(SchoolMax.KEYS.USERS, SchoolMax.DEFAULTS.users);
      const fromKnown = knownCandidates.find(
        (s) => s.code.toLowerCase() === lower || s.name.toLowerCase().includes(lower)
      );
      const fromUsers = users.find(
        (u) => u.role === 'Estudiante' && (u.id === val || u.name.toLowerCase().includes(lower) || u.doc.toLowerCase().includes(lower))
      );

      if (fromKnown) {
        document.getElementById('prev-name').textContent = fromKnown.name;
        document.getElementById('prev-code').textContent = fromKnown.code;
        document.getElementById('prev-grade').textContent = fromKnown.grade;
        SchoolMax.showToast(toast, `Estudiante encontrado: ${fromKnown.name}.`, 'info');
      } else if (fromUsers) {
        document.getElementById('prev-name').textContent = fromUsers.name;
        document.getElementById('prev-code').textContent = `EST-2025-${fromUsers.id}`;
        document.getElementById('prev-grade').textContent = '9° Grado';
        SchoolMax.showToast(toast, `Estudiante encontrado en directorio: ${fromUsers.name}.`, 'info');
      } else {
        document.getElementById('prev-code').textContent = val.toUpperCase();
        SchoolMax.showToast(toast, `Código ${val.toUpperCase()} cargado en vista previa.`, 'info');
      }
    }

    function render() {
      tbody.innerHTML = '';
      countEl.textContent = `${enrollments.length} matrícula${enrollments.length === 1 ? '' : 's'} registrada${enrollments.length === 1 ? '' : 's'}`;

      enrollments.forEach((item) => {
        const badge = item.status === 'Matriculado'
          ? 'bg-success-container text-on-success-container'
          : item.status === 'Pendiente pago'
            ? 'bg-warning-container text-on-warning-container'
            : 'bg-error-container text-on-error-container';
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-surface-container-low';
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${SchoolMax.escapeHtml(item.code)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(item.name)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface-variant">${SchoolMax.escapeHtml(item.course)}</td>
          <td class="px-5 py-3.5"><span class="inline-flex px-2.5 py-0.5 rounded-full ${badge} font-label text-label-sm">${SchoolMax.escapeHtml(item.status)}</span></td>
          <td class="px-5 py-3.5 text-right space-x-3">
            <button type="button" data-edit="${SchoolMax.escapeHtml(item.code)}" class="font-label text-label-md text-primary hover:underline">Editar</button>
            <button type="button" data-del="${SchoolMax.escapeHtml(item.code)}" class="font-label text-label-md text-error hover:underline">Eliminar</button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
        const item = enrollments.find((x) => x.code === b.getAttribute('data-edit'));
        if (!item) return;
        document.getElementById('edit-enroll-code').value = item.code;
        document.getElementById('edit-enroll-student').textContent = `${item.name} (${item.code})`;
        document.getElementById('edit-enroll-course').value = item.course;
        document.getElementById('edit-enroll-status').value = item.status;
        modal.showModal();
      }));

      tbody.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
        const code = b.getAttribute('data-del');
        enrollments = enrollments.filter((x) => x.code !== code);
        persist();
        render();
        SchoolMax.showToast(toast, `Matrícula ${code} eliminada.`, 'info');
      }));
    }

    document.getElementById('btn-find-student').addEventListener('click', findStudent);
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        findStudent();
      }
    });

    document.getElementById('enroll-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('prev-code').textContent.trim();
      const name = document.getElementById('prev-name').textContent.trim();
      const courseRaw = document.getElementById('enroll-course').value.replace('Curso: ', '');
      const existing = enrollments.findIndex((x) => x.code === code);
      if (existing >= 0) {
        enrollments[existing].course = courseRaw;
        enrollments[existing].status = 'Matriculado';
        SchoolMax.showToast(toast, `Matrícula de ${name} (${code}) actualizada en ${courseRaw}.`, 'success');
      } else {
        enrollments.unshift({ code, name, course: courseRaw, status: 'Matriculado' });
        SchoolMax.showToast(toast, `Matrícula de ${name} (${code}) registrada en ${courseRaw}.`, 'success');
      }
      persist();
      render();
    });

    document.getElementById('close-edit-enroll').addEventListener('click', () => modal.close());
    document.getElementById('cancel-edit-enroll').addEventListener('click', () => modal.close());
    document.getElementById('edit-enroll-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('edit-enroll-code').value;
      const course = document.getElementById('edit-enroll-course').value;
      const status = document.getElementById('edit-enroll-status').value;
      enrollments = enrollments.map((x) => (x.code === code ? { ...x, course, status } : x));
      persist();
      modal.close();
      render();
      SchoolMax.showToast(toast, `Matrícula ${code} actualizada correctamente.`, 'success');
    });

    render();
  });
})();
