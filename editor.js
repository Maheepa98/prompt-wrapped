const $=id=>document.getElementById(id),canvas=$('photo'),c=canvas.getContext('2d'),img=new Image(),pal=[["White","FFFFFF"],["Cream","FFF4E0"],["Ink","111111"],["Orange","FC5200"],["Coral","FF7A66"],["Yellow","FFD60A"],["Lime","C6FF3D"],["Mint","7CF5C4"],["Sky","6CCBFF"],["Blue","2F6BFF"],["Violet","A78BFA"],["Pink","FF8AC4"]],scale=1080/306;
let year=2026;const demo={ChatGPT:5692,Claude:2404,Figma:1298,Gemini:null,Grok:null},counts={...demo},names=Object.keys(counts);
let platforms=()=>names.filter(k=>counts[k]!=null),all=()=>platforms().reduce((a,n)=>a+counts[n],0),sample=()=>platforms().some(k=>sources[k]==='Demo');
const presets={Minimal:['Total','Logos'],Pace:['Monthly pace'],Platforms:['Platform counts'],'Photo only':[]};
const dims={'Total':[125,87],'Logos':[78,24],'Monthly pace':[180,95],'Top platform':[164,70],'Platform counts':[172,87]};
function initial(){return Object.fromEntries(Object.keys(dims).map(k=>[k,{x:16,y:k==='Total'?410:k==='Logos'?500:522-dims[k][1],color:0,back:false}]))}
let model={pos:initial(),list:[...presets.Minimal],selected:null},historyStack=[],drag=null;
const active=()=>model.selected?[model.selected]:model.list;
function remember(){historyStack.push(JSON.stringify(model));if(historyStack.length>50)historyStack.shift();$('undo').disabled=false}
function clamp(k){const p=model.pos[k],[w,h]=dims[k];p.x=Math.min(306-w-2,Math.max(2,p.x));p.y=Math.min(544-h-2,Math.max(2,p.y))}
function round(x,y,w,h,r,col){c.fillStyle=col;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
function txt(t,x,y,s=12,col='white',font='Inter',align='left'){c.fillStyle=col;c.textAlign=align;c.font='700 '+s+'px '+font;c.textBaseline='top';c.fillText(t,x,y)}
function logo(n,x,y,s,col){c.save();c.translate(x,y);c.scale(s/24,s/24);c.fillStyle=col;if(Object.hasOwn(platformMarks,n))c.fill(new Path2D(platformMarks[n]),'evenodd');else{round(0,0,24,24,6,col);txt([...n][0].toUpperCase(),12,3,17,'#28282c','Inter','center')};c.restore()}
const fmt=n=>n.toLocaleString('en-US');
let crop={x:.5,y:.5,zoom:1};function draw(clean=false){
 if(!img.naturalWidth||!img.complete)return;
 c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,306,544);
 const f=crop.zoom*Math.max(306/img.naturalWidth,544/img.naturalHeight),w=img.naturalWidth*f,h=img.naturalHeight*f;
 c.drawImage(img,(306-w)*crop.x,(544-h)*crop.y,w,h);
 const list=platforms(); const cols=Math.max(1,Math.min(5,list.length)),rows=list.length>5?2:1;dims.Logos[0]=Math.max(24,list.length*27-4);dims['Platform counts']=[Math.max(86,cols*57),84+(rows-1)*64];
 for(const k of (list.length?model.list:[])){clamp(k);const p=model.pos[k],[width,height]=dims[k],col='#'+pal[p.color][1],dark=[2,9].includes(p.color);c.save();c.translate(p.x,p.y);
 if(p.back)round(-2,-2,width+4,height+4,8,dark?'#ffffffed':'#08080bec');
 if(k===model.list.find(v=>v!=='Logos')){const label=statusLabel().toUpperCase();round(0,0,75,15,8,'#141414bf');round(5,5,5,5,3,'#ff6027');txt(label,14,3,8)}
 c.shadowColor=dark?'#ffffffde':'#000000e8';c.shadowBlur=11;c.shadowOffsetY=3;
 if(k==='Total'){let value=fmt(all());txt(value,0,18,Math.min(47,246/value.length),col,'Pace');txt('prompts in '+year,0,68,13,col)}
 if(k==='Logos')list.forEach((n,i)=>logo(n,i*27,1,20,col));
 if(k==='Platform counts')list.forEach((n,i)=>{const x=(i%5)*57+28,y=64*Math.floor(i/5);logo(n,x-11,y+22,22,col);txt(fmt(counts[n]),x,y+49,Math.min(14,83/fmt(counts[n]).length),col,'Inter','center');txt(n.length>9?n.slice(0,8)+'…':n,x,y+68,Math.min(11,81/n.length),col,'Inter','center')});
 if(k==='Top platform'&&list.length){const top=list.reduce((a,b)=>counts[a]>=counts[b]?a:b);logo(top,0,21,24,col);txt(top,31,22,Math.min(19,186/top.length),col);txt('Top recorded · '+fmt(counts[top]),0,51,11,col)}
 if(k==='Monthly pace'&&hasPace()){const series=paceTools(),data=Array.from({length:12},(_,i)=>series.reduce((s,k)=>s+monthly[k][i],0)),peak=Math.max(1,...data);txt(series.join(' + ').length<=22?series.join(' + '):series.length+' monthly tools',0,20,12,col);data.forEach((n,i)=>{let a=n*34/peak;round(i*15,75-a,8,Math.max(1,a),.5,n===peak?'#ff612b':col);txt('JFMAMJJASOND'[i],i*15+4,80,8,col,'Inter','center')})}
 c.restore();
 if(!clean&&k===model.selected){c.save();c.lineWidth=1;c.strokeStyle='white';c.shadowColor='#000';c.shadowBlur=4;c.setLineDash([4,3]);c.strokeRect(p.x-2,p.y-2,width+4,height+4);c.restore()}
 }
 if(!clean){$('hint').textContent=model.selected?model.selected+' selected · Tap the photo to deselect':model.list.length?'Drag any widget to move it. Tap to select.':'Photo only · Choose a template to add stats';document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',JSON.stringify(presets[b.textContent])===JSON.stringify(model.list)))}
}
function point(e){let b=canvas.getBoundingClientRect();return [(e.clientX-b.left)*306/b.width,(e.clientY-b.top)*544/b.height]}
canvas.onpointerdown=e=>{if(drag||!e.isPrimary)return;const [x,y]=point(e),hit=pad=>[...model.list].reverse().find(k=>{const p=model.pos[k];return x>=p.x-pad&&y>=p.y-pad&&x<=p.x+dims[k][0]+pad&&y<=p.y+dims[k][1]+pad}),k=platforms().length?hit(2)||hit(12):null;model.selected=k||null;if(k){canvas.setPointerCapture(e.pointerId);drag={id:e.pointerId,k,x:x-model.pos[k].x,y:y-model.pos[k].y,sx:x,sy:y,moved:false}}draw()};
canvas.onpointermove=e=>{if(!drag||e.pointerId!==drag.id)return;const [x,y]=point(e),p=model.pos[drag.k];if(!drag.moved){if(Math.hypot(x-drag.sx,y-drag.sy)<4)return;remember();drag.moved=true}p.x=x-drag.x;p.y=y-drag.y;draw()};
canvas.onlostpointercapture=canvas.onpointercancel=canvas.onpointerup=e=>{if(drag&&e.pointerId===drag.id)drag=null};
function move(dx,dy){if(!active().length)return;remember();active().forEach(k=>{model.pos[k].x+=dx;model.pos[k].y+=dy});draw()}
const directions={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowDown:[0,1],ArrowUp:[0,-1]};
canvas.onkeydown=e=>{if(directions[e.key]){e.preventDefault();move(...directions[e.key].map(d=>d*(e.shiftKey?8:1)))}if(e.key==='Escape'){model.selected=null;draw()}};
function edge(up){if(!active().length)return;remember();if(active().length>2){const yy=active().map(k=>model.pos[k].y+(up?0:dims[k][1]));const delta=up?12-Math.min(...yy):532-Math.max(...yy);active().forEach(k=>model.pos[k].y+=delta);draw();return}for(const k of active()){const p=model.pos[k];p.y=up?20:524-dims[k][1];if(active().length===2&&active().includes('Total')&&active().includes('Logos')){if(k==='Total')p.y=up?20:410;else p.y=up?110:500}}draw()}
function button(parent,name,fn,cl=''){const b=document.createElement('button');b.textContent=name;b.className=cl;b.onclick=fn;parent.append(b);return b}
function setList(keys){if(keys.includes('Monthly pace')&&!hasPace()){widgets();return}remember();model.list=[...keys];model.selected=null;draw()}
$('reset').onclick=()=>{remember();if(model.selected)model.pos[model.selected]=initial()[model.selected];else model={pos:initial(),list:[...presets.Minimal],selected:null};draw()};
$('undo').onclick=()=>{if(historyStack.length)model=JSON.parse(historyStack.pop());$('undo').disabled=!historyStack.length;draw()};
const sheet=$('sheet'),content=$('content');$('done').onclick=()=>sheet.close();sheet.onclick=e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)sheet.close()};
function openPanel(title,desc,live=false){document.body.classList.toggle('live',live);$('title').textContent=title;content.replaceChildren();const p=document.createElement('p');p.textContent=desc;content.append(p);sheet.scrollTop=0;if(!sheet.open)sheet.showModal();fitPreview()}
// Keep the photo visible above Photo, Colour and Move so changes can be seen as they happen.
function fitPreview(){document.body.style.setProperty('--sheet',sheet.offsetHeight+'px')}
if(window.ResizeObserver)new ResizeObserver(fitPreview).observe(sheet);
sheet.addEventListener('close',()=>{document.body.classList.remove('live');drafts={}});
let drafts={};
function needsWidget(title){if(model.list.length)return false;openPanel(title,'This layout shows only your photo. Add a widget first.');button(content,'Choose widgets',widgets,'primary');return true}
function colour(){if(needsWidget('Widget colour'))return;const ks=active(),p=model.pos[ks[0]];openPanel('Widget colour',model.selected||'All visible widgets',true);const opts=document.createElement('div');opts.id='options';content.append(opts);
 pal.forEach(([n,h],i)=>{let on=ks.every(k=>model.pos[k].color===i);const b=button(opts,n,()=>{remember();ks.forEach(k=>model.pos[k].color=i);draw();colour()},on?'checked':'');b.setAttribute('aria-pressed',on);b.innerHTML='<i style="--c:#'+h+';color:'+([2,9].includes(i)?'white':'#111')+'">'+(on?'✓':'')+'</i>'+n});
 button(content,p.back?'Remove backing':'Add backing for contrast',()=>{remember();const v=!p.back;ks.forEach(k=>model.pos[k].back=v);draw();colour()},'wide')}
