// Keep a small local bookmark, never an in-progress answer or test.
export function rememberPlace(place) {
  try { localStorage.setItem('study:place', JSON.stringify(place)) } catch { /* storage unavailable */ }
}

export function readPlace() {
  try {
    const place = JSON.parse(localStorage.getItem('study:place'))
    if (place?.course) return place
    const lesson = Number(localStorage.getItem('sm:last'))
    if (Number.isInteger(lesson) && lesson >= 1 && lesson <= 7) {
      return { course: 'structural-mechanics', lesson }
    }
  } catch { /* storage unavailable */ }
  return null
}
