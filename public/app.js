(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const esc = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const crises = window.CRISES;
  let selected = 15;
  let filter = 'All';
  const sourceLinks = c => c.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.title)} ↗</a>`).join('');
  const typeLabel = c => c.year === 2008 ? 'THE FILM’S IMPLIED CRISIS' : 'YEAR NAMED IN THE SPEECH';
  const steps = [['trigger','The trigger'],['transmission','How it spread'],['aftermath','Outcomes']];
  const isReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const scrollTo = id => $(id).scrollIntoView({behavior:isReduced()?'instant':'smooth',block:'start'});

  $('timeline').innerHTML = crises.map((c,i) => `<button class="year-button" type="button" data-index="${i}" data-year="${c.year}" aria-pressed="false" aria-label="${c.year}: ${esc(c.title)}">${c.year}${c.year===2008?'*':''}</button>`).join('');
  function updateUrl() {
    const url = new URL(location.href);
    url.searchParams.set('year',crises[selected].year);
    url.searchParams.set('a',$('compare-a').value);
    url.searchParams.set('b',$('compare-b').value);
    history.replaceState(null,'',url);
  }
  function select(index,{navigate=false,announce=true,persist=true}={}) {
    selected=Math.max(0,Math.min(crises.length-1,index));
    const c=crises[selected];
    $('crisis-detail').innerHTML=`<div class="detail-identity"><p class="eyebrow">${String(selected+1).padStart(2,'0')} / 16 · ${typeLabel(c)}</p><div class="detail-year">${c.year}</div><h3 id="detail-title" tabindex="-1">${esc(c.title)}</h3><p class="detail-teaser">${esc(c.teaser)}</p><dl class="detail-meta"><div><dt>Period</dt><dd>${esc(c.period)}</dd></div><div><dt>Location</dt><dd>${esc(c.region)}</dd></div><div><dt>Principal theme</dt><dd>${esc(c.category)}</dd></div></dl></div><div class="detail-body"><div class="detail-steps">${steps.map(([key,title],i)=>`<section class="detail-step"><span class="step-number">0${i+1}</span><div><h4>${title}</h4><p>${esc(c[key])}</p></div></section>`).join('')}</div><p class="nuance"><strong>Historical note.</strong> ${esc(c.nuance)}</p><div class="sources"><p>SOURCES</p>${sourceLinks(c)}</div><div class="detail-actions"><button type="button" id="compare-current">Compare this crisis ↗</button><button type="button" id="copy-link">Copy a link to this crisis ↗</button></div></div>`;
    document.querySelectorAll('.year-button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.index)===selected)));
    $('year-range').value=selected;
    $('year-range').setAttribute('aria-valuetext',`${c.year}: ${c.title}`);
    $('previous').disabled=selected===0;
    $('next').disabled=selected===crises.length-1;
    $('position').textContent=`${String(selected+1).padStart(2,'0')} / 16 CRISES`;
    if(announce)$('selection-status').textContent=`Selected ${c.year}: ${c.title}. ${typeLabel(c).toLowerCase()}.`;
    if(persist)updateUrl();
    revealSelectedYear();
    if(navigate){scrollTo('explore');$('detail-title').focus({preventScroll:true});}
  }
  function revealSelectedYear(){
    const timeline=$('timeline');
    const current=timeline.querySelector(`[data-index="${selected}"]`);
    const outer=timeline.getBoundingClientRect(),inner=current.getBoundingClientRect();
    if(inner.left<outer.left || inner.right>outer.right)timeline.scrollLeft+=inner.left-outer.left-outer.width/2+inner.width/2;
  }
  new ResizeObserver(revealSelectedYear).observe($('timeline'));
  $('timeline').addEventListener('click',e=>{const button=e.target.closest('[data-index]');if(button)select(Number(button.dataset.index));});
  $('year-range').addEventListener('input',e=>select(Number(e.target.value)));
  $('previous').addEventListener('click',()=>select(selected-1));
  $('next').addEventListener('click',()=>select(selected+1));
  $('crisis-detail').addEventListener('click',async e=>{
    if(e.target.id==='compare-current'){
      $('compare-a').value=crises[selected].year;
      if($('compare-b').value===$('compare-a').value)$('compare-b').value=crises[selected===7?15:7].year;
      renderComparison();updateUrl();scrollTo('compare');$('compare-a').focus({preventScroll:true});
    }
    if(e.target.id==='copy-link'){
      const button=e.target;const url=new URL(location.href);url.hash='explore';
      try {await navigator.clipboard.writeText(url.href);button.textContent='Link copied ✓';}
      catch {button.textContent='Copy this page’s address from your browser';}
    }
  });
  function renderArchive(){
    const q=$('search').value.trim().toLocaleLowerCase();
    const matches=crises.map((c,index)=>({c,index})).filter(({c})=>(filter==='All'||c.category===filter)&&[c.year,c.title,c.region,c.period,c.category,c.teaser,c.trigger,c.transmission,c.aftermath,c.nuance].join(' ').toLocaleLowerCase().includes(q));
    $('crisis-list').innerHTML=matches.map(({c,index})=>`<a href="?year=${c.year}#explore" class="crisis-row" data-index="${index}" aria-label="Explore ${c.year}: ${esc(c.title)}"><span class="row-year">${c.year}</span><span class="row-copy"><h3>${esc(c.title)}</h3><p>${esc(c.teaser)}</p><span class="row-meta">${esc(c.category.toUpperCase())}${c.year===2008?' · IMPLIED IN THE FILM':''}</span></span><span class="row-arrow" aria-hidden="true">↗</span></a>`).join('');
    $('results-count').textContent=`${matches.length} OF 16 CRISES${filter==='All'?'':' · '+filter.toUpperCase()}${q?' · SEARCH RESULTS':''}`;
    $('no-results').hidden=matches.length!==0;
  }
  document.querySelector('.filters').addEventListener('click',e=>{const b=e.target.closest('[data-filter]');if(!b)return;filter=b.dataset.filter;document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderArchive();});
  $('search').addEventListener('input',renderArchive);
  $('reset-search').addEventListener('click',()=>{$('search').value='';filter='All';document.querySelectorAll('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.filter==='All')));renderArchive();$('search').focus();});
  $('crisis-list').addEventListener('click',e=>{const b=e.target.closest('[data-index]');if(b && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey){e.preventDefault();select(Number(b.dataset.index),{navigate:true});}});
  const options=crises.map(c=>`<option value="${c.year}">${c.year} — ${esc(c.title)}</option>`).join('');
  $('compare-a').innerHTML=options;$('compare-b').innerHTML=options;
  const params=new URLSearchParams(location.search);
  const validYear=value=>crises.some(c=>String(c.year)===value);
  $('compare-a').value=validYear(params.get('a'))?params.get('a'):'1907';
  $('compare-b').value=validYear(params.get('b'))?params.get('b'):'2008';
  function renderComparison(){
    const a=crises.find(c=>c.year===Number($('compare-a').value));
    const b=crises.find(c=>c.year===Number($('compare-b').value));
    $('compare-summary').textContent=a.year===b.year?'You’ve selected the same crisis twice. Choose a different year to compare two episodes.':`${a.year} and ${b.year} · ${Math.abs(a.year-b.year)} years apart · ${a.category===b.category?a.category:a.category+' / '+b.category}`;
    const rows=[['period','When & where'],...steps,['nuance','Historical note'],['sources','Sources']];
    $('comparison-table').innerHTML=`<div class="compare-grid">${rows.map(([key,title])=>[a,b].map(c=>`<section class="compare-cell"><h3>${title}</h3><span class="compare-crisis-name">${c.year} · ${esc(c.title)}</span>${key==='sources'?sourceLinks(c):`<p>${esc(key==='period'?`${c.period} · ${c.region}`:c[key])}</p>`}</section>`).join('')).join('')}</div>`;
  }
  ['compare-a','compare-b'].forEach(id=>$(id).addEventListener('change',()=>{renderComparison();updateUrl();}));
  const initial=crises.findIndex(c=>String(c.year)===params.get('year'));
  select(initial<0?15:initial,{announce:false,persist:false});renderArchive();renderComparison();
})();
