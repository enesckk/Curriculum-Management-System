'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import { useSetupStore } from '@/lib/store'
import type { Course, Section } from '@/lib/types'

export default function DerslerPage() {
  const router = useRouter()
  const { setSetup, setup } = useSetupStore()
  
  // SSR hydration guard
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])
  
  // Fallback: setup boşsa boş array kullan
  const courses = setup?.courses || []
  

  const [showAddForm, setShowAddForm] = useState(false)
  const [editingCourse, setEditingCourse] = useState<Course | null>(null)
  const [activeTab, setActiveTab] = useState('tum')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCourses, setSelectedCourses] = useState<Set<string>>(new Set())
  const [selectAll, setSelectAll] = useState(false)
  
  // Dersleri kategorilere ayır
  const categorizeCourses = () => {
    const categories = {
      tum: [...courses], // Yeni array oluştur
      ortak: [] as any[],
      bolumOzel: [] as any[],
      secmeli: [] as any[]
    }

    courses.forEach(course => {
      if (course.course_type === 'seçmeli') {
        categories.secmeli.push(course)
      } else if (course.department === 'Genel' || course.name.includes('Temel') || course.name.includes('Matematik') || course.name.includes('Fizik')) {
        categories.ortak.push(course)
      } else {
        // Bölüme özel dersler (hem teorik hem laboratuvar)
        categories.bolumOzel.push(course)
      }
    })

    return categories
  }

  // Bölümlere göre dersleri grupla
  const groupCoursesByDepartment = () => {
    const grouped: { [key: string]: any[] } = {}
    
    courses.forEach(course => {
      const dept = course.department
      if (!grouped[dept]) {
        grouped[dept] = []
      }
      grouped[dept].push(course)
    })
    
    return grouped
  }

  const tabs = [
    { id: 'tum', name: 'Tüm Dersler', icon: '📚' },
    { id: 'ortak', name: 'Ortak Dersler', icon: '📖' },
    { id: 'bolumler', name: 'Bölüme Özel', icon: '🏢' },
    { id: 'secmeli', name: 'Seçmeli Dersler', icon: '⭐' }
  ]

  // Tab değiştirme fonksiyonu
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId)
    setSearchTerm('') // Arama kutusunu temizle
  }

  const categorizedCourses = categorizeCourses()
  const groupedCourses = groupCoursesByDepartment()
  
  // İstatistik hesaplama fonksiyonları
  const getCourseStats = () => {
    const totalCourses = courses.length
    const laboratoryCourses = courses.filter(course => course.is_laboratory).length
    const theoreticalCourses = totalCourses - laboratoryCourses
    const electiveCourses = courses.filter(course => course.course_type === 'seçmeli').length
    const mandatoryCourses = totalCourses - electiveCourses
    
    return {
      totalCourses,
      laboratoryCourses,
      theoreticalCourses,
      electiveCourses,
      mandatoryCourses
    }
  }

  const stats = getCourseStats()

  // Arama fonksiyonu (tüm tablar için)
  const filterCourses = (courseList: any[]) => {
    if (!searchTerm.trim()) return courseList
    
    return courseList.filter(course => 
      course.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.course_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.target_class?.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }
  
  const [formData, setFormData] = useState({
    course_id: '',
    name: '',
    department: '',
    level: 'Ön Lisans' as 'Ön Lisans' | 'Lisans' | 'Yüksek Lisans' | 'Doktora',
    course_type: 'zorunlu' as 'zorunlu' | 'seçmeli',
    is_laboratory: false,
    target_class: '',
    ects: undefined as number | undefined,
    sections: [{
      section_id: 'A',
      expected_enrollment: 30,
      meetings_per_week: 3,
      duration_slots: 2,
      candidate_instructors: [] as string[],
    }] as Section[],
  })

  const handleAddCourse = () => {
    if (!formData.course_id.trim() || !formData.name.trim()) {
      alert('Ders Kodu ve Ders Adı zorunludur!')
      return
    }

    const newCourse: Course = {
      course_id: formData.course_id,
      name: formData.name,
      department: formData.department,
      level: formData.level,
      course_type: formData.course_type,
      is_laboratory: formData.is_laboratory,
      target_class: formData.target_class,
      ects: formData.ects,
      sections: formData.sections.map(section => ({
        ...section,
        meeting_patterns: [],
        room_type_required: formData.is_laboratory ? 'lab' : 'lecture',
        equipment_required: [],
        fixed_time: [],
        fixed_room: undefined,
        linked_with: [],
        precedence_after: [],
      })),
    }

    setSetup({
      ...setup,
      courses: [...courses, newCourse]
    })

    // Formu temizle
    setFormData({
      course_id: '',
      name: '',
      department: '',
      level: 'Ön Lisans',
      course_type: 'zorunlu',
      is_laboratory: false,
      target_class: '',
      ects: undefined,
      sections: [{
        section_id: 'A',
        expected_enrollment: 30,
        meetings_per_week: 3,
        duration_slots: 2,
        candidate_instructors: [],
      }],
    })
    setShowAddForm(false)
  }

  const handleEditCourse = (course: Course) => {
    setEditingCourse(course)
    setFormData({
      course_id: course.course_id,
      name: course.name,
      department: course.department,
      level: (course.level as 'Ön Lisans' | 'Lisans' | 'Yüksek Lisans' | 'Doktora') || 'Lisans',
      course_type: (course.course_type as 'zorunlu' | 'seçmeli') || 'zorunlu',
      is_laboratory: course.is_laboratory || false,
      target_class: course.target_class || '',
      ects: course.ects,
      sections: course.sections?.map(section => ({
        section_id: section.section_id,
        expected_enrollment: section.expected_enrollment,
        meetings_per_week: section.meetings_per_week,
        duration_slots: section.duration_slots,
        candidate_instructors: section.candidate_instructors || [],
      })) || [],
    })
    setShowAddForm(true)
  }

  const handleUpdateCourse = () => {
    if (!editingCourse) return

    const updatedCourses = courses.map(course => 
      course.course_id === editingCourse.course_id 
        ? { ...course, ...formData }
        : course
    )

    setSetup({
      ...setup,
      courses: updatedCourses
    })

    setEditingCourse(null)
    setShowAddForm(false)
    setFormData({
      course_id: '',
      name: '',
      department: '',
      level: 'Ön Lisans',
      course_type: 'zorunlu',
      is_laboratory: false,
      target_class: '',
      ects: undefined,
      sections: [{
        section_id: 'A',
        expected_enrollment: 30,
        meetings_per_week: 3,
        duration_slots: 2,
        candidate_instructors: [],
      }],
    })
  }

  const handleDeleteCourse = (courseId: string) => {
    if (confirm('Bu dersi silmek istediğinizden emin misiniz?')) {
      const updatedCourses = courses.filter(course => course.course_id !== courseId)
      setSetup({
        ...setup,
        courses: updatedCourses
      })
    }
  }

  // Toplu seçme fonksiyonları
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedCourses(new Set())
      setSelectAll(false)
    } else {
      const currentCourses = getCurrentTabCourses()
      const allIds = new Set(currentCourses.map((course: Course) => course.course_id))
      setSelectedCourses(allIds)
      setSelectAll(true)
    }
  }

  const handleSelectCourse = (courseId: string) => {
    const newSelected = new Set(selectedCourses)
    if (newSelected.has(courseId)) {
      newSelected.delete(courseId)
    } else {
      newSelected.add(courseId)
    }
    setSelectedCourses(newSelected)
    
    const currentCourses = getCurrentTabCourses()
    setSelectAll(newSelected.size === currentCourses.length)
  }

  const handleDeleteSelected = () => {
    if (selectedCourses.size === 0) {
      alert('Lütfen silinecek dersleri seçin!')
      return
    }

    if (confirm(`${selectedCourses.size} dersi silmek istediğinizden emin misiniz?`)) {
      const updatedCourses = courses.filter(
        course => !selectedCourses.has(course.course_id)
      )
      
      setSetup({
        ...setup,
        courses: updatedCourses
      })
      
      setSelectedCourses(new Set())
      setSelectAll(false)
    }
  }

  // Mevcut tab'daki dersleri al
  const getCurrentTabCourses = () => {
    let currentCourses: Course[] = []
    
    switch (activeTab) {
      case 'tum':
        currentCourses = filterCourses(categorizedCourses.tum)
        break
      case 'ortak':
        currentCourses = filterCourses(categorizedCourses.ortak)
        break
      case 'bolumler':
        currentCourses = filterCourses(categorizedCourses.bolumOzel)
        break
      case 'secmeli':
        currentCourses = filterCourses(categorizedCourses.secmeli)
        break
      default:
        currentCourses = filterCourses(categorizedCourses.tum)
    }
    
    return currentCourses
  }

  const addSection = () => {
    const newSectionId = String.fromCharCode(65 + formData.sections.length) // A, B, C, ...
    
    setFormData({
      ...formData,
      sections: [...formData.sections, {
        section_id: newSectionId,
        expected_enrollment: 30,
        meetings_per_week: 3,
        duration_slots: 2,
        candidate_instructors: [],
      }]
    })
  }

  const removeSection = (index: number) => {
    if (formData.sections.length > 1) {
      setFormData({
        ...formData,
        sections: formData.sections.filter((_, i) => i !== index)
      })
    }
  }

  const updateSection = (index: number, field: keyof Section, value: any) => {
    const updatedSections = [...formData.sections]
    updatedSections[index] = { ...updatedSections[index], [field]: value }
    setFormData({ ...formData, sections: updatedSections })
  }

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Yükleniyor...</p>
        </div>
      </div>
    )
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
                📚 Ders Yönetimi
              </h1>
            </div>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="px-6 py-3 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 text-sm font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              + Yeni Ders Ekle
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-8 mb-8">
            <h2 className="text-2xl font-bold text-[#0a294e] mb-6">
              {editingCourse ? 'Ders Düzenle' : 'Yeni Ders Ekle'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Ders Kodu *
                </label>
                <input
                  type="text"
                  value={formData.course_id}
                  onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}
                  placeholder="MAT101"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Ders Adı *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Matematik I"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Bölüm
                </label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="Matematik"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Seviye
                </label>
                <select
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value as 'Ön Lisans' | 'Lisans' | 'Yüksek Lisans' | 'Doktora' })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e]"
                >
                  <option value="Ön Lisans">Ön Lisans</option>
                  <option value="Lisans">Lisans</option>
                  <option value="Yüksek Lisans">Yüksek Lisans</option>
                  <option value="Doktora">Doktora</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  ECTS
                </label>
                <input
                  type="number"
                  value={formData.ects || ''}
                  onChange={(e) => setFormData({ ...formData, ects: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="6"
                  min="1"
                  max="30"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Ders Türü
                </label>
                <select
                  value={formData.course_type}
                  onChange={(e) => setFormData({ ...formData, course_type: e.target.value as 'zorunlu' | 'seçmeli' })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e]"
                >
                  <option value="zorunlu">Zorunlu Ders</option>
                  <option value="seçmeli">Seçmeli Ders</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Ders Tipi
                </label>
                <div className="flex items-center space-x-4">
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="is_laboratory"
                      checked={!formData.is_laboratory}
                      onChange={() => setFormData({ ...formData, is_laboratory: false })}
                      className="mr-2"
                    />
                    <span className="text-sm text-[#0a294e]">Teorik Ders</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="is_laboratory"
                      checked={formData.is_laboratory}
                      onChange={() => setFormData({ ...formData, is_laboratory: true })}
                      className="mr-2"
                    />
                    <span className="text-sm text-[#0a294e]">Laboratuvar Dersi</span>
                  </label>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Hedef Sınıf
                </label>
                <select
                  value={formData.target_class}
                  onChange={(e) => setFormData({ ...formData, target_class: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e]"
                >
                  <option value="">Sınıf Seçin</option>
                  {setup.departments?.map((dept) => 
                    dept.classes?.map((className) => (
                      <option key={`${dept.name} ${className}`} value={`${dept.name} ${className}`}>
                        {dept.name} {className}
                      </option>
                    )) || []
                  )}
                </select>
              </div>
            </div>
            
            {/* Sections */}
            <div className="mt-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-md font-medium text-[#0a294e]">
                  Ders Grupları
                </h3>
                <button
                  onClick={addSection}
                  className="px-4 py-2 bg-[#bf1e1d] text-white rounded-lg text-sm hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
                >
                  + Grup Ekle
                </button>
              </div>
              
              <div className="space-y-4">
                {formData.sections.map((section, index) => (
                  <div key={index} className="p-4 bg-gradient-to-r from-[#0a294e]/5 to-[#bf1e1d]/5 rounded-xl border-2 border-[#bf1e1d]/20">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-[#0a294e]">
                        Grup {section.section_id}
                      </h4>
                      {formData.sections.length > 1 && (
                        <button
                          onClick={() => removeSection(index)}
                          className="text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#0a294e] mb-1">
                          Beklenen Kayıt
                        </label>
                        <input
                          type="number"
                          value={section.expected_enrollment}
                          onChange={(e) => updateSection(index, 'expected_enrollment', parseInt(e.target.value) || 0)}
                          placeholder="30"
                          className="w-full px-3 py-2 border-2 border-gray-300 rounded-md focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500 text-sm"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-[#0a294e] mb-1">
                          Haftalık Gün
                        </label>
                        <select
                          value={section.meetings_per_week}
                          onChange={(e) => updateSection(index, 'meetings_per_week', parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2 border-2 border-gray-300 rounded-md focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] text-sm"
                        >
                          <option value={1}>1 gün</option>
                          <option value={2}>2 gün</option>
                          <option value={3}>3 gün</option>
                          <option value={4}>4 gün</option>
                          <option value={5}>5 gün</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-[#0a294e] mb-1">
                          Ders Süresi
                        </label>
                        <select
                          value={section.duration_slots}
                          onChange={(e) => updateSection(index, 'duration_slots', parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2 border-2 border-gray-300 rounded-md focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] text-sm"
                        >
                          <option value={1}>1 slot (50 dk)</option>
                          <option value={2}>2 slot (100 dk)</option>
                          <option value={3}>3 slot (150 dk)</option>
                          <option value={4}>4 slot (200 dk)</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-[#0a294e] mb-1">
                          Hoca Seçimi
                        </label>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {setup.instructors?.map(instructor => (
                            <label key={instructor.instructor_id} className="flex items-center text-xs">
                              <input
                                type="checkbox"
                                checked={section.candidate_instructors?.includes(instructor.instructor_id) || false}
                                onChange={(e) => {
                                  const currentInstructors = section.candidate_instructors || []
                                  const updatedInstructors = e.target.checked
                                    ? [...currentInstructors, instructor.instructor_id]
                                    : currentInstructors.filter(id => id !== instructor.instructor_id)
                                  updateSection(index, 'candidate_instructors', updatedInstructors)
                                }}
                                className="mr-2"
                              />
                              <span className="text-[#0a294e]">
                                {instructor.name}
                              </span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddForm(false)
                  setEditingCourse(null)
                  setFormData({
                    course_id: '',
                    name: '',
                    department: '',
                    level: 'Ön Lisans',
                    course_type: 'zorunlu',
                    is_laboratory: false,
                    target_class: '',
                    ects: undefined,
                    sections: [{
                      section_id: 'A',
                      expected_enrollment: 30,
                      meetings_per_week: 3,
                      duration_slots: 2,
                      candidate_instructors: [],
                    }],
                  })
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={editingCourse ? handleUpdateCourse : handleAddCourse}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingCourse ? 'Güncelle' : 'Ekle'}
              </button>
            </div>
          </div>
        )}



        {/* İstatistik Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Ders</p>
                <p className="text-3xl font-bold text-[#0a294e]">{stats.totalCourses}</p>
              </div>
              <div className="text-4xl">📚</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Teorik Ders</p>
                <p className="text-3xl font-bold text-[#bf1e1d]">{stats.theoreticalCourses}</p>
              </div>
              <div className="text-4xl">📖</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Laboratuvar</p>
                <p className="text-3xl font-bold text-[#0a294e]">{stats.laboratoryCourses}</p>
              </div>
              <div className="text-4xl">🧪</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Zorunlu</p>
                <p className="text-3xl font-bold text-[#bf1e1d]">{stats.mandatoryCourses}</p>
              </div>
              <div className="text-4xl">📋</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Seçmeli</p>
                <p className="text-3xl font-bold text-[#0a294e]">{stats.electiveCourses}</p>
              </div>
              <div className="text-4xl">⭐</div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white/90 backdrop-blur-md shadow-lg border-b-2 border-[#bf1e1d]/20 mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-2 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={`flex items-center py-4 px-6 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-3xl whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-[#bf1e1d] text-[#bf1e1d] bg-white shadow-xl transform scale-105'
                      : 'border-transparent text-[#0a294e] hover:text-[#bf1e1d] hover:bg-[#0a294e]/5 hover:border-[#bf1e1d]/30'
                  }`}
                >
                  <span className="mr-2 text-lg">{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Search Box - Tüm tablarda göster */}
        <div className="mb-6">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <svg className="h-5 w-5 text-[#0a294e]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <input
                type="text"
                placeholder={`${tabs.find(tab => tab.id === activeTab)?.name} içinde ara...`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="block w-full pl-10 pr-3 py-3 border-2 border-[#0a294e]/20 rounded-xl focus:border-[#bf1e1d] focus:ring-2 focus:ring-[#bf1e1d]/20 transition-all duration-300 bg-white shadow-sm text-[#0a294e] placeholder-gray-500"
              />
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm('')}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-[#bf1e1d] hover:text-[#bf1e1d]/80"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'tum' && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
            <div className="px-6 py-4 border-b-2 border-[#bf1e1d] bg-[#0a294e] text-white">
              <h2 className="text-xl font-bold text-white">
                📚 Tüm Dersler ({filterCourses(courses).length}/{courses.length})
              </h2>
            </div>
            
            {!courses || courses.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-8xl mb-6">📚</div>
                <h3 className="text-2xl font-bold text-[#0a294e] mb-4">
                  Henüz ders eklenmemiş
                </h3>
                <p className="text-gray-600 mb-6 text-lg">
                  İlk dersinizi eklemek için yukarıdaki butona tıklayın.
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-8 py-4 bg-[#bf1e1d] text-white rounded-xl hover:bg-[#bf1e1d]/90 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  🚀 İlk Dersi Ekle
                </button>
              </div>
            ) : searchTerm.trim() && filterCourses(courses).length === 0 ? (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-[#0a294e] mb-2">Ders Bulunamadı</h3>
                <p className="text-gray-600">"{searchTerm}" ile eşleşen ders bulunamadı</p>
              </div>
            ) : (
                              <div className="overflow-x-auto">
                                {/* Toplu İşlem Butonları */}
                                {selectedCourses.size > 0 && (
                                  <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4 mb-4 flex items-center justify-between">
                                    <div className="flex items-center space-x-4">
                                      <span className="text-yellow-800 font-semibold">
                                        {selectedCourses.size} ders seçildi
                                      </span>
                                      <button
                                        onClick={() => setSelectedCourses(new Set())}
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
                                      <span>Seçilenleri Sil ({selectedCourses.size})</span>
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
                        <th className="px-4 py-3 text-left font-bold">📚 Ders Adı</th>
                        <th className="px-3 py-3 text-left font-bold">Kod</th>
                        <th className="px-3 py-3 text-left font-bold">Seviye</th>
                        <th className="px-3 py-3 text-left font-bold">ECTS</th>
                        <th className="px-3 py-3 text-left font-bold">Tip</th>
                        <th className="px-3 py-3 text-left font-bold">Tür</th>
                        <th className="px-3 py-3 text-left font-bold">Bölüm</th>
                        <th className="px-3 py-3 text-left font-bold">Hedef</th>
                        <th className="px-3 py-3 text-center font-bold">Grup</th>
                        <th className="px-3 py-3 text-center font-bold">Öğrenci</th>
                        <th className="px-3 py-3 text-center font-bold">İşlemler</th>
                      </tr>
                    </thead>
                                        <tbody className="divide-y divide-gray-200">
                      {filterCourses(courses).map((course: any) => (
                        <tr key={course.course_id} className={`hover:bg-gray-50 transition-all duration-300 ${
                          selectedCourses.has(course.course_id) ? 'bg-blue-50' : ''
                        }`}>
                          <td className="px-4 py-3 text-center">
                            <input
                              type="checkbox"
                              checked={selectedCourses.has(course.course_id)}
                              onChange={() => handleSelectCourse(course.course_id)}
                              className="w-4 h-4 text-[#bf1e1d] bg-gray-100 border-gray-300 rounded focus:ring-[#bf1e1d] focus:ring-2"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <div className="font-bold text-[#0a294e] text-base">{course.name}</div>
                          </td>
                          <td className="px-3 py-3">
                            <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                            {course.course_id}
                          </span>
                          </td>
                          <td className="px-3 py-3">
                            <span className="text-xs bg-[#bf1e1d] text-white px-2 py-1 rounded font-semibold">
                            {course.level}
                          </span>
                          </td>
                          <td className="px-3 py-3">
                            <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                              {course.ects}
                          </span>
                          </td>
                          <td className="px-3 py-3">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            course.course_type === 'zorunlu' 
                                ? 'bg-[#bf1e1d] text-white' 
                                : 'bg-[#0a294e] text-white'
                          }`}>
                              {course.course_type === 'zorunlu' ? 'Zorunlu' : 'Seçmeli'}
                          </span>
                          </td>
                          <td className="px-3 py-3">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            course.is_laboratory 
                                ? 'bg-[#bf1e1d] text-white' 
                                : 'bg-[#0a294e] text-white'
                          }`}>
                              {course.is_laboratory ? 'Lab' : 'Teorik'}
                          </span>
                          </td>
                          <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                            {course.department}
                          </td>
                          <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                            {course.target_class || 'Belirtilmemiş'}
                          </td>
                          <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                            {course.sections?.length || 0}
                          </td>
                          <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                            {course.sections?.reduce((sum: number, section: any) => sum + section.expected_enrollment, 0) || 0}
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex items-center justify-center space-x-1">
                        <button
                          onClick={() => handleEditCourse(course)}
                                className="p-1.5 text-[#0a294e] hover:text-[#0a294e]/80 hover:bg-[#0a294e]/10 rounded transition-all duration-300"
                                title="Düzenle"
                        >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(course.course_id)}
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
          </div>
        )}

        {activeTab === 'ortak' && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
            <div className="px-6 py-4 border-b-2 border-[#bf1e1d] bg-[#0a294e] text-white">
              <h2 className="text-xl font-bold text-white">
                📖 Ortak Dersler ({filterCourses(categorizedCourses.ortak).length}/{categorizedCourses.ortak.length})
              </h2>
              <p className="text-sm text-white/90 mt-1">
                Tüm bölümlerde ortak olarak verilen dersler
              </p>
            </div>
            
            <div className="p-6">
              {categorizedCourses.ortak.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-8xl mb-6">📖</div>
                  <h3 className="text-2xl font-bold text-[#0a294e] mb-4">
                    Henüz ortak ders bulunmuyor
                  </h3>
                  <p className="text-gray-600 mb-6 text-lg">
                    Ortak dersler burada görüntülenecek.
                  </p>
                </div>
              ) : searchTerm.trim() && filterCourses(categorizedCourses.ortak).length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold text-[#0a294e] mb-2">Ortak Ders Bulunamadı</h3>
                  <p className="text-gray-600">"{searchTerm}" ile eşleşen ortak ders bulunamadı</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
                    <thead className="bg-[#0a294e] text-white">
                      <tr>
                        <th className="px-4 py-3 text-left font-bold">📚 Ders Adı</th>
                        <th className="px-3 py-3 text-left font-bold">Kod</th>
                        <th className="px-3 py-3 text-left font-bold">Kategori</th>
                        <th className="px-3 py-3 text-left font-bold">Tip</th>
                        <th className="px-3 py-3 text-left font-bold">ECTS</th>
                        <th className="px-3 py-3 text-left font-bold">Hedef</th>
                        <th className="px-3 py-3 text-center font-bold">Grup</th>
                        <th className="px-3 py-3 text-center font-bold">Öğrenci</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filterCourses(categorizedCourses.ortak).map((course, index) => (
                        <tr key={index} className="hover:bg-gray-50 transition-all duration-300">
                          <td className="px-4 py-3">
                            <div className="font-bold text-[#0a294e] text-base">{course.name}</div>
                          </td>
                          <td className="px-3 py-3">
                            <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                          {course.course_id}
                        </span>
                          </td>
                          <td className="px-3 py-3">
                            <span className="px-2 py-1 rounded text-xs font-semibold bg-[#bf1e1d] text-white">
                              Ortak
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              course.course_type === 'zorunlu' 
                                ? 'bg-[#bf1e1d] text-white' 
                                : 'bg-[#0a294e] text-white'
                            }`}>
                              {course.course_type === 'zorunlu' ? 'Zorunlu' : 'Seçmeli'}
                            </span>
                          </td>
                          <td className="px-3 py-3">
                            <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                              {course.ects}
                            </span>
                          </td>
                          <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                            {course.target_class || 'Belirtilmemiş'}
                          </td>
                          <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                            {course.sections?.length || 0}
                          </td>
                          <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                            {course.sections?.reduce((sum: number, section: any) => sum + section.expected_enrollment, 0) || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'bolumler' && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
            <div className="px-6 py-4 border-b-2 border-[#bf1e1d] bg-[#0a294e] text-white">
              <h2 className="text-xl font-bold text-white">
                🏢 Bölüme Özel Dersler ({categorizedCourses.bolumOzel.length})
              </h2>
              <p className="text-sm text-white/90 mt-1">
                Her bölümün kendi dersleri (teorik ve laboratuvar)
              </p>
            </div>
            
            <div className="p-6">
              {categorizedCourses.bolumOzel.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-8xl mb-6">🏢</div>
                  <h3 className="text-2xl font-bold text-[#0a294e] mb-4">
                    Henüz bölüme özel ders bulunmuyor
                  </h3>
                  <p className="text-gray-600 mb-6 text-lg">
                    Bölüme özel dersler burada görüntülenecek.
                  </p>
                </div>
              ) : (
                <div className="space-y-8">
                  {Object.entries(groupedCourses).map(([department, deptCourses]) => {
                    const filteredDeptCourses = filterCourses(deptCourses)
                    return (
                    <div key={department} className="bg-gradient-to-r from-[#0a294e]/5 to-[#bf1e1d]/5 rounded-xl p-6 border-2 border-[#bf1e1d]/20">
                      <h3 className="text-lg font-bold text-[#0a294e] mb-4 border-b-2 border-[#bf1e1d]/30 pb-2">
                        🏢 {department} ({filteredDeptCourses.length}/{deptCourses.length} ders)
                      </h3>
                      {searchTerm.trim() && filteredDeptCourses.length === 0 ? (
                        <div className="text-center py-8">
                          <div className="text-4xl mb-4">🔍</div>
                          <h4 className="text-lg font-bold text-[#0a294e] mb-2">
                            Arama sonucu bulunamadı
                          </h4>
                          <p className="text-gray-600 text-sm">
                            "{searchTerm}" için {department} bölümünde sonuç bulunamadı.
                          </p>
                        </div>
                      ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
                          <thead className="bg-[#0a294e] text-white">
                            <tr>
                              <th className="px-4 py-3 text-left font-bold">📚 Ders Adı</th>
                              <th className="px-3 py-3 text-left font-bold">Kod</th>
                              <th className="px-3 py-3 text-left font-bold">Kategori</th>
                              <th className="px-3 py-3 text-left font-bold">Tip</th>
                              <th className="px-3 py-3 text-left font-bold">ECTS</th>
                              <th className="px-3 py-3 text-left font-bold">Hedef</th>
                              <th className="px-3 py-3 text-center font-bold">Grup</th>
                              <th className="px-3 py-3 text-center font-bold">Öğrenci</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-200">
                            {filterCourses(deptCourses).map((course, index) => (
                              <tr key={index} className="hover:bg-gray-50 transition-all duration-300">
                                <td className="px-4 py-3">
                                  <div className="font-bold text-[#0a294e] text-base">{course.name}</div>
                                </td>
                                <td className="px-3 py-3">
                                  <span className="text-xs bg-[#bf1e1d] text-white px-2 py-1 rounded font-semibold">
                                {course.course_id}
                              </span>
                                </td>
                                <td className="px-3 py-3">
                                  <div className="flex flex-col space-y-1">
                                    <span className="px-2 py-1 rounded text-xs font-semibold bg-[#0a294e] text-white">
                                      Bölüme Özel
                                    </span>
                              {course.is_laboratory && (
                                      <span className="px-2 py-1 rounded text-xs font-semibold bg-[#bf1e1d] text-white">
                                        Lab
                                      </span>
                              )}
                            </div>
                                </td>
                                <td className="px-3 py-3">
                                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                                    course.course_type === 'zorunlu' 
                                      ? 'bg-[#bf1e1d] text-white' 
                                      : 'bg-[#0a294e] text-white'
                                  }`}>
                                    {course.course_type === 'zorunlu' ? 'Zorunlu' : 'Seçmeli'}
                                  </span>
                                </td>
                                <td className="px-3 py-3">
                                  <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                                    {course.ects}
                                  </span>
                                </td>
                                <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                                  {course.target_class || 'Belirtilmemiş'}
                                </td>
                                <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                                  {course.sections?.length || 0}
                                </td>
                                <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                                  {course.sections?.reduce((sum: number, section: any) => sum + section.expected_enrollment, 0) || 0}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      )}
                    </div>
                  )})}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'secmeli' && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
            <div className="px-6 py-4 border-b-2 border-[#bf1e1d] bg-[#0a294e] text-white">
              <h2 className="text-xl font-bold text-white">
                ⭐ Seçmeli Dersler ({filterCourses(categorizedCourses.secmeli).length}/{categorizedCourses.secmeli.length})
              </h2>
              <p className="text-sm text-white/90 mt-1">
                Öğrencilerin seçebileceği dersler
              </p>
            </div>
            
            <div className="p-6">
              {categorizedCourses.secmeli.length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-8xl mb-6">⭐</div>
                  <h3 className="text-2xl font-bold text-[#0a294e] mb-4">
                    Henüz seçmeli ders bulunmuyor
                  </h3>
                  <p className="text-gray-600 mb-6 text-lg">
                    Seçmeli dersler burada görüntülenecek.
                  </p>
                </div>
              ) : searchTerm.trim() && filterCourses(categorizedCourses.secmeli).length === 0 ? (
                <div className="text-center py-16">
                  <div className="text-6xl mb-4">🔍</div>
                  <h3 className="text-xl font-bold text-[#0a294e] mb-2">Seçmeli Ders Bulunamadı</h3>
                  <p className="text-gray-600">"{searchTerm}" ile eşleşen seçmeli ders bulunamadı</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
                    <thead className="bg-[#0a294e] text-white">
                      <tr>
                        <th className="px-4 py-3 text-left font-bold">📚 Ders Adı</th>
                        <th className="px-3 py-3 text-left font-bold">Kod</th>
                        <th className="px-3 py-3 text-left font-bold">Kategori</th>
                        <th className="px-3 py-3 text-left font-bold">Bölüm</th>
                        <th className="px-3 py-3 text-left font-bold">ECTS</th>
                        <th className="px-3 py-3 text-left font-bold">Hedef</th>
                        <th className="px-3 py-3 text-center font-bold">Grup</th>
                        <th className="px-3 py-3 text-center font-bold">Öğrenci</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filterCourses(categorizedCourses.secmeli).map((course, index) => (
                        <tr key={index} className="hover:bg-gray-50 transition-all duration-300">
                          <td className="px-4 py-3">
                            <div className="font-bold text-[#0a294e] text-base">{course.name}</div>
                          </td>
                          <td className="px-3 py-3">
                            <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                          {course.course_id}
                        </span>
                          </td>
                          <td className="px-3 py-3">
                            <div className="flex flex-col space-y-1">
                              <span className="px-2 py-1 rounded text-xs font-semibold bg-[#bf1e1d] text-white">
                                Seçmeli
                              </span>
                        {course.is_laboratory && (
                                <span className="px-2 py-1 rounded text-xs font-semibold bg-[#bf1e1d] text-white">
                                  Lab
                                </span>
                        )}
                      </div>
                          </td>
                          <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                            {course.department}
                          </td>
                          <td className="px-3 py-3">
                            <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                              {course.ects}
                            </span>
                          </td>
                          <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                            {course.target_class || 'Belirtilmemiş'}
                          </td>
                          <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                            {course.sections?.length || 0}
                          </td>
                          <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                            {course.sections?.reduce((sum: number, section: any) => sum + section.expected_enrollment, 0) || 0}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
