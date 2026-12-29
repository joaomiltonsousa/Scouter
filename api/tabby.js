// Public BP results on CalicoTab. No credentials, private links, arbitrary hosts or redirects.
const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function text(s=''){
 return String(s).replace(/<[^>]*>/g,' ').replace(/&(#x[\da-f]+|#\d+|amp|nbsp|quot|apos|lt|gt);/gi,(_,e)=>
   e[0]==='#'?String.fromCodePoint(e[1]==='x'?parseInt(e.slice(2),16):+e.slice(1)):({amp:'&',nbsp:' ',quot:'"',apos:"'",lt:'<',gt:'>'})[e]).replace(/\s+/g,' ').trim().slice(0,10000);
}
function table(html,key){
 const list=JSON.parse(html.match(/<script[^>]+id="vue-tables-data"[^>]*>([\s\S]*?)<\/script>/)?.[1]||html.match(/tablesData:\s*(\[.*\])\s*,?\s*$/m)?.[1]||'[]');
 const t=list.find(t=>t.head.some(x=>x.key===key));
 if(!t)throw Error('Tabela indisponível');
 return t.data.map(row=>Object.fromEntries(t.head.map(({key},i)=>[key,row[i]||{}])));
}
function rootOf(s){
 const u=new URL(s);
 if(u.protocol!=='https:'||u.port||u.username||u.password||(!/^([a-z0-9-]+\.)calicotab\.com$/.test(u.hostname)&&!["tabbycat.mimolda.com.br","ivrioopen.mimolda.com.br","ireligare.mimolda.com.br","openfloripa2026.mimolda.com.br","claricelispector.mimolda.com.br","xicatarinense.mimolda.com.br","condebproam2026.mimolda.com.br","iiplenario.mimolda.com.br","iibahrril.mimolda.com.br"].includes(u.hostname))||!/^\/[\w-]{1,100}(?:\/|$)/.test(u.pathname))throw Error('Link não compatível');
 return u.origin+'/'+u.pathname.split('/')[1]+'/';
}
async function pool(items,fn){
 let i=0;const out=[];
 await Promise.all(Array.from({length:Math.min(4,items.length)},async()=>{while(i<items.length){const j=i++;out[j]=await fn(items[j])}}));
 return out;
}
function motions(html){
 const result=new Map();
 for(const section of html.split('<span class="badge badge-secondary">').slice(1)){
   const label=text(section.split('</span>')[0]);
   const motion=text(section.match(/<h4[^>]*>([\s\S]*?)(?:<small|<\/h4>|<span)/)?.[1]);
   const infoslide=text(section.match(/<div class="modal-body lead">([\s\S]*?)<\/div>/)?.[1]);
   if(motion)result.set(norm(label),{label,motion,infoslide});
 }
 return result;
}
function category(s){
 const v=norm(s);
 if(/novice|iniciad|novato/.test(v))return 'Novice';
 if(/esl|second language/.test(v))return 'ESL';
 if(/efl|foreign language/.test(v))return 'EFL';
 if(/aberto|open/.test(v))return 'Open';
}
function elim(label){
 const s=norm(label);
 if(/pre.?oitava|double octo/.test(s))return 'Pré-Oitavas';
 if(/oitava|octo/.test(s))return 'Oitavas';
 if(/quarta|quarter/.test(s))return 'Quartas';
 if(/pre.?semi/.test(s))return 'Pré-Semi';
 if(/semi|pre.?final/.test(s))return 'Semi';
 if(/final/.test(s))return 'Final';
}
function judge(cell,name){
 for(const [,part] of String(cell?.text||'').matchAll(/<span class="d-inline">([\s\S]*?)<\/span>/g)){
   if(norm(text(part).replace(/[ⒸⓉ]/g,''))===norm(name))return part.includes('Ⓒ')?'Chair':part.includes('Ⓣ')?'Trainee':'Wing';
 }
}
const sides={'Opening Government':'1G','Opening Opposition':'1O','Closing Government':'2G','Closing Opposition':'2O',OG:'1G',OO:'1O',CG:'2G',CO:'2O'};
const codes={PM:'PM',DPM:'AG',LO:'LO',DLO:'AO',MG:'EG',GW:'WG',MO:'EO',OW:'WO'};
function bankRows(ms,home,prefix){
 const sources=new Map();
 for(const [,href,label] of home.matchAll(/<a[^>]*\shref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)){
   if(href.startsWith(prefix)&&/^results\/round\/\d+\/$/.test(href.slice(prefix.length)))
     sources.set(norm(text(label)),href.slice(prefix.length).split('/')[2]);
 }
 return [...ms.values()].slice(0,100).map(m=>({...m,source:sources.get(norm(m.label))||'',category:category(m.label)||null}));
}
function speakerSize(rows){
 const ranked=rows.filter(r=>text(r.name?.text)&&parseInt(r.Rk?.text)>0);
 return ranked.length||null;
}
// O idioma do título da rodada não determina o circuito nos eventos confirmados.
const knownCircuits = new Map([
 ['https://iron.calicotab.com/iironcup/','BR'],
 ['https://condebproam2024.calicotab.com/condebproam2024/','BR'],
 ['https://cbd2023.calicotab.com/cbd2023/','BR'],
 ['https://castroalves2023.calicotab.com/castroalvesuniversitario23/','BR'],
 ['https://ivopennatal.calicotab.com/opennatal/','BR'],
 ['https://viiicatarinense.calicotab.com/viiicatarinense/','BR'],
 ['https://iiicampgaucho.calicotab.com/iiicampgaucho/','BR'],
 ['https://openbrasil2023.calicotab.com/openbr23/','BR'],
 ['https://uai23.calicotab.com/uai23/','BR'],
 ['https://cbd2022.calicotab.com/cbd2022/','BR'],
 ['https://cmdlp2021.calicotab.com/cmdlp2021/','BR'],
 ['https://wudc2023.calicotab.com/wudc/','EN'],
 ['https://wudc2022.calicotab.com/wudc/','EN'],
 ['https://wudckorea.calicotab.com/2021/','EN'],
 ['https://wudc2020.calicotab.com/wudc2020/','EN'],
 ['https://wudc2018.calicotab.com/wudc2018/','EN'],
 ['https://wudc2015.calicotab.com/_/','EN'],
 ['https://wudc2014.calicotab.com/wudc2014/','EN']
]);
async function load(query){
 const root=rootOf(query.url),prefix=new URL(root).pathname,adj=query.mode==='adj';
 async function get(path){
   const res=await fetch(root+path,{redirect:'error',signal:AbortSignal.timeout(9500),headers:{Accept:'text/html','Accept-Language':'en'}});
   if(!res.ok||!res.headers.get('content-type')?.includes('text/html'))throw Error('Página não publicada');
   let size=0,parts=[];
   for await(const part of res.body){size+=part.length;if(size>5000000)throw Error('Limite de tamanho');parts.push(part)}
   return Buffer.concat(parts).toString('utf8');
 }
 if(query.mode==='motions'){
   const [page,home]=await Promise.all([get('motions/statistics/'),get('').catch(()=>'')]);
   return {root,bank:bankRows(motions(page),home,prefix)};
 }
 const speakerPath=root==='https://icampantonieta.calicotab.com/IAntonietadebates/'?'tab/speaker/Open/':'tab/speaker/';
 let rosterOnly=false;
 let panelsOnly=false;
 const publicHome=get('');
 const roundTables=new Map();
 async function roundTable(path){
   if(!roundTables.has(path))roundTables.set(path,get(path).then(html=>table(html,'side')));
   return roundTables.get(path);
 }
 async function panelRoster(){
   const homepage=await publicHome,paths=new Set(),participants=new Set();
   for(const [,href] of homepage.matchAll(/<a[^>]*\shref="([^"]+)"/gi)){
     if(href.startsWith(prefix)&&/^results\/round\/\d+\/$/.test(href.slice(prefix.length)))paths.add(href.slice(prefix.length));
   }
   if(!paths.size||paths.size>30)throw Error('Painéis indisponíveis');
   await pool([...paths],async path=>{
     try{
       const rows=await roundTable(path);
       for(const cell of rows)for(const [,part] of String(cell.adjudicators?.text||'').matchAll(/<span class="d-inline">([\s\S]*?)<\/span>/g)){
         const n=text(part).replace(/[ⒸⓉ]/g,'').trim();
         if(n)participants.add(n);
       }
     }catch{}
   });
   if(!participants.size)throw Error('Painéis indisponíveis');
   panelsOnly=true;
   return [...participants].sort().map(name=>({name:{text:name},institution:{text:'Painéis publicados'},adjcore:{export:true}}));
 }
 // Some tournaments publish names and round results but no overall speaker table.
 // A participation alone is never sufficient to infer Open rank or scores.
 async function loadRoster(){
   if(adj){
     try{
       const rows=table(await get('participants/list/'),'adjcore');
       if(rows.length)return rows;
     }catch{}
     return panelRoster();
   }
   try{
     const rows=table(await get(speakerPath),'team');
     if(rows.length)return rows;
   }catch{}
   if(query.mode==='counts')throw Error('Classificação indisponível');
   rosterOnly=true;
   return table(await get('participants/list/'),'team');
 }
 const [home,people]=await Promise.all([publicHome,loadRoster()]);
 const title=text(home.match(/<title>([^<]*)/i)?.[1]).replace(/^.*?\|\s*(Welcome to|Bem-vind[oa] a[oà]?)?\s*/i,'');
 if(query.mode==='counts'){
   const totals={},ranks={};
   const collect=(key,rows)=>{
     totals[key]=speakerSize(rows);
     const name=norm(query.speaker),partner=norm(query.partner);
     if(!name||!partner||name===partner)return;
     const matches=rows.filter(r=>norm(text(r.name?.text))===name&&r.team?.popover?.content?.some(c=>{
       const pair=text(c.text).split(',').map(norm);
       return pair.length===2&&pair.includes(name)&&pair.includes(partner)
     }));
     const rank=matches.length===1&&parseInt(matches[0].Rk?.text);
     if(rank>0&&rank<=totals[key])ranks[key]=rank;
   };
   collect('Open',people);
   for(const [,href,label] of home.matchAll(/<a[^>]*\shref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)){
     const path=href.slice(prefix.length),key=category(path+text(label));
     if(!href.startsWith(prefix)||!/^tab\/speaker\/[\w-]+\/$/.test(path)||!key||key in totals)continue;
     try{collect(key,table(await get(path),'team'))}catch{}
   }
   return {totals,ranks};
 }
 const choices=people.map((p,i)=>({i,name:text(p.name.text),team:text((adj?p.institution:p.team)?.text)})).filter(p=>p.name);
 if(query.pick==null)return {root,title,choices};
 const person=choices.find(p=>String(p.i)===query.pick);
 if(!person)throw Error('Participante não encontrado');
 const row=people[person.i],{name,team}=person;
 if(name!==query.name||team!==query.team)throw Error('A lista mudou');
 const warnings=new Set(),entries=new Map();
 if(panelsOnly)warnings.add('Participação encontrada nos painéis. Confirme a identidade e a função.');
 if(rosterOnly)warnings.add('Classificação geral não publicada. Confira os dados individuais.');
 for(const [,href,label] of home.matchAll(/<a[^>]*\shref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)){
   if(href.startsWith(prefix))entries.set(href.slice(prefix.length),text(label));
 }
 const order=[...entries].filter(([p])=>/^results\/round\/\d+\/$/.test(p)).sort((a,b)=>a[0].localeCompare(b[0],'en',{numeric:true}));
 if(order.length>30)throw Error('Torneio muito grande');
 if(!order.length)warnings.add('Resultados por rodada não publicados.');
 const result={root,title,person,rounds:[],results:{},panelSummary:{Chair:0,Wing:0,Trainee:0,'Não julguei':0},elimPanelRounds:[]};
 const attended=new Set(['Open']);
 if(!adj){
   const names=row.team.popover?.content?.map(c=>text(c.text).split(/,\s*/)).find(a=>a.some(s=>norm(s)===norm(name)))||[];
   result.partner=names.filter(n=>norm(n)!==norm(name)).join(', ');
   if(rosterOnly&&!result.partner&&team)result.partner=people.filter(p=>text(p.team?.text)===team&&p!==row).map(p=>text(p.name?.text)).filter(Boolean).join(', ');
   for(const s of text(row.category?.text).split(','))if(category(s))attended.add(category(s));
   result.results.Open={speakerTotal:rosterOnly?null:speakerSize(people),rank:rosterOnly?null:parseInt(row.Rk?.text)||null};
   for(const [path,label] of [...entries].filter(([p])=>/^tab\/speaker\/[\w-]+\/$/.test(p)).slice(0,6)){
     const key=category(path+label);
     if(!key||key==='Open')continue;
     try{
       const speakers=table(await get(path),'team'),r=speakers.find(r=>text(r.name.text)===name&&text(r.team.text)===team);
       if(r){attended.add(key);result.results[key]={speakerTotal:speakerSize(speakers),rank:parseInt(r.Rk?.text)||null}}
     }catch{warnings.add('Tabela de '+key+' indisponível.')}
   }
 }else{
   const parts=home.matchAll(/(?:<strong>|<b>)\s*(CA Team|DCA Team|Advisor|Chefia de Adjudicação)\s*:\s*<\/(?:strong|b)>([^<]+)/gi);
   for(const [,k,v] of parts)if(norm(text(v)).split(/,|\se\s|\sand\s/).some(x=>x.trim().replace(/\.$/,'')===norm(name)))result.role=/^DCA/i.test(k)?'DCA':/^advisor/i.test(k)?'Advisor':'CA';
   if(!result.role&&!row.adjcore.export)result.role='Juiz';
 }
 let ms=new Map();
 try{ms=motions(await get('motions/statistics/'))}catch{warnings.add('Moções não publicadas.')}
 result.bank=bankRows(ms,home,prefix);
 let verifiedPanels=0;
 const totals=new Map(),sizes=[],rounds=await pool(order,async([path,label])=>{
  const stage=elim(label),key=label.replace(/^(?:Round|Rodada)\s*/i,'R');
  const r={source:path.split('/')[2],label,...ms.get(norm(label))};
  try{
   const rows=await roundTable(path);
   if(!stage&&rows.length%4===0){
     const k=key.replace(/-[A-Z]$/i,'');
     totals.set(k,(totals.get(k)||0)+rows.length/4);sizes.push(rows.length/4)
   }
   if(adj){
     if(rows.length&&rows.every(x=>x.adjudicators?.text?.includes('d-inline')))verifiedPanels++;
     const role=rows.map(x=>judge(x.adjudicators,name)).find(Boolean);
     if(!role){if(!stage)result.panelSummary['Não julguei']++;return}
     return {...r,label:stage||label,panelRole:role,stage};
   }
   const rec=rows.find(x=>text(x.team.text)===team);
   if(!rec){if(!stage&&Number(text(row[key]?.text))>=50&&!/-[A-Z]$/i.test(key))warnings.add(label+' sem equipe confirmada.');return}
   r.bench=sides[text(rec.side.text)];
   if(!r.bench)throw Error();
   const place=text(rec.result.text);
   if(stage){
     const passed=/^advancing|^winner|^1st|^champion/i.test(place);
     if(!passed&&!/eliminated|^[234]/i.test(place))throw Error();
     r.category=category(label)||'Open';
     Object.assign(r,{phase:'outround',outroundStage:stage,outroundResult:stage==='Final'?(passed?'Campeão':'Vice / Finalista'):(passed?'Avançou':'Eliminado')});
   }else{
     Object.assign(r,{phase:'inround',speaks:rosterOnly?null:Number(text(row[key]?.text)),placement:parseInt(place)});
     if(!Number.isInteger(r.speaks)||r.speaks<50||r.speaks>100||!(r.placement>=1&&r.placement<=4))warnings.add(label+' incompleta.');
   }
   const ballot=rec.ballot?.link;
   if(ballot?.startsWith(prefix)&&/^results\/debate\/\d+\/scoresheets\/$/.test(ballot.slice(prefix.length))){
    try{
     const html=await get(ballot.slice(prefix.length));
     const roles=Array.from(html.matchAll(/<strong>(PM|DPM|LO|DLO|MG|GW|MO|OW)<\/strong>\s*([^<]+)/g)).filter(m=>norm(text(m[2]))===norm(name)).map(m=>codes[m[1]]);
     r.role=roles[0];r.ironPerson=new Set(roles).size>1;
    }catch{}
   }
   if(!r.role)warnings.add('Posições de fala ausentes. Confira antes de salvar.');
   return r;
  }catch{warnings.add(label+' indisponível ou incompleta.')}
 });
 for(const r of rounds.filter(Boolean)){
   if(adj){
     if(r.stage)result.elimPanelRounds.push({stage:r.stage,panelRole:r.panelRole});
     else result.panelSummary[r.panelRole]++;
   }else if(r.category){
     attended.add(r.category);
     const x=result.results[r.category]??={};
     x.highestRound=r.outroundResult==='Campeão'?'Campeão':r.outroundStage;
   }
   if(!r.motion)warnings.add('Há rodadas sem moção publicada.');
   result.rounds.push(r);
 }
 if(!adj){
   for(const k of attended)result.results[k]??={};
   result.circuit=knownCircuits.get(root) || (attended.has('ESL')||attended.has('EFL')||order.some(([,l])=>/^Round /i.test(l))?'EN':'BR');
 }
 result.totals=[...totals.values()];result.rooms=Math.max(0,...result.totals);
 result.sizes=[...new Set(sizes)].sort((a,b)=>a-b);
 result.panelsComplete=!!order.length&&verifiedPanels===order.length;
 if(adj)result.noJudgedRounds=!!order.length&&verifiedPanels===order.length&&!result.rounds.length;
 result.warnings=[...warnings];
 if(query.automation===true)result.automatic=candidateFor(result,adj);
 return result;
}
const TAG_KEYWORDS = {
      'Política': ['eleição', 'eleições', 'democracia', 'partido', 'parlamento', 'presidente', 'governo', 'estado', 'voto', 'político', 'política', 'constituição', 'ditadura', 'populismo', 'câmara', 'senado', 'reforma política', 'sufrágio', 'estado democrático'],
      'Economia': ['economia', 'econômico', 'mercado', 'imposto', 'tributação', 'salário', 'inflação', 'banco central', 'empresa', 'corporação', 'capitalismo', 'comércio', 'tarifa', 'subsídio', 'dívida', 'renda básica', 'trabalho', 'sindicato', 'privatização', 'investimento', 'bilionário', 'monopólio'],
      'Relações Internacionais': ['onu', 'otan', 'guerra', 'sanção', 'sanções', 'diplomacia', 'fronteira', 'países', 'nações', 'geopolítica', 'tratado', 'intervenção militar', 'soberania', 'refugiado', 'imigração', 'imperialismo', 'uniao europeia', 'união europeia', 'china', 'eua', 'rússia', 'israel', 'palestina', 'mercosul', 'internacional'],
      'Direito': ['tribunal', 'juiz', 'justiça', 'pena', 'prisão', 'crime', 'criminal', 'lei', 'legislação', 'constitucional', 'júri', 'processo', 'polícia', 'direito penal', 'anistia', 'sentença', 'código penal', 'judicialização', 'advogado', 'supremo'],
      'Tecnologia': ['inteligência artificial', 'algoritmo', 'redes sociais', 'internet', 'dados', 'privacidade', 'big tech', 'automação', 'robô', 'criptomoeda', 'bitcoin', 'digital', 'cibernético', 'tecnologia', 'aplicativo', 'plataforma', 'metaverso', 'vigilância', 'celular', 'smartphone'],
      'Arte & Cultura': ['arte', 'artista', 'cinema', 'filme', 'música', 'literatura', 'livro', 'museu', 'cultura', 'cultural', 'estética', 'teatro', 'entretenimento', 'celebridade', 'cultura pop', 'patrimônio', 'canone', 'cânone', 'ficção', 'novela', 'esporte', 'futebol', 'olimpíada'],
      'Justiça Social': ['gênero', 'feminismo', 'racismo', 'racial', 'minoria', 'minorias', 'lgbt', 'desigualdade', 'cotas', 'ação afirmativa', 'movimento social', 'ativismo', 'direitos humanos', 'discriminação', 'inclusão', 'acessibilidade', 'identidade', 'representatividade', 'pobreza'],
      'Ética & Filosofia': ['moral', 'ética', 'ético', 'filosofia', 'virtude', 'dever', 'liberdade', 'autonomia', 'dignidade', 'altruísmo', 'religião', 'fé', 'igreja', 'morte', 'eutanásia', 'aborto', 'família', 'casamento', 'amizade', 'felicidade', 'sofrimento', 'verdade', 'mentira'],
      'Meio Ambiente': ['clima', 'climático', 'aquecimento global', 'carbono', 'floresta', 'amazônia', 'meio ambiente', 'ambiental', 'energia renovável', 'petróleo', 'combustível fóssil', 'sustentabilidade', 'extinção', 'animais', 'vegano', 'desmatamento', 'poluição'],
      'Educação': ['escola', 'universidade', 'ensino', 'professor', 'estudante', 'aluno', 'educação', 'vestibular', 'currículo escolar', 'academia', 'pesquisa científica', 'ciência', 'faculdade'],
      'Saúde': ['saúde', 'hospital', 'médico', 'vacina', 'pandemia', 'doença', 'saúde mental', 'psicologia', 'remédio', 'medicamento', 'farmacêutica', 'drogas', 'sus', 'sistema de saúde', 'terapia'],
    };
