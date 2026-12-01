/**
 * School MAX — Generación de Boletines
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const gradesByPeriod = SchoolMax.loadData(SchoolMax.KEYS.GRADES, SchoolMax.DEFAULTS.grades);
    const enrollments = SchoolMax.loadData(SchoolMax.KEYS.ENROLLMENTS, SchoolMax.DEFAULTS.enrollments);
    const settings = SchoolMax.getSettings();
    const periodMatch = String(settings.activePeriod).match(/^(\d{4})-(\d+)$/);
    const periodKey = periodMatch
      ? `Periodo ${periodMatch[2]} (${periodMatch[1]})`
      : Object.keys(gradesByPeriod)[0];
    const students = Array.isArray(gradesByPeriod[periodKey])
      ? gradesByPeriod[periodKey].map((grade) => {
        const enrollment = enrollments.find((item) => item.name === grade.student);
        const finalGrade = grade.n1 * 0.3 + grade.n2 * 0.3 + grade.ex * 0.4;
        return {
          name: grade.student,
          course: enrollment ? enrollment.course : 'Curso no registrado',
          n1: Number(grade.n1),
          n2: Number(grade.n2),
          exam: Number(grade.ex),
          finalGrade
        };
      })
      : [];

    const select = document.getElementById('bulletin-student');
    const tbody = document.getElementById('bulletins-tbody');
    const toast = document.getElementById('bulletin-toast');
    const printArea = document.getElementById('bulletin-print-area');
    const generateButton = document.getElementById('btn-generate-bulletin');
    const printButton = document.getElementById('btn-download-pdf');
    let activeBulletins = SchoolMax.loadData(SchoolMax.KEYS.BULLETINS, SchoolMax.DEFAULTS.bulletins);

    function persist() {
      SchoolMax.saveData(SchoolMax.KEYS.BULLETINS, activeBulletins);
    }

    function selectedStudent() {
      return students[Number(select.value)] || null;
    }

    function nextCode() {
      const year = periodMatch ? periodMatch[1] : '2025';
      const maxNum = activeBulletins.reduce((max, bulletin) => {
        const match = String(bulletin.code).match(/(\d+)$/);
        return Math.max(max, match ? parseInt(match[1], 10) : 0);
      }, 0);
      return `BOL-${year}-${String(maxNum + 1).padStart(3, '0')}`;
    }

    function updateSummary() {
      const student = selectedStudent();
      document.getElementById('bulletin-period').textContent = periodKey || 'Periodo no definido';
      const fields = [
        ['b-mat', student && student.n1],
        ['b-cie', student && student.n2],
        ['b-len', student && student.exam],
        ['b-soc', student && student.finalGrade]
      ];

      fields.forEach(([id, value]) => {
        document.getElementById(id).textContent = Number.isFinite(value) ? value.toFixed(1) : '—';
      });

      if (student) {
        const status = student.finalGrade >= 3 ? 'Aprobado' : 'En recuperación';
        document.getElementById('b-avg').textContent = `${student.finalGrade.toFixed(2)} (${status})`;
      } else {
        document.getElementById('b-avg').textContent = 'Sin calificaciones disponibles';
      }

      generateButton.disabled = !student;
      printButton.disabled = !student;
      generateButton.classList.toggle('opacity-50', !student);
      printButton.classList.toggle('opacity-50', !student);
    }

    function renderTable() {
      tbody.innerHTML = '';
      activeBulletins.forEach((bulletin, index) => {
        const tr = document.createElement('tr');
        const statusClass = bulletin.status === 'Emitido'
          ? 'bg-success-container text-on-success-container'
          : 'bg-warning-container text-on-warning-container';
        tr.className = 'hover:bg-surface-container-low';
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${SchoolMax.escapeHtml(bulletin.code)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(bulletin.student)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-primary font-semibold tabular-nums">${SchoolMax.escapeHtml(bulletin.avg)}</td>
          <td class="px-5 py-3.5"><span class="inline-flex px-2.5 py-0.5 rounded-full ${statusClass} font-label text-label-sm">${SchoolMax.escapeHtml(bulletin.status)}</span></td>
          <td class="px-5 py-3.5 text-right space-x-3">
            <button type="button" data-del="${index}" class="font-label text-label-md text-error hover:underline">Anular</button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('[data-del]').forEach((button) => {
        button.addEventListener('click', () => {
          const index = Number(button.getAttribute('data-del'));
          const [removed] = activeBulletins.splice(index, 1);
          persist();
          renderTable();
          if (removed) {
            SchoolMax.showToast(toast, `Boletín ${removed.code} anulado.`, 'info');
          }
        });
      });
    }

    function bulletinMarkup(student) {
      const status = student.finalGrade >= 3 ? 'Aprobado' : 'En recuperación';
      return `
        <h1>Boletín académico</h1>
        <p><strong>Institución:</strong> SCHOOL MAX</p>
        <p><strong>Estudiante:</strong> ${SchoolMax.escapeHtml(student.name)}</p>
        <p><strong>Curso:</strong> ${SchoolMax.escapeHtml(student.course)}</p>
        <p><strong>Periodo:</strong> ${SchoolMax.escapeHtml(periodKey)}</p>
        <table>
          <thead><tr><th>Nota 1</th><th>Nota 2</th><th>Examen</th><th>Nota final</th></tr></thead>
          <tbody><tr>
            <td>${student.n1.toFixed(1)}</td>
            <td>${student.n2.toFixed(1)}</td>
            <td>${student.exam.toFixed(1)}</td>
            <td>${student.finalGrade.toFixed(2)}</td>
          </tr></tbody>
        </table>
        <p><strong>Resultado:</strong> ${status}</p>
        <p class="print-note">Generado desde el sistema académico School MAX.</p>
      `;
    }

    students.forEach((student, index) => {
      const option = document.createElement('option');
      option.value = String(index);
      option.textContent = `${student.name} — ${student.course}`;
      select.appendChild(option);
    });

    if (!students.length) {
      const option = document.createElement('option');
      option.value = '';
      option.textContent = `No hay calificaciones en ${periodKey || 'el periodo activo'}`;
      select.appendChild(option);
      SchoolMax.showToast(toast, 'No hay calificaciones guardadas para generar boletines en el periodo activo.', 'warning', 0);
    }

    generateButton.addEventListener('click', () => {
      const student = selectedStudent();
      if (!student) return;

      const code = nextCode();
      activeBulletins.unshift({
        code,
        student: student.name,
        avg: student.finalGrade.toFixed(2),
        status: student.finalGrade >= 3 ? 'Emitido' : 'En recuperación',
        period: periodKey
      });
      persist();
      renderTable();
      SchoolMax.showToast(toast, `Boletín ${code} generado para ${student.name}.`, 'success');
    });

    printButton.addEventListener('click', () => {
      const student = selectedStudent();
      if (!student) return;
      printArea.innerHTML = bulletinMarkup(student);
      globalThis.print();
    });

    select.addEventListener('change', updateSummary);
    updateSummary();
    renderTable();
  });
})();
