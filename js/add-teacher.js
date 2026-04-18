(function () {
  function showToast(msg, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    const icon = type === 'success' ? 'check_circle' : type === 'error' ? 'error' : 'info';
    toast.innerHTML = `<span class="material-symbols-outlined">${icon}</span><span>${msg}</span>`;
    container.appendChild(toast);
    setTimeout(() => { toast.style.animation = 'slideOut 0.3s ease'; setTimeout(() => toast.remove(), 300); }, 3500);
  }
  window.showToast = showToast;

  window.togglePassword = function (id, btn) {
    const el = document.getElementById(id);
    const ic = btn.querySelector('.material-symbols-outlined');
    el.type = el.type === 'password' ? 'text' : 'password';
    ic.textContent = el.type === 'password' ? 'visibility' : 'visibility_off';
  };

  const photoInput = document.getElementById('teacher-photo');
  const photoNameSpan = document.getElementById('teacher-photo-name');
  if (photoInput) {
    photoInput.addEventListener('change', function () {
      if (this.files.length > 0) { photoNameSpan.textContent = `✓ ${this.files[0].name}`; photoNameSpan.className = 'photo-name filled'; }
      else { photoNameSpan.textContent = ''; photoNameSpan.className = 'photo-name'; }
    });
  }

  const form = document.getElementById('add-teacher-form');
  const submitBtn = document.getElementById('submit-btn');
  const submitSpinner = document.getElementById('submit-spinner');
  const submitText = document.getElementById('submit-text');

  const textFields = ['teacher-name', 'teacher-email', 'teacher-id', 'teacher-password', 'teacher-confirm-password'];
  textFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('input', function () { if (this.value.trim()) this.classList.remove('input-invalid'); });
  });

  const selectFields = ['teacher-gender', 'teacher-dept', 'teacher-designation'];
  selectFields.forEach(id => {
    const el = document.getElementById(id);
    if (el) el.addEventListener('change', function () { if (this.value) this.classList.remove('select-invalid'); });
  });

  window.resetTeacherForm = function () {
    form.reset();
    if (photoNameSpan) { photoNameSpan.textContent = ''; photoNameSpan.className = 'photo-name'; }
    textFields.forEach(f => { const el = document.getElementById(f); if (el) el.classList.remove('input-invalid'); });
    selectFields.forEach(s => { const el = document.getElementById(s); if (el) el.classList.remove('select-invalid'); });
    document.querySelectorAll('.field-error').forEach(e => e.classList.remove('show'));
  };

  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    let isValid = true;

    const name    = document.getElementById('teacher-name');
    const email   = document.getElementById('teacher-email');
    const id      = document.getElementById('teacher-id');
    const pwd     = document.getElementById('teacher-password');
    const confirm = document.getElementById('teacher-confirm-password');
    const gender  = document.getElementById('teacher-gender');
    const dept    = document.getElementById('teacher-dept');
    const desig   = document.getElementById('teacher-designation');

    [[name,'err-teacher-name'],[id,'err-teacher-id'],[pwd,'err-teacher-password']].forEach(([el,errId]) => {
      if (!el.value.trim()) { el.classList.add('input-invalid'); document.getElementById(errId).classList.add('show'); isValid = false; }
      else { el.classList.remove('input-invalid'); document.getElementById(errId).classList.remove('show'); }
    });

    const emailErr = document.getElementById('err-teacher-email');
    if (!email.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
      email.classList.add('input-invalid'); emailErr.classList.add('show'); isValid = false;
    } else { email.classList.remove('input-invalid'); emailErr.classList.remove('show'); }

    const errConfirm = document.getElementById('err-teacher-confirm-password');
    if (!confirm.value.trim() || confirm.value !== pwd.value) {
      confirm.classList.add('input-invalid'); errConfirm.classList.add('show');
      errConfirm.textContent = !confirm.value.trim() ? 'Please confirm your password.' : 'Passwords do not match.';
      isValid = false;
    } else { confirm.classList.remove('input-invalid'); errConfirm.classList.remove('show'); }

    [[gender,'err-teacher-gender'],[dept,'err-teacher-dept'],[desig,'err-teacher-designation']].forEach(([el,errId]) => {
      if (!el.value) { el.classList.add('select-invalid'); document.getElementById(errId).classList.add('show'); isValid = false; }
      else { el.classList.remove('select-invalid'); document.getElementById(errId).classList.remove('show'); }
    });

    if (!isValid) return;

    submitBtn.disabled = true;
    submitSpinner.classList.remove('hidden');
    submitText.textContent = 'Registering...';

    try {
      await new Promise(r => setTimeout(r, 800));
      showToast('Teacher registered successfully!', 'success');
      window.resetTeacherForm();
    } catch (err) {
      showToast('Error: ' + err.message, 'error');
    } finally {
      submitBtn.disabled = false;
      submitSpinner.classList.add('hidden');
      submitText.textContent = 'Register Teacher';
    }
  });

  // CSV
  const csvInput = document.getElementById('csv-upload-input');
  const processBtn = document.getElementById('process-csv-btn');
  const uploadArea = document.getElementById('csv-upload-area');
  const downloadLink = document.getElementById('download-csv-template');

  downloadLink.addEventListener('click', e => {
    e.preventDefault();
    const csv = ['Full Name,Email,Teacher ID,Gender,Department,Designation,Phone,Joining Date,Password',
      'Dr. Anika Rahman,a.rahman@school.edu,TCH001,Female,Mathematics,Senior Teacher,+8801712345678,2024-01-15,pass123'].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a'); a.href = url; a.download = 'teacher_bulk_template.csv';
    document.body.appendChild(a); a.click(); document.body.removeChild(a); URL.revokeObjectURL(url);
    showToast('Template downloaded', 'info');
  });

  if (uploadArea) uploadArea.addEventListener('click', () => csvInput.click());

  processBtn.addEventListener('click', async () => {
    if (!csvInput.files || !csvInput.files.length) { showToast('Please select a CSV file first', 'error'); return; }
    const reader = new FileReader();
    reader.onload = e => {
      const rows = e.target.result.split(/\r?\n/).filter(r => r.trim());
      if (rows.length < 2) { showToast('CSV must have header + at least one row', 'error'); return; }
      showToast(`Bulk upload: ${rows.length - 1} records processed (demo)`, 'success');
      csvInput.value = '';
    };
    reader.readAsText(csvInput.files[0]);
  });
})();
