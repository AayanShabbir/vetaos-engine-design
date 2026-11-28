/* Settings controls without existing app counterparts are session-only UI previews;
   they do not change a service or persist a fictitious preference. */
(function () {
  'use strict';
  const root = document.getElementById('settings-root');
  if (!root) return;
  const pages = [
    ['general','General','#8e8e93','M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6l1.4 1.4m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0Z'],
    ['appearance','Appearance','#0a84ff','M12 3v2m0 14v2M3 12h2m14 0h2M5.6 5.6 7 7m10 10 1.4 1.4m0-12.8L17 7M7 17l-1.4 1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z'],
    ['harnesses','Harnesses','#30b0c7','m3 8 9-5 9 5-9 5-9-5Zm0 4 9 5 9-5M3 16l9 5 9-5'],
    ['stations','Stations','#bf5af2','M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'],
    ['wallpaper','Wallpaper','#64d2c3','M3 5h18v14H3zM4 17l5-5 3 3 3-4 5 6M8 9h.01'],
    ['notifications','Notifications','#ff453a','M6 17h12l-1.5-2V10a4.5 4.5 0 0 0-9 0v5L6 17Zm4 2a2 2 0 0 0 4 0'],
    ['privacy','Privacy & Security','#0a84ff','M12 3 19 6v5c0 4-2.7 7.5-7 10-4.3-2.5-7-6-7-10V6l7-3Zm-2 9 1.5 1.5L15 10'],
    ['about','About','#8e8e93','M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 8v5m0-8h.01']
  ];
  const DESIGN_BUILD = '21c2ce1';
  const stations = ['Life','School','Fitness','Money','Knowledge','Engine','Settings'];
  const stationColors = ['#0a84ff','#ff9f0a','#ff375f','#30d158','#bf5af2','#64d2ff','#8e8e93'];
  const glyph = 'M4 5h16v14H4zM4 10h16';
  const descriptions = {
    general:'Choose how VetaOS opens and displays information.', appearance:'Adjust the appearance of your workspace.', harnesses:'Manage the AI agents available in your harnesses.', stations:'Choose which stations appear in your workspace.', wallpaper:'Choose the backdrop behind your stations.', notifications:'Choose which updates appear in VetaOS.', privacy:'Review privacy and security preferences.', about:'Information about this version of VetaOS.'
  };
  const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text != null) n.textContent = text; return n; };
  function chip(color, path) {
    const n = el('span','settings-chip'); n.style.backgroundColor = color;
    const s = document.createElementNS('http://www.w3.org/2000/svg','svg'); s.setAttribute('viewBox','0 0 24 24'); s.setAttribute('aria-hidden','true');
    const p = document.createElementNS('http://www.w3.org/2000/svg','path'); p.setAttribute('d',path); p.setAttribute('fill','none'); p.setAttribute('stroke','currentColor'); p.setAttribute('stroke-width','1.8'); p.setAttribute('stroke-linecap','round'); p.setAttribute('stroke-linejoin','round'); s.appendChild(p); n.appendChild(s); return n;
  }
  const win = el('div','settings-window'); const side = el('aside','settings-sidebar'); const main = el('main','settings-content');
  side.appendChild(el('h1','settings-heading','Settings'));
  const profile = el('div','settings-profile'); profile.append(el('span','settings-avatar','AS'));
  const person = el('span','settings-person'); person.append(el('strong','', 'Aayan'),el('small','','VetaOS account')); profile.append(person); side.append(profile);
  const search = el('input','settings-search'); search.type='search'; search.placeholder='Search'; search.setAttribute('aria-label','Search settings'); side.append(search);
  const nav = el('nav','settings-nav'); nav.setAttribute('aria-label','Settings categories'); side.append(nav);
  const status=el('div','settings-status');
  status.append(el('strong','','VetaOS'),el('small','','Design build '+DESIGN_BUILD),el('small','','Savant snapshot · synced '+window.VetaKnowledgeSnapshotDate));
  const storage=el('div','settings-storage'); storage.append(el('span','','Storage'),el('span','','Demo · 42%')); status.append(storage);
  // Illustrative storage only; no storage service is connected.
  const bar=el('div','settings-storage-bar'); bar.setAttribute('role','img'); bar.setAttribute('aria-label','Demo storage: 42 percent'); bar.appendChild(el('span')); status.append(bar); side.append(status);
  win.append(side,main); root.appendChild(win);
  let active = new URLSearchParams(location.search).get('settings') || 'harnesses';
  if (!pages.some(p => p[0] === active)) active='harnesses';
  const state = Object.create(null);
  function group() { const n = el('div','settings-group'); main.appendChild(n); return n; }
  function footer(text) { main.appendChild(el('p','settings-footer',text)); }
  function row(groupNode,label,control,subtitle,icon) {
    const n = el('div','settings-row'); const left=el('div','settings-row-label'); if(icon) left.appendChild(icon);
    const text=el('span','settings-row-text'); text.appendChild(el('span','',label)); if(subtitle) text.appendChild(el('small','',subtitle)); left.appendChild(text); n.append(left,control); groupNode.appendChild(n); return n;
  }
  function toggle(label, initial, existingId) {
    const b=el('button','settings-switch'); b.type='button'; b.setAttribute('role','switch'); b.setAttribute('aria-label',label);
    const existing = existingId && document.getElementById(existingId);
    const on = existing ? existing.getAttribute('aria-checked') === 'true' : (state[label] == null ? initial : state[label]);
    b.setAttribute('aria-checked',String(on)); b.appendChild(el('span','settings-switch-knob'));
    b.addEventListener('click',() => { if(existing) { existing.click(); b.setAttribute('aria-checked',existing.getAttribute('aria-checked')); } else { state[label]=b.getAttribute('aria-checked')!=='true'; b.setAttribute('aria-checked',String(state[label])); } }); return b;
  }
  function select(label, values) { const n=el('select','settings-select'); n.setAttribute('aria-label',label); values.forEach(v=> { const o=el('option','',v); n.appendChild(o); }); return n; }
  function segmented(label,values) { const n=el('div','settings-segment'); n.setAttribute('role','group'); n.setAttribute('aria-label',label); values.forEach((v,i)=> {const b=el('button','',v); b.type='button'; b.setAttribute('aria-pressed',String(i===0)); b.addEventListener('click',()=> {Array.from(n.children).forEach(c=>c.setAttribute('aria-pressed',String(c===b)));}); n.appendChild(b);}); return n; }
  function slider(label,value) { const n=el('input','settings-slider'); n.type='range'; n.min='0'; n.max='100'; n.value=String(value); n.setAttribute('aria-label',label); return n; }
  function value(t) { return el('span','settings-value',t); }
  function renderNav() { nav.replaceChildren(); [['Account',pages.slice(0,2)],['VetaOS',pages.slice(2,5)],['System',pages.slice(5)]].forEach(([name,items])=> { const section=el('section','settings-nav-section'); section.appendChild(el('div','settings-nav-heading',name)); let visible=0; items.forEach(p=> { const b=el('button','settings-nav-row'); b.type='button'; b.dataset.settingsPage=p[0]; b.setAttribute('aria-current',p[0]===active?'page':'false'); b.append(chip(p[2],p[3]),el('span','',p[1])); b.hidden=!p[1].toLowerCase().includes(search.value.toLowerCase()); if(!b.hidden) visible++; b.addEventListener('click',()=> {active=p[0]; const u=new URL(location.href); u.searchParams.set('settings',active); history.replaceState(null,'',u); render();}); section.appendChild(b); }); section.hidden=!visible; nav.appendChild(section); }); }
  function stepper(label,initial) { const step=el('div','settings-stepper'); const minus=el('button','','−'), count=el('output','',String(initial)), plus=el('button','','+'); minus.type=plus.type='button'; minus.setAttribute('aria-label','Decrease '+label); plus.setAttribute('aria-label','Increase '+label); minus.onclick=()=>count.textContent=String(Math.max(1,Number(count.textContent)-1)); plus.onclick=()=>count.textContent=String(Math.min(10,Number(count.textContent)+1)); step.append(minus,count,plus); return step; }

  function render() {
    renderNav(); main.replaceChildren(); const page=pages.find(p=>p[0]===active); main.append(el('h2','settings-title',page[1]),el('p','settings-description',descriptions[active])); let g=group();
    if(active==='harnesses') {
      const fleet=window.VetaV3Shell?.getHarnesses() || [];
      const models=window.VetaOrbs.harnesses.map(h=>h.model);
      (window.VetaOrbs ? window.VetaOrbs.harnesses : []).forEach(h=> { const entry=fleet.find(item=>item.id===h.id); const model=h.model; row(g,h.name,toggle('Enable '+h.name,true),model && !/unavail/i.test(model)?model:'—',window.VetaOrbs.createOrb(h,entry ? entry.holoStatus : 'idle',28)); });
      footer('Harness controls are previews and do not change agent availability.'); g=group(); row(g,'Default model',select('Default model',models.length ? [...new Set(models)] : ['—']));
      const step=el('div','settings-stepper'); const minus=el('button','','−'), count=el('output','','4'), plus=el('button','','+'); minus.type=plus.type='button'; minus.setAttribute('aria-label','Decrease max parallel agents'); plus.setAttribute('aria-label','Increase max parallel agents'); minus.onclick=()=>count.textContent=String(Math.max(1,Number(count.textContent)-1)); plus.onclick=()=>count.textContent=String(Math.min(10,Number(count.textContent)+1)); step.append(minus,count,plus); row(g,'Max parallel agents',step); g=group(); g.classList.add('settings-extra','settings-limits'); row(g,'Max runtime per task',select('Max runtime per task',['30 minutes','15 minutes','60 minutes'])); row(g,'Concurrent tool calls',stepper('concurrent tool calls',4)); row(g,'Auto-retry on 429',toggle('Auto-retry on 429',false)); footer('Agent limits are previews and do not change the runtime.');
    } else if(active==='general') {
      row(g,'Launch at login',toggle('Launch at login',false)); row(g,'Default station',select('Default station',stations)); row(g,'Language',value('English  ›')); row(g,'Time format',segmented('Time format',['12h','24h'])); footer('These preferences are previews and do not change system settings.');
      g=group(); row(g,'Account',value('Aayan  ›')); row(g,'Startup',value('Life  ›')); footer('Choose the station and language you prefer when opening VetaOS.');
    } else if(active==='appearance') {
      row(g,'Theme',segmented('Theme',['Dark','Auto'])); row(g,'Glass intensity',slider('Glass intensity',65)); row(g,'Reduce motion',toggle('Reduce motion',false,'sys-switch-motion')); row(g,'Reduce transparency',toggle('Reduce transparency',false,'sys-switch-transparency'));
      const swatches=el('div','settings-swatches'); ['#0a84ff','#bf5af2','#ff375f','#ff9f0a','#30d158','#8e8e93'].forEach((c,i)=> {const b=el('button','settings-swatch'); b.type='button'; b.style.backgroundColor=c; b.setAttribute('aria-label','Accent color '+(i+1)); b.setAttribute('aria-pressed',String(i===0)); b.onclick=()=>Array.from(swatches.children).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); swatches.appendChild(b);}); row(g,'Accent color',swatches); footer('Reduce motion and transparency are applied to VetaOS. Other controls are previews.');
      g=group(); row(g,'Window style',value('Glass  ›')); row(g,'Color scheme',value('System colors')); footer('The dark appearance keeps station content legible over the space backdrop.');
    } else if(active==='stations') {
      stations.forEach((s,i)=> {const controls=el('div','settings-row-controls'); controls.append(toggle('Show '+s,true),value('›')); row(g,s,controls,null,chip(stationColors[i],glyph));}); footer('Visibility and order controls are previews; the Dock is unchanged.');
    } else if(active==='wallpaper') {
      const gallery=el('div','settings-wallpapers'); ['assets/generated/space-plate.webp','assets/hubble-backdrop.jpg'].forEach((src,i)=> {const b=el('button','settings-wallpaper'); b.type='button'; b.setAttribute('aria-label',i?'Hubble backdrop':'Space plate'); b.setAttribute('aria-pressed',String(!i)); const img=el('img'); img.src=src; img.alt=''; b.appendChild(img); b.onclick=()=>Array.from(gallery.children).forEach(x=>x.setAttribute('aria-pressed',String(x===b))); gallery.appendChild(b);}); g.appendChild(gallery); footer('Wallpaper selection is a preview and does not change the backdrop.'); g=group(); row(g,'Blur',slider('Wallpaper blur',45));
    } else if(active==='notifications') {
      row(g,'Allow notifications',toggle('Allow notifications',true)); row(g,'Agent updates',toggle('Agent updates',true)); row(g,'Task activity',toggle('Task activity',true)); row(g,'Sounds',toggle('Notification sounds',false)); footer('Notification controls are previews and do not change system permissions.'); g=group(); row(g,'Notification style',select('Notification style',['Banners','None'])); row(g,'Show previews',select('Show previews',['When unlocked','Never'])); footer('Choose how updates would appear while you work.');
    } else if(active==='privacy') {
      row(g,'Analytics',toggle('Analytics',false)); row(g,'Share diagnostic information',toggle('Share diagnostic information',false)); row(g,'Local data',value('On this device  ›')); footer('These controls are previews. No analytics service is connected here.'); g=group(); row(g,'Permissions',value('Review  ›')); row(g,'Security',value('Review  ›')); row(g,'Data storage',value('Local  ›')); footer('Review access and data handling for your VetaOS workspace.');
    } else {
      row(g,'Version',value('VetaOS')); row(g,'Design build',value(DESIGN_BUILD)); row(g,'Platform',value('Web')); row(g,'Distribution',value('Local preview')); row(g,'Data source',value('Design fixtures')); footer('VetaOS brings your stations and harnesses together in one workspace.'); g=group(); const licenses=el('a','settings-link','View licenses  ›'); licenses.href='./PROVENANCE.md'; row(g,'Open-source licenses',licenses); const credits=el('a','settings-link','View credits  ›'); credits.href='./PROVENANCE.md'; row(g,'Acknowledgements',credits); footer('Third-party components and their licenses are included with the project.');
    }
    if (['general','appearance','about'].includes(active)) { g=group(); g.classList.add('settings-extra'); if(active==='general') { row(g,'Open links',select('Open links',['Default browser','Ask each time'])); row(g,'Confirm before closing',toggle('Confirm before closing',true)); row(g,'Restore previous station',toggle('Restore previous station',false)); } else if(active==='appearance') { row(g,'Sidebar size',select('Sidebar size',['Medium','Small','Large'])); row(g,'Show station labels',toggle('Show station labels',true)); row(g,'Increase contrast',toggle('Increase contrast',false)); } else { row(g,'Workspace',value('VetaOS')); row(g,'Runtime',value('Browser')); row(g,'Preferences',value('Session previews')); } footer('These options are previews and apply only to this session.'); }
    const note=el('section','settings-page-note'); note.append(el('strong','','About '+page[1]),document.createTextNode(descriptions[active]+' Changes marked as previews only affect this session.')); main.appendChild(note);
  }
  window.addEventListener('veta:harness-select',()=>{ if(active==='harnesses') render(); },{once:true}); search.addEventListener('input',renderNav); window.addEventListener('popstate',()=>{const next=new URLSearchParams(location.search).get('settings'); active=pages.some(p=>p[0]===next)?next:'harnesses'; render();}); render();
}());
