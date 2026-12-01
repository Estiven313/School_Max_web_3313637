/**
 * School MAX — Informes y Reportes
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    let reports = SchoolMax.loadData(SchoolMax.KEYS.REPORTS, SchoolMax.DEFAULTS.reports);
    const gradesByPeriod = SchoolMax.loadData(SchoolMax.KEYS.GRADES, SchoolMax.DEFAULTS.grades);
    const enrollments = SchoolMax.loadData(SchoolMax.KEYS.ENROLLMENTS, SchoolMax.DEFAULTS.enrollments);
    const tbody = document.getElementById('reports-tbody');
    const typeSelect = document.getElementById('report-type');
    const courseSelect = document.getElementById('report-course');
    const periodSelect = document.getElementById('report-period');
    const toast = document.getElementById('reports-toast');
    const countLabel = document.getElementById('report-records-count');
    const barIds = ['bar-bajo', 'bar-basico', 'bar-alto', 'bar-superior'];
    const labelIds = ['label-bajo', 'label-basico', 'label-alto', 'label-superior'];
    const columnIds = ['bar-column-bajo', 'bar-column-basico', 'bar-column-alto', 'bar-column-superior'];

    function persist() {
      SchoolMax.saveData(SchoolMax.KEYS.REPORTS, reports);
    }

    function nextReportId() {
      const maxNum = reports.reduce((max, report) => {
        const match = String(report.id).match(/(\d+)$/);
        return Math.max(max, match ? parseInt(match[1], 10) : 0);
      }, 0);
      return `REP-${String(maxNum + 1).padStart(2, '0')}`;
    }

    function periodKey(period) {
      const match = String(period).match(/Periodo\s+(\d+)\s*-\s*(\d{4})/i);
      return match ? `Periodo ${match[1]} (${match[2]})` : period;
    }

    function matchesCourse(studentName, selectedCourse) {
      if (selectedCourse === 'Todos los grados') return true;
      const enrollment = enrollments.find((item) => item.name === studentName);
      return Boolean(enrollment && enrollment.course.startsWith(selectedCourse));
    }

    function buildReportData(title, course, period) {
      if (title === 'Reporte de Cobertura y Matrículas') {
        const rows = enrollments
          .filter((enrollment) => course === 'Todos los grados' || enrollment.course.startsWith(course))
          .map((enrollment) => ({
            Código: enrollment.code,
            Estudiante: enrollment.name,
            Curso: enrollment.course,
            Estado: enrollment.status
          }));
        return {
          columns: ['Código', 'Estudiante', 'Curso', 'Estado'],
          rows,
          labels: ['Matriculado', 'Pendiente pago', 'Retirado', 'Otros'],
          groups: rows.map((row) => {
            if (row.Estado === 'Matriculado') return 0;
            if (row.Estado === 'Pendiente pago') return 1;
            if (row.Estado === 'Retirado') return 2;
            return 3;
          })
        };
      }

      const records = Array.isArray(gradesByPeriod[periodKey(period)])
        ? gradesByPeriod[periodKey(period)]
        : [];
      const rows = records
        .filter((grade) => matchesCourse(grade.student, course))
        .map((grade) => {
          const finalGrade = grade.n1 * 0.3 + grade.n2 * 0.3 + grade.ex * 0.4;
          const enrollment = enrollments.find((item) => item.name === grade.student);
          return {
            Estudiante: grade.student,
            Curso: enrollment ? enrollment.course : 'Curso no registrado',
            'Nota 1': Number(grade.n1).toFixed(1),
            'Nota 2': Number(grade.n2).toFixed(1),
            Examen: Number(grade.ex).toFixed(1),
            'Nota final': finalGrade.toFixed(2),
            Resultado: finalGrade >= 3 ? 'Aprobado' : 'En recuperación'
          };
        });

      return {
        columns: ['Estudiante', 'Curso', 'Nota 1', 'Nota 2', 'Examen', 'Nota final', 'Resultado'],
        rows,
        labels: ['Bajo', 'Básico', 'Alto', 'Superior'],
        groups: rows.map((row) => {
          const grade = Number(row['Nota final']);
          if (grade < 3) return 0;
          if (grade < 4) return 1;
          if (grade < 4.6) return 2;
          return 3;
        })
      };
    }

    function updatePreview() {
      const report = buildReportData(typeSelect.value, courseSelect.value, periodSelect.value);
      const counts = [0, 0, 0, 0];
      report.groups.forEach((group) => { counts[group] += 1; });

      countLabel.textContent = `${report.rows.length} ${typeSelect.value === 'Reporte de Cobertura y Matrículas' ? 'matrícula(s)' : 'estudiante(s)'}`;
      barIds.forEach((id, index) => {
        const percentage = report.rows.length ? Math.round((counts[index] / report.rows.length) * 100) : 0;
        document.getElementById(id).textContent = `${percentage}%`;
        document.getElementById(labelIds[index]).textContent = report.labels[index];
        document.getElementById(columnIds[index]).style.height = `${Math.max(8, Math.round(112 * percentage / 100))}px`;
      });
    }

    function escapeCsv(value) {
      return `"${String(value ?? '').replace(/"/g, '""')}"`;
    }

    function exportReportCsv(report) {
      const data = Array.isArray(report.rows)
        ? { columns: report.columns, rows: report.rows }
        : (function () {
          const filters = String(report.filter).split(' · ');
          return buildReportData(report.title, filters[0] || 'Todos los grados', filters[1] || periodSelect.value);
        })();
      const columns = Array.isArray(data.columns) && data.columns.length
        ? data.columns
        : (data.rows[0] ? Object.keys(data.rows[0]) : ['Sin datos']);
      const csv = [
        columns.map(escapeCsv).join(','),
        ...data.rows.map((row) => columns.map((column) => escapeCsv(row[column])).join(','))
      ].join('\r\n');
      const filename = `informe-${report.id.toLowerCase()}.csv`;

      SchoolMax.downloadFile(filename, `\uFEFF${csv}`, 'text/csv;charset=utf-8');
      SchoolMax.showToast(toast, `Informe ${report.id} exportado en CSV.`, 'success');
    }

    function render() {
      tbody.innerHTML = '';
      if (!reports.length) {
        const tr = document.createElement('tr');
        tr.innerHTML = '<td colspan="4" class="px-5 py-6 text-center font-body text-body-md text-on-surface-variant">Aún no hay reportes guardados.</td>';
        tbody.appendChild(tr);
        return;
      }

      reports.forEach((report, index) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-surface-container-low';
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${SchoolMax.escapeHtml(report.id)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(report.title)}</td>
          <td class="px-5 py-3.5 font-body text-body-sm text-on-surface-variant">${SchoolMax.escapeHtml(report.filter)}</td>
          <td class="px-5 py-3.5 text-right space-x-3">
            <button type="button" data-download="${index}" class="font-label text-label-md text-primary hover:underline">Descargar</button>
            <button type="button" data-del="${index}" class="font-label text-label-md text-error hover:underline">Eliminar</button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('[data-download]').forEach((button) => {
        button.addEventListener('click', () => {
          const report = reports[Number(button.getAttribute('data-download'))];
          if (report) exportReportCsv(report);
        });
      });

      tbody.querySelectorAll('[data-del]').forEach((button) => {
        button.addEventListener('click', () => {
          const index = Number(button.getAttribute('data-del'));
          const [removed] = reports.splice(index, 1);
          persist();
          render();
          if (removed) {
            SchoolMax.showToast(toast, `Informe ${removed.id} eliminado.`, 'info');
          }
        });
      });
    }

    function selectedReport() {
      const title = typeSelect.value;
      const course = courseSelect.value;
      const period = periodSelect.value;
      const data = buildReportData(title, course, period);
      return {
        id: nextReportId(),
        title,
        filter: `${course} · ${period}`,
        columns: data.columns,
        rows: data.rows
      };
    }

    document.getElementById('btn-generate-report').addEventListener('click', () => {
      const report = selectedReport();
      reports.unshift(report);
      persist();
      render();
      SchoolMax.showToast(toast, `Informe ${report.id} generado con ${report.rows.length} registro(s).`, 'success');
    });

    document.getElementById('btn-export-report').addEventListener('click', () => {
      exportReportCsv(selectedReport());
    });

    [typeSelect, courseSelect, periodSelect].forEach((select) => {
      select.addEventListener('change', updatePreview);
    });

    updatePreview();
    render();
  });
})();
