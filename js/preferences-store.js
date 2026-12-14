export const KEY='mansha.preferences.v1';
export const countries={SA:'السعودية',GB:'بريطانيا',DE:'ألمانيا',EG:'مصر',AE:'الإمارات'};
export function clean(value){
 if(!value || !Array.isArray(value.preferred)||!Array.isArray(value.avoid)) throw Error('Invalid preferences');
 const valid=a=>[...new Set(a.filter(c=>Object.hasOwn(countries,c)))];
 const avoid=valid(value.avoid);return {preferred:valid(value.preferred).filter(c=>!avoid.includes(c)),avoid,unknownPolicy:'verify',usePrefixAsOrigin:false};
}
export async function loadPreferences(){
 try{const raw=localStorage.getItem(KEY);if(raw)return clean(JSON.parse(raw));}catch{}
 const r=await fetch('./data/preferences.json');if(!r.ok)throw Error('Preferences unavailable');return clean(await r.json());
}
export function savePreferences(value,storage=localStorage){const p=clean(value);storage.setItem(KEY,JSON.stringify(p));return p;}
