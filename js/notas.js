/**
 * School MAX — Planilla de Calificaciones (CRUD por periodo)
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const gradesByPeriod = SchoolMax.loadData(SchoolMax.KEYS.GRADES, SchoolMax.DEFAULTS.grades);

    const tbody = document.getElementById('grades-tbody');
    const emptyEl = document.getElementById('grades-empty');
    const searchInput = document.getElementById('search-grade-student');
    const periodSelect = document.getElementById('select-period');
    const modal = document.getElementById('grade-modal');
    const toast = document.getElementById('grades-toast');

    function persist() {
      SchoolMax.saveData(SchoolMax.KEYS.GRADES, gradesByPeriod);
    }

    function currentPeriodList() {
      const period = periodSelect.value;
      if (!Array.isArray(gradesByPeriod[period])) {
        gradesByPeriod[period] = [];
      }
      return gradesByPeriod[period];
    }

    function calcFinal(g) {
      return (g.n1 * 0.3 + g.n2 * 0.3 + g.ex * 0.4).toFixed(2);
    }

    function render() {
      const q = searchInput.value.trim().toLowerCase();
      const grades = currentPeriodList();
      tbody.innerHTML = '';
      let visibleCount = 0;

      grades.forEach((g, idx) => {
        if (q && !g.student.toLowerCase().includes(q)) return;
        visibleCount += 1;
        const fin = Number(calcFinal(g));
        const finClass = fin >= 4.0 ? 'text-primary font-bold' : fin >= 3.0 ? 'text-on-surface font-semibold' : 'text-error font-bold';
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-surface-container-low';
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(g.student)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface-variant tabular-nums">${g.n1.toFixed(1)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface-variant tabular-nums">${g.n2.toFixed(1)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface-variant tabular-nums">${g.ex.toFixed(1)}</td>
          <td class="px-5 py-3.5 font-body text-body-md tabular-nums ${finClass}">${fin.toFixed(2)}</td>
          <td class="px-5 py-3.5 text-right space-x-3">
            <button type="button" data-edit="${idx}" class="font-label text-label-md text-primary hover:underline">Editar</button>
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
        const g = currentPeriodList()[idx];
        if (!g) return;
        document.getElementById('grade-modal-title').textContent = 'Editar calificación';
        document.getElementById('edit-grade-idx').value = idx;
        document.getElementById('input-grade-student').value = g.student;
        document.getElementById('input-grade-n1').value = g.n1;
        document.getElementById('input-grade-n2').value = g.n2;
        document.getElementById('input-grade-ex').value = g.ex;
        modal.showModal();
      }));

      tbody.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-del'));
        const list = currentPeriodList();
        const removed = list[idx];
        list.splice(idx, 1);
        persist();
        render();
        if (removed) {
          SchoolMax.showToast(toast, `Calificación de ${removed.student} eliminada.`, 'info');
        }
      }));
    }

    document.getElementById('btn-add-grade').addEventListener('click', () => {
      document.getElementById('grade-modal-title').textContent = 'Registrar calificación';
      document.getElementById('edit-grade-idx').value = '';
      document.getElementById('grade-form').reset();
      modal.showModal();
    });

    document.getElementById('close-grade-modal').addEventListener('click', () => modal.close());
    document.getElementById('cancel-grade-modal').addEventListener('click', () => modal.close());

    document.getElementById('grade-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const idx = document.getElementById('edit-grade-idx').value;
      const item = {
        student: document.getElementById('input-grade-student').value.trim(),
        n1: Number(document.getElementById('input-grade-n1').value),
        n2: Number(document.getElementById('input-grade-n2').value),
        ex: Number(document.getElementById('input-grade-ex').value)
      };

      const list = currentPeriodList();
      if (idx !== '') {
        list[Number(idx)] = item;
        SchoolMax.showToast(toast, `Calificación de ${item.student} actualizada.`, 'success');
      } else {
        list.push(item);
        SchoolMax.showToast(toast, `Calificación de ${item.student} registrada en ${periodSelect.value}.`, 'success');
      }
      persist();
      modal.close();
      render();
    });

    searchInput.addEventListener('input', render);
    periodSelect.addEventListener('change', render);
    render();
  });
})();
