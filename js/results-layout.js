const search=document.querySelector('.search-section'), result=document.querySelector('#result');
if(search&&result&&!document.body.classList.contains('inner-page')){
 const bar=document.createElement('div');bar.className='result-toolbar';bar.hidden=true;
 const back=document.createElement('a');back.href='./';back.textContent='→ الرئيسية';
 const change=document.createElement('button');change.type='button';change.textContent='بحث جديد / مقارنة';
 bar.append(back,change);search.prepend(bar);
 change.onclick=()=>{document.body.classList.remove('compact-search');change.setAttribute('aria-expanded','true');search.querySelector('#barcode')?.focus();};
 document.addEventListener('mansha-view',e=>{const comparison=e.detail==='comparison';document.body.classList.add('compact-search');document.body.classList.toggle('comparison-view',comparison);bar.hidden=false;change.setAttribute('aria-expanded','false');result.hidden=comparison;const panel=search.querySelector('.variant-panel');if(panel){panel.hidden=!comparison;if(comparison)panel.querySelector('details').open=true;}if(!comparison)search.querySelectorAll('details[open]').forEach(d=>d.open=false);window.scrollTo({top:0,behavior:'auto'});});
 change.addEventListener('click',()=>{const panel=search.querySelector('.variant-panel');if(panel)panel.hidden=false;});
}
