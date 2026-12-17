(function () {
  try {
    var saved = localStorage.getItem('fitin_theme_v1');
    var prefersDark =
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {
    // Ignore storage access errors
  }
})();
