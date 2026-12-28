'use strict';
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const format = new Intl.NumberFormat('pl-PL');
const percent = new Intl.NumberFormat('pl-PL', {style:'percent', minimumFractionDigits:2});
const regions = ['Cała Polska','Legnica','Wałbrzych','Wrocław','Bydgoszcz','Toruń','Lublin','Chełm','Zielona Góra','Łódź','Piotrków Trybunalski','Sieradz','Chrzanów – Oświęcim – Wadowice','Kraków – Olkusz – Miechów','Nowy Sącz','Tarnów','Płock','Radom','Siedlce','Warszawa (miasto i zagranica)','Powiaty wokół Warszawy','Opole','Krosno','Rzeszów','Białystok','Gdańsk','Gdynia – Słupsk','Bielsko-Biała','Częstochowa','Gliwice – Bytom – Zabrze','Rybnik – Jastrzębie-Zdrój – Żory','Katowice – Chorzów – Tychy','Sosnowiec – Dąbrowa Górnicza – Jaworzno','Kielce','Elbląg','Olsztyn','Kalisz','Konin','Piła','Poznań','Koszalin','Szczecin'];
const parties = [
  [/zjednoczona lewica/i,'Zjednoczona Lewica','#eb3d72',1],
  [/sojusz lewicy/i,'SLD','#e83767',1],
  [/nowa lewica/i,'Nowa Lewica','#ec397b',1],
  [/partia razem/i,'Razem','#9f2372',0],
  [/koalicja obywatelska/i,'KO','#ff861c',2],
  [/platforma obywatelska/i,'PO','#ff861c',2],
  [/nowoczesna/i,'Nowoczesna','#139bce',3],
  [/trzecia droga/i,'Trzecia Droga','#21b783',4],
  [/polskie stronnictwo/i,'PSL','#21ab71',4],
  [/mniejszość niemiecka/i,'Mniejszość Niemiecka','#8a78d9',5],
  [/kukiz/i,'Kukiz’15','#6b7291',6],
  [/prawo i sprawiedliwość/i,'PiS','#244cba',7],
  [/konfederacja/i,'Konfederacja','#14204b',8],
  [/korwin/i,'KORWiN','#14204b',8]
];
function describe(id) {
  const full = committees[id];
  const found = parties.find(([regex]) => regex.test(full));
  const short = full.replace(/^(koalicyjny )?komitet wyborczy (wyborców )?/i,'').toLocaleLowerCase('pl');
  return {id, full, name:found?.[1] ?? short[0].toLocaleUpperCase('pl')+short.slice(1),
    color:found?.[2] ?? '#767b93', order:found?.[3] ?? 9, votes:0, before:0, after:0};
}
const params = new URLSearchParams(location.search);
const read = (key,valid,fallback) => params.has(key) && valid.includes(+params.get(key)) ? +params.get(key) : fallback;
let year = read('rok',[2015,2019,2023],2023);
let district = read('okreg',regions.map((_,i)=>i),0);
let method = read('metoda',[0,1],1);
let free = read('bezprogow',[0,1],1);
let chosen = new Set((params.get('listy') || '').split(',').filter(Boolean).map(Number));
let expanded = false;
let lists, visible, total, votes;
const sum = (items,key) => items.reduce((v,r)=>v+r[key],0);
const dot = p => '<span aria-hidden="true" class="dot" style="--color:'+p.color+'"></span>';
const signed = n => n>0 ? '+'+n : String(n).replace('-','−');
const noun = n => n===1 ? 'mandat' : n%10>=2 && n%10<=4 && Math.floor(n/10)%10!==1 ? 'mandaty' : 'mandatów';
const percentage = p => percent.format(p.votes/votes);

regions.slice(1).forEach((name,i)=>$('#district').add(new Option((i+1)+'. '+name,i+1)));

function aggregate() {
  const map = new Map();
  for (const row of results) {
    const [y,d,id,v,official] = row;
    if (year!==y || (district && district!==d)) continue;
    if (!map.has(id)) map.set(id,describe(id));
    const list = map.get(id);
    list.votes += v;
    list.before += official;
    list.after += row[4+2*method+free];
  }
  lists = [...map.values()].sort((a,b)=>b.votes-a.votes);
  visible = lists.filter(p=>p.before || p.after);
  votes = sum(lists,'votes');
  total = sum(lists,'before');
  chosen = new Set(visible.filter(p=>chosen.has(p.id)).map(p=>p.id));
}

