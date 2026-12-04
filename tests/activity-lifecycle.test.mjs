import assert from 'node:assert/strict'
import { test } from 'node:test'
import { activityDeadline, guideMimeTypes, hasValidActivityDates, isGuideDocument } from '../src/features/activities/activityDetails.ts'

test('closing date cannot precede the due date or use an invalid calendar date', () => {
  assert.equal(hasValidActivityDates('2026-12-05', '2026-12-04'), false)
  assert.equal(hasValidActivityDates('2026-12-05', '2026-12-05'), true)
  assert.equal(hasValidActivityDates('2026-12-05', '2026-12-08'), true)
  assert.equal(hasValidActivityDates('2026-12-05', '2026-12-32'), false)
  assert.equal(hasValidActivityDates('2026-02-29'), false)
  assert.equal(hasValidActivityDates('2026-12-05'), true)
})

test('due date and closing date are inclusive, and old activities keep accepting late submissions', () => {
  const activity = { due: '2026-12-05', closesOn: '2026-12-08' }
  assert.equal(activityDeadline(activity, '2026-12-05'), 'open')
  assert.equal(activityDeadline(activity, '2026-12-08'), 'late')
  assert.equal(activityDeadline(activity, '2026-12-09'), 'closed')
  assert.equal(activityDeadline({ due: activity.due }, '2026-12-09'), 'late')
})

test('only the supported document MIME types are accepted for activity guides', () => {
  assert.ok(guideMimeTypes.includes('application/pdf'))
  assert.ok(guideMimeTypes.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document'))
  assert.ok(guideMimeTypes.includes('text/plain'))
  assert.ok(!guideMimeTypes.includes('text/html'))
  assert.ok(!guideMimeTypes.includes('image/svg+xml'))
  assert.equal(isGuideDocument('Guía.PDF', 'application/pdf'), true)
  assert.equal(isGuideDocument('guia.pdf.exe', 'application/pdf'), false)
  assert.equal(isGuideDocument('guia.docx', 'text/plain'), false)
})
