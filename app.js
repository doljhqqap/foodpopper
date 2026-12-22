const P=window.PAGES, page=n=>P.find(p=>p.n===n), $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const escapeHTML=s=>String(s??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]));
const tableHTML=rows=>rows?.length?'<div class="table-wrap"><table><thead><tr>'+rows[0].map(v=>'<th>'+escapeHTML(v)+'</th>').join('')+'</tr></thead><tbody>'+rows.slice(1).map(row=>'<tr>'+row.map(v=>'<td>'+escapeHTML(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>':'';
const cardsHTML=cards=>cards?.length?'<div class="data-grid">'+cards.filter(c=>!c.title.includes('출처')).map(c=>'<article><h4>'+escapeHTML(c.title)+'</h4><p>'+escapeHTML(c.text)+'</p></article>').join('')+'</div>':'';
const detail=(title,html)=>'<details><summary>'+title+'<span>자세히</span></summary><div class="detail-body">'+html+'</div></details>';
const dataBlock=n=>{const p=page(n);return '<article class="data-block"><h4>'+escapeHTML(p.title)+'</h4><p>'+escapeHTML(p.intent||'')+'</p>'+cardsHTML(p.cards)+(p.formula?'<div class="formula">'+escapeHTML(p.formula)+'</div>':'')+tableHTML(p.table)+'<p>'+escapeHTML(p.decision||'')+'</p></article>'};
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
const smooth=(a,b,p)=>{const t=clamp((p-a)/(b-a));return t*t*(3-2*t)};
const motionOn=()=>!document.documentElement.classList.contains('motion-off');
const motionButton=$('#motion-toggle');
motionButton.addEventListener('click',()=>{const enabled=!motionOn();document.documentElement.classList.toggle('motion-off',!enabled);motionButton.textContent=enabled?'움직임 끄기':'움직임 켜기';motionButton.setAttribute('aria-pressed',String(!enabled));window.dispatchEvent(new Event('resize'))});
const items=['빵','패티','치즈','양상추','토마토'],itemArt=['cut-item3','cut-item7','cut-item4','cut-item9','cut-item5'];
let hits=new Set(),recipeManual=false;
$('#ingredients').innerHTML=items.map((s,i)=>'<button data-ingredient="'+i+'" aria-pressed="false"><img src="assets/'+itemArt[i]+'.webp" alt="">'+s+'</button>').join('');
const slices=['slice-bun','slice-patty','slice-cheese','slice-lettuce','slice-tomato'];
let renderedHits=new Set(),popTimer;
function showRecipe(){
 const count=hits.size;$('#recipe-status').textContent=count===5?'5 / 5 · 음식 완성! 탈락':count+' / 5 · 재료 적중';
 $('#recipe-progress').style.width=count*20+'%';
 const body=$('.recipe-avatar'),holder=$('#attached-ingredients');
 clearTimeout(popTimer);body.classList.remove('complete');
 for(const i of renderedHits)if(!hits.has(i))holder.querySelector('[data-hit="'+i+'"]')?.remove();
 let pending=0;
 for(const i of hits){if(renderedHits.has(i))continue;
  const hit=document.createElement('div');hit.className='food-hit pos-'+i;hit.dataset.hit=i;
  hit.style.setProperty('--hit-delay',(pending++*125)+'ms');
  hit.innerHTML='<img class="flying-ingredient" src="assets/'+itemArt[i]+'.webp" alt=""><img class="attached-slice" src="assets/'+slices[i]+'.webp" alt="'+items[i]+' 적중"><i class="impact-ring"></i>';
  holder.append(hit);
 }
 renderedHits=new Set(hits);body.classList.toggle('react',pending>0);
 if(count===5){popTimer=setTimeout(()=>body.classList.add('complete'),motionOn()?900+pending*125:0)}
 $$('#ingredients button').forEach((b,i)=>{b.classList.toggle('hit',hits.has(i));b.setAttribute('aria-pressed',String(hits.has(i)))});
}
$('#ingredients').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;recipeManual=true;hits.add(Number(b.dataset.ingredient));showRecipe()});
$('#reset').onclick=()=>{recipeManual=true;hits.clear();showRecipe()};showRecipe();
const route=arr=>arr.map((s,i)=>'<div class="route-step"><i>'+String(i+1).padStart(2,'0')+'</i><span>'+s+'</span></div>').join('');
$('#entry-flow').innerHTML=route(['로비','게임방 생성 / 빠른 시작','게임방 대기실','경기 시작']);
$('#party-flow').innerHTML=route(['로비','파티 생성','민트색 파티 대기실','게임방 생성','게임방 대기실','경기 시작']);
const modes=[['클래식','모든 플레이어가 같은 음식으로 시작하는 개인전. 기본 규칙을 이해하기 좋다.','같은 레시피'],['랜덤','각 플레이어에게 서로 다른 음식이 배정되는 개인전. 필요한 재료를 추론한다.','다른 레시피'],['팀전','4명 또는 6명이 두 팀으로 나뉘어 상대 팀이 모두 탈락하면 승리한다.','협력과 역할'],['시크릿','서로의 음식을 모르는 채 시작한다. 상대 몸에 붙은 재료를 관찰해 선택한다.','정보와 추론']];
function setMode(i){$$('#mode-tabs button').forEach((b,j)=>{b.classList.toggle('chosen',i===j);b.setAttribute('aria-pressed',String(i===j))});const m=modes[i];$('#mode-detail').innerHTML='<div><strong>'+m[0]+'</strong><span>'+m[2]+'</span></div><p>'+m[1]+'</p>'}
$('#mode-tabs').innerHTML=modes.map((m,i)=>'<button data-mode="'+i+'"><b>'+m[0]+'</b><span>'+m[2]+'</span></button>').join('');$('#mode-tabs').onclick=e=>{const b=e.target.closest('button');if(b)setMode(Number(b.dataset.mode))};setMode(0);
const traits=page(7).spec.slice(0,4),traitSymbols=['⚡','»','✦','▰'];
$('#traits').innerHTML=traits.map(([title,desc],i)=>'<article><div class="trait-icon">'+traitSymbols[i]+'</div><h4>'+title+'</h4><p>'+desc+'</p></article>').join('');
const quick=['댄스1','댄스2','웨이브 댄스','나 화났어','안녕','무슨일이야','멋진 척','잘 먹었습니다'];
$('#quick-wheel').innerHTML='<div class="wheel-core"><span>퀵채팅</span><strong id="quick-active">잘 먹었습니다</strong></div>'+quick.map((q,i)=>'<button data-chat="'+i+'" style="--angle:'+i*45+'deg;--reverse:'+(-i*45)+'deg" aria-label="'+q+'"><span>'+q+'</span></button>').join('');
let chatTick=0,chatAnimation=null,feedCount=0;
const framePaths={blue:[],pink:[]};for(const color of Object.keys(framePaths))for(let i=0;i<24;i++){const image=new Image();image.src='assets/throw-frames/'+color+'-'+String(i).padStart(2,'0')+'.webp';framePaths[color].push(image)}
const chatFrames=Array.from({length:8},(_,index)=>Array.from({length:16},(_,frame)=>{const image=new Image();image.src='assets/chat-frames/'+index+'-'+String(frame).padStart(2,'0')+'.webp';return image}));
function playPose(index){if(!motionOn())return;cancelAnimationFrame(chatAnimation);const start=performance.now(),actor=$('#chat-character');function run(t){const f=Math.min(15,Math.floor((t-start)/105));const image=chatFrames[index][f];if(image?.complete&&image.naturalWidth)actor.src=image.src;if(f<15)chatAnimation=requestAnimationFrame(run)}chatAnimation=requestAnimationFrame(run)}
function setChat(i,animate=true){const text=quick[i];$('#quick-active').textContent=text;$('#chat-bubble').textContent=text;$$('#quick-wheel button').forEach((b,j)=>{b.classList.toggle('selected',i===j);b.setAttribute('aria-pressed',String(i===j))});if(animate){$('#chat-bubble').classList.remove('bubble-pop');void $('#chat-bubble').offsetWidth;$('#chat-bubble').classList.add('bubble-pop');playPose(i)}}
$('#quick-wheel').onclick=e=>{const b=e.target.closest('button');if(b)setChat(Number(b.dataset.chat))};setChat(7,false);
function hitFeed(){const pairs=[['AI 파이터',0,'AI 셰프'],['박예림',4,'AI 베이커'],['AI 바리스타',2,'AI 파이터'],['AI 셰프',3,'AI 파티시에']];const [a,i,b]=pairs[feedCount++%pairs.length];const row=document.createElement('div');row.className='feed-row';row.innerHTML='<span>'+a+'</span><i>⌖</i><img src="assets/'+itemArt[i]+'.webp" alt="'+items[i]+'"><span>'+b+'</span>';$('#hit-feed').prepend(row);while($('#hit-feed').children.length>3)$('#hit-feed').lastElementChild.remove()}
hitFeed();$('#demo-hit').onclick=hitFeed;
const overlay=$('#demo-overlay'),wheel=$('#quick-wheel');
function switchDemo(mode){const current=overlay.dataset.mode; if(mode==='chat'||current===mode&&!overlay.hidden){overlay.hidden=true;overlay.dataset.mode='';wheel.hidden=false;return}wheel.hidden=true;overlay.hidden=false;overlay.dataset.mode=mode;
 if(mode==='recipe')overlay.innerHTML='<div class="overlay-head"><h3>조작키 · 레시피</h3><button class="close-overlay" aria-label="닫기">×</button></div><div class="overlay-columns"><div><p><kbd>WASD</kbd> 이동</p><p><kbd>SPACE</kbd> 점프</p><p><kbd>E</kbd> 아이템 줍기</p><p><kbd>F</kbd> 사용 · 합치기</p><p><kbd>Q</kbd> 칼 · 뒤집개</p></div><div><h4>만들 음식 · 햄버거</h4>'+items.map((s,i)=>'<p class="overlay-food"><img src="assets/'+itemArt[i]+'.webp" alt="">'+s+'</p>').join('')+'</div></div>';
 else if(mode==='settings')overlay.innerHTML='<div class="overlay-head"><h3>설정</h3><button class="close-overlay" aria-label="닫기">×</button></div><div class="settings-grid"><div><h4>화면</h4><p>그래픽 품질</p><div class="settings-options">'+['Low','Medium','High','Epic'].map((x,i)=>'<button data-quality="'+x+'" class="'+(i===2?'chosen':'')+'">'+x+'</button>').join('')+'</div><label>화면 흔들림 <input type="checkbox" checked></label></div><div><h4>플레이 안내</h4><label>조작키 표시 <input type="checkbox" checked></label><label>조준 가이드 <input type="checkbox" checked></label><label>피격 알림 <input type="checkbox" checked></label></div></div><p class="small">웹 포트폴리오용 설정 UI 재현</p>';
 else overlay.innerHTML='<div class="overlay-head"><h3>경기 현황</h3><button class="close-overlay" aria-label="닫기">×</button></div><p class="small">생존 6 / 6</p><div class="score-demo">'+['박예림','AI 셰프','AI 파이터','AI 베이커','AI 바리스타','AI 파티시에'].map((n,i)=>'<div><b>'+n+'</b><span>'+itemArt.map((a,j)=>'<img style="opacity:'+((i+j)%4===0?.3:1)+'" src="assets/'+a+'.webp" alt="">').join('')+'</span><strong>생존</strong></div>').join('')+'</div>';
 overlay.querySelector('.close-overlay').onclick=()=>switchDemo('chat');overlay.querySelectorAll('[data-quality]').forEach(b=>b.onclick=()=>{overlay.querySelectorAll('[data-quality]').forEach(x=>x.classList.toggle('chosen',x===b))});
}
$('#show-recipe').onclick=()=>switchDemo('recipe');$('#show-score').onclick=()=>switchDemo('score');$('#show-chat').onclick=()=>switchDemo('chat');$('#show-settings').onclick=()=>switchDemo('settings');
$('#ui-demo').addEventListener('keydown',e=>{if(e.key.toLowerCase()==='g'){e.preventDefault();switchDemo('recipe')}if(e.key==='Escape')switchDemo('chat')});
const specialFoods=[['food-strawberry','딸기','빙결','일시적으로 움직임을 멈춘다'],['food-chocolate','초콜릿','감속','상대의 이동 속도를 낮춘다'],['cut-item9','양배추','대시 봉인','대시 사용을 제한한다'],['cut-item4','치즈','감속','상대의 이동 속도를 낮춘다'],['cut-item5','토마토','시야 방해','상대의 시야를 가려 판단을 어렵게 한다']];
$('#special-food-row').innerHTML=specialFoods.map(([img,name,effect,desc])=>'<article><img src="assets/'+img+'.webp" alt="'+name+'"><h4>'+name+'</h4><b>'+effect+'</b><p>'+desc+'</p></article>').join('');
$('#combat-details').innerHTML=detail('조준·발사·충돌 세부 설계',[14,15,17].map(dataBlock).join(''))+detail('스페셜 음식 상태 효과',tableHTML([['음식','효과','상태 변화'],...specialFoods.map(x=>x.slice(1))]));
const maps=[['거대한 주방','assets/kitchen-hero.webp','따뜻한 일상 공간과 캐릭터의 크기 차이'],['산타의 거실','assets/map-santa-full.webp','트리와 선물이 배치된 테마 맵'],['눈사람 정원','assets/map-snow-full.webp','겨울 분위기의 야외 테마']];
function setMap(i){const m=maps[i];$('#map-image').src=m[1];$('#map-image').alt=m[0]+' 맵';$('#map-name').textContent=m[0];$$('#map-options button').forEach((b,j)=>{b.classList.toggle('chosen',i===j);b.setAttribute('aria-pressed',String(i===j))})}
$('#map-options').innerHTML=maps.map(([name,_,text],i)=>'<button data-map="'+i+'"><img class="map-thumb" src="assets/'+['map-kitchen','map-santa','map-snow'][i]+'.webp" alt=""><div><strong>'+name+'</strong><small>'+text+'</small></div><b>›</b></button>').join('');$('#map-options').onclick=e=>{const b=e.target.closest('button');if(b)setMap(Number(b.dataset.map))};setMap(0);
function supply(){const n=Number($('#survivors').value),count=Math.ceil(24*n/6);$('#survivor-display').textContent=n+'명';$('#supply-number').textContent=count+'개';$('#supply-foods').innerHTML=Array.from({length:count},(_,i)=>'<img src="assets/'+itemArt[i%5]+'.webp" alt="">').join('')}
$('#survivors').addEventListener('input',supply);supply();
$('#environment-details').innerHTML=detail('맵 구성과 제작 범위',dataBlock(18))+detail('생존 인원별 재료량',dataBlock(19)+tableHTML(page(19).prototype))+detail('재료 생성 가중치',dataBlock(20)+'<p>'+escapeHTML(page(20).excelFormula)+'</p>'+tableHTML(page(20).prototype))+detail('보급·장애물·자기장',[21,22,23].map(dataBlock).join(''));
$('#reward-table').innerHTML=tableHTML(page(25).table);
$('#growth-details').innerHTML=detail('일일 미션과 프레시 패스',dataBlock(26))+detail('상점·상자·도감·꾸미기',[27,28].map(dataBlock).join('')+tableHTML(page(28).emblems));
$('#roadmap-items').innerHTML=page(29).table.slice(1).map(([a,b,c])=>'<article><h4>'+a+'</h4><p>'+b+'</p><small>검토 · '+c+'</small></article>').join('');
let selected=0,filter='주요 기획';const groups=[['주요 기획',1,30],['전체',1,30],['개요 · 경기',1,11],['전투 · 시스템',12,23],['결과 · 성장',24,30]];
const slide=n=>'assets/FoodPopper-'+String(n).padStart(2,'0')+'.webp';
function gallery(){const g=groups.find(x=>x[0]===filter);$('#gallery').innerHTML=P.filter(p=>filter==='주요 기획'?[4,7,9,16,20,24,25,29].includes(p.n):p.n>=g[1]&&p.n<=g[2]).map(p=>'<button data-slide="'+p.n+'"><img loading="lazy" src="'+slide(p.n)+'" alt="'+escapeHTML(p.title)+'"><span>'+escapeHTML(p.title)+'</span></button>').join('')}
$('#filters').innerHTML=groups.map(([name])=>'<button data-filter="'+name+'" class="'+(name===filter?'active':'')+'">'+name+'</button>').join('');$('#filters').onclick=e=>{if(!e.target.dataset.filter)return;filter=e.target.dataset.filter;$$('[data-filter]').forEach(b=>b.classList.toggle('active',b.dataset.filter===filter));gallery()};gallery();
const dialog=$('#lightbox');function show(n){selected=n;$('#light-title').textContent=n+' / 30 · '+page(n).title;$('#light-image').src=slide(n);$('#light-image').alt=page(n).title;$('#prev').hidden=n===1;$('#next').hidden=n===30;if(!dialog.open)dialog.showModal()}
$('#gallery').onclick=e=>{const b=e.target.closest('[data-slide]');if(b)show(Number(b.dataset.slide))};$('#close').onclick=()=>dialog.close();$('#prev').onclick=()=>show(Math.max(1,selected-1));$('#next').onclick=()=>show(Math.min(30,selected+1));document.addEventListener('keydown',e=>{if(dialog.open&&selected){if(e.key==='ArrowLeft')show(Math.max(1,selected-1));if(e.key==='ArrowRight')show(Math.min(30,selected+1))}});

// Preserve the complete text for assistive technology while revealing short words
// and whole Korean graphemes on entrance.
for(const heading of $$('[data-type]')){
 const walker=document.createTreeWalker(heading,NodeFilter.SHOW_TEXT);const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);let i=0;
 heading.setAttribute('aria-label',heading.innerText.replace(/\n/g,' '));
 for(const node of nodes){const fragment=document.createDocumentFragment();for(const char of Array.from(node.textContent)){if(char===' '){fragment.append(' ');continue}const span=document.createElement('span');span.className='type-letter';span.textContent=char;span.style.setProperty('--delay',Math.min(i++*28,620)+'ms');span.setAttribute('aria-hidden','true');fragment.append(span)}node.replaceWith(fragment)}
}
const enterObserver=new IntersectionObserver(entries=>entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('in-view');enterObserver.unobserve(entry.target)}}),{threshold:.13});
$$('[data-type],.tool-row,.numbers-panel,.chef-traits,.routes,.reward-panel,.roadmap-new').forEach(el=>enterObserver.observe(el));

