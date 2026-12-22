const form = document.querySelector('#order-form');
if (form) {
  const params = new URLSearchParams(location.search);
  const fields = form.elements;
  form.noValidate = true;
  for (const product of products) {
    if (product.isAvailable) fields.topic.add(new Option(product.title, product.id));
  }
  const success = document.querySelector('#success');
  if (params.has('id')) fields.topic.value = params.get('id');
  if (params.has('cart') && cart.length) {
    fields.topic.add(new Option('Корзина · ' + cartTotal() + ' ₽', 'cart'));
    fields.topic.value = 'cart';
  }
  const rules = {
    name: field => field.value.trim().length >= 2 || 'Введите имя из двух или более символов.',
    email: field => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value.trim()) || 'Введите адрес вида name@example.org.',
    phone: field => /^\+?[0-9 ()-]+$/.test(field.value.trim())
      && [10, 11].includes(field.value.replace(/\D/g, '').length) || 'Проверьте телефон. Нужно 10 или 11 цифр.',
    topic: field => !!field.value || 'Выберите тему.',
    agreement: field => field.checked || 'Подтвердите согласие.'
  };
  function validate(name) {
    const field = fields.namedItem(name);
    const result = rules[name](field);
    document.getElementById(name + '-error').textContent = result === true ? '' : result;
    field.setAttribute('aria-invalid', String(result !== true));
    return result === true;
  }
  form.addEventListener('input', event => {
    success.textContent = '';
    if (event.target.getAttribute('aria-invalid') === 'true') validate(event.target.name);
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    success.textContent = '';
    const errors = Object.keys(rules).filter(name => !validate(name));
    if (errors.length) {
      fields.namedItem(errors[0]).focus();
      return;
    }
    form.reset();
    success.textContent = 'Заявка подготовлена. Это демонстрация, данные не отправлялись.';
  });
}
