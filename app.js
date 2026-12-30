(function(){
'use strict';
var D=window.DATA, L=D.L, G=D.G, ls=window.localStorage;
function get(k,def){try{var v=ls.getItem(k);return v==null?def:JSON.parse(v)}catch(e){return def}}
function put(k,v){try{ls.setItem(k,JSON.stringify(v))}catch(e){}}
function getS(k){try{return ls.getItem(k)||''}catch(e){return ''}}
function putS(k,v){try{ls.setItem(k,v)}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
// --- перенос старых записей веса: log_<карточка> -> w_<упражнение>
if(!getS('migr2')){for(var k in D.MIG){var v=getS('log_'+k),nk='w_'+D.MIG[k];if(v&&!getS(nk))putS(nk,v)}putS('migr2','1')}
// --- дата и неделя
function today(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}
var T=today();
try{for(var i=ls.length-1;i>=0;i--){var kk=ls.key(i);if(kk&&kk.indexOf('done_')==0&&kk.indexOf('done_'+T+'_')!=0)ls.removeItem(kk)}}catch(e){}
var W0=Date.UTC(2026,11,28),wk=Math.floor((Date.now()-W0)/6048e5);
var WB={};D.W.forEach(function(w){WB[w.id]=w});
function variants(day){return D.W.filter(function(w){return w.day==day})}
function items(wid){var c=get('prog_'+wid,null);if(c&&c.length!=null)return c.filter(function(it){return L[it.x]});return WB[wid].items.map(function(it){return {x:it.x,s:it.s}})}
function setItems(wid,arr){put('prog_'+wid,arr)}
function isCustom(wid){return getS('prog_'+wid)!==''}
function setsOf(it){return it.s||L[it.x].s}
function nSets(it){var m=/^(\d+)/.exec(setsOf(it));return m?Math.min(+m[1],6):3}
function img(name,cls){return '<div class="anim'+(cls?' '+cls:'')+'"><img src="img/'+name+'_0.jpg" alt="" loading="lazy"><img class="b" src="img/'+name+'_1.jpg" alt="" loading="lazy"></div>'}
// --- состояние экрана
var state={tab:null,edit:{}};
function curVar(day){var vs=variants(day),n=vs.length,v=((wk%n)+n)%n,s=get('var_'+day,null);if(s&&s.w==wk&&s.v<n)v=s.v;return v}
function render(){
  var nav=document.getElementById('nav'),main=document.getElementById('main');
  nav.innerHTML=D.DAYS.map(function(d){return '<button data-t="'+d.id+'"'+(state.tab==d.id?' class="on"':'')+'>'+esc(d.tab)+'</button>'}).join('')+'<button data-t="info"'+(state.tab=='info'?' class="on"':'')+'>Правила</button>';
  if(state.tab=='info'){main.innerHTML=document.getElementById('infoTpl').innerHTML;bindInfo();return}
  var day=D.DAYS.filter(function(d){return d.id==state.tab})[0],vs=variants(day.id),vi=curVar(day.id),w=vs[vi],wid=w.id,its=items(wid),ed=!!state.edit[wid];
  var h='<h2>'+esc(day.title)+'</h2>';
  if(vs.length>1){var n=vs.length,auto=((wk%n)+n)%n;h+='<div class="vsel">'+vs.map(function(x,k){return '<button data-v="'+k+'"'+(k==vi?' class="on"':'')+'>'+(k+1)+'. '+esc(x.vn)+'</button>'}).join('')+'</div><p class="vnote">'+(vi==auto?'Вариант этой недели':'Вариант этой недели: '+(auto+1)+'. Ты выбрал другой.')+'</p>'}
  h+='<p class="intro">Пару упражнений делай по кругу 3 раза, отдых 1–1,5 минуты после пары.</p>';
  h+='<div class="bar"><button id="editBtn" class="'+(ed?'on':'')+'">'+(ed?'Готово':'Изменить')+'</button>'+(isCustom(wid)?'<span class="mine">Твой вариант</span>':'')+'</div>';
  var done=get('done_'+T+'_'+wid,{});
  its.forEach(function(it,i){
    if(i%2==0){var last=(i==its.length-1);h+='<h4>'+(last&&its.length%2?'Финиш':'Пара '+(i/2+1))+'</h4>'}
    var e=L[it.x],ns=nSets(it),dn=done[it.x]||0,dots='';
    for(var j=0;j<ns;j++)dots+='<button class="dot'+(j<dn?' on':'')+'" data-i="'+i+'" data-j="'+j+'">'+(j+1)+'</button>';
    h+='<div class="card">'+img(e.img)+'<div class="body"><h3>'+(i+1)+'. '+esc(e.n)+'</h3><div class="do">'+esc(e.do)+'</div><div class="sets">'+esc(setsOf(it))+'</div>'
      +'<div class="dots">'+dots+'</div>'
      +'<input class="log" data-x="'+it.x+'" placeholder="Вес, например 40 кг" value="'+esc(getS('w_'+it.x))+'">'
      +(e.setup?'<details class="setup"><summary>Как настроить тренажёр</summary>'+e.setup+'</details>':'')
      +'<details class="tips"><summary>Подсказки</summary><ul>'+e.t.map(function(t){return '<li>'+esc(t)+'</li>'}).join('')+'</ul><p class="err">✗ '+esc(e.e)+'</p></details>'
      +'<div class="acts">'+(ed?'<button data-a="up" data-i="'+i+'"'+(i==0?' disabled':'')+'>↑</button><button data-a="down" data-i="'+i+'"'+(i==its.length-1?' disabled':'')+'>↓</button><button data-a="del" data-i="'+i+'">Убрать</button>':'')+'<button data-a="swap" data-i="'+i+'">Заменить</button></div>'
      +'</div></div>';
  });
  if(ed)h+='<button class="big" id="addBtn">+ Добавить упражнение</button>'+(isCustom(wid)?'<button class="big ghost" id="resetBtn">Вернуть как было</button>':'');
  main.innerHTML=h;
  main.querySelectorAll('.vsel button').forEach(function(b){b.onclick=function(){put('var_'+day.id,{w:wk,v:+b.dataset.v});render()}});
  document.getElementById('editBtn').onclick=function(){state.edit[wid]=!ed;render()};
  main.querySelectorAll('.log').forEach(function(inp){inp.oninput=function(){putS('w_'+inp.dataset.x,inp.value)}});
  main.querySelectorAll('.anim').forEach(function(a){a.onclick=function(){a.classList.toggle('paused')}});
  main.querySelectorAll('.dot').forEach(function(b){b.onclick=function(){var it=its[+b.dataset.i],j=+b.dataset.j,d=get('done_'+T+'_'+wid,{}),c=d[it.x]||0;d[it.x]=(j<c)?j:j+1;put('done_'+T+'_'+wid,d);render()}});
  main.querySelectorAll('.acts button').forEach(function(b){b.onclick=function(){
    var i=+b.dataset.i,a=b.dataset.a,arr=its.slice();
    if(a=='up'&&i>0){var t=arr[i-1];arr[i-1]=arr[i];arr[i]=t;setItems(wid,arr);render()}
    else if(a=='down'&&i<arr.length-1){var t2=arr[i+1];arr[i+1]=arr[i];arr[i]=t2;setItems(wid,arr);render()}
    else if(a=='del'){if(confirm('Убрать «'+L[arr[i].x].n+'»?')){arr.splice(i,1);setItems(wid,arr);render()}}
    else if(a=='swap'){pick(w.place,L[arr[i].x].g,arr[i].x,function(x){arr[i]={x:x};setItems(wid,arr);render()})}
  }});
  var ab=document.getElementById('addBtn');if(ab)ab.onclick=function(){var lastG=its.length?L[its[its.length-1].x].g:null;pick(w.place,lastG,null,function(x){var arr=its.slice();arr.push({x:x});setItems(wid,arr);render();setTimeout(function(){window.scrollTo(0,document.body.scrollHeight)},50)})};
  var rb=document.getElementById('resetBtn');if(rb)rb.onclick=function(){if(confirm('Вернуть исходный вариант? Твои изменения в этой тренировке пропадут, веса останутся.')){try{ls.removeItem('prog_'+wid)}catch(e){}render()}};
}
// --- выбор упражнения по картинкам
var NEAR={qf:['gl','hf','inn','calf'],hf:['gl','qf'],gl:['hf','qf','inn'],inn:['gl','qf'],calf:['qf'],back:['sh','bi'],chest:['tri','sh'],sh:['back','chest'],bi:['back'],tri:['chest'],core:[]};
function pick(place,grp,cur,cb){
  var ok=Object.keys(L).filter(function(id){var p=L[id].p;return id!=cur&&(p=='any'||p==place)});
  var order=[grp].concat(NEAR[grp]||[]).concat(Object.keys(G));var seen={},groups=[];
  order.forEach(function(g){if(!g||seen[g])return;seen[g]=1;var xs=ok.filter(function(id){return L[id].g==g});if(xs.length)groups.push([g,xs])});
  var h='<div class="phead"><b>Выбери упражнение</b><button id="pclose">Закрыть</button></div>';
  groups.forEach(function(gx,k){h+='<h4>'+(k==0&&gx[0]==grp?'Та же мышца: ':'')+esc(G[gx[0]])+'</h4><div class="grid">'+gx[1].map(function(id){var e=L[id];return '<button class="tile" data-x="'+id+'">'+img(e.img)+'<b>'+esc(e.n)+'</b><span>'+esc(e.do)+'</span></button>'}).join('')+'</div>'});
  var p=document.getElementById('picker');p.innerHTML=h;p.hidden=false;document.body.classList.add('noscroll');p.scrollTop=0;
  function close(){p.hidden=true;p.innerHTML='';document.body.classList.remove('noscroll')}
  document.getElementById('pclose').onclick=close;
  p.querySelectorAll('.tile').forEach(function(b){b.onclick=function(){close();cb(b.dataset.x)}});
}
// --- вкладка «Правила»: веса в файл, установка
function bindInfo(){
  var msg=document.getElementById('msg');
  document.getElementById('exp').onclick=function(){var o={};for(var i=0;i<ls.length;i++){var k=ls.key(i);if(/^(w_|log_|prog_|var_)/.test(k))o[k]=ls.getItem(k)}var b=new Blob([JSON.stringify({app:'trenirovki',v:2,saved:new Date().toISOString(),data:o},null,1)],{type:'application/json'});var a=document.createElement('a');a.href=URL.createObjectURL(b);a.download='trenirovki-'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();a.remove();msg.textContent='Сохранено записей: '+Object.keys(o).length+'. Файл в папке «Загрузки».'};
  var f=document.getElementById('impf');document.getElementById('imp').onclick=function(){f.click()};
  f.onchange=function(){var r=new FileReader();r.onload=function(){try{var j=JSON.parse(r.result);if(j.app!='trenirovki'||typeof j.data!='object')throw 0;var n=0;for(var k in j.data){if(/^(w_|log_|prog_|var_)/.test(k)&&typeof j.data[k]=='string'){ls.setItem(k,j.data[k]);n++}}try{ls.removeItem('migr2')}catch(e){}msg.textContent='Загружено записей: '+n+'. Перезапусти приложение.'}catch(e){msg.textContent='Это не файл из этого приложения.'}};r.readAsText(f.files[0]);f.value=''};
  var ib=document.getElementById('inst');if(window._dp){ib.hidden=false;ib.onclick=function(){window._dp.prompt();window._dp=null;ib.hidden=true}}
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();window._dp=e});
document.getElementById('nav').onclick=function(e){var b=e.target.closest('button');if(!b)return;state.tab=b.dataset.t;putS('tab',state.tab);render();window.scrollTo(0,0)};
var dow=new Date().getDay(),byDay={1:'mon',3:'wed',4:'thu'};state.tab=byDay[dow]||getS('tab')||'mon';
if(state.tab!='info'&&!D.DAYS.some(function(d){return d.id==state.tab}))state.tab='mon';
render();
if('serviceWorker' in navigator&&location.protocol=='https:'){var had=!!navigator.serviceWorker.controller,rl=false;navigator.serviceWorker.addEventListener('controllerchange',function(){if(had&&!rl){rl=true;location.reload()}});navigator.serviceWorker.register('sw.js').then(function(r){r.update()})}
window.__app={render:render,state:state,items:items};
})();
