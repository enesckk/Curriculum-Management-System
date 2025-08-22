'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Setup, SetupState, CourseOld, InstructorOld, RoomOld, Rules } from '@/lib/types'

// Yeni Setup için varsayılan değerler
const defaultSetup: Setup = {
  term: {
    term_id: '2025F',
    name: '2025 Fall',
    start_date: '2025-09-15',
    end_date: '2026-01-15',
    timezone: 'Europe/Istanbul',
    holiday_dates: [],
    time_grid: {
      days: ['Mon','Tue','Wed','Thu','Fri'],
      slot_length_min: 50,
      day_start: '09:00',
      day_end: '18:00',
      break_windows: [{ start: '12:00', end: '12:50' }],
    },
  },
  rooms: [],
  instructors: [],
  courses: [],
  cohorts: [],
  departments: [],
  instructorSkills: [],
  hard: {
    no_overlap: true, 
    availability: true, 
    capacity: true,
    cohort_no_conflict: true, 
    fixed_time: true, 
    fixed_room: true,
  },
  soft: {
    instructor_preference: 5, 
    even_spread: 5,
    capacity_oversize_penalty: 3, 
    max_consecutive_hours: 4,
  },
  policies: {
    no_class_after: '17:00',
    max_consecutive_hours_instructor: 3,
    buffer_between_meetings_min: 10,
    lunch_break_windows: [{ start: '12:00', end: '12:50' }],
    travel_time_matrix: {},
  },
}

// Örnek veri
export const sampleSetup: Setup = {
  term: {
    term_id: '2025F',
    name: '2025 Fall',
    start_date: '2025-09-15',
    end_date: '2026-01-15',
    timezone: 'Europe/Istanbul',
    holiday_dates: ['2025-10-29', '2025-12-25'],
    time_grid: {
      days: ['Mon','Tue','Wed','Thu','Fri'],
      slot_length_min: 50,
      day_start: '09:00',
      day_end: '18:00',
      break_windows: [{ start: '12:00', end: '12:50' }],
    },
  },
  rooms: [
    {
      room_id: 'B-201',
      name: 'B Blok 201',
      capacity: 40,
      type: 'lecture',
      building: 'B Blok',
      campus: 'Ana Kampüs',
      equipment: ['Projeksiyon', 'Beyaz Tahta'],
      availability_days: ['Mon','Tue','Wed','Thu','Fri'],
    },
    {
      room_id: 'LAB-1',
      name: 'Bilgisayar Laboratuvarı 1',
      capacity: 24,
      type: 'lab',
      building: 'Teknoloji Binası',
      campus: 'Ana Kampüs',
      equipment: ['Bilgisayar', 'Projeksiyon', 'Network'],
      availability_days: ['Mon','Tue','Wed','Thu','Fri'],
    }
  ],
  instructors: [
    {
      instructor_id: 'PROF001',
      name: 'Dr. Ahmet Yılmaz',
      department: 'Bilgisayar Mühendisliği',
      max_hours_per_day: 6,
      max_hours_per_week: 20,
      preferred_days: ['Mon','Wed'],
      preferred_timebands: [{ start: '09:00', end: '12:00' }],
      avoid_timebands: [{ start: '12:00', end: '13:00', hard: true }],
      availability: [
        { day: 'Mon', range: { start: '09:00', end: '17:00' } },
        { day: 'Wed', range: { start: '09:00', end: '17:00' } },
        { day: 'Fri', range: { start: '09:00', end: '15:00' } }
      ],
    },
    {
      instructor_id: 'PROF002',
      name: 'Dr. Fatma Demir',
      department: 'Bilgisayar Mühendisliği',
      max_hours_per_day: 5,
      max_hours_per_week: 18,
      preferred_days: ['Tue','Thu'],
      preferred_timebands: [{ start: '13:00', end: '16:00' }],
      avoid_timebands: [{ start: '12:00', end: '13:00', hard: true }],
      availability: [
        { day: 'Tue', range: { start: '09:00', end: '17:00' } },
        { day: 'Thu', range: { start: '09:00', end: '17:00' } },
        { day: 'Fri', range: { start: '13:00', end: '17:00' } }
      ],
    }
  ],
  courses: [
    {
      course_id: 'ALG101',
      name: 'Algoritma ve Programlama',
      department: 'Bilgisayar Mühendisliği',
      level: 'Lisans',
      course_type: 'zorunlu',
      is_laboratory: false,
      target_class: 'Bilgisayar Mühendisliği 1. Sınıf',
      ects: 6,
      sections: [
        {
          section_id: 'ALG101-A',
          expected_enrollment: 35,
          meetings_per_week: 3,
          duration_slots: 2,
          room_type_required: 'lecture',
          equipment_required: ['Projeksiyon'],
          candidate_instructors: ['PROF001', 'PROF002'],
          meeting_patterns: ['Mon+Wed+Fri'],
        },
        {
          section_id: 'ALG101-B',
          expected_enrollment: 30,
          meetings_per_week: 2,
          duration_slots: 2,
          room_type_required: 'lecture',
          equipment_required: ['Projeksiyon'],
          candidate_instructors: ['PROF001'],
          meeting_patterns: ['Tue+Thu'],
        }
      ]
    },
    {
      course_id: 'DBM201',
      name: 'Veritabanı Yönetim Sistemleri',
      department: 'Bilgisayar Mühendisliği',
      level: 'Lisans',
      course_type: 'zorunlu',
      is_laboratory: true,
      target_class: 'Bilgisayar Mühendisliği 2. Sınıf',
      ects: 5,
      sections: [
        {
          section_id: 'DBM201-A',
          expected_enrollment: 25,
          meetings_per_week: 2,
          duration_slots: 2,
          room_type_required: 'lab',
          equipment_required: ['Bilgisayar', 'Network'],
          candidate_instructors: ['PROF002'],
          meeting_patterns: ['Tue+Thu'],
        }
      ]
    }
  ],
  departments: [],
  cohorts: [
    {
      cohort_id: 'CS2025',
      name: 'Bilgisayar Mühendisliği 2025',
      size: 65,
      must_take_sections: ['ALG101-A', 'DBM201-A'],
    }
  ],
  instructorSkills: [
    { instructor_id: 'PROF001', course_id: 'ALG101' },
    { instructor_id: 'PROF002', course_id: 'ALG101' },
    { instructor_id: 'PROF002', course_id: 'DBM201' },
  ],
  hard: {
    no_overlap: true,
    availability: true,
    capacity: true,
    cohort_no_conflict: true,
    fixed_time: true,
    fixed_room: true,
  },
  soft: {
    instructor_preference: 7,
    even_spread: 6,
    capacity_oversize_penalty: 4,
    max_consecutive_hours: 5,
  },
  policies: {
    no_class_after: '17:00',
    max_consecutive_hours_instructor: 3,
    buffer_between_meetings_min: 10,
    lunch_break_windows: [{ start: '12:00', end: '12:50' }],
    travel_time_matrix: {
      'B Blok': { 'Teknoloji Binası': 5 },
      'Teknoloji Binası': { 'B Blok': 5 },
    },
  },
}

