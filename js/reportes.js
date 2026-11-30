/**
 * School MAX — Informes y Reportes (CRUD y exportación CSV)
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    let reports = SchoolMax.loadData(SchoolMax.KEYS.REPORTS, SchoolMax.DEFAULTS.reports);

    const tbody = document.getElementById('reports-tbody');
    const typeSelect = document.getElementById('report-type');
    const courseSelect = document.getElementById('report-course');
    const periodSelect = document.getElementById('report-period');
    const toast = document.getElementById('reports-toast');
    const countLabel = document.getElementById('report-records-count');

    const PREVIEW_PRESETS = {
      'Reporte de Rendimiento Académico Consolidado': { count: '245 Registros listos', bars: [12, 26, 38, 24] },
      'Reporte de Cobertura y Matrículas': { count: '198 Registros listos', bars: [8, 20, 42, 30] },
      'Reporte de Asistencia por Curso': { count: '232 Registros listos', bars: [5, 15, 44, 36] }
    };

    function persist() {
      SchoolMax.saveData(SchoolMax.KEYS.REPORTS, reports);
    }

    function nextReportId() {
      const maxNum = reports.reduce((max, r) => {
        const m = String(r.id).match(/(\d+)$/);
        return Math.max(max, m ? parseInt(m[1], 10) : 0);
      }, 0);
      return `REP-${String(maxNum + 1).padStart(2, '0')}`;
    }

    function updatePreview() {
      const preset = PREVIEW_PRESETS[typeSelect.value] || PREVIEW_PRESETS['Reporte de Rendimiento Académico Consolidado'];
      if (countLabel) {
        countLabel.textContent = preset.count;
      }
      const ids = ['bar-bajo', 'bar-basico', 'bar-alto', 'bar-superior'];
      ids.forEach((id, i) => {
        const el = document.getElementById(id);
        if (el) el.textContent = `${preset.bars[i]}%`;
      });
    }

    function render() {
      tbody.innerHTML = '';
      reports.forEach((r, idx) => {
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-surface-container-low';
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${SchoolMax.escapeHtml(r.id)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(r.title)}</td>
          <td class="px-5 py-3.5 font-body text-body-sm text-on-surface-variant">${SchoolMax.escapeHtml(r.filter)}</td>
          <td class="px-5 py-3.5 text-right space-x-3">
            <button type="button" data-download="${idx}" class="font-label text-label-md text-primary hover:underline">Descargar</button>
            <button type="button" data-del="${idx}" class="font-label text-label-md text-error hover:underline">Eliminar</button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('[data-download]').forEach((b) => b.addEventListener('click', () => {
        const r = reports[Number(b.getAttribute('data-download'))];
        if (!r) return;
        exportReportCsv(r.title, r.filter);
      }));

      tbody.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', () => {
        const idx = Number(b.getAttribute('data-del'));
        const removed = reports[idx];
        reports.splice(idx, 1);
        persist();
        render();
        if (removed) {
          SchoolMax.showToast(toast, `Informe ${removed.id} eliminado.`, 'info');
        }
      }));
    }

    function exportReportCsv(title, filter) {
      const preset = PREVIEW_PRESETS[title] || PREVIEW_PRESETS['Reporte de Rendimiento Académico Consolidado'];
      const csv = [
        'Informe,Filtro,Nivel,Porcentaje',
        `"${title}","${filter}",Bajo,${preset.bars[0]}%`,
        `"${title}","${filter}",Básico,${preset.bars[1]}%`,
        `"${title}","${filter}",Alto,${preset.bars[2]}%`,
        `"${title}","${filter}",Superior,${preset.bars[3]}%`
      ].join('\n');

      SchoolMax.downloadFile(
        `informe-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`,
        csv,
        'text/csv;charset=utf-8'
      );
      SchoolMax.showToast(toast, `Informe "${title}" exportado en CSV.`, 'success');
    }

    document.getElementById('btn-generate-report').addEventListener('click', () => {
      const title = typeSelect.value;
      const filter = `${courseSelect.value} · ${periodSelect.value}`;
      const id = nextReportId();
      reports.unshift({ id, title, filter });
      persist();
      updatePreview();
      render();
      SchoolMax.showToast(toast, `Informe ${id} generado y guardado en el historial.`, 'success');
    });

    document.getElementById('btn-export-report').addEventListener('click', () => {
      const title = typeSelect.value;
      const filter = `${courseSelect.value} · ${periodSelect.value}`;
      exportReportCsv(title, filter);
    });

    typeSelect.addEventListener('change', updatePreview);
    updatePreview();
    render();
  });
})();