function detectMotionType(text) {
      const raw = String(text || '').trim().toLowerCase();
      if (!raw) return 'Outro';
      if (/^(ecl\b|thr\b|esta casa lamenta|this house regrets)/.test(raw)) return 'Lamenta';
      if (/^(ecp\b|thp\b|esta casa prefere|this house prefers)/.test(raw)) return 'Prefere';
      if (/^(ec,\s*como|esta casa,\s*como|th,\s*as\b|this house,\s*as\b|como\s+)/.test(raw)) return 'Ator';
      if (/^(ths\b|tho\b|esta casa apoia|esta casa se op[oõ]e|this house supports|this house opposes)/.test(raw)) return 'Apoia/Opõe';
      if (/^(ecaq?\b|thbt\b|esta casa acredita|esta casa considera|this house believes)/.test(raw)) return 'Análise';
      if (/^(ecf\b|thw\b|esta casa (faria|proibiria|obrigaria|criaria|implementaria|legalizaria|eliminaria|substituiria|tributaria|aboliria|exigiria|permitiria)|this house would)/.test(raw)) return 'Política';
      if (/\blamenta\b|\bregrets\b/.test(raw)) return 'Lamenta';
      if (/\bprefere\b|\bprefers\b/.test(raw)) return 'Prefere';
      if (/\bacredita\b|\bbelieves\b/.test(raw)) return 'Análise';
      if (/\bapoia\b|\bop[oõ]e\b|\bsupports\b|\bopposes\b/.test(raw)) return 'Apoia/Opõe';
      if (/\bfaria\b|\bwould\b/.test(raw)) return 'Política';
      return 'Outro';
    }

    function detectMotionTags(motionText, infoslideText = '') {
      const hay = `${motionText || ''} ${infoslideText || ''}`.toLowerCase();
      if (!hay.trim()) return [];
      const found = [];
      Object.entries(TAG_KEYWORDS).forEach(([tag, keywords]) => {
        if (keywords.some((kw) => hay.includes(kw))) {
          found.push(tag);
        }
      });
      return found.slice(0, 4);
    }

    
