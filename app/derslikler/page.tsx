'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSetupStore } from '@/lib/store'
import type { Room } from '@/lib/types'

export default function DersliklerPage() {
  const router = useRouter()
  const { setSetup, setup } = useSetupStore()
  
  // SSR hydration guard
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])
  
  // Fallback: setup boşsa boş array kullan
  const rooms = setup?.rooms || []
  const courses = setup?.courses || []
  const departments = setup?.departments || []
  
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingRoom, setEditingRoom] = useState<Room | null>(null)
  const [activeTab, setActiveTab] = useState('derslikler')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedRooms, setSelectedRooms] = useState<Set<string>>(new Set())
  const [selectAll, setSelectAll] = useState(false)
  const [formData, setFormData] = useState({
    room_id: '',
    name: '',
    capacity: 30,
    type: 'lecture' as 'lecture' | 'lab',
    building: 'Ana Bina',
    campus: 'Ana Kampüs',
    equipment: [] as string[],
  })



  const handleAddRoom = () => {
    if (!formData.room_id.trim() || !formData.name.trim()) {
      alert('Oda ID ve Oda Adı zorunludur!')
      return
    }

    const newRoom: Room = {
      room_id: formData.room_id,
      name: formData.name,
      capacity: formData.capacity,
      type: formData.type,
      building: formData.building,
      campus: formData.campus,
      equipment: formData.equipment,
      availability_days: setup.term.time_grid.days,
      unavailable_windows: [],
    }

    setSetup({
      ...setup,
      rooms: [...rooms, newRoom]
    })

    // Formu temizle
    setFormData({
      room_id: '',
      name: '',
      capacity: 30,
      type: 'lecture',
      building: 'Ana Bina',
      campus: 'Ana Kampüs',
      equipment: [],
    })
    setShowAddForm(false)
  }

  const handleEditRoom = (room: Room) => {
    setEditingRoom(room)
    setFormData({
      room_id: room.room_id,
      name: room.name || '',
      capacity: room.capacity,
      type: room.type as 'lecture' | 'lab',
      building: room.building || 'Ana Bina',
      campus: room.campus || 'Ana Kampüs',
      equipment: room.equipment || [],
    })
    setShowAddForm(true)
  }

  const handleUpdateRoom = () => {
    if (!editingRoom) return

    const updatedRooms = rooms.map(room => 
      room.room_id === editingRoom.room_id 
        ? { ...room, ...formData }
        : room
    )

    setSetup({
      ...setup,
      rooms: updatedRooms
    })

    setEditingRoom(null)
    setShowAddForm(false)
    setFormData({
      room_id: '',
      name: '',
      capacity: 30,
      type: 'lecture',
      building: 'Ana Bina',
      campus: 'Ana Kampüs',
      equipment: [],
    })
  }

  const handleDeleteRoom = (roomId: string) => {
    if (confirm('Bu dersliği silmek istediğinizden emin misiniz?')) {
      const updatedRooms = rooms.filter(room => room.room_id !== roomId)
      setSetup({
        ...setup,
        rooms: updatedRooms
      })
    }
  }

  // Toplu seçme fonksiyonları
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedRooms(new Set())
      setSelectAll(false)
    } else {
      const currentRooms = getCurrentTabRooms()
      const allIds = new Set(currentRooms.map((room: Room) => room.room_id))
      setSelectedRooms(allIds)
      setSelectAll(true)
    }
  }

  const handleSelectRoom = (roomId: string) => {
    const newSelected = new Set(selectedRooms)
    if (newSelected.has(roomId)) {
      newSelected.delete(roomId)
    } else {
      newSelected.add(roomId)
    }
    setSelectedRooms(newSelected)
    
    const currentRooms = getCurrentTabRooms()
    setSelectAll(newSelected.size === currentRooms.length)
  }

  const handleDeleteSelected = () => {
    if (selectedRooms.size === 0) {
      alert('Lütfen silinecek derslikleri seçin!')
      return
    }

    if (confirm(`${selectedRooms.size} dersliği silmek istediğinizden emin misiniz?`)) {
      const updatedRooms = rooms.filter(
        room => !selectedRooms.has(room.room_id)
      )
      
      setSetup({
        ...setup,
        rooms: updatedRooms
      })
      
      setSelectedRooms(new Set())
      setSelectAll(false)
    }
  }

  // Mevcut tab'daki derslikleri al
  const getCurrentTabRooms = () => {
    let currentRooms: Room[] = []
    
    switch (activeTab) {
      case 'derslikler':
        currentRooms = filterRooms(rooms.filter(room => room.type === 'lecture'))
        break
      case 'laboratuvar':
        currentRooms = filterRooms(rooms.filter(room => room.type === 'lab'))
        break
      default:
        currentRooms = filterRooms(rooms)
    }
    
    return currentRooms
  }

  const equipmentOptions = [
    'Projeksiyon',
    'Bilgisayar',
    'Tahta',
    'Mikrofon',
    'Hoparlör',
    'Klima',
    'İnternet',
    'Özel Ekipman'
  ]

  // İstatistik hesaplama fonksiyonları
  const getRoomStats = () => {
    const totalRooms = rooms.length
    const lectureRooms = rooms.filter(room => room.type === 'lecture').length
    const labRooms = rooms.filter(room => room.type === 'lab').length
    const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0)
    const avgCapacity = totalRooms > 0 ? Math.round(totalCapacity / totalRooms) : 0
    
    // Bina bazlı istatistikler
    const buildings = rooms.map(room => room.building).filter((building, index, arr) => arr.indexOf(building) === index)
    const uniqueBuildings = buildings.length
    
    // Ekipman istatistikleri
    const equipmentStats = equipmentOptions.reduce((acc, equipment) => {
      acc[equipment] = rooms.filter(room => room.equipment?.includes(equipment)).length
      return acc
    }, {} as Record<string, number>)
    
    return {
      totalRooms,
      lectureRooms,
      labRooms,
      totalCapacity,
      avgCapacity,
      uniqueBuildings,
      equipmentStats
    }
  }

  const stats = getRoomStats()

  // Arama fonksiyonu
  const filterRooms = (roomsToFilter: Room[]) => {
    if (!searchTerm.trim()) return roomsToFilter
    
    const term = searchTerm.toLowerCase()
    return roomsToFilter.filter(room => 
      room.name.toLowerCase().includes(term) ||
      room.room_id.toLowerCase().includes(term) ||
      room.building?.toLowerCase().includes(term) ||
      room.campus?.toLowerCase().includes(term) ||
      room.type.toLowerCase().includes(term) ||
      room.equipment?.some(eq => eq.toLowerCase().includes(term))
    )
  }

  // Tab değiştirme fonksiyonu
  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId)
    setSearchTerm('') // Arama terimini temizle
  }

  const tabs = [
    { id: 'derslikler', name: 'Derslikler', icon: '🏫' },
    { id: 'laboratuvar', name: 'Laboratuvarlar', icon: '🔬' }
  ]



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
                🏫 Derslik Yönetimi
              </h1>
            </div>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="px-6 py-3 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 text-sm font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              + Yeni Derslik Ekle
            </button>
          </div>
        </div>
      </div>





      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* İstatistik Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Derslik</p>
                <p className="text-3xl font-bold text-[#0a294e]">{stats.totalRooms}</p>
              </div>
              <div className="text-4xl">🏫</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Teorik Derslik</p>
                <p className="text-3xl font-bold text-[#bf1e1d]">{stats.lectureRooms}</p>
              </div>
              <div className="text-4xl">📚</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Laboratuvar</p>
                <p className="text-3xl font-bold text-[#0a294e]">{stats.labRooms}</p>
              </div>
              <div className="text-4xl">🔬</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Kapasite</p>
                <p className="text-3xl font-bold text-[#bf1e1d]">{stats.totalCapacity}</p>
              </div>
              <div className="text-4xl">👥</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Ortalama Kapasite</p>
                <p className="text-3xl font-bold text-[#0a294e]">{stats.avgCapacity}</p>
              </div>
              <div className="text-4xl">📊</div>
            </div>
          </div>
        </div>

        {/* Ekipman İstatistikleri */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6 mb-8">
          <h3 className="text-lg font-bold text-[#0a294e] mb-4">🔧 Ekipman Dağılımı</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {equipmentOptions.map((equipment) => (
              <div key={equipment} className="text-center p-3 bg-gradient-to-r from-[#0a294e]/5 to-[#bf1e1d]/5 rounded-lg border border-[#bf1e1d]/20">
                <div className="text-2xl font-bold text-[#0a294e]">{stats.equipmentStats[equipment] || 0}</div>
                <div className="text-sm text-gray-600">{equipment}</div>
              </div>
            ))}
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

        {/* Search Box */}
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder={`${activeTab === 'derslikler' ? 'Derslik' : 'Laboratuvar'} ara... (ad, kod, bina, kampüs, tip, ekipman)`}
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

        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-8 mb-8">
            <h2 className="text-2xl font-bold text-[#0a294e] mb-6">
              {editingRoom ? 'Derslik Düzenle' : 'Yeni Derslik Ekle'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Oda ID *
                </label>
                <input
                  type="text"
                  value={formData.room_id}
                  onChange={(e) => setFormData({ ...formData, room_id: e.target.value })}
                  placeholder="B-201"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Oda Adı *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Bilgisayar Laboratuvarı 1"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Kapasite
                </label>
                <input
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                  placeholder="30"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Tip
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as 'lecture' | 'lab' })}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e]"
                >
                  <option value="lecture">Derslik</option>
                  <option value="lab">Laboratuvar</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Bina
                </label>
                <input
                  type="text"
                  value={formData.building}
                  onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                  placeholder="Ana Bina"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Kampüs
                </label>
                <input
                  type="text"
                  value={formData.campus}
                  onChange={(e) => setFormData({ ...formData, campus: e.target.value })}
                  placeholder="Ana Kampüs"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
            </div>
            
            <div className="mt-6">
              <label className="block text-sm font-medium text-[#0a294e] mb-2">
                Ekipman
              </label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {equipmentOptions.map((equipment) => (
                  <label key={equipment} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={formData.equipment.includes(equipment)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setFormData({
                            ...formData,
                            equipment: [...formData.equipment, equipment]
                          })
                        } else {
                          setFormData({
                            ...formData,
                            equipment: formData.equipment.filter(eq => eq !== equipment)
                          })
                        }
                      }}
                      className="mr-2"
                    />
                    <span className="text-sm text-[#0a294e]">{equipment}</span>
                  </label>
                ))}
              </div>
            </div>
            
            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowAddForm(false)
                  setEditingRoom(null)
                  setFormData({
                    room_id: '',
                    name: '',
                    capacity: 30,
                    type: 'lecture',
                    building: 'Ana Bina',
                    campus: 'Ana Kampüs',
                    equipment: [],
                  })
                }}
                className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={editingRoom ? handleUpdateRoom : handleAddRoom}
                className="px-4 py-2 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
              >
                {editingRoom ? 'Güncelle' : 'Ekle'}
              </button>
            </div>
          </div>
        )}

        {/* Content based on active tab */}
        {activeTab === 'derslikler' && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
            <div className="px-6 py-4 border-b-2 border-[#bf1e1d] bg-[#0a294e] text-white">
              <h2 className="text-xl font-bold text-white">
                🏫 Derslikler ({searchTerm.trim() ? filterRooms(rooms).length : rooms.length}/{rooms.length})
              </h2>
            </div>
            
            {!rooms || rooms.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🏫</div>
                <h3 className="text-lg font-medium text-[#0a294e] mb-2">
                  Henüz derslik eklenmemiş
                </h3>
                <p className="text-gray-600 mb-4">
                  İlk dersliğinizi eklemek için yukarıdaki butona tıklayın.
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-6 py-3 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
                >
                  İlk Dersliği Ekle
                </button>
              </div>
            ) : (
              <>
                {searchTerm.trim() && filterRooms(rooms).length === 0 && (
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
                {(!searchTerm.trim() || filterRooms(rooms).length > 0) && (
                  <div className="overflow-x-auto">
                    {/* Toplu İşlem Butonları */}
                    {selectedRooms.size > 0 && (
                      <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4 mb-4 flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <span className="text-yellow-800 font-semibold">
                            {selectedRooms.size} derslik seçildi
                          </span>
                          <button
                            onClick={() => setSelectedRooms(new Set())}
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
                          <span>Seçilenleri Sil ({selectedRooms.size})</span>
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
                      <th className="px-4 py-3 text-left font-bold">🏫 Derslik Adı</th>
                      <th className="px-3 py-3 text-left font-bold">Kod</th>
                      <th className="px-3 py-3 text-left font-bold">Tip</th>
                      <th className="px-3 py-3 text-center font-bold">Kapasite</th>
                      <th className="px-3 py-3 text-left font-bold">Bina</th>
                      <th className="px-3 py-3 text-left font-bold">Kampüs</th>
                      <th className="px-3 py-3 text-left font-bold">Ekipman</th>
                      <th className="px-3 py-3 text-center font-bold">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filterRooms(rooms).map((room) => (
                      <tr key={room.room_id} className={`hover:bg-gray-50 transition-all duration-300 ${
                        selectedRooms.has(room.room_id) ? 'bg-blue-50' : ''
                      }`}>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={selectedRooms.has(room.room_id)}
                            onChange={() => handleSelectRoom(room.room_id)}
                            className="w-4 h-4 text-[#bf1e1d] bg-gray-100 border-gray-300 rounded focus:ring-[#bf1e1d] focus:ring-2"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#0a294e] text-base">{room.name}</div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                            {room.room_id}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <span className={`px-2 py-1 rounded text-xs font-semibold ${
                            room.type === 'lecture' 
                              ? 'bg-[#bf1e1d] text-white' 
                              : 'bg-[#0a294e] text-white'
                          }`}>
                            {room.type === 'lecture' ? 'Derslik' : 'Lab'}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                          {room.capacity}
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                          {room.building}
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                          {room.campus}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-1">
                            {room.equipment && room.equipment.length > 0 ? (
                              room.equipment.map((eq, index) => (
                                <span key={index} className="text-xs bg-gray-200 text-[#0a294e] px-2 py-1 rounded font-semibold">
                                  {eq}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-gray-500">Ekipman yok</span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-center space-x-1">
                            <button
                              onClick={() => handleEditRoom(room)}
                              className="p-1.5 text-[#0a294e] hover:text-[#0a294e]/80 hover:bg-[#0a294e]/10 rounded transition-all duration-300"
                              title="Düzenle"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteRoom(room.room_id)}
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
            )}
          </div>
        )}

        {activeTab === 'laboratuvar' && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
            <div className="px-6 py-4 border-b-2 border-[#bf1e1d] bg-[#0a294e] text-white">
              <h2 className="text-xl font-bold text-white">
                🔬 Laboratuvarlar ({searchTerm.trim() ? filterRooms(rooms.filter(room => room.type === 'lab')).length : rooms.filter(room => room.type === 'lab').length}/{rooms.filter(room => room.type === 'lab').length})
              </h2>
            </div>
            
            {rooms.filter(room => room.type === 'lab').length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🔬</div>
                <h3 className="text-lg font-medium text-[#0a294e] mb-2">
                  Henüz laboratuvar eklenmemiş
                </h3>
                <p className="text-gray-600 mb-4">
                  İlk laboratuvarınızı eklemek için yukarıdaki butona tıklayın.
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-6 py-3 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
                >
                  İlk Laboratuvarı Ekle
                </button>
              </div>
            ) : (
              <>
                {searchTerm.trim() && filterRooms(rooms.filter(room => room.type === 'lab')).length === 0 && (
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
                {(!searchTerm.trim() || filterRooms(rooms.filter(room => room.type === 'lab')).length > 0) && (
              <div className="overflow-x-auto">
                {/* Toplu İşlem Butonları */}
                {selectedRooms.size > 0 && (
                  <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4 mb-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <span className="text-yellow-800 font-semibold">
                        {selectedRooms.size} laboratuvar seçildi
                      </span>
                      <button
                        onClick={() => setSelectedRooms(new Set())}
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
                      <span>Seçilenleri Sil ({selectedRooms.size})</span>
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
                      <th className="px-4 py-3 text-left font-bold">🔬 Laboratuvar Adı</th>
                      <th className="px-3 py-3 text-left font-bold">Kod</th>
                      <th className="px-3 py-3 text-center font-bold">Kapasite</th>
                      <th className="px-3 py-3 text-left font-bold">Bina</th>
                      <th className="px-3 py-3 text-left font-bold">Kampüs</th>
                      <th className="px-3 py-3 text-left font-bold">Ekipman</th>
                      <th className="px-3 py-3 text-center font-bold">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {filterRooms(rooms.filter(room => room.type === 'lab')).map((room) => (
                      <tr key={room.room_id} className={`hover:bg-gray-50 transition-all duration-300 ${
                        selectedRooms.has(room.room_id) ? 'bg-blue-50' : ''
                      }`}>
                        <td className="px-4 py-3 text-center">
                          <input
                            type="checkbox"
                            checked={selectedRooms.has(room.room_id)}
                            onChange={() => handleSelectRoom(room.room_id)}
                            className="w-4 h-4 text-[#bf1e1d] bg-gray-100 border-gray-300 rounded focus:ring-[#bf1e1d] focus:ring-2"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-[#0a294e] text-base">{room.name}</div>
                        </td>
                        <td className="px-3 py-3">
                          <span className="text-xs bg-[#0a294e] text-white px-2 py-1 rounded font-semibold">
                            {room.room_id}
                          </span>
                        </td>
                        <td className="px-3 py-3 font-bold text-[#0a294e] text-center">
                          {room.capacity}
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                          {room.building}
                        </td>
                        <td className="px-3 py-3 font-semibold text-[#0a294e] text-sm">
                          {room.campus}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex flex-wrap gap-1">
                            {room.equipment && room.equipment.length > 0 ? (
                              room.equipment.map((eq, index) => (
                                <span key={index} className="text-xs bg-gray-200 text-[#0a294e] px-2 py-1 rounded font-semibold">
                                  {eq}
                                </span>
                              ))
                            ) : (
                              <span className="text-xs text-gray-500">Ekipman yok</span>
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-center space-x-1">
                            <button
                              onClick={() => handleEditRoom(room)}
                              className="p-1.5 text-[#0a294e] hover:text-[#0a294e]/80 hover:bg-[#0a294e]/10 rounded transition-all duration-300"
                              title="Düzenle"
                            >
                              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button
                              onClick={() => handleDeleteRoom(room.room_id)}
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
            )}
          </div>
        )}
      </div>
    </div>
  )
}
