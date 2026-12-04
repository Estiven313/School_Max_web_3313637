/**
 * School MAX — Boletines académicos de demostración
 */
(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const subjects = [
      { key: 'mat', label: 'Matemáticas' },
      { key: 'cie', label: 'Ciencias Naturales' },
      { key: 'len', label: 'Lengua Castellana' },
      { key: 'soc', label: 'Ciencias Sociales' }
    ];
    const students = [
      {
        id: 'EST-2025-042',
        name: 'Juan Camilo Pérez',
        course: '10° Grado - Grupo A',
        grades: {
          '2025-1': { mat: 4.5, cie: 4.0, len: 4.8, soc: 4.3 },
          '2025-2': { mat: 4.6, cie: 4.2, len: 4.7, soc: 4.4 }
        },
        attendance: {
          '2025-1': { present: 92, absences: 3, late: 2 },
          '2025-2': { present: 95, absences: 2, late: 1 }
        },
        comment: 'Participa con entusiasmo y demuestra buenos hábitos de estudio. Se recomienda mantener la constancia en Ciencias Naturales.',
        teacher: 'Prof. Laura Méndez'
      },
      {
        id: 'EST-2025-051',
        name: 'Andrés Valenzuela',
        course: '10° Grado - Grupo A',
        grades: {
          '2025-1': { mat: 4.2, cie: 4.1, len: 4.4, soc: 4.0 },
          '2025-2': { mat: 4.3, cie: 4.2, len: 4.5, soc: 4.1 }
        },
        attendance: {
          '2025-1': { present: 88, absences: 5, late: 4 },
          '2025-2': { present: 91, absences: 4, late: 2 }
        },
        comment: 'Presenta progreso constante. Puede fortalecer la entrega oportuna de actividades.',
        teacher: 'Prof. Laura Méndez'
      },
      {
        id: 'EST-2025-067',
        name: 'Camila Osorio',
        course: '10° Grado - Grupo A',
        grades: {
          '2025-1': { mat: 3.9, cie: 4.2, len: 4.0, soc: 3.8 },
          '2025-2': { mat: 4.1, cie: 4.3, len: 4.2, soc: 3.9 }
        },
        attendance: {
          '2025-1': { present: 95, absences: 2, late: 1 },
          '2025-2': { present: 96, absences: 1, late: 0 }
        },
        comment: 'Mantiene una actitud respetuosa y buena asistencia. Se sugiere reforzar la lectura crítica.',
        teacher: 'Prof. Laura Méndez'
      }
    ];

    const select = document.getElementById('bulletin-student');
    const periodSelect = document.getElementById('bulletin-period');
    const tbody = document.getElementById('bulletins-tbody');
    const toast = document.getElementById('bulletin-toast');
    const printArea = document.getElementById('bulletin-print');
    const activePeriod = String(SchoolMax.getSettings().activePeriod);
    const actor = 'Administrador demo';
    let issued = SchoolMax.loadData(SchoolMax.KEYS.BULLETINS, SchoolMax.DEFAULTS.bulletins);

    if (![...periodSelect.options].some((option) => option.value === activePeriod)) {
      const option = document.createElement('option');
      option.value = activePeriod;
      option.textContent = `${activePeriod} (periodo activo)`;
      periodSelect.appendChild(option);
    }
    periodSelect.value = activePeriod;

    function periodLabel() {
      const match = periodSelect.value.match(/^(\d{4})-(\d+)$/);
      return match ? `Periodo ${match[2]} - ${match[1]}` : periodSelect.value;
    }

    function currentStudent() {
      return students[Number(select.value)] || students[0];
    }

    function gradesFor(student) {
      return student.grades[periodSelect.value] || student.grades['2025-1'];
    }

    function attendanceFor(student) {
      return student.attendance[periodSelect.value] || student.attendance['2025-1'];
    }

    function averageFor(student) {
      const grades = gradesFor(student);
      return subjects.reduce((sum, subject) => sum + grades[subject.key], 0) / subjects.length;
    }

    function formatAverage(value) {
      return (Math.round((value + Number.EPSILON) * 100) / 100).toFixed(2);
    }

    function statusFor(average) {
      return average >= 3 ? 'Aprobado' : 'En recuperación';
    }

    function formatDate(value) {
      if (!value) return '—';
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString('es-CO');
    }

    function persist() {
      SchoolMax.saveData(SchoolMax.KEYS.BULLETINS, issued);
    }

    function nextCode() {
      const periodMatch = periodSelect.value.match(/^(\d{4})-(\d+)$/);
      const year = periodMatch ? periodMatch[1] : '2025';
      const maxNum = issued.reduce((max, bulletin) => {
        const match = String(bulletin.code).match(/(\d+)$/);
        return Math.max(max, match ? parseInt(match[1], 10) : 0);
      }, 0);
      return `BOL-${year}-${String(maxNum + 1).padStart(3, '0')}`;
    }

    function updateSummary() {
      const student = currentStudent();
      const grades = gradesFor(student);
      const attendance = attendanceFor(student);
      subjects.forEach((subject) => {
        document.getElementById(`b-${subject.key}`).textContent = grades[subject.key].toFixed(1);
      });
      const average = averageFor(student);
      document.getElementById('b-avg').textContent = `${formatAverage(average)} (${statusFor(average)})`;
      document.getElementById('b-attendance').textContent = `${attendance.present}%`;
      document.getElementById('b-absences').textContent = String(attendance.absences);
      document.getElementById('b-late').textContent = String(attendance.late);
      document.getElementById('b-comment').textContent = student.comment;
    }

    function renderTable() {
      tbody.innerHTML = '';
      issued.forEach((bulletin) => {
        const row = document.createElement('tr');
        row.className = 'hover:bg-surface-container-low';
        const status = bulletin.status === 'Emitido' ? 'Publicado' : (bulletin.status || 'Publicado');
        const stateClass = status === 'Publicado'
          ? 'bg-success-container text-on-success-container'
          : status === 'Anulado'
            ? 'bg-surface-container-high text-on-surface-variant'
            : status === 'Revisado'
              ? 'bg-secondary-container text-on-secondary-container'
              : 'bg-warning-container text-on-warning-container';
        const actions = status === 'Borrador'
          ? `<button type="button" data-action="review" data-code="${SchoolMax.escapeHtml(bulletin.code)}" class="font-label text-label-md text-primary hover:underline">Marcar revisado</button>
             <button type="button" data-action="annul" data-code="${SchoolMax.escapeHtml(bulletin.code)}" class="font-label text-label-md text-error hover:underline">Anular</button>`
          : status === 'Revisado'
            ? `<button type="button" data-action="publish" data-code="${SchoolMax.escapeHtml(bulletin.code)}" class="font-label text-label-md text-primary hover:underline">Publicar</button>
               <button type="button" data-action="annul" data-code="${SchoolMax.escapeHtml(bulletin.code)}" class="font-label text-label-md text-error hover:underline">Anular</button>`
          : status === 'Publicado'
            ? `<button type="button" data-action="annul" data-code="${SchoolMax.escapeHtml(bulletin.code)}" class="font-label text-label-md text-error hover:underline">Anular</button>`
            : '<span class="font-body text-body-sm text-on-surface-variant">Sin acciones</span>';
        const lastHistory = Array.isArray(bulletin.history) ? bulletin.history[bulletin.history.length - 1] : null;
        const statusMeta = status === 'Publicado' && bulletin.publishedAt
          ? `<br>Publicado por ${SchoolMax.escapeHtml(bulletin.publishedBy || actor)} · ${SchoolMax.escapeHtml(formatDate(bulletin.publishedAt))}`
          : lastHistory && lastHistory.action !== 'Borrador creado'
            ? `<br>${SchoolMax.escapeHtml(lastHistory.action)} por ${SchoolMax.escapeHtml(lastHistory.by || actor)} · ${SchoolMax.escapeHtml(formatDate(lastHistory.at))}`
            : '';

        row.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${SchoolMax.escapeHtml(bulletin.code)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(bulletin.student)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-primary font-semibold tabular-nums">${SchoolMax.escapeHtml(bulletin.avg)}</td>
          <td class="px-5 py-3.5"><span class="inline-flex px-2.5 py-0.5 rounded-full font-label text-label-sm ${stateClass}">${SchoolMax.escapeHtml(status)}</span></td>
          <td class="px-5 py-3.5 font-body text-body-sm text-on-surface-variant">${SchoolMax.escapeHtml(bulletin.generatedBy || actor)}<br>${SchoolMax.escapeHtml(formatDate(bulletin.generatedAt))}${statusMeta}</td>
          <td class="px-5 py-3.5 text-right space-x-3">${actions}</td>
        `;
        tbody.appendChild(row);
      });
    }

    function addHistory(bulletin, action) {
      if (!Array.isArray(bulletin.history)) bulletin.history = [];
      bulletin.history.push({ action, by: actor, at: new Date().toISOString() });
    }

    tbody.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      const bulletin = issued.find((item) => item.code === button.dataset.code);
      if (!bulletin) return;

      if (button.dataset.action === 'annul') {
        if (!global.confirm(`¿Anular el boletín ${bulletin.code}?`)) return;
        bulletin.status = 'Anulado';
        addHistory(bulletin, 'Anulado');
      } else if (button.dataset.action === 'review') {
        bulletin.status = 'Revisado';
        bulletin.reviewedAt = new Date().toISOString();
        bulletin.reviewedBy = actor;
        addHistory(bulletin, 'Revisado');
      } else {
        bulletin.status = 'Publicado';
        bulletin.publishedAt = new Date().toISOString();
        bulletin.publishedBy = actor;
        addHistory(bulletin, 'Publicado');
      }
      persist();
      renderTable();
    });

    document.getElementById('btn-generate-bulletin').addEventListener('click', () => {
      const student = currentStudent();
      const average = averageFor(student);
      const bulletin = {
        code: nextCode(),
        student: student.name,
        studentId: student.id,
        avg: formatAverage(average),
        status: 'Borrador',
        course: student.course,
        period: periodLabel(),
        generatedAt: new Date().toISOString(),
        generatedBy: actor,
        history: [{ action: 'Borrador creado', by: actor, at: new Date().toISOString() }]
      };
      issued.unshift(bulletin);
      persist();
      renderTable();
      SchoolMax.showToast(toast, `Borrador ${bulletin.code} creado. Revisa los datos antes de publicarlo.`, 'success');
    });

    document.getElementById('btn-download-pdf').addEventListener('click', () => {
      const student = currentStudent();
      const average = averageFor(student);
      const grades = gradesFor(student);
      const attendance = attendanceFor(student);
      const escaped = SchoolMax.escapeHtml;
      const gradeRows = subjects.map((subject) => `
        <tr><td>${escaped(subject.label)}</td><td class="number">${grades[subject.key].toFixed(1)}</td></tr>
      `).join('');

      printArea.innerHTML = `
        <header class="document-print-header">
          <img src="../assets/img/logo-school-max.jpg" alt="Logo School MAX">
          <div><h1>INSTITUCIÓN EDUCATIVA SCHOOL MAX</h1><p>Boletín académico · ${escaped(periodLabel())}</p></div>
        </header>
        <p class="demo-stamp">DOCUMENTO DE DEMOSTRACIÓN · DATOS SIMULADOS</p>
        <dl class="document-print-details">
          <div><dt>Estudiante</dt><dd>${escaped(student.name)}</dd></div>
          <div><dt>Código</dt><dd>${escaped(student.id)}</dd></div>
          <div><dt>Grado y grupo</dt><dd>${escaped(student.course)}</dd></div>
          <div><dt>Periodo lectivo</dt><dd>${escaped(periodLabel())}</dd></div>
        </dl>
        <h2>Desempeño académico</h2>
        <table class="document-print-table"><thead><tr><th>Asignatura</th><th>Nota</th></tr></thead><tbody>${gradeRows}</tbody>
          <tfoot><tr><th>Promedio general</th><th>${formatAverage(average)} · ${statusFor(average)}</th></tr></tfoot>
        </table>
        <h2>Asistencia y convivencia</h2>
        <p>Asistencia: ${attendance.present}% · Ausencias: ${attendance.absences} · Tardanzas: ${attendance.late}</p>
        <p><strong>Observación:</strong> ${escaped(student.comment)}</p>
        <p><strong>Director(a) de grupo:</strong> ${escaped(student.teacher)}</p>
        <footer class="document-print-footer">
          <span>Generado el ${escaped(new Date().toLocaleString('es-CO'))} por ${escaped(actor)}.</span>
          <span>Información ficticia para demostración; no constituye un documento oficial.</span>
        </footer>
        <div class="signature-row"><span>Firma del director(a) de grupo</span><span>Firma del acudiente</span></div>
      `;
      document.body.classList.add('print-bulletin');
      global.print();
    });

    global.addEventListener('afterprint', () => {
      document.body.classList.remove('print-bulletin');
      printArea.innerHTML = '';
    });

    select.addEventListener('change', updateSummary);
    periodSelect.addEventListener('change', updateSummary);
    updateSummary();
    renderTable();
  });
})(window);
