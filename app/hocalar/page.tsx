'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSetupStore } from '@/lib/store'
import type { Instructor, DayTimeBand, Day } from '@/lib/types'

interface Department {
  name: string
  sub_departments: string[]
}

export default function HocalarPage() {
  const router = useRouter()
  const { setSetup, ...setup } = useSetupStore()
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null)
  const [departments, setDepartments] = useState<Department[]>([])
  const [formData, setFormData] = useState({
    instructor_id: '',
    name: '',
    email: '',
    department: '',
    title: 'Öğretim Üyesi' as 'Profesör' | 'Doçent' | 'Öğretim Üyesi' | 'Araştırma Görevlisi' | 'Asistan',
    availability: [] as DayTimeBand[],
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
        console.log('Yüklenen bölümler:', deptData)
        setDepartments(deptData)
      } catch (error) {
        console.error('Bölümler yüklenirken hata:', error)
      }
    }
    loadDepartments()
  }, [])

  const handleAddInstructor = () => {
    if (!formData.instructor_id.trim() || !formData.name.trim()) {
      alert('Hoca ID ve Hoca Adı zorunludur!')
      return
    }

    const newInstructor: Instructor = {
      instructor_id: formData.instructor_id,
      name: formData.name,
      department: formData.department,
      title: formData.title,
      availability: formData.availability,
      preferred_days: [],
      preferred_timebands: [],
      avoid_timebands: [],
      max_hours_per_day: 6,
      max_hours_per_week: 20,
      eligible_departments: formData.eligible_departments,
      eligible_programs: formData.eligible_programs,
    }

    setSetup({
      ...setup,
      instructors: [...setup.instructors, newInstructor]
    })

    // Formu temizle
    setFormData({
      instructor_id: '',
      name: '',
      email: '',
      department: '',
      title: 'Öğretim Üyesi',
      availability: [],
      eligible_departments: [],
      eligible_programs: [],
    })
    setShowAddForm(false)
  }

  const handleEditInstructor = (instructor: Instructor) => {
    setEditingInstructor(instructor)
    setFormData({
      instructor_id: instructor.instructor_id,
      name: instructor.name,
      email: '',
      department: instructor.department || '',
      title: instructor.title || 'Öğretim Üyesi',
      availability: instructor.availability || [],
      eligible_departments: instructor.eligible_departments || [],
      eligible_programs: instructor.eligible_programs || [],
    })
    setShowAddForm(true)
  }

  const handleUpdateInstructor = () => {
    if (!editingInstructor) return

    const updatedInstructors = setup.instructors.map(instructor => 
      instructor.instructor_id === editingInstructor.instructor_id 
        ? { ...instructor, ...formData }
        : instructor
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
      availability: [],
      eligible_departments: [],
      eligible_programs: [],
    })
  }

  const handleDeleteInstructor = (instructorId: string) => {
    if (confirm('Bu hocayı silmek istediğinizden emin misiniz?')) {
      const updatedInstructors = setup.instructors.filter(instructor => instructor.instructor_id !== instructorId)
      setSetup({
        ...setup,
        instructors: updatedInstructors
      })
    }
  }

  const toggleAvailability = (day: string, time: string) => {
    const isAvailable = formData.availability.some(av =>
      av.day === day &&
      av.range.start <= time &&
      av.range.end > time
    )

    if (isAvailable) {
      const newAvailability = formData.availability.filter(av =>
        !(av.day === day && av.range.start <= time && av.range.end > time)
      )
      setFormData({ ...formData, availability: newAvailability })
    } else {
      const currentAv = formData.availability.find(av => av.day === day)
      
      if (currentAv) {
        const updatedAv = formData.availability.map(av => {
          if (av.day === day) {
            return {
              ...av,
              range: {
                start: av.range.start <= time ? av.range.start : time,
                end: av.range.end > time ? av.range.end : time
              }
            }
          }
          return av
        })
        setFormData({ ...formData, availability: updatedAv })
      } else {
        setFormData({
          ...formData,
          availability: [...formData.availability, {
            day: day as Day,
            range: { start: time, end: time }
          }]
        })
      }
    }
  }

  const toggleProgram = (programName: string) => {
    const isSelected = formData.eligible_programs.includes(programName)
    if (isSelected) {
      setFormData({
        ...formData,
        eligible_programs: formData.eligible_programs.filter(p => p !== programName)
      })
    } else {
      setFormData({
        ...formData,
        eligible_programs: [...formData.eligible_programs, programName]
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

  const timeSlots = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00']
  const days = setup?.term?.time_grid?.days || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']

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
                Hoca Yönetimi
              </h1>
            </div>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              + Yeni Hoca Ekle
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
              {editingInstructor ? 'Hoca Düzenle' : 'Yeni Hoca Ekle'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Hoca ID *
                </label>
                <input
                  type="text"
                  value={formData.instructor_id}
                  onChange={(e) => setFormData({ ...formData, instructor_id: e.target.value })}
                  placeholder="PROF001"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Hoca Adı *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Dr. Ahmet Yılmaz"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  E-posta
                </label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="ahmet.yilmaz@universite.edu.tr"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Bölüm
                </label>
                <select
                  value={formData.department}
                  onChange={(e) => handleDepartmentChange(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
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
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Unvan
                </label>
                <select
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value as any })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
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
              <div className="mt-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Ders Verebileceği Programlar (İstediğiniz programları seçin)
                </label>
                
                <div className="space-y-4">
                  {formData.department === 'Genel' ? (
                    // Genel seçilirse tüm bölümlerin programlarını göster
                    departments.map((dept) => (
                      <div key={dept.name} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                        <div className="font-medium text-gray-900 dark:text-white mb-3">
                          {dept.name}
                        </div>
                        <div className="ml-4 space-y-2">
                          {dept.sub_departments.map((program) => (
                            <div key={program} className="flex items-center">
                              <input
                                type="checkbox"
                                id={`program-${program}`}
                                checked={formData.eligible_programs.includes(program)}
                                onChange={() => toggleProgram(program)}
                                className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                              />
                              <label htmlFor={`program-${program}`} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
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
                        <div className="border border-gray-200 dark:border-gray-600 rounded-lg p-4">
                          <div className="font-medium text-gray-900 dark:text-white mb-3">
                            {selectedDept.name} Programları
                          </div>
                          <div className="space-y-2">
                            {selectedDept.sub_departments.map((program) => (
                              <div key={program} className="flex items-center">
                                <input
                                  type="checkbox"
                                  id={`program-${program}`}
                                  checked={formData.eligible_programs.includes(program)}
                                  onChange={() => toggleProgram(program)}
                                  className="h-4 w-4 text-green-600 focus:ring-green-500 border-gray-300 rounded"
                                />
                                <label htmlFor={`program-${program}`} className="ml-2 text-sm text-gray-700 dark:text-gray-300">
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
                {formData.eligible_programs.length > 0 && (
                  <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                    <h4 className="text-sm font-medium text-blue-900 dark:text-blue-100 mb-2">
                      Seçili Programlar ({formData.eligible_programs.length})
                    </h4>
                    <div className="flex flex-wrap gap-2">
                      {formData.eligible_programs.map((program) => (
                        <span
                          key={program}
                          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-100"
                        >
                          {program}
                          <button
                            type="button"
                            onClick={() => toggleProgram(program)}
                            className="ml-1 inline-flex items-center justify-center w-4 h-4 rounded-full text-blue-400 hover:bg-blue-200 hover:text-blue-500 focus:outline-none"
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
            
            {/* Availability Grid */}
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                Müsaitlik Durumu (Hafta İçi 08:00-17:00)
              </label>
              <div className="bg-gray-50 dark:bg-gray-700 p-4 rounded-lg">
                <div className="grid grid-cols-6 gap-2">
                  {/* Saat başlıkları */}
                  <div className="text-center">
                    <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Saat
                    </div>
                    <div className="grid grid-cols-1 gap-1">
                      {timeSlots.map(time => (
                        <div key={time} className="w-12 h-6 text-xs text-gray-600 dark:text-gray-400 flex items-center justify-center font-medium">
                          {time}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Günler */}
                  {days.map((day, dayIndex) => (
                    <div key={day} className="text-center">
                      <div className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                        {day === 'Mon' ? 'Pazartesi' : day === 'Tue' ? 'Salı' : day === 'Wed' ? 'Çarşamba' : day === 'Thu' ? 'Perşembe' : 'Cuma'}
                      </div>
                      <div className="grid grid-cols-1 gap-1">
                        {timeSlots.map(time => {
                          const isAvailable = formData.availability.some(av =>
                            av.day === day &&
                            av.range.start <= time &&
                            av.range.end > time
                          )
                          return (
                            <button
                              key={time}
                              onClick={() => toggleAvailability(day, time)}
                              className={`w-12 h-6 text-xs rounded border transition-colors ${
                                isAvailable
                                  ? 'bg-green-500 text-white border-green-600 hover:bg-green-600'
                                  : 'bg-gray-100 dark:bg-gray-600 text-gray-600 dark:text-gray-400 border-gray-300 dark:border-gray-500 hover:bg-gray-200 dark:hover:bg-gray-500'
                              }`}
                              title={`${day === 'Mon' ? 'Pazartesi' : day === 'Tue' ? 'Salı' : day === 'Wed' ? 'Çarşamba' : day === 'Thu' ? 'Perşembe' : 'Cuma'} ${time}`}
                            >
                              {isAvailable ? '✓' : '○'}
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-green-500 rounded mr-1"></div>
                      <span>Müsait</span>
                    </div>
                    <div className="flex items-center">
                      <div className="w-4 h-4 bg-gray-100 dark:bg-gray-600 rounded mr-1"></div>
                      <span>Müsait değil</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p>Hafta sonu (Cumartesi-Pazar) ders yoktur</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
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
                    availability: [],
                    eligible_departments: [],
                    eligible_programs: [],
                  })
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={editingInstructor ? handleUpdateInstructor : handleAddInstructor}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingInstructor ? 'Güncelle' : 'Ekle'}
              </button>
            </div>
          </div>
        )}

        {/* Instructors List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Hocalar ({setup?.instructors?.length || 0})
            </h2>
          </div>
          
          {!setup?.instructors || setup.instructors.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">👨‍🏫</div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Henüz hoca eklenmemiş
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                İlk hocanızı eklemek için yukarıdaki butona tıklayın.
              </p>
              <button
                onClick={() => setShowAddForm(true)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                İlk Hocayı Ekle
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {setup.instructors.map((instructor) => (
                <div key={instructor.instructor_id} className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                          {instructor.name}
                        </h3>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                          {instructor.instructor_id}
                        </span>
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                          {instructor.title}
                        </span>
                      </div>
                      
                      <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                        <p>E-posta: Belirtilmemiş</p>
                        <p>Bölüm: {instructor.department || 'Belirtilmemiş'}</p>
                        <p>Müsait Gün Sayısı: {instructor.availability?.length || 0}</p>
                        
                        {/* Program Bilgileri */}
                        {instructor.eligible_programs && instructor.eligible_programs.length > 0 && (
                          <div className="mt-2">
                            <p className="font-medium text-gray-700 dark:text-gray-300">Ders Verebileceği Programlar:</p>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {instructor.eligible_programs.slice(0, 5).map((program) => (
                                <span
                                  key={program}
                                  className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100"
                                >
                                  {program}
                                </span>
                              ))}
                              {instructor.eligible_programs.length > 5 && (
                                <span className="text-gray-500 dark:text-gray-400 text-xs">
                                  +{instructor.eligible_programs.length - 5} daha
                                </span>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                      
                      {/* Availability Preview */}
                      {instructor.availability && instructor.availability.length > 0 && (
                        <div className="mt-3">
                          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-2">Müsaitlik:</h4>
                          <div className="flex flex-wrap gap-1">
                            {instructor.availability.map((av, index) => (
                              <span key={index} className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-800 dark:text-green-200 rounded text-xs">
                                {av.day === 'Mon' ? 'Pzt' : av.day === 'Tue' ? 'Sal' : av.day === 'Wed' ? 'Çar' : av.day === 'Thu' ? 'Per' : 'Cum'} {av.range.start}-{av.range.end}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditInstructor(instructor)}
                        className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteInstructor(instructor.instructor_id)}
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
      </div>
    </div>
  )
}
