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
 let str=String(value??'').trim();
 if(str==='')return null;
 // Accept grouped numbers such as 1,234 or 1 234, as the app itself displays them.
 if(/^\d{1,3}([,\s]\d{3})+$/.test(str))str=str.replace(/[,\s]/g,'');
 if(!/^\d{1,7}$/.test(str))throw Error('Use whole numbers from 0 to 9,999,999.');
 return Number(str);
}
// Typical use scaled to a year, rounded to two significant figures so it never looks exact.
function estimate(perDay,daysPerWeek,monthsUsed){
 const n=perDay*daysPerWeek*monthsUsed*52/12;if(!n)return 0;
 const step=Math.max(1,10**(Math.floor(Math.log10(n))-1));
 return Math.min(9999999,Math.round(n/step)*step);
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
function cells(line,sep){
 const out=[];let cell='',quoted=false;
 for(const ch of line){if(ch==='"')quoted=!quoted;else if(ch===sep&&!quoted){out.push(cell.trim());cell=''}else cell+=ch}
 out.push(cell.trim());return out;
}
// Spreadsheets rewrite 2026-01 as Jan-26, 01/01/2026 and similar. Read those too.
function monthOf(text){
 const full=y=>+y<100?2000+ +y:+y;
 let m=text.match(/^(\d{4})[-\/.](\d{1,2})(?:[-\/.]0?1)?$/);
 if(m)return [+m[1],+m[2]-1];
 m=text.match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.](\d{4}|\d{2})$/);
 if(m&&(+m[1]===1||+m[2]===1))return [full(m[3]),(+m[1]===1?+m[2]:+m[1])-1];
 m=text.match(/^([a-z]{3})[a-z]*[-\s]+(\d{4}|\d{2})$/i);
 if(m)return [full(m[2]),months.findIndex(k=>k.toLowerCase()===m[1].toLowerCase())];
 m=text.match(/^(\d{4}|\d{2})[-\s]+([a-z]{3})[a-z]*$/i);
 if(m)return [full(m[1]),months.findIndex(k=>k.toLowerCase()===m[2].toLowerCase())];
 return null;
}
function parseCSV(text,year){
 const raw=text.replace(/^\uFEFF/,'').split(/\r\n|\r|\n/).filter(l=>/[^\s,;"]/.test(l));
 const head=raw[0]||'',sep=[',',';','\t'].find(x=>cells(head,x).length>=6)||',';
 const lines=raw.map(l=>cells(l,sep));
 const header=lines.shift()||[];
 if(header.slice(0,6).join(',').toLowerCase()!==['Month',...platforms].join(',').toLowerCase())throw Error('Use the six column headers in the blank CSV.');
 const seen=new Set(),data=blank();
 for(const row of lines){
  const when=monthOf(row[0]);
  if(!when||when[1]<0||when[1]>11)throw Error('Couldn’t read the month “'+row[0].slice(0,20)+'”. Use '+year+'-01 to '+year+'-12.');
  if(when[0]!==year)throw Error('This file has '+when[0]+' data, but '+year+' is selected.');
  if(seen.has(when[1]))throw Error(months[when[1]]+' appears twice. Use one row per month.');
  if(row.length>Math.max(6,header.length))throw Error(months[when[1]]+' has too many columns. Remove commas inside numbers.');
  seen.add(when[1]);data.forEach((a,i)=>a[when[1]]=count(row[i+1]));
 }
 if(!summary(data).filled)throw Error('No prompt counts found.');
 return data;
}
// Count identifiable user sends, never replies. Preserve only month counts.
// Accepts one file or several, because large exports are split into parts.
function tally(texts,year){
 const data=Array(12).fill(0),seen=new Set();
 let platform=null,first=Infinity,last=-Infinity;
 for(const text of [].concat(texts)){
 const list=JSON.parse(text);
 if(!Array.isArray(list))throw Error('Expected a JSON array of conversations.');
 for(const c of list){
  const kind=c?.mapping?0:Array.isArray(c?.chat_messages)?1:null;
  if(kind===null||platform!==null&&platform!==kind)throw Error('Use only conversation files from ChatGPT or from Claude, one platform at a time.');
  platform=kind;
  const messages=kind===0?Object.values(c.mapping).map(node=>node?.message):c.chat_messages;
  for(const m of messages){
   if(!m || (kind===0?(m.author?.role!=='user'||m.metadata?.is_visually_hidden_from_conversation):m.sender!=='human'))continue;
   const id=kind===0?m.id:m.uuid;
   if(id&&seen.has(id))continue;
   const date=new Date(kind===0&&typeof m.create_time==='number'?m.create_time*1000:m.created_at||NaN);
   if(isNaN(date))continue;
   const at=date.getFullYear()*12+date.getMonth();first=Math.min(first,at);last=Math.max(last,at);
   if(date.getFullYear()!==year)continue;
   if(id)seen.add(id);
   data[date.getMonth()]++;
  }
 }
 }
 if(!data.some(Boolean))throw Error('No dated user messages found for '+year+'.');
 // Months outside the file's history are unknown, not zero.
 return {platform,data:data.map((n,i)=>year*12+i<first||year*12+i>last?null:n)};
}
return {estimate,platforms,months,parseCSV,tally,count,csv,blank,demo,summary};})();
if(typeof module!=="undefined" && module.exports)module.exports=importer;