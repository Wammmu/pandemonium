(() => {
 'use strict';
 const $ = (s, root = document) => root.querySelector(s);
 const $$ = (s, root = document) => [...root.querySelectorAll(s)];
 const lore = window.LORE, config = window.SITE_CONFIG || {};
 const asset = name => `./assets/images/${name}.webp`;
 const el = (tag, className, text) => { const n = document.createElement(tag); if (className) n.className = className; if (text !== undefined) n.textContent = text; return n; };
 function image(name, alt, className) { const img = el('img', className); img.src = asset(name); img.alt = alt; img.loading = 'lazy'; return img; }
 function safeUrl(value) { try { const url = new URL(value); return url.protocol === 'https:' && !url.username && !url.password ? url.href : ''; } catch { return ''; } }
 function chatUrl(id) { return safeUrl(config.characterLinks?.[id]) || safeUrl(config.chatUrl); }
 const hasLinks = () => lore.characters.some(c => c.id !== 'luciana' && chatUrl(c.id));
 const detail = $('#detail-dialog'), start = $('#start-dialog');
 let restoreFocus = null;
 function openDialog(dialog) { const isOpen = detail.open || start.open; if (!isOpen) restoreFocus = document.activeElement; [detail,start].forEach(d => { if (d.open) d.close(); }); dialog.showModal(); document.body.classList.add('modal-open'); $('.dialog-close', dialog).focus(); }
 [detail,start].forEach(d => {
   $('[data-close]', d).addEventListener('click', () => d.close());
   d.addEventListener('click', e => { if (e.target !== d) return; const r=d.getBoundingClientRect(); if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) d.close(); });
   d.addEventListener('close', () => { if (!detail.open && !start.open) { document.body.classList.remove('modal-open'); if (restoreFocus?.isConnected) restoreFocus.focus(); } });
 });
 function externalLink(url, text, className='button primary') { const a=el('a',className,text); a.href=url;a.target='_blank';a.rel='noopener noreferrer';a.setAttribute('aria-label',text+' (새 탭)');return a; }
 function addChatAction(parent,c) { const url=chatUrl(c.id); if(url) parent.append(externalLink(url,c.id==='luciana'?'루시아나의 회상으로 ↗':`${c.name}와 이야기하기 ↗`)); else {const span=el('span','disabled-link','외부 채팅 준비 중');parent.append(span);} }
 // The complete timeline is rendered from editable content, without network dependencies.
 lore.timeline.forEach(([n,period,title,text]) => { const row=el('article','timeline-item');const body=el('div');body.append(el('small','',period),el('h3','',title),el('p','',text));row.append(el('span','timeline-number',n),body);$('#timeline').append(row); });
 lore.characters.filter(c=>c.id!=='luciana').forEach(c=>{
   const button=el('button','character-card');button.dataset.character=c.id;button.setAttribute('aria-label',`${c.name} 인물 기록 보기`);
   const portrait=el('div','portrait');portrait.append(image(c.id,`${c.name} 원본 캐릭터 일러스트`),el('span','rank-badge',`NO. ${c.rank} / ${c.role}`));
   const info=el('div','character-info');info.append(el('p','eyebrow',c.epithet));const name=el('div','character-name');name.append(el('h3','',c.name),el('span','',c.en));info.append(name,el('p','',`${c.species} · ${c.age}`));const bottom=el('div','card-bottom');bottom.append(el('span','','인물 기록 펼치기'),el('span','','↗'));info.append(bottom);button.append(portrait,info);$('#character-grid').append(button);
 });
 function showCharacter(id){
  const c=lore.characters.find(c=>c.id===id);if(!c)return;
  const root=$('#detail-body');root.replaceChildren();root.append(image(c.id,`${c.name} 원본 일러스트 전체`,'dialog-portrait'));
  const content=el('div','detail-content');content.append(el('p','eyebrow',`${c.en} / ${c.role}`));const title=el('h2','',c.name);title.id='detail-title';title.append(el('small','',c.epithet));content.append(title);
  const tags=el('div','detail-tags');c.tags.forEach(t=>tags.append(el('span','',t)));content.append(tags,el('p','detail-quote',`“${c.quote}”`));
  const stats=el('dl','profile-stats');[['성별',c.gender],['나이',c.age],['종족',c.species],['머무는 곳',c.room]].forEach(([label,value])=>{const group=el('div');group.append(el('dt','',label),el('dd','',value));stats.append(group);});content.append(stats);
  [['외형',c.appearance],['성격과 태도',c.personality],['그녀의 기록',c.story],['당신을 향한 시선',c.user]].forEach(([heading,text])=>content.append(el('h3','',heading),el('p','',text)));
  content.append(el('h3','','관계의 기록'));const relations=el('dl','relationships');c.relations.forEach(([name,text])=>{const row=el('div');row.append(el('dt','',name),el('dd','',text));relations.append(row);});content.append(relations);
  const footer=el('div','detail-footer');addChatAction(footer,c);footer.append(el('p','',c.id==='luciana'?'현재 사망 상태입니다. 부활 전의 이야기는 회상으로만 이어집니다.':chatUrl(c.id)?'외부 캐릭터 채팅으로 이동합니다.':'채팅이 열리기 전까지 세계관과 인물의 기록을 둘러보세요.'));content.append(footer);root.append(content);openDialog(detail);detail.scrollTop=0;
 }
 let realmId='pandemonium';
 function renderRealm(id){
   realmId=id;const realm=lore.realms[id];$$('[data-realm]').forEach(b=>{const selected=b.dataset.realm===id;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;});$('#realm-panel').setAttribute('aria-labelledby',`tab-${id}`);
   $('#realm-image').src=asset(realm.image);$('#realm-image').alt=realm.name;$('#realm-en').textContent=realm.en;$('#realm-name').textContent=realm.name;$('#realm-intro').textContent=realm.intro;$('#realm-description').textContent=realm.description;
   $('#places-grid').replaceChildren();realm.places.forEach(([imageId,name],index)=>{const b=el('button','place-card');b.dataset.place=String(index);b.setAttribute('aria-label',`${name} 장소 기록 보기`);const info=el('div');info.append(el('h5','',name),el('span','','↗'));b.append(image(imageId,name),info);$('#places-grid').append(b);});
 }
 function showPlace(index){const place=lore.realms[realmId].places[index];if(!place)return;const [imageId,name,description,note]=place;const root=$('#detail-body');root.replaceChildren(image(imageId,name,'place-dialog-image'));const body=el('div','detail-content place-detail');body.append(el('p','eyebrow',lore.realms[realmId].en));const title=el('h2','',name);title.id='detail-title';body.append(title,el('p','',description));if(note)body.append(el('h3','','기록 분류'),el('p','',note));if(realmId==='arcane')body.append(el('h3','','현재 상태'),el('p','','아르케인 발하임은 이미 함락되었으며, 대부분의 장소가 파괴되고 황폐해진 상태입니다.'));root.append(body);openDialog(detail);detail.scrollTop=0;}
 function showStart(){const ready=hasLinks();$('#start-description').replaceChildren();$('#start-description').textContent=ready?'함께할 인물을 선택하세요. 연결된 외부 캐릭터 채팅이 새 탭에서 열립니다.':'외부 캐릭터 채팅은 아직 준비 중입니다. 그들의 기록을 먼저 살펴보세요.';$('.start-note').textContent=ready?'채팅 서비스의 이용 조건과 계정은 해당 사이트에서 확인하세요.':'채팅 연결이 준비되면 이곳에서 이야기를 시작할 수 있습니다.';const options=$('#start-options');options.replaceChildren();lore.characters.filter(c=>c.id!=='luciana').forEach(c=>{const url=chatUrl(c.id);const row=url?externalLink(url,'','start-option'):el('button','start-option');if(!url)row.dataset.character=c.id;row.setAttribute('aria-label',url?`${c.name} 외부 채팅 열기 (새 탭)`:`${c.name} 인물 기록 보기`);const info=el('span');info.append(el('strong','',c.name),el('small','',c.role));row.append(image(c.id,c.name),info,el('span','',url?'채팅 시작 ↗':'기록 보기 ↗'));options.append(row);});openDialog(start);}
 document.addEventListener('click',e=>{const c=e.target.closest('[data-character]');if(c){showCharacter(c.dataset.character);return;}const p=e.target.closest('[data-place]');if(p){showPlace(Number(p.dataset.place));return;}if(e.target.closest('[data-start]'))showStart();});
 $$('[data-realm]').forEach(b=>{b.addEventListener('click',()=>renderRealm(b.dataset.realm));b.addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const id=e.key==='Home'?'pandemonium':e.key==='End'?'arcane':realmId==='arcane'?'pandemonium':'arcane';renderRealm(id);$(`[data-realm="${id}"]`).focus();});});renderRealm('pandemonium');
 if(hasLinks())$('#chat-availability').textContent='외부 캐릭터 채팅으로 이어집니다';
 const nav=$('#main-nav'), menu=$('.menu-toggle');function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.setAttribute('aria-label','메뉴 열기');}
 menu.addEventListener('click',()=>{const isOpen=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(isOpen));menu.setAttribute('aria-label',isOpen?'메뉴 닫기':'메뉴 열기');});$$('a',nav).forEach(a=>a.addEventListener('click',closeMenu));document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){closeMenu();menu.focus();}});document.addEventListener('click',e=>{if(!e.target.closest('.site-header'))closeMenu();});
 // Each category is a separate visible page. Hash URLs also work on GitHub Pages and file://.
 const categories = {home:'처음',chronicle:'세계관',characters:'등장인물',territories:'주요 장소',relic:'역천의 성배',begin:'이야기의 시작'};
 let activeCategory = '';
 const fromHash = () => { const id = window.location.hash.slice(1); return Object.hasOwn(categories,id) ? id : 'home'; };
 function showCategory(id, moveFocus = true) {
   if (!Object.hasOwn(categories,id)) id = 'home';
   [detail,start].forEach(dialog => { if (dialog.open) dialog.close(); });
   $$('[data-category]').forEach(panel => { panel.hidden = panel.dataset.category !== id; });
   $$('a',nav).forEach(link => {
     const selected = link.getAttribute('href') === `#${id}`;
     link.classList.toggle('active',selected);
     if (selected) link.setAttribute('aria-current','page'); else link.removeAttribute('aria-current');
   });
   activeCategory = id;
   document.body.dataset.view = id;
   document.title = id === 'home' ? '마왕군 — 공위의 서약 | PANDEMONIUM' : `${categories[id]} | 마왕군 — 공위의 서약`;
   closeMenu();
   if (moveFocus) {
     window.scrollTo({top:0,left:0,behavior:'instant'});
     const heading = $('h1, h2',document.getElementById(id));
     if (heading) { heading.setAttribute('tabindex','-1'); heading.focus({preventScroll:true}); }
   }
 }
 document.addEventListener('click',event => {
   const link = event.target.closest('a[href^="#"]');
   if (!link || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || (event.button !== undefined && event.button !== 0)) return;
   const id = link.getAttribute('href').slice(1);
   if (id === 'main') {
     event.preventDefault();
     $('#main').focus({preventScroll:true});
     window.scrollTo({top:0,left:0,behavior:'instant'});
     return;
   }
   if (!Object.hasOwn(categories,id)) return;
   event.preventDefault();
   if (window.location.hash !== `#${id}`) {
     try { window.history.pushState(null,'',`#${id}`); }
     catch { window.location.hash = id; }
   }
   showCategory(id);
 });
 const restoreCategory = () => { const id = fromHash(); if (id !== activeCategory) showCategory(id); };
 window.addEventListener('hashchange',restoreCategory);
 window.addEventListener('popstate',restoreCategory);
 showCategory(fromHash(),false);
 const audio=$('#bgm'),toggle=$('#music-toggle'),volume=$('#volume');let toastTimer;
 function toast(message){$('#toast').textContent=message;$('#toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('#toast').classList.remove('visible'),4000);}
 let initialVolume=Number(config.initialVolume);if(!Number.isFinite(initialVolume))initialVolume=.35;try{const stored=localStorage.getItem('pandemonium-volume');if(stored!==null&&Number.isFinite(Number(stored)))initialVolume=Number(stored);}catch{}audio.volume=Math.max(0,Math.min(1,initialVolume));volume.value=String(audio.volume);
 function musicState(){const playing=!audio.paused;toggle.setAttribute('aria-pressed',String(playing));toggle.setAttribute('aria-label',playing?'배경 음악 일시 정지':'배경 음악 재생');$('#music-label').textContent=playing?'BGM ON':'BGM OFF';$('.audio-dock').classList.toggle('playing',playing);}
 toggle.addEventListener('click',async()=>{if(audio.paused){try{await audio.play();}catch{toast('배경 음악을 재생할 수 없습니다. 오디오 파일과 브라우저 설정을 확인해 주세요.');}}else audio.pause();musicState();});volume.addEventListener('input',()=>{audio.volume=Number(volume.value);try{localStorage.setItem('pandemonium-volume',volume.value);}catch{}});audio.addEventListener('play',musicState);audio.addEventListener('pause',musicState);audio.addEventListener('error',()=>{musicState();toast('배경 음악을 불러오지 못했습니다.');});
})();
