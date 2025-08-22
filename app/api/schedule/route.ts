import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { courses, instructors, rooms, departments } = body

    // Veri kontrolü
    if (!courses || !instructors || !rooms || !departments) {
      return NextResponse.json(
        { error: 'Eksik veri: courses, instructors, rooms ve departments gerekli' },
        { status: 400 }
      )
    }

    // NTMYO'ya özel program oluşturma algoritması
    const schedule = generateNTMYOSchedule(courses, instructors, rooms, departments)

    // Tarih bilgisi ekle
    const scheduleWithMetadata = {
      ...schedule,
      created_at: new Date().toISOString(),
      version: '1.0',
      total_assignments: schedule.assignments?.length || 0
    }

    // Programı JSON dosyasına kaydet
    const dataDir = path.join(process.cwd(), 'data')
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true })
    }

    const schedulePath = path.join(dataDir, 'schedule.json')
    fs.writeFileSync(schedulePath, JSON.stringify(scheduleWithMetadata, null, 2))

    // Önceki programları arşivle
    const archiveDir = path.join(dataDir, 'archives')
    if (!fs.existsSync(archiveDir)) {
      fs.mkdirSync(archiveDir, { recursive: true })
    }

    // Eğer mevcut program varsa arşivle
    if (fs.existsSync(schedulePath)) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      const archivePath = path.join(archiveDir, `schedule_${timestamp}.json`)
      fs.copyFileSync(schedulePath, archivePath)
    }

    return NextResponse.json(schedule)
  } catch (error) {
    console.error('Program oluşturma hatası:', error)
    return NextResponse.json(
      { error: 'Program oluşturulurken hata oluştu!' },
      { status: 500 }
    )
  }
}

