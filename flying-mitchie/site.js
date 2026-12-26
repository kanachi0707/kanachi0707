const dialog = document.querySelector('dialog');
const video = dialog.querySelector('video');
document.querySelector('.movie').addEventListener('click', () => {
  dialog.showModal();
  if (!video.src) video.src = video.dataset.file;
  video.play().catch(() => {
    // Playback may require a second gesture on some mobile browsers.
    video.controls = true;
  });
});
video.addEventListener('error', () => { dialog.querySelector('a').hidden = false; });
dialog.querySelector('.close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  video.pause();
  video.currentTime = 0;
});
