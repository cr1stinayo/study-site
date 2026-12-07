export function todayStr() {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function addDays(dateStr, days) {
  const base = new Date(`${dateStr}T00:00:00`)
  base.setDate(base.getDate() + days)
  const y = base.getFullYear()
  const m = String(base.getMonth() + 1).padStart(2, '0')
  const day = String(base.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function isCardDue(cardState, today = todayStr()) {
  if (!cardState || !cardState.due) return true
  return cardState.due <= today
}

/**
 * Simplified SM-2 algorithm (Plan 8.1)
 * grade: 'again' | 'hard' | 'good' | 'easy'
 * daysLeft: optional days until exam; if 0 <= daysLeft <= 7, cap interval at 2 days
 */
export function reviewCard(prevState, grade, daysLeft = null) {
  const state = prevState
    ? { ...prevState }
    : { interval: 0, ease: 2.5, due: todayStr(), reps: 0 }

  let interval = state.interval || 0
  let ease = state.ease || 2.5
  let reps = state.reps || 0

  if (grade === 'again') {
    interval = 0
    ease = Math.max(1.3, Number((ease - 0.2).toFixed(2)))
    reps = 0
  } else if (grade === 'hard') {
    interval = Math.max(1, Math.round((interval || 1) * 1.2))
    ease = Math.max(1.3, Number((ease - 0.15).toFixed(2)))
    reps += 1
  } else if (grade === 'good') {
    if (reps === 0) interval = 1
    else if (reps === 1) interval = 3
    else interval = Math.max(1, Math.round(interval * ease))
    reps += 1
  } else if (grade === 'easy') {
    if (reps === 0) interval = 3
    else interval = Math.max(2, Math.round(interval * ease * 1.3))
    ease = Number((ease + 0.15).toFixed(2))
    reps += 1
  }

  // Exam sprint cap: <= 7 days before exam, max interval is 2 days
  if (grade !== 'again' && daysLeft !== null && daysLeft >= 0 && daysLeft <= 7) {
    interval = Math.min(interval, 2)
  }

  const today = todayStr()
  const due = interval === 0 ? today : addDays(today, interval)

  return { interval, ease, due, reps }
}

export function previewIntervals(prevState, daysLeft = null) {
  return {
    again: '本轮重现',
    hard: `${reviewCard(prevState, 'hard', daysLeft).interval}天后`,
    good: `${reviewCard(prevState, 'good', daysLeft).interval}天后`,
    easy: `${reviewCard(prevState, 'easy', daysLeft).interval}天后`
  }
}
