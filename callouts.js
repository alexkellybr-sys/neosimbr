/* NEOSIMBR — Callouts e checklists padrão Airbus (A320) com treino por voz (microfone).
   Texto próprio NEOSIMBR baseado no estudo do FCOM/SOP Airbus. Frases e limites podem variar conforme o operador. */
window.CALLOUT_NEO=(function(){
 let L='pt',root=null,mode='T',tab=0,run=null,ckI=0,ckSel=0,quizI=0,quizA=null,useMic=true,role='PM',scnK='to';
 const x=o=>o==null?'':typeof o==='string'?o:(o[L]||o.pt);
 const S=(pt,en)=>({pt,en});
 const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const Y='#ffd21f';
 /* ---------- voz ---------- */
 const say=(s,cb)=>{let d=false;const f=()=>{if(d)return;d=true;cb&&cb()};setTimeout(f,900+75*String(s).length);try{const sy=window.speechSynthesis;if(!sy){f();return}sy.cancel();const u=new SpeechSynthesisUtterance(s);u.lang='en-US';u.rate=1.02;u.onend=f;u.onerror=f;sy.speak(u)}catch(e){f()}};
 const sayPT=s=>{try{const sy=window.speechSynthesis;sy.cancel();const u=new SpeechSynthesisUtterance(s);u.lang=L==='en'?'en-US':'pt-BR';sy.speak(u)}catch(e){}};
 const hush=()=>{try{window.speechSynthesis&&speechSynthesis.cancel()}catch(e){}};
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 let rec=null;
 const stopRec=()=>{if(rec){try{rec.onend=null;rec.onresult=null;rec.abort()}catch(e){}rec=null}};
 /* normalização: números em palavras para comparar */
 const NUM={'0':'zero','1':'one','2':'two','3':'three','4':'four','5':'five','70':'seventy','80':'eighty','100':'one hundred','1000':'one thousand','54':'fifty four','10':'ten'};
 const norm=t=>{let s=String(t).toLowerCase().replace(/[\/\-_.,!?]/g,' ').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
  s=s.replace(/\bv ?1\b|\bvee one\b|\bv one\b|\bwe one\b|\bb one\b|\bv want\b/g,'vone');
  s=s.split(' ').map(w=>NUM[w]||w).join(' ');s=s.replace(/\bhundreds?\b/g,'hundred').replace(/stabilized/g,'stabilised').replace(/\bgo around\b|\bgoaround\b/g,'go around').replace(/\btake off\b|\btakeoff\b/g,'takeoff').replace(/\bflap\b/g,'flaps');return ' '+s+' '};
 const match=(heard,acc)=>{const h=norm(heard);return acc.some(alt=>alt.every(k=>h.includes(norm(k).trim())))};
 /* ---------- dados ---------- */
 const CK=[
  ['COCKPIT PREP',[['GEAR PINS & COVERS','REMOVED',[['removed']]],['FUEL QUANTITY','___ KG',null],['SEAT BELTS','ON',[['on']]],['ADIRS','NAV',[['nav']]],['BARO REF','___ (BOTH)',null]]],
  ['BEFORE START',[['PARKING BRAKE','___',null],['T.O SPEEDS & THRUST','___ (BOTH)',null],['WINDOWS / DOORS','CLOSED (BOTH)',[['closed']]],['BEACON','ON',[['on']]]]],
  ['AFTER START',[['ANTI ICE','___',null],['ECAM STATUS','CHECKED',[['checked']]],['PITCH TRIM','___',null],['RUDDER TRIM','NEUTRAL',[['neutral']]]]],
  ['TAXI',[['FLIGHT CONTROLS','CHECKED (BOTH)',[['checked']]],['FLAP SETTING','CONF ___ (BOTH)',null],['RADAR & PRED W/S','ON & AUTO',[['on','auto']]],['ENG MODE SEL','___',null],['ECAM MEMO','T.O NO BLUE',[['no blue']]],['— LINE-UP —','',0],['TCAS','TA OR TA/RA',[['ta']]],['PACK 1 & 2','___',null]]],
  ['AFTER T.O / CLIMB',[['LDG GEAR','UP',[['up']]],['FLAPS','RETRACTED',[['retracted']]],['PACKS','ON',[['on']]],['— AT TRANSITION —','',0],['BARO REF','___ (BOTH)',null]]],
  ['APPROACH',[['BRIEFING','CONFIRMED',[['confirmed']]],['ECAM STATUS','CHECKED',[['checked']]],['SEAT BELTS','ON',[['on']]],['BARO REF','___ (BOTH)',null],['MINIMUM','___',null],['AUTO BRAKE','___',null],['ENG MODE SEL','___',null]]],
  ['LANDING',[['CABIN CREW','ADVISED',[['advised']]],['A/THR','SPEED / OFF',[['speed'],['off']]],['AUTO BRAKE','___',null],['ECAM MEMO','LDG NO BLUE',[['no blue']]]]],
  ['AFTER LANDING',[['RADAR & PRED W/S','OFF',[['off']]]]],
  ['PARKING',[['APU BLEED','ON',[['on']]],['ENGINES','OFF',[['off']]],['SEAT BELTS','OFF',[['off']]],['EXT LT','___',null],['FUEL PUMPS','OFF',[['off']]],['PARK BRK & CHOCKS','___',null]]],
  ['SECURING THE AIRCRAFT',[['OXYGEN','OFF',[['off']]],['EMER EXIT LT','OFF',[['off']]],['EFBs','OFF',[['off']]],['BATTERIES','OFF',[['off']]]]]];
 /* tabelas de estudo: [momento PT, momento EN, PF, PM] */
 const TB=[
  [S('Partida e táxi','Start and taxi'),[[S('Partida','Start'),'STARTING ENGINE 2 (then ENGINE 1)',S('monitora N2, EGT, FF','monitors N2, EGT, FF')],[S('Fim do pushback (CMT → solo)','End of pushback (CPT → ground)'),'CLEAR TO DISCONNECT',''],[S('Checklists','Checklists'),'BEFORE START / AFTER START / TAXI CHECKLIST',S('lê o checklist','reads the checklist')],[S('Comandos de voo (página F/CTL)','Flight controls (F/CTL page)'),S('move stick e leme','moves stick and rudder'),'FULL UP, FULL DOWN, NEUTRAL · FULL LEFT, FULL RIGHT, NEUTRAL']]],
  [S('Decolagem','Takeoff'),[[S('Manetes ~50 % N1 → FLEX/TOGA','Levers ~50% N1 → FLEX/TOGA'),'TAKE OFF',''],[S('Leitura do FMA','FMA reading'),'MAN FLEX 54, SRS, RWY, A/THR BLUE','CHECKED'],[S('Antes de 80 kt','Before 80 kt'),'','THRUST SET (FLEX SET / TOGA SET)'],['100 kt','CHECKED','ONE HUNDRED KNOTS'],['V1',S('mão sai das manetes','hand off thrust levers'),'V1 ('+'auto'+')'],['VR',S('rotação ~3°/s','rotation ~3°/s'),'ROTATE'],[S('Razão positiva','Positive climb'),'GEAR UP','POSITIVE CLIMB … GEAR UP'],[S('Depois do trem','After gear'),'',S('desarma ground spoilers','disarms ground spoilers')],[S('AP acima de 100 ft','AP above 100 ft'),'AP 1 ON','CHECKED'],[S('Redução de tração (LVR CLB pisca)','Thrust reduction (LVR CLB flashes)'),'CLIMB · THR CLB, CLB, NAV','CHECKED'],[S('Velocidade F','F speed'),'FLAPS 1','SPEED CHECKED, FLAPS 1'],[S('Velocidade S','S speed'),'FLAPS 0','SPEED CHECKED, FLAPS 0'],['Flaps 0','AFTER TAKE OFF CHECKLIST',S('lê o checklist','reads the checklist')],[S('Altitude de transição','Transition altitude'),'STANDARD SET','STANDARD SET, PASSING FL___, CROSSCHECKED'],[S('1000 ft antes do nível','1000 ft before level'),'','ONE THOUSAND TO GO']]],
  [S('Aproximação ILS e pouso','ILS approach and landing'),[[S('Ativar aproximação','Activate approach'),'ACTIVATE APPROACH PHASE','CHECKED'],[S('APPR armado','APPR armed'),'APPR · LOC BLUE, G/S BLUE','CHECKED'],[S('Capturas','Captures'),'LOC STAR … LOC · G/S STAR … G/S','CHECKED'],['Flaps','FLAPS 1 … FLAPS 2','SPEED CHECKED, FLAPS 1 / 2'],[S('Trem','Gear'),'GEAR DOWN','GEAR DOWN · SPOILERS ARMED'],['Flaps','FLAPS 3 … FLAPS FULL','SPEED CHECKED, FLAPS 3 / FULL'],['Checklist','LANDING CHECKLIST',S('lê (LDG NO BLUE)','reads (LDG NO BLUE)')],['1000 ft','STABILISED','ONE THOUSAND'],['~350 ft','LAND GREEN','CHECKED'],[S('100 ft acima do mínimo','100 ft above minimum'),'','ONE HUNDRED ABOVE (auto)'],[S('Mínimo','Minimum'),'LANDING / CONTINUE · ou GO AROUND, FLAPS','MINIMUM (auto)'],[S('Arredondamento','Flare'),S('"RETARD" automático em 20 ft','auto "RETARD" at 20 ft'),''],[S('Toque','Touchdown'),'','SPOILERS · REVERSE GREEN · DECEL'],['70 kt',S('reversores em idle','reversers idle'),'SEVENTY KNOTS']]],
  [S('Arremetida','Go-around'),[[S('Decisão','Decision'),'GO AROUND, FLAPS',S('recolhe um estágio de flap','retracts flaps one step')],['FMA','MAN TOGA, SRS, GA TRK, A/THR BLUE','CHECKED'],[S('Razão positiva','Positive climb'),'GEAR UP','POSITIVE CLIMB … GEAR UP'],[S('Depois','Then'),S('igual à decolagem (CL, flaps no F e no S)','as takeoff (CL, flaps at F and S)'),'']]],
  [S('Desvios (PM)','Deviations (PM)'),[[S('Velocidade < Vapp −5 ou > +10 kt','Speed < Vapp −5 or > +10 kt'),'','SPEED'],[S('Razão > 1000 ft/min (final)','Sink rate > 1000 ft/min (final)'),'','SINK RATE'],[S('Inclinação > 7° (final)','Bank > 7° (final)'),'','BANK'],[S('Arfagem fora dos limites','Pitch out of limits'),'','PITCH'],['LOC > ¼ dot / G/S > 1 dot','','LOC / GLIDE SLOPE'],[S('Curso > ½ dot VOR ou 5° NDB','Course > ½ dot VOR or 5° NDB'),'','COURSE'],[S('Desvio vertical (não precisão)','Vertical deviation (non-precision)'),'','x DOT HIGH / LOW']]]];
 /* cenários de voz: linha do tempo. who: PF, PM ou AUTO. acc: alternativas de palavras-chave */
 const P=(o)=>o;
 const SCN={
  to:{name:S('Decolagem SBGR 10L (FLEX 54)','Takeoff SBGR 10L (FLEX 54)'),st:{ias:0,alt:2460,vs:0,pitch:0,fma:['','','','','A/THR'],fmaC:['','','','','#22c8ec'],gear:'DN',flaps:'1+F',ap:''},ev:[
   {who:'PF',say:'Take off',acc:[['takeoff']],st:{ias:5,n1:50}},
   {who:'PF',say:'MAN FLEX 54, SRS, RWY, A/THR blue',acc:[['flex','srs'],['flex','runway'],['toga','srs']],st:{ias:20,fma:['MAN FLEX 54','SRS','RWY','','A/THR'],fmaC:['#fff','#2bff6a','#2bff6a','','#22c8ec']}},
   {who:'PM',say:'Checked',acc:[['checked']]},
   {who:'PM',say:'Thrust set',acc:[['set']],st:{ias:65}},
   {who:'PM',say:'One hundred knots',acc:[['hundred']],st:{ias:100}},
   {who:'PF',say:'Checked',acc:[['checked']]},
   {who:'PM',say:'V1',acc:[['vone'],['v1']],st:{ias:142}},
   {who:'PM',say:'Rotate',acc:[['rotate']],st:{ias:145,pitch:8}},
   {who:'PM',say:'Positive climb',acc:[['positive']],st:{ias:152,alt:2520,vs:1800,pitch:15}},
   {who:'PF',say:'Gear up',acc:[['gear','up']]},
   {who:'PM',say:'Gear up',acc:[['gear','up']],st:{gear:'UP',alt:2700}},
   {who:'PF',say:'AP one on',acc:[['ap','one'],['autopilot'],['ap one']],st:{alt:2900,ap:'AP1'}},
   {who:'PM',say:'Checked',acc:[['checked']]},
   {who:'PF',say:'Climb. THR CLB, CLB, NAV',acc:[['climb']],st:{alt:3960,ias:158,fma:['THR CLB','CLB','NAV','','A/THR'],fmaC:['#2bff6a','#2bff6a','#2bff6a','','#fff']}},
   {who:'PM',say:'Checked',acc:[['checked']]},
   {who:'PF',say:'Flaps one',acc:[['flaps','one']],st:{ias:178,alt:4300,pitch:10}},
   {who:'PM',say:'Speed checked, flaps one',acc:[['flaps','one']],st:{flaps:'1'}},
   {who:'PF',say:'Flaps zero',acc:[['flaps','zero']],st:{ias:212,alt:4800}},
   {who:'PM',say:'Speed checked, flaps zero',acc:[['flaps','zero']],st:{flaps:'0'}},
   {who:'PF',say:'After take off checklist',acc:[['checklist']],st:{ias:250,alt:5200}}]},
  ils:{name:S('Aproximação ILS e pouso SBGL 15','ILS approach and landing SBGL 15'),st:{ias:220,alt:4000,vs:0,pitch:2,fma:['SPEED','ALT','HDG','',''],fmaC:['#2bff6a','#2bff6a','#2bff6a','',''],gear:'UP',flaps:'0',ap:'AP1'},ev:[
   {who:'PF',say:'Activate approach phase',acc:[['approach']]},
   {who:'PM',say:'Checked',acc:[['checked']],st:{ias:200}},
   {who:'PF',say:'Flaps one',acc:[['flaps','one']],st:{ias:195}},
   {who:'PM',say:'Speed checked, flaps one',acc:[['flaps','one']],st:{flaps:'1'}},
   {who:'PF',say:'APPR. LOC blue, G/S blue',acc:[['loc'],['glide'],['approach']],st:{fma:['SPEED','ALT','HDG','G/S  LOC',''],fmaC:['#2bff6a','#2bff6a','#2bff6a','#22c8ec','']}},
   {who:'PM',say:'Checked',acc:[['checked']]},
   {who:'PF',say:'LOC star',acc:[['loc']],st:{fma:['SPEED','ALT','LOC*','G/S',''],fmaC:['#2bff6a','#2bff6a','#2bff6a','#22c8ec','']}},
   {who:'PM',say:'Checked',acc:[['checked']]},
   {who:'PF',say:'Flaps two',acc:[['flaps','two'],['flaps','to']],st:{ias:170}},
   {who:'PM',say:'Speed checked, flaps two',acc:[['flaps','two'],['flaps','to']],st:{flaps:'2'}},
   {who:'PF',say:'G/S star',acc:[['glide'],['g s'],['gs'],['star']],st:{fma:['SPEED','G/S*','LOC','',''],vs:-500,alt:3500}},
   {who:'PM',say:'Checked',acc:[['checked']]},
   {who:'PF',say:'Gear down',acc:[['gear','down']]},
   {who:'PM',say:'Gear down. Spoilers armed',acc:[['gear','down'],['spoilers']],st:{gear:'DN',fma:['SPEED','G/S','LOC','',''],vs:-750,alt:3000}},
   {who:'PF',say:'Flaps three',acc:[['flaps','three']],st:{ias:150}},
   {who:'PM',say:'Speed checked, flaps three',acc:[['flaps','three']],st:{flaps:'3'}},
   {who:'PF',say:'Flaps full',acc:[['flaps','full']]},
   {who:'PM',say:'Speed checked, flaps full',acc:[['flaps','full']],st:{flaps:'FULL',ias:137}},
   {who:'PF',say:'Landing checklist',acc:[['checklist']],st:{alt:1600}},
   {who:'PM',say:'One thousand',acc:[['thousand']],st:{alt:1030}},
   {who:'PF',say:'Stabilised',acc:[['stabilised'],['stable'],['continue']]},
   {who:'PF',say:'LAND green',acc:[['land']],st:{alt:370,fma:['SPEED','LAND','','',''],fmaC:['#2bff6a','#2bff6a','#2bff6a','','']}},
   {who:'PM',say:'Checked',acc:[['checked']]},
   {who:'AUTO',say:'One hundred above',st:{alt:320}},
   {who:'AUTO',say:'Minimum',st:{alt:220}},
   {who:'PF',say:'Landing',acc:[['landing']]},
   {who:'AUTO',say:'Fifty. Forty. Thirty. Twenty. Retard. Retard.',st:{alt:20,vs:-200,pitch:4}},
   {who:'PM',say:'Spoilers',acc:[['spoilers']],st:{alt:0,vs:0,ias:120,pitch:0}},
   {who:'PM',say:'Reverse green',acc:[['reverse']]},
   {who:'PM',say:'Decel',acc:[['decel'],['the cell'],['deesel']],st:{ias:100}},
   {who:'PM',say:'Seventy knots',acc:[['seventy']],st:{ias:70}}]},
  ga:{name:S('Arremetida no mínimo','Go-around at minimum'),st:{ias:137,alt:220+2460,vs:-700,pitch:2,fma:['SPEED','G/S','LOC','',''],fmaC:['#2bff6a','#2bff6a','#2bff6a','',''],gear:'DN',flaps:'FULL',ap:'AP1'},ev:[
   {who:'AUTO',say:'Minimum'},
   {who:'PF',say:'Go around, flaps',acc:[['go around']],st:{fma:['MAN TOGA','SRS','GA TRK','','A/THR'],fmaC:['#fff','#2bff6a','#2bff6a','','#22c8ec'],pitch:15,vs:500,flaps:'3'}},
   {who:'PM',say:'Checked',acc:[['checked']]},
   {who:'PM',say:'Positive climb',acc:[['positive']],st:{vs:1500,alt:2900,ias:145}},
   {who:'PF',say:'Gear up',acc:[['gear','up']]},
   {who:'PM',say:'Gear up',acc:[['gear','up']],st:{gear:'UP',alt:3200}},
   {who:'PF',say:'Climb. THR CLB, CLB, NAV',acc:[['climb']],st:{alt:3960,fma:['THR CLB','CLB','NAV','',''],fmaC:['#2bff6a','#2bff6a','#2bff6a','','']}},
   {who:'PM',say:'Checked',acc:[['checked']]},
   {who:'PF',say:'Flaps one',acc:[['flaps','one']],st:{ias:175}},
   {who:'PM',say:'Speed checked, flaps one',acc:[['flaps','one']],st:{flaps:'1'}},
   {who:'PF',say:'Flaps zero',acc:[['flaps','zero']],st:{ias:210}},
   {who:'PM',say:'Speed checked, flaps zero',acc:[['flaps','zero']],st:{flaps:'0'}}]}};
 const QZ=[
  ['Quem anuncia o FMA "MAN FLEX, SRS, RWY, A/THR BLUE"?','Who announces the FMA "MAN FLEX, SRS, RWY, A/THR BLUE"?',['O PF','PF'],['O PM','PM'],['O comandante sempre','Always the captain'],'Mudanças do FMA: o PF anuncia, o PM confere.','FMA changes: PF announces, PM checks.'],
  ['Qual o callout do PM antes de 80 kt?','PM callout before 80 kt?',['THRUST SET','THRUST SET'],['CHECKED','CHECKED'],['TAKE OFF','TAKE OFF'],'O PM confere a potência e anuncia THRUST SET (FLEX/TOGA SET).','PM checks thrust and announces THRUST SET.'],
  ['Depois de "POSITIVE CLIMB", o PF ordena:','After "POSITIVE CLIMB", the PF orders:',['GEAR UP','GEAR UP'],['FLAPS 1','FLAPS 1'],['AP ON','AP ON'],'O PM recolhe e confirma "GEAR UP".','PM retracts and confirms "GEAR UP".'],
  ['O que o PM diz antes de mover a alavanca dos flaps?','What does the PM say before moving the flap lever?',['SPEED CHECKED','SPEED CHECKED'],['CHECKED','CHECKED'],['FLAPS NOW','FLAPS NOW'],'Confere F (para flaps 1) ou S (para flaps 0).','Checks F (flaps 1) or S (flaps 0).'],
  ['RWY no FMA na decolagem indica:','RWY in the takeoff FMA means:',['Guiagem lateral pelo localizer da pista','Lateral guidance by runway localizer'],['Pista seca','Dry runway'],['Pista livre','Runway clear'],'Aparece se o LOC da pista estiver sintonizado.','Appears if the runway LOC is tuned.'],
  ['No mínimo, sem referências visuais:','At minimum without visual references:',['GO AROUND, FLAPS','GO AROUND, FLAPS'],['CONTINUE','CONTINUE'],['LANDING','LANDING'],'Manetes em TOGA, PM recolhe um estágio.','Levers TOGA, PM retracts one step.'],
  ['Inclinação maior que 7° na final: callout do PM?','Bank above 7° on final: PM callout?',['BANK','BANK'],['PITCH','PITCH'],['SPEED','SPEED'],'Limite típico da final.','Typical final limit.'],
  ['Razão de descida acima de 1000 ft/min na final:','Sink rate above 1000 ft/min on final:',['SINK RATE','SINK RATE'],['SPEED','SPEED'],['GLIDE SLOPE','GLIDE SLOPE'],'Callout de desvio do PM.','PM deviation callout.'],
  ['No toque, se os spoilers não abrirem:','At touchdown, if spoilers do not extend:',['NO SPOILERS','NO SPOILERS'],['SPOILERS','SPOILERS'],['DECEL','DECEL'],'O PM anuncia a ausência.','PM announces the absence.'],
  ['Resposta do checklist TAXI para "ECAM MEMO":','TAXI checklist answer for "ECAM MEMO":',['T.O NO BLUE','T.O NO BLUE'],['CHECKED','CHECKED'],['LDG NO BLUE','LDG NO BLUE'],'Nenhuma linha azul no T.O MEMO.','No blue line in T.O MEMO.'],
  ['Item do checklist LANDING:','LANDING checklist item:',['ECAM MEMO — LDG NO BLUE','ECAM MEMO — LDG NO BLUE'],['BEACON — ON','BEACON — ON'],['ADIRS — NAV','ADIRS — NAV'],'LDG GEAR DN, SIGNS ON, CABIN READY, SPLRS ARM, FLAPS.','LDG GEAR DN, SIGNS ON, CABIN READY, SPLRS ARM, FLAPS.'],
  ['Na redução de tração (LVR CLB piscando), o PF:','At thrust reduction (LVR CLB flashing), the PF:',['Manetes em CL e anuncia o FMA','Levers to CL and announces FMA'],['Recolhe os flaps','Retracts flaps'],['Desliga o A/THR','Disconnects A/THR'],'FMA: THR CLB, CLB, NAV.','FMA: THR CLB, CLB, NAV.']];
 /* ---------- PFD do treino ---------- */
 const pfd=s=>{const p=s.pitch||0,sky=Math.max(-60,Math.min(60,p*4));const f=s.fma||[],fc=s.fmaC||[];
  return `<svg viewBox="0 0 520 380" style="width:100%;max-width:520px;display:block;background:#000;border-radius:10px;font-family:'Courier New',monospace">
  ${[0,1,2,3,4].map(i=>`<rect x="${10+i*100}" y="6" width="96" height="40" fill="none" stroke="#666"/><text x="${58+i*100}" y="31" fill="${fc[i]||'#2bff6a'}" font-size="${(f[i]||'').length>8?11:14}" font-weight="700" text-anchor="middle">${esc(f[i]||'')}</text>`).join('')}
  <text x="458" y="20" fill="#fff" font-size="12" text-anchor="middle">${s.ap||''}</text>
  <clipPath id="clp"><rect x="130" y="60" width="260" height="250" rx="14"/></clipPath><g clip-path="url(#clp)"><rect x="130" y="${-200+185+sky}" width="260" height="400" fill="#2a8bd6"/><rect x="130" y="${185+sky}" width="260" height="300" fill="#8a5a2b"/><line x1="130" y1="${185+sky}" x2="390" y2="${185+sky}" stroke="#fff" stroke-width="2"/></g>
  <path d="M200 185 h40 v10 M320 185 h-40 v10" stroke="${Y}" stroke-width="5" fill="none"/><rect x="255" y="181" width="10" height="10" fill="#000" stroke="${Y}" stroke-width="3"/>
  <rect x="20" y="60" width="90" height="250" fill="#2a2e33"/><rect x="18" y="168" width="94" height="34" fill="#000" stroke="${Y}" stroke-width="2"/><text x="65" y="193" fill="#fff" font-size="24" text-anchor="middle">${Math.round(s.ias||0)}</text><text x="65" y="330" fill="#22c8ec" font-size="13" text-anchor="middle">IAS kt</text>
  <rect x="410" y="60" width="100" height="250" fill="#2a2e33"/><rect x="406" y="168" width="104" height="34" fill="#000" stroke="${Y}" stroke-width="2"/><text x="458" y="193" fill="#2bff6a" font-size="22" text-anchor="middle">${Math.round(s.alt||0)}</text><text x="458" y="330" fill="#22c8ec" font-size="13" text-anchor="middle">ALT ft</text>
  <text x="458" y="152" fill="#2bff6a" font-size="15" text-anchor="middle">${s.vs?(s.vs>0?'+':'')+s.vs:''}</text>
  <text x="140" y="350" fill="#fff" font-size="15">L/G ${s.gear==='DN'?'<tspan fill="#2bff6a">▼▼▼ DN</tspan>':'UP'}</text><text x="290" y="350" fill="#fff" font-size="15">FLAPS <tspan fill="#22c8ec">${s.flaps}</tspan></text></svg>`};
 /* ---------- render ---------- */
 const T={tb:['Tabelas de callouts','Callout tables'],ck:['Checklist normal','Normal checklist'],vz:['Treino com microfone','Microphone practice'],qz:['Quiz','Quiz'],gl:['Glossário','Glossary'],
  note:['Callouts e checklist padrão Airbus estudados pela NEOSIMBR. As frases e limites podem variar conforme o operador: vale o SOP da sua empresa/escola.','Airbus standard callouts and checklist studied by NEOSIMBR. Wording and limits may vary by operator: your company/school SOP applies.']};
 const t=k=>T[k][L==='en'?1:0];
 function render(){if(!root)return;const b=(k,l)=>`<button data-cm="${k}" class="${mode===k?'on':''}">${l}</button>`;
  let h=`<div class="seg" style="margin-bottom:10px;flex-wrap:wrap">${b('T',t('tb'))}${b('C',t('ck'))}${b('V',t('vz'))}${b('Q',t('qz'))}${b('G',t('gl'))}</div>`;
  if(mode==='T'){h+=`<div class="seg" style="margin-bottom:8px;flex-wrap:wrap">${TB.map((g,i)=>`<button data-tb="${i}" class="${tab===i?'on':''}">${x(g[0])}</button>`).join('')}</div><table class="tbl"><thead><tr><th>${L==='en'?'When':'Momento'}</th><th>PF</th><th>PM</th></tr></thead><tbody>${TB[tab][1].map(r=>`<tr><td>${x(r[0])}</td><td>${cell(r[1])}</td><td>${cell(r[2])}</td></tr>`).join('')}</tbody></table><p class="note">🔊 ${L==='en'?'Tap a callout to hear it.':'Toque num callout para ouvir.'} ${L==='en'?'Rule: every FMA change is announced by the PF and checked by the PM.':'Regra: toda mudança do FMA é anunciada pelo PF e conferida pelo PM.'}</p>`}
  else if(mode==='C'){const g=CK[ckSel];h+=`<div class="seg" style="margin-bottom:8px;flex-wrap:wrap">${CK.map((c,i)=>`<button data-ck="${i}" class="${ckSel===i?'on':''}">${c[0]}</button>`).join('')}</div>
   <div class="ndoc" style="max-width:640px"><h4>${g[0]}</h4>${g[1].map((it,i)=>it[2]===0?`<div style="text-align:center;color:#666;padding:4px">${it[0]}</div>`:`<div style="display:flex;justify-content:space-between;gap:10px;padding:5px 4px;border-bottom:1px dotted #bbb;${i===ckI?'background:#ffd21f66;outline:2px solid #ffd21f':''}"><span>${it[0]}</span><b>${i<ckI?it[1]:'· · · · ·'}</b></div>`).join('')}</div>
   <div class="row" style="gap:8px;margin-top:10px;flex-wrap:wrap"><button class="pri" data-ckgo="1">${ckI>=g[1].length?(L==='en'?'Again':'Refazer'):(L==='en'?'▶ PM reads — you answer':'▶ O PM lê — você responde')}</button><button data-ckshow="1">${L==='en'?'Show answer':'Mostrar resposta'}</button>${micTog()}</div><p id="cm-msg" class="note"></p>`}
  else if(mode==='V'){const sc=SCN[scnK];h+=`<div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:8px">${Object.entries(SCN).map(([k,v])=>`<button data-scn="${k}" class="${scnK===k?'on':''}">${x(v.name)}</button>`).join('')}</div>
   <div class="row" style="gap:8px;flex-wrap:wrap;align-items:center"><span>${L==='en'?'Your role:':'Seu papel:'}</span><button data-role="PF" class="${role==='PF'?'on':''}">PF</button><button data-role="PM" class="${role==='PM'?'on':''}">PM</button>${micTog()}<button class="pri" data-vgo="1">${run&&run.on?(L==='en'?'■ Stop':'■ Parar'):(L==='en'?'▶ Start':'▶ Começar')}</button></div>
   ${!SR?`<p class="note" style="color:#ffb547">${L==='en'?'This browser has no speech recognition: use Chrome or Edge on a computer, or practise with the answer buttons.':'Este navegador não reconhece voz: use Chrome ou Edge no computador, ou pratique com os botões de resposta.'}</p>`:''}
   <div class="nr-grid" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:14px;margin-top:10px"><div id="cm-pfd">${pfd(run?run.st:sc.st)}</div><div><div id="cm-turn" class="card" style="padding:12px 14px;min-height:90px"></div><div id="cm-log" style="max-height:300px;overflow:auto;margin-top:8px;font-size:14px"></div></div></div>`}
  else if(mode==='Q'){const q=QZ[quizI],ord=[0,1,2];h+=`<p><b>Quiz ${quizI+1}/${QZ.length}</b></p><p style="font-size:18px">${x(S(q[0],q[1]))}</p><div style="display:grid;gap:8px">${ord.map(i=>{const o=q[2+i];return `<button data-qa="${i}" style="text-align:left;${quizA!=null&&i===0?'outline:3px solid #7CFC9A':''}${quizA===i&&i!==0?';outline:3px solid #ff6b6b':''}">${esc(L==='en'?o[1]:o[0])}</button>`}).join('')}</div><p class="note">${quizA==null?'':(quizA===0?'<span class="ok">✔</span> ':'<span class="bad">✘</span> ')+(L==='en'?q[6]:q[5])}</p><div class="row" style="justify-content:space-between"><button data-qn="-1" ${quizI===0?'disabled':''}>‹</button><button class="pri" data-qn="1" ${quizI===QZ.length-1?'disabled':''}>›</button></div>`}
  else{h+=`<table class="tbl"><tbody>${[['PF','Piloto que voa','Pilot flying'],['PM','Piloto que monitora','Pilot monitoring'],['FMA','Anunciador de modos de voo','Flight mode annunciator'],['SRS','Sistema de referência de velocidade (subida inicial)','Speed reference system'],['RWY','Guiagem lateral pelo localizer na decolagem','Runway (LOC) lateral guidance'],['A/THR BLUE','Autothrust armado','Autothrust armed'],['THRUST SET','Potência de decolagem estabelecida','Takeoff thrust set'],['V1','Velocidade de decisão','Decision speed'],['VR','Velocidade de rotação','Rotation speed'],['F / S speed','Velocidades mínimas para recolher flaps 1 / 0','Minimum speeds to retract to flaps 1 / 0'],['LVR CLB','Leve as manetes para CL','Move levers to CL'],['GA TRK','Modo lateral da arremetida','Go-around track mode'],['STABILISED','Aproximação estabilizada','Stabilised approach'],['RETARD','Reduza as manetes para idle','Retard thrust levers'],['DECEL','Desaceleração do freio automático confirmada','Autobrake deceleration confirmed']].map(g=>`<tr><td><b>${g[0]}</b></td><td>${g[1]}</td><td>${g[2]}</td></tr>`).join('')}</tbody></table>`}
  h+=`<p class="note" style="margin-top:14px">${t('note')}</p>`;
  root.innerHTML=h;if(mode==='V'&&run)drawRun()}
 const cell=v=>{const s=x(v);if(!s)return '—';const spk=/^[A-Z0-9 ,.\/'…()·*+\-]+$/.test(s.replace(/[À-ſ]/g,'é'))&&s.length<70;return spk?`<span data-sp="${esc(s)}" style="cursor:pointer;font-weight:700;color:#ffd21f">🔊 ${esc(s)}</span>`:esc(s)};
 const micTog=()=>SR?`<label class="row" style="gap:6px;font-size:14px"><input type="checkbox" id="cm-mic" ${useMic?'checked':''} style="width:18px;min-height:18px"> 🎤 ${L==='en'?'Microphone':'Microfone'}</label>`:'';
 /* ---------- escuta ---------- */
 function listen(acc,ok,fail,timeout,choices){const box=root.querySelector('#cm-turn')||root.querySelector('#cm-msg');let done=false,heard='';const fin=(good)=>{if(done)return;done=true;clearTimeout(tm);stopRec();good?ok(heard):fail(heard)};
  const tm=setTimeout(()=>fin(false),timeout||7000);
  if(useMic&&SR){try{rec=new SR();rec.lang='en-US';rec.interimResults=true;rec.maxAlternatives=3;rec.continuous=true;rec.onresult=e=>{for(let i=e.resultIndex;i<e.results.length;i++){for(let a=0;a<e.results[i].length;a++){heard=e.results[i][a].transcript;const hb=root.querySelector('#cm-heard');if(hb)hb.textContent='“'+heard+'”';if(!acc||match(heard,acc)){fin(true);return}}}};rec.onend=()=>{if(!done&&rec){try{rec.start()}catch(e){}}};rec.onerror=ev=>{if(ev.error==='not-allowed'){useMic=false;const hb=root.querySelector('#cm-heard');if(hb)hb.textContent=L==='en'?'Microphone blocked — use the buttons.':'Microfone bloqueado — use os botões.'}};rec.start()}catch(e){}}
  return {fin,choose:i=>fin(i===0)}}
 /* ---------- treino com voz ---------- */
 function drawRun(){const p=root.querySelector('#cm-pfd');if(p)p.innerHTML=pfd(run.st);const lg=root.querySelector('#cm-log');if(lg)lg.innerHTML=run.log.map(l=>`<div style="padding:2px 0;color:${l[1]}">${l[0]}</div>`).join('');if(lg)lg.scrollTop=1e6}
 function vStart(){stopRun();const sc=SCN[scnK];run={on:true,i:0,st:JSON.parse(JSON.stringify(sc.st)),log:[],hit:0,miss:0,tot:sc.ev.filter(e=>e.who===role).length};render();setTimeout(step,700)}
 function stopRun(){if(run){run.on=false;run.cur&&run.cur.fin&&run.cur.fin(false)}stopRec();hush()}
 function step(){if(!run||!run.on||mode!=='V')return;const sc=SCN[scnK],e=sc.ev[run.i];const turn=root.querySelector('#cm-turn');if(!turn)return;
  if(!e){run.on=false;const pct=run.tot?Math.round(run.hit/run.tot*100):0;turn.innerHTML=`<h3 style="margin:0">${L==='en'?'Done':'Fim'} — ${run.hit}/${run.tot} (${pct}%)</h3><p class="note">${run.miss?(L==='en'?'Review the red callouts in the log.':'Revise os callouts em vermelho no registro.'):(L==='en'?'Perfect!':'Perfeito!')}</p>`;render();return}
  if(e.st)Object.assign(run.st,e.st);drawRun();
  const next=()=>{run.i++;setTimeout(step,500)};
  if(e.who!==role){turn.innerHTML=`<b style="color:#9fb0c9">${e.who==='AUTO'?'🔈 AUTO':e.who}</b> <span style="font-size:20px">"${esc(e.say)}"</span>`;run.log.push([`${e.who}: ${esc(e.say)}`,'#9fb0c9']);say(e.say,next);return}
  /* vez do aluno */
  const sc2=SCN[scnK];const wrong=sc2.ev.filter(o=>o.who&&o.say!==e.say&&o.acc).map(o=>o.say);const opts=[e.say].concat([...new Set(wrong)].sort(()=>Math.random()-0.5).slice(0,2));const ord=[0,1,2].sort(()=>Math.random()-0.5);
  turn.innerHTML=`<b style="color:${Y}">${L==='en'?'YOUR CALLOUT':'SEU CALLOUT'} (${role})</b> ${useMic&&SR?'🎤':''}<div id="cm-heard" class="note" style="min-height:22px;margin:4px 0"></div><div class="row" style="gap:6px;flex-wrap:wrap">${ord.filter(i=>opts[i]).map(i=>`<button data-ch="${i}">${esc(opts[i])}</button>`).join('')}</div>`;
  run.cur=listen(e.acc,()=>{run.hit++;run.log.push([`✔ ${role}: ${esc(e.say)}`,'#7CFC9A']);turn.innerHTML=`<span class="ok" style="font-size:20px">✔ "${esc(e.say)}"</span>`;next()},(h)=>{if(!run||!run.on)return;run.miss++;run.log.push([`✘ ${role}: ${esc(e.say)}${h?` (${L==='en'?'heard':'ouvi'}: “${esc(h)}”)`:''}`,'#ff6b6b']);turn.innerHTML=`<span class="bad" style="font-size:18px">✘ ${L==='en'?'Correct callout':'Callout correto'}: "${esc(e.say)}"</span>`;say(e.say,next)},8000);run.cur.opts=opts}
 /* ---------- checklist ---------- */
 function ckRun(){if(mode!=='C')return;const g=CK[ckSel][1];if(ckI>=g.length){ckI=0;render();return}const it=g[ckI];if(it[2]===0){ckI++;ckRun();return}render();const msg=root.querySelector('#cm-msg');
  msg.innerHTML=`<b>PM:</b> "${esc(it[0])}" — <b style="color:${Y}">${L==='en'?'your answer':'sua resposta'}</b> ${useMic&&SR?'🎤':''} <span id="cm-heard"></span> <button data-cks="1">${L==='en'?'I answered':'Respondi'}</button>`;
  say(it[0].replace('&','and').replace('/',' '),()=>{const c=listen(it[2]||null,(h)=>{if(mode!=='C')return;msg.innerHTML=`<span class="ok">✔ ${esc(it[1])}</span>`;ckI++;setTimeout(ckRun,700)},()=>{if(mode!=='C')return;msg.innerHTML=`<span class="bad">${L==='en'?'Expected':'Esperado'}: ${esc(it[1])}</span>`;ckI++;setTimeout(ckRun,1500)},7000);ck.cur=c})}
 const ck={cur:null};
 function onClick(e){const g=k=>e.target.closest('['+k+']');let el;
  if(el=g('data-cm')){stopRun();ck.cur&&ck.cur.fin&&ck.cur.fin(false);mode=el.dataset.cm;render();return}
  if(el=g('data-tb')){tab=+el.dataset.tb;render();return}
  if(el=g('data-sp')){say(el.dataset.sp.replace(/[…·]/g,','));return}
  if(el=g('data-ck')){ckSel=+el.dataset.ck;ckI=0;render();return}
  if(el=g('data-ckgo')){ckRun();return}
  if(el=g('data-cks')){ck.cur&&ck.cur.fin(true);return}
  if(el=g('data-ckshow')){const it=CK[ckSel][1][ckI];if(it)sayPT(it[0]+'. '+it[1]);const m=root.querySelector('#cm-msg');if(m&&it)m.innerHTML=`${esc(it[0])} — <b>${esc(it[1])}</b>`;return}
  if(el=g('data-scn')){stopRun();run=null;scnK=el.dataset.scn;render();return}
  if(el=g('data-role')){stopRun();run=null;role=el.dataset.role;render();return}
  if(el=g('data-vgo')){if(run&&run.on){stopRun();render()}else vStart();return}
  if(el=g('data-ch')){if(run&&run.cur)run.cur.choose(+el.dataset.ch);return}
  if(el=g('data-qa')){quizA=+el.dataset.qa;render();return}
  if(el=g('data-qn')){quizI+=+el.dataset.qn;quizA=null;render();return}}
 function open(c,lang){L=lang;root=c;mode='T';tab=0;run=null;root.addEventListener('click',onClick);root.addEventListener('change',e=>{if(e.target.id==='cm-mic')useMic=e.target.checked});render()}
 return {open,hush:()=>{stopRun();ck.cur&&ck.cur.fin&&ck.cur.fin(false)},title:l=>l==='en'?'Airbus standard callouts and checklist — NEOSIMBR':'Callouts e checklist padrão Airbus — NEOSIMBR',_match:match,_scn:SCN};
})();
