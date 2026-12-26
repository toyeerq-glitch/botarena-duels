function exportDuelLog(log) {
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([JSON.stringify(log,null,2)],{type:'application/json'}))
  link.download = 'botarena-'+log.seed+'-'+logHash(log)+'.json'
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href),1000)
}

function importDuelLog(text) {
  const log = JSON.parse(text)
  const {names,seed} = log
  if (!Array.isArray(names) || names.length !== 2 || !names.every(n => typeof n === 'string' && Object.hasOwn(bots,n))
      || !Number.isInteger(seed) || seed < 0 || seed > 4294967295) throw Error()
  const expected = playBothSeats(seed,...names)
  if (!sameFields(expected, log)) throw Error()
  return expected
}

function sameFields(expected, actual) {
  if (expected === actual) return true
  if (!expected || !actual || typeof expected !== 'object' || typeof actual !== 'object') return false
  if (Array.isArray(expected) !== Array.isArray(actual)) return false
  const keys = Object.keys(expected)
  return keys.length === Object.keys(actual).length &&
    keys.every(key => Object.hasOwn(actual,key) && sameFields(expected[key],actual[key]))
}

function logHash(log) {
  let h = 2166136261
  for (const byte of new TextEncoder().encode(JSON.stringify(log))) h = Math.imul(h ^ byte,16777619)
  return (h >>> 0).toString(16).padStart(8,'0').toUpperCase()
}
