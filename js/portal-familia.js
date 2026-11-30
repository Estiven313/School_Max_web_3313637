/**
 * School MAX — Portal de Estudiantes y Padres
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const data = [
      {
        studentName: 'Juan Camilo Pérez — 10°A',
        avg: '4.40',
        att: '97%',
        rank: '3° / 32',
        status: 'Aprobado',
        director: 'Prof. Ramiro Silva · Director de grupo',
        obs: 'Excelente participación en clase y entrega puntual de talleres de matemáticas y ciencias.',
        rows: [
          { sub: 'Matemáticas', n1: 4.5, n2: 4.4, ex: 4.6, def: 4.5, lvl: 'Superior' },
          { sub: 'Ciencias Naturales', n1: 4.0, n2: 4.1, ex: 4.0, def: 4.0, lvl: 'Alto' },
          { sub: 'Lengua Castellana', n1: 4.8, n2: 4.7, ex: 4.9, def: 4.8, lvl: 'Superior' },
          { sub: 'Ciencias Sociales', n1: 4.2, n2: 4.3, ex: 4.4, def: 4.3, lvl: 'Alto' }
        ]
      },
      {
        studentName: 'Sofía Pérez — 7°B',
        avg: '4.62',
        att: '99%',
        rank: '1° / 29',
        status: 'Aprobado',
        director: 'Prof. Sandra Restrepo · Directora de grupo',
        obs: 'Desempeño sobresaliente en comprensión lectora y liderazgo en actividades grupales.',
        rows: [
          { sub: 'Matemáticas', n1: 4.6, n2: 4.7, ex: 4.8, def: 4.7, lvl: 'Superior' },
          { sub: 'Biología', n1: 4.5, n2: 4.4, ex: 4.6, def: 4.5, lvl: 'Superior' },
          { sub: 'Lengua Castellana', n1: 4.9, n2: 4.8, ex: 4.8, def: 4.8, lvl: 'Superior' },
          { sub: 'Historia', n1: 4.4, n2: 4.5, ex: 4.5, def: 4.5, lvl: 'Superior' }
        ]
      }
    ];

    const select = document.getElementById('family-student-select');
    const tbody = document.getElementById('fam-grades-tbody');
    const toast = document.getElementById('fam-toast');
    const directorEl = document.getElementById('fam-director');

    function render() {
      const d = data[Number(select.value)] || data[0];
      document.getElementById('fam-avg').textContent = d.avg;
      document.getElementById('fam-att').textContent = d.att;
      document.getElementById('fam-rank').textContent = d.rank;
      document.getElementById('fam-obs').textContent = d.obs;
      if (directorEl) directorEl.textContent = d.director;

      tbody.innerHTML = '';
      d.rows.forEach((r) => {
        const badge = r.lvl === 'Superior'
          ? 'bg-primary-container text-on-primary-container'
          : 'bg-secondary-container text-on-secondary-container';
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(r.sub)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface-variant tabular-nums">${r.n1.toFixed(1)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface-variant tabular-nums">${r.n2.toFixed(1)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface-variant tabular-nums">${r.ex.toFixed(1)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-primary font-bold tabular-nums">${r.def.toFixed(1)}</td>
          <td class="px-5 py-3.5"><span class="inline-flex px-2.5 py-0.5 rounded-full ${badge} font-label text-label-sm">${SchoolMax.escapeHtml(r.lvl)}</span></td>
        `;
        tbody.appendChild(tr);
      });
    }

    document.getElementById('fam-download-btn').addEventListener('click', () => {
      const d = data[Number(select.value)] || data[0];
      const csvLines = [
        'Asignatura,N1,N2,EX,Definitiva,Desempeño',
        ...d.rows.map((r) => `"${r.sub}",${r.n1.toFixed(1)},${r.n2.toFixed(1)},${r.ex.toFixed(1)},${r.def.toFixed(1)},${r.lvl}`)
      ];
      SchoolMax.downloadFile(
        `boletin-${d.studentName.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`,
        csvLines.join('\n'),
        'text/csv;charset=utf-8'
      );
      SchoolMax.showToast(toast, `Boletín de ${d.studentName} descargado correctamente.`, 'success');
    });

    select.addEventListener('change', render);
    render();
  });
})();
