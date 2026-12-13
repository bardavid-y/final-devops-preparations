const healthBadge = document.getElementById('health-badge');
const refreshBtn = document.getElementById('refresh-btn');
const itemForm = document.getElementById('item-form');
const itemInput = document.getElementById('item-input');
const addBtn = document.getElementById('add-btn');
const feedback = document.getElementById('feedback');
const itemsList = document.getElementById('items-list');
const itemCount = document.getElementById('item-count');
const emptyState = document.getElementById('empty-state');

function setFeedback(message) {
  feedback.textContent = message || '';
}

function updateHealthBadge(connected) {
  healthBadge.className = `badge ${connected ? 'badge-ok' : 'badge-warn'}`;
  healthBadge.textContent = connected ? 'DB Connected' : 'DB Disconnected';
}

function renderItems(items) {
  itemsList.innerHTML = '';
  itemCount.textContent = String(items.length);

  if (items.length === 0) {
    emptyState.classList.remove('hidden');
    return;
  }

  emptyState.classList.add('hidden');

  for (const item of items) {
    const li = document.createElement('li');
    li.className = 'item-row';

    const nameSpan = document.createElement('span');
    nameSpan.className = 'item-name';
    nameSpan.textContent = item.name;

    const deleteBtn = document.createElement('button');
    deleteBtn.className = 'btn-delete';
    deleteBtn.type = 'button';
    deleteBtn.textContent = 'Delete';
    deleteBtn.addEventListener('click', () => deleteItem(item._id));

    li.append(nameSpan, deleteBtn);
    itemsList.appendChild(li);
  }
}

async function fetchHealth() {
  try {
    const res = await fetch('/health');
    const data = await res.json();
    const connected = res.ok && data.database === 'connected';
    updateHealthBadge(connected);
    return connected;
  } catch {
    updateHealthBadge(false);
    return false;
  }
}

async function fetchItems() {
  try {
    const res = await fetch('/items');
    const data = await res.json();

    if (!res.ok) {
      renderItems([]);
      setFeedback(data.error || 'Could not load items');
      return;
    }

    setFeedback('');
    renderItems(data);
  } catch {
    renderItems([]);
    setFeedback('Server unreachable');
  }
}

async function deleteItem(id) {
  setFeedback('');
  try {
    const res = await fetch(`/items/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    const data = await res.json();

    if (!res.ok) {
      setFeedback(data.error || 'Failed to delete item');
      return;
    }

    await fetchItems();
  } catch {
    setFeedback('Failed to delete item');
  }
}

itemForm.addEventListener('submit', async (event) => {
  event.preventDefault();
  const name = itemInput.value.trim();
  if (!name) return;

  addBtn.disabled = true;
  setFeedback('');

  try {
    const res = await fetch('/items', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    const data = await res.json();

    if (!res.ok) {
      setFeedback(data.error || 'Failed to add item');
      return;
    }

    itemInput.value = '';
    await fetchItems();
  } catch {
    setFeedback('Failed to add item');
  } finally {
    addBtn.disabled = false;
  }
});

async function refreshAll() {
  refreshBtn.disabled = true;
  await fetchHealth();
  await fetchItems();
  refreshBtn.disabled = false;
}

refreshBtn.addEventListener('click', refreshAll);

refreshAll();
