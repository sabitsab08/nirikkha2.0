(function () {
  const STORAGE_KEY = 'nirikkha-roles';
  const ALL_PERMS = [
    'View Students', 'Add Students', 'Edit Students', 'Delete Students',
    'View Teachers', 'Add Teachers', 'Edit Teachers', 'Delete Teachers',
    'View Syllabus', 'Edit Syllabus', 'Manage Roles', 'View Reports',
    'Export Data', 'System Settings',
  ];

  const ROLE_ICONS = {
    'Super Admin':      { icon: 'shield', color: '#7c3aed', bg: '#faf5ff' },
    'Principal':        { icon: 'account_balance', color: '#1d4ed8', bg: '#eff6ff' },
    'Vice Principal':   { icon: 'supervisor_account', color: '#0891b2', bg: '#ecfeff' },
    'Class Teacher':    { icon: 'school', color: '#16a34a', bg: '#f0fdf4' },
    'Subject Teacher':  { icon: 'menu_book', color: '#d97706', bg: '#fffbeb' },
    'Accountant':       { icon: 'calculate', color: '#dc2626', bg: '#fff1f2' },
  };

  function defaultIcon() { return { icon: 'manage_accounts', color: '#64748b', bg: '#f1f5f9' }; }

  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || getDefaults(); } catch { return getDefaults(); }
  }
  function save(d) { localStorage.setItem(STORAGE_KEY, JSON.stringify(d)); }

  function getDefaults() {
    return [
      { id: 1, name: 'Super Admin',     perms: ALL_PERMS.slice(), users: 1 },
      { id: 2, name: 'Principal',       perms: ALL_PERMS.filter(p => !p.includes('Delete') && p !== 'System Settings'), users: 1 },
      { id: 3, name: 'Vice Principal',  perms: ['View Students','View Teachers','View Syllabus','View Reports'], users: 2 },
      { id: 4, name: 'Class Teacher',   perms: ['View Students','View Syllabus','View Reports'], users: 36 },
      { id: 5, name: 'Subject Teacher', perms: ['View Students','View Syllabus'], users: 48 },
    ];
  }

  let data = load();
  let editId = null;

  function renderRoles() {
    const grid = document.getElementById('roles-grid');
    if (!data.length) { grid.innerHTML = '<p style="color:var(--on-surface-variant);font-size:.875rem">No roles defined yet.</p>'; return; }
    const sysRoles = ['Super Admin', 'Principal'];
    grid.innerHTML = data.map(r => {
      const meta = ROLE_ICONS[r.name] || defaultIcon();
      const isSystem = sysRoles.includes(r.name);
      return `
        <div class="role-card">
          <div class="role-card-header">
            <div style="display:flex;align-items:center;gap:.75rem">
              <div class="role-icon" style="background:${meta.bg}">
                <span class="material-symbols-outlined" style="color:${meta.color}">${meta.icon}</span>
              </div>
              <div>
                <div class="role-name">${r.name}${isSystem ? ' <span style="font-size:9px;background:#eff6ff;color:#1d4ed8;padding:1px 6px;border-radius:10px;font-weight:700;vertical-align:middle">SYSTEM</span>' : ''}</div>
                <div class="role-count">${r.users || 0} user${r.users !== 1 ? 's' : ''}</div>
              </div>
            </div>
          </div>
          <div class="perm-list">
            ${r.perms.slice(0, 5).map(p => `<span class="perm-chip"><span class="material-symbols-outlined">check</span>${p}</span>`).join('')}
            ${r.perms.length > 5 ? `<span class="perm-chip">+${r.perms.length - 5} more</span>` : ''}
          </div>
          <div class="role-actions">
            <button class="small-btn" onclick="openModal(${r.id})">
              <span class="material-symbols-outlined">edit</span>Edit
            </button>
            ${!isSystem ? `<button class="small-btn danger" onclick="deleteRole(${r.id})">
              <span class="material-symbols-outlined">delete</span>Delete
            </button>` : ''}
          </div>
        </div>
      `;
    }).join('');
  }

  function buildPermCheckboxes(selectedPerms = []) {
    const container = document.getElementById('perm-checkboxes');
    container.innerHTML = ALL_PERMS.map(p => `
      <label class="perm-check">
        <input type="checkbox" name="perm" value="${p}" ${selectedPerms.includes(p) ? 'checked' : ''}>
        ${p}
      </label>
    `).join('');
  }

  window.openModal = function (id = null) {
    editId = id;
    document.getElementById('modal-title').textContent = id ? 'Edit Role' : 'New Role';
    document.getElementById('modal-save-text').textContent = id ? 'Update' : 'Save Role';
    if (id) {
      const r = data.find(x => x.id === id);
      document.getElementById('m-role-name').value = r ? r.name : '';
      buildPermCheckboxes(r ? r.perms : []);
    } else {
      document.getElementById('m-role-name').value = '';
      buildPermCheckboxes([]);
    }
    document.getElementById('modal-backdrop').classList.add('open');
  };

  window.closeModal = function () {
    document.getElementById('modal-backdrop').classList.remove('open');
    editId = null;
  };

  window.saveRole = function () {
    const name = document.getElementById('m-role-name').value.trim();
    if (!name) { showToast('Role name is required', 'error'); return; }
    const perms = [...document.querySelectorAll('input[name=perm]:checked')].map(c => c.value);
    if (editId) {
      const idx = data.findIndex(x => x.id === editId);
      if (idx > -1) data[idx] = { ...data[idx], name, perms };
      showToast('Role updated!', 'success');
    } else {
      const newId = data.length ? Math.max(...data.map(x => x.id)) + 1 : 1;
      data.push({ id: newId, name, perms, users: 0 });
      showToast('Role created!', 'success');
    }
    save(data);
    renderRoles();
    closeModal();
  };

  window.deleteRole = function (id) {
    if (!confirm('Delete this role?')) return;
    data = data.filter(x => x.id !== id);
    save(data);
    renderRoles();
    showToast('Role deleted', 'info');
  };

  function showToast(msg, type) {
    const c = document.getElementById('toast-container');
    const t = document.createElement('div');
    t.className = `toast ${type}`;
    const icon = type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info';
    t.innerHTML = `<span class="material-symbols-outlined">${icon}</span><span>${msg}</span>`;
    c.appendChild(t);
    setTimeout(() => { t.style.animation = 'slideOut 0.3s ease'; setTimeout(() => t.remove(), 300); }, 3000);
  }

  document.getElementById('modal-backdrop').addEventListener('click', function (e) {
    if (e.target === this) closeModal();
  });

  renderRoles();
})();
