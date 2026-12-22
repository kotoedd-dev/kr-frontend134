(() => {
  const widget = document.querySelector('[data-ai-chat]');
  if (!widget) return;

  // Разметка помощника
  widget.innerHTML = `
    <section id="bubble" hidden aria-labelledby="question">
      <h2 id="question">Что вы хотите сделать?</h2>
      <div id="answer" role="status" aria-live="polite"></div>
      <form>
        <textarea rows="2" aria-label="Вопрос о сайте, HTML или CSS" maxlength="250" placeholder="Спросите о сайте, HTML или CSS и нажмите «Поиск»" required></textarea>
        <button class="command search" type="submit">Поиск</button>
      </form>
      <button class="command" id="dismiss" type="button">Закрыть</button>
      <svg class="tail" viewBox="0 0 19 27" aria-hidden="true">
        <path fill="#ffffcc" stroke="black" stroke-width="2" d="M1 1L17 24V1"/>
      </svg>
    </section>
    <div class="desk">
      <div class="window">
        <div class="bar"><button id="minimise" type="button" title="Свернуть помощника" aria-label="Свернуть помощника">×</button></div>
        <button id="helper" type="button" aria-controls="bubble" aria-expanded="false" aria-label="Показать или скрыть поле вопроса">
          <img src="img/logo_bc.png" width="192" height="192" alt="Логотип BEERCLICK">
        </button>
      </div>
    </div>
    <button id="restore" hidden>Помощник</button>
  `;

  const bubble = widget.querySelector('#bubble');
  const helper = widget.querySelector('#helper');
  const desk = widget.querySelector('.desk');
  const restore = widget.querySelector('#restore');
  const input = widget.querySelector('textarea');
  const form = widget.querySelector('form');
  const answer = widget.querySelector('#answer');

  // Ответы на вопросы
  const topics = [
    [/контакт|почт|телефон сайта|связаться|адрес/, 'Адрес, почта и телефон есть на странице контактов.', null, 'contacts.html', 'Контакты'],
    [/популяр/, 'Этот раздел расположен на главной странице.', null, 'index.html#popular', 'Популярные товары'],
    [/карточк|характеристик|beerclick/i, 'На странице учебного товара есть описание и таблица характеристик.', null, 'product.html', 'Карточка BEERCLICK'],
    [/каталог|товар|фильтр/, 'В каталоге есть список учебных товаров и панель фильтров.', null, 'catalog.html', 'Каталог'],
    [/главн/, 'На главной странице собраны основные разделы проекта.', null, 'index.html', 'Главная'],
    [/привет|здравств|что (ты )?умеешь|помощь/, 'Я могу показать разделы сайта и примеры вёрстки. Попробуйте «Где каталог?» или «Как выровнять блок по центру?»'],

    [/центр|center|выровн/, 'У родителя включите Grid. Свойство place-items выровняет дочерний блок по обеим осям. Для вертикального выравнивания нужна свободная высота.', '.parent {\n  display: grid;\n  place-items: center;\n  min-height: 200px;\n}'],
    [/подключ|стил.*html/, 'Вставьте ссылку на файл стилей в раздел <head>. Путь считается от HTML-файла.', '<link rel="stylesheet" href="style.css">'],
    [/картин|изображ|img|фото/, 'Укажите путь в src. В alt кратко опишите смысл изображения. Ограничьте ширину, чтобы картинка помещалась на телефоне.', '<img src="cat.png" alt="Рыжий кот">\n\nimg { max-width: 100%; height: auto; }'],
    [/ссыл|href/, 'Укажите адрес в href. Для перехода к части страницы используйте её id с символом #.', '<a href="#lesson">К уроку</a>\n<h2 id="lesson">Первый урок</h2>'],
    [/отступ|padding|margin/, 'Padding задаёт отступ внутри рамки, margin — снаружи. У соседних элементов Flex или Grid расстояние удобно задавать через gap.', '.note { padding: 12px; margin: 8px; }'],
    [/телефон|мобиль|адаптив|@media/, 'Медиазапрос применяет стили при заданной ширине окна. Здесь на узких экранах останется одна колонка.', '@media (max-width: 600px) {\n  .grid { grid-template-columns: 1fr; }\n}'],
    [/сетк|grid|колон/, 'Grid раскладывает элементы по строкам и столбцам. Для двух одинаковых колонок задайте две доли по 1fr.', '.grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 12px;\n}'],
    [/flex|флекс|в ряд/, 'Flex располагает дочерние элементы в ряд. Добавьте перенос, чтобы они помещались в узком окне.', '.row {\n  display: flex;\n  flex-wrap: wrap;\n  gap: 12px;\n}'],
    [/цвет|фон|color/, 'Свойство color меняет цвет текста, а background-color задаёт фон.', 'body { color: navy; background-color: white; }'],
    [/html|css|разметк/, 'HTML задаёт структуру документа, CSS отвечает за оформление. Например, можно создать абзац и задать ему цвет через класс.', '<p class="hello">Привет!</p>\n\n.hello { color: navy; }']
  ];

  function setOpen(open) {
    bubble.hidden = !open;
    helper.setAttribute('aria-expanded', String(open));
    if (open) {
      input.focus();
      input.select();
    } else {
      helper.focus();
    }
  }

  helper.onclick = () => setOpen(bubble.hidden);
  widget.querySelector('#dismiss').onclick = () => setOpen(false);
  widget.querySelector('#minimise').onclick = () => {
    setOpen(false);
    desk.hidden = true;
    restore.hidden = false;
    restore.focus();
  };
  restore.onclick = () => {
    restore.hidden = true;
    desk.hidden = false;
    setOpen(true);
  };
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !bubble.hidden) setOpen(false);
  });
  input.onkeydown = event => {
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      form.requestSubmit();
    }
  };
  form.onsubmit = event => {
    event.preventDefault();
    const query = input.value.trim().toLowerCase();
    if (!query) {
      input.value = '';
      input.reportValidity();
      return;
    }
    const topic = topics.find(([pattern]) => pattern.test(query));
    answer.textContent = topic ? topic[1] :
      'В локальной справке нет такого ответа. Спросите про каталог, контакты, картинки, отступы, Flex или Grid.';
    if (topic?.[2]) {
      const sample = document.createElement('code');
      sample.textContent = topic[2];
      answer.append(sample);
    }
    if (topic?.[3]) {
      const link = document.createElement('a');
      link.href = topic[3];
      link.textContent = topic[4];
      answer.append(' ', link);
    }
    answer.scrollTop = 0;
    input.focus();
    input.select();
  };
})();
