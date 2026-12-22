const help = document.querySelector('#help');
if (help) {
  document.querySelector('#explain').addEventListener('click', () => help.showModal());
}
