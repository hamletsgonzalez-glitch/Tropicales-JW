(function() {
  function isMobile() {
    return /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) || (('ontouchstart' in window || navigator.maxTouchPoints > 0) && window.innerWidth < 1024);
  }

  function applyTheme() {
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    var saved = localStorage.getItem('theme');
    if (saved === 'dark' || (saved === null && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    updateIcon();
  }

  function updateIcon() {
    var btn = document.getElementById('darkToggle');
    if (!btn) return;
    var isDark = document.documentElement.classList.contains('dark');
    btn.innerHTML = isDark ? '<i class="fas fa-sun"></i>' : '<i class="fas fa-moon"></i>';
    btn.setAttribute('aria-label', isDark ? 'Modo claro' : 'Modo oscuro');
  }

  window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  applyTheme();

  document.addEventListener('click', function(e) {
    var btn = e.target.closest('#darkToggle');
    if (btn) {
      var isDark = document.documentElement.classList.contains('dark');
      var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      var newDark = !isDark;
      document.documentElement.classList.toggle('dark', newDark);
      if (newDark === prefersDark) {
        localStorage.removeItem('theme');
      } else {
        localStorage.setItem('theme', newDark ? 'dark' : 'light');
      }
      updateIcon();
    }
  });
})();
