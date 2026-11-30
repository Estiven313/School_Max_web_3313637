/**
 * School MAX — Gestión de Usuarios (CRUD)
 */
(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    let users = SchoolMax.loadData(SchoolMax.KEYS.USERS, SchoolMax.DEFAULTS.users);
    let deleteTargetId = null;

    const tbody = document.getElementById('users-tbody');
    const emptyEl = document.getElementById('users-empty');
    const searchInput = document.getElementById('search-users');
    const roleFilter = document.getElementById('filter-role');
    const userModal = document.getElementById('user-modal');
    const deleteModal = document.getElementById('delete-user-modal');
    const toast = document.getElementById('users-toast');

    function persist() {
      SchoolMax.saveData(SchoolMax.KEYS.USERS, users);
    }

    function nextUserId() {
      const maxId = users.reduce((max, u) => Math.max(max, parseInt(u.id, 10) || 0), 0);
      return String(maxId + 1).padStart(3, '0');
    }

    function render() {
      const q = searchInput.value.trim().toLowerCase();
      const role = roleFilter.value;
      const filtered = users.filter((u) => {
        const matchQ = !q || u.name.toLowerCase().includes(q) || u.id.includes(q) || u.doc.toLowerCase().includes(q);
        const matchR = role === 'Todos' || u.role === role;
        return matchQ && matchR;
      });

      tbody.innerHTML = '';
      if (filtered.length === 0) {
        emptyEl.classList.remove('hidden');
        return;
      }
      emptyEl.classList.add('hidden');

      filtered.forEach((u) => {
        const badgeClass = u.status === 'Activo'
          ? 'bg-success-container text-on-success-container'
          : 'bg-surface-container-highest text-on-surface-variant';
        const tr = document.createElement('tr');
        tr.className = 'hover:bg-surface-container-low transition-colors duration-state-change';
        tr.innerHTML = `
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface tabular-nums">${SchoolMax.escapeHtml(u.id)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface font-medium">${SchoolMax.escapeHtml(u.name)}</td>
          <td class="px-5 py-3.5 font-body text-body-sm text-on-surface-variant">${SchoolMax.escapeHtml(u.doc)}</td>
          <td class="px-5 py-3.5 font-body text-body-md text-on-surface-variant">${SchoolMax.escapeHtml(u.role)}</td>
          <td class="px-5 py-3.5"><span class="inline-flex items-center px-2.5 py-0.5 rounded-full ${badgeClass} font-label text-label-sm">${SchoolMax.escapeHtml(u.status)}</span></td>
          <td class="px-5 py-3.5 text-right space-x-3">
            <button type="button" data-edit="${SchoolMax.escapeHtml(u.id)}" class="font-label text-label-md text-primary hover:underline">Ver / Editar</button>
            <button type="button" data-del="${SchoolMax.escapeHtml(u.id)}" class="font-label text-label-md text-error hover:underline">Eliminar</button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      tbody.querySelectorAll('[data-edit]').forEach((btn) => {
        btn.addEventListener('click', () => openEdit(btn.getAttribute('data-edit')));
      });
      tbody.querySelectorAll('[data-del]').forEach((btn) => {
        btn.addEventListener('click', () => openDelete(btn.getAttribute('data-del')));
      });
    }

    function openEdit(id) {
      const u = users.find((x) => x.id === id);
      if (!u) return;
      document.getElementById('user-modal-title').textContent = 'Editar usuario';
      document.getElementById('edit-user-id').value = u.id;
      document.getElementById('input-user-name').value = u.name;
      document.getElementById('input-user-doc').value = u.doc;
      document.getElementById('input-user-role').value = u.role;
      document.getElementById('input-user-status').value = u.status;
      userModal.showModal();
    }

    function openDelete(id) {
      const u = users.find((x) => x.id === id);
      if (!u) return;
      deleteTargetId = id;
      document.getElementById('delete-user-msg').textContent = `¿Confirmas eliminar a ${u.name} (ID ${u.id}) del directorio activo?`;
      deleteModal.showModal();
    }

    document.getElementById('btn-add-user').addEventListener('click', () => {
      document.getElementById('user-modal-title').textContent = 'Agregar usuario';
      document.getElementById('edit-user-id').value = '';
      document.getElementById('user-form').reset();
      userModal.showModal();
    });

    document.getElementById('close-user-modal').addEventListener('click', () => userModal.close());
    document.getElementById('cancel-user-modal').addEventListener('click', () => userModal.close());
    document.getElementById('cancel-delete-user').addEventListener('click', () => deleteModal.close());

    document.getElementById('confirm-delete-user').addEventListener('click', () => {
      if (deleteTargetId) {
        const target = users.find((u) => u.id === deleteTargetId);
        users = users.filter((u) => u.id !== deleteTargetId);
        deleteTargetId = null;
        persist();
        deleteModal.close();
        render();
        if (target) {
          SchoolMax.showToast(toast, `Usuario ${target.name} eliminado correctamente.`, 'info');
        }
      }
    });

    document.getElementById('user-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const id = document.getElementById('edit-user-id').value;
      const name = document.getElementById('input-user-name').value.trim();
      const doc = document.getElementById('input-user-doc').value.trim();
      const role = document.getElementById('input-user-role').value;
      const status = document.getElementById('input-user-status').value;
      if (!name || !doc) return;

      if (id) {
        users = users.map((u) => (u.id === id ? { id, name, doc, role, status } : u));
        SchoolMax.showToast(toast, `Usuario ${name} actualizado.`, 'success');
      } else {
        const newId = nextUserId();
        users.push({ id: newId, name, doc, role, status });
        SchoolMax.showToast(toast, `Usuario ${name} registrado con ID ${newId}.`, 'success');
      }
      persist();
      userModal.close();
      render();
    });

    searchInput.addEventListener('input', render);
    roleFilter.addEventListener('change', render);
    render();
  });
})();
