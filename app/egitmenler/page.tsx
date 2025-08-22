'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSetupStore } from '@/lib/store'
import type { Instructor, Day, DayTimeBand } from '@/lib/types'

interface Department {
  name: string
  sub_departments: string[]
}

const DAYS = {
  Mon: 'Pazartesi',
  Tue: 'Salı', 
  Wed: 'Çarşamba',
  Thu: 'Perşembe',
  Fri: 'Cuma'
} as const

const TIME_SLOTS = [
  '08:00-09:00', '09:00-10:00', '10:00-11:00', '11:00-12:00',
  '12:00-13:00', '13:00-14:00', '14:00-15:00', '15:00-16:00',
  '16:00-17:00', '17:00-18:00'
] as const

type TimeSlot = typeof TIME_SLOTS[number]
type AvailabilityGrid = Record<Day, Record<TimeSlot, boolean>>

export default function EgitmenlerPage() {
  const router = useRouter()
  const { setSetup, setup } = useSetupStore()
  
  // SSR hydration guard
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])
  
  // Fallback: setup boşsa boş array kullan
  const instructors = setup?.instructors || []
  
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null)
  const [departments, setDepartments] = useState<Department[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [activeTab, setActiveTab] = useState('all')
  const [selectedInstructors, setSelectedInstructors] = useState<Set<string>>(new Set())
  const [selectAll, setSelectAll] = useState(false)
  const [availabilityGrid, setAvailabilityGrid] = useState<AvailabilityGrid>({
    Mon: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
    Tue: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
    Wed: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
    Thu: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
    Fri: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
    Sat: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
    Sun: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false }
  })
  
  const [formData, setFormData] = useState({
    instructor_id: '',
    name: '',
    email: '',
    department: '',
    title: 'Öğretim Üyesi' as 'Profesör' | 'Doçent' | 'Öğretim Üyesi' | 'Araştırma Görevlisi' | 'Asistan',
    eligible_departments: [] as string[],
    eligible_programs: [] as string[],
  })

  // Bölümleri yükle
  useEffect(() => {
    const loadDepartments = async () => {
      try {
        const response = await fetch('/api/data/all')
        const data = await response.json()
        const deptData = data.departments.map((dept: any) => ({
          name: dept.name,
          sub_departments: dept.sub_departments?.map((sub: any) => sub.name) || []
        }))
        setDepartments(deptData)
      } catch (error) {
        console.error('Bölümler yüklenirken hata:', error)
      }
    }
    loadDepartments()
  }, [])

  // Helper functions
  const gridToAvailability = (grid: AvailabilityGrid): DayTimeBand[] => {
    const availability: DayTimeBand[] = []
    
    Object.entries(grid).forEach(([day, timeSlots]) => {
      const availableSlots = Object.entries(timeSlots).filter(([_, isAvailable]) => isAvailable)
      if (availableSlots.length > 0) {
        const start = availableSlots[0][0].split('-')[0]
        const end = availableSlots[availableSlots.length - 1][0].split('-')[1]
        availability.push({
          day: day as Day,
          range: { start, end }
        })
      }
    })
    
    return availability
  }

  const availabilityToGrid = (availability: DayTimeBand[]): AvailabilityGrid => {
    const grid: AvailabilityGrid = {
      Mon: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Tue: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Wed: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Thu: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Fri: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Sat: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Sun: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false }
    }
    
    availability.forEach(({ day, range }) => {
      const timeSlot = `${range.start}-${range.end}` as TimeSlot
      if (grid[day as keyof typeof grid] && grid[day as keyof typeof grid][timeSlot] !== undefined) {
        grid[day as keyof typeof grid][timeSlot] = true
      }
    })
    
    return grid
  }

  const toggleSingleTimeSlot = (day: Day, timeSlot: TimeSlot) => {
    setAvailabilityGrid(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        [timeSlot]: !prev[day][timeSlot]
      }
    }))
  }

  const toggleDay = (day: Day) => {
    setAvailabilityGrid(prev => {
      const currentDay = prev[day]
      const allAvailable = Object.values(currentDay).every(slot => slot === true)
      
      // Eğer günün tamamı müsaitse, tamamını müsait değil yap
      // Eğer günün tamamı müsait değilse, tamamını müsait yap
      const newDayState = Object.keys(currentDay).reduce((acc, timeSlot) => {
        acc[timeSlot as TimeSlot] = !allAvailable
        return acc
      }, {} as Record<TimeSlot, boolean>)
      
      return {
        ...prev,
        [day]: newDayState
      }
    })
  }

  const getTimeSlotColor = (day: Day, timeSlot: TimeSlot) => {
    const isAvailable = availabilityGrid[day][timeSlot]
    if (isAvailable) {
      return 'bg-green-500 hover:bg-green-600 text-white shadow-xl'
    } else {
      return 'bg-red-500 hover:bg-red-600 text-white shadow-xl'
    }
  }

  const getDayHeaderColor = (day: Day) => {
    const daySlots = availabilityGrid[day]
    const availableCount = Object.values(daySlots).filter(slot => slot === true).length
    const totalSlots = Object.keys(daySlots).length
    
    if (availableCount === 0) {
      return 'bg-gray-200 hover:bg-gray-300 text-gray-600'
    } else if (availableCount === totalSlots) {
      return 'bg-green-500 hover:bg-green-600 text-white'
    } else {
      return 'bg-yellow-500 hover:bg-yellow-600 text-white'
    }
  }

  const toggleTimeSlot = (timeSlot: TimeSlot) => {
    setAvailabilityGrid(prev => {
      const newGrid = { ...prev }
      const allAvailable = Object.keys(DAYS).every(day => prev[day as Day][timeSlot] === true)
      
      // Eğer o saatin tüm günlerde müsaitse, tamamını müsait değil yap
      // Eğer o saatin tüm günlerde müsait değilse, tamamını müsait yap
      Object.keys(DAYS).forEach(day => {
        newGrid[day as Day] = {
          ...newGrid[day as Day],
          [timeSlot]: !allAvailable
        }
      })
      
      return newGrid
    })
  }

  const getTimeHeaderColor = (timeSlot: TimeSlot) => {
    const availableCount = Object.keys(DAYS).filter(day => availabilityGrid[day as Day][timeSlot] === true).length
    const totalDays = Object.keys(DAYS).length
    
    if (availableCount === 0) {
      return 'bg-gray-200 hover:bg-gray-300 text-gray-600'
    } else if (availableCount === totalDays) {
      return 'bg-green-500 hover:bg-green-600 text-white'
    } else {
      return 'bg-yellow-500 hover:bg-yellow-600 text-white'
    }
  }

  const toggleProgram = (programName: string) => {
    const currentPrograms = formData.eligible_programs || []
    const isSelected = currentPrograms.includes(programName)
    if (isSelected) {
      setFormData({
        ...formData,
        eligible_programs: currentPrograms.filter(p => p !== programName)
      })
    } else {
      setFormData({
        ...formData,
        eligible_programs: [...currentPrograms, programName]
      })
    }
  }

  // Bölüm seçimi değiştiğinde program seçimini güncelle
  const handleDepartmentChange = (departmentName: string) => {
    setFormData({ ...formData, department: departmentName })
    
    // Bölüm değiştiğinde program seçimlerini temizle
    if (departmentName === 'Genel') {
      setFormData({
        ...formData,
        department: departmentName,
        eligible_departments: departments.map(dept => dept.name),
        eligible_programs: [] // Programları temizle, kullanıcı seçsin
      })
    } else if (departmentName) {
      setFormData({
        ...formData,
        department: departmentName,
        eligible_departments: [departmentName],
        eligible_programs: [] // Programları temizle, kullanıcı seçsin
      })
    } else {
      setFormData({
        ...formData,
        department: '',
        eligible_departments: [],
        eligible_programs: []
      })
    }
  }

  const getTitleColor = (title: string) => {
    switch (title) {
      case 'Profesör': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
      case 'Doçent': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
      case 'Öğretim Üyesi': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      case 'Araştırma Görevlisi': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'Asistan': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
    }
  }

  // Tab değiştirme fonksiyonu
  const handleTabChange = (tab: string) => {
    setActiveTab(tab)
  }

  // Bölüme göre filtreleme fonksiyonu
  const getFilteredInstructorsByCategory = () => {
    let filtered = instructors

    switch (activeTab) {
      case 'genel':
        filtered = instructors.filter(i => i.department === 'Genel' || !i.department)
        break
      case 'el_sanatlari':
        filtered = instructors.filter(i => i.department?.includes('El Sanatları'))
        break
      case 'makine_metal':
        filtered = instructors.filter(i => i.department?.includes('Makine ve Metal Teknolojileri'))
        break
      case 'gida':
        filtered = instructors.filter(i => i.department?.includes('Gıda İşleme Bölümü'))
        break
      case 'tekstil':
        filtered = instructors.filter(i => i.department?.includes('Tekstil, Giyim, Ayakkabı ve Deri'))
        break
      case 'kimya':
        filtered = instructors.filter(i => i.department?.includes('Kimya ve Kimyasal İşleme Teknolojisi'))
        break
      case 'elektronik':
        filtered = instructors.filter(i => i.department?.includes('Elektronik ve Otomasyon'))
        break
      case 'elektrik':
        filtered = instructors.filter(i => i.department?.includes('Elektrik ve Enerji'))
        break
      case 'iklimlendirme':
        filtered = instructors.filter(i => i.department?.includes('İklimlendirme ve Soğutma Teknolojisi'))
        break
      case 'motorlu_araclar':
        filtered = instructors.filter(i => i.department?.includes('Motorlu Araçlar ve Ulaştırma Teknolojisi'))
        break
      case 'diger':
        filtered = instructors.filter(i => 
          i.department && 
          !i.department.includes('El Sanatları') && 
          !i.department.includes('Makine ve Metal Teknolojileri') && 
          !i.department.includes('Gıda İşleme Bölümü') && 
          !i.department.includes('Tekstil, Giyim, Ayakkabı ve Deri') && 
          !i.department.includes('Kimya ve Kimyasal İşleme Teknolojisi') && 
          !i.department.includes('Elektronik ve Otomasyon') && 
          !i.department.includes('Elektrik ve Enerji') && 
          !i.department.includes('İklimlendirme ve Soğutma Teknolojisi') && 
          !i.department.includes('Motorlu Araçlar ve Ulaştırma Teknolojisi') && 
          i.department !== 'Genel'
        )
        break
      default:
        filtered = instructors
    }

    return filtered
  }

  // Arama fonksiyonu
  const filterInstructors = (instructorsToFilter: Instructor[]) => {
    if (!searchTerm.trim()) return instructorsToFilter
    
    const term = searchTerm.toLowerCase()
    return instructorsToFilter.filter(instructor => 
      instructor.name.toLowerCase().includes(term) ||
      instructor.instructor_id.toLowerCase().includes(term) ||
      instructor.department?.toLowerCase().includes(term) ||
      instructor.title?.toLowerCase().includes(term) ||
      instructor.email?.toLowerCase().includes(term)
    )
  }

  // Filtrelenmiş ve aranmış veriler
  const searchFiltered = filterInstructors(getFilteredInstructorsByCategory())

  // Event handlers
  const handleAddInstructor = () => {
    if (!formData.instructor_id.trim() || !formData.name.trim()) {
      alert('Öğretim Üyesi ID ve Öğretim Üyesi Adı zorunludur!')
      return
    }

    const newInstructor: Instructor = {
      instructor_id: formData.instructor_id,
      name: formData.name,
      email: formData.email,
      department: formData.department,
      title: formData.title,
      availability: gridToAvailability(availabilityGrid),
    }

    setSetup({
      ...setup,
      instructors: [...instructors, newInstructor]
    })

    // Formu temizle
    setFormData({
      instructor_id: '',
      name: '',
      email: '',
      department: '',
      title: 'Öğretim Üyesi',
      eligible_departments: [],
      eligible_programs: [],
    })
    setAvailabilityGrid({
      Mon: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Tue: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Wed: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Thu: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Fri: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Sat: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Sun: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false }
    })
    setShowAddForm(false)
  }

  const handleEditInstructor = (instructor: Instructor) => {
    setEditingInstructor(instructor)
    setFormData({
      instructor_id: instructor.instructor_id,
      name: instructor.name,
      email: instructor.email || '',
      department: instructor.department || '',
      title: (instructor.title as 'Profesör' | 'Doçent' | 'Öğretim Üyesi' | 'Araştırma Görevlisi' | 'Asistan') || 'Öğretim Üyesi',
      eligible_departments: instructor.eligible_departments || [],
      eligible_programs: instructor.eligible_programs || [],
    })
    setAvailabilityGrid(availabilityToGrid(instructor.availability || []))
    setShowAddForm(true)
  }

  const handleUpdateInstructor = () => {
    if (!editingInstructor) return

    const updatedInstructor: Instructor = {
      ...editingInstructor,
      instructor_id: formData.instructor_id,
      name: formData.name,
      email: formData.email,
      department: formData.department,
      title: formData.title,
      availability: gridToAvailability(availabilityGrid),
    }

    const updatedInstructors = instructors.map(instructor => 
      instructor.instructor_id === editingInstructor.instructor_id ? updatedInstructor : instructor
    )

    setSetup({
      ...setup,
      instructors: updatedInstructors
    })

    setEditingInstructor(null)
    setShowAddForm(false)
    setFormData({
      instructor_id: '',
      name: '',
      email: '',
      department: '',
      title: 'Öğretim Üyesi',
      eligible_departments: [],
      eligible_programs: [],
    })
    setAvailabilityGrid({
      Mon: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Tue: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Wed: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Thu: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Fri: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Sat: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
      Sun: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false }
    })
  }

  // Toplu seçme fonksiyonları
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedInstructors(new Set())
      setSelectAll(false)
    } else {
      const allIds = new Set(searchFiltered.map((instructor: Instructor) => instructor.instructor_id))
      setSelectedInstructors(allIds)
      setSelectAll(true)
    }
  }

  const handleSelectInstructor = (instructorId: string) => {
    const newSelected = new Set(selectedInstructors)
    if (newSelected.has(instructorId)) {
      newSelected.delete(instructorId)
    } else {
      newSelected.add(instructorId)
    }
    setSelectedInstructors(newSelected)
    setSelectAll(newSelected.size === searchFiltered.length)
  }

  const handleDeleteSelected = () => {
    if (selectedInstructors.size === 0) {
      alert('Lütfen silinecek öğretim üyelerini seçin!')
      return
    }

    if (confirm(`${selectedInstructors.size} öğretim üyesini silmek istediğinizden emin misiniz?`)) {
      const updatedInstructors = instructors.filter(
        instructor => !selectedInstructors.has(instructor.instructor_id)
      )
      
      setSetup({
        ...setup,
        instructors: updatedInstructors
      })
      
      setSelectedInstructors(new Set())
      setSelectAll(false)
    }
  }

  const handleDeleteInstructor = (instructorId: string) => {
    if (confirm('Bu öğretim üyesini silmek istediğinizden emin misiniz?')) {
      const updatedInstructors = instructors.filter(instructor => instructor.instructor_id !== instructorId)
      setSetup({
        ...setup,
        instructors: updatedInstructors
      })
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/')}
                className="mr-4 text-[#0a294e] hover:text-[#bf1e1d] transition-colors p-2 rounded-lg hover:bg-gray-100"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              
              <h1 className="text-3xl font-bold text-[#0a294e]">
                  👨‍🏫 Öğretim Üyesi Yönetimi
                </h1>
            </div>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="px-6 py-3 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 text-sm font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              + Yeni Öğretim Üyesi Ekle
            </button>
          </div>
        </div>
      </div>



      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#0a294e] mb-2">
                {(() => {
                  const categoryFiltered = getFilteredInstructorsByCategory()
                  const searchFiltered = filterInstructors(categoryFiltered)
                  return searchTerm.trim() ? searchFiltered.length : categoryFiltered.length
                })()}
              </div>
              <div className="text-gray-600 font-medium">Görüntülenen Öğretim Üyesi</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#0a294e] mb-2">
                {instructors.filter(i => i.title?.includes('Prof.')).length}
              </div>
              <div className="text-gray-600 font-medium">Profesör</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="text-center">
              <div className="text-center">
                <div className="text-3xl font-bold text-[#0a294e] mb-2">
                {instructors.filter(i => i.title?.includes('Doç.')).length}
              </div>
              <div className="text-gray-600 font-medium">Doçent</div>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="text-center">
              <div className="text-3xl font-bold text-[#0a294e] mb-2">
                {instructors.filter(i => i.title?.includes('Dr. Öğr.')).length}
              </div>
              <div className="text-gray-600 font-medium">Öğretim Üyesi</div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white/90 backdrop-blur-md shadow-lg border-b-2 border-[#bf1e1d]/20 mb-6">
          <div className="flex flex-wrap space-x-2">
            <button
              onClick={() => handleTabChange('all')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'all'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">👥</span>
              Tümü ({instructors.length})
            </button>
            <button
              onClick={() => handleTabChange('genel')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'genel'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">🏢</span>
              Genel ({instructors.filter(i => i.department === 'Genel' || !i.department).length})
            </button>
            <button
              onClick={() => handleTabChange('el_sanatlari')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'el_sanatlari'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">🎨</span>
              El Sanatları ({instructors.filter(i => i.department?.includes('El Sanatları')).length})
            </button>
            <button
              onClick={() => handleTabChange('makine_metal')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'makine_metal'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">⚙️</span>
              Makine ve Metal ({instructors.filter(i => i.department?.includes('Makine ve Metal Teknolojileri')).length})
            </button>
            <button
              onClick={() => handleTabChange('gida')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'gida'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">🍎</span>
              Gıda İşleme ({instructors.filter(i => i.department?.includes('Gıda İşleme Bölümü')).length})
            </button>
            <button
              onClick={() => handleTabChange('tekstil')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'tekstil'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">👕</span>
              Tekstil ({instructors.filter(i => i.department?.includes('Tekstil, Giyim, Ayakkabı ve Deri')).length})
            </button>
            <button
              onClick={() => handleTabChange('kimya')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'kimya'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">🧪</span>
              Kimya ({instructors.filter(i => i.department?.includes('Kimya ve Kimyasal İşleme Teknolojisi')).length})
            </button>
            <button
              onClick={() => handleTabChange('elektronik')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'elektronik'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">🔌</span>
              Elektronik ({instructors.filter(i => i.department?.includes('Elektronik ve Otomasyon')).length})
            </button>
            <button
              onClick={() => handleTabChange('elektrik')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'elektrik'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">⚡</span>
              Elektrik ve Enerji ({instructors.filter(i => i.department?.includes('Elektrik ve Enerji')).length})
            </button>
            <button
              onClick={() => handleTabChange('iklimlendirme')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'iklimlendirme'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">❄️</span>
              İklimlendirme ({instructors.filter(i => i.department?.includes('İklimlendirme ve Soğutma Teknolojisi')).length})
            </button>
            <button
              onClick={() => handleTabChange('motorlu_araclar')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'motorlu_araclar'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">🚗</span>
              Motorlu Araçlar ({instructors.filter(i => i.department?.includes('Motorlu Araçlar ve Ulaştırma Teknolojisi')).length})
            </button>
            <button
              onClick={() => handleTabChange('diger')}
              className={`flex items-center py-3 px-4 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-2xl whitespace-nowrap ${
                activeTab === 'diger'
                  ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                  : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
              }`}
            >
              <span className="mr-2 text-lg">📚</span>
              Diğer ({instructors.filter(i => 
                i.department && 
                !i.department.includes('El Sanatları') && 
                !i.department.includes('Makine ve Metal Teknolojileri') && 
                !i.department.includes('Gıda İşleme Bölümü') && 
                !i.department.includes('Tekstil, Giyim, Ayakkabı ve Deri') && 
                !i.department.includes('Kimya ve Kimyasal İşleme Teknolojisi') && 
                !i.department.includes('Elektronik ve Otomasyon') && 
                !i.department.includes('Elektrik ve Enerji') && 
                !i.department.includes('İklimlendirme ve Soğutma Teknolojisi') && 
                !i.department.includes('Motorlu Araçlar ve Ulaştırma Teknolojisi') && 
                i.department !== 'Genel'
              ).length})
            </button>
          </div>
        </div>

        {/* Search Box */}
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder={
                activeTab === 'all' ? "Tüm öğretim üyelerinde ara..." :
                activeTab === 'genel' ? "Genel bölümde ara..." :
                activeTab === 'el_sanatlari' ? "El Sanatları bölümünde ara..." :
                activeTab === 'makine_metal' ? "Makine ve Metal bölümünde ara..." :
                activeTab === 'gida' ? "Gıda İşleme bölümünde ara..." :
                activeTab === 'tekstil' ? "Tekstil bölümünde ara..." :
                activeTab === 'kimya' ? "Kimya bölümünde ara..." :
                activeTab === 'elektronik' ? "Elektronik bölümünde ara..." :
                activeTab === 'elektrik' ? "Elektrik ve Enerji bölümünde ara..." :
                activeTab === 'iklimlendirme' ? "İklimlendirme bölümünde ara..." :
                activeTab === 'motorlu_araclar' ? "Motorlu Araçlar bölümünde ara..." :
                activeTab === 'diger' ? "Diğer bölümlerde ara..." :
                "Öğretim üyesi ara..."
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 pl-12 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
            />
            <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
              🔍
            </div>
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {/* Instructor List */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
          <div className="px-6 py-4 border-b-2 border-[#bf1e1d] bg-[#0a294e] text-white">
            <h2 className="text-xl font-bold text-white">
              👥 Öğretim Üyesi Listesi ({(() => {
                const categoryFiltered = getFilteredInstructorsByCategory()
                const searchFiltered = filterInstructors(categoryFiltered)
                return searchTerm.trim() ? searchFiltered.length : categoryFiltered.length
              })()}/{setup?.instructors?.length || 0})
            </h2>
          </div>
          
          {!instructors || instructors.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👨‍🏫</div>
              <h3 className="text-lg font-medium text-[#0a294e] mb-2">
                Henüz öğretim üyesi eklenmemiş
              </h3>
              <p className="text-gray-600 mb-4">
                İlk öğretim üyesinizi eklemek için yukarıdaki butona tıklayın.
              </p>
              <button
                onClick={() => setShowAddForm(true)}
                className="px-6 py-3 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
              >
                İlk Öğretim Üyesini Ekle
              </button>
            </div>
          ) : (
            <>
              {(() => {
                const categoryFiltered = getFilteredInstructorsByCategory()
                const searchFiltered = filterInstructors(categoryFiltered)
                const totalInCategory = categoryFiltered.length
                const totalInSearch = searchFiltered.length
                
                return (
                  <>
                    {searchTerm.trim() && totalInSearch === 0 && (
                      <div className="text-center py-8">
                        <div className="text-4xl mb-4">🔍</div>
                        <h3 className="text-lg font-medium text-[#0a294e] mb-2">
                          Sonuç bulunamadı
                        </h3>
                        <p className="text-gray-600">
                          "{searchTerm}" için arama sonucu bulunamadı.
                        </p>
                      </div>
                    )}
                                         {(!searchTerm.trim() || totalInSearch > 0) && (
                       <div className="overflow-x-auto">
                         {/* Toplu İşlem Butonları */}
                         {selectedInstructors.size > 0 && (
                           <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4 mb-4 flex items-center justify-between">
                             <div className="flex items-center space-x-4">
                               <span className="text-yellow-800 font-semibold">
                                 {selectedInstructors.size} öğretim üyesi seçildi
                               </span>
                               <button
                                 onClick={() => setSelectedInstructors(new Set())}
                                 className="text-yellow-600 hover:text-yellow-800 text-sm font-medium"
                               >
                                 Seçimi Temizle
                               </button>
                             </div>
                             <button
                               onClick={handleDeleteSelected}
                               className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-all duration-300 font-semibold flex items-center space-x-2"
                             >
                               <span>🗑️</span>
                               <span>Seçilenleri Sil ({selectedInstructors.size})</span>
                             </button>
                           </div>
                         )}
                         
                         <table className="w-full bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
                           <thead className="bg-[#0a294e] text-white">
                             <tr>
                               <th className="px-4 py-3 text-center font-bold">
                                 <input
                                   type="checkbox"
                                   checked={selectAll}
                                   onChange={handleSelectAll}
                                   className="w-4 h-4 text-[#bf1e1d] bg-gray-100 border-gray-300 rounded focus:ring-[#bf1e1d] focus:ring-2"
                                 />
                               </th>
                               <th className="px-4 py-3 text-left font-bold">👨‍🏫 Öğretim Üyesi</th>
                               <th className="px-3 py-3 text-left font-bold">ID</th>
                               <th className="px-3 py-3 text-left font-bold">📧 E-posta</th>
                               <th className="px-3 py-3 text-left font-bold">Bölüm</th>
                               <th className="px-3 py-3 text-left font-bold">Unvan</th>
                               <th className="px-3 py-3 text-center font-bold">Müsaitlik</th>
                               <th className="px-3 py-3 text-center font-bold">İşlemler</th>
                             </tr>
                           </thead>
                           <tbody className="divide-y divide-gray-200">
                             {searchFiltered.map((instructor) => (
                                          <tr key={instructor.instructor_id} className={`hover:bg-gray-50 transition-all duration-300 ${
                                            selectedInstructors.has(instructor.instructor_id) ? 'bg-blue-50' : ''
                                          }`}>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={selectedInstructors.has(instructor.instructor_id)}
                            onChange={() => handleSelectInstructor(instructor.instructor_id)}
                            className="w-4 h-4 text-[#bf1e1d] bg-gray-100 border-gray-300 rounded focus:ring-[#bf1e1d] focus:ring-2"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#0a294e] text-base">{instructor.name}</div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                            {instructor.instructor_id}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-sm text-gray-600">
                            {instructor.email || 'Belirtilmemiş'}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                          {instructor.department || 'Belirtilmemiş'}
                        </td>
                        <td className="px-3 py-3">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            instructor.title === 'Profesör' 
                              ? 'bg-[#bf1e1d] text-white' 
                              : instructor.title === 'Doçent'
                              ? 'bg-[#0a294e] text-white'
                              : 'bg-gray-200 text-[#0a294e]'
                          }`}>
                            {instructor.title || 'Belirtilmemiş'}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                          {instructor.availability?.length || 0} gün
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => handleEditInstructor(instructor)}
                              className="p-1.5 text-[#0a294e] hover:text-[#0a294e]/80 hover:bg-[#0a294e]/10 rounded transition-all duration-300"
                              title="Düzenle"
                          >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteInstructor(instructor.instructor_id)}
                              className="p-1.5 text-[#bf1e1d] hover:text-[#bf1e1d]/80 hover:bg-[#bf1e1d]/10 rounded transition-all duration-300"
                              title="Sil"
                          >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                          </button>
                        </div>
                        </td>
                      </tr>
                  ))}
                </tbody>
              </table>
            </div>
                     )}
                   </>
                 )
               })()}
            </>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAddForm && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-xl flex items-center justify-center p-4 z-50">
          <div className="bg-white/95 backdrop-blur-2xl rounded-3xl shadow-3xl border-4 border-gray-200 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
                  {editingInstructor ? 'Öğretim Üyesi Düzenle' : 'Yeni Öğretim Üyesi Ekle'}
                </h2>
                <button
                  onClick={() => {
                    setShowAddForm(false)
                    setEditingInstructor(null)
                    setFormData({
                      instructor_id: '',
                      name: '',
                      email: '',
                      department: '',
                      title: 'Öğretim Üyesi',
                      eligible_departments: [],
                      eligible_programs: [],
                    })
                    setAvailabilityGrid({
                      Mon: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
                      Tue: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
                      Wed: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
                      Thu: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
                      Fri: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
                      Sat: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false },
                      Sun: { '08:00-09:00': false, '09:00-10:00': false, '10:00-11:00': false, '11:00-12:00': false, '12:00-13:00': false, '13:00-14:00': false, '14:00-15:00': false, '15:00-16:00': false, '16:00-17:00': false, '17:00-18:00': false }
                    })
                  }}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Öğretim Üyesi ID *
                  </label>
                  <input
                    type="text"
                    value={formData.instructor_id}
                    onChange={(e) => setFormData({ ...formData, instructor_id: e.target.value })}
                    placeholder="INS001"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-gray-500 focus:border-transparent bg-gray-50 text-gray-900 font-medium"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Öğretim Üyesi Adı *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Ahmet Yılmaz"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-gray-500 focus:border-transparent bg-gray-50 text-gray-900 font-medium"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    E-posta
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="ahmet.yilmaz@universite.edu.tr"
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-gray-500 focus:border-transparent bg-gray-50 text-gray-900 font-medium"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Bölüm
                  </label>
                  <select
                    value={formData.department}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-gray-500 focus:border-transparent bg-gray-50 text-gray-900 font-medium"
                  >
                    <option value="">Bölüm Seçiniz ({departments.length} bölüm yüklendi)</option>
                    {departments.map((dept) => (
                      <option key={dept.name} value={dept.name}>
                        {dept.name}
                      </option>
                    ))}
                    <option value="Genel">Genel (Tüm Bölümler)</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-bold text-gray-700 mb-2">
                    Unvan
                  </label>
                  <select
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value as any })}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-2xl focus:ring-2 focus:ring-gray-500 focus:border-transparent bg-gray-50 text-gray-900 font-medium"
                  >
                    <option value="Profesör">Profesör</option>
                    <option value="Doçent">Doçent</option>
                    <option value="Öğretim Üyesi">Öğretim Üyesi</option>
                    <option value="Araştırma Görevlisi">Araştırma Görevlisi</option>
                    <option value="Asistan">Asistan</option>
                  </select>
                </div>
              </div>

              {/* Program Seçimi */}
              {formData.department && (
                <div className="mb-8">
                  <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                    📚 Ders Verebileceği Programlar
                  </h3>
                  
                  <div className="space-y-4">
                    {formData.department === 'Genel' ? (
                      // Genel seçilirse tüm bölümlerin programlarını göster
                      departments.map((dept) => (
                        <div key={dept.name} className="bg-gray-50 rounded-3xl p-6 border-2 border-gray-200">
                          <div className="font-bold text-gray-900 mb-4 text-lg">
                            {dept.name}
                          </div>
                          <div className="ml-4 space-y-3">
                            {dept.sub_departments.map((program) => (
                              <div key={program} className="flex items-center">
                                <input
                                  type="checkbox"
                                  id={`program-${program}`}
                                  checked={(formData.eligible_programs || []).includes(program)}
                                  onChange={() => toggleProgram(program)}
                                  className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                />
                                <label htmlFor={`program-${program}`} className="ml-3 text-gray-700 font-medium">
                                  {program}
                                </label>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))
                    ) : (
                      // Belirli bir bölüm seçilirse sadece o bölümün programlarını göster
                      (() => {
                        const selectedDept = departments.find(dept => dept.name === formData.department)
                        return selectedDept ? (
                          <div className="bg-gray-50 rounded-3xl p-6 border-2 border-gray-200">
                            <div className="font-bold text-gray-900 mb-4 text-lg">
                              {selectedDept.name} Programları
                            </div>
                            <div className="space-y-3">
                              {selectedDept.sub_departments.map((program) => (
                                <div key={program} className="flex items-center">
                                  <input
                                    type="checkbox"
                                    id={`program-${program}`}
                                    checked={(formData.eligible_programs || []).includes(program)}
                                    onChange={() => toggleProgram(program)}
                                    className="h-5 w-5 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                  />
                                  <label htmlFor={`program-${program}`} className="ml-3 text-gray-700 font-medium">
                                    {program}
                                  </label>
                                </div>
                              ))}
                            </div>
                          </div>
                        ) : null
                      })()
                    )}
                  </div>
                  
                  {/* Seçili Programlar Özeti */}
                  {(formData.eligible_programs || []).length > 0 && (
                    <div className="mt-6 p-4 bg-blue-50 rounded-3xl border-2 border-blue-200">
                      <h4 className="text-sm font-bold text-blue-900 mb-3">
                        ✅ Seçili Programlar ({(formData.eligible_programs || []).length})
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {(formData.eligible_programs || []).map((program) => (
                          <span
                            key={program}
                            className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800 border border-blue-200"
                          >
                            {program}
                            <button
                              type="button"
                              onClick={() => toggleProgram(program)}
                              className="ml-2 inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:outline-none"
                            >
                              ×
                            </button>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Müsaitlik Tablosu */}
              <div className="mb-8">
                <h3 className="text-xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                  📅 Müsaitlik Durumu
                </h3>
                <div className="bg-gray-50 rounded-3xl p-6 overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr>
                        <th className="px-4 py-3 text-left">
                          <button
                            className="px-4 py-2 font-bold text-gray-700 bg-white rounded-2xl shadow-lg hover:bg-gray-100 transition-all duration-300 transform hover:scale-110"
                          >
                            Saat
                          </button>
                        </th>
                        {Object.entries(DAYS).map(([day, dayName]) => (
                          <th key={day} className="px-4 py-3 text-center">
                            <button
                              onClick={() => toggleDay(day as Day)}
                              className={`px-4 py-2 rounded-2xl font-bold transition-all duration-300 transform hover:scale-110 shadow-lg ${getDayHeaderColor(day as Day)}`}
                            >
                              {dayName}
                            </button>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {TIME_SLOTS.map((timeSlot) => (
                        <tr key={timeSlot}>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => toggleTimeSlot(timeSlot)}
                              className={`px-4 py-2 text-sm font-bold rounded-2xl transition-all duration-300 transform hover:scale-110 shadow-lg ${getTimeHeaderColor(timeSlot)}`}
                            >
                              {timeSlot}
                            </button>
                          </td>
                          {Object.keys(DAYS).map((day) => (
                            <td key={day} className="px-4 py-3 text-center">
                              <button
                                onClick={() => toggleSingleTimeSlot(day as Day, timeSlot)}
                                className={`w-12 h-12 rounded-2xl transition-all duration-300 transform hover:scale-110 shadow-lg ${getTimeSlotColor(day as Day, timeSlot)}`}
                              >
                                {availabilityGrid[day as Day][timeSlot] ? '✓' : '✗'}
                              </button>
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="text-sm text-gray-600 mt-4 text-center space-y-2">
                  <p>💡 <strong>Gün başlıklarına tıklayarak</strong> o günün tamamını müsait/müsait değil yapabilirsiniz</p>
                  <p>💡 <strong>Saat başlıklarına tıklayarak</strong> o saatin tüm günlerdeki durumunu değiştirebilirsiniz</p>
                  <p>💡 <strong>Yeşil kutular</strong> = Müsait, <strong>Kırmızı kutular</strong> = Müsait değil</p>
                  <p>💡 <strong>Tek tek saatlere tıklayarak</strong> o saatleri değiştirebilirsiniz</p>
                </div>
              </div>

              <div className="flex justify-end space-x-4">
                <button
                  onClick={() => {
                    setShowAddForm(false)
                    setEditingInstructor(null)
                  }}
                  className="px-6 py-3 bg-gray-500 text-white rounded-2xl hover:bg-gray-600 transition-colors font-bold"
                >
                  İptal
                </button>
                <button
                  onClick={editingInstructor ? handleUpdateInstructor : handleAddInstructor}
                  className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-2xl hover:from-blue-600 hover:to-purple-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-110 font-bold"
                >
                  {editingInstructor ? 'Güncelle' : 'Ekle'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
