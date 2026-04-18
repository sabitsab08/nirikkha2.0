(function () {
  const STORAGE_KEY = 'nirikkha-syllabus';

  function load() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || getDefaults(); } catch { return getDefaults(); }
  }
  function save(data) { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); }

  function getDefaults() {
    return [
      { id: 1, subject: 'Mathematics', cls: 'Class 6', teacher: 'Mr. Karim', chapters: 14, status: 'Active', desc: 'Arithmetic, algebra fundamentals' },
      { id: 2, subject: 'English',     cls: 'Class 7', teacher: 'Ms. Nadia', chapters: 10, status: 'Active', desc: 'Grammar, reading comprehension' },
      { id: 3, subject: 'Science',     cls: 'Class 8', teacher: 'Dr. Rahman', chapters: 12, status: 'Active', desc: 'Biology, chemistry, physics basics' },
      { id: 4, subject: 'Bengali',     cls: 'Class 9', teacher: 'Mr. Hasan',  chapters: 8,  status: 'Draft',  desc: 'Literature and grammar' },
      { id: 5, subject: 'ICT',         cls: 'Class 10', teacher: 'Ms. Priya', chapters: 6,  status: 'Active', desc: 'Programming, web basics' },
      { id: 6, subject: 'Social Studies', cls: 'Class 6', teacher: 'Mr. Islam', chapters: 9, status: 'Archived', desc: 'History, geography' },
    ];
  }

  let data = load();
  let editId = null;

  function renderBadge(status) {
    const map = { Active: 'badge-active', Draft: 'badge-draft', Archived: 'badge-archived' };
    return `<span class="badge ${map[status] || 'badge-draft'}">${status}</span>`;
  }

  function render(rows) {
    const tbody = document.getElementById('syllabus-tbody');
    const empty = document.getElementById('empty-state');
    if (!rows.length) { tbody.innerHTML = ''; empty.classList.remove('hidden'); return; }
    empty.classList.add('hidden');
    tbody.innerHTML = rows.map((r, i) => `
      <tr>
        <td style="color:var(--on-surface-variant);font-size:12px">${i + 1}</td>
        <td><strong>${r.subject}</strong>${r.desc ? `<div style="font-size:11px;color:var(--on-surface-variant);margin-top:2px">${r.desc}</div>` : ''}</td>
        <td>${r.cls}</td>
        <td>${r.teacher}</td>
        <td style="text-align:center">${r.chapters || '—'}</td>
        <td>${renderBadge(r.status)}</td>
        <td>
          <div class="action-btns">
            <button class="icon-btn" title="Edit" onclick="editRow(${r.id})"><span class="material-symbols-outlined">edit</span></button>
            <button class="icon-btn" title="Delete" onclick="deleteRow(${r.id})" style="color:#ef4444"><span class="material-symbols-outlined">delete</span></button>
          </div>
        </td>
      </tr>
    `).join('');
  }

  function getFiltered() {
    const cls    = document.getElementById('filter-class').value;
    const status = document.getElementById('filter-status').value;
    const search = document.getElementById('filter-search').value.toLowerCase();
    return data.filter(r =>
      (!cls    || r.cls === cls) &&
      (!status || r.status === status) &&
      (!search || r.subject.toLowerCase().includes(search) || r.teacher.toLowerCase().includes(search))
    );
  }

  window.filterTable = () => render(getFiltered());

  window.openModal = function (id = null) {
    editId = id;
    document.getElementById('modal-title').textContent = id ? 'Edit Syllabus' : 'Add Syllabus';
    document.getElementById('modal-save-text').textContent = id ? 'Update' : 'Save';
    if (id) {
      const r = data.find(x => x.id === id);
      if (r) {
        document.getElementById('m-subject').value  = r.subject;
        document.getElementById('m-class').value    = r.cls;
        document.getElementById('m-teacher').value  = r.teacher;
        document.getElementById('m-chapters').value = r.chapters || '';
        document.getElementById('m-status').value   = r.status;
        document.getElementById('m-desc').value     = r.desc || '';
      }
    } else {
      ['m-subject','m-class','m-teacher','m-chapters','m-desc'].forEach(id => document.getElementById(id).value = '');
      document.getElementById('m-status').value = 'Active';
    }
    document.getElementById('modal-backdrop').classList.add('open');
  };

  window.closeModal = function () {
    document.getElementById('modal-backdrop').classList.remove('open');
    editId = null;
  };

  window.saveSyllabus = function () {
    const subject  = document.getElementById('m-subject').value.trim();
    const cls      = document.getElementById('m-class').value;
    const teacher  = document.getElementById('m-teacher').value.trim();
    const chapters = parseInt(document.getElementById('m-chapters').value) || 0;
    const status   = document.getElementById('m-status').value;
    const desc     = document.getElementById('m-desc').value.trim();

    if (!subject || !cls || !teacher) {
      showToast('Please fill all required fields', 'error'); return;
    }
    if (editId) {
      const idx = data.findIndex(x => x.id === editId);
      if (idx > -1) data[idx] = { ...data[idx], subject, cls, teacher, chapters, status, desc };
      showToast('Syllabus updated!', 'success');
    } else {
      const newId = data.length ? Math.max(...data.map(x => x.id)) + 1 : 1;
      data.push({ id: newId, subject, cls, teacher, chapters, status, desc });
      showToast('Syllabus added!', 'success');
    }
    save(data);
    render(getFiltered());
    closeModal();
  };

  window.editRow   = (id) => openModal(id);
  window.deleteRow = function (id) {
    if (!confirm('Delete this syllabus entry?')) return;
    data = data.filter(x => x.id !== id);
    save(data);
    render(getFiltered());
    showToast('Deleted', 'info');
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

  render(data);
})();
