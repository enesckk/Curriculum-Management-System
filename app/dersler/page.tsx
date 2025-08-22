'use client'

import { useState, useEffect } from 'react'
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
  
  // Dersleri kategorilere ayır
  const categorizeCourses = () => {
    const categories = {
      tum: courses,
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

  const categorizedCourses = categorizeCourses()
  const groupedCourses = groupCoursesByDepartment()
  
  const [formData, setFormData] = useState({
    course_id: '',
    name: '',
    department: '',
    level: 'Lisans' as 'Lisans' | 'Yüksek Lisans' | 'Doktora',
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
      level: 'Lisans',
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
      level: (course.level as 'Lisans' | 'Yüksek Lisans' | 'Doktora') || 'Lisans',
      course_type: course.course_type || 'zorunlu',
      is_laboratory: course.is_laboratory || false,
      target_class: course.target_class || '',
      ects: course.ects,
      sections: course.sections.map(section => ({
        section_id: section.section_id,
        expected_enrollment: section.expected_enrollment,
        meetings_per_week: section.meetings_per_week,
        duration_slots: section.duration_slots,
        candidate_instructors: section.candidate_instructors,
      })),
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
      level: 'Lisans',
      course_type: 'zorunlu',
      is_laboratory: false,
      target_class: '',
      ects: 6,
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
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center">
              <button
                onClick={() => router.push('/')}
                className="mr-4 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              <h1 className="text-xl font-bold text-gray-900 dark:text-white">
                Ders Yönetimi
              </h1>
            </div>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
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
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {editingCourse ? 'Ders Düzenle' : 'Yeni Ders Ekle'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ders Kodu *
                </label>
                <input
                  type="text"
                  value={formData.course_id}
                  onChange={(e) => setFormData({ ...formData, course_id: e.target.value })}
                  placeholder="MAT101"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ders Adı *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Matematik I"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Bölüm
                </label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  placeholder="Matematik"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Seviye
                </label>
                <select
                  value={formData.level}
                  onChange={(e) => setFormData({ ...formData, level: e.target.value as 'Lisans' | 'Yüksek Lisans' | 'Doktora' })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                >
                  <option value="Lisans">Lisans</option>
                  <option value="Yüksek Lisans">Yüksek Lisans</option>
                  <option value="Doktora">Doktora</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  ECTS
                </label>
                <input
                  type="number"
                  value={formData.ects || ''}
                  onChange={(e) => setFormData({ ...formData, ects: e.target.value ? parseInt(e.target.value) : undefined })}
                  placeholder="6"
                  min="1"
                  max="30"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ders Türü
                </label>
                <select
                  value={formData.course_type}
                  onChange={(e) => setFormData({ ...formData, course_type: e.target.value as 'zorunlu' | 'seçmeli' })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                >
                  <option value="zorunlu">Zorunlu Ders</option>
                  <option value="seçmeli">Seçmeli Ders</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                    <span className="text-sm text-gray-700 dark:text-gray-300">Teorik Ders</span>
                  </label>
                  <label className="flex items-center">
                    <input
                      type="radio"
                      name="is_laboratory"
                      checked={formData.is_laboratory}
                      onChange={() => setFormData({ ...formData, is_laboratory: true })}
                      className="mr-2"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">Laboratuvar Dersi</span>
                  </label>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Hedef Sınıf
                </label>
                <select
                  value={formData.target_class}
                  onChange={(e) => setFormData({ ...formData, target_class: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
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
                <h3 className="text-md font-medium text-gray-900 dark:text-white">
                  Ders Grupları
                </h3>
                <button
                  onClick={addSection}
                  className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700 transition-colors"
                >
                  + Grup Ekle
                </button>
              </div>
              
              <div className="space-y-4">
                {formData.sections.map((section, index) => (
                  <div key={index} className="p-4 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-sm font-medium text-gray-900 dark:text-white">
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
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Beklenen Kayıt
                        </label>
                        <input
                          type="number"
                          value={section.expected_enrollment}
                          onChange={(e) => updateSection(index, 'expected_enrollment', parseInt(e.target.value) || 0)}
                          placeholder="30"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white text-sm"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Haftalık Gün
                        </label>
                        <select
                          value={section.meetings_per_week}
                          onChange={(e) => updateSection(index, 'meetings_per_week', parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white text-sm"
                        >
                          <option value={1}>1 gün</option>
                          <option value={2}>2 gün</option>
                          <option value={3}>3 gün</option>
                          <option value={4}>4 gün</option>
                          <option value={5}>5 gün</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Ders Süresi
                        </label>
                        <select
                          value={section.duration_slots}
                          onChange={(e) => updateSection(index, 'duration_slots', parseInt(e.target.value) || 1)}
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-600 dark:text-white text-sm"
                        >
                          <option value={1}>1 slot (50 dk)</option>
                          <option value={2}>2 slot (100 dk)</option>
                          <option value={3}>3 slot (150 dk)</option>
                          <option value={4}>4 slot (200 dk)</option>
                        </select>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Hoca Seçimi
                        </label>
                        <div className="space-y-1 max-h-32 overflow-y-auto">
                          {setup.instructors?.map(instructor => (
                            <label key={instructor.instructor_id} className="flex items-center text-xs">
                              <input
                                type="checkbox"
                                checked={section.candidate_instructors.includes(instructor.instructor_id)}
                                onChange={(e) => {
                                  const updatedInstructors = e.target.checked
                                    ? [...section.candidate_instructors, instructor.instructor_id]
                                    : section.candidate_instructors.filter(id => id !== instructor.instructor_id)
                                  updateSection(index, 'candidate_instructors', updatedInstructors)
                                }}
                                className="mr-2"
                              />
                              <span className="text-gray-700 dark:text-gray-300">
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
                    level: 'Lisans',
                    course_type: 'zorunlu',
                    is_laboratory: false,
                    target_class: '',
                    ects: 6,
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

        {/* Tab Navigation */}
        <div className="bg-white/90 backdrop-blur-md shadow-lg border-b-2 border-gray-200 mb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex space-x-2 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center py-4 px-6 border-b-4 font-bold text-sm transition-all duration-300 rounded-t-3xl whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-blue-600 text-blue-600 bg-white shadow-xl transform scale-105'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50 hover:border-gray-300'
                  }`}
                >
                  <span className="mr-2 text-lg">{tab.icon}</span>
                  {tab.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Content based on active tab */}
        {activeTab === 'tum' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Tüm Dersler ({courses.length})
              </h2>
            </div>
            
            {!courses || courses.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📚</div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Henüz ders eklenmemiş
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  İlk dersinizi eklemek için yukarıdaki butona tıklayın.
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  İlk Dersi Ekle
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {courses.map((course) => (
                  <div key={course.course_id} className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {course.name}
                          </h3>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            {course.course_id}
                          </span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                            {course.level}
                          </span>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                            {course.ects} ECTS
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            course.course_type === 'zorunlu' 
                              ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' 
                              : 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200'
                          }`}>
                            {course.course_type === 'zorunlu' ? '🔴 Zorunlu' : '🟠 Seçmeli'}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            course.is_laboratory 
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' 
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
                          }`}>
                            {course.is_laboratory ? '🧪 Laboratuvar' : '📚 Teorik'}
                          </span>
                        </div>
                        
                        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                          <p>Bölüm: {course.department}</p>
                          <p>Hedef Sınıf: {course.target_class || 'Belirtilmemiş'}</p>
                          <p>Grup Sayısı: {course.sections?.length || 0}</p>
                          <p>Toplam Öğrenci: {course.sections?.reduce((sum, section) => sum + section.expected_enrollment, 0) || 0}</p>
                        </div>
                        
                        {/* Sections */}
                        <div className="mt-3">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Gruplar:</h4>
                          <div className="flex flex-wrap gap-2">
                            {course.sections?.map((section) => (
                              <div key={section.section_id} className="px-3 py-1 bg-gray-100 dark:bg-gray-600 rounded-full text-xs">
                                Grup {section.section_id}: {section.expected_enrollment} öğrenci, {section.meetings_per_week} gün/hafta
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditCourse(course)}
                          className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteCourse(course.course_id)}
                          className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'ortak' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Ortak Dersler ({categorizedCourses.ortak.length})
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Tüm bölümlerde ortak olarak verilen dersler
              </p>
            </div>
            
            <div className="p-6">
              {categorizedCourses.ortak.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">📖</div>
                  <p className="text-gray-600 dark:text-gray-400">Henüz ortak ders bulunmuyor</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categorizedCourses.ortak.map((course, index) => (
                    <div key={index} className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-blue-900 dark:text-blue-100">{course.name}</h3>
                        <span className="text-xs bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100 px-2 py-1 rounded">
                          {course.course_id}
                        </span>
                      </div>
                      <div className="text-sm text-blue-700 dark:text-blue-300 space-y-1">
                        <p><strong>ECTS:</strong> {course.ects}</p>
                        <p><strong>Tip:</strong> {course.course_type}</p>
                        <p><strong>Hedef:</strong> {course.target_class}</p>
                        <p><strong>Grup:</strong> {course.sections?.length || 0} grup</p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'bolumler' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Bölüme Özel Dersler ({categorizedCourses.bolumOzel.length})
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Her bölümün kendi dersleri (teorik ve laboratuvar)
              </p>
            </div>
            
            <div className="p-6">
              {categorizedCourses.bolumOzel.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">🏢</div>
                  <p className="text-gray-600 dark:text-gray-400">Henüz bölüme özel ders bulunmuyor</p>
                </div>
              ) : (
                <div className="space-y-6">
                  {Object.entries(groupedCourses).map(([department, deptCourses]) => (
                    <div key={department} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                      <h3 className="text-md font-semibold text-gray-900 dark:text-white mb-3">
                        {department} ({deptCourses.length} ders)
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {deptCourses.map((course, index) => (
                          <div key={index} className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-semibold text-green-900 dark:text-green-100">{course.name}</h4>
                              <span className="text-xs bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100 px-2 py-1 rounded">
                                {course.course_id}
                              </span>
                            </div>
                            <div className="text-sm text-green-700 dark:text-green-300 space-y-1">
                              <p><strong>ECTS:</strong> {course.ects}</p>
                              <p><strong>Tip:</strong> {course.course_type}</p>
                              <p><strong>Hedef:</strong> {course.target_class}</p>
                              <p><strong>Grup:</strong> {course.sections?.length || 0} grup</p>
                              {course.is_laboratory && (
                                <p className="text-purple-600 dark:text-purple-400 font-medium">🔬 Laboratuvar Dersi</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'secmeli' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Seçmeli Dersler ({categorizedCourses.secmeli.length})
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Öğrencilerin seçebileceği dersler
              </p>
            </div>
            
            <div className="p-6">
              {categorizedCourses.secmeli.length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">⭐</div>
                  <p className="text-gray-600 dark:text-gray-400">Henüz seçmeli ders bulunmuyor</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {categorizedCourses.secmeli.map((course, index) => (
                    <div key={index} className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-yellow-900 dark:text-yellow-100">{course.name}</h3>
                        <span className="text-xs bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100 px-2 py-1 rounded">
                          {course.course_id}
                        </span>
                      </div>
                      <div className="text-sm text-yellow-700 dark:text-yellow-300 space-y-1">
                        <p><strong>Bölüm:</strong> {course.department}</p>
                        <p><strong>ECTS:</strong> {course.ects}</p>
                        <p><strong>Hedef:</strong> {course.target_class}</p>
                        <p><strong>Grup:</strong> {course.sections?.length || 0} grup</p>
                        {course.is_laboratory && (
                          <p className="text-purple-600 dark:text-purple-400 font-medium">🔬 Laboratuvar Dersi</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
