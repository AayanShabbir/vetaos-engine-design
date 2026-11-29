(function () {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';
  const colors = {'CHEM-107':'#30D158','PHYS-131':'#0A84FF','MATH-224/225':'#FF9F0A','PHIL-150':'#BF5AF2'};
  const prompts = {
    'sch-1':'Review the reaction types and balance each equation. Calculate the required mole ratios and show your stoichiometry work. Check units and significant figures before submitting.',
    'sch-2':'Write the Methods and Introduction for Labs 1–2. Explain the purpose of each experiment and the underlying chemical principles. Describe the procedure in past tense, including materials and measurements. Cite sources and review the report for clarity.',
    'sch-3':'Review the Lab 03 procedure and identify key safety precautions. Study periodic trends and the assigned video before answering each quiz question. Check your responses before submitting.',
    'sch-4':'Prepare a study sheet for Exam 1 covering kinematics and vectors. Include the principal equations, variable definitions and units. Work through a displacement problem and a vector-components example.',
    'sch-5':'Complete the energy problems in WebAssign HW07–08. Draw a diagram for each situation and identify the system. Apply conservation of energy, show calculations and check units.',
    'sch-6':'Review antiderivatives and the fundamental theorem of calculus. Sketch a function and interpret the area under its curve. Practice substitution and check each result by differentiation.',
    'sch-7':'Read the assigned texts on technology, ethics and policy. Summarize the central argument and identify its supporting evidence. Choose a short quotation and explain one question for seminar discussion.'
  };
  function classify(item) {
    const t = ((item.text || '') + ' ' + (item.meta || '')).toLowerCase();
    if (/lab report|lab writeup/.test(t)) return 'lab';
    if (/quiz|\bcq\d/.test(t)) return 'quiz';
    if (/study sheet|formula|exam prep/.test(t)) return 'exam';
    if (/webassign/.test(t)) return 'homework';
    if (/reading|brief/.test(t)) return 'reading';
    if (/calculus prep/.test(t)) return 'calculus';
    return 'paragraph';
  }
  function prompt(item) { return item.prompt || prompts[item.id] || ('Review the course material for ' + item.text + '. Identify the main concepts and work through the relevant examples. Show your reasoning and check your work before submitting.'); }
  function shape(parent, name, attrs) { const n = document.createElementNS(NS,name); Object.keys(attrs).forEach(k => n.setAttribute(k, attrs[k])); parent.appendChild(n); return n; }
  function artwork(item, color) {
    const svg = document.createElementNS(NS,'svg'); svg.setAttribute('viewBox','0 0 56 72'); svg.setAttribute('aria-hidden','true'); svg.setAttribute('focusable','false');
    const rect = (x,y,w,h,fill) => shape(svg,'rect',{x,y,width:w,height:h,fill});
    const line = (x1,y1,x2,y2,stroke='#a5a7aa',width='.7') => shape(svg,'line',{x1,y1,x2,y2,stroke,'stroke-width':width});
    rect(0,0,56,72,'#f7f7f5'); rect(0,0,56,4,color); rect(7,10,27,2,'#555b61'); rect(7,15,39,1,'#b4b6b8');
    const type = classify(item);
    if (type === 'lab') { rect(7,20,42,7,'#e1e3e4'); for(let y=30;y<=62;y+=8) line(7,y,49,y); for(let x=7;x<=49;x+=14) line(x,30,x,62); }
    else if (type === 'quiz') { for(let i=0;i<4;i++){let y=23+i*11;line(7,y,47,y);for(let j=0;j<3;j++)shape(svg,'circle',{cx:10+j*9,cy:y+4,r:1.3,fill:'none',stroke:'#9da2a5','stroke-width':'.6'});} }
    else if (type === 'exam') { for(let y=22;y<59;y+=12)for(let x=7;x<40;x+=22){rect(x,y,19,9,'#e7e8e8');line(x+3,y+4,x+16,y+4);} }
    else if (type === 'homework') { for(let i=0;i<4;i++){shape(svg,'path',{d:['M8 20v4','M7 20h3v2H7v2h3','M7 20h3v4H7 M8 22h2','M7 20v2h3 M10 20v4'][i],transform:'translate(0 '+(i*8)+')',fill:'none',stroke:color,'stroke-width':'.65'});line(12,23+i*8,29,23+i*8);} rect(34,27,14,20,'#e7e8e8');line(36,44,46,30); }
    else if (type === 'calculus') { line(10,58,48,58,'#71777b');line(14,62,14,22,'#71777b');shape(svg,'path',{d:'M16 54 C24 54 24 43 30 42 S40 32 47 24',fill:'none',stroke:color,'stroke-width':'1.5'}); }
    else { for(let y=22;y<=54;y+=5)line(7,y,y===52?35:48,y); if(type==='reading')rect(7,59,30,3,color); }
    return svg;
  }
  let overlay, previous, closeTimer;
  function close() { if (!overlay) return; const old=overlay; overlay=null; old.classList.add('is-closing'); clearTimeout(closeTimer); closeTimer=setTimeout(() => old.remove(), matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 160); document.removeEventListener('keydown', onKey); if(previous && previous.isConnected) previous.focus(); }
  function onKey(e) { if(e.key==='Escape'){e.preventDefault();close();} else if(e.key==='Tab' && overlay){e.preventDefault(); overlay.querySelector('.school-ql-close').focus();} }
  function open(item,color,due,origin) {
    if(overlay) close(); previous=origin || document.activeElement; color=color || colors[item.course] || '#8e8e93';
    const scrim=document.createElement('div'); scrim.className='school-ql-scrim';
    const card=document.createElement('section'); card.className='school-ql-card'; card.setAttribute('role','dialog'); card.setAttribute('aria-modal','true'); card.setAttribute('aria-labelledby','school-ql-title');
    const head=document.createElement('header'); head.className='school-ql-header';
    const chip=document.createElement('span'); chip.className='school-ql-chip'; chip.style.backgroundColor=color; chip.textContent=item.course || 'School';
    const title=document.createElement('h2'); title.id='school-ql-title'; title.textContent=item.text;
    const date=document.createElement('div'); date.className='school-ql-date'; date.textContent=due ? 'Due ' + due.toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric'}) : 'No due date';
    const closeButton=document.createElement('button'); closeButton.type='button'; closeButton.className='school-ql-close'; closeButton.dataset.testid='school-ql-close'; closeButton.setAttribute('aria-label','Close preview'); closeButton.textContent='×'; closeButton.addEventListener('click',close);
    head.append(chip,title,date,closeButton);
    const preview=document.createElement('div'); preview.className='school-ql-preview'; preview.appendChild(artwork(item,color));
    const body=document.createElement('p'); body.className='school-ql-prompt'; body.textContent=prompt(item);
    card.append(head,preview,body); scrim.appendChild(card); scrim.addEventListener('click',e=>{if(e.target===scrim)close();}); document.body.appendChild(scrim); overlay=scrim; document.addEventListener('keydown',onKey); closeButton.focus();
  }
  function thumb(item,color,due) { const button=document.createElement('button'); button.type='button'; button.className='school-ql-thumb'; button.dataset.qlId=item.id; button.dataset.testid='school-ql-thumb-'+item.id; button.setAttribute('aria-label','Preview '+item.text); button.appendChild(artwork(item,color || colors[item.course] || '#8e8e93')); button.addEventListener('click',e=>{e.stopPropagation();open(item,color,due,button);}); return button; }
  window.VetaSchoolQuickLook={thumb,classify,prompt};
  let deepOpened=false;
  function deepLink(){ const id=new URLSearchParams(location.search).get('ql'); if(!id || deepOpened) return; const target=Array.from(document.querySelectorAll('.school-ql-thumb')).find(n=>n.dataset.qlId===id); if(target){deepOpened=true;target.click();} }
  window.addEventListener('veta:domains-rendered',deepLink);
  function initialize() { if (window.__vetaDomains && !document.querySelector('.school-ql-thumb')) window.__vetaDomains.renderAll(); deepLink(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', initialize); else initialize();
  window.addEventListener('load',initialize);
}());