const opening=$('.opening-sequence'),stage=$('.monitor-stage'),intro=$('.hero-intro'),hint=$('.scroll'),portal=$('.portal-scene'),portalBG=$('.portal-background'),speed=$('.portal-speed'),title=$('.portal-title'),caption=$('.portal-caption');
const portalCharacters=$$('.portal-character'),portalFoods=$$('.portal-food');
const mobileDownload=$('.mobile-game-download');
let scheduled=false,lastRecipe=-1,lastSignal=-1,lastToaster=-1,lastAlert=-1,lastFeedScroll=-1;let typeTimer;
function typeAlert(text){clearInterval(typeTimer);const el=$('#alert-text');if(!motionOn()){el.textContent=text;return}let i=0;el.textContent='';typeTimer=setInterval(()=>{el.textContent=text.slice(0,++i);if(i>=text.length)clearInterval(typeTimer)},31)}
function progress(el){const r=el.getBoundingClientRect();return clamp((innerHeight-r.top)/(innerHeight+r.height))}
function render(){
 scheduled=false;if(!motionOn()){mobileDownload.style.opacity='1';mobileDownload.style.visibility='visible';return;}
 const r=opening.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,opening.offsetHeight-innerHeight)),zoom=smooth(.03,.51,p),cross=smooth(.32,.56,p),arrive=smooth(.45,.73,p),exit=smooth(.86,1,p);
 stage.style.transform='scale('+(1+zoom*3.3)+') translateY('+(-zoom*6)+'%)';stage.style.opacity=1-smooth(.4,.6,p);intro.style.opacity=1-smooth(0,.18,p);hint.style.opacity=1-smooth(.02,.18,p);
 mobileDownload.style.opacity=1-smooth(.02,.18,p);mobileDownload.style.visibility=p<.18?'visible':'hidden';
 portal.style.visibility=p>.30?'visible':'hidden';portal.style.opacity=cross;portal.style.setProperty('--portal-exit',exit);portalBG.style.transform='scale('+(1.42-.32*arrive+.17*exit)+')';speed.style.opacity=Math.sin(Math.PI*clamp((p-.22)/.4))*.75;
 title.style.opacity=arrive;title.style.transform='translate(-50%,-50%) scale('+(.55+arrive*.58+exit*.35)+')';caption.style.opacity=smooth(.7,.86,p);
 portalCharacters.forEach((el,i)=>{const a=smooth(.43+i*.025,.68+i*.025,p),out=smooth(.89,1,p),side=i===2?-1:1,color=el.classList.contains('blue')?'blue':el.classList.contains('pink')?'pink':null;if(color){const frame=framePaths[color][Math.min(23,Math.floor(clamp((p-.46-(color==='pink'?.055:0))/.43)*23))];if(frame.complete&&frame.naturalWidth&&el.src!==frame.src)el.src=frame.src}el.style.opacity=a*(1-out*.7);el.style.transform='translate('+side*((1-a)*70+out*40)+'%,'+((1-a)*40-out*25-Math.sin(a*Math.PI)*21)+'%) rotate('+side*(-25+a*20+out*18)+'deg)'});
 portalFoods.forEach((el,i)=>{const f=smooth(.34+i*.05,.76+i*.025,p),out=smooth(.82,1,p),s=i%2===0?-1:1;el.style.opacity=f*(1-out*.5);el.style.transform='translate('+s*(-90+f*100+out*70)+'%,'+((1-f)*(-90+i*25)+out*(i<2?-100:100))+'%) rotate('+((f*240+out*120)*s)+'deg) scale('+(.35+f*.8+out*.5)+')'});
 const cp=progress($('.intro-composition'));$('.intro-art').style.setProperty('--parallax',((cp-.5)*90)+'px');$('.intro-fighter').style.transform='translateY('+((.5-cp)*65)+'px) rotate('+(-7+cp*14)+'deg)';
 $$('.intro-food').forEach((el,i)=>el.style.transform='translateY('+((cp-.5)*(i%2?120:-100))+'px) rotate('+((cp-.5)*(i+1)*45)+'deg)');
 if(!recipeManual){const n=Math.min(5,Math.floor(smooth(.26,.82,progress($('#recipe-ticket')))*5+.01));if(n!==lastRecipe){lastRecipe=n;hits=new Set(Array.from({length:n},(_,i)=>i));showRecipe()}}
 const startStep=Math.min(3,Math.floor(smooth(.1,.9,progress($('.start-strip')))*4));if(startStep!==lastSignal){lastSignal=startStep;$('#start-frame').src='assets/p31-8-'+(2+startStep)+'.webp';$('#start-word').textContent=['READY','SET','FOOD','POP!'][startStep]}
 const u=progress($('#ui-demo')),feedStep=Math.min(3,Math.floor(smooth(.15,.88,u)*4));if(feedStep!==lastFeedScroll&&u>.12&&u<.95){lastFeedScroll=feedStep;hitFeed();if(feedStep>0)setChat([7,4,6,7][feedStep],true)}
 const e=progress($('.environment-strip')),a=Math.min(2,Math.floor(smooth(.15,.85,e)*3));if(a!==lastAlert){lastAlert=a;typeAlert(['잠시 후 보급이 떨어집니다.','잠시 후 바닥에 기름이 생성됩니다.','잠시 후 자기장이 줄어듭니다.'][a])}
 $('.zone-demo').style.setProperty('--zone-scale',String(1-smooth(.2,.85,e)*.67));
 const toaster=Math.min(3,Math.floor(smooth(.16,.88,progress($('.toaster-story')))*4));if(toaster!==lastToaster){lastToaster=toaster;$('#toaster-frame').src='assets/p31-24-'+(3+toaster)+'.webp';$('#toaster-pop').style.opacity=toaster===3?'1':'0'}
 $('.locker-art').style.setProperty('--locker-shift',((progress($('.locker-art'))-.5)*65)+'px');
}
function request(){if(!scheduled){scheduled=true;requestAnimationFrame(render)}}addEventListener('scroll',request,{passive:true});addEventListener('resize',request);
for(const list of Object.values(framePaths))for(const image of list)image.addEventListener('load',request,{once:true});render();
const heroArt=$('.hero-art');addEventListener('pointermove',e=>{if(!motionOn())return;heroArt.style.setProperty('--pointer-x',((e.clientX/innerWidth-.5)*30)+'px');heroArt.style.setProperty('--pointer-y',((e.clientY/innerHeight-.5)*20)+'px');heroArt.style.setProperty('--pointer-rot',((e.clientX/innerWidth-.5)*9)+'deg')},{passive:true});
