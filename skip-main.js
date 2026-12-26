// These viewers use the URL fragment for the selected song, scene or model.
document.querySelector('.skip-to-main').addEventListener('click', event => {
  event.preventDefault();
  document.getElementById('main-content').focus();
});
