/**
 * School MAX — Directorio de Cursos (CRUD)
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    let courses = SchoolMax.loadData(SchoolMax.KEYS.COURSES, SchoolMax.DEFAULTS.courses);

    const tbody = document.getElementById('courses-tbody');
    const emptyEl = document.getElementById('courses-empty');
    const searchInput = document.getElementById('search-courses');
    const modal = document.getElementById('course-modal');
    const toast = document.getElementById('courses-toast');

    function persist() {
      SchoolMax.saveData(SchoolMax.KEYS.COURSES, courses);
    }

    function render() {
      const q = searchInput.value.trim().toLowerCase();
      tbody.innerHTML = '';
      let visibleCount = 0;

      courses.forEach((c, idx) => {
        if (q && !c.name.toLowerCase().includes(q) && !c.teacher.toLowerCase().includes(q)) return;
        visibleCount += 1;
        const full = c.enrolled >= c.cap;
        const badge = full ? 'bg-warning-container text-on-warning-container' : 'bg-primary-container text-on-primary-container';
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-surface-container-low';
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(c.name)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface-variant">${SchoolMax.escapeHtml(c.teacher)}</td>
          <td class="px-5 py-3.5"><span class="inline-flex px-2.5 py-0.5 rounded-full ${badge} font-label text-label-sm tabular-nums">${c.enrolled} / ${c.cap}</span></td>
          <td class="px-5 py-3.5 text-right space-x-3">
            <button type="button" data-edit="${idx}" class="font-label text-label-md text-primary hover:underline">Editar / Asignar</button>
            <button type="button" data-del="${idx}" class="font-label text-label-md text-error hover:underline">Eliminar</button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      if (emptyEl) {
        emptyEl.classList.toggle('hidden', visibleCount > 0);
      }

      tbody.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-edit'));
        const c = courses[idx];
        if (!c) return;
        document.getElementById('course-modal-title').textContent = 'Editar curso y asignaciones';
        document.getElementById('edit-course-idx').value = idx;
        document.getElementById('input-course-name').value = c.name;
        document.getElementById('input-course-teacher').value = c.teacher;
        document.getElementById('input-course-enrolled').value = c.enrolled;
        document.getElementById('input-course-cap').value = c.cap;
        modal.showModal();
      }));

      tbody.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-del'));
        const removed = courses[idx];
        courses.splice(idx, 1);
        persist();
        render();
        if (removed) {
          SchoolMax.showToast(toast, `Curso "${removed.name}" eliminado.`, 'info');
        }
      }));
    }

    document.getElementById('btn-create-course').addEventListener('click', () => {
      document.getElementById('course-modal-title').textContent = 'Crear curso';
      document.getElementById('edit-course-idx').value = '';
      document.getElementById('course-form').reset();
      modal.showModal();
    });

    document.getElementById('close-course-modal').addEventListener('click', () => modal.close());
    document.getElementById('cancel-course-modal').addEventListener('click', () => modal.close());

    document.getElementById('course-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const idx = document.getElementById('edit-course-idx').value;
      const enrolled = Number(document.getElementById('input-course-enrolled').value);
      const cap = Number(document.getElementById('input-course-cap').value);

      if (enrolled > cap) {
        SchoolMax.showToast(toast, 'El número de inscritos no puede superar el cupo máximo.', 'warning');
        return;
      }

      const item = {
        name: document.getElementById('input-course-name').value.trim(),
        teacher: document.getElementById('input-course-teacher').value.trim(),
        enrolled,
        cap
      };

      if (idx !== '') {
        courses[Number(idx)] = item;
        SchoolMax.showToast(toast, `Curso "${item.name}" actualizado.`, 'success');
      } else {
        courses.push(item);
        SchoolMax.showToast(toast, `Curso "${item.name}" creado correctamente.`, 'success');
      }
      persist();
      modal.close();
      render();
    });

    searchInput.addEventListener('input', render);
    render();
  });
})();
