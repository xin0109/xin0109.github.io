// Opens photographs in PhotoSwipe (MIT licence, kept in /vendor). Without JavaScript the links open the picture file.
const links = document.querySelectorAll('.wall a');
if (links.length) {
  const zh = document.documentElement.lang.startsWith('zh');
  const css = document.createElement('link');
  css.rel = 'stylesheet'; css.href = '/vendor/photoswipe/photoswipe.css';
  document.head.prepend(css);
  const { default: Lightbox } = await import('/vendor/photoswipe/photoswipe-lightbox.esm.min.js');
  const box = new Lightbox({
    gallery: 'main', children: '.wall a', pswpModule: () => import('/vendor/photoswipe/photoswipe.esm.min.js'),
    bgOpacity: 1, wheelToZoom: true, padding: { top: 56, bottom: 64, left: 0, right: 0 },
    closeTitle: zh ? '关闭' : 'Close', zoomTitle: zh ? '缩放' : 'Zoom', arrowPrevTitle: zh ? '上一张' : 'Previous', arrowNextTitle: zh ? '下一张' : 'Next',
    errorMsg: zh ? '这张照片没有加载出来，请检查网络后重试。' : 'This photograph did not load. Check your connection and try again.',
  });
  box.on('uiRegister', () => box.pswp.ui.registerElement({
    name: 'caption', order: 9, isButton: false, appendTo: 'root',
    onInit: (el, pswp) => pswp.on('change', () => { el.textContent = pswp.currSlide.data.element?.dataset.caption ?? ''; }),
  }));
  box.init();
}

// The phone menu closes with Escape or a tap outside it.
const menu = document.querySelector('.menu');
addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { menu.open = false; menu.firstElementChild.focus(); } });
addEventListener('click', e => { if (menu.open && !menu.contains(e.target)) menu.open = false; });
addEventListener('pageshow', () => { menu.open = false; });
