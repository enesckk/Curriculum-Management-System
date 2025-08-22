'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSetupStore } from '@/lib/store'
import CSVImport from '@/components/import/CSVImport'
import PasteBox from '@/components/import/PasteBox'

export default function HomePage() {
  const router = useRouter()
  const { setSetup, setup } = useSetupStore()
  const [activeTab, setActiveTab] = useState('derslikler')
  const [showImportModal, setShowImportModal] = useState(false)
  const [loading, setLoading] = useState(false)
  const [showArchives, setShowArchives] = useState(false)
  const [archives, setArchives] = useState([])
  const [loadingArchives, setLoadingArchives] = useState(false)
  const [showStatistics, setShowStatistics] = useState(false)
  const [showScheduleTables, setShowScheduleTables] = useState(false)
  const [showInstructorStats, setShowInstructorStats] = useState(false)
  const [currentSchedule, setCurrentSchedule] = useState(null)

  // Verileri otomatik yükle
  useEffect(() => {
    const loadDatabaseData = async () => {
      try {
        const response = await fetch('/api/data/all')
        if (response.ok) {
          const data = await response.json()
          setSetup(data)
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
        // Program sayfasına yönlendir ve arşiv verisini localStorage'a kaydet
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
      // Program verilerini al
      const scheduleResponse = await fetch('/api/schedule/get')
      if (!scheduleResponse.ok) {
        alert('❌ Henüz oluşturulmuş bir program bulunamadı!')
        return
      }
      
      const scheduleData = await scheduleResponse.json()
      
      // CSV formatında veri hazırla
      let csvContent = "data:text/csv;charset=utf-8,"
      csvContent += "Bölüm,Program,Ders,Hoca,Derslik,Gün,Saat,Süre\n"
      
      if (scheduleData.assignments && scheduleData.assignments.length > 0) {
        scheduleData.assignments.forEach((assignment: any) => {
          csvContent += `"${assignment.course.department || ''}","${assignment.course.target_class || ''}","${assignment.course.name}","${assignment.instructor.name}","${assignment.room.name}","${assignment.timeSlot.day}","${assignment.timeSlot.time}","${assignment.course.hours_per_week || 0} saat"\n`
        })
      }
      
      // Dosyayı indir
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
      
      // Program sayfasına yönlendir
      router.push('/program')
    } catch (error) {
      console.error('Program oluşturma hatası:', error)
      alert('❌ Program oluşturulurken hata oluştu!')
    } finally {
      setLoading(false)
    }
  }

  // Programı güncelle (yeni ders/hoca eklendiğinde)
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
      
      // Program sayfasına yönlendir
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
      
      // Program sayfasına yönlendir
      router.push('/program')
      setShowArchives(false)
    } catch (error) {
      console.error('Program geri yükleme hatası:', error)
      alert('❌ ' + (error instanceof Error ? error.message : 'Program geri yüklenirken hata oluştu!'))
    }
  }



  const tabs = [
    { id: 'derslikler', name: 'Derslikler', icon: '🏫' },
    { id: 'bolumler', name: 'Bölümler', icon: '🏢' },
    { id: 'dersler', name: 'Dersler', icon: '📚' },
    { id: 'egitmenler', name: 'Öğretim Üyeleri', icon: '👨‍🏫' },
    { id: 'program', name: 'Program', icon: '📅' },
  ]

    return (
    <div className="min-h-screen bg-gradient-to-br from-white via-gray-50 to-gray-100">
      {/* Header */}
      <div className="bg-white/95 backdrop-blur-xl shadow-2xl border-b-4 border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            <div className="flex items-center space-x-6">
              <div className="w-12 h-12 bg-gradient-to-br from-gray-800 to-gray-900 rounded-2xl flex items-center justify-center shadow-xl">
                <span className="text-white text-2xl font-black">📚</span>
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600">
                  Gaziantep Üniversitesi NTMYO Ders Programı Yönetim Sistemi
                </h1>
                <p className="text-gray-600 font-medium">Naci Topçuoğlu Meslek Yüksekokulu</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              {/* Excel Import butonu kaldırıldı - Program sayfasına taşındı */}
            </div>
          </div>
        </div>
      </div>

      {/* Main Layout with Sidebar */}
      <div className="flex min-h-screen">
        {/* Sidebar Navigation */}
        <div className="w-80 bg-white/95 backdrop-blur-xl shadow-2xl border-r-4 border-gray-200">
          <div className="p-6">
            <div className="space-y-3">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    if (tab.id === 'program') {
                      setActiveTab(tab.id)
                    } else {
                      // Diğer sayfalar için direkt yönlendirme
                      router.push(`/${tab.id}`)
                    }
                  }}
                  className={`w-full flex items-center py-4 px-6 rounded-2xl font-bold text-base transition-all duration-300 transform hover:scale-105 ${
                    activeTab === tab.id
                      ? 'bg-gradient-to-r from-gray-700 to-gray-800 text-white shadow-xl'
                      : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100 shadow-lg'
                  }`}
                >
                  <span className="mr-4 text-2xl">{tab.icon}</span>
                  <span className="text-left">{tab.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 px-8 py-12 overflow-auto">
        {activeTab === 'derslikler' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                🏫 Derslik Yönetimi
              </h2>
              <p className="text-gray-600 text-xl font-medium">
                Derslikleri ekleyin ve yönetin
              </p>
            </div>
            
            {/* Veri Özeti */}
            {setup?.rooms && setup.rooms.length > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-blue-900 mb-4">📊 Yüklenen Derslik Verileri ({setup.rooms.length} derslik)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {setup.rooms.slice(0, 6).map((room, index) => (
                    <div key={index} className="bg-white rounded-xl p-4 shadow-md">
                      <div className="font-bold text-gray-800">{room.name}</div>
                      <div className="text-sm text-gray-600">Kapasite: {room.capacity}</div>
                      <div className="text-sm text-gray-600">Tip: {room.type}</div>
                    </div>
                  ))}
                  {setup.rooms.length > 6 && (
                    <div className="bg-white rounded-xl p-4 shadow-md flex items-center justify-center">
                      <div className="text-gray-600 font-medium">+{setup.rooms.length - 6} daha...</div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8">
              <div className="text-center py-16">
                <div className="text-8xl mb-8 animate-bounce">🏫</div>
                <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                  Derslik Yönetimi Sayfası
                </h3>
                <p className="text-gray-600 text-lg mb-8 font-medium">
                  Derslik ekleme, düzenleme ve silme işlemlerini yapabilirsiniz.
                </p>
                <button
                  onClick={() => router.push('/derslikler')}
                  className="px-8 py-4 bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-2xl hover:from-gray-800 hover:to-gray-900 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-110 font-bold text-lg"
                >
                  🚀 Derslik Yönetimine Git
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'bolumler' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                🏢 Naci Topçuoğlu MYO Bölüm ve Alt Bölüm Yönetimi
              </h2>
              <p className="text-gray-600 text-xl font-medium">
                El Sanatları, Makine, Gıda, Tekstil, Kimya, Elektronik, Elektrik ve Motorlu Araçlar bölümlerini yönetin
              </p>
            </div>
            
            {/* Veri Özeti */}
            {setup?.departments && setup.departments.length > 0 && (
              <div className="bg-purple-50 border border-purple-200 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-purple-900 mb-4">📊 Yüklenen Bölüm Verileri ({setup.departments.length} bölüm)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {setup.departments.slice(0, 6).map((department, index) => (
                    <div key={index} className="bg-white rounded-xl p-4 shadow-md">
                      <div className="font-bold text-gray-800">{department.name}</div>
                      <div className="text-sm text-gray-600">Sınıflar: {department.classes.join(', ')}</div>
                    </div>
                  ))}
                  {setup.departments.length > 6 && (
                    <div className="bg-white rounded-xl p-4 shadow-md flex items-center justify-center">
                      <div className="text-gray-600 font-medium">+{setup.departments.length - 6} daha...</div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8">
              <div className="text-center py-16">
                <div className="text-8xl mb-8 animate-bounce">🏢</div>
                <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                  Bölüm ve Sınıf Yönetimi Sayfası
                </h3>
                <p className="text-gray-600 text-lg mb-8 font-medium">
                  Önce bölümleri ve sınıfları tanımlayın, sonra dersleri bu sınıflara atayın.
                </p>
                <button
                  onClick={() => router.push('/bolumler')}
                  className="px-8 py-4 bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-2xl hover:from-gray-800 hover:to-gray-900 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-110 font-bold text-lg"
                >
                  🚀 Bölüm Yönetimine Git
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'dersler' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                📚 Ders Yönetimi
              </h2>
              <p className="text-gray-600 text-xl font-medium">
                Dersleri ekleyin ve yönetin
              </p>
            </div>
            
            {/* Veri Özeti */}
            {setup?.courses && setup.courses.length > 0 && (
              <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-orange-900 mb-4">📊 Yüklenen Ders Verileri ({setup.courses.length} ders)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {setup.courses.slice(0, 6).map((course, index) => (
                    <div key={index} className="bg-white rounded-xl p-4 shadow-md">
                      <div className="font-bold text-gray-800">{course.name}</div>
                      <div className="text-sm text-gray-600">Kod: {course.course_id}</div>
                      <div className="text-sm text-gray-600">Tip: {course.course_type}</div>
                      <div className="text-sm text-gray-600">ECTS: {course.ects}</div>
                    </div>
                  ))}
                  {setup.courses.length > 6 && (
                    <div className="bg-white rounded-xl p-4 shadow-md flex items-center justify-center">
                      <div className="text-gray-600 font-medium">+{setup.courses.length - 6} daha...</div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8">
              <div className="text-center py-16">
                <div className="text-8xl mb-8 animate-bounce">📚</div>
                <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                  Ders Yönetimi Sayfası
                </h3>
                <p className="text-gray-600 text-lg mb-8 font-medium">
                  Ders ekleme, düzenleme ve silme işlemlerini yapabilirsiniz.
                </p>
                <button
                  onClick={() => router.push('/dersler')}
                  className="px-8 py-4 bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-2xl hover:from-gray-800 hover:to-gray-900 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-110 font-bold text-lg"
                >
                  🚀 Ders Yönetimine Git
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'egitmenler' && (
          <div className="space-y-8">
            <div className="text-center">
              <h2 className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                👨‍🏫 Öğretim Üyesi Yönetimi
              </h2>
              <p className="text-gray-600 text-xl font-medium">
                Öğretim üyelerini ekleyin ve müsaitlik durumlarını ayarlayın
              </p>
            </div>
            
            {/* Veri Özeti */}
            {setup?.instructors && setup.instructors.length > 0 && (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-green-900 mb-4">📊 Yüklenen Öğretim Üyesi Verileri ({setup.instructors.length} öğretim üyesi)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {setup.instructors.slice(0, 6).map((instructor, index) => (
                    <div key={index} className="bg-white rounded-xl p-4 shadow-md">
                      <div className="font-bold text-gray-800">{instructor.name}</div>
                      <div className="text-sm text-gray-600">Unvan: {instructor.title}</div>
                      <div className="text-sm text-gray-600">Bölüm: {instructor.department}</div>
                    </div>
                  ))}
                  {setup.instructors.length > 6 && (
                    <div className="bg-white rounded-xl p-4 shadow-md flex items-center justify-center">
                      <div className="text-gray-600 font-medium">+{setup.instructors.length - 6} daha...</div>
                    </div>
                  )}
                </div>
              </div>
            )}
            
            <div className="bg-white/95 backdrop-blur-xl rounded-3xl shadow-2xl border-2 border-gray-200 p-8">
              <div className="text-center py-16">
                <div className="text-8xl mb-8 animate-bounce">👨‍🏫</div>
                <h3 className="text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-gray-600 mb-4">
                  Öğretim Üyesi Yönetimi Sayfası
                </h3>
                <p className="text-gray-600 text-lg mb-8 font-medium">
                  Öğretim üyesi ekleme, düzenleme ve görsel müsaitlik arayüzü ile müsaitlik durumlarını ayarlayabilirsiniz.
                </p>
                <button
                  onClick={() => router.push('/egitmenler')}
                  className="px-8 py-4 bg-gradient-to-r from-gray-700 to-gray-800 text-white rounded-2xl hover:from-gray-800 hover:to-gray-900 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-110 font-bold text-lg"
                >
                  🚀 Öğretim Üyesi Yönetimine Git
                </button>
              </div>
            </div>
          </div>
        )}



        {activeTab === 'program' && (
          <div className="space-y-6">
            <div className="text-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                Program Oluşturma
              </h2>
              <p className="text-gray-600 dark:text-gray-400">
                Ders programını otomatik olarak oluşturun ve görüntüleyin
              </p>
            </div>
            
            {/* Veri Durumu Kontrolü */}
            {setup?.courses && setup.courses.length > 0 ? (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-green-900 mb-4">✅ Veriler Hazır!</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="bg-white rounded-xl p-3">
                    <div className="font-bold text-gray-800">{setup.courses.length}</div>
                    <div className="text-gray-600">Ders</div>
                  </div>
                  <div className="bg-white rounded-xl p-3">
                    <div className="font-bold text-gray-800">{setup.instructors?.length || 0}</div>
                    <div className="text-gray-600">Öğretim Üyesi</div>
                  </div>
                  <div className="bg-white rounded-xl p-3">
                    <div className="font-bold text-gray-800">{setup.rooms?.length || 0}</div>
                    <div className="text-gray-600">Derslik</div>
                  </div>
                  <div className="bg-white rounded-xl p-3">
                    <div className="font-bold text-gray-800">{setup.departments?.length || 0}</div>
                    <div className="text-gray-600">Bölüm</div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-6">
                <h3 className="text-xl font-bold text-yellow-900 mb-4">⚠️ Veriler Eksik!</h3>
                <p className="text-yellow-800 mb-4">
                  Veriler otomatik olarak yükleniyor. Lütfen bekleyin.
                </p>
              </div>
            )}
            
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6">
              <div className="text-center py-8">
                <div className="text-6xl mb-4">📅</div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Program Yönetim Paneli
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Aşağıdaki butonları kullanarak ders programlarını oluşturun, görüntüleyin ve yönetin.
                </p>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  <button
                    onClick={handleAutoSchedule}
                    disabled={!setup?.courses || setup.courses.length === 0 || loading}
                    className="p-6 bg-gradient-to-br from-green-500 to-green-600 text-white rounded-2xl hover:from-green-600 hover:to-green-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-green-400"
                  >
                    <div className="text-3xl mb-2">🚀</div>
                    {loading ? '⏳ Oluşturuluyor...' : 'Otomatik Program Oluştur'}
                  </button>
                  
                  <button
                    onClick={handleUpdateSchedule}
                    disabled={!setup?.courses || setup.courses.length === 0 || loading}
                    className="p-6 bg-gradient-to-br from-orange-500 to-orange-600 text-white rounded-2xl hover:from-orange-600 hover:to-orange-700 disabled:from-gray-400 disabled:to-gray-500 disabled:cursor-not-allowed transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-orange-400"
                  >
                    <div className="text-3xl mb-2">🔄</div>
                    {loading ? '⏳ Güncelleniyor...' : 'Programı Güncelle'}
                  </button>
                  
                  <button
                    onClick={() => router.push('/program')}
                    className="p-6 bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-2xl hover:from-blue-600 hover:to-blue-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-blue-400"
                  >
                    <div className="text-3xl mb-2">📋</div>
                    Program Sayfasına Git
                  </button>
                  
                  <button
                    onClick={handleImportData}
                    className="p-6 bg-gradient-to-br from-gray-500 to-gray-600 text-white rounded-2xl hover:from-gray-600 hover:to-gray-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-gray-400"
                  >
                    <div className="text-3xl mb-2">📊</div>
                    Excel Import
                  </button>
                  
                  <button
                    onClick={handleExportData}
                    className="p-6 bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-2xl hover:from-emerald-600 hover:to-emerald-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-emerald-400"
                  >
                    <div className="text-3xl mb-2">📤</div>
                    Excel Export
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowArchives(!showArchives)
                      if (!showArchives) {
                        loadArchives()
                      }
                    }}
                    className="p-6 bg-gradient-to-br from-purple-500 to-purple-600 text-white rounded-2xl hover:from-purple-600 hover:to-purple-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-purple-400"
                  >
                    <div className="text-3xl mb-2">📚</div>
                    Önceki Programlar
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowStatistics(!showStatistics)
                      if (!showStatistics) {
                        loadCurrentSchedule()
                      }
                    }}
                    className="p-6 bg-gradient-to-br from-cyan-500 to-cyan-600 text-white rounded-2xl hover:from-cyan-600 hover:to-cyan-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-cyan-400"
                  >
                    <div className="text-3xl mb-2">📊</div>
                    İstatistikler
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowScheduleTables(!showScheduleTables)
                      if (!showScheduleTables) {
                        loadCurrentSchedule()
                      }
                    }}
                    className="p-6 bg-gradient-to-br from-pink-500 to-pink-600 text-white rounded-2xl hover:from-pink-600 hover:to-pink-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-pink-400"
                  >
                    <div className="text-3xl mb-2">📋</div>
                    Ders Programları
                  </button>
                  
                  <button
                    onClick={() => {
                      setShowInstructorStats(!showInstructorStats)
                      if (!showInstructorStats) {
                        loadCurrentSchedule()
                      }
                    }}
                    className="p-6 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white rounded-2xl hover:from-indigo-600 hover:to-indigo-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105 font-bold text-lg border-2 border-indigo-400"
                  >
                    <div className="text-3xl mb-2">👨‍🏫</div>
                    Hoca İstatistikleri
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Excel Import Modal */}
        {showImportModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    📊 Excel Veri Import
                  </h2>
                  <button
                    onClick={() => setShowImportModal(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
              
              <div className="p-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* CSV Dosya Yükleme */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      📁 CSV Dosya Yükleme
                    </h3>
                    <CSVImport isOpen={showImportModal} onClose={() => setShowImportModal(false)} />
                  </div>
                  
                  {/* Kopyala-Yapıştır */}
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      📋 Excel'den Kopyala-Yapıştır
                    </h3>
                    <PasteBox 
                      importType="instructors" 
                      onSuccess={(message) => alert(message)} 
                      onError={(errors) => alert(errors.join('\n'))} 
                    />
                  </div>
                </div>
                
                {/* Örnek Formatlar */}
                <div className="mt-8 bg-gray-50 dark:bg-gray-700 rounded-lg p-6">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                    📊 Örnek Veri Formatları
                  </h3>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Derslikler Örneği */}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">🏫 Derslikler:</h4>
                      <div className="bg-white dark:bg-gray-800 p-3 rounded text-xs font-mono overflow-x-auto">
                        room_id,name,capacity,type,building,campus<br/>
                        B-201,Ana Derslik 1,50,lecture,Ana Bina,Ana Kampüs<br/>
                        B-202,Ana Derslik 2,40,lecture,Ana Bina,Ana Kampüs<br/>
                        LAB-101,Bilgisayar Lab 1,30,lab,Lab Binası,Ana Kampüs
                      </div>
                    </div>

                    {/* Eğitmenler Örneği */}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">👨‍🏫 Eğitmenler:</h4>
                      <div className="bg-white dark:bg-gray-800 p-3 rounded text-xs font-mono overflow-x-auto">
                        instructor_id,name,email,department<br/>
                        PROF001,Dr. Ahmet Yılmaz,ahmet@uni.edu,Matematik<br/>
                        DOC001,Dr. Ayşe Demir,ayse@uni.edu,Fizik<br/>
                        OGR001,Mehmet Kaya,mehmet@uni.edu,Kimya
                      </div>
                    </div>

                    {/* Dersler Örneği */}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">📚 Dersler:</h4>
                      <div className="bg-white dark:bg-gray-800 p-3 rounded text-xs font-mono overflow-x-auto">
                        course_id,name,department,level,ects<br/>
                        MAT101,Matematik I,Matematik,Lisans,6<br/>
                        FIZ101,Fizik I,Fizik,Lisans,5<br/>
                        KIM101,Kimya I,Kimya,Lisans,4
                      </div>
                    </div>

                    {/* Bölümler Örneği */}
                    <div>
                      <h4 className="font-medium text-gray-900 dark:text-white mb-2">📖 Bölümler:</h4>
                      <div className="bg-white dark:bg-gray-800 p-3 rounded text-xs font-mono overflow-x-auto">
                        section_id,expected_enrollment,meetings_per_week,duration_slots<br/>
                        A,30,3,2<br/>
                        B,25,2,3<br/>
                        C,20,4,1
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* İstatistikler Modal */}
        {showStatistics && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    📊 Program İstatistikleri
                  </h2>
                  <button
                    onClick={() => setShowStatistics(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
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
                    {/* Genel İstatistikler */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-300">
                          {currentSchedule.assignments?.length || 0}
                        </div>
                        <div className="text-sm text-blue-600 dark:text-blue-300">Toplam Atama</div>
                      </div>
                      <div className="bg-green-50 dark:bg-green-900 rounded-lg p-4">
                        <div className="text-2xl font-bold text-green-600 dark:text-green-300">
                          {new Set(currentSchedule.assignments?.map((a: any) => a.course.name)).size || 0}
                        </div>
                        <div className="text-sm text-green-600 dark:text-green-300">Farklı Ders</div>
                      </div>
                      <div className="bg-yellow-50 dark:bg-yellow-900 rounded-lg p-4">
                        <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-300">
                          {new Set(currentSchedule.assignments?.map((a: any) => a.instructor.instructor_id)).size || 0}
                        </div>
                        <div className="text-sm text-yellow-600 dark:text-yellow-300">Aktif Hoca</div>
                      </div>
                      <div className="bg-purple-50 dark:bg-purple-900 rounded-lg p-4">
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-300">
                          {new Set(currentSchedule.assignments?.map((a: any) => a.course.department)).size || 0}
                        </div>
                        <div className="text-sm text-purple-600 dark:text-purple-300">Aktif Program</div>
                      </div>
                    </div>

                    {/* Program Bazında İstatistikler */}
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                        Program Bazında Dağılım
                      </h3>
                      <div className="space-y-3">
                        {currentSchedule.assignments && Object.entries(
                          currentSchedule.assignments.reduce((acc: any, assignment: any) => {
                            const dept = assignment.course.department
                            if (!acc[dept]) {
                              acc[dept] = { count: 0, courses: new Set(), instructors: new Set() }
                            }
                            acc[dept].count++
                            acc[dept].courses.add(assignment.course.name)
                            acc[dept].instructors.add(assignment.instructor.name)
                            return acc
                          }, {})
                        ).map(([dept, stats]: [string, any]) => (
                          <div key={dept} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                            <div className="flex justify-between items-center">
                              <div>
                                <h4 className="font-bold text-gray-900 dark:text-white">{dept}</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {stats.courses.size} ders • {stats.instructors.size} hoca
                                </p>
                              </div>
                              <div className="text-2xl font-bold text-blue-600 dark:text-blue-300">
                                {stats.count}
                              </div>
                            </div>
                          </div>
                        ))}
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
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    👨‍🏫 Hoca İstatistikleri
                  </h2>
                  <button
                    onClick={() => setShowInstructorStats(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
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
                    {/* Genel Hoca İstatistikleri */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-blue-50 dark:bg-blue-900 rounded-lg p-4">
                        <div className="text-2xl font-bold text-blue-600 dark:text-blue-300">
                          {new Set(currentSchedule.assignments?.map((a: any) => a.instructor.instructor_id)).size || 0}
                        </div>
                        <div className="text-sm text-blue-600 dark:text-blue-300">Aktif Hoca</div>
                      </div>
                      <div className="bg-green-50 dark:bg-green-900 rounded-lg p-4">
                        <div className="text-2xl font-bold text-green-600 dark:text-green-300">
                          {currentSchedule.assignments ? 
                            Math.round(currentSchedule.assignments.length / new Set(currentSchedule.assignments.map((a: any) => a.instructor.instructor_id)).size * 10) / 10 
                            : 0}
                        </div>
                        <div className="text-sm text-green-600 dark:text-green-300">Ortalama Ders/Hoca</div>
                      </div>
                      <div className="bg-yellow-50 dark:bg-yellow-900 rounded-lg p-4">
                        <div className="text-2xl font-bold text-yellow-600 dark:text-yellow-300">
                          {currentSchedule.assignments ? 
                            Object.entries(
                              currentSchedule.assignments.reduce((acc: any, assignment: any) => {
                                acc[assignment.instructor.instructor_id] = (acc[assignment.instructor.instructor_id] || 0) + 1
                                return acc
                              }, {})
                            ).reduce((max: any, [_, count]: any) => Math.max(max, count), 0)
                            : 0}
                        </div>
                        <div className="text-sm text-yellow-600 dark:text-yellow-300">En Çok Ders</div>
                      </div>
                    </div>

                    {/* Hoca Detay Listesi */}
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                        Hoca Detay Listesi
                      </h3>
                      <div className="space-y-3">
                        {currentSchedule.assignments && Object.entries(
                          currentSchedule.assignments.reduce((acc: any, assignment: any) => {
                            const instructorId = assignment.instructor.instructor_id
                            if (!acc[instructorId]) {
                              acc[instructorId] = {
                                name: assignment.instructor.name,
                                department: assignment.instructor.department,
                                courses: new Set(),
                                count: 0,
                                programs: new Set()
                              }
                            }
                            acc[instructorId].count++
                            acc[instructorId].courses.add(assignment.course.name)
                            acc[instructorId].programs.add(assignment.course.department)
                            return acc
                          }, {})
                        ).sort(([,a]: any, [,b]: any) => b.count - a.count).map(([instructorId, stats]: [string, any]) => (
                          <div key={instructorId} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                            <div className="flex justify-between items-center">
                              <div>
                                <h4 className="font-bold text-gray-900 dark:text-white">{stats.name}</h4>
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                  {stats.department} • {stats.courses.size} farklı ders • {stats.programs.size} program
                                </p>
                              </div>
                              <div className="text-right">
                                <div className="text-2xl font-bold text-blue-600 dark:text-blue-300">
                                  {stats.count}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">Toplam Ders</div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Ders Programları Modal */}
        {showScheduleTables && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-7xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    📋 Ders Programları
                  </h2>
                  <button
                    onClick={() => setShowScheduleTables(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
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
                    <div className="text-4xl mb-4">📋</div>
                    <p className="text-gray-600">Henüz oluşturulmuş bir program bulunmuyor.</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    {/* Program bazında ders programları */}
                    {Object.entries(
                      currentSchedule.assignments.reduce((acc: any, assignment: any) => {
                        const dept = assignment.course.department
                        if (!acc[dept]) {
                          acc[dept] = []
                        }
                        acc[dept].push(assignment)
                        return acc
                      }, {})
                    ).map(([department, assignments]: [string, any]) => (
                      <div key={department} className="border border-gray-200 dark:border-gray-600 rounded-lg overflow-hidden">
                        <div className="bg-gray-50 dark:bg-gray-700 px-6 py-4">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                            {department} Programı ({assignments.length} ders)
                          </h3>
                        </div>
                        
                        <div className="overflow-x-auto">
                          <table className="w-full">
                            <thead className="bg-gray-100 dark:bg-gray-600">
                              <tr>
                                <th className="px-4 py-3 text-left text-sm font-medium text-gray-900 dark:text-gray-100">Saat</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-gray-100">Pazartesi</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-gray-100">Salı</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-gray-100">Çarşamba</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-gray-100">Perşembe</th>
                                <th className="px-4 py-3 text-center text-sm font-medium text-gray-900 dark:text-gray-100">Cuma</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-600">
                              {[
                                '08:30-09:20', '09:30-10:20', '10:30-11:20', '11:30-12:20',
                                '13:30-14:20', '14:30-15:20', '15:30-16:20', '16:30-17:20',
                                '17:30-18:20', '18:30-19:20'
                              ].map((timeSlot) => (
                                <tr key={timeSlot} className="hover:bg-gray-50 dark:hover:bg-gray-700">
                                  <td className="px-4 py-3 text-sm font-medium text-gray-900 dark:text-gray-100">
                                    {timeSlot}
                                  </td>
                                  {['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma'].map((day) => {
                                    const assignment = assignments.find((a: any) => 
                                      a.timeSlot.day === day && a.timeSlot.time === timeSlot
                                    )
                                    return (
                                      <td key={day} className="px-2 py-3 text-center">
                                        {assignment ? (
                                          <div className="bg-blue-100 dark:bg-blue-800 rounded-lg p-2 text-xs">
                                            <div className="font-bold text-blue-800 dark:text-blue-100">
                                              {assignment.course.name}
                                            </div>
                                            <div className="text-blue-600 dark:text-blue-300">
                                              {assignment.instructor.name}
                                            </div>
                                            <div className="text-blue-500 dark:text-blue-400">
                                              {assignment.room.name}
                                            </div>
                                          </div>
                                        ) : (
                                          <div className="text-gray-400 text-xs">-</div>
                                        )}
                                      </td>
                                    )
                                  })}
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Arşiv Modal */}
        {showArchives && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    📚 Önceki Programlar
                  </h2>
                  <button
                    onClick={() => setShowArchives(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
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
                      <div key={index} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 border border-gray-200 dark:border-gray-600">
                                                 <div className="flex items-center justify-between">
                           <div>
                             <h3 className="font-bold text-gray-900 dark:text-white">
                               Program - {new Date(archive.created_at).toLocaleDateString('tr-TR')}
                             </h3>
                             <p className="text-sm text-gray-600 dark:text-gray-400">
                               {archive.total_assignments} ders planlandı • {new Date(archive.created_at).toLocaleTimeString('tr-TR')}
                             </p>
                           </div>
                           <div className="flex space-x-2">
                             <button
                               onClick={() => loadArchiveSchedule(archive.filename)}
                               className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
                             >
                               📋 Görüntüle
                             </button>
                             <button
                               onClick={() => {
                                 if (confirm('Bu programı mevcut program olarak geri yüklemek istediğinizden emin misiniz? Mevcut program arşivlenecek.')) {
                                   handleRestoreSchedule(archive.filename)
                                 }
                               }}
                               className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium"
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
      </div>
    </div>
  )
}
