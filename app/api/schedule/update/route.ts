import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { newCourses, newInstructors, newRooms, newDepartments } = body

    // Mevcut programı yükle
    const schedulePath = path.join(process.cwd(), 'data', 'schedule.json')
    if (!fs.existsSync(schedulePath)) {
      return NextResponse.json(
        { error: 'Mevcut program bulunamadı! Önce bir program oluşturun.' },
        { status: 404 }
      )
    }

    const currentSchedule = JSON.parse(fs.readFileSync(schedulePath, 'utf8'))
    
    // Yeni elemanları mevcut programa entegre et
    const updatedSchedule = updateScheduleWithNewItems(
      currentSchedule, 
      newCourses || [], 
      newInstructors || [], 
      newRooms || [], 
      newDepartments || []
    )

    // Önceki programı arşivle
    const archiveDir = path.join(process.cwd(), 'data', 'archives')
    if (!fs.existsSync(archiveDir)) {
      fs.mkdirSync(archiveDir, { recursive: true })
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
    const archivePath = path.join(archiveDir, `schedule_${timestamp}.json`)
    fs.copyFileSync(schedulePath, archivePath)

    // Güncellenmiş programı kaydet
    const scheduleWithMetadata = {
      ...updatedSchedule,
      updated_at: new Date().toISOString(),
      version: '1.1',
      total_assignments: updatedSchedule.assignments?.length || 0
    }

    fs.writeFileSync(schedulePath, JSON.stringify(scheduleWithMetadata, null, 2))

    return NextResponse.json(updatedSchedule)
  } catch (error) {
    console.error('Program güncelleme hatası:', error)
    return NextResponse.json(
      { error: 'Program güncellenirken hata oluştu!' },
      { status: 500 }
    )
  }
}

