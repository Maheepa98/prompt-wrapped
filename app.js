'use strict';
const icons={
 add:'M12 7v10M7 12h10 M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 import:'M5 21h14V8l-5-5H5z M14 3v6h5 M12 18v-7m-3 3 3-3 3 3',
 link:'M10 13a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1 M14 11a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1',
 more:'m9 6 6 6-6 6',info:'M12 11v5m0-9h.01M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0',
 undo:'M3 10h11a6 6 0 1 1 0 12H9M9 4l-6 6 6 6',
 Photo:'M3 5h18v14H3z M3 17l6-6 5 5 3-3 4 4 M15 9h1',
 Widgets:'M3 3h18v18H3Z M3 10h18M11 10v11',Presets:'m12 2 10 5-10 5L2 7zM2 12l10 5 10-5M2 17l10 5 10-5',
 Move:'M12 2v20M2 12h20M8 6l4-4 4 4M8 18l4 4 4-4M6 8l-4 4 4 4M18 8l4 4-4 4'}
const icon=k=>'<svg aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" viewBox="0 0 24 24">'+(k==='Colour'?'<g stroke="none"><circle cx="6" cy="12" r="6" fill="#ff6925"/><circle cx="12" cy="12" r="6" fill="#ffda37"/><circle cx="18" cy="12" r="6" fill="#51dfb1"/></g>':'<path d="'+icons[k]+'"/>')+'</svg>';
for(const id of ['add','import','undo','link'])$(id).insertAdjacentHTML('afterbegin',icon(id))
function node(parent,tag,text='',cl=''){const n=document.createElement(tag);n.textContent=text;n.className=cl;parent.append(n);return n}
let timer;
function notice(msg,undo){$('toast').textContent=msg;if(undo)button($('toast'),'Undo',()=>{undo();$('toast').hidden=true});$('toast').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('toast').hidden=true,undo?7000:3500)}
function mark(p,n){const m=node(p,'span','','mark');if(Object.hasOwn(platformMarks,n))m.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path fill="currentColor" fill-rule="evenodd" d="'+platformMarks[n]+'"/></svg>';else m.textContent=[...n][0].toUpperCase()}
function empty(name){counts[name]=null;delete monthly[name];sources[name]='Counted'}
function clearDemo(){names.filter(k=>sources[k]==='Demo').forEach(empty)}
function resetCounts(){names.forEach(empty);model={pos:initial(),list:[...presets.Minimal],selected:null};historyStack=[];$('undo').disabled=true;render()}
function render(){
 const list=platforms();$('fields').replaceChildren();
 for(const n of list){
 const r=node($('fields'),'div','','entry');mark(r,n);
 const e=button(r,'',()=>edit(n),'edit');e.setAttribute('aria-label','Edit '+n+' · '+fmt(counts[n]));
 node(e,'b',n);const m=node(e,'span',fmt(counts[n]),'meta');
 node(m,'small',sources[n]==='Partial'?'Partial':sources[n]==='Estimate'?'Estimated':monthly[n]?'12 months':'Year total');e.insertAdjacentHTML('beforeend',icon('more'));
 const h=button(r,'Find my count',()=>tips(n),'help');h.insertAdjacentHTML('beforeend',icon('info'));h.setAttribute('aria-label','Find my count for '+n);
 }
 if(!list.length){node($('fields'),'p','Add a platform to start. No records? Use Quick estimate. Leave missing counts blank. Use 0 only if you sent no messages.','warning')}
 $('total').textContent=list.length?fmt(all()):'—';$('tag').textContent=sample()?'Demo data':list.length?'Your data':'No counts yet';$('clear').textContent=sample()?'Start fresh':'Clear counts';$('clear').disabled=!list.length;
 $('label').textContent=({'Estimated':'Estimated prompts','At least':'At least'})[statusLabel()]||'Total prompts';
 $('included').textContent=list.length+' platform'+(list.length===1?'':'s');
 $('create').disabled=$('save').disabled=!list.length;
 $('tools').querySelectorAll('button').forEach(b=>b.disabled=!list.length&&b.id!=='photoTools');
 if(!hasPace()){model.list=model.list.filter(k=>k!=='Monthly pace');if(!model.list.length)model.list=[...presets.Minimal];model.selected=null;historyStack=[];$('undo').disabled=true}
 draw();persist()
}
function add(){
 openPanel('Add platform','Choose a tool or enter a custom name.');
 if(platforms().length>=10){node(content,'p','This layout fits ten tools. Remove a tool to add another.');return}
 for(const n of names.filter(n=>counts[n]===null)){const b=button(content,'',()=>edit(n),'wide');mark(b,n);node(b,'span',n)}
 const label=node(content,'label','Custom platform');const custom=node(label,'input');custom.maxLength=16;custom.placeholder='e.g. Cursor';const err=node(content,'div','','error');
 button(content,'Use custom name',()=>{const n=custom.value.trim();if(!n||!/[\p{L}\p{N}]/u.test(n)||n in Object.prototype){err.textContent='Enter a platform name.';return}
 const existing=names.find(k=>k.toLowerCase()===n.toLowerCase());edit(existing||n)},'primary')
}
function tips(n){
 const a=Object.hasOwn(toolsInfo,n)?toolsInfo[n]:['Open your saved chats or activity records.','Count your own messages. If the history is incomplete, choose Partial.'];
 openPanel('Find my count · '+n,'One prompt is one message you sent.');
 for(let i=0;i<2;i++){node(content,'b',i?'Count your sends':'Find your history');node(content,'p',a[i].replaceAll('2026',String(year)),'tip')}
 node(content,'p','Exclude replies and duplicate entries. Leave unknowns blank. Keep your chat files private.','warning');
 if(a[2]){let link=node(content,'a','Official guide');link.href=a[2];link.target='_blank';link.rel='noopener noreferrer'}
 button(content,'Enter count',()=>edit(n),'primary');
 button(content,'No records? Quick estimate',()=>quick(n),'wide')
}
function put(n,val,series,quality){
 if(!names.includes(n))names.push(n);
 counts[n]=val;sources[n]=quality;
 if(series)monthly[n]=series;else delete monthly[n]
}
function edit(n,tab=sources[n]!=='Demo'&&monthly[n]?1:0){
 const draft=drafts[n+tab];
 openPanel(n+' · '+year,sources[n]==='Demo'?'Sample numbers are shown. Saving your own count clears the demo set.':'Choose one source. Saving replaces this platform’s previous count.');
 const tabs=node(content,'div','','row');['Year','Months','Import'].forEach((m,i)=>button(tabs,m,()=>i===2?importPanel():edit(n,i),tab===i?'active':''));
 const ways=node(content,'div','','row');button(ways,'Quick estimate',()=>quick(n));button(ways,'Find my count',()=>tips(n));
 const inputs=[],real=sources[n]!=='Demo';
 const grid=tab?node(content,'div','','months'):content;
 for(let j=0;j<(tab?12:1);j++){const l=node(grid,'label',tab?importer.months[j]:'Prompts in '+year);let field=node(l,'input');field.inputMode='numeric';field.placeholder=tab?'—':'Enter a total';field.maxLength=12;field.value=draft?draft.values[j]:real?((tab?monthly[n]?.[j]:counts[n])??''):'';inputs.push(field)}
 const l=node(content,'label','How complete is this count?'),s=node(l,'select');
 for(const x of ['Counted','Partial','Estimate'])s.add(new Option(x,x));if(draft)s.value=draft.quality;else if(real&&sources[n])s.value=sources[n];
 // Typed values survive switching tabs or opening the help sheet.
 const keep=()=>drafts[n+tab]={values:inputs.map(f=>f.value),quality:s.value};inputs.forEach(f=>f.oninput=keep);s.onchange=keep;
 node(content,'p',tab?'Blank months are unknown. A monthly chart needs all twelve entries.':'Partial means some records are missing. Use Estimate for approximate numbers.','tip');
 const err=node(content,'div','','error');err.role='alert';
 button(content,'Use count',()=>{try{let a=inputs.map(f=>importer.count(f.value));if(a.every(x=>x===null))throw Error('Enter a count first.');const partial=a.includes(null);const total=a.reduce((x,y)=>x+(y||0),0),same=!tab&&real&&monthly[n]&&total===counts[n];clearDemo();put(n,total,tab?a:same?monthly[n]:null,partial&&s.value!=='Estimate'?'Partial':s.value);sheet.close();render()}catch(e){err.textContent=e.message}},'primary');
 if(counts[n]!=null)button(content,'Remove platform',()=>{const old=[counts[n],monthly[n],sources[n]];empty(n);sheet.close();render();notice(n+' removed',()=>{put(n,...old);render()})},'wide');
}
// Three rough answers give a usable total. It is always labelled Estimated.
function quick(n){
 const now=new Date(),limit=year===now.getFullYear()?now.getMonth()+1:12,a=drafts['quick'+n]||={day:null,days:5,months:limit};
 openPanel('Quick estimate · '+n,'No records needed. Think of a normal week in '+year+'.');
 node(content,'b','Prompts on a day you use it').id='perday';
 const chips=node(content,'div','','chips');chips.setAttribute('role','group');chips.setAttribute('aria-labelledby','perday');
 const picks=[5,15,30,50].map(v=>[v,button(chips,String(v),()=>{a.day=v;own.value='';show()},'wide')]);
 const own=node(node(content,'label','Or type your own'),'input');own.inputMode='numeric';own.maxLength=6;own.placeholder='e.g. 80';
 if(a.day&&!picks.some(([v])=>v===a.day))own.value=a.day;
 const err=node(content,'div','','error');err.role='alert';
 own.oninput=()=>{try{a.day=importer.count(own.value);err.textContent=''}catch{a.day=null;err.textContent='Use a whole number.'}show()};
 const slider=(text,key,max)=>{const l=node(content,'label',text+' '),out=node(l,'span','','value'),r=node(l,'input');r.type='range';r.min=1;r.max=max;r.step=1;r.value=a[key];r.oninput=()=>{a[key]=+r.value;show()};return ()=>out.textContent=a[key]};
 const labels=[slider('Days a week:','days',7),slider('Months you used it:','months',limit)];
 const result=node(content,'p','','warning');result.setAttribute('role','status');
 const save=button(content,'Use estimate',()=>{clearDemo();put(n,importer.estimate(a.day,a.days,a.months),null,'Estimate');sheet.close();render()},'primary');
 node(content,'p',counts[n]!=null&&sources[n]!=='Demo'?'This replaces your current '+n+' count of '+fmt(counts[n])+'.':'Your story will say “Estimated”. You can replace it with a real count later.','tip');
 function show(){picks.forEach(([v,b])=>{b.classList.toggle('active',a.day===v);b.setAttribute('aria-pressed',a.day===v)});labels.forEach(f=>f());
  save.disabled=!a.day;result.textContent=a.day?'About '+fmt(importer.estimate(a.day,a.days,a.months))+' prompts in '+year:'Choose a daily amount to see your estimate.'}
 show();
}
function download(blob,filename){const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function importPanel(){
 openPanel('Import counts','Use our monthly CSV template, or the conversations file from a ChatGPT or Claude export. Unzip it first. If it came in several parts, select them all together.');
 node(content,'p','Files are read on this device. Only dated user messages in '+year+' are counted, using your local time. Deleted chats and missing records can affect the result.','warning');
 const pick=node(content,'input');pick.type='file';pick.multiple=true;pick.accept='.json,.csv,application/json,text/csv';pick.setAttribute('aria-label','Import counts file');
 const err=node(content,'div','','error');err.role='alert';
 button(content,'Download blank CSV',()=>download(new Blob([importer.csv(importer.blank(),year)],{type:'text/csv'}),'prompt-wrapped-'+year+'.csv'),'wide');
 button(content,'Enter manually',add,'wide');
 pick.onchange=async()=>{const files=[...pick.files],file=files[0];if(!file)return;err.textContent='';
 try{const isCSV=f=>f.name.toLowerCase().endsWith('.csv');if(files.some(f=>f.name.toLowerCase().endsWith('.zip')))throw Error('Unzip the export first, then choose the conversations file inside.');if(files.length>1&&files.some(isCSV))throw Error('Choose one CSV, or several JSON parts.');if(files.reduce((t,f)=>t+f.size,0)>100000000)throw Error('Choose files smaller than 100 MB in total or use the CSV template.');const raw=await Promise.all(files.map(f=>f.text()));if(!pick.isConnected||!sheet.open)return;
 let rows=[];if(isCSV(file))rows=importer.parseCSV(raw[0],year).map((a,i)=>[importer.platforms[i],a]).filter(([,a])=>a.some(x=>x!==null));
 else{const r=importer.tally(raw,year);rows=[[importer.platforms[r.platform],r.data]]}
 if(new Set([...platforms().filter(k=>sources[k]!=='Demo'),...rows.map(r=>r[0])]).size>10)throw Error('The story fits ten platforms. Remove one and retry.');
 openPanel('Review import','Replace matching platforms for '+year+' and remove all demo values. Other personal counts will stay.');
 for(const [n,a] of rows)node(content,'p',n+' · '+fmt(a.reduce((x,y)=>x+(y||0),0))+' prompts · '+a.filter(x=>x!==null).length+'/12 months','warning');
 if(rows.some(([,a])=>a.includes(null)))node(content,'p','Months outside your file stay blank and the total is marked “At least”. If you sent nothing in those months, enter 0 for them afterwards.','tip');
 button(content,'Use these counts',()=>{clearDemo();for(const [n,a] of rows)put(n,a.reduce((x,y)=>x+(y||0),0),a,a.includes(null)?'Partial':'Counted');sheet.close();render()},'primary');
 button(content,'Keep current counts',()=>sheet.close(),'wide')
 }catch(e){err.textContent='Couldn’t read this file. '+(e instanceof SyntaxError?'Select a valid conversations.json.':e.message)+' Your previous counts are safe.';pick.value=''}
 }
}
$('clear').onclick=()=>{if(sample()){resetCounts();add();return}openPanel('Clear counts?','This removes your current totals. Your photo stays.');button(content,'Clear counts',()=>{resetCounts();sheet.close()},'primary')};
$('year').onchange=()=>{const next=Number($('year').value);$('year').value=year;const go=()=>{year=next;$('year').value=year;resetCounts();sheet.close()};if(!platforms().length||sample()){go();return}openPanel('Switch to '+next+'?','Changing year clears your counts so years never mix.');button(content,'Switch year',go,'primary')};
for(let y=Math.max(2026,new Date().getFullYear());y>=2020;y--)$('year').add(new Option(y,y));$('year').value=year;
$('add').onclick=add;$('import').onclick=importPanel;
$('privacy').onclick=()=>{openPanel('Your privacy','Your photos and count files are processed in this tab. Prompt Wrapped does not upload them or save them to an account. Your counts and layout stay in this tab until you close it. Photos are not kept after a reload.');node(content,'p','The public link opens a fresh demo for everyone. Only share an exported image if you want others to see your data.');node(content,'p','Independent project. Icons by LobeHub. Fonts by the Inter and Barlow projects.');for(const [n,f] of [['Icon licence','lobe-icons-MIT'],['Inter licence','inter-OFL'],['Barlow licence','barlow-condensed-OFL']]){let a=node(content,'a',n,'wide');a.href='assets/'+f+'.txt';a.target='_blank'}};
function presetsPanel(){
 openPanel('Presets','Choose a layout. Move widgets afterwards to personalise it.');
 const grid=node(content,'div','','presetgrid'),original=model;
 for(const [key,items] of Object.entries(presets)){
 const on=JSON.stringify(items)===JSON.stringify(original.list),missing=key==='Pace'&&!hasPace();
 const b=button(grid,'',()=>{if(missing){edit(platforms()[0],1);return}remember();model.pos=initial();model.list=[...items];model.selected=null;draw();sheet.close()});b.setAttribute('aria-pressed',on);
 model={pos:initial(),list:missing?[]:items,selected:null};draw(true);const pic=node(b,'canvas');pic.width=270;pic.height=480;pic.getContext('2d').drawImage(canvas,0,0,270,480);
 node(b,'b',missing?'Add monthly data':key)
 }
 model=original;draw();
}
let localURL;
function photoPanel(){
 openPanel('Story photo','Choose a photo from your device. The original file is unchanged.',!!localURL);
 button(content,'Choose photo',()=>$('upload').click(),'primary');
 if(localURL){
 for(const [key,label,max] of [['zoom','Zoom',3],['x','Horizontal position',1],['y','Vertical position',1]]){let l=node(content,'label',label),range=node(l,'input');range.type='range';range.min=key==='zoom'?1:0;range.max=max;range.step=.01;range.value=crop[key];range.oninput=()=>{crop[key]=+range.value;draw()}}
 button(content,'Use sample photo',()=>{URL.revokeObjectURL(localURL);localURL=null;crop={x:.5,y:.5,zoom:1};img.src='assets/run.jpg';sheet.close()},'wide')
 }
}
$('upload').onchange=async e=>{const f=e.target.files[0];if(!f)return;const url=URL.createObjectURL(f);e.target.value='';let tmp=new Image();tmp.src=url;
 try{await tmp.decode();if(localURL)URL.revokeObjectURL(localURL);localURL=url;crop={x:.5,y:.5,zoom:1};img.src=url;sheet.close();notice('Photo added. Open Photo to adjust the crop.')}
 catch{URL.revokeObjectURL(url);content.querySelector('.error')?.remove();node(content,'p','This photo can’t be opened here. Choose a JPEG, PNG or WebP.','error').setAttribute('role','alert')}
};
for(const [n,handler] of [['Photo',photoPanel],['Presets',presetsPanel],['Widgets',widgets],['Colour',colour],['Move',place]]){const b=button($('tools'),n,handler);b.id=n.toLowerCase()+'Tools';b.insertAdjacentHTML('afterbegin',icon(n))}
const phone=matchMedia('(max-width:760px)');
function showEditor(on){document.body.classList.toggle('editing',on);if(phone.matches)window.scrollTo(0,0);if(on){canvas.focus({preventScroll:phone.matches});draw()}}
// The editor is its own history step on phones, so the Back gesture returns to Counts instead of leaving the app.
$('create').onclick=()=>{if(phone.matches&&!history.state?.editor)history.pushState({editor:true},'');showEditor(true)};
$('back').onclick=()=>{if(history.state?.editor)history.back();else showEditor(false)};
window.onpopstate=()=>{if(sheet.open)sheet.close();showEditor(!!history.state?.editor)};
// Counts and layout survive a reload in this tab only. Photos are never stored.
const draftKey='prompt-wrapped-draft';
function persist(){try{sessionStorage.setItem(draftKey,JSON.stringify({v:1,year,names,counts,monthly,sources,model:{...model,selected:null},photo:!!localURL}))}catch{}}
function restore(){
 try{const d=JSON.parse(sessionStorage.getItem(draftKey));if(d?.v!==1||!d.model.list.every(k=>dims[k])||!Object.keys(dims).every(k=>d.model.pos[k]))return;
 year=d.year;$('year').value=year;names.splice(0,names.length,...d.names);
 for(const [to,from] of [[counts,d.counts],[monthly,d.monthly],[sources,d.sources]]){for(const k in to)delete to[k];Object.assign(to,from)}
 model=d.model;if(d.photo)notice('Your counts and layout are back. Add your photo again.');
 }catch{}
}
addEventListener('pagehide',persist);document.addEventListener('visibilitychange',()=>{if(document.hidden)persist()});
async function shareLink(){
 const url=location.protocol==="file:"?"https://maheepa98.github.io/prompt-wrapped/":location.origin+location.pathname;
 if(navigator.share)try{await navigator.share({title:'Prompt Wrapped',text:'Make your own AI year in review',url});return}catch(e){if(e.name==='AbortError')return}
 try{await navigator.clipboard.writeText(url);notice('App link copied. Your photo and counts stay private.')}catch{openPanel('Share Prompt Wrapped','Copy the link below. It opens a fresh demo.');let i=node(content,'input');i.value=url;i.readOnly=true;i.select()}
}
$('link').onclick=shareLink;
$('save').onclick=async()=>{if(!platforms().length)return;
 try{await document.fonts.ready;await img.decode();draw(true);
 const blob=await new Promise(res=>canvas.toBlob(res,'image/png'));draw();if(!blob)throw Error();
 const f=new File([blob],'Prompt-Wrapped-'+year+'.png',{type:'image/png'});download(f,f.name);
 openPanel('Your story is ready',navigator.canShare?.({files:[f]})?'1080 × 1920 PNG. Check your downloads, or use Share image to save it to Photos or post it.':'1080 × 1920 PNG. Check your downloads. Nothing there? Press and hold the picture to save it, or open this page in Safari or Chrome.');const mini=node(content,'img');mini.style='display:block;width:125px;margin:0 auto;border-radius:12px';mini.alt='Exported story';mini.src=URL.createObjectURL(blob);sheet.addEventListener('close',()=>URL.revokeObjectURL(mini.src),{once:true});
 if(navigator.canShare?.({files:[f]}))button(content,'Share image',async()=>{try{await navigator.share({files:[f]})}catch(e){if(e.name!=='AbortError')node(content,'p','Share the PNG from your downloads.')}},'primary');
 button(content,'Download again',()=>download(f,f.name),'wide');button(content,'Keep editing',()=>sheet.close(),'wide');button(content,'Share app link',()=>{sheet.close();shareLink()},'wide');
 }catch{draw();openPanel('Couldn’t save','Your draft is still here. Check your photo and try again.');button(content,'Try again',()=>{sheet.close();$('save').click()},'primary')}
}
img.onload=()=>draw();img.src='assets/run.jpg';
document.fonts.load('700 44px Pace');document.fonts.load('700 12px Inter');document.fonts.ready.then(()=>draw());
restore();render();if(history.state?.editor&&phone.matches)showEditor(true);
