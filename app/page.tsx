'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSetupStore } from '@/lib/store'
import CSVImport from '@/components/import/CSVImport'
import PasteBox from '@/components/import/PasteBox'

export default function HomePage() {
  const router = useRouter()
  const { setSetup, setup } = useSetupStore()
  const [showImportModal, setShowImportModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showArchives, setShowArchives] = useState(false)
  const [archives, setArchives] = useState([])
  const [loadingArchives, setLoadingArchives] = useState(false)
  const [showStatistics, setShowStatistics] = useState(false)
  const [showScheduleTables, setShowScheduleTables] = useState(false)
  const [showInstructorStats, setShowInstructorStats] = useState(false)
  const [currentSchedule, setCurrentSchedule] = useState<any>(null)

  // Verileri sadece localStorage boşsa yükle
  useEffect(() => {
    const loadDatabaseData = async () => {
      try {
        // localStorage'da veri var mı kontrol et
        const storedData = localStorage.getItem('dersplan_setup')
        if (storedData) {
          const parsedData = JSON.parse(storedData)
          // Eğer localStorage'da sadece default veriler varsa API'den yükle
          if (parsedData.setup && 
              parsedData.setup.instructors && 
              parsedData.setup.instructors.length === 0 && 
              parsedData.setup.courses && 
              parsedData.setup.courses.length === 0) {
            const response = await fetch('/api/data/all')
            if (response.ok) {
              const data = await response.json()
              setSetup(data)
            }
          }
        } else {
          // localStorage boşsa API'den yükle
          const response = await fetch('/api/data/all')
          if (response.ok) {
            const data = await response.json()
            setSetup(data)
          }
        }
      } catch (error) {
        console.error('Veri yükleme hatası:', error)
      }
    }
    
    loadDatabaseData()
  }, [setSetup])

  // Excel import modal'ını aç
  const handleImportData = () => {
    setShowImportModal(true)
  }

  // Mevcut programı yükle
  const loadCurrentSchedule = async () => {
    try {
      const response = await fetch('/api/schedule/get')
      if (response.ok) {
        const data = await response.json()
        setCurrentSchedule(data)
      }
    } catch (error) {
      console.error('Program yükleme hatası:', error)
    }
  }

  // Arşivleri yükle
  const loadArchives = async () => {
    try {
      setLoadingArchives(true)
      const response = await fetch('/api/schedule/archives')
      if (response.ok) {
        const data = await response.json()
        setArchives(data.archives || [])
      }
    } catch (error) {
      console.error('Arşiv yükleme hatası:', error)
    } finally {
      setLoadingArchives(false)
    }
  }

  // Arşiv programını yükle
  const loadArchiveSchedule = async (filename: string) => {
    try {
      const response = await fetch(`/api/schedule/archives/${filename}`)
      if (response.ok) {
        const schedule = await response.json()
        localStorage.setItem('archiveSchedule', JSON.stringify(schedule))
        router.push('/program')
      }
    } catch (error) {
      console.error('Arşiv yükleme hatası:', error)
      alert('❌ Arşiv yüklenirken hata oluştu!')
    }
  }

  // Excel Export fonksiyonu
  const handleExportData = async () => {
    try {
      const scheduleResponse = await fetch('/api/schedule/get')
      if (!scheduleResponse.ok) {
        alert('❌ Henüz oluşturulmuş bir program bulunamadı!')
        return
      }
      
      const scheduleData = await scheduleResponse.json()
      
      let csvContent = "data:text/csv;charset=utf-8,"
      csvContent += "Bölüm,Program,Ders,Hoca,Derslik,Gün,Saat,Süre\n"
      
      if (scheduleData.assignments && scheduleData.assignments.length > 0) {
        scheduleData.assignments.forEach((assignment: any) => {
          csvContent += `"${assignment.course.department || ''}","${assignment.course.target_class || ''}","${assignment.course.name}","${assignment.instructor.name}","${assignment.room.name}","${assignment.timeSlot.day}","${assignment.timeSlot.time}","${assignment.course.hours_per_week || 0} saat"\n`
        })
      }
      
      const encodedUri = encodeURI(csvContent)
      const link = document.createElement("a")
      link.setAttribute("href", encodedUri)
      link.setAttribute("download", `ders_programi_${new Date().toISOString().slice(0, 10)}.csv`)
      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)
      
      alert('✅ Program Excel dosyası başarıyla indirildi!')
    } catch (error) {
      console.error('Export hatası:', error)
      alert('❌ Excel export sırasında hata oluştu!')
    }
  }

  // Otomatik program oluştur
  const handleAutoSchedule = async () => {
    try {
      if (!setup?.courses || setup.courses.length === 0) {
        alert('❌ Veriler henüz yüklenmedi! Lütfen bekleyin.')
        return
      }

      setLoading(true)
      const response = await fetch('/api/schedule', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(setup)
      })

      if (!response.ok) {
        throw new Error('Program oluşturma hatası')
      }

      const result = await response.json()
      alert('✅ Otomatik program başarıyla oluşturuldu!')
      router.push('/program')
    } catch (error) {
      console.error('Program oluşturma hatası:', error)
      alert('❌ Program oluşturulurken hata oluştu!')
    } finally {
      setLoading(false)
    }
  }

  // Programı güncelle
  const handleUpdateSchedule = async () => {
    try {
      if (!setup?.courses || setup.courses.length === 0) {
        alert('❌ Veriler henüz yüklenmedi! Lütfen bekleyin.')
        return
      }

      setLoading(true)
      const response = await fetch('/api/schedule/update', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          newCourses: setup.courses,
          newInstructors: setup.instructors,
          newRooms: setup.rooms,
          newDepartments: setup.departments
        })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Program güncelleme hatası')
      }

      const result = await response.json()
      
      let message = '✅ Program başarıyla güncellendi!'
      if (result.conflicts && result.conflicts.length > 0) {
        message += '\n\n⚠️ Bazı çakışmalar tespit edildi:\n' + result.conflicts.join('\n')
      }
      if (result.statistics) {
        message += `\n\n📊 İstatistikler:\n• Yeni atamalar: ${result.statistics.new_assignments}\n• Toplam atamalar: ${result.statistics.total_assignments}\n• Çakışmalar: ${result.statistics.conflicts}`
      }
      
      alert(message)
      router.push('/program')
    } catch (error) {
      console.error('Program güncelleme hatası:', error)
      alert('❌ ' + (error instanceof Error ? error.message : 'Program güncellenirken hata oluştu!'))
    } finally {
      setLoading(false)
    }
  }

  // Önceki programa dön
  const handleRestoreSchedule = async (filename: string) => {
    try {
      const response = await fetch('/api/schedule/restore', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ filename })
      })

      if (!response.ok) {
        const errorData = await response.json()
        throw new Error(errorData.error || 'Program geri yükleme hatası')
      }

      const result = await response.json()
      alert('✅ ' + result.message)
      router.push('/program')
      setShowArchives(false)
    } catch (error) {
      console.error('Program geri yükleme hatası:', error)
      alert('❌ ' + (error instanceof Error ? error.message : 'Program geri yüklenirken hata oluştu!'))
    }
  }

    return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-8">
            <div className="flex items-center space-x-6">
              <div className="w-16 h-16 bg-gradient-to-br from-[#0a294e] to-[#bf1e1d] rounded-xl flex items-center justify-center shadow-lg">
                <span className="text-white text-3xl font-black">📚</span>
              </div>
              <div>
                <h1 className="text-3xl font-black text-[#0a294e]">
                  Gaziantep Üniversitesi NTMYO Ders Programı Yönetim Sistemi
                </h1>
                <p className="text-gray-600 font-medium text-lg">Naci Topçuoğlu Meslek Yüksekokulu</p>
              </div>
            </div>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {/* Dashboard Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
          {/* Bölümler Kartı */}
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#0a294e] rounded-lg flex items-center justify-center">
                <span className="text-white text-2xl">🏢</span>
              </div>
              <span className="text-2xl font-bold text-[#0a294e]">
                {setup?.departments?.length || 0}
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#0a294e] mb-2">Bölümler</h3>
            <p className="text-gray-600 text-sm mb-4">Bölüm ve sınıf yönetimi</p>
            <button
              onClick={() => router.push('/bolumler')}
              className="w-full bg-[#bf1e1d] text-white py-2 px-4 rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
            >
              Yönet
            </button>
          </div>

          {/* Dersler Kartı */}
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#0a294e] rounded-lg flex items-center justify-center">
                <span className="text-white text-2xl">📚</span>
              </div>
              <span className="text-2xl font-bold text-[#0a294e]">
                {setup?.courses?.length || 0}
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#0a294e] mb-2">Dersler</h3>
            <p className="text-gray-600 text-sm mb-4">Ders yönetimi ve planlama</p>
            <button
              onClick={() => router.push('/dersler')}
              className="w-full bg-[#bf1e1d] text-white py-2 px-4 rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
            >
              Yönet
            </button>
          </div>

          {/* Derslikler Kartı */}
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#0a294e] rounded-lg flex items-center justify-center">
                <span className="text-white text-2xl">🏫</span>
              </div>
              <span className="text-2xl font-bold text-[#0a294e]">
                {setup?.rooms?.length || 0}
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#0a294e] mb-2">Derslikler</h3>
            <p className="text-gray-600 text-sm mb-4">Derslik ve laboratuvar yönetimi</p>
            <button
              onClick={() => router.push('/derslikler')}
              className="w-full bg-[#bf1e1d] text-white py-2 px-4 rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
            >
              Yönet
            </button>
          </div>

          {/* Eğitmenler Kartı */}
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6 hover:shadow-xl transition-all duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-[#0a294e] rounded-lg flex items-center justify-center">
                <span className="text-white text-2xl">👨‍🏫</span>
              </div>
              <span className="text-2xl font-bold text-[#0a294e]">
                {setup?.instructors?.length || 0}
              </span>
            </div>
            <h3 className="text-lg font-bold text-[#0a294e] mb-2">Eğitmenler</h3>
            <p className="text-gray-600 text-sm mb-4">Öğretim üyesi yönetimi</p>
            <button
              onClick={() => router.push('/egitmenler')}
              className="w-full bg-[#bf1e1d] text-white py-2 px-4 rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
            >
              Yönet
            </button>
          </div>
        </div>

        {/* Program Yönetimi Bölümü */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-[#0a294e] mb-2">
              📅 Program Yönetimi
            </h2>
            <p className="text-gray-600">
              Ders programını oluşturun ve yönetin
            </p>
          </div>
            
          {/* Veri Durumu */}
          {setup?.courses && setup.courses.length > 0 ? (
            <div className="bg-green-50 border border-green-200 rounded-xl p-6 mb-8">
              <h3 className="text-xl font-bold text-green-900 mb-4">✅ Veriler Hazır!</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div className="bg-white rounded-lg p-3">
                  <div className="font-bold text-gray-800">{setup.courses.length}</div>
                  <div className="text-gray-600">Ders</div>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <div className="font-bold text-gray-800">{setup.instructors?.length || 0}</div>
                  <div className="text-gray-600">Öğretim Üyesi</div>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <div className="font-bold text-gray-800">{setup.rooms?.length || 0}</div>
                  <div className="text-gray-600">Derslik</div>
                </div>
                <div className="bg-white rounded-lg p-3">
                  <div className="font-bold text-gray-800">{setup.departments?.length || 0}</div>
                  <div className="text-gray-600">Bölüm</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6 mb-8">
              <h3 className="text-xl font-bold text-yellow-900 mb-4">⚠️ Veriler Eksik!</h3>
              <p className="text-yellow-800 mb-4">
                Veriler otomatik olarak yükleniyor. Lütfen bekleyin.
              </p>
            </div>
          )}
            
          {/* Program Butonları */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <button
              onClick={handleAutoSchedule}
              disabled={!setup?.courses || setup.courses.length === 0 || loading}
              className="p-4 bg-[#0a294e] text-white rounded-lg hover:bg-[#0a294e]/90 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              <div className="text-xl mb-1">🚀</div>
              {loading ? 'Oluşturuluyor...' : 'Oluştur'}
            </button>
            
            <button
              onClick={handleUpdateSchedule}
              disabled={!setup?.courses || setup.courses.length === 0 || loading}
              className="p-4 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors text-sm font-medium"
            >
              <div className="text-xl mb-1">🔄</div>
              {loading ? 'Güncelleniyor...' : 'Güncelle'}
            </button>
            
            <button
              onClick={() => router.push('/program')}
              className="p-4 bg-[#0a294e] text-white rounded-lg hover:bg-[#0a294e]/90 transition-colors text-sm font-medium"
            >
              <div className="text-xl mb-1">📋</div>
              Program
            </button>
            
            <button
              onClick={handleImportData}
              className="p-4 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-colors text-sm font-medium"
            >
              <div className="text-xl mb-1">📊</div>
              Import
            </button>
            
            <button
              onClick={handleExportData}
              className="p-4 bg-[#0a294e] text-white rounded-lg hover:bg-[#0a294e]/90 transition-colors text-sm font-medium"
            >
              <div className="text-xl mb-1">📤</div>
              Export
            </button>
            
            <button
              onClick={() => {
                setShowArchives(!showArchives)
                if (!showArchives) {
                  loadArchives()
                }
              }}
              className="p-4 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-colors text-sm font-medium"
            >
              <div className="text-xl mb-1">📚</div>
              Arşiv
            </button>
          </div>
        </div>
                  
        {/* Hızlı İstatistikler */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <button
            onClick={() => {
              setShowStatistics(!showStatistics)
              if (!showStatistics) {
                loadCurrentSchedule()
              }
            }}
            className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6 hover:shadow-xl transition-all duration-300 text-left"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-[#0a294e] rounded-lg flex items-center justify-center">
                <span className="text-white text-2xl">📊</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0a294e]">Genel İstatistikler</h3>
                <p className="text-gray-600 text-sm">Program detayları ve analizler</p>
              </div>
            </div>
          </button>
          
          <button
            onClick={() => {
              setShowInstructorStats(!showInstructorStats)
              if (!showInstructorStats) {
                loadCurrentSchedule()
              }
            }}
            className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6 hover:shadow-xl transition-all duration-300 text-left"
          >
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 bg-[#0a294e] rounded-lg flex items-center justify-center">
                <span className="text-white text-2xl">👨‍🏫</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-[#0a294e]">Hoca İstatistikleri</h3>
                <p className="text-gray-600 text-sm">Öğretim üyesi detayları</p>
              </div>
            </div>
          </button>
        </div>
      </div>

        {/* Excel Import Modal */}
        {showImportModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#0a294e]">
                    📊 Excel Veri Import
                  </h2>
                  <button
                    onClick={() => setShowImportModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                  <h3 className="text-lg font-semibold text-[#0a294e] mb-4">
                      📁 CSV Dosya Yükleme
                    </h3>
                    <CSVImport isOpen={showImportModal} onClose={() => setShowImportModal(false)} />
                  </div>
                  
                  <div>
                  <h3 className="text-lg font-semibold text-[#0a294e] mb-4">
                      📋 Excel'den Kopyala-Yapıştır
                    </h3>
                    <PasteBox 
                      importType="instructors" 
                      onSuccess={(message) => alert(message)} 
                      onError={(errors) => alert(errors.join('\n'))} 
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* İstatistikler Modal */}
        {showStatistics && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#0a294e]">
                    📊 Program İstatistikleri
                  </h2>
                  <button
                    onClick={() => setShowStatistics(false)}
                  className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                {!currentSchedule ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">📊</div>
                    <p className="text-gray-600">Henüz oluşturulmuş bir program bulunmuyor.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-blue-600">
                          {currentSchedule.assignments?.length || 0}
                        </div>
                      <div className="text-sm text-blue-600">Toplam Atama</div>
                      </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-green-600">
                          {new Set(currentSchedule.assignments?.map((a: any) => a.course.name)).size || 0}
                        </div>
                      <div className="text-sm text-green-600">Farklı Ders</div>
                      </div>
                    <div className="bg-yellow-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-yellow-600">
                          {new Set(currentSchedule.assignments?.map((a: any) => a.instructor.instructor_id)).size || 0}
                        </div>
                      <div className="text-sm text-yellow-600">Aktif Hoca</div>
                      </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-purple-600">
                          {new Set(currentSchedule.assignments?.map((a: any) => a.course.department)).size || 0}
                        </div>
                      <div className="text-sm text-purple-600">Aktif Program</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Hoca İstatistikleri Modal */}
        {showInstructorStats && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#0a294e]">
                    👨‍🏫 Hoca İstatistikleri
                  </h2>
                  <button
                    onClick={() => setShowInstructorStats(false)}
                  className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                {!currentSchedule?.assignments ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">👨‍🏫</div>
                    <p className="text-gray-600">Henüz oluşturulmuş bir program bulunmuyor.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-blue-600">
                          {new Set(currentSchedule.assignments?.map((a: any) => a.instructor.instructor_id)).size || 0}
                        </div>
                      <div className="text-sm text-blue-600">Aktif Hoca</div>
                      </div>
                    <div className="bg-green-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-green-600">
                          {currentSchedule.assignments ? 
                            Math.round(currentSchedule.assignments.length / new Set(currentSchedule.assignments.map((a: any) => a.instructor.instructor_id)).size * 10) / 10 
                            : 0}
                        </div>
                      <div className="text-sm text-green-600">Ortalama Ders/Hoca</div>
                      </div>
                    <div className="bg-yellow-50 rounded-lg p-4">
                      <div className="text-2xl font-bold text-yellow-600">
                          {currentSchedule.assignments ? 
                            Object.entries(
                              currentSchedule.assignments.reduce((acc: any, assignment: any) => {
                                acc[assignment.instructor.instructor_id] = (acc[assignment.instructor.instructor_id] || 0) + 1
                                return acc
                              }, {})
                            ).reduce((max: any, [_, count]: any) => Math.max(max, count), 0)
                            : 0}
                        </div>
                      <div className="text-sm text-yellow-600">En Çok Ders</div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Arşiv Modal */}
        {showArchives && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
                <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-[#0a294e]">
                    📚 Önceki Programlar
                  </h2>
                  <button
                    onClick={() => setShowArchives(false)}
                  className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                {loadingArchives ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">⏳</div>
                    <p className="text-gray-600">Arşivler yükleniyor...</p>
                  </div>
                ) : archives.length === 0 ? (
                  <div className="text-center py-8">
                    <div className="text-4xl mb-4">📚</div>
                    <p className="text-gray-600">Henüz arşivlenmiş program bulunmuyor.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {archives.map((archive: any, index: number) => (
                    <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                                                 <div className="flex items-center justify-between">
                           <div>
                          <h3 className="font-bold text-[#0a294e]">
                               Program - {new Date(archive.created_at).toLocaleDateString('tr-TR')}
                             </h3>
                          <p className="text-sm text-gray-600">
                               {archive.total_assignments} ders planlandı • {new Date(archive.created_at).toLocaleTimeString('tr-TR')}
                             </p>
                           </div>
                           <div className="flex space-x-2">
                             <button
                               onClick={() => loadArchiveSchedule(archive.filename)}
                            className="px-4 py-2 bg-[#0a294e] text-white rounded-lg hover:bg-[#0a294e]/90 transition-colors font-medium"
                             >
                               📋 Görüntüle
                             </button>
                             <button
                               onClick={() => {
                                 if (confirm('Bu programı mevcut program olarak geri yüklemek istediğinizden emin misiniz? Mevcut program arşivlenecek.')) {
                                   handleRestoreSchedule(archive.filename)
                                 }
                               }}
                            className="px-4 py-2 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-colors font-medium"
                             >
                               🔄 Geri Yükle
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
        )}
    </div>
  )
}
