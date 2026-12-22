const grid = document.querySelector('#catalog');
const featured = document.querySelector('#featured');
const filters = document.querySelector('#filters');
const detail = document.querySelector('#detail');

function productButtons(product) {
  const buttons = element('div', undefined, 'actions');
  const add = action(product.isAvailable ? 'В корзину' : 'Нет в наличии', () => {
    changeQuantity(product.id, 1);
    add.textContent = 'В корзине ' + cart.filter(id => id === product.id).length + ' · ещё +';
  });
  add.disabled = !product.isAvailable;
  const favorite = action('', () => {
    if (favorites.has(product.id)) favorites.delete(product.id);
    else favorites.add(product.id);
    saveList('beerclick-favorites', [...favorites]);
    if (filters?.elements.favorites.checked) renderCatalog();
    else updateFavorite();
  });
  function updateFavorite() {
    const selected = favorites.has(product.id);
    favorite.textContent = selected ? '★ В избранном' : '☆ В избранное';
    favorite.setAttribute('aria-pressed', String(selected));
  }
  updateFavorite();
  buttons.append(add, favorite);
  return buttons;
}

function productImage(product) {
  const img = element('img');
  img.src = 'img/' + product.image;
  img.alt = product.title;
  img.width = 720;
  img.height = 360;
  return img;
}

function makeCard(product) {
  const card = element('article', undefined, 'product-card');
  const image = productImage(product);
  image.classList.add('product-card__image');
  image.loading = 'lazy';
  const badge = element('span', product.category, 'product-card__badge');
  const bottom = element('div', undefined, 'product-card__bottom');
  const link = element('a', 'Подробнее', 'button');
  link.href = 'product.html?id=' + product.id;
  link.setAttribute('aria-label', 'Подробнее о товаре ' + product.title);
  bottom.append(element('strong', product.price + ' ₽'), link);
  card.append(badge, image, element('h3', product.title), element('p', product.description),
    bottom, productButtons(product));
  return card;
}

function renderCatalog() {
  const fields = filters.elements;
  const query = fields.search.value.toLowerCase().trim();
  const category = fields.category.value;
  const limit = fields.price.value === '' ? Infinity : fields.price.valueAsNumber;
  // Сортировка товаров
  const result = products.filter(p => p.title.toLowerCase().includes(query)
    && (!category || p.category === category)
    && p.price <= limit
    && (!fields.favorites.checked || favorites.has(p.id)));
  const sorting = fields.sort.value;
  if (sorting === 'asc') result.sort((a, b) => a.price - b.price);
  if (sorting === 'desc') result.sort((a, b) => b.price - a.price);
  if (sorting === 'name') result.sort((a, b) => a.title.localeCompare(b.title, 'ru'));
  document.querySelector('#summary').textContent = 'Найдено ' + result.length + ' из ' + products.length;
  grid.replaceChildren(...result.map(makeCard));
  if (!result.length) {
    grid.append(element('p', 'Совпадений нет. Измените условия поиска.'),
      action('Показать все', () => filters.reset()));
  }
}

function renderDetails() {
  const anchorId = location.hash.match(/^#item-(\d+)$/)?.[1];
  const id = new URLSearchParams(location.search).get('id') ?? anchorId ?? '1';
  const product = products.find(p => String(p.id) === id);
  if (!product) {
    detail.append(element('p', 'Товар не найден', 'work-area'));
    return;
  }
  document.title = product.title + ' — BEERCLICK';
  const article = element('article', undefined, 'product-detail');
  article.classList.add('work-area');
  const info = element('div');
  const wrap = element('div', undefined, 'table-wrapper');
  const table = document.createElement('table');
  table.createCaption().textContent = 'Характеристики';
  const header = table.createTHead().insertRow();
  header.append(element('th', 'Параметр'), element('th', 'Значение'));
  for (const cell of header.cells) cell.scope = 'col';
  const body = table.createTBody();
  for (const [key, value] of [['Категория', product.category], ['Цвет', product.color], ['Размер', product.size]]) {
    const label = element('th', key);
    label.scope = 'row';
    body.insertRow().append(label, element('td', value));
  }
  wrap.append(table);
  info.append(element('h2', product.title), element('p', product.description),
    element('strong', product.price + ' ₽'), wrap, productButtons(product));
  if (product.isAvailable) {
    const link = element('a', 'Оформить заявку', 'button');
    link.href = 'order.html?id=' + product.id;
    info.querySelector('.actions').append(link);
  }
  article.append(productImage(product), info);
  detail.append(article);
}

if (featured) featured.append(...products.slice(0, 3).map(makeCard));
if (detail) renderDetails();
if (filters && grid) {
  filters.addEventListener('submit', event => event.preventDefault());
  filters.elements.search.addEventListener('input', renderCatalog);
  filters.elements.price.addEventListener('input', renderCatalog);
  filters.addEventListener('change', renderCatalog);
  filters.addEventListener('reset', () => setTimeout(renderCatalog, 0));
  renderCatalog();
}
