// Notices that the computer can't keep up. Give it the time of every frame, it answers after a second: true for slow ones, null before that.
export function slowFrames(limit = 24) {
  let last = 0
  let total = 0
  let count = 0
  return (now) => {
    const passed = now - last
    last = now
    // A hidden tab makes no frames, that is not slowness.
    if (passed > 400) return null
    total += passed
    count++
    if (total < 1000) return null
    const slow = total / count > limit
    total = count = 0
    return slow
  }
}
