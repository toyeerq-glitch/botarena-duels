function playBothSeats(seed, a, b) {
  const names = [a,b]
  const rng = stream(seed)
  const orders = Array.from({length:30}, () => ({
    size:1 + Math.floor(rng()*5), ceiling:8 + Math.floor(rng()*21), roll:rng()
  }))
  const totals = [0,0], steps = []
  for (const first of [0,1]) {
    const remaining = [24,24], legScore = [0,0]
    orders.forEach(({size, ceiling, roll}, i) => {
      const cost = size * 3
      const bids = names.map((name, j) => {
        const capacity = remaining[j]
        const state = {size, ceiling, cost, capacity, left:30-i, roll}
        let bid
        try { bid = bots[name](Object.freeze(state)) } catch { bid = undefined }
        const reason = capacity < size ? 'Insufficient capacity'
          : ceiling <= cost ? 'No margin possible'
          : bid === null ? 'Passed'
          : !Number.isInteger(bid) ? 'Invalid integer'
          : bid <= cost ? 'At or below cost'
          : bid > ceiling ? 'Over ceiling' : 'Valid'
        return {seat:first === j ? 1 : 2, bid:Number.isInteger(bid) ? bid : null, capacity, reason}
      })
      const valid = [first,1-first].filter(j => bids[j].reason === 'Valid')
      valid.sort((x,y) => bids[x].bid - bids[y].bid)
      const winner = valid[0] ?? null
      const why = !valid.length ? 'No valid bid' : valid.length === 1 ? 'Only valid bid'
        : bids[0].bid === bids[1].bid ? 'Equal bids · Seat 1 priority' : 'Lowest valid bid'
      const gain = winner === null ? 0 : bids[winner].bid - cost
      if (winner !== null) {
        remaining[winner] -= size
        totals[winner] += gain
        legScore[winner] += gain
      }
      steps.push({leg:first+1, order:i+1, size, ceiling, cost, roll, bids, winner, why, gain,
        capacity:[...remaining], scores:[...legScore], totals:[...totals]})
    })
  }
  return {format:'BotArena/1', seed, names, steps, totals,
    winner:totals[0] === totals[1] ? null : Number(totals[1] > totals[0])}
}

function stream(seed) {
  let state = seed
  return () => {
    state = (Math.imul(state,1664525) + 1013904223) >>> 0
    return state / 4294967296
  }
}

function roundRobin(seed) {
  const roster = Object.keys(bots)
  const rows = roster.map(name => ({name,w:0,d:0,l:0,pts:0,sum:0}))
  const games = []
  rows.forEach((a,i) => rows.slice(i+1).forEach(b => {
    const game = playBothSeats(seed,a.name,b.name)
    games.push(game)
    ;[a,b].forEach((row,j) => {
      row.sum += game.totals[j]
      if (game.winner === null) { row.d++; row.pts++ }
      else if (game.winner === j) { row.w++; row.pts += 3 }
      else row.l++
    })
  }))
  return {games,rows:rows.sort((a,b) => b.pts-a.pts || b.sum-a.sum)}
}

function compareVersions(seed,x,y) {
  const rivals = Object.keys(bots).filter(n => n !== x && n !== y).slice(-3)
  return rivals.flatMap(rival => [seed,(seed+1)>>>0,(seed+2)>>>0].map(s => {
    const games = [x,y].map(v => playBothSeats(s,v,rival))
    const changes = games[0].steps.flatMap((before,i) => {
      const after = games[1].steps[i]
      return before.winner !== after.winner || before.gain !== after.gain ? [i] : []
    })
    return {games,changes,rival,seed:s}
  }))
}
