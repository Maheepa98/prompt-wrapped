const importer=(()=>{
'use strict';
const platforms = ['ChatGPT','Claude','Gemini','Grok','Figma'];
const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const demo = [
 [208,249,361,305,449,631,553,733,582,716,484,421],
 [35,49,77,96,131,218,178,373,216,349,395,287],
 [74,62,78,96,106,112,82,133,135,163,123,83],
 [0,7,18,23,16,36,41,36,29,70,19,11],
 [25,52,89,32,58,127,153,281,126,154,91,110]
];
function count(value) {
 const str=String(value??'').trim();
 if(str==='')return null;
 if(!/^\d{1,7}$/.test(str))throw Error('Use whole numbers from 0 to 9,999,999.');
 return Number(str);
}
function blank(){return platforms.map(()=>months.map(()=>null))}
function summary(data) {
 const sum=a=>a.reduce((x,y)=>x+(y??0),0);
 const monthly=months.map((_,i)=>sum(data.map(d=>d[i])));
 const totals=data.map(a=>a.some(n=>n!==null)?sum(a):null);
 const total=sum(monthly),peak=Math.max(...monthly);
 return {monthly,totals,total,peak,peaks:monthly.flatMap((n,i)=>n===peak&&peak?[i]:[]),
  filled:data.flat().filter(n=>n!==null).length};
}
// Simple numeric CSV, in calendar order. Unknown months stay blank.
function csv(data,year){
 return [['Month',...platforms],...months.map((_,m)=>[year+'-'+String(m+1).padStart(2,'0'),...data.map(d=>d[m])])].map(a=>a.join(',')).join('\n')+'\n';
}
function parseCSV(text,year){
 const lines=text.replace(/^\uFEFF/,'').trim().split(/\r?\n/).map(row=>row.split(',').map(s=>s.trim().replace(/^"(.*)"$/,'$1')));
 if(lines.shift().join(',').toLowerCase()!==['Month',...platforms].join(',').toLowerCase())throw Error('Use the six column headers in the blank CSV.');
 const seen=new Set(),data=blank();
 for(const row of lines){
  const match=row[0].match(/^(\d{4})-(0[1-9]|1[0-2])$/);
  if(row.length!==6||!match||+match[1]!==year||seen.has(row[0]))throw Error('Use one row per month in '+year+' (YYYY-MM) with five counts.');
  seen.add(row[0]);data.forEach((a,i)=>a[+match[2]-1]=count(row[i+1]));
 }
 if(!summary(data).filled)throw Error('No prompt counts found.');
 return data;
}
// Count identifiable user sends, never replies. Preserve only month counts.
function tally(text,year){
 const list=JSON.parse(text);
 if(!Array.isArray(list))throw Error('Expected a JSON array of conversations.');
 const data=Array(12).fill(0),seen=new Set();
 let platform=null;
 for(const c of list){
  const kind=c?.mapping?0:Array.isArray(c?.chat_messages)?1:null;
  if(kind===null||platform!==null&&platform!==kind)throw Error('Use one ChatGPT or Claude conversations.json file.');
  platform=kind;
  const messages=kind===0?Object.values(c.mapping).map(node=>node?.message):c.chat_messages;
  for(const m of messages){
   if(!m || (kind===0?(m.author?.role!=='user'||m.metadata?.is_visually_hidden_from_conversation):m.sender!=='human'))continue;
   const id=kind===0?m.id:m.uuid;
   if(id&&seen.has(id))continue;
   const date=new Date(kind===0&&typeof m.create_time==='number'?m.create_time*1000:m.created_at||NaN);
   if(date.getFullYear()!==year)continue;
   if(id)seen.add(id);
   data[date.getMonth()]++;
  }
 }
 if(!data.some(Boolean))throw Error('No dated user messages found for '+year+'.');
 return {platform,data};
}
return {platforms,months,parseCSV,tally,count,csv,blank,demo,summary};})();
if(typeof module!=="undefined" && module.exports)module.exports=importer;