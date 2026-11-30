const newsArchive = document.querySelector('.news-archive');
const lightbox = document.querySelector('.news-lightbox');
const lightboxCaption = lightbox.querySelector('figcaption');
const previewImage = lightbox.querySelector('img');
let previewTrigger;

newsArchive.addEventListener('click', (event) => {
  const trigger = event.target.closest('.news-card-media button, .news-card-media a');
  if (!trigger) return;

  const image = trigger.querySelector('img');
  if (!image) return;

  event.preventDefault();
  previewTrigger = trigger;
  previewImage.src = trigger.getAttribute('href') || image.currentSrc || image.src;
  previewImage.alt = image.alt;
  lightboxCaption.textContent = trigger.closest('figure').querySelector('figcaption')?.textContent || image.alt;
  lightbox.showModal();
});

lightbox.addEventListener('click', (event) => {
  if (event.target !== lightbox) return;
  const bounds = lightbox.getBoundingClientRect();
  if (
    event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom
  ) {
    lightbox.close();
  }
});

lightbox.addEventListener('close', () => {
  if (!lightbox.open) previewTrigger?.focus({ preventScroll: true });
});