// Rozłóż punkty w półkolu, proporcjonalnie do długości koncentrycznych łuków.
function coordinates(n) {
  const rows = n===460 ? 10 : n>=14 ? 2 : 1;
  const radii = Array.from({length:rows},(_,i)=>rows===1 ? 195 : (n===460 ? 105+12*i : 130+67*i));
  const length = radii.reduce((a,b)=>a+b);
  let progress=0, placed=0;
  const points=[];
  for(const r of radii) {
    progress+=r;
    const count=Math.round(progress*n/length)-placed;
    placed+=count;
    for(let i=0;i<count;i++){
      const a=Math.PI*i/(count-1);
      points.push({angle:a,x:(225-r*Math.cos(a)).toFixed(2),y:((n===460?222:214)-r*Math.sin(a)).toFixed(2)});
    }
  }
  return points.sort((a,b)=>a.angle-b.angle);
}
function diagram(key, points) {
  const div = $(key==='before'?'#actual':'#proposed');
  const radius = total===460 ? 4.42 : 18;
  let index=0, markup='';
  for(const p of [...visible].sort((a,b)=>a.order-b.order)) {
    if(!p[key]) continue;
    markup+='<g data-id="'+p.id+'" fill="'+p.color+'"><title>'+p.name+' · '+p[key]+' '+noun(p[key])+'</title>';
    for(let i=0;i<p[key];i++){
      const {x,y}=points[index++];
      markup+='<circle cx="'+x+'" cy="'+y+'" r="'+radius+'"/>';
    }
    markup+='</g>';
  }
  div.innerHTML='<svg viewBox="0 0 450 232" aria-hidden="true">'+markup+'</svg><div class="count"><b></b><span></span></div>';
}
function table() {
  const remaining = lists.filter(p=>!p.before && !p.after);
  const items = expanded ? visible.concat(remaining) : visible;
  $('#rows').innerHTML = items.map(p=>{
    const change=p.after-p.before;
    const title=dot(p)+p.name;
    return '<tr data-row="'+p.id+'"><th scope="row" title="'+p.full+'">'+
      (p.before || p.after ? '<button class="party" data-id="'+p.id+'">'+title+'</button>' : '<span class="party">'+title+'</span>')+'<span class="compact-votes">'+percentage(p)+' głosów</span>'+
      '</th><td>'+percentage(p)+'<small>'+format.format(p.votes)+'</small></td><td>'+p.before+'</td><td>'+p.after+
      '</td><td><strong class="'+(change>0?'plus':change<0?'minus':'')+'">'+signed(change)+'</strong></td></tr>';
  }).join('');
  $('#all').hidden=!remaining.length;
  $('#all').setAttribute('aria-expanded',expanded);
  $('#all').textContent=expanded ? 'Ukryj komitety bez mandatów' : 'Pokaż też komitety bez mandatów ('+remaining.length+')';
}
function highlight(ids) {
  const subset=ids.size ? visible.filter(p=>ids.has(p.id)) : visible;
  $$('.diagram g').forEach(el=>el.classList.toggle('dim',ids.size>0 && !ids.has(+el.dataset.id)));
  ['actual','proposed'].forEach((name,i)=>{
    const count=sum(subset,i?'after':'before');
    $('#'+name+' b').textContent=count;
    $('#'+name+' span').textContent=noun(count);
  });
}
function selection() {
  highlight(chosen);
  $$('button[data-id]').forEach(btn=>btn.setAttribute('aria-pressed',chosen.has(+btn.dataset.id)));
  $$('tr[data-row]').forEach(row=>row.classList.toggle('chosen',chosen.has(+row.dataset.row)));
  $('#clear').hidden=!chosen.size;
  if (!chosen.size) {
    $('#feedback').textContent='Zaznacz komitety, by '+(district ? 'zsumować ich mandaty w okręgu.' : 'sprawdzić, czy razem mają większość (231 mandatów).');
    return;
  }
  const picked=visible.filter(p=>chosen.has(p.id));
  const describeCount = key=>{
    const n=sum(picked,key);
    return '<b>'+n+' '+noun(n)+'</b>'+(district?'':n>=231?' (większość)':' (brakuje '+(231-n)+' do większości)');
  };
  $('#feedback').innerHTML=picked.map(p=>p.name).join(' + ')+'. Wynik PKW – '+describeCount('before')+'. Symulacja – '+describeCount('after')+'.';
}
function explainResult() {
  const change=sum(lists.map(p=>({gain:Math.max(p.after-p.before,0)})),'gain');
  const pair=lists.slice(0,2);
  let message;
  if(!method && !free) message='Oba wykresy pokazują te same zasady. Kontrolne przeliczenie głosów odtwarza wynik PKW. Zmień metodę lub wyłącz progi, aby zobaczyć ich wpływ.';
  else if(!change) message='W tym wariancie każdy komitet zachowuje tyle samo mandatów co w wyniku PKW. '+(district?'W innym okręgu efekt może być inny.':'Wyniki w poszczególnych okręgach mogą się różnić.');
  else if(district) {
    const changes = lists.filter(p=>p.after!==p.before).map(p=>p.name+' ('+signed(p.after-p.before)+')');
    message='<b>Okręg nr '+district+' · '+regions[district]+'.</b> Zmiana liczby mandatów dotyczy następujących list – '+changes.join(', ')+'.';
  } else {
    const share = (label,value) =>
      '<div class="sharebar">'+label+'<span><i style="width:'+value*100+'%"></i></span><b>'+percent.format(value)+'</b></div>';
    const proportion = sum(pair,'votes')/votes;
    const before = sum(pair,'before')/total, after = sum(pair,'after')/total;
    const difference = Math.abs(before-proportion)-Math.abs(after-proportion);
    message='<b>Ile miejsc przypada na dwie największe listy?</b> '+pair[0].name+' i '+pair[1].name+' łącznie w '+year+' r.'+
      share('Głosy',proportion)+share('Miejsca w Sejmie',before)+share('Po zmianie',after)+
      '<p>Różnica między udziałem w głosach a udziałem w mandatach '+
      (Math.abs(difference)<0.00001 ? 'pozostaje taka sama' :
      (difference>0?'maleje':'rośnie')+' o '+(Math.abs(difference)*100).toLocaleString('pl',{minimumFractionDigits:2,maximumFractionDigits:2})+' pkt proc')+'.</p>';
  }
  $('#note').innerHTML=message;
}
function render() {
  $('#copied').textContent='';
  $('#district').value=district;
  $('#district').classList.toggle('local',!!district);
  for (const [name,val] of Object.entries({year,method,free})) {
    $$('[data-'+name+']').forEach(b=>b.setAttribute('aria-pressed',+b.dataset[name]===val));
  }
  $('#scenario').textContent=method&&free?'Po zmianie zasad':method?'Tylko nowa metoda':free?'Bez progów krajowych':'Zasady jak w wyborach';
  $('#subtitle').innerHTML=(method?'Sainte-Laguë':'d’Hondt')+' <i>·</i> '+(free?'bez progów':'progi 5% i 8%');
  aggregate();
  const points=coordinates(total);
  diagram('before',points);
  diagram('after',points);
  $('#legend').innerHTML=visible.map(p=>'<button data-id="'+p.id+'" title="'+p.full+'">'+dot(p)+p.name+'</button>').join('');
  table();
  selection();
  explainResult();
}
function updateURL(){
  $('#copied').textContent='';
  if (location.protocol==='file:') return;
  const qs=new URLSearchParams({rok:year,okreg:district,metoda:method,bezprogow:free});
  if(chosen.size) qs.set('listy',[...chosen].join(','));
  history.replaceState(null,'','?'+qs+location.hash);
}
function change() {render();updateURL()}
function openRules(show){
  $('#rules').hidden=!show;
  $('#customize').setAttribute('aria-expanded',show);
}
$('#customize').onclick=()=>openRules($('#rules').hidden);
$('#restore').onclick=()=>{method=free=1;change()};
$$('[data-year]').forEach(btn=>btn.onclick=()=>{
  if(year!==+btn.dataset.year){year=+btn.dataset.year;chosen.clear();expanded=false;change()}
});
$$('[data-method]').forEach(btn=>btn.onclick=()=>{method=+btn.dataset.method;change()});
$$('[data-free]').forEach(btn=>btn.onclick=()=>{free=+btn.dataset.free;change()});
$('#district').onchange=e=>{district=+e.target.value;expanded=false;change()};
$('#all').onclick=()=>{expanded=!expanded;table();selection()};
$('#clear').onclick=()=>{chosen.clear();selection();updateURL()};
$('#symulacja').addEventListener('click',e=>{
  const target=e.target.closest('[data-id]');
  if(!target) return;
  const id=+target.dataset.id;
  chosen.has(id) ? chosen.delete(id) : chosen.add(id);
  selection();updateURL();
});
for (const el of $$('.diagram, #legend, #rows')){
  el.addEventListener('pointerover',e=>{
    if(e.pointerType!=='mouse'||chosen.size)return;
    const target=e.target.closest('[data-id]');
    highlight(target?new Set([+target.dataset.id]):chosen);
  });
  el.addEventListener('pointerleave',()=>highlight(chosen));
}
$('#share').hidden=location.protocol==='file:';
$('#share').onclick=async()=>{
  updateURL();
  const url=location.href.split('#')[0]+'#symulacja';
  try {
    await navigator.clipboard.writeText(url);
    $('#copied').textContent='Skopiowano link do tego porównania.';
  } catch {
    $('#copied').textContent=url;
  }
};
render();
