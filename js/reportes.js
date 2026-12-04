/**
 * School MAX — Reportes institucionales con datos de demostración
 */
(function (global) {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const subjects = ['Matemáticas', 'Ciencias Naturales', 'Lengua Castellana', 'Ciencias Sociales'];
    const students = [
      {
        id: 'EST-2025-042', name: 'Juan Camilo Pérez', course: '10° Grado - Grupo A', enrollment: 'Matriculado',
        grades: {
          'Periodo 1 - 2025': { 'Matemáticas': 4.5, 'Ciencias Naturales': 4.0, 'Lengua Castellana': 4.8, 'Ciencias Sociales': 4.3 },
          'Periodo 2 - 2025': { 'Matemáticas': 4.6, 'Ciencias Naturales': 4.2, 'Lengua Castellana': 4.7, 'Ciencias Sociales': 4.4 }
        },
        attendance: { 'Periodo 1 - 2025': 92, 'Periodo 2 - 2025': 95 }
      },
      {
        id: 'EST-2025-051', name: 'Andrés Valenzuela', course: '10° Grado - Grupo A', enrollment: 'Matriculado',
        grades: {
          'Periodo 1 - 2025': { 'Matemáticas': 4.2, 'Ciencias Naturales': 4.1, 'Lengua Castellana': 4.4, 'Ciencias Sociales': 4.0 },
          'Periodo 2 - 2025': { 'Matemáticas': 4.3, 'Ciencias Naturales': 4.2, 'Lengua Castellana': 4.5, 'Ciencias Sociales': 4.1 }
        },
        attendance: { 'Periodo 1 - 2025': 88, 'Periodo 2 - 2025': 91 }
      },
      {
        id: 'EST-2025-067', name: 'Camila Osorio', course: '10° Grado - Grupo A', enrollment: 'Matriculado',
        grades: {
          'Periodo 1 - 2025': { 'Matemáticas': 3.9, 'Ciencias Naturales': 4.2, 'Lengua Castellana': 4.0, 'Ciencias Sociales': 3.8 },
          'Periodo 2 - 2025': { 'Matemáticas': 4.1, 'Ciencias Naturales': 4.3, 'Lengua Castellana': 4.2, 'Ciencias Sociales': 3.9 }
        },
        attendance: { 'Periodo 1 - 2025': 95, 'Periodo 2 - 2025': 96 }
      },
      {
        id: 'EST-2025-103', name: 'Diego Cárdenas', course: '11° Grado - Grupo A', enrollment: 'Matriculado',
        grades: {
          'Periodo 1 - 2025': { 'Matemáticas': 4.8, 'Ciencias Naturales': 5.0, 'Lengua Castellana': 4.7, 'Ciencias Sociales': 4.8 },
          'Periodo 2 - 2025': { 'Matemáticas': 4.9, 'Ciencias Naturales': 4.8, 'Lengua Castellana': 4.8, 'Ciencias Sociales': 4.9 }
        },
        attendance: { 'Periodo 1 - 2025': 97, 'Periodo 2 - 2025': 98 }
      },
      {
        id: 'EST-2025-114', name: 'Sofía Herrera', course: '11° Grado - Grupo A', enrollment: 'Pendiente',
        grades: {
          'Periodo 1 - 2025': { 'Matemáticas': 2.8, 'Ciencias Naturales': 3.2, 'Lengua Castellana': 3.1, 'Ciencias Sociales': 3.0 },
          'Periodo 2 - 2025': { 'Matemáticas': 3.0, 'Ciencias Naturales': 3.4, 'Lengua Castellana': 3.3, 'Ciencias Sociales': 3.1 }
        },
        attendance: { 'Periodo 1 - 2025': 71, 'Periodo 2 - 2025': 79 }
      },
      {
        id: 'EST-2025-118', name: 'Mateo Herrera', course: '11° Grado - Grupo A', enrollment: 'Retirado',
        grades: {
          'Periodo 1 - 2025': { 'Matemáticas': 3.2, 'Ciencias Naturales': 3.4, 'Lengua Castellana': 3.1, 'Ciencias Sociales': 3.0 },
          'Periodo 2 - 2025': { 'Matemáticas': 3.3, 'Ciencias Naturales': 3.5, 'Lengua Castellana': 3.4, 'Ciencias Sociales': 3.2 }
        },
        attendance: { 'Periodo 1 - 2025': 80, 'Periodo 2 - 2025': 74 }
      }
    ];
    const reportTypes = {
      performance: 'Reporte de Rendimiento Académico Consolidado',
      enrollment: 'Reporte de Cobertura y Matrículas',
      attendance: 'Reporte de Asistencia por Curso'
    };
    const palette = ['bg-error-container', 'bg-secondary-container', 'bg-primary-container', 'bg-primary'];

    let reports = SchoolMax.loadData(SchoolMax.KEYS.REPORTS, SchoolMax.DEFAULTS.reports);
    const tbody = document.getElementById('reports-tbody');
    const detailsTbody = document.getElementById('report-details-tbody');
    const typeSelect = document.getElementById('report-type');
    const courseSelect = document.getElementById('report-course');
    const periodSelect = document.getElementById('report-period');
    const subjectSelect = document.getElementById('report-subject');
    const toast = document.getElementById('reports-toast');
    const countLabel = document.getElementById('report-records-count');
    const summaryLabel = document.getElementById('report-summary');
    const printArea = document.getElementById('report-print');
    const actor = 'Administrador demo';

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

    function formatDate(value) {
      if (!value) return 'Registro de ejemplo';
      const date = new Date(value);
      return Number.isNaN(date.getTime()) ? 'Registro de ejemplo' : date.toLocaleString('es-CO');
    }

    function average(values) {
      if (!values.length) return 0;
      return values.reduce((sum, value) => sum + value, 0) / values.length;
    }

    function formatAverage(value) {
      return (Math.round((value + Number.EPSILON) * 100) / 100).toFixed(2);
    }

    function getRows() {
      const course = courseSelect.value;
      const period = periodSelect.value;
      const type = typeSelect.value;
      const subject = subjectSelect.value;

      return students
        .filter((student) => course === 'Todos los grados' || student.course === course)
        .map((student) => {
          const grades = student.grades[period] || {};
          const gradeValues = type === reportTypes.performance && subject !== 'Todas'
            ? [grades[subject]].filter((value) => Number.isFinite(value))
            : subjects.map((name) => grades[name]).filter((value) => Number.isFinite(value));
          const result = type === reportTypes.performance ? average(gradeValues) : null;
          return {
            id: student.id,
            student: student.name,
            course: student.course,
            enrollment: student.enrollment,
            attendance: student.attendance[period] || 0,
            result
          };
        });
    }

    function getFilterLabel() {
      const subject = subjectSelect.value;
      const subjectLabel = typeSelect.value === reportTypes.performance && subject !== 'Todas' ? ` · ${subject}` : '';
      return `${courseSelect.value} · ${periodSelect.value}${subjectLabel}`;
    }

    function getDistribution(rows) {
      const type = typeSelect.value;
      let labels;
      let counts;

      if (type === reportTypes.performance) {
        labels = ['Bajo (<3.0)', 'Básico (3.0–3.9)', 'Alto (4.0–4.5)', 'Superior (4.6–5.0)'];
        counts = [0, 0, 0, 0];
        rows.forEach((row) => {
          const grade = Number(formatAverage(row.result));
          if (grade < 3) counts[0] += 1;
          else if (grade < 4) counts[1] += 1;
          else if (grade < 4.6) counts[2] += 1;
          else counts[3] += 1;
        });
      } else if (type === reportTypes.enrollment) {
        labels = ['Matriculado', 'Pendiente', 'Retirado', 'Trasladado'];
        counts = labels.map((label) => rows.filter((row) => row.enrollment === label).length);
      } else {
        labels = ['<75%', '75–84%', '85–94%', '95–100%'];
        counts = [0, 0, 0, 0];
        rows.forEach((row) => {
          if (row.attendance < 75) counts[0] += 1;
          else if (row.attendance < 85) counts[1] += 1;
          else if (row.attendance < 95) counts[2] += 1;
          else counts[3] += 1;
        });
      }

      return labels.map((label, index) => ({
        label,
        count: counts[index],
        percent: rows.length ? Math.round((counts[index] / rows.length) * 100) : 0
      }));
    }

    function buildCurrentReport() {
      const type = typeSelect.value;
      const rows = getRows();
      const distribution = getDistribution(rows);
      const averageGrade = average(rows.map((row) => row.result).filter(Number.isFinite));
      let summary;

      if (!rows.length) {
        summary = 'No hay registros para los filtros seleccionados.';
      } else if (type === reportTypes.performance) {
        summary = `Promedio del grupo: ${formatAverage(averageGrade)} / 5.0 · Escala de valoración: 1.0 a 5.0.`;
      } else if (type === reportTypes.enrollment) {
        const activeCount = rows.filter((row) => row.enrollment === 'Matriculado').length;
        summary = `${activeCount} de ${rows.length} estudiantes aparecen con matrícula activa en estos datos de demostración.`;
      } else {
        const attendanceAverage = average(rows.map((row) => row.attendance));
        const lowAttendance = rows.filter((row) => row.attendance < 75).length;
        summary = `Asistencia promedio: ${attendanceAverage.toFixed(1)}% · ${lowAttendance} estudiante(s) por debajo del 75%.`;
      }

      return {
        title: type,
        filter: getFilterLabel(),
        period: periodSelect.value,
        generatedAt: new Date().toISOString(),
        generatedBy: actor,
        count: rows.length,
        summary,
        distribution,
        rows: rows.map((row) => ({
          ...row,
          result: row.result === null ? '' : formatAverage(row.result)
        }))
      };
    }

    function renderPreview() {
      const report = buildCurrentReport();
      countLabel.textContent = `${report.count} estudiante(s) incluidos`;
      summaryLabel.textContent = report.summary;
      report.distribution.forEach((item, index) => {
        document.getElementById(`report-percent-${index}`).textContent = `${item.percent}% (${item.count})`;
        document.getElementById(`report-category-${index}`).textContent = item.label;
        const bar = document.getElementById(`report-bar-${index}`);
        bar.style.height = `${Math.max(item.percent, item.count ? 8 : 0)}%`;
        bar.className = `report-chart-bar ${palette[index]}`;
      });

      detailsTbody.innerHTML = '';
      report.rows.forEach((row) => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface">${SchoolMax.escapeHtml(row.student)}</td>
          <td class="px-5 py-3.5 font-body text-body-sm text-on-surface-variant">${SchoolMax.escapeHtml(row.course)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${row.result ? `${SchoolMax.escapeHtml(row.result)} / 5` : '—'}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${row.attendance}%</td>
          <td class="px-5 py-3.5 font-body text-body-sm text-on-surface-variant">${SchoolMax.escapeHtml(row.enrollment)}</td>
        `;
        detailsTbody.appendChild(tr);
      });
      return report;
    }

    function renderSavedReports() {
      tbody.innerHTML = '';
      reports.forEach((report) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-surface-container-low';
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${SchoolMax.escapeHtml(report.id)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(report.title)}</td>
          <td class="px-5 py-3.5 font-body text-body-sm text-on-surface-variant">${SchoolMax.escapeHtml(report.filter)}</td>
          <td class="px-5 py-3.5 font-body text-body-sm text-on-surface-variant">${SchoolMax.escapeHtml(report.generatedBy || actor)}<br>${SchoolMax.escapeHtml(formatDate(report.generatedAt))}</td>
          <td class="px-5 py-3.5 text-right space-x-3">
            <button type="button" data-action="download" data-id="${SchoolMax.escapeHtml(report.id)}" class="font-label text-label-md text-primary hover:underline">CSV</button>
            <button type="button" data-action="delete" data-id="${SchoolMax.escapeHtml(report.id)}" class="font-label text-label-md text-error hover:underline">Eliminar</button>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }

    function csvCell(value) {
      return `"${String(value ?? '').replace(/"/g, '""')}"`;
    }

    function exportReportCsv(report) {
      if (!Array.isArray(report.rows)) {
        SchoolMax.showToast(toast, 'Este registro antiguo no tiene detalle guardado. Genera un nuevo reporte para exportar sus datos.', 'warning');
        return;
      }
      const lines = [
        [csvCell('Reporte'), csvCell(report.title)].join(','),
        [csvCell('Filtros'), csvCell(report.filter)].join(','),
        [csvCell('Generado por'), csvCell(report.generatedBy || actor)].join(','),
        [csvCell('Fecha de generación'), csvCell(formatDate(report.generatedAt))].join(','),
        [csvCell('Resumen'), csvCell(report.summary)].join(','),
        '',
        ['Estudiante', 'Grado y grupo', 'Resultado', 'Asistencia', 'Estado de matrícula'].map(csvCell).join(','),
        ...report.rows.map((row) => [
          row.student, row.course, row.result, `${row.attendance}%`, row.enrollment
        ].map(csvCell).join(','))
      ];
      const filename = `informe-${String(report.id || 'actual').toLowerCase()}-${new Date().toISOString().slice(0, 10)}.csv`;
      SchoolMax.downloadFile(filename, `\uFEFF${lines.join('\r\n')}`, 'text/csv;charset=utf-8');
      SchoolMax.showToast(toast, `Reporte ${report.id || ''} exportado en CSV.`, 'success');
    }

    function printReport(report) {
      const escaped = SchoolMax.escapeHtml;
      const distributionRows = report.distribution.map((item) => `
        <tr><td>${escaped(item.label)}</td><td class="number">${item.count}</td><td class="number">${item.percent}%</td></tr>
      `).join('');
      const detailRows = report.rows.map((row) => `
        <tr>
          <td>${escaped(row.student)}</td><td>${escaped(row.course)}</td>
          <td class="number">${row.result ? `${escaped(row.result)} / 5` : '—'}</td>
          <td class="number">${row.attendance}%</td><td>${escaped(row.enrollment)}</td>
        </tr>
      `).join('');

      printArea.innerHTML = `
        <header class="document-print-header">
          <img src="../assets/img/logo-school-max.jpg" alt="Logo School MAX">
          <div><h1>INSTITUCIÓN EDUCATIVA SCHOOL MAX</h1><p>Informe institucional · ${escaped(report.period)}</p></div>
        </header>
        <p class="demo-stamp">DOCUMENTO DE DEMOSTRACIÓN · DATOS SIMULADOS</p>
        <h2>${escaped(report.title)}</h2>
        <dl class="document-print-details">
          <div><dt>Filtros aplicados</dt><dd>${escaped(report.filter)}</dd></div>
          <div><dt>Registros incluidos</dt><dd>${report.count} estudiante(s)</dd></div>
          <div><dt>Generado por</dt><dd>${escaped(report.generatedBy)}</dd></div>
          <div><dt>Fecha de generación</dt><dd>${escaped(formatDate(report.generatedAt))}</dd></div>
        </dl>
        <p><strong>Resumen:</strong> ${escaped(report.summary)}</p>
        <h2>Distribución</h2>
        <table class="document-print-table"><thead><tr><th>Categoría</th><th>Cantidad</th><th>Porcentaje</th></tr></thead><tbody>${distributionRows}</tbody></table>
        <h2>Detalle de estudiantes</h2>
        <table class="document-print-table"><thead><tr><th>Estudiante</th><th>Grado y grupo</th><th>Resultado</th><th>Asistencia</th><th>Matrícula</th></tr></thead><tbody>${detailRows}</tbody></table>
        <footer class="document-print-footer">Información ficticia para demostración; no constituye un reporte oficial.</footer>
      `;
      document.body.classList.add('print-report');
      global.print();
    }

    document.getElementById('btn-generate-report').addEventListener('click', () => {
      const current = renderPreview();
      current.id = nextReportId();
      reports.unshift(current);
      persist();
      renderSavedReports();
      SchoolMax.showToast(toast, `Reporte ${current.id} generado y guardado con ${current.count} estudiante(s).`, 'success');
    });

    document.getElementById('btn-export-report').addEventListener('click', () => {
      exportReportCsv(renderPreview());
    });

    document.getElementById('btn-print-report').addEventListener('click', () => {
      printReport(renderPreview());
    });

    tbody.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-action]');
      if (!button) return;
      const report = reports.find((item) => item.id === button.dataset.id);
      if (!report) return;

      if (button.dataset.action === 'download') {
        exportReportCsv(report);
      } else {
        if (!global.confirm(`¿Eliminar el informe ${report.id} del historial?`)) return;
        reports = reports.filter((item) => item.id !== report.id);
        persist();
        renderSavedReports();
      }
    });

    [typeSelect, courseSelect, periodSelect, subjectSelect].forEach((control) => {
      control.addEventListener('change', renderPreview);
    });

    global.addEventListener('afterprint', () => {
      document.body.classList.remove('print-report');
      printArea.innerHTML = '';
    });

    renderPreview();
    renderSavedReports();
  });
})(window);
