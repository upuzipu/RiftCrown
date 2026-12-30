// Notices that the computer can't keep up. Give it the time of every frame, it answers after a second: true for slow ones, null before that.
export function slowFrames(limit = 24) {
  let last = null
  let long = false
  let total = 0
  let count = 0
  return (now) => {
    const passed = last === null ? 0 : now - last
    last = now
    // One long gap is a tab that was hidden, two in a row are a very slow computer.
    const hidden = passed > 400 && !long
    long = passed > 400
    if (!passed || hidden) return null
    total += passed
    count++
    if (total < 1000) return null
    const slow = total / count > limit
    total = count = 0
    return slow
  }
}
