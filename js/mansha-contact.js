const copy = {ar:['للتواصل','للملاحظات والمقترحات حول المشروع والبيانات.','البريد الإلكتروني','GitHub','الموقع الشخصي'],en:['Contact','For feedback and suggestions about the project and its data.','Email','GitHub','Portfolio']};
function updateContact(){
 const footer=document.querySelector('footer'); if(!footer)return;
 let section=document.getElementById('mansha-contact');
 if(!section){section=document.createElement('section');section.id='mansha-contact';section.className='mansha-contact';section.setAttribute('aria-labelledby','mansha-contact-title');section.innerHTML='<div><h2 id="mansha-contact-title"></h2><p></p></div><nav><a href="mailto:ajwan1alturki@gmail.com"></a><a href="https://github.com/ajwanturki" target="_blank" rel="noopener noreferrer"></a><a href="https://ajwanturki.github.io/" target="_blank" rel="noopener noreferrer"></a></nav>';}
 const brand=footer.querySelector(':scope > div');
if(!brand)return;
if(section.parentElement!==brand)brand.append(section);
footer.classList.add('mansha-unified-footer');
section.classList.add('mansha-footer-contact');
 const lang=document.documentElement.lang.toLowerCase().startsWith('en')||document.documentElement.dir==='ltr'?'en':'ar';
 const words=copy[lang]; section.lang=lang; section.dir=lang==='en'?'ltr':'rtl';
 section.querySelectorAll('h2,p,a').forEach((el,i)=>{if(el.textContent!==words[i])el.textContent=words[i];});
 section.querySelector('nav').setAttribute('aria-label',words[0]);
}
updateContact();
new MutationObserver(updateContact).observe(document.documentElement,{attributes:true,attributeFilter:['lang','dir']});
new MutationObserver(()=>{if(!document.getElementById('mansha-contact'))updateContact();}).observe(document.body,{childList:true,subtree:true});
