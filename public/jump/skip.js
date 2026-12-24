// Timing and movement in drawing coordinates. Positive y is above the grass.
;(function (root, build) {
  if (typeof module === 'object' && module.exports) module.exports = build()
  else root.Skipping = build()
})(typeof window === 'undefined' ? globalThis : window, function () {
  'use strict'
  const hz = 120, dt = 1 / hz
  const laps = [
    [306, 300, 294],           // 2.55 s per turn at the start
    [276, 268, 260, 252],
    [234, 226, 218, 210, 202]
  ]
  const cueLead = [67, 63, 59]
  const clearance = [16, 27, 38]
  const grace = [9, 7, 6]
  const rises = [390, 403, 415, 430, 408, 447, 419, 459, 438, 474, 445, 470]
  const bound = x => Math.max(-135, Math.min(135, x))

  function create() {
    const s = {
      time: 0, phase: 0, period: 0, cue: false, x: 0, vx: 0, height: 0, vy: 0,
      round: 0, count: 0, goal: laps[0].length, total: 0, combo: 0, score: 0,
      stars: 0, star: null, done: false
    }
    const events = []
    let ticks = 0, remainder = 0, frame = 0, duration, judged, turn = 0
    let held = false, boost = 0, readyAt = 0, target = 0
    const decay = Math.exp(-16 * dt)

    function beginTurn() {
      frame = 0
      s.phase = 0
      judged = false
      duration = laps[s.round][s.count]
      s.period = duration / hz
      s.star = {x: (turn++ % 2 ? -1 : 1) * (96 + (s.total % 3) * 7), height: rises[s.total]}
    }

    function press() {
      if (s.done || held) return
      held = true
      // A flurry of taps is one gesture. A short rest re-arms takeoff.
      if (s.height > 0 || ticks < readyAt || s.count === s.goal) {
        readyAt = Math.max(readyAt, ticks + 22)
        s.cue = false
        return
      }
      s.height = 1
      s.vy = 880
      s.cue = false
      boost = 36
      events.push('jump')
    }
    function release() {
      held = false
      boost = 0 // A second tap in midair can't restore lost lift.
    }
    function move(x) {
      if (!s.done && Number.isFinite(x)) target = bound(x)
    }

    function movePlayer() {
      // Exact critically damped spring response, including direction reversals.
      const offset = s.x - target, slope = s.vx + 16 * offset
      s.x = bound(target + (offset + slope * dt) * decay)
      s.vx = (s.vx - 16 * slope * dt) * decay
      if (!s.height) return
      const g = boost ? 1500 : 2790
      if (boost) boost--
      s.height += (s.vy - .5 * g * dt) * dt
      s.vy -= g * dt
      if (s.height <= 0) {
        s.height = s.vy = 0
        readyAt = Math.max(readyAt, ticks + 16)
        events.push('land')
      }
    }

    function judge(late) {
      if (judged || late < 0) return
      if (s.height >= clearance[s.round]) {
        const perfect = Math.abs(s.vy) < 240
        s.combo++
        s.count++
        s.total++
        s.score += 10 + Math.min(5, s.combo - 1) + (perfect ? 5 : 0)
        events.push(perfect ? 'perfect' : 'pass')
      } else if (late >= grace[s.round]) {
        s.combo = 0
        events.push('miss')
      } else return
      judged = true
    }

    function tick() {
      ticks++
      s.time = ticks / hz
      frame++
      s.phase = frame / duration
      movePlayer()
      const late = frame - duration / 2
      if (s.star && Math.abs(s.x - s.star.x) < 48 && s.height + 284 >= s.star.height) {
        s.stars++
        s.score += 8
        s.star = null
        events.push('star')
      }
      if (s.phase >= .76) s.star = null
      judge(late)
      s.cue = late >= -cueLead[s.round] && late < 0 && !s.height && !held && ticks >= readyAt
      if (frame < duration) return
      // Keep the completed counter visible until the rope returns overhead.
      if (s.count === s.goal) {
        if (s.round === laps.length - 1) {
          s.done = true
          s.phase = s.vx = s.height = s.vy = 0
          events.push('finish')
          return
        }
        s.round++
        s.count = 0
        s.goal = laps[s.round].length
        events.push('next')
      }
      beginTurn()
    }

    function step(seconds) {
      if (Number.isFinite(seconds) && seconds > 0 && !s.done) {
        remainder += Math.min(seconds, 60) * hz
        while (remainder >= 1 - 1e-9 && !s.done) {
          remainder--
          tick()
        }
      }
      return s
    }
    beginTurn()
    return {step, press, release, move, get state() { return s }, drain: () => events.splice(0)}
  }
  return {create}
})
