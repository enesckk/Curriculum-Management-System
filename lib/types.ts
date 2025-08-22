// TypeScript türleri

export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun'

export interface TimeRange {
  start: string
  end: string
}

export interface DayTimeBand {
  day: Day
  range: TimeRange
}

export interface Room {
  room_id: string
  name: string
  capacity: number
  type: string
  building?: string
  campus?: string
  equipment?: string[]
  availability_days?: Day[]
  unavailable_windows?: any[]
}

export interface Instructor {
  instructor_id: string
  name: string
  department: string
  title?: 'Profesör' | 'Doçent' | 'Öğretim Üyesi' | 'Araştırma Görevlisi' | 'Asistan'
  email?: string
  availability?: {
    day: Day
    range: TimeRange
  }[]
  preferred_days?: Day[]
  preferred_timebands?: TimeRange[]
  max_hours_per_day?: number
  max_hours_per_week?: number
  avoid_timebands?: {
    start: string
    end: string
    hard?: boolean
  }[]
  eligible_departments?: string[] // Hocanın ders verebileceği bölümler
  eligible_programs?: string[] // Hocanın ders verebileceği programlar
}

export interface Course {
  course_id: string
  name: string
  department: string
  level?: string
  course_type?: string
  ects?: number
  is_laboratory?: boolean
  target_class?: string
  sections?: Section[]
  hours_per_week?: number
}

export interface Assignment {
  id: string
  course: {
    course_id: string
    name: string
    department: string
    hours_per_week: number
    course_type: string
    is_laboratory: boolean
    target_class: string
  }
  instructor: {
    instructor_id: string
    name: string
    email: string
    department: string
  }
  room: {
    room_id: string
    name: string
    capacity: number
    type: string
  }
  timeSlot: {
    day: string
    time: string
    slot: number
  }
  status: string
  priority: string
}

export interface Section {
  section_id: string
  expected_enrollment: number
  meetings_per_week: number
  duration_slots: number
  room_type_required?: string
  equipment_required?: string[]
  candidate_instructors?: string[]
  meeting_patterns?: string[]
}

export interface SubDepartment {
  id: string
  name: string
  classes: string[]
}

export interface Department {
  id: string
  name: string
  classes: string[]
  sub_departments?: SubDepartment[]
}

export interface Cohort {
  cohort_id: string
  name: string
  level: string
  size: number
  must_take_sections: string[]
}

export interface Term {
  term_id: string
  name: string
  start_date: string
  end_date: string
  time_grid: {
    days: Day[]
    day_start: string
    day_end: string
    slot_length_min: number
    break_windows?: TimeRange[]
  }
}

export interface Policies {
  buffer_between_meetings_min?: number
  travel_time_matrix?: {
    [key: string]: { minutes: number }
  }
}

export interface HardConstraints {
  no_overlap: boolean
  availability: boolean
  capacity: boolean
  cohort_no_conflict: boolean
  fixed_time: boolean
  fixed_room: boolean
}

export interface SoftConstraints {
  instructor_preference: number
  even_spread: number
  capacity_oversize_penalty: number
  max_consecutive_hours: number
}

export interface Setup {
  term: Term
  policies: Policies
  rooms: Room[]
  instructors: Instructor[]
  courses: Course[]
  departments: Department[]
  cohorts: Cohort[]
  hard: HardConstraints
  soft: SoftConstraints
}

export interface ScheduledMeeting {
  id: string
  course_id: string
  section_id: string
  instructor_id: string
  room_id: string
  day: Day
  start: string
  end: string
  duration_slots: number
  enrollment?: number
}

export interface ScheduleResult {
  institution: string
  academicYear: string
  semester: string
  generatedAt: string
  totalAssignments: number
  assignments: Assignment[]
  statistics: {
    departments: number
    instructors: number
    rooms: number
    laboratoryCourses: number
    theoreticalCourses: number
  }
}
