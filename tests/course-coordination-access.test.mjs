import assert from 'node:assert/strict'
import { test } from 'node:test'
import { coordinationCourseRoster, courseDetailCapabilities } from '../src/features/learning/courseDetailAccess.ts'

test('coordination can edit evaluations but only the demo enables lesson and attendance writes', () => {
  assert.deepEqual(courseDetailCapabilities('coordinator', false, false), { evaluation: true, lessons: false, attendance: false })
  assert.deepEqual(courseDetailCapabilities('coordinator', false, true), { evaluation: true, lessons: true, attendance: true })
})

test('administrator and assigned teacher retain editing; students and other teachers do not gain it', () => {
  const canEdit = { evaluation: true, lessons: true, attendance: true }
  const cannotEdit = { evaluation: false, lessons: false, attendance: false }
  assert.deepEqual(courseDetailCapabilities('admin', false, false), canEdit)
  assert.deepEqual(courseDetailCapabilities('teacher', true, false), canEdit)
  assert.deepEqual(courseDetailCapabilities('teacher', false, true), cannotEdit)
  assert.deepEqual(courseDetailCapabilities('student', true, true), cannotEdit)
  assert.deepEqual(courseDetailCapabilities(undefined, false, false), cannotEdit)
})

test('coordination attendance uses exact enrollment IDs and never fills from the block or directory', () => {
  const students = [{ id: 'student', group: 'A' }, { id: 'other', group: 'A' }, { id: 'different', group: 'B' }]
  const progress = { C1: { enrolled: true } }
  const workspace = { students, progress, courseRoster: { C1: ['different'], C2: [] } }
  assert.deepEqual(coordinationCourseRoster(workspace, 'C1', false), [students[2]])
  assert.deepEqual(coordinationCourseRoster(workspace, 'C2', true), [])
  assert.deepEqual(coordinationCourseRoster({ students, progress }, 'C1', true), [students[0]])
  assert.deepEqual(coordinationCourseRoster({ students, progress }, 'C1', false), [])
})