// Eski SetupState için varsayılan değerler
const defaultRules: Rules = {
  slotMinutes: 50,
  dayStart: '08:00',
  dayEnd: '18:00',
  allowConsecutive: true,
  minimizeGaps: true
}

const defaultState: SetupState = {
  courses: [],
  instructors: [],
  rooms: [],
  rules: defaultRules
}

// Yeni Setup store
type SetupActions = {
  setSetup: (patch: Partial<Setup>) => void
  reset: () => void
}

// Eski SetupState store (geriye uyumluluk için)
interface SetupStateActions {
  // Course actions
  addCourse: (course: Omit<CourseOld, 'id'>) => void
  removeCourse: (id: string) => void
  updateCourse: (id: string, course: Partial<CourseOld>) => void
  
  // Instructor actions
  addInstructor: (instructor: Omit<InstructorOld, 'id'>) => void
  removeInstructor: (id: string) => void
  updateInstructor: (id: string, instructor: Partial<InstructorOld>) => void
  
  // Room actions
  addRoom: (room: Omit<RoomOld, 'id'>) => void
  removeRoom: (id: string) => void
  updateRoom: (id: string, room: Partial<RoomOld>) => void
  
  // Rules actions
  setRules: (rules: Rules) => void
  
  // Reset action
  reset: () => void
}

export const useSetupStateStore = create<SetupState & SetupStateActions>()(
  persist(
    (set, get) => ({
      ...defaultState,
      
      // Course actions
      addCourse: (course) => {
        const newCourse: CourseOld = {
          ...course,
          id: crypto.randomUUID()
        }
        set((state) => ({
          courses: [...state.courses, newCourse]
        }))
      },
      
      removeCourse: (id) => {
        set((state) => ({
          courses: state.courses.filter(course => course.id !== id)
        }))
      },
      
      updateCourse: (id, updates) => {
        set((state) => ({
          courses: state.courses.map(course =>
            course.id === id ? { ...course, ...updates } : course
          )
        }))
      },
      
      // Instructor actions
      addInstructor: (instructor) => {
        const newInstructor: InstructorOld = {
          ...instructor,
          id: crypto.randomUUID()
        }
        set((state) => ({
          instructors: [...state.instructors, newInstructor]
        }))
      },
      
      removeInstructor: (id) => {
        set((state) => ({
          instructors: state.instructors.filter(instructor => instructor.id !== id)
        }))
      },
      
      updateInstructor: (id, updates) => {
        set((state) => ({
          instructors: state.instructors.map(instructor =>
            instructor.id === id ? { ...instructor, ...updates } : instructor
          )
        }))
      },
      
      // Room actions
      addRoom: (room) => {
        const newRoom: RoomOld = {
          ...room,
          id: crypto.randomUUID()
        }
        set((state) => ({
          rooms: [...state.rooms, newRoom]
        }))
      },
      
      removeRoom: (id) => {
        set((state) => ({
          rooms: state.rooms.filter(room => room.id !== id)
        }))
      },
      
      updateRoom: (id, updates) => {
        set((state) => ({
          rooms: state.rooms.map(room =>
            room.id === id ? { ...room, ...updates } : room
          )
        }))
      },
      
      // Rules actions
      setRules: (rules) => {
        set({ rules })
      },
      
      // Reset action
      reset: () => {
        set(defaultState)
      }
    }),
    {
      name: 'dersplan_setup_old',
      version: 1
    }
  )
)

export { defaultSetup };

// Yeni setup store'u
export const useSetupStore = create<{ setup: Setup; setSetup: (setup: Setup) => void }>()(
  persist(
    (set) => ({
      setup: defaultSetup,
      setSetup: (setup: Setup) => set({ setup })
    }),
    {
      name: 'dersplan_setup',
      version: 1
    }
  )
)
