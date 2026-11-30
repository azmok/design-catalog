(()=>{
  for(const img of document.querySelectorAll('.preview img[data-remote]')){
    const placeholder=img.nextElementSibling;
    const reveal=()=>{if(img.naturalWidth>0){img.hidden=false;placeholder.hidden=true;}};
    const fallback=()=>{if(img.dataset.remote&&!img.dataset.tried){img.dataset.tried='1';img.referrerPolicy='no-referrer';img.src=img.dataset.remote;}else{img.hidden=true;placeholder.hidden=false;}};
    img.addEventListener('load',reveal);img.addEventListener('error',fallback);
    if(img.complete){if(img.naturalWidth)reveal();else fallback();}
  }
})();
