const pages = ['Arena','Replay','Leaderboard','Compare','Developer']
const main = document.querySelector('main')
const nav = document.querySelector('nav')
const names = Object.keys(bots)
let page = 0, log = playBothSeats(4821,'Relay V2','Dice'), pos = 0, timer, speed = 1
let leagueSeed = log.seed, compareSeed = log.seed, versions = names.slice(0,2)
let league, tests
const pad = n => String(n).padStart(2,'0')
const delta = n => n > 0 ? '+'+n : String(n)
const tone = i => i === 0 ? 'a' : i === 1 ? 'b' : 'neutral'
const btn = (action,text,cls='') => '<button class="'+cls+'" data-do="'+action+'">'+text+'</button>'
const label = (key,value) => '<div><small>'+key+'</small><strong>'+value+'</strong></div>'
const seedBox = seed => '<label>Seed <input type="number" name="seed" min="0" max="4294967295" required value="'+seed+'"></label>'
function picker(title,key,value) {
  return '<label>'+title+' <select name="'+key+'">'+names.map(n =>
    '<option '+(value===n?'selected':'')+'>'+n+'</option>').join('')+'</select></label>'
}
function robot(i) {
  return '<svg class="robot" viewBox="0 0 120 100" aria-hidden="true" fill="currentColor">'+
    '<path d="M9 96V78l14-12h74l14 12v18H82v-9H38v9z"/>'+
    '<path fill="#101725" d="M25 68h70L79 99H41z"/><path d="M46 78h28l-7 12H53z"/>'+
    (i ? '<path d="M17 35L5 4l36 17h38l36-17-12 31z"/>' :
    '<path d="M56 24V8h8v16z"/><circle cx="60" cy="8" r="7"/><rect x="11" y="34" width="98" height="24" rx="6"/>')+
    '<rect x="18" y="17" width="84" height="55" rx="'+(i?9:22)+'" stroke="#101725" stroke-width="4"/>'+
    '<rect x="28" y="29" width="64" height="32" rx="13" fill="#101725"/>'+
    (i ? '<path d="M37 36l18 7v7H41zm46 0-18 7v7h14z"/>' :
    '<rect x="42" y="37" width="9" height="16" rx="4"/><rect x="69" y="37" width="9" height="16" rx="4"/>')+
    '<path fill="white" opacity=".45" d="M38 21h43l4 4H34zM11 80l12-11h9L20 80z"/></svg>'
}
function player(i,s) {
  const bid = s?.bids[i], cap = s?.capacity[i] ?? 24, won = s?.winner === i
  return '<article class="player '+tone(i)+'"><div class="row">'+robot(i)+
    '<div><small>BOT '+('AB'[i])+'　/　SEAT '+(bid?.seat ?? i+1)+'</small><h2>'+log.names[i]+'</h2></div></div>'+
    '<div class="row space score"><div><small>Total points</small><b>'+(s?.totals[i] ?? 0)+'</b>'+
    (won?'<em>+'+s.gain+'</em>':'')+'</div>'+label('Leg '+(s?.leg||1),s?.scores[i]??0)+'</div>'+
    '<div class="row space"><small>Capacity left</small><b>'+(won?bid.capacity+' → ':'')+cap+' / 24</b></div>'+
    '<div class="meter">'+Array.from({length:24},(_,k)=>'<i class="'+(k<cap?'lit':won&&k<bid.capacity?'spent':'')+'"></i>').join('')+'</div>'+
    '<div class="row space bid">'+label('Sealed bid',bid ? bid.bid ?? 'Pass' : '—')+
    '<b>'+(won?'✓ WON ORDER':bid?.reason === 'Valid'?(bid.bid===s.bids[1-i].bid?'Lost tie · Seat 2':'Higher bid'):bid?.reason || 'Ready')+'</b></div></article>'
}
function ticket(s) {
  return '<article class="ticket"><small>Delivery order　/　'+pad(s?.order||0)+' of 30</small>'+
    '<div class="row parcel"><svg width="64" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="4"><path d="M4 17L32 3l28 14v30L32 61 4 47zM4 17l28 14 28-14M32 31v30M18 10l28 14v12"/></svg><b>'+(s?.size??'–')+'</b> units</div>'+
    '<div class="row space">'+label('Cost × 3',s?.cost??'–')+label('Ceiling',s?.ceiling??'–')+'</div>'+
    '<div class="verdict"><small>'+(s?.why||'Sealed bids')+'</small><h2>'+
    (!s?'Ready to bid':s.winner===null?'Unclaimed':log.names[s.winner]+' wins')+'</h2>'+
    (s && s.winner!==null?s.bids[s.winner].bid+' − '+s.cost+' = +'+s.gain+' pts':s?'No points awarded':'Press Play or Next')+'</div></article>'
}
function arena() {
  const s = log.steps[pos-1]
  const result = log.winner === null?'Draw':log.names[log.winner]+' wins'
  const head = page===1?'<div class="row space stamp">'+label('Seed',log.seed)+label('Log hash',logHash(log))+
    '<div><small>Final · '+result+'</small><strong>'+log.totals.join(' : ')+'</strong></div>'+btn('export','↓ Export JSON')+'</div>':
    '<div class="row space"><h1>Delivery duel</h1><div class="row signature">'+label('Seed',log.seed)+label('Log hash',logHash(log))+'</div></div>'
  return '<form class="row">'+picker('Bot A','x',log.names[0])+picker('Bot B','y',log.names[1])+seedBox(log.seed)+
    '<button class="primary">'+(page?'Open replay':'New duel')+'</button>'+btn('replay',page?'Back to arena':'View replay')+'</form>'+head+
    '<div class="row space rules"><b class="tag">'+(pos===60?result:timer?'● PLAYING':pos?'Ⅱ PAUSED':'● READY')+'</b>'+
    '<b>LEG '+(s?.leg||1)+' / 2　 ·　 '+(pos>30?'Seats swapped':'Opening seats')+'</b>'+
    '<span>Lowest valid bid wins　 /　 Ties → Seat 1　 /　 Cost &lt; bid ≤ ceiling</span></div>'+
    '<section class="cards">'+player(0,s)+ticket(s)+player(1,s)+'</section>'+
    '<section class="track">'+[0,1].map(k=>'<div class="line"><small>'+(k?'L2 · SWAP':'L1 · FIRST')+'</small>'+
      log.steps.slice(k*30,k*30+30).map((t,i)=>{
        const p=k*30+i+1
        return btn('jump-'+p,pad(i+1),(p===pos?'current ':'')+(page||p<=pos?tone(t.winner):'future'))
      }).join('')+'</div>').join('')+
    '<div class="row space controls"><b>'+pad(pos)+' / 60</b><div class="row">'+btn('start','↤ Reset')+btn('prev','◀ Back')+
    btn('play',timer?'Ⅱ Pause':pos===60?'↻ Play':'▶ Play','primary')+btn('next','Next ▶')+btn('end','End ↦')+'</div>'+
    btn('speed',speed+'× speed')+'</div></section>'+
    '<footer>24 units reset each leg　 •　 Same 30 orders, reversed seats　 •　 Higher combined score wins　 •　 Equal totals draw</footer>'+
    (page?'<div class="row space audit"><b>Step audit</b>'+log.names.map((name,i)=>name+'　'+
      (s?s.totals[i]-(i===s.winner?s.gain:0):0)+' → '+(s?.totals[i]??0)+' pts').join('　 /　 ')+
      '<small>← → Step　 Space Play</small></div>':'')
}
function table(head,rows) {
  return '<table><thead><tr>'+head.split('|').map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+
    rows.map(row=>'<tr>'+row.map(v=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</tbody></table>'
}
function leaderboard() {
  league = roundRobin(leagueSeed)
  const {rows,games} = league
  return '<div class="row space"><h1>Leaderboard</h1><form class="row">'+seedBox(leagueSeed)+'<button class="primary">Run league</button></form></div>'+
    '<section class="row space summary">'+label('Leader',rows[0].name)+label('Duels',games.length)+label('Legs',games.length*2)+label('Seed',leagueSeed)+'</section>'+
    '<p>Round robin　 /　 Both seats per pair　 /　 Win +3　 Draw +1　 Loss +0　 /　 Ties ranked by average score</p>'+
    table('Rank|Bot|Played|Wins|Draws|Losses|Avg score|League pts',rows.map((r,i)=>[
      pad(i+1),r.name,r.w+r.d+r.l,r.w,r.d,r.l,(r.sum/(rows.length-1)).toFixed(1),
      '<div class="bar" style="--w:'+r.pts*100/(3*(rows.length-1))+'%">'+r.pts+'</div>']))+
    '<h2>Match archive</h2>'+table('Bot A|Bot B|Final|Winner|Log hash|',games.map((g,i)=>[...g.names,g.totals.join(' : '),g.names[g.winner]??'Draw',logHash(g),btn('match-'+i,'Replay →')]))
}
function compare() {
  tests = compareVersions(compareSeed,...versions)
  const sum = j => tests.reduce((n,t)=>n+t.games[j].totals[0],0)
  const changes = tests.flatMap((t,k)=>t.changes.map(i=>{
    const [x,y]=t.games.map(g=>g.steps[i])
    const outcome = s => s.winner===null?'None':(s.winner?t.rival:'Bot')+' +'+s.gain
    return [t.rival,t.seed,'L'+x.leg+' / '+pad(x.order),outcome(x),outcome(y),
      btn('inspect-'+k+'-0-'+i,'X ↗')+' '+btn('inspect-'+k+'-1-'+i,'Y ↗')]
  }))
  return '<div class="row space"><h1>Compare versions</h1><form class="row">'+picker('X','x',versions[0])+picker('Y','y',versions[1])+seedBox(compareSeed)+'<button class="primary">Compare</button></form></div>'+
    '<section class="row space summary">'+label('X · '+versions[0],sum(0))+label('Y · '+versions[1],sum(1))+label('Δ points',delta(sum(1)-sum(0)))+label('Changed orders',changes.length)+'</section>'+
    '<p>3 shared opponents × 3 identical seeds × both seats　 /　 Scores include both legs　 /　 Δ = Y − X</p>'+
    table('Opponent|Seeds|X points|Y points|Δ points|Changes',[0,3,6].map(k=>{
      const set=tests.slice(k,k+3)
      const total=j=>set.reduce((n,t)=>n+t.games[j].totals[0],0)
      return [set[0].rival,set.map(t=>t.seed).join(' · '),total(0),total(1),delta(total(1)-total(0)),set.flatMap(t=>t.changes).length]
    }))+'<h2>Changed orders</h2><p>Winner or points changed. Open either version at the exact step.</p>'+
    (changes.length?table('Opponent|Seed|Leg / order|X result|Y result|Replay',changes):'<p>All 540 order outcomes match.</p>')
}
function developer() {
  return '<h1>Developer</h1><div class="dev"><article><h2>Register a bot</h2><p>Add a unique key to the bots object in game/bots.js and reload. Use a pure function returning an integer or null to pass.</p>'+
    '<pre>Nova: ({ size, ceiling, cost,\n         capacity, left, roll }) => {\n  if (capacity &lt; size) return null\n  const price = cost + (left > 6 ? 4 : 1)\n  return price ≤ ceiling ? price : null\n}</pre>'.replace('≤','&lt;=')+
    '<p>Cost is 3 × size. Left includes this order. Roll is a seeded fraction in [0, 1). Both bots decide independently from frozen inputs. No clock, mutable memory or Math.random().</p></article>'+
    '<article><h2>Duel log</h2><p>'+log.names.join(' vs ')+' · Seed '+log.seed+' · '+logHash(log)+'</p>'+
    btn('export','↓ Export full JSON','primary')+'<p>Import a complete 60-step log. Every field is checked against a fresh run with the installed bots.</p><input type="file" accept=".json" id="file"><p role="status"></p>'+
    '<details><summary>Inspect raw log</summary><pre>'+JSON.stringify(log,null,2)+'</pre></details></article></div>'
}
function render() {
  nav.innerHTML = pages.map((p,i)=>btn('tab-'+i,p,page===i?'active':'')).join('')
  main.innerHTML = [arena,arena,leaderboard,compare,developer][page]()
  main.querySelectorAll('[data-do]').forEach(b=>b.type='button')
}
function stop() { clearInterval(timer); timer = null }
function run() {
  timer = setInterval(()=>{ pos++; if (pos===60) stop(); render() },1500/speed)
}
// Preserve edits when a running duel is about to repaint its controls.
main.addEventListener('focusin',e=>{
  if (timer && e.target.matches('input,select')) {
    stop()
    main.querySelector('[data-do=play]').textContent='▶ Play'
    main.querySelector('.rules .tag').textContent='Ⅱ PAUSED'
  }
})
document.addEventListener('keydown',e=>{
  if (page>1 || e.altKey || e.metaKey || e.ctrlKey || e.target.matches('input,select,button')) return
  const action = {ArrowLeft:'prev',ArrowRight:'next',Home:'start',End:'end',' ':'play'}[e.key]
  if (!action) return
  e.preventDefault()
  main.querySelector('[data-do='+action+']').click()
})
function openReplay(game,step=1) {
  log=game; pos=step; page=1; window.scrollTo(0,0)
}
document.addEventListener('click',e=>{
  const cmd = e.target.dataset.do
  if (!cmd) return
  if (cmd==='export') return exportDuelLog(log)
  const [action,k,j,i] = cmd.split('-')
  const playing = !!timer
  stop()
  switch(action) {
    case 'tab': page=+k; if(page===1 && !pos) pos=1; break
    case 'replay': page=1-page; if(page && !pos) pos=1; break
    case 'jump': pos=+k; break
    case 'start': pos=0; break
    case 'end': pos=60; break
    case 'prev': pos=Math.max(0,pos-1); break
    case 'next': pos=Math.min(60,pos+1); break
    case 'play': if (!playing) { if(pos===60) pos=0; run() } break
    case 'speed': speed=speed===4?1:speed*2; if(playing) run(); break
    case 'match': openReplay(league.games[k]); break
    case 'inspect': openReplay(tests[k].games[j],+i+1); break
  }
  render()
})
main.onsubmit=e=>{
  e.preventDefault()
  const {x,y,seed} = Object.fromEntries(new FormData(e.target))
  stop()
  if(page<2) { log=playBothSeats(+seed,x,y); pos=page }
  if(page===2) leagueSeed=+seed
  if(page===3) { compareSeed=+seed; versions=[x,y] }
  render()
}
main.onchange=async e=>{
  if(e.target.id!=='file' || !e.target.files.length) return
  const status = main.querySelector('[role=status]')
  try {
    const game = importDuelLog(await e.target.files[0].text())
    if(status.isConnected) { openReplay(game); render() }
  } catch { status.textContent='Rejected. Check JSON, bot versions and all step values.' }
}
render()
