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
                Derslik Yönetimi
              </h1>
            </div>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
            >
              + Yeni Derslik Ekle
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white/90 backdrop-blur-md shadow-lg border-b-2 border-gray-200">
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Add/Edit Form */}
        {showAddForm && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {editingRoom ? 'Derslik Düzenle' : 'Yeni Derslik Ekle'}
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Oda ID *
                </label>
                <input
                  type="text"
                  value={formData.room_id}
                  onChange={(e) => setFormData({ ...formData, room_id: e.target.value })}
                  placeholder="B-201"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Oda Adı *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Bilgisayar Laboratuvarı 1"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Kapasite
                </label>
                <input
                  type="number"
                  value={formData.capacity}
                  onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) || 0 })}
                  placeholder="30"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Tip
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData({ ...formData, type: e.target.value as 'lecture' | 'lab' })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                >
                  <option value="lecture">Derslik</option>
                  <option value="lab">Laboratuvar</option>
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Bina
                </label>
                <input
                  type="text"
                  value={formData.building}
                  onChange={(e) => setFormData({ ...formData, building: e.target.value })}
                  placeholder="Ana Bina"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Kampüs
                </label>
                <input
                  type="text"
                  value={formData.campus}
                  onChange={(e) => setFormData({ ...formData, campus: e.target.value })}
                  placeholder="Ana Kampüs"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
            </div>
            
            <div className="mt-6">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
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
                    <span className="text-sm text-gray-700 dark:text-gray-300">{equipment}</span>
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
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingRoom ? 'Güncelle' : 'Ekle'}
              </button>
            </div>
          </div>
        )}

        {/* Content based on active tab */}
        {activeTab === 'derslikler' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Derslikler ({rooms.length})
              </h2>
            </div>
            
            {!rooms || rooms.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-6xl mb-4">🏫</div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Henüz derslik eklenmemiş
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-4">
                  İlk dersliğinizi eklemek için yukarıdaki butona tıklayın.
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                >
                  İlk Dersliği Ekle
                </button>
              </div>
            ) : (
              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {rooms.map((room) => (
                  <div key={room.room_id} className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3">
                          <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                            {room.name}
                          </h3>
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            {room.room_id}
                          </span>
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                            room.type === 'lecture' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                          }`}>
                            {room.type === 'lecture' ? 'Derslik' : 'Laboratuvar'}
                          </span>
                        </div>
                        
                        <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                          <p>Kapasite: {room.capacity} kişi</p>
                          <p>Bina: {room.building} - {room.campus}</p>
                          {room.equipment && room.equipment.length > 0 && (
                            <p>Ekipman: {room.equipment.join(', ')}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => handleEditRoom(room)}
                          className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteRoom(room.room_id)}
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

        {activeTab === 'laboratuvar' && (
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
            <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Laboratuvarlar ({rooms.filter(room => room.type === 'lab').length})
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                Laboratuvar ortamları
              </p>
            </div>
            
            <div className="p-6">
              {rooms.filter(room => room.type === 'lab').length === 0 ? (
                <div className="text-center py-8">
                  <div className="text-4xl mb-4">🔬</div>
                  <p className="text-gray-600 dark:text-gray-400">Henüz laboratuvar eklenmemiş</p>
                </div>
              ) : (
                <div className="divide-y divide-gray-200 dark:divide-gray-700">
                  {rooms.filter(room => room.type === 'lab').map((room) => (
                    <div key={room.room_id} className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                              {room.name}
                            </h3>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                              {room.room_id}
                            </span>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                              Laboratuvar
                            </span>
                          </div>
                          
                          <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                            <p>Kapasite: {room.capacity} kişi</p>
                            <p>Bina: {room.building} - {room.campus}</p>
                            {room.equipment && room.equipment.length > 0 && (
                              <p>Ekipman: {room.equipment.join(', ')}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditRoom(room)}
                            className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                          >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteRoom(room.room_id)}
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
        )}
      </div>
    </div>
  )
}
