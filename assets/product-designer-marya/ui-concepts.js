document.querySelectorAll('[data-concept-toggle]').forEach((button) => {
  const screen = document.getElementById(button.getAttribute('aria-controls'));
  const after = screen.querySelector('[data-after]');
  const before = screen.querySelector('[data-before]');

  button.addEventListener('click', () => {
    const showBefore = button.getAttribute('aria-pressed') !== 'true';
    after.hidden = showBefore;
    before.hidden = !showBefore;
    screen.classList.toggle('is-before', showBefore);
    button.setAttribute('aria-pressed', String(showBefore));
    button.textContent = showBefore ? 'Показать после' : 'Показать до';
  });
});
