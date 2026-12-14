const sections=['collection-section','origin-guide','preferences'];
const requested=new URLSearchParams(location.search).get('page');
const page=sections.includes(requested)?requested:null;
for(const id of sections){const el=document.getElementById(id);if(el)el.hidden=id!==page;}
if(page){document.body.classList.add('inner-page');for(const selector of ['.editorial-hero','.search-section','#result','.quick-links']){const el=document.querySelector(selector);if(el)el.hidden=true;}const back=document.createElement('div');back.className='page-heading';const link=document.createElement('a');link.href='./';link.textContent='→ العودة للرئيسية';back.append(link);document.getElementById(page).before(back);document.title=document.getElementById(page).querySelector('h2').textContent+' | مَنشأ';}
for(const link of document.querySelectorAll('.masthead nav a')){if(link.getAttribute('href')===(page?'?page='+page:'./'))link.setAttribute('aria-current','page');}
