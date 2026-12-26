// Register pure functions here. Return an integer bid or null to pass.
function relayV2({size, ceiling, capacity, left, cost}) {
  const premium = ceiling - cost
  const reserve = Math.min(5, Math.ceil(left / Math.max(1, capacity)))
  if (left > 4 && premium < size * reserve) return null
  return cost + Math.ceil(premium * (capacity > left ? .35 : .62))
}

const bots = {
  'Relay V1': ({cost, ceiling}) => cost + Math.ceil((ceiling-cost)*.52),
  'Relay V2': relayV2,
  'Blitz': ({cost, size}) => cost + size + 1,
  'Vault': ({ceiling}) => ceiling - 1,
  'Dice': ({cost, ceiling, roll}) => cost + 1 + Math.floor(roll * (ceiling-cost)),
  'Finch': ({size, cost, left}) => size > 2 && left > 6 ? null : cost + 5
}
