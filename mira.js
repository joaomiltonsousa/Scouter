
/* ui/components.js */
'use strict';
window.Mira=(()=>{
 const by=id=>document.getElementById(id);
 const mark='<span class="m-brand"><svg viewBox="0 0 64 64" aria-hidden="true"><path d="M5 23Q5 13 15 13H56Q63 13 60 21L53 40Q49 51 36 51H18Q5 51 5 38Z" fill="none" stroke="currentColor" stroke-linejoin="round" stroke-width="5.3"/><circle cx="33" cy="32" r="8.5" fill="#cf2d40"/></svg>Scouter</span>';
 const paths={sun:'M12 7a5 5 0 1 0 .01 10A5 5 0 0 0 12 7M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',moon:'M20 15A9 9 0 0 1 9 3a9.5 9.5 0 1 0 11 12Z',dashboard:'M12 4a8 8 0 1 0 .01 16A8 8 0 0 0 12 4M12 10a2 2 0 1 0 .01 4A2 2 0 0 0 12 10M12 2v4m0 12v4M2 12h4m12 0h4',training:'M2 9l10-5 10 5-10 5zM6 11v6q6 5 12 0v-6M22 9v7',timer:'M12 5a8 8 0 1 0 .01 16A8 8 0 0 0 12 5M10 2h4m-2 7v4l3 2',motions:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',members:'M9 4a3 3 0 1 0 .01 6A3 3 0 0 0 9 4M3 20v-1a6 6 0 0 1 12 0v1m1-15a3 3 0 0 1 0 6m1 3a6 6 0 0 1 4 6',ranking:'M4 20h16M6 16v-4m6 4V4m6 12V8',shield:'M12 2 3 6v6q0 6 9 10 9-4 9-10V6zM8 12l3 3 5-6',menu:'M4 6h16M4 12h16M4 18h16',back:'M20 12H4m7-7-7 7 7 7'}
 const icon=k=>'<svg viewBox="0 0 24 24" width="19" height="19" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7"><path d="'+paths[k]+'"/></svg>'
 function button(t,fn,cls=''){const b=document.createElement('button');b.type='button';b.className=cls;b.textContent=t;b.onclick=fn;return b}
 function themeButton(){
   const b=button('',()=>{const d=document.documentElement.dataset;d.theme=d.theme==='light'?'dark':'light';try{localStorage.setItem('mira.theme',d.theme)}catch{} document.dispatchEvent(new Event('mira-theme'))},'m-circle')
   function update(){let light=document.documentElement.dataset.theme==='light';b.innerHTML=icon(light?'moon':'sun');b.title=b.ariaLabel=light?'Modo escuro':'Modo claro'}
   update();document.addEventListener('mira-theme',update);return b
 }
 const callers=new Map()
 function opened(el){
   callers.set(el,document.activeElement)
   el.setAttribute('role','dialog');el.setAttribute('aria-modal','true')
   const title=el.querySelector('h2,h3,h4');if(title){title.id||=el.id+'-heading';el.setAttribute('aria-labelledby',title.id)}
   el.querySelectorAll('button:not([aria-label])').forEach(b=>{if(!b.textContent.trim())b.ariaLabel='Fechar'})
   requestAnimationFrame(()=>{if(el.offsetWidth){el.firstElementChild.scrollTop=0;el.querySelector('button:not([disabled]),input:not([type=hidden])')?.focus({preventScroll:true})}})
 }
 function closed(el){const origin=callers.get(el);callers.delete(el);if(origin?.isConnected)origin.focus({preventScroll:true})}
 document.addEventListener('keydown',e=>{
   const el=[...callers.keys()].filter(x=>x.offsetWidth).pop()
   if(!el||document.querySelector('dialog[open]'))return
   if(e.key==='Escape'){e.preventDefault();closeModal(el.id);return}
   if(e.key!=='Tab')return
   const all=[...el.querySelectorAll('button,input,select,textarea,a[href],[tabindex]')].filter(x=>x.tabIndex>=0&&!x.disabled&&x.offsetWidth)
   if(!el.contains(e.target)||e.target===(e.shiftKey?all[0]:all.at(-1))){e.preventDefault();(e.shiftKey?all.at(-1):all[0])?.focus()}
 })
 function labels(root){
   for(let l of root.querySelectorAll('label:not([for])')){
     let input=l.nextElementSibling
     if(!l.control&&input?.matches('input[id],select[id],textarea[id]'))l.htmlFor=input.id
   }
 }
 return {by,mark,icon,button,themeButton,opened,closed,labels}
})()

;

/* ui/shell.js */
// As duas navegações usam a mesma árvore, inclusive os controles de permissão.
Mira.shell=(()=>{
 const {by,mark,icon,button,themeButton}=Mira
 const title=by('page-title'),menu=by('m-account')
 function init(){
   by('sidebar').insertAdjacentHTML('afterbegin',mark)
   by('m-bar').insertAdjacentHTML('afterbegin',mark)
   by('auth-screen').insertAdjacentHTML('afterbegin',mark)
   by('auth-screen').prepend(themeButton());by('privacy').prepend(themeButton())
   by('m-global').prepend(themeButton())
   by('m-menu').innerHTML=icon('menu')
   by('m-menu').onclick=()=>{
     const area=menu.querySelector('div'),mode=by('modeBtn')
     const go=f=>()=>{menu.close();f()}
     menu.querySelector('h2').textContent=appState.profile.name||'Conta'
     area.replaceChildren(button('Meu perfil',go(()=>switchView('profile'))))
     if(!mode.hidden)area.append(button(mode.textContent,go(()=>mode.click())))
     area.append(button('Google Drive',go(()=>{switchView('profile');Mira.account.show('drive')})),button('Currículo e dados',go(()=>{switchView('profile');Mira.account.show('cv')})),button('Sair',go(handleLogout)),button('Fechar',()=>menu.close()))
     menu.showModal()
   }
   for(let [i,b] of [...document.querySelectorAll('#sidebar nav button')].entries()){
     const id=b.dataset.nav||['dashboard','members','ranking','training'][i]
     const text=b.textContent.trim().replace('Banco de Moções','Moções').replace('Scouter · Membros','Membros')
     b.dataset.short=({training:'Treino',timer:'Tempo',dashboard:'Scouter'})[id]||text
     b.ariaLabel=text;b.innerHTML=icon(id)+'<span>'+text+'</span>'
   }
   by('m-back').onclick=()=>switchView('dashboard')
   by('m-back').innerHTML=icon('back')+'Scouter'
   by('m-exit').innerHTML=icon('back')+'Sair'
   by('auth-tab-login').parentElement.className='m-tabs'
   by('scouter-tab-debater').parentElement.className='m-tabs'
   by('scouter-tab-adjudication').textContent='Adjudicação'
   by('btn-toggle-filters').querySelector('span').className=''
   by('toast-container').setAttribute('aria-live','polite')
   by('auth-error-box').setAttribute('role','alert')
   Mira.labels(document)
   window.addEventListener('resize',()=>{if(innerWidth>=1024&&menu.open)menu.close()})
 }
 function visit(view){
   if(!view)return
   const dash=view==='dashboard',cup=['tournaments','adjudication'].includes(view)
   document.body.dataset.view=view
   by('m-back').hidden=!cup
   by('m-context').textContent=adminMode?(canRank()?'Super Admin':'Admin · '+(access?.society||'')):'Área pessoal'
   by('m-initial').textContent=(appState.profile.name||'S')[0].toUpperCase()
   by('m-slot').append(by('open-championships'))
   by('open-championships').hidden=!dash||!!inspectionUser||adminMode
   by(dash?'m-filters':'m-slot').append(by('btn-toggle-filters'),by('active-filter-indicator'))
   by('m-head').after(by('filter-panel'))
   by('open-championships').innerHTML='<span>Visualizar </span>campeonatos'
   for(const b of document.querySelectorAll('#sidebar nav button')) {
     const active=b.dataset.nav?b.dataset.nav===(cup?'dashboard':view)&&!adminMode:b.classList.contains('active')
     if(active)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')
   }
   if(dash)caption()
   else if(cup)title.textContent='Campeonatos'
   Mira.practice.visit(view)
   window.scrollTo(0,0)
 }
 function caption(){
   if(uiState.activeView==='dashboard')title.textContent=uiState.scouterMode==='adjudication'?'Adjudicação':({overview:'Meu Scouter',performance:'Desempenho',evolution:'Evolução'})[analysisView]
   if(inspectionUser&&analysisView==='overview'&&uiState.scouterMode!=='adjudication')title.textContent='Scouter do membro'
 }
 return {init,visit,caption}
})()

;

/* ui/charts.js */
Mira.charts=(()=>{
 const {by,button}=Mira
 function scroll(node){
   node.tabIndex=0
   node.setAttribute('aria-label','Histórico de desempenho')
   node.setAttribute("role","region")
 }
 function accessible(root){
   root.querySelectorAll('svg circle,svg path').forEach(node=>{
     let d=node.__data__,label=node.closest('[aria-label]')?.getAttribute('aria-label')
     if(d?.data?.count)label=(d.data.label||d.data.role)+' · '+d.data.count+' rodadas'
     else if(d?.fullLabel)label=d.fullLabel+' · '+asNumber(d.value)+' · '+d.sub
     else if(!node.parentElement.hasAttribute('aria-label'))return
     if(!label)return
     node.setAttribute('aria-label',label);node.setAttribute('role','img');node.setAttribute('tabindex','0')
     node.onfocus=node.onclick=()=>{const r=node.getBoundingClientRect();showTooltip({clientX:r.left,clientY:r.bottom},escapeHtml(label))}
     node.onblur=hideTooltip
   })
 }
 const fmt=(s,m)=>m==='th'||m==='first'?pctBP(s[m]):asNumber(s[m],1)
 function openStats(l,s,rank){
   const modal=by('m-stats')
   modal.querySelector('h2').textContent=l
   modal.querySelector('div').innerHTML=[['Média de speaks','sp'],['Top Half','th'],['Pontos por rodada','pts'],['Primeiro lugar','first'],['Desvio padrão','sd']].map(([n,k])=>'<p>'+n+'<strong>'+fmt(s,k)+'</strong></p>').join('')+'<p>1º / 2º / 3º / 4º <strong>'+rank.join(' / ')+'</strong></p>'
   modal.showModal()
 }
 function benches(node,rows,metric){
   const labels=['1G','1O','2G','2O']
   const groups=labels.map((label,i)=>{
     const matches=rows.filter(r=>r.bench===label)
     const s=roundStats(matches)
     return {label,s,n:matches.length,rank:[1,2,3,4].map(p=>matches.filter(r=>r.placement===p).length),color:'var(--slice'+(i+1)+')'}
   })
   const n=groups.reduce((a,d)=>a+d.n,0)
   node.className='m-benches'
   node.innerHTML='<div class="m-donut"></div><div class="m-bench-key"></div>'
   const svg=d3.select(node.firstChild).append('svg').attr('viewBox','-100 -100 200 200').attr('aria-hidden','true')
   const arc=d3.arc().innerRadius(57).outerRadius(96)
   svg.append('circle').attr('r',76).attr('fill','none').attr('stroke','var(--soft)').attr('stroke-width',38)
   const parts=svg.selectAll('path').data(d3.pie().sort(null).value(d=>d.n)(groups.filter(d=>d.n))).join('path')
    .attr('d',arc).attr('fill',d=>d.data.color).attr('stroke','var(--panel)').attr('stroke-width',2)
   const value=svg.append('text').attr('text-anchor','middle').attr('y',1)
   const unit=svg.append('text').attr('text-anchor','middle').attr('y',23)
   function highlight(group){
     value.text(group?group.label:n)
     unit.text(group?group.n+' · '+pctBP(group.n*100/n):n===1?'rodada':'rodadas')
     parts.attr('opacity',a=>!group||group===a.data?1:.38)
     for(const b of node.lastChild.children)b.classList.toggle('m-lit',group?.label===b.dataset.bench)
   }
   const inspect=d=>openStats('Bancada '+d.label,d.s,d.rank)
   parts.on('pointerenter',(_,d)=>highlight(d.data)).on('pointerleave',()=>highlight()).on('click',(_,d)=>inspect(d.data))
   for(const g of groups){
     const b=button('',()=>inspect(g));b.dataset.bench=g.label
     b.style.setProperty('--dot',g.color)
     const count=g.n+' '+(g.n===1?'rodada':'rodadas')
     b.innerHTML='<b>'+g.label+'</b><span>'+count+' · '+(n?pctBP(100*g.n/n):'—')+'</span><strong>'+fmt(g.s,metric)+'</strong>'
     b.ariaLabel='Bancada '+g.label+', '+count+', '+by('m-metric').selectedOptions[0].textContent+' '+fmt(g.s,metric)+'. Ver resultados'
     b.onpointerenter=b.onfocus=()=>highlight(g.n?g:null)
     b.onpointerleave=b.onblur=()=>highlight()
     node.lastChild.append(b)
   }
   highlight()
 }
 function tiles(node,groups,metric){
   node.className='m-plots'
   node.replaceChildren()
   for(let [l,rows] of groups){
     const s=roundStats(rows),v=fmt(s,metric),w=Math.max(0,Math.min(100,(s[metric]||0)*100/({pts:3,sd:10}[metric]||100)))
     const rank=[1,2,3,4].map(n=>rows.filter(r=>r.placement===n).length)
     const b=button('',()=>openStats(l,s,rank),'m-tile')
     b.style.setProperty('--value',w+'%')
     b.innerHTML='<span>'+escapeHtml(l)+'</span><strong>'+v+'</strong><small>'+rank.slice(0,2).reduce((a,b)=>a+b,0)+'/'+s.n+' Top Half · '+fmt(s,'sp')+' spk</small>'
     node.append(b)
   }
 }
 return {scroll,accessible,tiles,benches}
})()

;

/* ui/views/dashboard.js */
Mira.dashboard=(()=>{
 const {by}=Mira
 function layout(){
   const card=id=>by(id).closest('.scouter-card')
   const overview=by('section-overview'),performance=by('section-performance')
   const overviewItems=[by('evo-preview'),by('kpi-grid'),card('chart-placements'),card('outrounds-panel')]
   const levels=card('room-levels'),groups=card('group-roles')
   levels.querySelector('p').textContent='R1 começa no nível 0. Variação por colocação: 1º +1, 2º 0, 3º −1, 4º −2.'
   const metric=document.createElement('label')
   metric.innerHTML='Métrica <select id="m-metric"><option value="th">Top Half</option><option value="sp">Speaks</option><option value="pts">Pontos por rodada</option><option value="first">Primeiro lugar</option><option value="sd">Desvio padrão</option></select>'
   metric.onchange=()=>{uiState.roleChartMetric=metric.lastChild.value==='sp'?'speaks':'topHalf';renderDashboard()}
   const bench=card('bench-breakdown'),roles=card('chart-roles')
   roles.querySelector('#role-metric-speaks').parentNode.hidden=true
   const pairs=card('partners-table-body');pairs.classList.add('m-wide')
   const themes=card('personal-themes')
   for(const el of [groups,levels,themes])el.classList.add('m-wide','m-metrics')
   pairs.id='m-pairs'
   pairs.querySelector('table').setAttribute('aria-label','Resultados por dupla')
   performance.replaceChildren(metric,bench,roles,groups,levels,card('motion-type-breakdown'),card('tags-breakdown'),themes,pairs)
   // Estes painéis vieram de uma grade com doze colunas.
   for(const el of performance.children)for(const name of [...el.classList])if(name.includes('col-span-'))el.classList.remove(name)
   overview.replaceChildren(...overviewItems)
   const dialog=document.createElement('dialog');dialog.id='m-stats'
   dialog.innerHTML='<h2 class="text-xl"></h2><div></div><button type="button">Fechar</button>'
   dialog.lastChild.onclick=()=>dialog.close();document.body.append(dialog)
   by('evo-chart-subtitle').parentElement.querySelector('h3').textContent='Evolução de speaks'
   by('category-filter').ariaLabel='Categoria'
 }
 function draw(rows){
   const metric=by('m-metric').value
   Mira.charts.benches(by('bench-breakdown'),rows,metric)
   let roles=[...ALL_ROLES]
   if(rows.some(r=>r.role==='Não informada')&&!roles.includes('Não informada'))roles.push('Não informada')
   Mira.charts.tiles(by('chart-roles'),roles.map(l=>[l,rows.filter(r=>r.role===l)]),metric)
 }
 function enhance(){
   const c=by('chart-evolution')
   Mira.charts.scroll(c);Mira.charts.accessible(by('section-overview'));Mira.charts.accessible(by('section-evolution'))
   const grid=by('kpi-grid'),top=grid.lastElementChild
   if(top){
     const score=top.querySelector('strong')
     if(score){const p=score.parentElement;p.removeChild(score);top.lastElementChild.prepend(p.textContent.trim()+' · ');p.replaceChildren(score)}
   }
   by('evo-metric').ariaLabel='Métrica por campeonato'
 }
 layout()
 return {draw,enhance}
})()

;

/* ui/views/tournaments.js */
// O resumo fica sempre visível. Só o controle de rodadas expande a lista.
Mira.cups=(()=>{
 const {by}=Mira
 function toolbar(id){
   const search=by(id+'-search'),panel=search.closest('.scouter-card'),sort=by(id+'-sort')
   panel.className='m-cup-tools'
   const actions=document.createElement('div');actions.className='m-actions'
   for(let b of panel.querySelectorAll('button'))actions.append(b)
   actions.firstElementChild.textContent='Importar Tabbycat'
   actions.lastElementChild.textContent='+ Adicionar campeonato'
   const wrap=(name,input)=>{const l=document.createElement('label');l.append(name,input);return l}
   const row=document.createElement('div');row.className='m-actions'
   row.append(wrap('Ordenar por',sort))
   if(id==='adjudication')row.append(wrap('Função',by('adjudication-role-filter')))
   row.append(Mira.button('Resultados do Tabbycat',()=>Mira.imports.open()))
   panel.replaceChildren(row,actions,wrap('Buscar campeonato',search))
 }
 function decorate(container,adj){
   for(let button of container.querySelectorAll('button[onclick^="toggleTournamentExpand"],button[onclick^="toggleAdjExpand"]')){
     const head=button.parentElement,card=head.parentElement
     if(head.classList.contains('m-cup-head'))continue
     const cid=button.getAttribute('onclick').split("'")[1]
     const record=(adj?appState.adjudications:appState.tournaments).find(c=>c.id===cid)
     if(!record)continue
     card.dataset.cupId=record.id
     const expanded=!!(adj?uiState.expandedAdjudications:uiState.expandedTournaments)[cid]
     const label=document.createElement('div')
     while(button.firstChild)label.append(button.firstChild)
     const stamp=document.createElement('div');stamp.className='m-actions'
     if(!adj&&record.circuit){const c=document.createElement('span');c.className='m-tag';c.textContent=record.circuit==='BR'?'Brasil':'Inglês';stamp.append(c)}
     button.className='m-expand'
     button.setAttribute('aria-expanded',String(expanded))
     button.textContent='Rodadas · '+record.rounds.length+(expanded?' ⌃':' ⌄')
     button.ariaLabel=button.textContent+' · '+record.name
     head.className='m-cup-head'
     head.prepend(label);stamp.append(button);label.after(stamp)
     card.classList.add('m-cup')
     const actions=head.lastElementChild
     actions.className='m-actions'
     for(let b of actions.querySelectorAll('button[onclick^="tabStart"]'))b.textContent='Atualizar Tabbycat'
   }
 }
 toolbar('tournament');toolbar('adjudication')
 return {decorate}
})()

;

/* ui/views/imports.js */
// O feed é incremental. O resumo lê os resultados já salvos e não inicia uma segunda pesquisa.
Mira.imports=(()=>{
 const {by,button}=Mira
 const box=document.createElement('dialog')
 box.id='m-imports';box.setAttribute('aria-labelledby','m-import-title')
 box.innerHTML='<h2 id="m-import-title" class="text-xl">Resultados do Tabbycat</h2><p role="status"></p><section></section><footer class="m-actions"></footer>'
 document.body.append(box)
 const status=box.querySelector('p'),list=box.querySelector('section')
 let owner='',state='loading',onEntry=false,lastRender='',seen=new Set()
 const allowed=()=>owner&&owner===activeAccountId&&!adminMode&&!inspectionUser
 const storageKey=()=>'mira.results.v1.'+owner
 function results(){
   const rows=[],known=new Set(),unique=new Set()
   for(const [kind,items] of [['deb',appState.tournaments],['adj',appState.adjudications]]){
     for(const t of items){
       const k=kind+' '+(tabRoot(t.tabbyUrl)||t.id)
       if(known.has(k))continue
       known.add(k)
       if(t.autoTab)rows.push({title:t.name,day:t.date,kind,id:t.id})
     }
   }
   for(const item of autoUpdates){
     const {kind,root,pick}=item,key=JSON.stringify([kind,root,pick])
     if(known.has(kind+' '+root)||unique.has(key))continue
     unique.add(key)
     rows.push({title:item.title||root,day:item.meta?.day,kind,item,key})
   }
   return rows.sort((a,b)=>Number(!!b.item)-Number(!!a.item)||String(b.day||'').localeCompare(a.day||''))
 }
 function go(row,control){
   if(!allowed())return
   const {kind,item,id}=row,adj=kind==='adj',view=adj?'adjudication':'tournaments',session=autoGeneration
   box.close()
   if(id)(adj?uiState.expandedAdjudications:uiState.expandedTournaments)[id]=true
   setScouterMode(adj?'adjudication':'debater')
   by(adj?'adjudication-search':'tournament-search').value=''
   if(adj)by('adjudication-role-filter').value='all'
   switchView(view)
   if(item){
     const valid=()=>session===autoGeneration&&allowed()&&uiState.activeView===view&&!box.open&&autoUpdates.some(x=>x.kind===kind&&x.pick===item.pick&&x.root===item.root)
     reviewCandidate(item,control,valid)
   }else requestAnimationFrame(()=>{
     if(session!==autoGeneration||!allowed()||uiState.activeView!==view)return
     const list=by(adj?'adjudications-list':'tournaments-list')
     const card=[...list.children].find(c=>c.dataset.cupId===id)
     card?.scrollIntoView({block:'center'})
     card?.querySelector('.m-expand')?.focus({preventScroll:true})
   })
 }
 box.querySelector('footer').append(button('Fechar',()=>box.close()))
 function render(rows=results()){
   if(!box.open||!allowed())return
   const pending=rows.filter(r=>r.item),n=pending.length
   status.textContent=state==='failed'?'Não foi possível atualizar a busca. Tentaremos novamente.':
    state==='busy'||state==='loading'?'Buscando participações em debate e adjudicação…':
    n?n+(n===1?' participação para confirmar':' participações para confirmar'):
    rows.length?'Todas as participações estão confirmadas.':'Nenhuma participação encontrada até agora.'
   const fingerprint=JSON.stringify(rows.map(r=>[r.key,r.id,r.day,r.title,r.item?.person?.name,r.item?.person?.team,r.item?.role]))
   if(lastRender===fingerprint)return
   lastRender=fingerprint
   const pos=list.scrollTop
   list.replaceChildren()
   for(const result of rows){
     const {title,day,kind,item}=result,role=kind==='adj'?'Adjudicação':'Debate'
     const row=document.createElement('article'),info=document.createElement('div')
     function line(tag,value){const el=document.createElement(tag);el.textContent=value;info.append(el)}
     line('small',role+' · '+(day?formatDateBR(day):'Data a confirmar'))
     line('h3',title)
     const identity=[item?.person?.name,kind==='adj'?item?.role:item?.person?.team].filter(Boolean).join(' · ')
     if(identity)line('span',identity)
     line('strong',item?'Pendente de confirmação':'Importado')
     if(item)row.dataset.tone='bad'
     const control=button('Conferir',()=>go(result,control))
     control.ariaLabel=['Conferir',title,role,identity].filter(Boolean).join(' · ')
     row.append(info,control);list.append(row)
   }
   list.scrollTop=pos
   // Só marcar como vistas as candidaturas efetivamente apresentadas nesta conta.
   if(state!=='failed'&&state!=='loading'){
     seen=new Set(pending.map(r=>r.key))
     try{localStorage.setItem(storageKey(),JSON.stringify([...seen]))}catch{}
   }
 }
 function open(){
   if(!allowed())return
   if(!box.open){lastRender='';box.showModal();list.scrollTop=0}
   render()
 }
 function start(id,first){
   if(box.open)box.close()
   list.replaceChildren()
   owner=id;state='loading';lastRender='';onEntry=!!id;seen=new Set()
   if(!id)return
   try{
     first||=localStorage.getItem('mira.first.'+id)==='1'
     localStorage.removeItem('mira.first.'+id)
     seen=new Set(JSON.parse(localStorage.getItem(storageKey())||'[]'))
   }catch{}
   if(first)open()
 }
 function update(id,next){
   if(!id||id!==owner||id!==activeAccountId)return
   state=next
   if(box.open){onEntry=false;render();return}
   if(!onEntry||next==='failed')return
   const fresh=results().some(row=>row.item&&!seen.has(row.key))
   if(next==='ready'||fresh)onEntry=false
   if(fresh&&allowed()&&uiState.activeView==='dashboard'&&!document.querySelector('dialog[open],[id^="modal-"].fixed:not(.hidden)'))open()
 }
 function pending(items){
   return (items||[]).map(item=>{
     if(item.kind!=='adj')return item
     const needs=(item.needs||[]).filter(x=>x!=='Premiação ou Sem premiação')
     return {...item,needs:needs.length?needs:['Conferir e salvar participação']}
   })
 }
 return {start,update,pending,open}
})()

;

/* ui/views/account.js */
'use strict';
Mira.account=(()=>{
 const {by,button}=Mira
 function account(tab){
   by('page-title').textContent='Meu perfil'
   preview(uiState.cvLang==='pt')
   if(tab==='profile'){window.scrollTo(0,0);return}
   const target=by(tab==='drive'?'drive-panel':'m-cv-panel')
   requestAnimationFrame(()=>{if(target.offsetWidth){target.focus({preventScroll:true});target.scrollIntoView({block:'start'})}})
 }
 function preview(isPt){
   const pane=by('m-cv')
   if(!pane||!appState?.profile)return
   const {debate,judging}=curriculumRows(isPt)
   pane.lang=isPt?'pt-BR':'en'
   const area=(heading,items)=>'<h4>'+heading+'</h4>'+(items.map(x=>'<article><b>'+escapeHtml(x.title)+'</b>'+x.rows.map(y=>'<p>'+escapeHtml(y)+'</p>').join('')+'</article>').join('')||(isPt?'Nenhum registro.':'No records.'))
   pane.innerHTML='<h3>'+escapeHtml(appState.profile.name)+'</h3>'+area(isPt?'Experiência como debatedor':'Speaking achievements',debate)+area(isPt?'Experiência em adjudicação':'Adjudication experience',judging)
 }
 function init(){
   const cv=by('cv-lang-pt').closest('.scouter-card')
   cv.id='m-cv-panel'
   const view=by('view-profile'),layout=view.firstElementChild
   const entry=by('profile-form').closest('.scouter-card')
   const pwd=by('password-form'),drive=by('drive-panel')
   const remove=view.querySelector('button[onclick^="confirmClearAllData"]').parentElement
   const logout=entry.querySelector('button[onclick^="handleLogout"]')
   const privacy=layout.querySelector('a[href*="privacidade"]')
   const tools=document.createElement('div')
   tools.id='m-account-pages';tools.className='m-actions';tools.hidden=true
   privacy.className='m-button';privacy.textContent='Privacidade ↗';privacy.ariaLabel='Privacidade e Google Drive, abre em outra guia'
   logout.textContent='Trocar de conta / Sair'
   tools.append(privacy,logout)
   by('m-slot').append(tools)
   entry.id='m-identity';remove.id='m-erase'
   const title=document.createElement('h3');title.textContent='Limpeza de dados'
   remove.prepend(title)
   for(const item of [drive,cv])item.tabIndex=-1
   layout.replaceChildren(entry,pwd,drive,cv,remove)
   cv.firstElementChild.insertAdjacentHTML('afterend','<div id="m-cv" role="region" tabindex="0" aria-label="Prévia do currículo"></div>')
   const logo=by('view-profile').querySelector('svg[aria-label="Logotipo Scouter"]')
   if(logo){logo.parentNode.innerHTML=Mira.mark.split('</svg>')[0]+'</svg></span>'}
 }
 return {init,show:account,preview}
})()

;

/* ui/views/materials.js */
'use strict';
Mira.materials=(()=>{
 const {by,button}=Mira
 const fixed={tr_fixed_wudc_manual:'manual.png',tr_fixed_abecedario:'abecedario.png'}
 const pending=new Map()
 let previewURL
 function clearPreview(){
   if(previewURL)URL.revokeObjectURL(previewURL)
   previewURL=null
   const img=by('tr-pdf-cover-preview')
   img.removeAttribute('src');img.classList.add('hidden');delete img.dataset.fallback
   uiState.trainingPendingCoverBlob=null
 }
 async function firstPage(file){
   if(!file?.size||!window.pdfjsLib)return null
   let job
   try{
     pdfjsLib.GlobalWorkerOptions.workerSrc=window.sampleWorker||'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js'
     job=pdfjsLib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false})
     const doc=await job.promise,page=await doc.getPage(1)
     const unscaled=page.getViewport({scale:1})
     const viewport=page.getViewport({scale:640/Math.max(unscaled.width,unscaled.height)})
     const canvas=document.createElement('canvas')
     canvas.width=Math.ceil(viewport.width);canvas.height=Math.ceil(viewport.height)
     await page.render({canvasContext:canvas.getContext('2d'),viewport}).promise
     return await new Promise(done=>canvas.toBlob(done,'image/jpeg',.9))
   }catch{return null}finally{if(job)await job.destroy().catch(()=>{})}
 }
 async function filePreview(file){
   clearPreview()
   if(file.size>20*1048576)return
   const owner=activeAccountId,blob=await firstPage(file)
   if(!blob||owner!==activeAccountId||file!==uiState.trainingPendingPdfFile)return
   uiState.trainingPendingCoverBlob=blob
   previewURL=URL.createObjectURL(blob)
   const img=by('tr-pdf-cover-preview');img.src=previewURL;img.classList.remove('hidden')
 }
 function invalidate(id){
   const key='cover_'+id,old=trainingObjectUrls.get(key)
   if(old?.startsWith('blob:'))URL.revokeObjectURL(old)
   trainingObjectUrls.delete(key)
   pending.delete(activeAccountId+'_'+id)
 }
 async function thumbnail(item,allowDrive=false){
   if(item.fixed&&Object.hasOwn(fixed,item.id))return fixed[item.id]
   if(item.kind!=='pdf'||item.fixed)return getTrainingThumbUrl(item)
   const id=item.id,owner=activeAccountId,task=owner+'_'+id,key='cover_'+id
   if(!owner)return ''
   if(trainingObjectUrls.has(key))return trainingObjectUrls.get(key)
   if(pending.has(task))return pending.get(task)
   const current=()=>owner===activeAccountId&&pending.get(task)===job
   const job=(async()=>{
     let blob=await idbGet('training_covers',id)
     if(!current())return ''
     if(!blob){
       const pdf=await mediaBlob('training_pdfs',id,!allowDrive,true)
       if(!pdf||!current())return ''
       blob=await firstPage(pdf)
       if(!blob||!current())return ''
       await idbPut('training_covers',id,blob)
     }
     if(!current())return ''
     const url=typeof blob==='string'?blob:URL.createObjectURL(blob)
     if(!/^(?:blob:|data:image\/(?:jpeg|png|webp);base64,)/.test(url))return ''
     trainingObjectUrls.set(key,url)
     return url
   })()
   pending.set(task,job)
   try{return await job}catch{return ''}finally{if(current())pending.delete(task)}
 }
 // Evita baixar uma biblioteca inteira para extrair capas em outro dispositivo.
 let queue=Promise.resolve()
 const jobs=new WeakMap()
 const observer=new IntersectionObserver(entries=>{
   for(const entry of entries){
     const slot=entry.target
     if(!entry.isIntersecting)continue
     observer.unobserve(slot)
     const {owner,item}=jobs.get(slot)
     const visible=()=>slot.isConnected&&slot.offsetWidth&&owner===activeAccountId&&
       uiState.activeView==='training'&&slot.getBoundingClientRect().bottom>=0&&slot.getBoundingClientRect().top<=innerHeight
     queue=queue.then(async()=>{
       if(!slot.isConnected||owner!==activeAccountId)return
       if(!visible()){observer.observe(slot);return}
       if(!media?.connected||!navigator.onLine||navigator.connection?.saveData)return
       const url=await thumbnail(item,true)
       if(!url||!slot.isConnected||owner!==activeAccountId)return
       const img=new Image()
       img.alt=item.title;img.src=url;img.className='h-full w-full object-contain'
       slot.replaceChildren(img)
     }).catch(()=>{})
   }
 })
 function watch(slot,item){
   if(!slot||item?.kind!=='pdf'||item.fixed||slot.querySelector('img'))return
   jobs.set(slot,{owner:activeAccountId,item})
   observer.observe(slot)
 }
 function watchList(list,items){
   observer.disconnect()
   Array.from(list.children).forEach((card,i)=>watch(card.querySelector('.m-pdf'),items[i]))
 }
 function init(){
   document.addEventListener('error',event=>{
     const img=event.target
     if(img.tagName!=='IMG'||!img.closest('#view-training,#view-admin,#modal-training')||img.dataset.fallback)return
     img.dataset.fallback='true'
     img.onerror=null; img.removeAttribute('onerror')
     img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="240" height="144" viewBox="0 0 240 144"><rect width="240" height="144" fill="#1c2738"/><g transform="translate(64 18) scale(1.7)" color="#e7bc76">'+Mira.mark.slice(Mira.mark.indexOf('<path'),Mira.mark.indexOf('</svg>'))+'</g></svg>')
   },true)
   const url=by('tr-youtube-url')
   const cover=document.createElement('img')
   cover.id='m-yt-cover';cover.alt='Miniatura do vídeo';cover.hidden=true;url.after(cover)
   const update=()=>{
     const id=extractYoutubeId(url.value)
     cover.hidden=!id
     if(id&&cover.dataset.video!==id){
       cover.dataset.video=id;delete cover.dataset.fallback
       cover.src='https://img.youtube.com/vi/'+id+'/hqdefault.jpg'
     }
   }
   url.addEventListener('input',update)
   new MutationObserver(update).observe(by('modal-training'),{attributes:true,attributeFilter:['class']})
 }
 return {init,filePreview,clearPreview,thumbnail,invalidate,watch,watchList}
})()

