(() => {
  const list=document.querySelector('.publications-list');
  const locale=document.documentElement.lang;
  const zh=locale.startsWith('zh');
  let host=document;
  // In the side-by-side preview, use the whole comparison window for detailed figures.
  if (window.parent!==window) {
    try {
      if (window.parent.document.body.hasAttribute('data-compare-lora')) host=window.parent.document;
    } catch { /* A third-party frame gets an independent local viewer. */ }
  }
  let dialog;
  function showFigure(link) {
    if (!dialog) {
      dialog=host.createElement('dialog');
      dialog.className='figure-viewer';
      dialog.lang=locale;
      dialog.setAttribute('aria-labelledby','figure-name');
      dialog.innerHTML='<div class="figure-tools"><p id="figure-name" class="figure-name"></p><button type="button" class="figure-size"></button><button type="button" class="figure-close" autofocus>×</button></div><div class="figure-stage"><img alt=""></div>';
      dialog.querySelector('.figure-close').ariaLabel=zh?'关闭配图':'Close figure';
      host.body.append(dialog);
      const img=dialog.querySelector('img'),zoom=dialog.querySelector('.figure-size'),stage=dialog.querySelector('.figure-stage');
      function toggle(event) {
        const rect=img.getBoundingClientRect();
        const x=event.target===img?(event.clientX-rect.left)/rect.width:0.5;
        const y=event.target===img?(event.clientY-rect.top)/rect.height:0.5;
        const big=dialog.classList.toggle('is-zoomed');
        zoom.textContent=big?(zh?'适应窗口':'Fit'):'100%';
        stage.scrollLeft=big?x*img.width-stage.clientWidth/2:0;
        stage.scrollTop=big?y*img.height-stage.clientHeight/2:0;
      }
      zoom.addEventListener('click',toggle);
      img.addEventListener('click',toggle);
      dialog.querySelector('.figure-close').onclick=()=>dialog.close();
      dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
      window.addEventListener('pagehide',()=>dialog.remove(),{once:true});
    }
    const image=dialog.querySelector('img');
    dialog.classList.remove('is-zoomed');
    dialog.querySelector('.figure-size').textContent='100%';
    dialog.querySelector('.figure-name').textContent=link.closest('article').querySelector('.paper-title').textContent;
    image.alt=link.querySelector('img').alt;
    image.src=link.href;
    dialog.onclose=()=>link.focus({preventScroll:true});
    dialog.showModal();
  }
  list.addEventListener('click',e=>{
    const button=e.target.closest('.summary-toggle');
    if (button) {
      const body=document.getElementById(button.getAttribute('aria-controls'));
      body.hidden=!body.hidden;
      button.setAttribute('aria-expanded',String(!body.hidden));
      return;
    }
    const link=e.target.closest('.figure-link');
    if (link && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && typeof HTMLDialogElement!=='undefined') {
      e.preventDefault();
      showFigure(link);
    }
  });
})();
