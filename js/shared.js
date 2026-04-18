(function () {
  // Date string
  const dateEl = document.getElementById('datestr');
  if (dateEl) {
    dateEl.textContent = new Date().toLocaleDateString('en-US', {
      weekday: 'long', month: 'long', day: 'numeric', year: 'numeric'
    });
  }

  // Dark mode (persist)
  const saved = localStorage.getItem('nirikkha-theme');
  if (saved === 'dark') {
    document.documentElement.classList.add('dark');
    const ic = document.getElementById('theme-ic');
    if (ic) ic.textContent = 'light_mode';
  }

  window.toggleTheme = function () {
    const isDark = document.documentElement.classList.toggle('dark');
    localStorage.setItem('nirikkha-theme', isDark ? 'dark' : 'light');
    const ic = document.getElementById('theme-ic');
    if (ic) ic.textContent = isDark ? 'light_mode' : 'dark_mode';
  };

  window.toggleSidebar = function () {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('overlay').classList.toggle('open');
  };

  window.closeSidebar = function () {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('overlay').classList.remove('open');
  };

  // Highlight active nav link based on current page
  const page = location.pathname.split('/').pop() || 'admin.html';
  document.querySelectorAll('.nav-item, .bn-item').forEach(el => {
    const href = el.getAttribute('href');
    if (href && href === page) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });
})();
