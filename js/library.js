export function filterRecords(records, query='', origin='', experience='') {
 const norm=v=>String(v??'').normalize('NFKC').toLowerCase().trim();
 return records.filter(r=>(!origin||r.origin===origin)&&(!experience||r.experience===experience)&&[r.name,r.brand,r.code,r.notes,r.origin].some(v=>norm(v).includes(norm(query))));
}
export function groupRecords(records){const groups=new Map();for(const r of records){const key=JSON.stringify([r.name.trim().toLowerCase(),(r.brand||'').trim().toLowerCase()]);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(r);}return [...groups.values()];}
export function validateBackup(data){if(data?.version!==1||!Array.isArray(data.records)||data.records.length>10000)throw Error('Invalid backup');const ids=new Set();for(const r of data.records){if(!r||typeof r.id!=='string'||!r.id||ids.has(r.id)||!['name','code','origin','experience','notes','date'].every(k=>typeof r[k]==='string')||!r.name.trim()||!/^\d{8}$|^\d{12,14}$/.test(r.code)||['brand','image','originSource'].some(k=>r[k]!=null&&typeof r[k]!=='string'))throw Error('Invalid record');ids.add(r.id);}return data.records;}