function arrange(){
 const positions={'Total':[14,15],Logos:[14,106],'Monthly pace':[111,137],'Top platform':[15,platforms().length>5?300:345],'Platform counts':[10,platforms().length>5?376:443]};
 for(let k of model.list){let [x,y]=positions[k];Object.assign(model.pos[k],{x,y})}
}
function overlaps(k){const p=model.pos[k],[w,h]=dims[k];return model.list.some(j=>{if(k===j)return false;const q=model.pos[j];return p.x<q.x+dims[j][0]+4&&p.x+w+4>q.x&&p.y<q.y+dims[j][1]+4&&p.y+h+4>q.y})}
function insertWidget(k){const p=model.pos[k];clamp(k);if(!overlaps(k))return;const [w,h]=dims[k];for(let y of [14,530-h,120,345,245,170,67,290,390])for(let x of [14,292-w,8,298-w]){Object.assign(p,{x,y});clamp(k);if(!overlaps(k))return}arrange()}
function widgets(){
 openPanel('Widgets','Tap a preview to add or remove it. Drag each widget on your photo.');
 const gallery=document.createElement('div');gallery.id='gallery';content.append(gallery);
 const available=Object.keys(dims).filter(k=>k!=='Monthly pace'||hasPace());
 const saved=model.list;
 for(const k of [...Object.keys(dims),'Photo only']){
 const active=k==='Photo only'?!saved.length:saved.includes(k),missing=k==='Monthly pace'&&!hasPace();
 const b=button(gallery,'',()=>{
 if(missing){edit(platforms()[0],1);return}
 remember();model.selected=null;
 if(k==='Photo only')model.list=[];
 else if(active)model.list=model.list.filter(v=>v!==k);
 else{model.list.push(k);insertWidget(k)}
 draw();widgets()
 });b.setAttribute('aria-label',k);b.setAttribute('aria-pressed',active);
 const pic=document.createElement('canvas');pic.width=384;pic.height=185;const t=pic.getContext('2d');b.append(pic);
 model.list=missing||k==='Photo only'?[]:[k];draw(true);
 let p=model.pos[k]||{x:70,y:220},[w,h]=dims[k]||[160,86];const sw=Math.min(306,Math.max(w+15,(h+10)*384/185,132)),sh=sw*185/384;
 const x=Math.max(0,Math.min(306-sw,p.x+w/2-sw/2)),y=Math.max(0,Math.min(544-sh,p.y+h/2-sh/2));
 t.drawImage(canvas,x*scale,y*scale,sw*scale,sh*scale,0,0,384,185);
 if(missing){t.fillStyle='#111a';t.fillRect(0,0,384,185);t.fillStyle='white';t.font='bold 26px Inter';t.fillText('Add monthly data',64,105)}
 const label=document.createElement('b');label.textContent=k;const mark=document.createElement('span');mark.textContent=active?'✓':missing?'›':'+';label.append(mark);b.append(label)
 }
 model.list=saved;draw();
 const r=document.createElement('div');r.className='row';content.append(r);
 button(r,available.length===5?'Show all 5':'Show available',()=>{remember();model.list=available;model.selected=null;arrange();draw();sheet.close()});
 button(r,'Arrange',()=>{remember();arrange();draw();sheet.close()}).disabled=!model.list.length;
}

