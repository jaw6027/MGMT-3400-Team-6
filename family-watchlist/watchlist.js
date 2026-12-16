'use strict';

const items = [
  { id: 'tee', name: 'Sample crew tee', price: 1800, shipping: 499 },
  { id: 'hoodie', name: 'Sample hoodie', price: 2900, shipping: 600 },
];
const storageKey = 'thats-so-you-family-watchlist-v1';
const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const dollars = (cents) => money.format(cents / 100);
const total = ({ price, shipping }) => shipping === null ? null : price + shipping;
const crossedLimit = (previous, next, limit) =>
  previous !== null && next !== null && previous > limit && next <= limit;

const profiles = document.querySelector('#profiles');
const profileForm = document.querySelector('#profile-form');
const watchForm = document.querySelector('#watch-form');
const simulationForm = document.querySelector('#simulation-form');
const currentTotal = document.querySelector('#current-total');
const watches = document.querySelector('#watches');
const profileStatus = document.querySelector('#profile-status');
const watchStatus = document.querySelector('#watch-status');
const simulationStatus = document.querySelector('#simulation-status');
const storageStatus = document.querySelector('#storage-status');

function initialState() {
  return {
    active: 0,
    profiles: [
      { name: 'Avery', watches: { tee: { limit: 2000, alert: null } } },
      { name: 'Jordan', watches: { tee: { limit: 1700, alert: null } } },
    ],
    observations: Object.fromEntries(items.map(({ id, price, shipping }) => [id, { price, shipping }])),
  };
}

function loadState() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (stored?.profiles?.[stored.active] && stored.observations) return stored;
  } catch {
    storageStatus.hidden = false;
  }
  return initialState();
}

const state = loadState();
const activeProfile = () => state.profiles[state.active];

function saveState() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(state));
    storageStatus.hidden = true;
  } catch {
    storageStatus.hidden = false;
  }
}

function amount(input) {
  return input.value === '' ? null : Math.round(input.valueAsNumber * 100);
}

function renderProfiles() {
  profiles.replaceChildren(...state.profiles.map(({ name }, index) => new Option(name, index)));
  profiles.value = String(state.active);
}

function renderWatches() {
  watches.replaceChildren();
  for (const { id, name } of items) {
    const watch = activeProfile().watches[id];
    if (!watch) continue;

    const item = document.createElement('li');
    const label = document.createElement('strong');
    label.textContent = `${name} · ${dollars(watch.limit)} limit`;
    item.append(label);
    if (watch.alert !== null) {
      const alert = document.createElement('span');
      alert.textContent = `Last alert: total reached ${dollars(watch.alert)}.`;
      item.append(alert);
    }

    const remove = document.createElement('button');
    remove.className = 'text-button remove';
    remove.textContent = 'Remove';
    remove.setAttribute('aria-label', `Remove ${name} from ${activeProfile().name}'s watchlist`);
    remove.addEventListener('click', () => {
      delete activeProfile().watches[id];
      saveState();
      renderWatches();
      watchForm.elements.item.focus();
      watchStatus.textContent = `${name} removed for ${activeProfile().name}.`;
    });
    item.append(remove);
    watches.append(item);
  }
  if (!watches.children.length) {
    const empty = document.createElement('li');
    empty.textContent = `${activeProfile().name} has no watched items yet.`;
    watches.append(empty);
  }
}

function renderObservation() {
  const observation = state.observations[simulationForm.elements.item.value];
  const current = total(observation);
  currentTotal.textContent = current === null
    ? `${dollars(observation.price)} item price · shipping and total unknown`
    : `${dollars(observation.price)} item + ${dollars(observation.shipping)} shipping = ${dollars(current)}`;
}

for (const form of [watchForm, simulationForm]) {
  form.elements.item.replaceChildren(...items.map(({ id, name }) => new Option(name, id)));
}

profiles.addEventListener('change', () => {
  state.active = Number(profiles.value);
  saveState();
  watchForm.reset();
  renderWatches();
  profileStatus.textContent = `Viewing ${activeProfile().name}'s watchlist.`;
  watchStatus.textContent = '';
});

profileForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const name = profileForm.elements.name.value.trim();
  if (!name || state.profiles.some((profile) => profile.name.toLowerCase() === name.toLowerCase())) {
    profileStatus.textContent = 'Enter a unique profile name.';
    return;
  }
  state.profiles.push({ name, watches: {} });
  state.active = state.profiles.length - 1;
  saveState();
  profileForm.reset();
  watchForm.reset();
  renderProfiles();
  renderWatches();
  profileStatus.textContent = `${name} added and selected.`;
  watchStatus.textContent = '';
});

watchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const id = watchForm.elements.item.value;
  const limit = amount(watchForm.elements.limit);
  activeProfile().watches[id] = { limit, alert: null };
  saveState();
  renderWatches();
  watchStatus.textContent = `${dollars(limit)} limit saved for ${activeProfile().name}.`;
});

simulationForm.elements.item.addEventListener('change', () => {
  simulationForm.elements.price.value = '';
  simulationForm.elements.shipping.value = '';
  simulationStatus.textContent = '';
  renderObservation();
});

simulationForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const id = simulationForm.elements.item.value;
  const observation = { price: amount(simulationForm.elements.price), shipping: amount(simulationForm.elements.shipping) };
  const previous = total(state.observations[id]);
  const next = total(observation);
  const notified = [];

  for (const { name, watches: entries } of state.profiles) {
    const watch = entries[id];
    if (watch && crossedLimit(previous, next, watch.limit)) {
      watch.alert = next;
      notified.push(`${name} (${dollars(watch.limit)} limit)`);
    }
  }
  state.observations[id] = observation;
  saveState();
  renderObservation();
  renderWatches();

  if (next === null) {
    simulationStatus.textContent = 'Shipping is unknown. A known total is needed before checking a crossing.';
  } else if (previous === null) {
    simulationStatus.textContent = 'Total recorded. The next known total can be checked for a crossing.';
  } else {
    simulationStatus.textContent = notified.length
      ? `New alert for ${notified.join(', ')} at ${dollars(next)}.`
      : 'No new alert. The total did not cross a watched limit.';
  }
});

renderProfiles();
renderWatches();
renderObservation();
