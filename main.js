const button = document.querySelector('.menu-toggle');
const navigation = document.querySelector('.nav-row');
button.addEventListener('click', () => {
  const expanded = button.getAttribute('aria-expanded') === 'true';
  button.setAttribute('aria-expanded', String(!expanded));
  button.textContent = expanded ? '菜单' : '收起';
  navigation.classList.toggle('is-open', !expanded);
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
    button.click();
    button.focus();
  }
});
document.querySelectorAll('.nav-row a').forEach((link) => {
  link.addEventListener('click', () => {
    if (button.getAttribute('aria-expanded') === 'true') button.click();
  });
});
document.querySelectorAll('.proto-table-wrap').forEach((region, index) => {
  region.tabIndex = 0;
  region.setAttribute('role', 'region');
  region.setAttribute('aria-label', `实验数据表 ${index + 1}，可横向滚动`);
});

const content = document.querySelector('main');
const imagePreview = document.createElement('dialog');
imagePreview.id = 'image-preview';
imagePreview.className = 'image-lightbox';
imagePreview.setAttribute('aria-label', '图片预览');
imagePreview.setAttribute('aria-describedby', 'image-preview-caption');
imagePreview.innerHTML = '<figure><img alt="" /><figcaption id="image-preview-caption"></figcaption></figure>';
document.body.append(imagePreview);
const enlargedImage = imagePreview.querySelector('img');
const imageCaption = imagePreview.querySelector('figcaption');
let imageTrigger;

function prepareImages(root) {
  const images = root.matches?.('img') ? [root] : root.querySelectorAll('img');
  images.forEach((image) => {
    const trigger = image.closest('a, button') || image;
    if (trigger === image) {
      trigger.tabIndex = 0;
      trigger.setAttribute('role', 'button');
      trigger.setAttribute('aria-label', `放大${image.alt || '图片'}`);
    }
    trigger.setAttribute('aria-haspopup', 'dialog');
    trigger.setAttribute('aria-controls', 'image-preview');
  });
}

prepareImages(content);
// Node photos on the prototype page are replaced when a different node is selected.
new MutationObserver((changes) => {
  changes.forEach((change) => change.addedNodes.forEach((node) => {
    if (node.nodeType === Node.ELEMENT_NODE) prepareImages(node);
  }));
}).observe(content, { childList: true, subtree: true });

content.addEventListener('click', (event) => {
  const image = event.target.closest('img') || event.target.closest('a, button')?.querySelector('img');
  if (!image || !content.contains(image)) return;
  event.preventDefault();
  imageTrigger = image.closest('a, button') || image;
  enlargedImage.src = image.currentSrc || image.src;
  enlargedImage.alt = image.alt;
  imageCaption.textContent = image.closest('figure')?.querySelector('figcaption')?.textContent || image.alt;
  imagePreview.showModal();
});

content.addEventListener('keydown', (event) => {
  if (event.target.matches('img[role="button"]') && ['Enter', ' '].includes(event.key)) {
    event.preventDefault();
    event.target.click();
  }
});

imagePreview.addEventListener('click', (event) => {
  if (event.target !== imagePreview) return;
  const bounds = imagePreview.getBoundingClientRect();
  if (
    event.clientX < bounds.left || event.clientX > bounds.right ||
    event.clientY < bounds.top || event.clientY > bounds.bottom
  ) {
    imagePreview.close();
  }
});

imagePreview.addEventListener('close', () => {
  if (!imagePreview.open && imageTrigger?.isConnected) {
    imageTrigger.focus({ preventScroll: true });
  }
});
