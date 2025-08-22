'use client'

import { useState, useEffect } from 'react'
import { Assignment, ScheduleResult } from '@/lib/types'

export default function ProgramPage() {
  const [scheduleData, setScheduleData] = useState<ScheduleResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'overview' | 'stats' | 'instructors' | 'schedule' | 'programs'>('overview')
  const [selectedProgramTab, setSelectedProgramTab] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [instructorSearchTerm, setInstructorSearchTerm] = useState('')
  const [favoritePrograms, setFavoritePrograms] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards')
  const [selectedInstructor, setSelectedInstructor] = useState<any>(null)
  const [showInstructorModal, setShowInstructorModal] = useState(false)

  const timeSlots = [
    { time: '08:30-09:20', slot: 1 },
    { time: '09:30-10:20', slot: 2 },
    { time: '10:30-11:20', slot: 3 },
    { time: '11:30-12:20', slot: 4 },
    { time: '13:30-14:20', slot: 5 },
    { time: '14:30-15:20', slot: 6 },
    { time: '15:30-16:20', slot: 7 },
    { time: '16:30-17:20', slot: 8 },
    { time: '17:30-18:20', slot: 9 },
    { time: '18:30-19:20', slot: 10 }
  ]

  const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma']

  useEffect(() => {
    // Önce localStorage'dan arşiv verisi kontrol et
    const archiveData = localStorage.getItem('archiveSchedule')
    if (archiveData) {
      try {
        const parsedData = JSON.parse(archiveData)
        setScheduleData(parsedData)
        localStorage.removeItem('archiveSchedule') // Kullandıktan sonra temizle
        setLoading(false)
        return
      } catch (error) {
        console.error('Arşiv verisi parse hatası:', error)
        localStorage.removeItem('archiveSchedule')
      }
    }
    
    // Arşiv verisi yoksa normal veriyi yükle
    fetchScheduleData()
  }, [])

  const fetchScheduleData = async () => {
    try {
      setLoading(true)
      const response = await fetch('/api/schedule/get')
      if (!response.ok) {
        throw new Error('Program verisi alınamadı')
      }
      const data = await response.json()
      setScheduleData(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Bilinmeyen hata')
    } finally {
      setLoading(false)
    }
  }

  // Programları grupla
  const getProgramsByDepartment = () => {
    if (!scheduleData) return {}

    const grouped: { [key: string]: Assignment[] } = {}

    scheduleData.assignments.forEach(assignment => {
      const department = assignment.course.department

      if (!grouped[department]) {
        grouped[department] = []
      }
      grouped[department].push(assignment)
    })

    return grouped
  }

  // Favori programları localStorage'dan yükle
  useEffect(() => {
    const savedFavorites = localStorage.getItem('favoritePrograms')
    if (savedFavorites) {
      setFavoritePrograms(JSON.parse(savedFavorites))
    }
  }, [])

  // Favori program ekleme/çıkarma
  const toggleFavorite = (programName: string) => {
    const newFavorites = favoritePrograms.includes(programName)
      ? favoritePrograms.filter(p => p !== programName)
      : [...favoritePrograms, programName]
    
    setFavoritePrograms(newFavorites)
    localStorage.setItem('favoritePrograms', JSON.stringify(newFavorites))
  }

  const handleTabChange = (tab: 'overview' | 'stats' | 'instructors' | 'schedule' | 'programs') => {
    setActiveTab(tab)
    // Arama terimlerini temizle
    setSearchTerm('')
    setInstructorSearchTerm('')
  }

  // Programları filtrele
  const getFilteredPrograms = () => {
    const programs = getProgramsByDepartment()
    if (!searchTerm) return programs

    return Object.entries(programs).reduce((acc, [name, assignments]) => {
      if (name.toLowerCase().includes(searchTerm.toLowerCase())) {
        acc[name] = assignments
      }
      return acc
    }, {} as { [key: string]: Assignment[] })
  }

  // Hocaları filtrele
  const getFilteredInstructors = () => {
    if (!scheduleData) return []
    
    const instructorStats = scheduleData.assignments.reduce((acc, assignment) => {
      const instructorId = assignment.instructor.instructor_id
      const instructorName = assignment.instructor.name
      const department = assignment.instructor.department
      if (!acc[instructorId]) {
        acc[instructorId] = { 
          id: instructorId,
          name: instructorName, 
          department, 
          count: 0, 
          courses: new Set(),
          assignments: []
        }
      }
      acc[instructorId].count++
      acc[instructorId].courses.add(assignment.course.name)
      acc[instructorId].assignments.push(assignment)
      return acc
    }, {} as Record<string, { 
      id: string,
      name: string, 
      department: string, 
      count: number, 
      courses: Set<string>,
      assignments: any[]
    }>)
    
    const instructorList = Object.values(instructorStats).sort((a, b) => b.count - a.count)
    
    if (!instructorSearchTerm.trim()) return instructorList
    
    return instructorList.filter(instructor =>
      instructor.name.toLowerCase().includes(instructorSearchTerm.toLowerCase()) ||
      instructor.department.toLowerCase().includes(instructorSearchTerm.toLowerCase())
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 text-lg">Program yükleniyor...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-3xl p-8 text-center">
          <h2 className="text-red-800 text-xl font-bold mb-4">❌ Hata</h2>
          <p className="text-red-600 mb-6">{error}</p>
          <button
            onClick={fetchScheduleData}
            className="bg-red-600 text-white px-6 py-3 rounded-2xl hover:bg-red-700 font-bold"
          >
            🔄 Tekrar Dene
          </button>
        </div>
      </div>
    )
  }

  if (!scheduleData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="text-8xl mb-6">📋</div>
          <h1 className="text-3xl font-bold text-gray-900 mb-4">Program Bulunamadı</h1>
          <p className="text-gray-600 mb-6 text-lg">Henüz bir program oluşturulmamış.</p>
          <button
            onClick={fetchScheduleData}
            className="bg-blue-600 text-white px-8 py-4 rounded-2xl hover:bg-blue-700 font-bold text-lg"
          >
            🔄 Yenile
          </button>
        </div>
      </div>
    )
  }

  const programs = getProgramsByDepartment()

  return (
    <div className="min-h-screen bg-gray-50">
            {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-8">
            {/* Breadcrumb */}
            <div className="flex items-center text-sm text-gray-600 mb-3">
              <span className="hover:text-[#0a294e] transition-colors cursor-pointer">🏠 Ana Sayfa</span>
              <span className="mx-2 text-gray-400">/</span>
              <span className="text-[#0a294e] font-medium">📋 Ders Programı</span>
            </div>
            
            <div>
              <h1 className="text-4xl font-bold text-[#0a294e] mb-3">
                📋 Ders Programı Yönetimi
          </h1>
          <p className="text-gray-600 text-lg">
                Naci Topçuoğlu MYO - {new Date().toLocaleDateString('tr-TR', { year: 'numeric', month: 'long' })}
          </p>
            </div>
          </div>
        </div>
        </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        {/* Hızlı İstatistikler */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Ders</p>
                <p className="text-3xl font-bold text-[#0a294e]">{scheduleData.assignments.length}</p>
              </div>
              <div className="text-4xl">📚</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Program Sayısı</p>
                <p className="text-3xl font-bold text-[#bf1e1d]">{Object.keys(programs).length}</p>
              </div>
              <div className="text-4xl">🎓</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Hoca Sayısı</p>
                <p className="text-3xl font-bold text-[#0a294e]">
                  {new Set(scheduleData.assignments.map(a => a.instructor.instructor_id)).size}
                </p>
              </div>
              <div className="text-4xl">👨‍🏫</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Derslik Sayısı</p>
                <p className="text-3xl font-bold text-[#bf1e1d]">
                  {new Set(scheduleData.assignments.map(a => a.room.name)).size}
                </p>
              </div>
              <div className="text-4xl">🏫</div>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] mb-8">
          <div className="flex flex-wrap border-b-2 border-[#bf1e1d]">
            <button
              onClick={() => handleTabChange('overview')}
              className={`px-6 py-4 font-bold text-sm transition-all duration-300 ${
                activeTab === 'overview'
                  ? 'bg-[#0a294e] text-white border-b-2 border-[#0a294e]'
                  : 'text-[#0a294e] hover:bg-gray-50'
              }`}
            >
              📊 Genel Bakış
            </button>
            
            <button
              onClick={() => handleTabChange('stats')}
              className={`px-6 py-4 font-bold text-sm transition-all duration-300 ${
                activeTab === 'stats'
                  ? 'bg-[#0a294e] text-white border-b-2 border-[#0a294e]'
                  : 'text-[#0a294e] hover:bg-gray-50'
              }`}
            >
              📈 İstatistikler
            </button>
            
            <button
              onClick={() => handleTabChange('instructors')}
              className={`px-6 py-4 font-bold text-sm transition-all duration-300 ${
                activeTab === 'instructors'
                  ? 'bg-[#0a294e] text-white border-b-2 border-[#0a294e]'
                  : 'text-[#0a294e] hover:bg-gray-50'
              }`}
            >
              👨‍🏫 Hoca Analizi
            </button>
            
            <button
              onClick={() => handleTabChange('schedule')}
              className={`px-6 py-4 font-bold text-sm transition-all duration-300 ${
                activeTab === 'schedule'
                  ? 'bg-[#0a294e] text-white border-b-2 border-[#0a294e]'
                  : 'text-[#0a294e] hover:bg-gray-50'
              }`}
            >
              📅 Tüm Program
            </button>
            
            <button
              onClick={() => handleTabChange('programs')}
              className={`px-6 py-4 font-bold text-sm transition-all duration-300 ${
                activeTab === 'programs'
                  ? 'bg-[#0a294e] text-white border-b-2 border-[#0a294e]'
                  : 'text-[#0a294e] hover:bg-gray-50'
              }`}
            >
              📋 Program Bazında
            </button>
          </div>
        </div>

        {/* Tab Content */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-8">
          {activeTab === 'overview' && (
            <div>
          <div className="flex justify-between items-center mb-6">
            <div>
                  <h2 className="text-2xl font-bold text-[#0a294e]">
                ⚡ Hızlı Program Erişimi
              </h2>
              <p className="text-gray-600 mt-2">Sık kullandığınız programlara hızlıca erişin</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('cards')}
                    className={`p-2 rounded-lg transition-colors ${viewMode === 'cards' ? 'bg-[#0a294e] text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                📱
              </button>
              <button
                onClick={() => setViewMode('list')}
                    className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-[#0a294e] text-white' : 'bg-gray-100 text-gray-600'}`}
              >
                📋
              </button>
            </div>
          </div>

          {/* Arama Çubuğu */}
          <div className="mb-6">
            <div className="relative">
              <input
                type="text"
                    placeholder="Program ara..."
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

          {/* Favori Programlar */}
          {favoritePrograms.length > 0 && (
            <div className="mb-6">
                  <h3 className="text-lg font-bold text-[#0a294e] mb-4">⭐ Favori Programlar</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {favoritePrograms.map(programName => {
                  const assignments = getProgramsByDepartment()[programName] || []
                  return (
                        <div key={programName} className="bg-white border-2 border-[#bf1e1d] rounded-xl p-4 hover:shadow-lg transition-all duration-300">
                      <div className="flex justify-between items-start mb-2">
                            <h4 className="font-bold text-[#0a294e] text-sm">{programName}</h4>
                        <button
                          onClick={() => toggleFavorite(programName)}
                              className="text-[#bf1e1d] hover:text-[#bf1e1d]/80"
                        >
                          ⭐
                        </button>
                      </div>
                      <p className="text-xs text-gray-600 mb-3">{assignments.length} ders</p>
                      <button
                        onClick={() => {
                              setActiveTab('programs')
                          setSelectedProgramTab(programName)
                        }}
                            className="w-full bg-[#bf1e1d] text-white py-2 px-3 rounded-lg text-sm font-bold hover:bg-[#bf1e1d]/90 transition-colors"
                      >
                        📋 Programı Görüntüle
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Tüm Programlar */}
          <div>
                <h3 className="text-lg font-bold text-[#0a294e] mb-4">
              📚 Tüm Programlar ({Object.keys(getFilteredPrograms()).length})
            </h3>
            
            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-h-96 overflow-y-auto">
                    {Object.keys(getFilteredPrograms()).length === 0 ? (
                      <div className="col-span-full text-center py-12">
                        <div className="text-6xl mb-4">🔍</div>
                        <h3 className="text-xl font-bold text-[#0a294e] mb-2">Program Bulunamadı</h3>
                        <p className="text-gray-600">"{searchTerm}" ile eşleşen program bulunamadı</p>
                      </div>
                    ) : (
                      Object.entries(getFilteredPrograms()).map(([programName, assignments]) => {
                        const totalHours = assignments.reduce((sum, a) => sum + (a.course.hours_per_week || 0), 0)
                        const instructorCount = new Set(assignments.map(a => a.instructor.name)).size
                        const courseCount = assignments.length
                        
                        return (
                          <div key={programName} className="group bg-white border-2 border-gray-200 rounded-xl p-5 hover:shadow-xl transition-all duration-300 hover:border-[#bf1e1d] hover:scale-105">
                            <div className="flex justify-between items-start mb-3">
                              <h4 className="font-bold text-[#0a294e] text-sm leading-tight">{programName}</h4>
                      <button
                        onClick={() => toggleFavorite(programName)}
                                className={`text-lg transition-colors ${favoritePrograms.includes(programName) ? 'text-[#bf1e1d]' : 'text-gray-300 hover:text-[#bf1e1d]'}`}
                      >
                        {favoritePrograms.includes(programName) ? '⭐' : '☆'}
                      </button>
                    </div>
                            
                            <div className="space-y-3 mb-4">
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-600">📚 Ders Sayısı</span>
                                <span className="text-sm font-bold text-[#0a294e]">{courseCount}</span>
                    </div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-600">👨‍🏫 Hoca Sayısı</span>
                                <span className="text-sm font-bold text-[#0a294e]">{instructorCount}</span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span className="text-xs text-gray-600">⏰ Toplam Saat</span>
                                <span className="text-sm font-bold text-[#0a294e]">{totalHours}h</span>
                              </div>
                            </div>
                            
                            <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                              <div 
                                className="bg-gradient-to-r from-[#0a294e] to-[#bf1e1d] h-2 rounded-full transition-all duration-300"
                                style={{ width: `${Math.min((courseCount / 20) * 100, 100)}%` }}
                              ></div>
                            </div>
                            
                    <button
                      onClick={() => {
                                setActiveTab('programs')
                        setSelectedProgramTab(programName)
                      }}
                              className="w-full bg-gradient-to-r from-[#0a294e] to-[#0a294e]/90 text-white py-2.5 px-3 rounded-lg text-sm font-bold hover:from-[#0a294e]/90 hover:to-[#0a294e] transition-all duration-300 transform group-hover:scale-105"
                    >
                              📋 Programı Görüntüle
                    </button>
                  </div>
                        )
                      })
                    )}
              </div>
            ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {Object.keys(getFilteredPrograms()).length === 0 ? (
                    <div className="text-center py-12">
                      <div className="text-6xl mb-4">🔍</div>
                      <h3 className="text-xl font-bold text-[#0a294e] mb-2">Program Bulunamadı</h3>
                      <p className="text-gray-600">"{searchTerm}" ile eşleşen program bulunamadı</p>
                    </div>
                  ) : (
                    Object.entries(getFilteredPrograms()).map(([programName, assignments]) => {
                      const totalHours = assignments.reduce((sum, a) => sum + (a.course.hours_per_week || 0), 0)
                      const instructorCount = new Set(assignments.map(a => a.instructor.name)).size
                      const courseCount = assignments.length
                      
                      return (
                        <div key={programName} className="group bg-white border border-gray-200 rounded-xl p-4 hover:shadow-lg transition-all duration-300 hover:border-[#bf1e1d]">
                    <div className="flex justify-between items-center">
                      <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                <h4 className="font-bold text-[#0a294e] text-lg">{programName}</h4>
                          <button
                            onClick={() => toggleFavorite(programName)}
                                  className={`text-lg transition-colors ${favoritePrograms.includes(programName) ? 'text-[#bf1e1d]' : 'text-gray-300 hover:text-[#bf1e1d]'}`}
                          >
                            {favoritePrograms.includes(programName) ? '⭐' : '☆'}
                          </button>
                        </div>
                              <div className="grid grid-cols-3 gap-4 text-sm">
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-600">📚</span>
                                  <span className="font-semibold text-[#0a294e]">{courseCount} ders</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-600">👨‍🏫</span>
                                  <span className="font-semibold text-[#0a294e]">{instructorCount} hoca</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className="text-gray-600">⏰</span>
                                  <span className="font-semibold text-[#0a294e]">{totalHours} saat</span>
                                </div>
                        </div>
                      </div>
                      <button
                        onClick={() => {
                                setActiveTab('programs')
                          setSelectedProgramTab(programName)
                        }}
                              className="bg-gradient-to-r from-[#0a294e] to-[#0a294e]/90 text-white py-2.5 px-6 rounded-lg text-sm font-bold hover:from-[#0a294e]/90 hover:to-[#0a294e] transition-all duration-300 transform group-hover:scale-105"
                      >
                        📋 Görüntüle
                      </button>
                    </div>
                  </div>
                      )
                    })
                  )}
              </div>
            )}
          </div>
        </div>
          )}

          {activeTab === 'stats' && (
            <div>
              <h2 className="text-2xl font-bold text-[#0a294e] mb-6">📊 Genel İstatistikler</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl p-6 border-2 border-[#0a294e]">
                  <h3 className="text-lg font-bold text-[#0a294e]">Toplam Ders</h3>
                  <p className="text-3xl font-bold text-[#0a294e]">{scheduleData.assignments.length}</p>
              </div>
                <div className="bg-white rounded-xl p-6 border-2 border-[#bf1e1d]">
                  <h3 className="text-lg font-bold text-[#0a294e]">Program Sayısı</h3>
                  <p className="text-3xl font-bold text-[#bf1e1d]">{Object.keys(programs).length}</p>
              </div>
                <div className="bg-white rounded-xl p-6 border-2 border-[#0a294e]">
                  <h3 className="text-lg font-bold text-[#0a294e]">Hoca Sayısı</h3>
                  <p className="text-3xl font-bold text-[#0a294e]">
                  {new Set(scheduleData.assignments.map(a => a.instructor.instructor_id)).size}
                </p>
              </div>
                <div className="bg-white rounded-xl p-6 border-2 border-[#bf1e1d]">
                  <h3 className="text-lg font-bold text-[#0a294e]">Derslik Sayısı</h3>
                  <p className="text-3xl font-bold text-[#bf1e1d]">
                  {new Set(scheduleData.assignments.map(a => a.room.name)).size}
                </p>
              </div>
            </div>
          </div>
        )}

                    {activeTab === 'instructors' && (
            <div>
              <h2 className="text-2xl font-bold text-[#0a294e] mb-6">👨‍🏫 Hoca İstatistikleri</h2>
              
              {/* Arama Çubuğu */}
              <div className="mb-6">
                <div className="relative">
                  <input
                    type="text"
                    placeholder="Hoca veya bölüm ara..."
                    value={instructorSearchTerm}
                    onChange={(e) => setInstructorSearchTerm(e.target.value)}
                    className="w-full px-4 py-3 pl-12 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                  />
                  <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                    🔍
                  </div>
                  {instructorSearchTerm && (
              <button
                      onClick={() => setInstructorSearchTerm('')}
                      className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                      ✕
              </button>
                  )}
                </div>
            </div>
            
            {(() => {
                const filteredInstructors = getFilteredInstructors()
                const avgLoad = filteredInstructors.reduce((sum, inst) => sum + inst.count, 0) / filteredInstructors.length
              
              return (
                <div className="space-y-6">
                  {/* Özet Kartlar */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white rounded-xl p-6 border-2 border-[#0a294e] text-center">
                        <h3 className="text-lg font-bold text-[#0a294e] mb-2">Aktif Hoca</h3>
                        <p className="text-3xl font-bold text-[#0a294e]">{filteredInstructors.length}</p>
                    </div>
                      <div className="bg-white rounded-xl p-6 border-2 border-[#bf1e1d] text-center">
                        <h3 className="text-lg font-bold text-[#0a294e] mb-2">Ortalama Ders/Hoca</h3>
                        <p className="text-3xl font-bold text-[#bf1e1d]">{avgLoad.toFixed(1)}</p>
                    </div>
                      <div className="bg-white rounded-xl p-6 border-2 border-[#0a294e] text-center">
                        <h3 className="text-lg font-bold text-[#0a294e] mb-2">En Çok Ders</h3>
                        <p className="text-3xl font-bold text-[#0a294e]">{filteredInstructors[0]?.count || 0}</p>
                    </div>
                  </div>
                  
                  {/* Hoca Listesi */}
                  <div>
                      <h3 className="text-lg font-bold text-[#0a294e] mb-4">
                        Hoca Detay Listesi ({filteredInstructors.length})
                      </h3>
                      
                      {filteredInstructors.length === 0 ? (
                        <div className="text-center py-12">
                          <div className="text-6xl mb-4">🔍</div>
                          <h3 className="text-xl font-bold text-[#0a294e] mb-2">Hoca Bulunamadı</h3>
                          <p className="text-gray-600">"{instructorSearchTerm}" ile eşleşen hoca bulunamadı</p>
                        </div>
                      ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                          {filteredInstructors.map((instructor, index) => (
                            <div 
                              key={index} 
                              className="bg-white rounded-xl p-4 border-2 border-gray-200 hover:border-[#bf1e1d] transition-all duration-300 cursor-pointer group" 
                              onClick={() => {
                                setSelectedInstructor(instructor)
                                setShowInstructorModal(true)
                              }}
                            >
                              <div className="font-bold text-[#0a294e] mb-2 group-hover:text-[#bf1e1d] transition-colors">{instructor.name}</div>
                              <div className="text-sm text-gray-600 mb-2">{instructor.department}</div>
                              <div className="flex items-center justify-between">
                                <div className="text-sm font-semibold text-[#0a294e]">{instructor.count} ders</div>
                                <div className="text-sm text-[#bf1e1d]">{instructor.courses.size} farklı ders</div>
                              </div>
                              <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                                <div 
                                  className="bg-gradient-to-r from-[#0a294e] to-[#bf1e1d] h-1.5 rounded-full transition-all duration-300"
                                  style={{ width: `${Math.min((instructor.count / 10) * 100, 100)}%` }}
                                ></div>
                              </div>
                              <div className="text-xs text-gray-500 mt-2 text-center">Detaylar için tıklayın</div>
                        </div>
                      ))}
                    </div>
                      )}
                  </div>
                </div>
              )
            })()}
          </div>
        )}

          {activeTab === 'schedule' && (
            <div>
              <h2 className="text-2xl font-bold text-[#0a294e] mb-6">📅 Tüm Program Tablosu</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                    <tr className="bg-[#0a294e] text-white">
                      <th className="px-4 py-3 text-left text-sm font-bold border border-gray-300">⏰ Saat</th>
                    {days.map(day => (
                        <th key={day} className="px-4 py-3 text-center text-sm font-bold border border-gray-300">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map(timeSlot => (
                    <tr key={timeSlot.slot} className="hover:bg-gray-50">
                        <td className="px-4 py-3 text-sm font-bold text-[#0a294e] bg-gray-100 border border-gray-300">
                        {timeSlot.time}
                      </td>
                      {days.map(day => {
                        const dayAssignments = scheduleData.assignments.filter(
                          assignment => assignment.timeSlot.day === day && assignment.timeSlot.time === timeSlot.time
                        )
                        
                        return (
                            <td key={day} className="px-2 py-3 text-sm border border-gray-300">
                            {dayAssignments.map((assignment, index) => (
                                <div key={index} className="mb-2 p-3 bg-white rounded-lg border-2 border-[#bf1e1d] shadow-sm hover:shadow-md transition-all duration-300">
                                  <div className="font-bold text-[#0a294e] text-xs mb-1">{assignment.course.name}</div>
                                  <div className="text-[#bf1e1d] text-xs font-semibold mb-1">{assignment.instructor.name}</div>
                                  <div className="text-gray-600 text-xs mb-1">{assignment.room.name}</div>
                                  <div className="text-gray-500 text-xs">{assignment.course.hours_per_week} saat/hafta</div>
                              </div>
                            ))}
                          </td>
                        )
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

          {activeTab === 'programs' && (
              <div>
              <h2 className="text-2xl font-bold text-[#0a294e] mb-6">📋 Program Bazında Tablolar</h2>
            
            {/* Program Sekmeleri */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                {Object.entries(programs).map(([departmentName, assignments]) => (
                  <button
                    key={departmentName}
                    onClick={() => setSelectedProgramTab(selectedProgramTab === departmentName ? null : departmentName)}
                    className={`px-4 py-2 rounded-xl font-bold text-sm transition-all duration-300 ${
                      selectedProgramTab === departmentName
                          ? 'bg-gradient-to-r from-[#0a294e] to-[#bf1e1d] text-white shadow-lg transform scale-105'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:scale-105'
                    }`}
                  >
                    {departmentName}
                    <span className="ml-2 text-xs opacity-75">({assignments.length})</span>
                  </button>
                ))}
              </div>
            </div>
            
            {/* Seçili Program Tablosu */}
            {selectedProgramTab && programs[selectedProgramTab] && (
                <div className="border-2 border-[#bf1e1d] rounded-xl overflow-hidden">
                  <div className="bg-gradient-to-r from-[#0a294e]/10 to-[#bf1e1d]/10 px-6 py-4 border-b-2 border-[#bf1e1d]">
                    <h3 className="text-xl font-bold text-[#0a294e]">{selectedProgramTab} Programı</h3>
                  <p className="text-sm text-gray-600">
                    {programs[selectedProgramTab].length} ders • {new Set(programs[selectedProgramTab].map(a => a.instructor.name)).size} hoca
                  </p>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                        <tr className="bg-[#0a294e] text-white">
                          <th className="px-4 py-3 text-left text-sm font-bold border border-gray-300">⏰ Saat</th>
                        {days.map(day => (
                            <th key={day} className="px-4 py-3 text-center text-sm font-bold border border-gray-300">
                            {day}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {timeSlots.map(timeSlot => (
                        <tr key={timeSlot.slot} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-bold text-[#0a294e] bg-gray-100 border border-gray-300">
                            {timeSlot.time}
                          </td>
                          {days.map(day => {
                            const dayAssignments = programs[selectedProgramTab].filter(
                              assignment => assignment.timeSlot.day === day && assignment.timeSlot.time === timeSlot.time
                            )
                            
                            return (
                                <td key={day} className="px-2 py-3 text-sm border border-gray-300">
                                {dayAssignments.map((assignment, index) => (
                                    <div key={index} className="mb-2 p-3 bg-white rounded-lg border-2 border-[#bf1e1d] shadow-sm hover:shadow-md transition-all duration-300">
                                      <div className="font-bold text-[#0a294e] text-sm mb-1">{assignment.course.name}</div>
                                      <div className="text-[#bf1e1d] text-xs font-semibold mb-1">{assignment.instructor.name}</div>
                                      <div className="text-gray-600 text-xs mb-1">{assignment.room.name}</div>
                                      <div className="text-gray-500 text-xs">{assignment.course.hours_per_week} saat/hafta</div>
                                  </div>
                                ))}
                              </td>
                            )
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                
                {/* Program Ders Listesi */}
                  <div className="p-6 border-t-2 border-[#bf1e1d] bg-gradient-to-r from-[#0a294e]/5 to-[#bf1e1d]/5">
                    <h4 className="font-bold text-[#0a294e] mb-4">📚 Program Dersleri</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(() => {
                      const courseStats = programs[selectedProgramTab].reduce((acc, assignment) => {
                        const courseName = assignment.course.name
                        if (!acc[courseName]) {
                          acc[courseName] = {
                            name: courseName,
                            hours: assignment.course.hours_per_week,
                            type: assignment.course.course_type,
                            isLab: assignment.course.is_laboratory,
                            instructor: assignment.instructor.name,
                            count: 0
                          }
                        }
                        acc[courseName].count++
                        return acc
                      }, {} as Record<string, any>)
                      
                      return Object.values(courseStats).map((course: any, index) => (
                          <div key={index} className="bg-white rounded-xl p-4 border-2 border-gray-200 hover:border-[#bf1e1d] shadow-sm hover:shadow-md transition-all duration-300">
                            <div className="font-bold text-[#0a294e] text-sm mb-2">{course.name}</div>
                            <div className="text-sm text-gray-600 mb-2">{course.instructor}</div>
                            <div className="text-sm font-semibold text-[#bf1e1d] mb-2">{course.hours} saat/hafta</div>
                          <div className="text-xs text-gray-500">
                            {course.isLab ? '🔬 Laboratuvar' : '📖 Teorik'} • {course.type}
                          </div>
                        </div>
                      ))
                    })()}
                  </div>
                </div>
              </div>
            )}
            
            {/* Program Seçilmediğinde */}
            {!selectedProgramTab && (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">📋</div>
                  <h3 className="text-xl font-bold text-[#0a294e] mb-2">Program Seçin</h3>
                <p className="text-gray-600">Yukarıdaki sekmelerden bir program seçerek ders programını görüntüleyin</p>
              </div>
            )}
          </div>
        )}
        </div>

        {/* Hoca Detay Modal */}
        {showInstructorModal && selectedInstructor && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="bg-gradient-to-r from-[#0a294e] to-[#bf1e1d] text-white p-6 rounded-t-xl">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold mb-2">👨‍🏫 {selectedInstructor.name}</h2>
                    <p className="text-white/80">{selectedInstructor.department}</p>
                  </div>
                  <button
                    onClick={() => setShowInstructorModal(false)}
                    className="text-white/80 hover:text-white text-2xl font-bold"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Modal Content */}
              <div className="p-6 space-y-6">
                {/* Özet Kartlar */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="bg-gradient-to-br from-[#0a294e]/10 to-[#0a294e]/5 rounded-xl p-4 border-2 border-[#0a294e]">
                    <div className="text-2xl font-bold text-[#0a294e]">{selectedInstructor.count}</div>
                    <div className="text-sm text-gray-600">Toplam Ders</div>
                  </div>
                  <div className="bg-gradient-to-br from-[#bf1e1d]/10 to-[#bf1e1d]/5 rounded-xl p-4 border-2 border-[#bf1e1d]">
                    <div className="text-2xl font-bold text-[#bf1e1d]">{selectedInstructor.courses.size}</div>
                    <div className="text-sm text-gray-600">Farklı Ders</div>
                  </div>
                  <div className="bg-gradient-to-br from-[#0a294e]/10 to-[#0a294e]/5 rounded-xl p-4 border-2 border-[#0a294e]">
                    <div className="text-2xl font-bold text-[#0a294e]">
                      {selectedInstructor.assignments.reduce((sum: number, a: any) => sum + (a.course.hours_per_week || 0), 0)}
                    </div>
                    <div className="text-sm text-gray-600">Toplam Saat</div>
                  </div>
                  <div className="bg-gradient-to-br from-[#bf1e1d]/10 to-[#bf1e1d]/5 rounded-xl p-4 border-2 border-[#bf1e1d]">
                    <div className="text-2xl font-bold text-[#bf1e1d]">
                      {new Set(selectedInstructor.assignments.map((a: any) => a.course.department)).size}
                    </div>
                    <div className="text-sm text-gray-600">Bölüm</div>
                  </div>
                </div>

                {/* Verdiği Dersler */}
                <div>
                  <h3 className="text-xl font-bold text-[#0a294e] mb-4">📚 Verdiği Dersler</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {(() => {
                      // Benzersiz dersleri al
                      const uniqueCourses = selectedInstructor.assignments.reduce((acc: string[], assignment: any) => {
                        const courseName = assignment.course.name
                        if (!acc.includes(courseName)) {
                          acc.push(courseName)
                        }
                        return acc
                      }, [])
                      
                      return uniqueCourses.map((courseName: string, index: number) => {
                        const courseAssignments = selectedInstructor.assignments.filter((a: any) => a.course.name === courseName)
                        const totalHours = courseAssignments.reduce((sum: number, a: any) => sum + (a.course.hours_per_week || 0), 0)
                        const programs = courseAssignments.reduce((acc: string[], a: any) => {
                          const dept = a.course.department
                          if (!acc.includes(dept)) {
                            acc.push(dept)
                          }
                          return acc
                        }, [])
                        
                        return (
                          <div key={index} className="bg-white rounded-xl p-4 border-2 border-gray-200 hover:border-[#bf1e1d] transition-all duration-300">
                            <div className="font-bold text-[#0a294e] mb-2">{courseName}</div>
                            <div className="space-y-2 text-sm">
                              <div className="flex items-center gap-2">
                                <span className="text-gray-600">⏰</span>
                                <span className="font-semibold text-[#bf1e1d]">{totalHours} saat/hafta</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-gray-600">📋</span>
                                <span className="font-semibold text-[#0a294e]">{courseAssignments.length} grup</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="text-gray-600">🎓</span>
                                <span className="font-semibold text-[#0a294e]">{programs.join(', ')}</span>
                              </div>
      </div>
    </div>
  )
                      })
                    })()}
                  </div>
                </div>

                {/* Haftalık Program */}
                <div>
                  <h3 className="text-xl font-bold text-[#0a294e] mb-4">📅 Haftalık Program</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse">
                      <thead>
                        <tr className="bg-[#0a294e] text-white">
                          <th className="px-4 py-3 text-left text-sm font-bold border border-gray-300">⏰ Saat</th>
                          {days.map(day => (
                            <th key={day} className="px-4 py-3 text-center text-sm font-bold border border-gray-300">
                              {day}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {timeSlots.map(timeSlot => (
                          <tr key={timeSlot.slot} className="hover:bg-gray-50">
                            <td className="px-4 py-3 text-sm font-bold text-[#0a294e] bg-gray-100 border border-gray-300">
                              {timeSlot.time}
                            </td>
                            {days.map(day => {
                              const dayAssignments = selectedInstructor.assignments.filter(
                                (assignment: any) => assignment.timeSlot.day === day && assignment.timeSlot.time === timeSlot.time
                              )
                              
                              return (
                                <td key={day} className="px-2 py-3 text-sm border border-gray-300">
                                  {dayAssignments.map((assignment: any, index: number) => (
                                    <div key={index} className="mb-2 p-3 bg-white rounded-lg border-2 border-[#bf1e1d] shadow-sm">
                                      <div className="font-bold text-[#0a294e] text-xs mb-1">{assignment.course.name}</div>
                                      <div className="text-[#bf1e1d] text-xs font-semibold mb-1">{assignment.room.name}</div>
                                      <div className="text-gray-600 text-xs mb-1">{assignment.course.department}</div>
                                      <div className="text-gray-500 text-xs">{assignment.course.hours_per_week} saat</div>
                                    </div>
                                  ))}
                                </td>
                              )
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Kullandığı Derslikler */}
                <div>
                  <h3 className="text-xl font-bold text-[#0a294e] mb-4">🏫 Kullandığı Derslikler</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {(() => {
                      const roomStats = selectedInstructor.assignments.reduce((acc: Record<string, { name: string, count: number, hours: number }>, assignment: any) => {
                        const roomName = assignment.room.name
                        if (!acc[roomName]) {
                          acc[roomName] = { name: roomName, count: 0, hours: 0 }
                        }
                        acc[roomName].count++
                        acc[roomName].hours += assignment.course.hours_per_week || 0
                        return acc
                      }, {} as Record<string, { name: string, count: number, hours: number }>)
                      
                      return Object.values(roomStats).sort((a: any, b: any) => b.count - a.count).map((room: any, index: number) => (
                        <div key={index} className="bg-white rounded-xl p-4 border-2 border-gray-200 hover:border-[#bf1e1d] transition-all duration-300">
                          <div className="font-bold text-[#0a294e] mb-2">{room.name}</div>
                          <div className="space-y-1 text-sm">
                            <div className="flex items-center justify-between">
                              <span className="text-gray-600">Ders Sayısı:</span>
                              <span className="font-semibold text-[#0a294e]">{room.count}</span>
                            </div>
                            <div className="flex items-center justify-between">
                              <span className="text-gray-600">Toplam Saat:</span>
                              <span className="font-semibold text-[#bf1e1d]">{room.hours}</span>
                            </div>
                          </div>
                        </div>
                      ))
                    })()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}