function generateNTMYOSchedule(courses: any[], instructors: any[], rooms: any[], departments: any[]) {
  const assignments: any[] = []
  const usedSlots = new Set()
  const usedRooms = new Set()
  const instructorSchedule = new Map()
  const roomSchedule = new Map()
  const studentGroupSchedule = new Map() // Öğrenci grupları için program takibi
  const instructorLoad = new Map() // Hoca yüklerini takip etmek için

  // Hoca yüklerini başlat
  instructors.forEach(instructor => {
    instructorLoad.set(instructor.instructor_id, 0)
  })

  // Öğrenci gruplarını başlat (her program bir öğrenci grubu)
  departments.forEach((dept: any) => {
    if (dept.sub_departments) {
      dept.sub_departments.forEach((subDept: any) => {
        studentGroupSchedule.set(subDept.name, {
          dailyLessons: new Map(), // Günlük ders sayısı
          consecutiveSlots: new Map(), // Ardışık ders saatleri
          totalWeeklyHours: 0
        })
      })
    }
  })

  // NTMYO'ya özel zaman dilimleri (50 dakika)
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

  // Programları grupla
  const programsByDepartment = new Map()
  courses.forEach(course => {
    if (!programsByDepartment.has(course.department)) {
      programsByDepartment.set(course.department, [])
    }
    programsByDepartment.get(course.department).push(course)
  })

  // Her program için dersleri işle
  programsByDepartment.forEach((programCourses: any[], departmentName: string) => {
    console.log(`📚 ${departmentName} programı işleniyor...`)
    
    // Program için uygun hocaları bul
    const programInstructors = instructors.filter(instructor => 
      instructor.department === departmentName || instructor.department === 'Genel'
    )
    
    if (programInstructors.length === 0) {
      console.warn(`⚠️ ${departmentName} için hoca bulunamadı!`)
      return
    }

    // Her ders için 4 saat (2+2) programla
    programCourses.forEach((course: any) => {
      const totalHours = course.hours_per_week || 4
      const sessionsPerWeek = Math.ceil(totalHours / 2) // 2 saatlik oturumlar
      
      console.log(`  📖 ${course.name}: ${totalHours} saat (${sessionsPerWeek} oturum)`)
      
      for (let session = 0; session < sessionsPerWeek; session++) {
        // Program için uygun hoca seç
        const availableInstructors = programInstructors.filter(instructor => {
          const currentLoad = instructorSchedule.get(instructor.instructor_id)?.length || 0
          return currentLoad < 20 // Maksimum haftalık ders yükü
        })
        
        if (availableInstructors.length === 0) {
          console.warn(`⚠️ ${course.name} için uygun hoca bulunamadı!`)
          continue
        }
        
        const instructor = availableInstructors[Math.floor(Math.random() * availableInstructors.length)]
        
        // Uygun derslik bul
        const suitableRooms = rooms.filter(room => {
          if (course.is_laboratory && room.type === 'lab') return true
          if (!course.is_laboratory && room.type === 'lecture') return true
          return false
        })
        
        if (suitableRooms.length === 0) {
          console.warn(`⚠️ ${course.name} için uygun derslik bulunamadı!`)
          continue
        }
        
        // Öğrenci dostu zaman dilimi bul
        let timeSlot: any
        let attempts = 0
        let room: any
        let slotKey: string
        let roomKey: string
        
        do {
          timeSlot = timeSlots[Math.floor(Math.random() * timeSlots.length)]
          room = suitableRooms[Math.floor(Math.random() * suitableRooms.length)]
          slotKey = `${timeSlot.day}-${timeSlot.slot}-${departmentName}-${course.name}`
          roomKey = `${timeSlot.day}-${timeSlot.slot}-${room.name}`
          attempts++
          
          // 1. ÖNCELİK: Hoca ve derslik çakışma kontrolü
          const instructorBusy = instructorSchedule.get(instructor.instructor_id)?.some((slot: any) =>
            slot.day === timeSlot.day && slot.slot === timeSlot.slot
          )
          
          const roomBusy = roomSchedule.get(room.name)?.some((slot: any) =>
            slot.day === timeSlot.day && slot.slot === timeSlot.slot
          )
          
          if (instructorBusy || roomBusy) {
            continue
          }
          
          // 2. ÖNCELİK: Öğrenci grubu için günlük ders yoğunluğu kontrolü
          const studentGroup = studentGroupSchedule.get(departmentName)
          if (studentGroup) {
            const dailyLessons = studentGroup.dailyLessons.get(timeSlot.day) || 0
            
            // Günde maksimum 6 ders (3 saat)
            if (dailyLessons >= 6) {
              continue
            }
            
            // Günde minimum 2 ders olması için öncelik ver
            const otherDays = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'].filter(day => day !== timeSlot.day)
            const hasOtherDayWithLessons = otherDays.some(day => 
              (studentGroup.dailyLessons.get(day) || 0) > 0
            )
            
            // Eğer başka günlerde ders yoksa ve bu günde 1 ders varsa, başka günlere öncelik ver
            if (!hasOtherDayWithLessons && dailyLessons >= 1 && attempts < 50) {
              continue
            }
            
            // 3. ÖNCELİK: Ardışık ders saatleri için kontrol
            const currentSlot = timeSlot.slot
            const hasAdjacentSlot = studentGroup.consecutiveSlots.get(timeSlot.day)?.includes(currentSlot - 1) ||
                                   studentGroup.consecutiveSlots.get(timeSlot.day)?.includes(currentSlot + 1)
            
            // Ardışık saatlere öncelik ver (öğrenci dostu)
            if (!hasAdjacentSlot && attempts < 30) {
              // Ardışık olmayan saatler için daha fazla deneme yap
              continue
            }
          }
          
        } while (
          usedSlots.has(slotKey) && 
          attempts < 200 // Daha fazla deneme
        )
        
        if (attempts >= 200) {
          console.warn(`⚠️ ${course.name} için uygun zaman dilimi bulunamadı!`)
          continue
        }
        
        usedSlots.add(slotKey)
        usedRooms.add(roomKey)
        
        // Programları güncelle
        if (!instructorSchedule.has(instructor.instructor_id)) {
          instructorSchedule.set(instructor.instructor_id, [])
        }
        instructorSchedule.get(instructor.instructor_id).push(timeSlot)
        
        if (!roomSchedule.has(room.name)) {
          roomSchedule.set(room.name, [])
        }
        roomSchedule.get(room.name).push(timeSlot)
        
        // Öğrenci grubu programını güncelle
        const studentGroup = studentGroupSchedule.get(departmentName)
        if (studentGroup) {
          // Günlük ders sayısını artır
          const currentDailyLessons = studentGroup.dailyLessons.get(timeSlot.day) || 0
          studentGroup.dailyLessons.set(timeSlot.day, currentDailyLessons + 1)
          
          // Ardışık ders saatlerini kaydet
          if (!studentGroup.consecutiveSlots.has(timeSlot.day)) {
            studentGroup.consecutiveSlots.set(timeSlot.day, [])
          }
          studentGroup.consecutiveSlots.get(timeSlot.day).push(timeSlot.slot)
          
          // Haftalık toplam saati artır
          studentGroup.totalWeeklyHours += 2 // 2 saatlik oturum
        }
        
        // Atamayı ekle
        assignments.push({
          id: `assignment_${assignments.length + 1}`,
          course: {
            course_id: course.course_id,
            name: course.name,
            department: course.department,
            hours_per_week: course.hours_per_week || 4,
            course_type: course.course_type || 'zorunlu',
            is_laboratory: course.is_laboratory || false,
            target_class: course.target_class || '1. Sınıf'
          },
          instructor: {
            instructor_id: instructor.instructor_id,
            name: instructor.name,
            email: instructor.email,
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
          },
          status: 'assigned',
          priority: course.course_type === 'zorunlu' ? 'high' : 'medium'
        })
        
        console.log(`    ✅ ${timeSlot.day} ${timeSlot.time} - ${instructor.name} - ${room.name}`)
      }
    })
  })

  // İstatistikler
  const totalAssignments = assignments.length
  const uniqueDepartments = new Set(assignments.map(a => a.course.department))
  const uniqueInstructors = new Set(assignments.map(a => a.instructor.instructor_id))
  const uniqueRooms = new Set(assignments.map(a => a.room.room_id))
  const laboratoryCourses = assignments.filter(a => a.course.is_laboratory).length
  const theoreticalCourses = assignments.filter(a => !a.course.is_laboratory).length

  // Öğrenci dostu istatistikler
  console.log('\n📊 Program İstatistikleri:')
  console.log(`  📚 Toplam Atama: ${totalAssignments}`)
  console.log(`  🏫 Kapsanan Program: ${uniqueDepartments.size}`)
  console.log(`  👨‍🏫 Kullanılan Hoca: ${uniqueInstructors.size}`)
  console.log(`  🏠 Kullanılan Derslik: ${uniqueRooms.size}`)
  console.log(`  🔬 Laboratuvar Dersleri: ${laboratoryCourses}`)
  console.log(`  📖 Teorik Dersler: ${theoreticalCourses}`)

  // Öğrenci grupları için detaylı analiz
  console.log('\n🎓 Öğrenci Dostu Analiz:')
  studentGroupSchedule.forEach((group: any, departmentName: string) => {
    let totalLessons = 0
    let daysWithLessons = 0
    
    // Günlük ders sayılarını hesapla
    const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma']
    days.forEach((day: string) => {
      const lessonCount = group.dailyLessons.get(day) || 0
      totalLessons += lessonCount
      if (lessonCount > 0) {
        daysWithLessons++
      }
    })
    
    const avgLessonsPerDay = daysWithLessons > 0 ? totalLessons / daysWithLessons : 0
    
    console.log(`  📋 ${departmentName}:`)
    console.log(`    📅 ${daysWithLessons} gün ders var`)
    console.log(`    📚 Günde ortalama ${avgLessonsPerDay.toFixed(1)} ders`)
    console.log(`    ⏰ Toplam ${group.totalWeeklyHours} saat/hafta`)
    
    // Günlük dağılım
    days.forEach((day: string) => {
      const lessonCount = group.dailyLessons.get(day) || 0
      if (lessonCount > 0) {
        console.log(`      ${day}: ${lessonCount} ders`)
      }
    })
  })

  return {
    institution: 'Naci Topçuoğlu Meslek Yüksekokulu',
    academicYear: '2024-2025',
    semester: 'Güz',
    generatedAt: new Date().toISOString(),
    totalAssignments,
    assignments,
    statistics: {
      departments: uniqueDepartments.size,
      instructors: uniqueInstructors.size,
      rooms: uniqueRooms.size,
      laboratoryCourses,
      theoreticalCourses
    }
  }
}
