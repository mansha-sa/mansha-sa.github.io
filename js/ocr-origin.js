const countries={SA:['Saudi Arabia','KSA','السعودية','المملكة العربية السعودية'],GB:['United Kingdom','UK','Great Britain','بريطانيا','المملكة المتحدة'],DE:['Germany','ألمانيا','المانيا'],EG:['Egypt','مصر'],AE:['United Arab Emirates','UAE','الإمارات العربية المتحدة','الإمارات','الامارات'],IT:['Italy','إيطاليا','ايطاليا'],FR:['France','فرنسا'],TR:['Turkey','Türkiye','تركيا'],US:['USA','United States','الولايات المتحدة'],CN:['China','الصين'],IN:['India','الهند'],CA:['Canada','كندا'],MX:['Mexico','المكسيك'],ES:['Spain','إسبانيا','اسبانيا'],JP:['Japan','اليابان']};
const normalize=s=>String(s).normalize('NFKC').replace(/[\u064b-\u065f\u0670\u0640]/g,'').replace(/\s+/g,' ').trim();
const aliases=Object.entries(countries).flatMap(([code,names])=>names.map(name=>({code,country:names[0],name}))).sort((a,b)=>b.name.length-a.name.length);
function matchCountry(t){return aliases.find(a=>t.toLowerCase().startsWith(a.name.toLowerCase())&&(!t[a.name.length]||/[\s.,،;؛()/:!?-]/.test(t[a.name.length])));}
export function extractOrigin(text){
 const clean=normalize(text), hits=[];
 const pattern=/\b(?:made\s+in|manufactured\s+in|product\s+of)\b|(?:تم\s+التصنيع|صنع|صنعت)\s+(?:في\s+|ب(?=المملكة))|بلد\s+التصنيع/gi;
 const markers=[...clean.matchAll(pattern)];
 for(let i=0;i<markers.length;i++){
  const m=markers[i], before=clean.slice(0,m.index);
  if(/(?:\bnot|\bnever|\bno|غير|لم|ليس|ليست|لا)\s*$/i.test(before))continue;
  if(/(?:ingredients?|components?|materials?|مكونات|المكونات)\s*$/i.test(before))continue;
  let tail=clean.slice(m.index+m[0].length,markers[i+1]?.index).replace(/^\s*[:：-]?\s*/,'');
  let a=matchCountry(tail);
  while(a){hits.push({code:a.code,country:a.country,evidence:m[0]+' '+a.name});tail=tail.slice(a.name.length);const sep=tail.match(/^\s*(?:and\b|or\b|\/|و(?=\s|[\u0600-\u06ff])|أو)\s*/i);if(!sep)break;tail=tail.slice(sep[0].length);a=matchCountry(tail);if(!a)return {status:'ambiguous',candidate:null,hits};}
 }
 const unique=[...new Set(hits.map(h=>h.code))];return {status:unique.length===1?'candidate':unique.length>1?'ambiguous':'unknown',candidate:unique.length===1?hits[0]:null,hits};
}
