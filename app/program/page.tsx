'use client'

import { useState, useEffect } from 'react'
import { Assignment, ScheduleResult } from '@/lib/types'

export default function ProgramPage() {
  const [scheduleData, setScheduleData] = useState<ScheduleResult | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showStats, setShowStats] = useState(false)
  const [showInstructorStats, setShowInstructorStats] = useState(false)
  const [showAllSchedule, setShowAllSchedule] = useState(false)
  const [showProgramSchedules, setShowProgramSchedules] = useState(false)
  const [selectedProgramTab, setSelectedProgramTab] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [favoritePrograms, setFavoritePrograms] = useState<string[]>([])
  const [viewMode, setViewMode] = useState<'cards' | 'list'>('cards')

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
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        {/* Başlık */}
        <div className="mb-8 text-center">
          <h1 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
            📋 Naci Topçuoğlu MYO Ders Programı
          </h1>
          <p className="text-gray-600 text-lg">
            Toplam {scheduleData.assignments.length} ders planlandı • {Object.keys(programs).length} program
          </p>
        </div>

        {/* Ana Butonlar */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8 mb-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
              📊 Program Görüntüleme Paneli
            </h2>
            <p className="text-gray-600 mt-2">Aşağıdaki butonları kullanarak program detaylarını görüntüleyin</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={() => setShowStats(!showStats)}
              className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-blue-400"
            >
              <div className="text-3xl mb-2">📊</div>
              Genel İstatistikler
            </button>
            
            <button
              onClick={() => setShowInstructorStats(!showInstructorStats)}
              className="p-6 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl hover:from-green-600 hover:to-green-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-green-400"
            >
              <div className="text-3xl mb-2">👨‍🏫</div>
              Hoca İstatistikleri
            </button>
            
            <button
              onClick={() => setShowAllSchedule(!showAllSchedule)}
              className="p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-purple-400"
            >
              <div className="text-3xl mb-2">📅</div>
              Tüm Program
            </button>
            
            <button
              onClick={() => setShowProgramSchedules(!showProgramSchedules)}
              className="p-6 bg-gradient-to-br from-pink-500 to-pink-600 text-white rounded-2xl hover:from-pink-600 hover:to-pink-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-pink-400"
            >
              <div className="text-3xl mb-2">📋</div>
              Program Bazında
            </button>
          </div>
        </div>

        {/* Hızlı Erişim - Program Kartları */}
        <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8 mb-8">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
                ⚡ Hızlı Program Erişimi
              </h2>
              <p className="text-gray-600 mt-2">Sık kullandığınız programlara hızlıca erişin</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setViewMode('cards')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'cards' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
              >
                📱
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded-lg transition-colors ${viewMode === 'list' ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'}`}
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
                placeholder="🔍 Program ara..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full px-4 py-3 pl-12 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                🔍
              </div>
            </div>
          </div>

          {/* Favori Programlar */}
          {favoritePrograms.length > 0 && (
            <div className="mb-6">
              <h3 className="text-lg font-bold text-gray-900 mb-4">⭐ Favori Programlar</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {favoritePrograms.map(programName => {
                  const assignments = getProgramsByDepartment()[programName] || []
                  return (
                    <div key={programName} className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-2xl p-4 hover:shadow-lg transition-all duration-300">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-bold text-gray-900 text-sm">{programName}</h4>
                        <button
                          onClick={() => toggleFavorite(programName)}
                          className="text-yellow-600 hover:text-yellow-800"
                        >
                          ⭐
                        </button>
                      </div>
                      <p className="text-xs text-gray-600 mb-3">{assignments.length} ders</p>
                      <button
                        onClick={() => {
                          setShowProgramSchedules(true)
                          setSelectedProgramTab(programName)
                        }}
                        className="w-full bg-yellow-500 text-white py-2 px-3 rounded-lg text-sm font-bold hover:bg-yellow-600 transition-colors"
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
            <h3 className="text-lg font-bold text-gray-900 mb-4">
              📚 Tüm Programlar ({Object.keys(getFilteredPrograms()).length})
            </h3>
            
            {viewMode === 'cards' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 max-h-96 overflow-y-auto">
                {Object.entries(getFilteredPrograms()).map(([programName, assignments]) => (
                  <div key={programName} className="bg-white border-2 border-gray-200 rounded-2xl p-4 hover:shadow-lg transition-all duration-300 hover:border-blue-300">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-gray-900 text-sm">{programName}</h4>
                      <button
                        onClick={() => toggleFavorite(programName)}
                        className={`text-lg ${favoritePrograms.includes(programName) ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-500'}`}
                      >
                        {favoritePrograms.includes(programName) ? '⭐' : '☆'}
                      </button>
                    </div>
                    <div className="text-xs text-gray-600 mb-3 space-y-1">
                      <p>📚 {assignments.length} ders</p>
                      <p>👨‍🏫 {new Set(assignments.map(a => a.instructor.name)).size} hoca</p>
                      <p>⏰ {assignments.reduce((sum, a) => sum + (a.course.hours_per_week || 0), 0)} saat/hafta</p>
                    </div>
                    <button
                      onClick={() => {
                        setShowProgramSchedules(true)
                        setSelectedProgramTab(programName)
                      }}
                      className="w-full bg-blue-500 text-white py-2 px-3 rounded-lg text-sm font-bold hover:bg-blue-600 transition-colors"
                    >
                      📋 Görüntüle
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {Object.entries(getFilteredPrograms()).map(([programName, assignments]) => (
                  <div key={programName} className="bg-white border border-gray-200 rounded-xl p-4 hover:shadow-md transition-all duration-300">
                    <div className="flex justify-between items-center">
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <h4 className="font-bold text-gray-900">{programName}</h4>
                          <button
                            onClick={() => toggleFavorite(programName)}
                            className={`text-lg ${favoritePrograms.includes(programName) ? 'text-yellow-500' : 'text-gray-300 hover:text-yellow-500'}`}
                          >
                            {favoritePrograms.includes(programName) ? '⭐' : '☆'}
                          </button>
                        </div>
                        <div className="text-sm text-gray-600 mt-1">
                          {assignments.length} ders • {new Set(assignments.map(a => a.instructor.name)).size} hoca • {assignments.reduce((sum, a) => sum + (a.course.hours_per_week || 0), 0)} saat/hafta
                        </div>
                      </div>
                      <button
                        onClick={() => {
                          setShowProgramSchedules(true)
                          setSelectedProgramTab(programName)
                        }}
                        className="bg-blue-500 text-white py-2 px-4 rounded-lg text-sm font-bold hover:bg-blue-600 transition-colors"
                      >
                        📋 Görüntüle
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Genel İstatistikler Modal */}
        {showStats && (
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
                📊 Genel İstatistikler
              </h2>
              <button
                onClick={() => setShowStats(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-blue-50 rounded-2xl p-6 border-2 border-blue-200">
                <h3 className="text-lg font-bold text-blue-900">Toplam Ders</h3>
                <p className="text-3xl font-black text-blue-600">{scheduleData.assignments.length}</p>
              </div>
              <div className="bg-green-50 rounded-2xl p-6 border-2 border-green-200">
                <h3 className="text-lg font-bold text-green-900">Program Sayısı</h3>
                <p className="text-3xl font-black text-green-600">{Object.keys(programs).length}</p>
              </div>
              <div className="bg-purple-50 rounded-2xl p-6 border-2 border-purple-200">
                <h3 className="text-lg font-bold text-purple-900">Hoca Sayısı</h3>
                <p className="text-3xl font-black text-purple-600">
                  {new Set(scheduleData.assignments.map(a => a.instructor.instructor_id)).size}
                </p>
              </div>
              <div className="bg-orange-50 rounded-2xl p-6 border-2 border-orange-200">
                <h3 className="text-lg font-bold text-orange-900">Derslik Sayısı</h3>
                <p className="text-3xl font-black text-orange-600">
                  {new Set(scheduleData.assignments.map(a => a.room.name)).size}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Hoca İstatistikleri Modal */}
        {showInstructorStats && (
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
                👨‍🏫 Hoca İstatistikleri
              </h2>
              <button
                onClick={() => setShowInstructorStats(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            {(() => {
              const instructorStats = scheduleData.assignments.reduce((acc, assignment) => {
                const instructorId = assignment.instructor.instructor_id
                const instructorName = assignment.instructor.name
                const department = assignment.instructor.department
                if (!acc[instructorId]) {
                  acc[instructorId] = { name: instructorName, department, count: 0, courses: new Set() }
                }
                acc[instructorId].count++
                acc[instructorId].courses.add(assignment.course.name)
                return acc
              }, {} as Record<string, { name: string, department: string, count: number, courses: Set<string> }>)
              
              const instructorList = Object.values(instructorStats).sort((a, b) => b.count - a.count)
              const avgLoad = instructorList.reduce((sum, inst) => sum + inst.count, 0) / instructorList.length
              
              return (
                <div className="space-y-6">
                  {/* Özet Kartlar */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 rounded-2xl p-6 border-2 border-blue-200 text-center">
                      <h3 className="text-lg font-bold text-blue-900 mb-2">Aktif Hoca</h3>
                      <p className="text-3xl font-black text-blue-600">{instructorList.length}</p>
                    </div>
                    <div className="bg-green-50 rounded-2xl p-6 border-2 border-green-200 text-center">
                      <h3 className="text-lg font-bold text-green-900 mb-2">Ortalama Ders/Hoca</h3>
                      <p className="text-3xl font-black text-green-600">{avgLoad.toFixed(1)}</p>
                    </div>
                    <div className="bg-yellow-50 rounded-2xl p-6 border-2 border-yellow-200 text-center">
                      <h3 className="text-lg font-bold text-yellow-900 mb-2">En Çok Ders</h3>
                      <p className="text-3xl font-black text-yellow-600">{instructorList[0]?.count || 0}</p>
                    </div>
                  </div>
                  
                  {/* Hoca Listesi */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Hoca Detay Listesi</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                      {instructorList.map((instructor, index) => (
                        <div key={index} className="bg-gray-50 rounded-2xl p-4 border">
                          <div className="font-bold text-gray-900">{instructor.name}</div>
                          <div className="text-sm text-gray-600">{instructor.department}</div>
                          <div className="text-sm text-blue-600">{instructor.count} ders • {instructor.courses.size} farklı ders</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )
            })()}
          </div>
        )}

        {/* Tüm Program Modal */}
        {showAllSchedule && (
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8 mb-8">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
                📅 Tüm Program Tablosu
              </h2>
              <button
                onClick={() => setShowAllSchedule(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="px-4 py-3 text-left text-sm font-bold text-gray-900 border">Saat</th>
                    {days.map(day => (
                      <th key={day} className="px-4 py-3 text-center text-sm font-bold text-gray-900 border">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map(timeSlot => (
                    <tr key={timeSlot.slot} className="hover:bg-gray-50">
                      <td className="px-4 py-3 text-sm font-bold text-gray-900 bg-gray-50 border">
                        {timeSlot.time}
                      </td>
                      {days.map(day => {
                        const dayAssignments = scheduleData.assignments.filter(
                          assignment => assignment.timeSlot.day === day && assignment.timeSlot.time === timeSlot.time
                        )
                        
                        return (
                          <td key={day} className="px-2 py-3 text-sm border">
                            {dayAssignments.map((assignment, index) => (
                              <div key={index} className="mb-2 p-2 bg-blue-100 rounded-lg border-l-4 border-blue-500">
                                <div className="font-bold text-blue-900 text-xs">{assignment.course.name}</div>
                                <div className="text-xs text-blue-700">{assignment.course.department}</div>
                                <div className="text-xs text-blue-600">{assignment.instructor.name}</div>
                                <div className="text-xs text-blue-600">{assignment.room.name}</div>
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

        {/* Program Bazında Modal */}
        {showProgramSchedules && (
          <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8 mb-8">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 mb-4 text-sm text-gray-600">
              <button
                onClick={() => setShowProgramSchedules(false)}
                className="hover:text-blue-600 transition-colors"
              >
                🏠 Ana Sayfa
              </button>
              <span>→</span>
              <span className="text-blue-600 font-semibold">Program Bazında Tablolar</span>
              {selectedProgramTab && (
                <>
                  <span>→</span>
                  <span className="text-purple-600 font-semibold">{selectedProgramTab}</span>
                </>
              )}
            </div>

            <div className="flex justify-between items-center mb-6">
              <div>
                <h2 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
                  📋 Program Bazında Tablolar
                </h2>
                {selectedProgramTab && (
                  <p className="text-gray-600 mt-1">Seçili Program: <span className="font-semibold text-purple-600">{selectedProgramTab}</span></p>
                )}
              </div>
              <div className="flex gap-2">
                {selectedProgramTab && (
                  <button
                    onClick={() => setSelectedProgramTab(null)}
                    className="bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                  >
                    ← Geri
                  </button>
                )}
                <button
                  onClick={() => setShowProgramSchedules(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            
            {/* Program Sekmeleri */}
            <div className="mb-6">
              <div className="flex flex-wrap gap-2 max-h-32 overflow-y-auto">
                {Object.entries(programs).map(([departmentName, assignments]) => (
                  <button
                    key={departmentName}
                    onClick={() => setSelectedProgramTab(selectedProgramTab === departmentName ? null : departmentName)}
                    className={`px-4 py-2 rounded-xl font-bold text-sm transition-all duration-300 ${
                      selectedProgramTab === departmentName
                        ? 'bg-gradient-to-r from-blue-500 to-purple-600 text-white shadow-lg transform scale-105'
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
              <div className="border border-gray-200 rounded-2xl overflow-hidden">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 px-6 py-4 border-b">
                  <h3 className="text-xl font-bold text-gray-900">{selectedProgramTab} Programı</h3>
                  <p className="text-sm text-gray-600">
                    {programs[selectedProgramTab].length} ders • {new Set(programs[selectedProgramTab].map(a => a.instructor.name)).size} hoca
                  </p>
                </div>
                
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="bg-gray-100">
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-900 border">Saat</th>
                        {days.map(day => (
                          <th key={day} className="px-4 py-3 text-center text-sm font-bold text-gray-900 border">
                            {day}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {timeSlots.map(timeSlot => (
                        <tr key={timeSlot.slot} className="hover:bg-gray-50">
                          <td className="px-4 py-3 text-sm font-bold text-gray-900 bg-gray-50 border">
                            {timeSlot.time}
                          </td>
                          {days.map(day => {
                            const dayAssignments = programs[selectedProgramTab].filter(
                              assignment => assignment.timeSlot.day === day && assignment.timeSlot.time === timeSlot.time
                            )
                            
                            return (
                              <td key={day} className="px-2 py-3 text-sm border">
                                {dayAssignments.map((assignment, index) => (
                                  <div key={index} className="mb-2 p-2 bg-green-100 rounded-lg border-l-4 border-green-500">
                                    <div className="font-bold text-green-900 text-sm">{assignment.course.name}</div>
                                    <div className="text-green-700 text-xs">{assignment.instructor.name}</div>
                                    <div className="text-green-600 text-xs">{assignment.room.name}</div>
                                    <div className="text-green-600 text-xs">{assignment.course.hours_per_week} saat/hafta</div>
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
                <div className="p-6 border-t border-gray-200 bg-gray-50">
                  <h4 className="font-bold text-gray-900 mb-4">📚 Program Dersleri</h4>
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
                        <div key={index} className="bg-white rounded-lg p-3 border shadow-sm">
                          <div className="font-bold text-gray-900 text-sm">{course.name}</div>
                          <div className="text-sm text-gray-600">{course.instructor}</div>
                          <div className="text-sm text-blue-600">{course.hours} saat/hafta</div>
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
                <h3 className="text-xl font-bold text-gray-900 mb-2">Program Seçin</h3>
                <p className="text-gray-600">Yukarıdaki sekmelerden bir program seçerek ders programını görüntüleyin</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
