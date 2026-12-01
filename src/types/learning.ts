export type LearningEntry = {
  enrolled: boolean
  lessons: string[]
  watchedVideos?: string[]
  score?: number
  certifiedAt?: string
}

export type LearningProgress = Record<string, LearningEntry>

export type LessonLabKind = 'circuit' | 'matrix' | 'architecture'

export type ContentBlock =
  | { id: string; kind: 'theory'; title?: string; text: string }
  | { id: string; kind: 'video'; title: string; url: string }
  | { id: string; kind: 'choice'; prompt: string; options: string[]; answer: number; explanation?: string }
  | { id: string; kind: 'text'; prompt: string }

export type ContentBlockKind = ContentBlock['kind']

export type LessonSublesson = {
  id: string
  title: string
  content: string
  blocks?: ContentBlock[]
}

export type LessonExerciseCheck = {
  id: string
  question: string
  options: string[]
  correctIndex: number
  explanation: string
}

export type Lesson = {
  id: string
  title: string
  summary: string
  minutes: number
  videoTitle?: string
  videoUrl?: string
  videoDuration?: string
  reading: string[]
  sublessons?: LessonSublesson[]
  exercise: string
  exercises?: LessonExerciseCheck[]
  formulaOrCode?: string
  keySteps?: string[]
  labKind?: LessonLabKind
  labGoal?: string
  labHint?: string
  blocks?: ContentBlock[]
}

export type Question = {
  prompt: string
  options: string[]
  answer: number
  explanation: string
}

export type CourseMaterial = {
  lessons: Lesson[]
  questions: Question[]
}
