import { z } from 'zod'

// Zod şema validatörleri

export const zTimeRange = z.object({
  start: z.string(),
  end: z.string()
})

export const zRoom = z.object({
  room_id: z.string(),
  name: z.string(),
  capacity: z.number(),
  type: z.string(),
  building: z.string().optional(),
  campus: z.string().optional(),
  equipment: z.array(z.string()).optional()
})

export const zInstructor = z.object({
  instructor_id: z.string(),
  name: z.string(),
  department: z.string(),
  title: z.string().optional(),
  email: z.string().optional(),
  availability: z.array(z.object({
    day: z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']),
    range: zTimeRange
  })).optional(),
  preferred_days: z.array(z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])).optional(),
  preferred_timebands: z.array(zTimeRange).optional(),
  max_hours_per_day: z.number().optional(),
  avoid_timebands: z.array(z.object({
    start: z.string(),
    end: z.string(),
    hard: z.boolean().optional()
  })).optional()
})

export const zSection = z.object({
  section_id: z.string(),
  expected_enrollment: z.number(),
  meetings_per_week: z.number(),
  duration_slots: z.number(),
  room_type_required: z.string().optional(),
  equipment_required: z.array(z.string()).optional(),
  candidate_instructors: z.array(z.string()).optional(),
  meeting_patterns: z.array(z.string()).optional()
})

export const zCourse = z.object({
  course_id: z.string(),
  name: z.string(),
  department: z.string(),
  level: z.string().optional(),
  course_type: z.string().optional(),
  ects: z.number().optional(),
  is_laboratory: z.boolean().optional(),
  target_class: z.string().optional(),
  sections: z.array(zSection).optional()
})

export const zDepartment = z.object({
  id: z.string(),
  name: z.string(),
  classes: z.array(z.string())
})

export const zCohort = z.object({
  cohort_id: z.string(),
  name: z.string(),
  level: z.string(),
  size: z.number(),
  must_take_sections: z.array(z.string())
})

export const zTerm = z.object({
  term_id: z.string(),
  name: z.string(),
  start_date: z.string(),
  end_date: z.string(),
  time_grid: z.object({
    days: z.array(z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri'])),
    day_start: z.string(),
    day_end: z.string(),
    slot_length_min: z.number(),
    break_windows: z.array(zTimeRange).optional()
  })
})

export const zPolicies = z.object({
  buffer_between_meetings_min: z.number().optional(),
  travel_time_matrix: z.record(z.string(), z.object({
    minutes: z.number()
  })).optional()
})

export const zHardConstraints = z.object({
  no_overlap: z.boolean(),
  availability: z.boolean(),
  capacity: z.boolean(),
  cohort_no_conflict: z.boolean(),
  fixed_time: z.boolean(),
  fixed_room: z.boolean()
})

export const zSoftConstraints = z.object({
  instructor_preference: z.number(),
  even_spread: z.number(),
  capacity_oversize_penalty: z.number(),
  max_consecutive_hours: z.number()
})

export const zSetup = z.object({
  term: zTerm,
  policies: zPolicies,
  rooms: z.array(zRoom),
  instructors: z.array(zInstructor),
  courses: z.array(zCourse),
  departments: z.array(zDepartment),
  cohorts: z.array(zCohort),
  hard: zHardConstraints,
  soft: zSoftConstraints
})

export const zScheduledMeeting = z.object({
  id: z.string(),
  course_id: z.string(),
  section_id: z.string(),
  instructor_id: z.string(),
  room_id: z.string(),
  day: z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']),
  start: z.string(),
  end: z.string(),
  duration_slots: z.number(),
  enrollment: z.number().optional()
})

export const zScheduleResult = z.object({
  success: z.boolean(),
  meetings: z.array(zScheduledMeeting),
  warnings: z.array(z.string()).optional(),
  errors: z.array(z.string()).optional(),
  stats: z.object({
    total_meetings: z.number(),
    successful_assignments: z.number(),
    failed_assignments: z.number(),
    utilization_rate: z.number()
  }).optional()
})
