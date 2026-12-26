const byId = id => document.getElementById(id);
byId('year').textContent = new Date().getFullYear();

const themeButton = byId('theme');
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
}
let preference;
try { preference = localStorage.getItem('theme'); } catch { /* Storage may be disabled. */ }
setTheme(preference ? preference === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);
themeButton.hidden = false;
themeButton.addEventListener('click', () => {
  setTheme(document.documentElement.dataset.theme !== 'dark');
  try { localStorage.setItem('theme', document.documentElement.dataset.theme); } catch { /* Keep this session's choice. */ }
});

const photos = [
  'Nico Kuzak',
  'Nico and a friend at an outdoor wedding',
  'Nico and friends supporting Argentina at the World Cup',
  'Nico and three friends in formalwear'
];
let photo = 0;
byId('next-photo').hidden = false;
byId('next-photo').addEventListener('click', () => {
  photo = (photo + 1) % photos.length;
  byId('portrait').src = 'images/web/nico' + (photo + 1) + '.webp?v=2';
  byId('portrait').alt = photos[photo];
  byId('counter').textContent = (photo + 1) + ' / ' + photos.length;
});

// Each frame is a local illustration. The tours never connect to the apps.
const tours = new Map([
  ['fretbook', [
    { label: 'Clip', frame: '#recording', title: 'Start with a recording',
      detail: 'Here’s a six-second guitar warm-up. Fretbook turns the recording into a first draft of the tab.' },
    { label: 'Tab', frame: '', title: 'Follow the notes',
      detail: 'Each line is a guitar string. The blue marker follows the recording, highlighting the fifth fret here.' },
    { label: 'Loop', frame: '#loop', title: 'Practice the tricky bar',
      detail: 'The second bar repeats at 75% speed. That gives you more time to reach the eighth fret without restarting the whole clip.' }
  ]],
  ['canvas-garage', [
    { label: 'Floor', frame: '#choose', title: 'Pick a floor',
      detail: 'Every level looks the same. In this example, the driver parks on floor 5 and selects it to see the layout.' },
    { label: 'Spot', frame: '', title: 'Mark the spot',
      detail: 'The spaces have no numbers. A tap marks the car halfway along the right wall, across from the elevators.' },
    { label: 'Widget', frame: '#widget', title: 'Find the car later',
      detail: 'The iPhone widget shows floor 5 and a small map of the same spot, so the driver knows where to go before stepping into the elevator.' }
  ]]
]);

const dialog = byId('tour');
const steps = byId('steps');
function syncTour() {
  const project = location.hash.slice(1);
  const tour = tours.get(project);
  if (!tour) {
    if (dialog.open) dialog.close();
    return;
  }

  const card = document.querySelector('a.preview[href="#' + project + '"]').closest('article');
  byId('project-name').textContent = card.querySelector('h3').textContent;
  const access = card.querySelector('.access');
  dialog.querySelector('.access').href = access.href;
  dialog.querySelector('.access').setAttribute('aria-label', access.getAttribute('aria-label'));

  function showStep(index) {
    const step = tour[index];
    byId('scene').src = 'images/' + project + '.svg' + step.frame;
    byId('step-title').textContent = step.title;
    byId('step-detail').textContent = step.detail;
    for (const [i, button] of Array.from(steps.children).entries()) {
      button.setAttribute('aria-current', i === index ? 'step' : 'false');
    }
    byId('next').textContent = index === tour.length - 1 ? 'Replay ↻' : 'Next →';
    byId('next').onclick = () => showStep((index + 1) % tour.length);
  }

  steps.replaceChildren(...tour.map((step, index) => {
    const button = document.createElement('button');
    button.textContent = (index + 1) + '. ' + step.label;
    button.onclick = () => showStep(index);
    return button;
  }));
  showStep(0);
  if (!dialog.open) dialog.showModal();
}

byId('close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target !== dialog) return;
  const rect = dialog.getBoundingClientRect();
  if (event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
});
dialog.addEventListener('close', () => {
  if (tours.has(location.hash.slice(1))) history.replaceState(null, '', location.pathname + location.search);
});
window.addEventListener('hashchange', syncTour);
syncTour();
