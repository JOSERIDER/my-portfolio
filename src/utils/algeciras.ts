import { getTimes } from 'suncalc'

const timeZone = 'Europe/Madrid'
export const localClock = new Intl.DateTimeFormat('en-GB', {
  timeZone,
  hour: '2-digit',
  minute: '2-digit',
})

// Use noon UTC on the Spanish calendar date even when the visitor is overseas.
export function solarTimes(now: Date) {
  const day = new Intl.DateTimeFormat('sv-SE', { timeZone }).format(now)
  return getTimes(new Date(day + 'T12:00:00Z'), 36.14, -5.45)
}
