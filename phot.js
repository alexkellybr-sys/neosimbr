/* NEOSIMBR — painéis com foto real do simulador: luzes, seletores giratórios, chaves e displays desenhados por cima da foto */
window.PHOT=(function(){
 const YH='#ffd21f',AMB='#ffa21f',F='font-family="Saira,Arial,sans-serif"';
 const GLW=`<defs><filter id="phglw" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="1.6" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>`;
 const hl=(on,x,y,w,h,r=6)=>on?`<rect class="hlp" x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="#ffd21f22" stroke="${YH}" stroke-width="5" pointer-events="none"/>`:'';
 const lit=(x,y,w,h,txt,col,fs)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#101317"/><text x="${x+w/2}" y="${y+h/2+fs*0.36}" fill="${col}" font-size="${fs}" font-weight="800" text-anchor="middle" filter="url(#phglw)" ${F}>${txt}</text>`;
 /* botão iluminado: metade de cima (FAULT etc.) e metade de baixo (OFF/ON etc.) */
 function pb(H,id,x,y,w,h,top,topOn,bot,botOn,botCol,o={}){const ix=x+w*0.1,iw=w*0.8,iy=y+h*0.12,ih=h*0.76,hh=ih/2,fs=o.fs||Math.max(10,Math.min(17,iw/3.4));let g='';
  if(topOn)g+=(o.blinkTop?'<g class="blk">':'')+lit(ix,iy,iw,hh,top,o.topCol||AMB,top.length>5?fs*0.85:fs)+(o.blinkTop?'</g>':'');else if(o.dimTop)g+=`<rect x="${ix}" y="${iy}" width="${iw}" height="${hh}" fill="#101317"/><text x="${ix+iw/2}" y="${iy+hh/2+fs*0.3}" fill="#3a3f47" font-size="${fs*0.85}" font-weight="800" text-anchor="middle" ${F}>${top}</text>`;
  if(botOn)g+=lit(ix,iy+hh,iw,hh,bot,botCol||'#fff',bot.length>5?fs*0.8:fs);
  return `<g data-id="${id}" class="sym">${g}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#ffffff01"/>${hl(H(id)||(o.alt&&H(o.alt)),x-3,y-3,w+6,h+6)}</g>`}
 /* botão com guarda: fechado = foto; aberto = face do botão + guarda levantada */
 function gpb(H,idG,idB,open,x,y,w,h,bot,botOn,botCol,o={}){let g='';
  if(open){const ix=x+w*0.1,iw=w*0.8,iy=y+h*0.18,ih=h*0.72;g+=`<rect x="${x+2}" y="${y+h*0.1}" width="${w-4}" height="${h*0.86}" rx="4" fill="#15181c" stroke="#2a2f35" stroke-width="2"/><rect x="${ix}" y="${iy}" width="${iw}" height="${ih}" fill="#0d1013"/>`+(o.top&&o.topOn?lit(ix,iy,iw,ih/2,o.top,AMB,o.fs||14):'')+(botOn?lit(ix,iy+ih/2,iw,ih/2,bot,botCol||'#fff',o.fs||14):`<text x="${ix+iw/2}" y="${iy+ih*0.8}" fill="#3a3f47" font-size="${o.fs||13}" font-weight="800" text-anchor="middle" ${F}>${bot}</text>`)+`<rect x="${x-2}" y="${y-h*0.34}" width="${w+4}" height="${h*0.3}" rx="4" fill="${o.red?'#a3261f':'#2a3038'}" opacity=".95" stroke="#000" stroke-width="1"/><text x="${x+w/2}" y="${y-h*0.15}" fill="#fff" font-size="10" text-anchor="middle" ${F}>GUARD</text>`}
  return `<g data-id="${open?idB:idG}" class="sym">${g}<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#ffffff01"/>${hl(H(idB)||H(idG),x-3,y-3,w+6,h+6)}</g>`}
 /* seletor giratório com sprite recortado da foto (gira em torno do centro) */
 function knob(H,hid,img,x0,y0,S,cx,cy,ang,idMinus,idPlus,r){r=r||S*0.36;
  return `<g style="pointer-events:none"><image href="img/${img}" x="${x0}" y="${y0}" width="${S}" height="${S}" transform="rotate(${ang} ${cx} ${cy})"/></g>${H(hid)?`<circle class="hlp" cx="${cx}" cy="${cy}" r="${r}" fill="#ffd21f22" stroke="${YH}" stroke-width="5" pointer-events="none"/>`:''}<rect data-id="${idMinus}" x="${cx-r}" y="${cy-r}" width="${r}" height="${2*r}" fill="#ffffff01"/><rect data-id="${idPlus}" x="${cx}" y="${cy-r}" width="${r}" height="${2*r}" fill="#ffffff01"/>`}
 /* seletor de posições com rótulos clicáveis */
 function sel(H,hid,pre,img,x0,y0,S,cx,cy,opts,val,angs,labs,r){r=r||S*0.32;const idx=Math.max(0,opts.indexOf(val)),prev=opts[Math.max(0,idx-1)],next=opts[Math.min(opts.length-1,idx+1)];
  let g=img?`<g style="pointer-events:none"><image href="img/${img}" x="${x0}" y="${y0}" width="${S}" height="${S}" transform="rotate(${angs[idx]} ${cx} ${cy})"/></g>`:`<g style="pointer-events:none" transform="rotate(${angs[idx]} ${cx} ${cy})"><line x1="${cx}" y1="${cy}" x2="${cx}" y2="${cy-r*0.9}" stroke="${YH}" stroke-width="5" stroke-linecap="round"/></g>`;
  g+=(H(hid)||opts.some(o=>H(pre+'-'+o))?`<circle class="hlp" cx="${cx}" cy="${cy}" r="${r}" fill="#ffd21f22" stroke="${YH}" stroke-width="5" pointer-events="none"/>`:'')+`<rect data-id="${pre}-${prev}" x="${cx-r}" y="${cy-r}" width="${r}" height="${2*r}" fill="#ffffff01"/><rect data-id="${pre}-${next}" x="${cx}" y="${cy-r}" width="${r}" height="${2*r}" fill="#ffffff01"/>`;
  g+=labs.map(([o,lx,ly,lw])=>{lw=lw||Math.max(40,String(o).length*11);const lid=pre+'-'+o,hh=H(lid);return `<g data-id="${lid}" class="sym"><rect x="${lx-lw/2}" y="${ly-13}" width="${lw}" height="22" rx="4" fill="${hh?'#ffd21f44':'#ffffff01'}" ${hh?`stroke="${YH}" stroke-width="3" class="hlp"`:o===val?'stroke="#7CFC9A" stroke-width="2.5"':''}/></g>`}).join('');return g}
 /* chave de alavanca / posição: área clicável + etiqueta com a posição atual */
 function sw(H,id,x,y,w,h,txt,o={}){const tx=o.tx!=null?o.tx:x+w/2,ty=o.ty!=null?o.ty:y+h+16;
  return `<g data-id="${id}" class="sym"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="#ffffff01"/>${txt?`<rect x="${tx-Math.max(26,txt.length*5.4)}" y="${ty-13}" width="${Math.max(52,txt.length*10.8)}" height="19" rx="4" fill="#0a1c3ae6" stroke="${o.col||'#7CFC9A'}" stroke-width="1.5"/><text x="${tx}" y="${ty+1}" fill="${o.col||'#7CFC9A'}" font-size="12.5" font-weight="800" text-anchor="middle" ${F}>${txt}</text>`:''}${hl(H(id)||(o.alt&&H(o.alt)),x-3,y-3,w+6,h+6)}</g>`}
 /* área só de destaque/clique (sem etiqueta) */
 const zone=(H,id,x,y,w,h,o={})=>`<g ${o.noclick?'pointer-events="none"':`data-id="${id}" class="sym"`}><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${o.noclick?'none':'#ffffff01'}"/>${hl(H(id),x-3,y-3,w+6,h+6)}</g>`;
 /* display de 7 segmentos (ex.: BAT 28.0 V) */
 const lcd=(x,y,w,h,txt,col)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#0b0d0e"/><text x="${x+w-6}" y="${y+h*0.76}" fill="${col||'#f3ead2'}" font-size="${h*0.62}" font-weight="700" text-anchor="end" font-family="Consolas,monospace" filter="url(#phglw)">${txt}</text>`;
 /* luz isolada (ex.: AVAIL, FIRE) */
 const lamp=(x,y,w,h,txt,col,fs)=>lit(x,y,w,h,txt,col,fs||14);
 const svg=(bg,w,h,inner,label,hlAll,extra,vb)=>`<svg viewBox="${vb||'0 0 '+w+' '+h}" style="width:100%;display:block;border-radius:10px;${hlAll?'outline:4px solid '+YH+';outline-offset:2px':''}${extra||''}" role="img" aria-label="${label}">${GLW}<image href="img/${bg}" width="${w}" height="${h}"/>${inner}</svg>`;
 const cap=(en)=>`<p class="note" style="margin:4px 0 0">${en?'Photo: NEOSIMBR simulator. Click buttons and switches on the photo.':'Foto: simulador NEOSIMBR. Clique nos botões e chaves da foto.'}</p>`;
 /* sprites fixos (sem clique) */
 const still=(img,x0,y0,S,ang,cx,cy)=>`<image href="img/${img}" x="${x0}" y="${y0}" width="${S}" height="${S}" ${ang?`transform="rotate(${ang} ${cx} ${cy})"`:''} pointer-events="none"/>`;

 /* "Onde fica": foto real do overhead / cockpit com a zona destacada (coordenadas da foto 1920x1080) */
 const OZ={fire:[628,140,584,145,'FIRE'],hyd:[640,286,565,120,'HYD'],fuel:[640,404,565,116,'FUEL'],elec:[655,518,545,172,'ELEC'],aircond:[655,686,545,181,'AIR COND'],
  ice:[668,862,292,78,'ANTI ICE · PROBE/WINDOW HEAT'],press:[960,862,232,78,'CABIN PRESS'],extlt:[668,935,236,143,'EXT LT'],apu:[905,935,58,143,'APU'],intlt:[963,935,229,143,'INT LT · SIGNS'],
  adirs:[335,105,305,260,'ADIRS'],fltL:[380,440,262,78,'FLT CTL 1'],fltR:[1205,452,262,80,'FLT CTL 2'],evac:[388,520,255,72,'EVAC'],emerelec:[400,592,245,92,'EMER ELEC PWR'],
  gpws:[400,684,245,62,'GPWS'],rcdr:[405,745,240,56,'RCDR'],oxy:[405,800,240,74,'OXYGEN'],calls:[405,874,240,64,'CALLS'],wiper:[405,936,240,80,'WIPER · RAIN RPLNT'],
  cargo:[1203,530,267,135,'CARGO HEAT'],csmoke:[1203,665,267,140,'CARGO SMOKE'],vent:[1203,800,267,72,'VENTILATION'],engst:[1203,870,267,70,'ENG MAN START'],
  rmp3:[1222,150,290,180,'RMP 3'],acp3:[1222,0,290,150,'ACP 3 · CALLS'],door:[625,0,590,140,'COCKPIT DOOR · CVR'],dvideo:[335,0,290,105,'COCKPIT DOOR VIDEO']};
 const CZ={gs:[[735,505],[1275,505],[1275,565],[735,565],'GLARESHIELD (FCU · EFIS)'],mip:[[640,565],[1320,565],[1320,715],[640,715],'PAINEL PRINCIPAL'],ped:[[845,715],[1135,715],[1150,1080],[830,1080],'PEDESTAL'],ovh:[[670,0],[1380,0],[1250,370],[800,370],'OVERHEAD'],stick:[[0,560],[175,560],[175,1080],[0,1080],'SIDESTICK']};
 function loc(keys,en,o={}){const ck=o.ck;let g='';
  if(ck){keys.forEach(k=>{const z=CZ[k];if(!z)return;const pts=z.slice(0,4).map(q=>q.join(',')).join(' ');g+=`<polygon class="hlp" points="${pts}" fill="#ffd21f33" stroke="${YH}" stroke-width="10"/><text x="${(z[0][0]+z[1][0])/2}" y="${Math.max(48,z[0][1]-16)}" fill="${YH}" font-size="44" font-weight="800" text-anchor="middle" stroke="#000" stroke-width="5" paint-order="stroke" ${F}>${(o.names&&o.names[k])||z[4]}</text>`})}
  else{Object.entries(OZ).forEach(([k,[x,y,w,h]])=>{if(!keys.includes(k))g+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="none" stroke="#ffffff30" stroke-width="2" stroke-dasharray="10 8"/>`});
   keys.forEach((k,i)=>{const z=OZ[k];if(!z)return;const [x,y,w,h,n]=z;const left=x+w/2<900,lx=left?325:1520,ly=Math.min(1040,Math.max(60,y+h/2+(i%2?50:0)));
    g+=`<rect class="hlp" x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="#ffd21f33" stroke="${YH}" stroke-width="8"/><line x1="${left?x:x+w}" y1="${y+h/2}" x2="${lx}" y2="${ly}" stroke="${YH}" stroke-width="5"/><text x="${lx+(left?-8:8)}" y="${ly+14}" fill="${YH}" font-size="34" font-weight="800" text-anchor="${left?'end':'start'}" stroke="#000" stroke-width="6" paint-order="stroke" ${F}>${(o.names&&o.names[k])||n}</text>`})}
  return `<svg viewBox="0 0 1920 1080" style="width:100%;display:block;border-radius:12px;background:#000" role="img" aria-label="${ck?'Cockpit':'Overhead'}"><image href="img/${ck?'ck_full.jpg':'ovh_full.jpg'}" width="1920" height="1080"/>${g}</svg><p class="note" style="margin:6px 0 0">${en?(ck?'Cockpit':'Overhead')+' — NEOSIMBR simulator photo. Yellow: where the panel is.':(ck?'Cockpit':'Overhead')+' — foto do simulador NEOSIMBR. Em amarelo: onde fica o painel.'}</p>`}

 /* chave de alavanca com várias posições: etiquetas clicáveis ao lado (id = chave-POSIÇÃO) */
 function tog(H,key,cur,pos,x,y,labs,o={}){const lw=o.w||48,lh=17;let g='';pos.forEach((p,i)=>{const id=key+'-'+p,yy=y+i*(lh+2),on=cur===p;g+=`<g data-id="${id}" class="sym"><rect x="${x}" y="${yy}" width="${lw}" height="${lh}" rx="3" fill="${on?'#0a1c3a':'#0a1c3a99'}" stroke="${H(id)?YH:on?'#7CFC9A':'#ffffff40'}" stroke-width="${H(id)?3:on?2:1}" ${H(id)?'class="hlp"':''}/><text x="${x+lw/2}" y="${yy+12.5}" fill="${on?'#7CFC9A':'#cfd8df'}" font-size="11" font-weight="${on?800:600}" text-anchor="middle" ${F}>${(labs||pos)[i]}</text></g>`});return g}
 const btn=(H,id,cx,cy,r,on)=>`<g data-id="${id}" class="sym"><circle cx="${cx}" cy="${cy}" r="${r}" fill="${on?'#ffffff66':'#ffffff01'}"/>${H(id)?`<circle class="hlp" cx="${cx}" cy="${cy}" r="${r+4}" fill="#ffd21f22" stroke="${YH}" stroke-width="5" pointer-events="none"/>`:''}</g>`;
 const chip=(x,y,txt,col)=>`<rect x="${x-Math.max(24,txt.length*5)}" y="${y-13}" width="${Math.max(48,txt.length*10)}" height="19" rx="4" fill="#0a1c3ae6" stroke="${col||'#7CFC9A'}" stroke-width="1.5"/><text x="${x}" y="${y+1}" fill="${col||'#7CFC9A'}" font-size="12.5" font-weight="800" text-anchor="middle" ${F}>${txt}</text>`;

 /* ECP (ECAM control panel) com foto do pedestal */
 const ECPP=[['ENG',212,315],['BLEED',278,315],['PRESS',346,316],['ELEC',412,318],['HYD',480,318],['FUEL',548,318],['APU',212,358],['COND',278,358],['DOOR',346,359],['WHEEL',412,360],['FCTL',480,361],['ALL',548,360],['CLR',205,410],['STS',345,412],['RCL',410,412],['CLR',545,412]];
 function ecp(H,sd){let g='';ECPP.forEach(([k,cx,cy],i)=>{const id='ecp-'+k,on=sd===k||(k==='FCTL'&&sd==='F/CTL'),clr=k==='CLR';
  g+=`<g data-id="${id}" class="sym">${on?`<rect x="${cx-25}" y="${cy-14}" width="50" height="28" rx="3" fill="#0c1410" stroke="#3dff8b" stroke-width="2"/><text x="${cx}" y="${cy+6}" fill="#7dffb0" font-size="15" font-weight="800" text-anchor="middle" font-family="Saira,Arial" filter="url(#phglw)">${k==='FCTL'?'F/CTL':k}</text>`:''}<rect x="${cx-28}" y="${cy-17}" width="56" height="34" rx="4" fill="#ffffff01"/>${H(id)?`<rect class="hlp" x="${cx-31}" y="${cy-20}" width="62" height="40" rx="5" fill="#ffd21f33" stroke="${YH}" stroke-width="5" pointer-events="none"/>`:''}</g>`});
  return `<div style="max-width:560px">${svg('ped_ecp.jpg',738,462,g,'ECP',0,'',"150 225 460 225")}</div>`}
 return {ecp,btn,chip,tog,loc,still,pb,gpb,knob,sel,sw,zone,lcd,lamp,svg,cap,hl,YH,AMB};
})();
