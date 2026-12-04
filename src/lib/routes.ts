import type { SchoolType } from '../types'

export function schoolTypeForCourse(course?: string | null): SchoolType {
  return course === 'keyboard' || course === 'guitar' || course === 'kirar'
    ? 'music'
    : 'computer'
}

export function studentDetailPath(studentId: string, course?: string | null): string {
  return `/school/${schoolTypeForCourse(course)}/students/${studentId}`
}