;

/* ui/views/practice.js */
'use strict';
Mira.practice=(()=>{
 const {by,button}=Mira
 function recordings(only){
   by('view-timer').classList.toggle('m-library',only)
   by('m-library-switch').textContent=only?'Cronômetro':'Gravações'
   by('page-title').textContent=only?'Gravações':'Cronômetro'
   window.scrollTo(0,0)
 }
 function visit(view){
   if(!by('m-account-pages'))return
   by('m-account-pages').hidden=view!=='profile'
   by('m-library-switch').hidden=view!=='timer'
   if(view==='timer')recordings(false)
   if(view==='profile')Mira.account.show('profile')
 }
 function pick(){
   const sel=by('r-recording-id')
   const d=document.createElement('dialog')
   d.id='m-pick';d.setAttribute('aria-labelledby','m-pick-title')
   d.innerHTML='<header><h3 id="m-pick-title">Vincular discurso</h3></header><p></p><input aria-label="Pesquisar gravações" type="search" placeholder="Título, data ou posição"><div></div><footer></footer>'
   const field=d.querySelector('input'),list=d.querySelector('div')
   const choose=value=>{sel.value=value;sel.dispatchEvent(new Event('change',{bubbles:true}));d.close()}
   const phase=by('r-outround-stage')
   d.querySelector('p').textContent=[by('r-tournament-id').selectedOptions[0]?.text,phase.offsetWidth?phase.value:by('r-label').value].filter(Boolean).join(' · ')
   d.querySelector('header').append(button('Fechar',()=>d.close()))
   if(sel.value)d.querySelector('footer').append(button('Remover vínculo',()=>choose('')))
   const update=()=>{
     list.replaceChildren()
     for(const r of appState.recordings){
       const sub=[r.role,formatDuration(r.duration),formatDateBR(r.createdAt?.slice(0,10))].filter(Boolean).join(' · ')
       if(!tabFold(r.title+' '+sub).includes(tabFold(field.value)))continue
       let b=button(r.title,()=>choose(r.id))
       b.setAttribute('aria-pressed',String(r.id===sel.value))
       let info=document.createElement('small');info.textContent=sub;b.append(info);list.append(b)
     }
     if(!list.children.length)list.textContent='Nenhum discurso encontrado.'
   }
   field.oninput=update;d.onclose=()=>d.remove();document.body.append(d);update();d.showModal();field.focus()
 }
 function init(){
   const library=button('Gravações',()=>recordings(!by('view-timer').classList.contains('m-library')))
   library.id='m-library-switch';library.hidden=true;by('m-slot').append(library)
   by('recordings-list').closest('.scouter-card').id='m-recordings'
   const mode=by('timer-mode-bp7').parentElement
   mode.parentElement.classList.add('m-clock-head')
   mode.setAttribute('role','group');mode.ariaLabel='Modo do cronômetro'
   const rec=by('r-recording-id')
   rec.after(button('Pesquisar gravações',pick,'m-rec-search'))
 }
 return {init,visit}
})()