function updateScheduleWithNewItems(
  currentSchedule: any,
  newCourses: any[],
  newInstructors: any[],
  newRooms: any[],
  newDepartments: any[]
) {
  const assignments = [...(currentSchedule.assignments || [])]
  const usedSlots = new Set()
  const instructorSchedule = new Map()
  const roomSchedule = new Map()
  const conflicts = []

  // Mevcut atamaları haritaya al
  assignments.forEach(assignment => {
    const slotKey = `${assignment.timeSlot.day}-${assignment.timeSlot.time}`
    const instructorKey = `${assignment.instructor.instructor_id}-${slotKey}`
    const roomKey = `${assignment.room.room_id}-${slotKey}`
    
    usedSlots.add(slotKey)
    instructorSchedule.set(instructorKey, assignment)
    roomSchedule.set(roomKey, assignment)
  })

  // Zaman dilimlerini tanımla
  const timeSlots = [
    { day: 'Pazartesi', time: '08:30-09:20', slot: 1 },
    { day: 'Pazartesi', time: '09:30-10:20', slot: 2 },
    { day: 'Pazartesi', time: '10:30-11:20', slot: 3 },
    { day: 'Pazartesi', time: '11:30-12:20', slot: 4 },
    { day: 'Pazartesi', time: '13:30-14:20', slot: 5 },
    { day: 'Pazartesi', time: '14:30-15:20', slot: 6 },
    { day: 'Pazartesi', time: '15:30-16:20', slot: 7 },
    { day: 'Pazartesi', time: '16:30-17:20', slot: 8 },
    { day: 'Pazartesi', time: '17:30-18:20', slot: 9 },
    { day: 'Pazartesi', time: '18:30-19:20', slot: 10 },
    
    { day: 'Salı', time: '08:30-09:20', slot: 1 },
    { day: 'Salı', time: '09:30-10:20', slot: 2 },
    { day: 'Salı', time: '10:30-11:20', slot: 3 },
    { day: 'Salı', time: '11:30-12:20', slot: 4 },
    { day: 'Salı', time: '13:30-14:20', slot: 5 },
    { day: 'Salı', time: '14:30-15:20', slot: 6 },
    { day: 'Salı', time: '15:30-16:20', slot: 7 },
    { day: 'Salı', time: '16:30-17:20', slot: 8 },
    { day: 'Salı', time: '17:30-18:20', slot: 9 },
    { day: 'Salı', time: '18:30-19:20', slot: 10 },
    
    { day: 'Çarşamba', time: '08:30-09:20', slot: 1 },
    { day: 'Çarşamba', time: '09:30-10:20', slot: 2 },
    { day: 'Çarşamba', time: '10:30-11:20', slot: 3 },
    { day: 'Çarşamba', time: '11:30-12:20', slot: 4 },
    { day: 'Çarşamba', time: '13:30-14:20', slot: 5 },
    { day: 'Çarşamba', time: '14:30-15:20', slot: 6 },
    { day: 'Çarşamba', time: '15:30-16:20', slot: 7 },
    { day: 'Çarşamba', time: '16:30-17:20', slot: 8 },
    { day: 'Çarşamba', time: '17:30-18:20', slot: 9 },
    { day: 'Çarşamba', time: '18:30-19:20', slot: 10 },
    
    { day: 'Perşembe', time: '08:30-09:20', slot: 1 },
    { day: 'Perşembe', time: '09:30-10:20', slot: 2 },
    { day: 'Perşembe', time: '10:30-11:20', slot: 3 },
    { day: 'Perşembe', time: '11:30-12:20', slot: 4 },
    { day: 'Perşembe', time: '13:30-14:20', slot: 5 },
    { day: 'Perşembe', time: '14:30-15:20', slot: 6 },
    { day: 'Perşembe', time: '15:30-16:20', slot: 7 },
    { day: 'Perşembe', time: '16:30-17:20', slot: 8 },
    { day: 'Perşembe', time: '17:30-18:20', slot: 9 },
    { day: 'Perşembe', time: '18:30-19:20', slot: 10 },
    
    { day: 'Cuma', time: '08:30-09:20', slot: 1 },
    { day: 'Cuma', time: '09:30-10:20', slot: 2 },
    { day: 'Cuma', time: '10:30-11:20', slot: 3 },
    { day: 'Cuma', time: '11:30-12:20', slot: 4 },
    { day: 'Cuma', time: '13:30-14:20', slot: 5 },
    { day: 'Cuma', time: '14:30-15:20', slot: 6 },
    { day: 'Cuma', time: '15:30-16:20', slot: 7 },
    { day: 'Cuma', time: '16:30-17:20', slot: 8 },
    { day: 'Cuma', time: '17:30-18:20', slot: 9 },
    { day: 'Cuma', time: '18:30-19:20', slot: 10 }
  ]

  // Yeni dersleri programa ekle
  newCourses.forEach(course => {
    const hoursPerWeek = course.hours_per_week || 4
    const sessionsPerWeek = Math.ceil(hoursPerWeek / 2) // 2 saatlik oturumlar

    for (let session = 0; session < sessionsPerWeek; session++) {
      let assignmentMade = false

      // Müsait öğretim üyesi bul
      const availableInstructors = newInstructors.filter(instructor => 
        instructor.department === course.department || instructor.department === 'Genel'
      )

      if (availableInstructors.length === 0) {
        conflicts.push(`${course.name} dersi için uygun öğretim üyesi bulunamadı`)
        continue
      }

      // Müsait slot bul
      for (const timeSlot of timeSlots) {
        if (assignmentMade) break

        const slotKey = `${timeSlot.day}-${timeSlot.time}`

        // Müsait öğretim üyesi bul
        for (const instructor of availableInstructors) {
          const instructorKey = `${instructor.instructor_id}-${slotKey}`
          
          if (instructorSchedule.has(instructorKey)) {
            continue // Bu öğretim üyesi bu saatte meşgul
          }

          // Müsait derslik bul
          const availableRooms = newRooms.filter(room => 
            room.capacity >= 30 && // Minimum kapasite
            !roomSchedule.has(`${room.room_id}-${slotKey}`)
          )

          if (availableRooms.length === 0) {
            continue // Bu saatte müsait derslik yok
          }

          const room = availableRooms[0]

          // Atama yap
          const assignment = {
            course: {
              ...course,
              name: course.name,
              department: course.department,
              hours_per_week: hoursPerWeek
            },
            instructor: {
              instructor_id: instructor.instructor_id,
              name: instructor.name,
              department: instructor.department
            },
            room: {
              room_id: room.room_id,
              name: room.name,
              capacity: room.capacity,
              type: room.type
            },
            timeSlot: {
              day: timeSlot.day,
              time: timeSlot.time,
              slot: timeSlot.slot
            }
          }

          assignments.push(assignment)
          
          // Haritaları güncelle
          instructorSchedule.set(instructorKey, assignment)
          roomSchedule.set(`${room.room_id}-${slotKey}`, assignment)
          usedSlots.add(slotKey)
          
          assignmentMade = true
          break
        }
      }

      if (!assignmentMade) {
        conflicts.push(`${course.name} dersi için uygun slot bulunamadı (${session + 1}. oturum)`)
      }
    }
  })

  return {
    assignments,
    conflicts,
    statistics: {
      total_assignments: assignments.length,
      new_assignments: assignments.length - (currentSchedule.assignments?.length || 0),
      conflicts: conflicts.length
    }
  }
}
