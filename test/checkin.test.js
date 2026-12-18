import test from 'node:test'
import assert from 'node:assert/strict'
import { parseCheckinTime, getCheckinsByDate, calcStreak } from '../src/utils.js'

const now = new Date(2024, 2, 12, 12, 30)

test('parses local midnight on leap day and rejects invalid dates and times', () => {
  assert.deepEqual(parseCheckinTime('2024-02-29', '00:00', now), new Date(2024, 1, 29))
  assert.equal(parseCheckinTime('2023-02-29', '12:00', now), null)
  assert.equal(parseCheckinTime('2024-02-29', '24:00', now), null)
  assert.equal(parseCheckinTime('2024-02-29', '', now), null)
})

test('allows the current minute and rejects later times and dates', () => {
  assert.deepEqual(parseCheckinTime('2024-03-12', '12:30', now), now)
  assert.equal(parseCheckinTime('2024-03-12', '12:31', now), null)
  assert.equal(parseCheckinTime('2024-03-13', '00:00', now), null)
})

test('backfilling a missing day bridges a month boundary without counting it twice', () => {
  const record = (day, time) => ({ timestamp: parseCheckinTime(day, time, now).toISOString() })
  const records = [record('2024-02-28', '23:59'), record('2024-03-01', '00:00')]
  assert.equal(calcStreak(records, []).longest, 1)
  records.push(record('2024-02-29', '00:00'), record('2024-02-29', '23:59'))
  assert.equal(getCheckinsByDate(records)['2024-02-29'].length, 2)
  assert.equal(calcStreak(records, []).longest, 3)
})

test('rejects a time skipped by daylight saving in Los Angeles', {
  skip: Intl.DateTimeFormat().resolvedOptions().timeZone !== 'America/Los_Angeles'
}, () => {
  assert.equal(parseCheckinTime('2024-03-10', '02:30', now), null)
})