// Produce a candidate from public results only. Eligibility and account ownership
// are checked again in PostgreSQL, never supplied by the importing browser.
function candidateFor(data,adj) {
 const needs=new Set();
 const stages=['Classificatórias','Pré-Oitavas','Oitavas','Quartas','Pré-Semi','Semi','Final','Campeão'];
 const roles={'1G':['PM','AG'],'1O':['LO','AO'],'2G':['EG','WG'],'2O':['EO','WO']};
 const cup={name:data.title,tabbyUrl:data.root,rooms:data.rooms||null,motionBank:data.bank,rounds:[]};
 if(!data.rounds.length&&!data.noJudgedRounds)needs.add('Rodadas');
 for(const w of data.warnings)if(!/moç[õã]/i.test(w))needs.add(w);
 if(adj){
   cup.role=data.role||'';
   if(!['CA','DCA','Advisor','Juiz'].includes(cup.role))needs.add('Função');
   cup.panelSummary=data.panelSummary;
   cup.elimPanelRounds=data.elimPanelRounds;
   cup.highestRound=data.noJudgedRounds?'Não julguei':stages[Math.max(0,...cup.elimPanelRounds.map(r=>stages.indexOf(r.stage)))];
   cup.awards=cup.role==='Juiz'&&cup.elimPanelRounds.length?['Break']:[];
   // Premiações individuais são opcionais. O Break continua derivado das eliminatórias.
   if(!data.panelsComplete)needs.add('Conferir painel');
 }else{
   cup.partner=data.partner||'';
   if(!cup.partner||cup.partner.includes(','))needs.add('Dupla');
   cup.circuit=data.circuit;
   cup.results={};
   let breaks=0;
   const allowed=data.circuit==='BR'?['Open','Novice']:['Open','ESL','EFL'];
   for(const [key,x] of Object.entries(data.results)){
     if(!allowed.includes(key))needs.add('Circuito e categorias');
     if(!Number.isSafeInteger(x.rank)||x.rank<1||x.rank>x.speakerTotal)needs.add('Posição em '+key);
     if(x.highestRound)breaks++;
     cup.results[key]={highestRound:x.highestRound||stages[0],topSpeakerPos:x.rank<=10?x.rank||null:null,speakerRank:x.rank>10?x.rank:null,speakerTotal:x.speakerTotal||null};
   }
   if(breaks>1||!cup.results.Open)needs.add('Categorias e eliminatórias');
   if(!data.rounds.some(r=>r.phase==='inround'))needs.add('Classificatórias');
 }
 for(const r of data.rounds){
   if(!adj){
     if(!roles[r.bench]?.includes(r.role))needs.add('Posição de fala');
     if(r.phase==='inround'&&(!Number.isInteger(r.speaks)||r.speaks<50||r.speaks>100||!(r.placement>=1&&r.placement<=4)))needs.add('Nota e colocação');
     if(r.phase==='outround'&&(!r.outroundResult||!r.category))needs.add('Eliminatórias');
   }
   const {source,...round}=r;
   cup.rounds.push({...round,id:'r_'+crypto.randomUUID(),tabRound:source,motionType:detectMotionType(r.motion),tags:detectMotionTags(r.motion,r.infoslide)});
 }
 return {cup,needs:[...needs]};
}

module.exports=async function(req,res){
 res.setHeader('Cache-Control','private, no-store');
 if(req.method!=='POST'||!req.headers['content-type']?.startsWith('application/json'))return res.status(405).end();
 try{res.status(200).json(await load(req.body))}
 catch(e){res.status(422).json({error:'Não foi possível ler o Tabbycat público. Confira o link, a modalidade e as tabelas liberadas.'})}
};