function place(){if(needsWidget('Place widgets'))return;openPanel('Place widgets',model.selected?'Moving '+model.selected+'.':'Moving all widgets. Pick one to move it alone.',true);const pick=document.createElement('div');pick.className='chips';content.append(pick);for(const k of model.list)button(pick,k,()=>{model.selected=model.selected===k?null:k;draw();place()},'wide'+(model.selected===k?' active':'')).setAttribute('aria-pressed',model.selected===k);const el=document.createElement('p');el.className='row nudge';content.append(el);Object.entries(directions).forEach(([k,d],i)=>button(el,['←','→','↓','↑'][i],()=>move(...d.map(x=>x*4))).setAttribute('aria-label','Move '+k.slice(5).toLowerCase()));button(content,'Reset position',()=>{remember();active().forEach(k=>Object.assign(model.pos[k],{x:16,y:initial()[k].y}));draw()},'wide')}
const toolsInfo={
ChatGPT:['In your personal account, open Settings → Data controls → Export data. Request the export and download it from the email.','Review the saved chats for 2026. Count your own messages, including follow-ups. Deleted chats may be missing.','https://help.openai.com/en/articles/7260999-exporting-your-chatgpt-history-and-data'],
Claude:['On the web or desktop app, open Settings → Privacy and request your data export.','Review the conversation records. Count only 2026 messages you sent. Skip Claude replies and automatic actions.','https://support.claude.com/en/articles/9450526-export-your-claude-data'],
Gemini:['In Google Takeout, deselect all. Pick My Activity → All activity data included → Deselect all → Gemini Apps. Create the export.','Check the saved activity for 2026. Count each request once. Skip separate uploads and generated media. Missing activity means a partial count.','https://support.google.com/gemini/answer/16920332?hl=en'],
Grok:['In the Grok app or on Grok.com, open Settings → Data Controls and download your data.','Check which chats the download contains. Count your own 2026 messages once. Check Grok on X separately if you also used it there.','https://x.ai/legal/faq'],
Figma:['Open the Figma Make files you worked on. Review each chat and tally the prompts you personally sent in 2026.','Credit cost varies by task. Avoid converting credits into prompt totals. If you checked only a few files, choose Partial or leave the field blank.','https://help.figma.com/hc/en-us/articles/40097793879191-Best-practices-for-optimizing-AI-credits-in-Figma-Make']
};
const sources=Object.fromEntries(names.map(n=>[n,counts[n]===null?'Counted':'Demo']));
const monthly={ChatGPT:[208,249,361,305,449,631,553,733,582,716,484,421],Figma:[25,52,89,32,58,127,153,281,126,154,91,110]};
const paceTools=()=>platforms().filter(n=>monthly[n]&&monthly[n].every(x=>x!==null)),hasPace=()=>!!paceTools().length;
const statusLabel=()=>sample()?'Demo data':platforms().some(n=>sources[n]==='Estimate')?'Estimated':platforms().some(n=>sources[n]==='Partial')?'At least':'Recorded';