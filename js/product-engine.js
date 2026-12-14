export function originAssessment(value, preferences) {
 const raw = String(value || '').trim();
 const aliases = {SA:['saudi arabia','السعودية','المملكة العربية السعودية'],GB:['uk','united kingdom','great britain','بريطانيا'],DE:['germany','deutschland','ألمانيا'],EG:['egypt','مصر'],AE:['uae','united arab emirates','الإمارات']};
 const code = Object.keys(aliases).find(k => aliases[k].includes(raw.toLowerCase()));
 return {raw, code: code || null, verdict: !code ? 'unverified' : preferences.avoid.includes(code) ? 'avoid' : preferences.preferred.includes(code) ? 'preferred' : 'neutral'};
}
export async function lookupProduct(code, {fetcher=globalThis.fetch, storage, now=Date.now, ttl=86400000, catalogFetcher=typeof window!=="undefined" ? globalThis.fetch : null}={}) {
 if(catalogFetcher && /^\d{8}$|^\d{12,14}$/.test(code)) {
  try {
   const r=await catalogFetcher(new URL('../data/catalog/'+code.slice(-2)+'.json',import.meta.url),{signal:AbortSignal.timeout(4000)});
   if(r.ok){const records=await r.json();const p=records[code];if(p && typeof p==='object') return {product:p,status:'local',time:Date.parse(p._catalog_fetched_at)||undefined};}
  } catch {} // Catalog unavailable: retain existing online/cache behavior.
 }
 const key='mansha.lookup.v2.'+code;
 let cached;
 try {cached=JSON.parse(storage?.getItem(key)||'null');} catch {}
 if(cached?.product && now()-cached.time < ttl) return {product:cached.product,status:'cached',time:cached.time};
 try {
  const fields='product_name,product_name_ar,brands,quantity,manufacturing_places,image_url,image_front_url,ingredients_text,ingredients_text_ar,ingredients_text_en,allergens_tags,traces_tags,nutriments,nutrition_data_per,additives_tags';
  const r=await fetcher('https://world.openfoodfacts.org/api/v2/product/'+encodeURIComponent(code)+'.json?fields='+fields,{signal:AbortSignal.timeout(10000)});
  if(r.status===404) return {product:null,status:'missing'};
  if(!r.ok) throw Error('HTTP '+r.status);
  const data=await r.json();
  if(data.status===0) return {product:null,status:'missing'};
  if(data.status!==1 || !data.product) throw Error('Unexpected response');
  const time=now();
  try {storage?.setItem(key,JSON.stringify({product:data.product,time}));} catch {}
  return {product:data.product,status:'live',time};
 } catch {return cached?.product ? {product:cached.product,status:'stale',time:cached.time} : {product:null,status:'error'};}
}

