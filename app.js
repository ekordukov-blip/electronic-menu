const copy = {
  ru: {
    brand: 'Меню', title: 'Электронное меню', subtitle: 'Напитки, товары для дома, игры и декор.',
    categories: { all: 'Все позиции', drinks: 'Напитки', home: 'Для дома', gaming: 'Игры', decor: 'Декор' },
    catalog: 'Каталог', filter: 'Категории', demo: 'Демо-цена', unavailable: 'Фото недоступно',
    zoom: 'Увеличить фото', close: 'Закрыть фото', footer: 'Цены указаны для примера.'
  },
  en: {
    brand: 'Menu', title: 'Digital menu', subtitle: 'Drinks, home appliances, gaming and décor.',
    categories: { all: 'All items', drinks: 'Drinks', home: 'Home', gaming: 'Gaming', decor: 'Décor' },
    catalog: 'Catalog', filter: 'Categories', demo: 'Demo price', unavailable: 'Photo unavailable',
    zoom: 'Enlarge photo', close: 'Close photo', footer: 'Prices are for illustration.'
  }
};
const query = new URLSearchParams(location.search);
let lang = query.get('lang') === 'en' ? 'en' : 'ru';
let category = 'all';
const byId = id => document.getElementById(id);
const viewer = byId('viewer');
const largePhoto = byId('large-photo');

function element(tag, className, value) {
  const node = document.createElement(tag);
  node.className = className;
  if (value) node.textContent = value;
  return node;
}

function render() {
  const labels = copy[lang];
  document.documentElement.lang = lang;
  document.title = labels.title;
  byId('brand-label').textContent = labels.brand;
  byId('title').textContent = labels.title;
  byId('subtitle').textContent = labels.subtitle;
  byId('footer').textContent = labels.footer;
  document.querySelector('.catalog').setAttribute('aria-label', labels.catalog);
  byId('filters').setAttribute('role', 'group');
  byId('filters').setAttribute('aria-label', labels.filter);
  byId('close').setAttribute('aria-label', labels.close);
  document.querySelectorAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', button.dataset.lang === lang));

  const filters = Object.entries(labels.categories).map(([key, label]) => {
    const button = element('button', 'filter', label);
    button.type = 'button';
    button.dataset.category = key;
    button.setAttribute('aria-pressed', category === key);
    button.addEventListener('click', () => {
      category = key;
      render();
      byId('filters').querySelector('[aria-pressed="true"]').focus();
    });
    return button;
  });
  byId('filters').replaceChildren(...filters);

  const price = new Intl.NumberFormat(lang === 'ru' ? 'ru-RU' : 'en-GB');
  const cards = items.filter(item => category === 'all' || item.category === category).map(item => {
    const [title, description] = item[lang];
    const card = element('article', 'card');
    const photo = element('button', 'photo ' + item.id);
    photo.type = 'button';
    photo.setAttribute('aria-label', labels.zoom + ' — ' + title);
    const img = element('img', 'product-img');
    img.alt = '';
    img.addEventListener('error', () => {
      img.hidden = true;
      photo.disabled = true;
      photo.replaceChildren(element('span', 'fallback', labels.unavailable));
    });
    img.src = item.photo;
    photo.append(img, element('span', 'zoom'));
    photo.addEventListener('click', () => {
      largePhoto.src = img.src;
      largePhoto.alt = title;
      byId('viewer-title').textContent = title;
      viewer.showModal();
    });

    const details = element('div', 'details');
    const amount = element('div', 'amount');
    amount.append(element('strong', 'price', price.format(item.price) + ' ₽'), element('span', 'demo', labels.demo));
    details.append(element('p', 'category', labels.categories[item.category]), element('h2', 'item-title', title), element('p', 'description', description), amount);
    card.append(photo, details);
    return card;
  });
  byId('items').replaceChildren(...cards);
}

document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => {
  lang = button.dataset.lang;
  const url = new URL(location.href);
  if (lang === 'en') url.searchParams.set('lang', 'en');
  else url.searchParams.delete('lang');
  history.replaceState(null, '', url);
  render();
}));
byId('close').addEventListener('click', () => viewer.close());
viewer.addEventListener('click', event => {
  if (event.target === viewer) viewer.close();
});
render();
