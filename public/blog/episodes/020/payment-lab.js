(() => {
const {defaults, timeline} = window.PaymentLesson;
const get = id => document.getElementById(id);
let cursor = 0;
let timer;
function settings() {
  return Object.fromEntries(Object.keys(defaults).map(key => {
    const input = get(key);
    return [key, input.type === 'checkbox' ? input.checked :
      input.type === 'range' ? Number(input.value) : input.value];
  }));
}
function pause() {
  clearInterval(timer); timer = undefined;
  document.body.classList.remove('playing');
  get('play').textContent = 'Play';
  get('play').setAttribute('aria-pressed', 'false');
}
function render() {
  document.body.classList.toggle('playing', Boolean(timer));
  const config = settings();
  get('duration-label').textContent = config.duration + ' seconds';
  get('timeout-label').textContent = config.timeout + ' seconds';
  const unsafe = timeline(config, false), safe = timeline(config, true);
  const moments = [...new Set([...unsafe, ...safe].map(state => state.time))].sort((a,b) => a-b);
  cursor = Math.min(cursor, moments.length - 1);
  const now = moments[cursor];
  get('time').textContent = 'Illustrative time · t = ' + now + ' seconds';
  get('next').disabled = cursor === moments.length - 1;
  get('previous').disabled = cursor === 0;
  if (get('next').disabled) pause();
  for (const [id, states] of [['traditional', unsafe], ['improved', safe]]) {
    const state = states.findLast(state => state.time <= now);
    get(id).replaceChildren();
    for (const [key, title] of [
      ['caller','Calling thread / customer response'], ['worker','Original executor worker'],
      ['future','Original response CompletableFuture'], ['http','Original HTTP request'],
      ['gateway','Original gateway operation'], ['database','Original attempt in application database'],
      ['charges','Simulated charges'], ['operations','Provider operations'],
      ['reconciliation','Reconciliation'],
    ]) {
      const term = document.createElement('dt'), value = document.createElement('dd');
      term.textContent = title; value.textContent = state[key];
      get(id).append(term, value);
    }
    get(id + '-log').replaceChildren();
    for (const item of state.log) {
      const row = document.createElement('li');
      row.textContent = 't=' + item.time + 's · ' + item.message;
      get(id + '-log').append(row);
    }
  }
}
get('next').onclick = () => { pause(); cursor++; render(); };
get('previous').onclick = () => { pause(); cursor = Math.max(0,cursor-1); render(); };
get('reset').onclick = () => { pause(); cursor = 0; render(); };
get('play').onclick = () => {
  if (timer) { pause(); return; }
  if (get('next').disabled) cursor = 0;
  get('play').textContent = 'Pause';
  get('play').setAttribute('aria-pressed','true');
  timer = setInterval(() => { cursor++; render(); }, 1600);
  render();
};
document.querySelectorAll('input,select').forEach(input => input.oninput = () => {
  pause(); cursor = 0; render();
});
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
render();
})();