;

/* ui/views/admin.js */

'use strict';
Mira.admin=(()=>{
 const panel=counts=>['Chair','Wing','Trainee','Não julguei'].map(k=>k+' '+(counts[k]||0)).join(' · ')
 const colors=['var(--gold)','var(--good)','var(--m-sky)','var(--bad)','var(--m-purple)','var(--m-orange)']
 // Séries adicionais combinam membros e categorias. Manter a mesma cor na legenda e na curva.
 function trendColor(i,count){
   if(count<=colors.length)return colors[i]
   const night=d3.hsl(d3.interpolateRainbow(i/count))
   night.l=Math.max(.73,night.l)
   const day='hsl('+Math.round((346+i*137.508)%360)+' 70% 18%)'
   const pair='light-dark('+day+','+night+')'
   if(CSS.supports('color',pair))return pair
   return document.documentElement.dataset.theme==='light'?day:night
 }
 function enhance(host,filters){
   const bars=host.querySelectorAll('.ss-kpis strong')
   for(const b of bars)b.classList.add('m-total')
   const tabs=host.closest('#ss-body')?.querySelectorAll('.ss-tabs')
   tabs?.forEach(nav=>{
     nav.setAttribute('role','group')
     nav.setAttribute('aria-label',nav.querySelector('[data-mode]')?'Atuação':'Análise')
   })
   host.querySelectorAll('.ss-grid .ss-card').forEach(i=>{
     const name=i.querySelector('h3,h4')
     if(name)i.setAttribute('aria-label',name.textContent)
   })
   const read=host.querySelector('#ss-plot > .ss-note:last-child')
   if(read)read.setAttribute('aria-live','polite')
   if(filters.adj)return
   const weight=host.closest('#ss-body')?.querySelector('[data-ss="weight"]')
   if(!weight)return
   const key=host.querySelector('.ss-key')
   if(key){
     const note=document.createElement('small')
     note.textContent='Médias '+weight.selectedOptions[0].textContent.toLocaleLowerCase('pt-BR')
     key.before(note)
   }
 }
 return {enhance,panel,trendColor}
})()


;
