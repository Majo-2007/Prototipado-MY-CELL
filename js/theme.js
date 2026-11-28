const themePreferenceKey = 'my-cell-theme';

function readTheme() {
  try {
    return localStorage.getItem(themePreferenceKey) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

document.documentElement.dataset.theme = readTheme();

function themeButton() {
  const dark = document.documentElement.dataset.theme === 'dark';
  return '<button type="button" class="theme-toggle" aria-label="Tema oscuro" aria-pressed="' +
    dark + '" onclick="toggleTheme()">' +
    '<span class="theme-moon" aria-hidden="true"><i class="fa-solid fa-moon"></i></span>' +
    '<span class="theme-sun" aria-hidden="true"><i class="fa-solid fa-sun"></i></span>' +
    '<span class="theme-caption">Tema</span></button>';
}

function toggleTheme() {
  const dark = document.documentElement.dataset.theme !== 'dark';
  const next = dark ? 'dark' : 'light';
  document.documentElement.dataset.theme = next;
  document.querySelectorAll('.theme-toggle').forEach(button => {
    button.setAttribute('aria-pressed', String(dark));
  });
  try {
    localStorage.setItem(themePreferenceKey, next);
  } catch {
    // The toggle still works when storage is unavailable.
  }
}
