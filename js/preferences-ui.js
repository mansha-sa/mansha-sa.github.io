import {foodPreferences} from "./food-ui.js";
import {countries,loadPreferences,savePreferences,KEY} from './preferences-store.js';
const host=document.querySelector('#preferences');
if(host){
 const grid=host.querySelector('.preference-grid');const form=document.createElement('form');form.className='personal-prefs';
 const status=document.createElement('p');status.setAttribute('role','status');
 try{const prefs=await loadPreferences();
 for(const [code,name] of Object.entries(countries)){const label=document.createElement('label');label.textContent=name;const select=document.createElement('select');select.name=code;for(const [val,text] of [['neutral','محايد'],['preferred','أفضّل'],['avoid','أتجنّب']]){const o=new Option(text,val);select.add(o);}select.value=prefs.avoid.includes(code)?'avoid':prefs.preferred.includes(code)?'preferred':'neutral';const row=document.createElement('div');row.className='pref-row';const title=document.createElement('span');title.textContent=name;const group=document.createElement('div');group.className='pref-segments';group.setAttribute('role','group');group.setAttribute('aria-label',name);select.hidden=true;for(const option of select.options){const btn=document.createElement('button');btn.type='button';btn.textContent=option.text;btn.dataset.value=option.value;btn.onclick=()=>{select.value=option.value;sync();};group.append(btn);}function sync(){for(const btn of group.children)btn.setAttribute('aria-pressed',String(btn.dataset.value===select.value));}sync();row.append(title,select,group);form.append(row);}
 const save=document.createElement('button');save.textContent='حفظ التفضيلات';const reset=document.createElement('button');reset.type='button';reset.className='secondary';reset.textContent='استعادة الافتراضي';form.append(save,reset,status);
 form.onsubmit=e=>{e.preventDefault();try{const p={preferred:[],avoid:[]};for(const c of Object.keys(countries)){const val=form.elements[c].value;if(val!=='neutral')p[val].push(c);}savePreferences(p);status.textContent='تم الحفظ. ستظهر التفضيلات الجديدة عند العودة للبحث.';}catch{status.textContent='تعذر الحفظ على الجهاز.';}};
 reset.onclick=()=>{try{localStorage.removeItem(KEY);location.reload();}catch{status.textContent='تعذرت الاستعادة.';}};
 const layout=document.createElement('div');layout.className='prefs-layout';
 const origin=document.createElement('section');origin.className='prefs-origin';
 const heading=document.createElement('h3');heading.textContent='بلد التصنيع';
 const actions=document.createElement('div');actions.className='prefs-actions';actions.append(save,reset);form.insertBefore(actions,status);
 origin.append(heading,form);const hint=host.querySelector(':scope > .hint');if(hint)origin.append(hint);
 const food=foodPreferences();food.classList.add('prefs-allergy');layout.append(origin,food);
 if(grid)grid.replaceWith(layout);else host.append(layout);for(const hint of host.querySelectorAll('.hint'))hint.textContent='تفضيلات شخصية قابلة للتعديل، وليست تقييمًا للجودة. لا يُستنتج التصنيع من الباركود.';
 }catch{status.textContent='تعذر تحميل التفضيلات.';host.append(status);}
}
