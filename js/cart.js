// Работа с корзиной
function readList(key) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    return Array.isArray(saved) ? saved.filter(id => products.some(p => p.id === id)) : [];
  } catch {
    return [];
  }
}

function saveList(key, ids) {
  try { localStorage.setItem(key, JSON.stringify(ids)); }
  catch { }
}

let cart = readList('beerclick-cart').filter(id => products.find(p => p.id === id).isAvailable);
const favorites = new Set(readList('beerclick-favorites'));
const basket = document.querySelector('#basket');

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.classList.add(className);
  return node;
}

function action(label, onClick) {
  const button = element('button', label, 'button');
  button.type = 'button';
  button.addEventListener('click', onClick);
  return button;
}

function cartTotal() {
  return cart.reduce((sum, id) => sum + products.find(p => p.id === id).price, 0);
}

function changeQuantity(id, amount) {
  if (amount > 0) cart.push(id);
  else if (amount === 0) cart = cart.filter(item => item !== id);
  else if (cart.includes(id)) cart.splice(cart.indexOf(id), 1);
  saveList('beerclick-cart', cart);
  renderCart();
}

function renderCart() {
  document.querySelector('[data-count]').textContent = '(' + cart.length + ')';
  if (!basket) return;
  basket.replaceChildren();
  const checkout = document.querySelector('#checkout');
  checkout.hidden = !cart.length;
  if (!cart.length) basket.append(element('p', 'Здесь пока пусто. Выберите канцтовары в каталоге.'));
  for (const id of new Set(cart)) {
    const item = products.find(p => p.id === id);
    const qty = cart.filter(value => value === id).length;
    const row = element('div', undefined, 'cart-row');
    const minus = action('−', () => changeQuantity(id, -1));
    const plus = action('+', () => changeQuantity(id, 1));
    minus.setAttribute('aria-label', 'Уменьшить количество ' + item.title);
    plus.setAttribute('aria-label', 'Увеличить количество ' + item.title);
    row.append(element('strong', item.title), minus, element('span', qty), plus,
      element('span', item.price * qty + ' ₽'), action('Удалить', () => changeQuantity(id, 0)));
    basket.append(row);
  }
  document.querySelector('#total').textContent = 'Итого ' + cartTotal() + ' ₽';
}
renderCart();
