import { NextResponse } from 'next/server'
import { readFileSync } from 'fs'
import { join } from 'path'

export async function GET() {
  try {
    // Tüm veri dosyalarını oku
    const departmentsPath = join(process.cwd(), 'data', 'departments.json')
    const instructorsPath = join(process.cwd(), 'data', 'instructors.json')
    const coursesPath = join(process.cwd(), 'data', 'courses.json')
    const roomsPath = join(process.cwd(), 'data', 'rooms.json')

    const departments = JSON.parse(readFileSync(departmentsPath, 'utf-8'))
    const instructors = JSON.parse(readFileSync(instructorsPath, 'utf-8'))
    const courses = JSON.parse(readFileSync(coursesPath, 'utf-8'))
    const rooms = JSON.parse(readFileSync(roomsPath, 'utf-8'))

    // Instructors'a eksik field'ları ekle
    const instructorsWithAvailability = instructors.map((instructor: any) => ({
      ...instructor,
      availability: [
        {
          day: "Mon",
          range: { start: "09:00", end: "17:00" }
        },
        {
          day: "Tue", 
          range: { start: "09:00", end: "17:00" }
        },
        {
          day: "Wed",
          range: { start: "09:00", end: "17:00" }
        },
        {
          day: "Thu",
          range: { start: "09:00", end: "17:00" }
        },
        {
          day: "Fri",
          range: { start: "09:00", end: "17:00" }
        }
      ]
    }))

    // Courses'a eksik field'ları ekle
    const coursesWithSections = courses.map((course: any) => ({
      ...course,
      sections: [
        {
          section_id: "A",
          expected_enrollment: 30,
          meetings_per_week: 3,
          duration_slots: 2,
          meeting_patterns: [],
          room_type_required: "lecture",
          equipment_required: [],
          candidate_instructors: instructorsWithAvailability.slice(0, 3).map((i: any) => i.instructor_id),
          fixed_time: [],
          fixed_room: undefined,
          linked_with: [],
          precedence_after: []
        }
      ]
    }))

    // Setup formatında birleştir
    const setupData = {
      term: {
        term_id: "2025F",
        name: "2025 Fall",
        start_date: "2025-09-15",
        end_date: "2026-01-15",
        timezone: "Europe/Istanbul",
        holiday_dates: ["2025-10-29", "2025-12-25"],
        time_grid: {
          days: ["Mon", "Tue", "Wed", "Thu", "Fri"],
          slot_length_min: 50,
          day_start: "09:00",
          day_end: "17:00",
          break_windows: [
            {
              start: "12:00",
              end: "12:50"
            }
          ]
        }
      },
      rooms: rooms,
      instructors: instructorsWithAvailability,
      departments: departments,
      courses: coursesWithSections,
      cohorts: [
        {
          cohort_id: "el_sanatlari_1",
          name: "El Sanatları 1. Sınıf",
          size: 30,
          must_take_sections: []
        },
        {
          cohort_id: "el_sanatlari_2", 
          name: "El Sanatları 2. Sınıf",
          size: 25,
          must_take_sections: []
        }
      ],
      hard: {
        no_overlap: true,
        availability: true,
        capacity: true,
        cohort_no_conflict: true,
        fixed_time: true,
        fixed_room: true
      },
      soft: {
        instructor_preference: 10,
        even_spread: 5,
        capacity_oversize_penalty: 3,
        max_consecutive_hours: 2
      },
      policies: {
        no_class_after: "17:00",
        max_consecutive_hours_instructor: 4,
        buffer_between_meetings_min: 15,
        lunch_break_windows: [
          {
            start: "12:00",
            end: "12:50"
          }
        ],
        travel_time_matrix: {
          "A Blok": {
            "B Blok": 5,
            "C Blok": 8,
            "D Blok": 10,
            "E Blok": 12
          },
          "B Blok": {
            "A Blok": 5,
            "C Blok": 3,
            "D Blok": 5,
            "E Blok": 7
          },
          "C Blok": {
            "A Blok": 8,
            "B Blok": 3,
            "D Blok": 2,
            "E Blok": 4
          },
          "D Blok": {
            "A Blok": 10,
            "B Blok": 5,
            "C Blok": 2,
            "E Blok": 2
          },
          "E Blok": {
            "A Blok": 12,
            "B Blok": 7,
            "C Blok": 4,
            "D Blok": 2
          }
        }
      }
    }

    return NextResponse.json(setupData)
  } catch (error) {
    console.error('All data error:', error)
    return NextResponse.json({ error: 'Veriler yüklenirken hata oluştu' }, { status: 500 })
  }
}
