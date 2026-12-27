/* 見た目の設定を、最初の描画の前に当てる。<head> で、defer を付けずに読む */
(function(){'use strict';
const root=document.documentElement,key='site-view',view={palette:root.dataset.palette,theme:''};
try{Object.assign(view,JSON.parse(localStorage.getItem(key)||'{}'))}catch{}
const show=()=>{root.dataset.palette=view.palette;view.theme?root.dataset.theme=view.theme:delete root.dataset.theme};show();
window.SiteView={get:k=>view[k],set(k,v){view[k]=v;show();try{localStorage.setItem(key,JSON.stringify(view))}catch{}}};
})();
