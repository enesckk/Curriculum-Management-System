'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSetupStore } from '@/lib/store'

interface SubDepartment {
  id: string
  name: string
  classes: string[]
}

interface Department {
  id: string
  name: string
  classes: string[]
  sub_departments?: SubDepartment[]
}

export default function BolumlerPage() {
  const router = useRouter()
  const { setSetup, setup } = useSetupStore()
  
  // SSR hydration guard
  const [hydrated, setHydrated] = useState(false)
  useEffect(() => setHydrated(true), [])
  
  // Fallback: setup boşsa boş array kullan
  const departments = setup?.departments || []
  const [showAddForm, setShowAddForm] = useState(false)
  const [editingDepartment, setEditingDepartment] = useState<Department | null>(null)
  const [formData, setFormData] = useState({
    name: '',
    classes: ['1. Sınıf', '2. Sınıf'] as string[],
    sub_departments: [] as SubDepartment[]
  })
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedDepartments, setSelectedDepartments] = useState<Set<string>>(new Set())
  const [selectAll, setSelectAll] = useState(false)

  // Bölümleri filtrele
  const getFilteredDepartments = () => {
    if (!searchTerm.trim()) return departments
    
    return departments.filter(department =>
      department.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      department.sub_departments?.some(subDept => 
        subDept.name.toLowerCase().includes(searchTerm.toLowerCase())
      )
    )
  }

  const handleAddDepartment = () => {
    if (!formData.name.trim()) {
      alert('Bölüm adı zorunludur!')
      return
    }

    const newDepartment: Department = {
      id: Date.now().toString(),
      name: formData.name,
      classes: formData.classes,
      sub_departments: formData.sub_departments
    }

    setSetup({
      ...setup,
      departments: [...departments, newDepartment]
    })

    // Formu temizle
    setFormData({
      name: '',
      classes: ['1. Sınıf', '2. Sınıf'],
      sub_departments: []
    })
    setShowAddForm(false)
  }

  const handleEditDepartment = (department: Department) => {
    setEditingDepartment(department)
    setFormData({
      name: department.name,
      classes: [...department.classes],
      sub_departments: department.sub_departments || []
    })
    setShowAddForm(true)
  }

  const handleUpdateDepartment = () => {
    if (!editingDepartment) return

    const updatedDepartments = departments.map(dept => 
      dept.id === editingDepartment.id 
        ? { ...dept, ...formData }
        : dept
    )

    setSetup({
      ...setup,
      departments: updatedDepartments
    })

    setEditingDepartment(null)
    setShowAddForm(false)
    setFormData({
      name: '',
      classes: ['1. Sınıf', '2. Sınıf'],
      sub_departments: []
    })
  }

  const handleDeleteDepartment = (departmentId: string) => {
    if (confirm('Bu bölümü silmek istediğinizden emin misiniz?')) {
      const updatedDepartments = departments.filter(dept => dept.id !== departmentId)
      setSetup({
        ...setup,
        departments: updatedDepartments
      })
    }
  }

  // Toplu seçme fonksiyonları
  const handleSelectAll = () => {
    if (selectAll) {
      setSelectedDepartments(new Set())
      setSelectAll(false)
    } else {
      const currentDepartments = getFilteredDepartments()
      const allIds = new Set(currentDepartments.map((dept: Department) => dept.id))
      setSelectedDepartments(allIds)
      setSelectAll(true)
    }
  }

  const handleSelectDepartment = (departmentId: string) => {
    const newSelected = new Set(selectedDepartments)
    if (newSelected.has(departmentId)) {
      newSelected.delete(departmentId)
    } else {
      newSelected.add(departmentId)
    }
    setSelectedDepartments(newSelected)
    
    const currentDepartments = getFilteredDepartments()
    setSelectAll(newSelected.size === currentDepartments.length)
  }

  const handleDeleteSelected = () => {
    if (selectedDepartments.size === 0) {
      alert('Lütfen silinecek bölümleri seçin!')
      return
    }

    if (confirm(`${selectedDepartments.size} bölümü silmek istediğinizden emin misiniz?`)) {
      const updatedDepartments = departments.filter(
        dept => !selectedDepartments.has(dept.id)
      )
      
      setSetup({
        ...setup,
        departments: updatedDepartments
      })
      
      setSelectedDepartments(new Set())
      setSelectAll(false)
    }
  }

  const toggleClass = (className: string) => {
    const updatedClasses = formData.classes.includes(className)
      ? formData.classes.filter(c => c !== className)
      : [...formData.classes, className]
    setFormData({ ...formData, classes: updatedClasses })
  }

  const addSubDepartment = () => {
    const newSubDepartment: SubDepartment = {
      id: Date.now().toString(),
      name: '',
      classes: []
    }
    setFormData({
      ...formData,
      sub_departments: [...formData.sub_departments, newSubDepartment]
    })
  }

  const removeSubDepartment = (index: number) => {
    const updatedSubDepartments = formData.sub_departments.filter((_, i) => i !== index)
    setFormData({ ...formData, sub_departments: updatedSubDepartments })
  }

  const updateSubDepartment = (index: number, field: keyof SubDepartment, value: any) => {
    const updatedSubDepartments = formData.sub_departments.map((subDept, i) => 
      i === index ? { ...subDept, [field]: value } : subDept
    )
    setFormData({ ...formData, sub_departments: updatedSubDepartments })
  }

  if (!hydrated) return null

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
                🏢 Bölüm ve Sınıf Yönetimi
              </h1>
            </div>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="px-6 py-3 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 text-sm font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
            >
              + Yeni Bölüm Ekle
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
              {editingDepartment ? 'Bölüm Düzenle' : 'Yeni Bölüm Ekle'}
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-1">
                  Ana Bölüm Adı *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="El Sanatları"
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#0a294e] mb-3">
                  Ana Bölüm Sınıfları
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {['1. Sınıf', '2. Sınıf'].map((className) => (
                    <label key={className} className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.classes.includes(className)}
                        onChange={() => toggleClass(className)}
                        className="mr-2"
                      />
                      <span className="text-sm text-[#0a294e]">{className}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Alt Bölümler */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-[#0a294e]">
                    Alt Bölümler
                  </label>
                  <button
                    onClick={addSubDepartment}
                    className="px-4 py-2 bg-[#bf1e1d] text-white rounded-lg text-sm hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold"
                  >
                    + Alt Bölüm Ekle
                  </button>
                </div>
                
                {formData.sub_departments.map((subDept, index) => (
                  <div key={subDept.id} className="border-2 border-[#bf1e1d]/20 rounded-xl p-4 mb-3 bg-gradient-to-r from-[#0a294e]/5 to-[#bf1e1d]/5">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-[#0a294e]">Alt Bölüm {index + 1}</h4>
                      <button
                        onClick={() => removeSubDepartment(index)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Sil
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-[#0a294e] mb-1">
                          Alt Bölüm Adı
                        </label>
                        <input
                          type="text"
                          value={subDept.name}
                          onChange={(e) => updateSubDepartment(index, 'name', e.target.value)}
                          placeholder="Halıcılık ve Kilimcilik"
                          className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-[#bf1e1d] focus:outline-none transition-all duration-300 text-[#0a294e] placeholder-gray-500"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-[#0a294e] mb-1">
                          Sınıflar
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          {['1. Sınıf', '2. Sınıf'].map((className) => (
                            <label key={className} className="flex items-center">
                              <input
                                type="checkbox"
                                checked={subDept.classes.includes(className)}
                                onChange={(e) => {
                                  const updatedClasses = e.target.checked
                                    ? [...subDept.classes, className]
                                    : subDept.classes.filter(c => c !== className)
                                  updateSubDepartment(index, 'classes', updatedClasses)
                                }}
                                className="mr-2"
                              />
                              <span className="text-xs text-[#0a294e]">{className}</span>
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
                  setEditingDepartment(null)
                  setFormData({
                    name: '',
                    classes: ['1. Sınıf', '2. Sınıf'],
                    sub_departments: []
                  })
                }}
                className="px-6 py-3 text-gray-700 bg-gray-200 rounded-lg hover:bg-gray-300 transition-all duration-300 font-semibold"
              >
                İptal
              </button>
              <button
                onClick={editingDepartment ? handleUpdateDepartment : handleAddDepartment}
                className="px-6 py-3 bg-[#bf1e1d] text-white rounded-lg hover:bg-[#bf1e1d]/90 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                {editingDepartment ? 'Güncelle' : 'Ekle'}
              </button>
            </div>
          </div>
        )}

        {/* İstatistik Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Bölüm</p>
                <p className="text-3xl font-bold text-[#0a294e]">{departments.length}</p>
              </div>
              <div className="text-4xl">🏢</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Alt Bölüm</p>
                <p className="text-3xl font-bold text-[#bf1e1d]">
                  {departments.reduce((sum, dept) => sum + (dept.sub_departments?.length || 0), 0)}
                </p>
              </div>
              <div className="text-4xl">🏛️</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#0a294e] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Toplam Sınıf</p>
                <p className="text-3xl font-bold text-[#0a294e]">
                  {departments.reduce((sum, dept) => {
                    const mainClasses = dept.classes.length
                    const subClasses = dept.sub_departments?.reduce((subSum, subDept) => subSum + subDept.classes.length, 0) || 0
                    return sum + mainClasses + subClasses
                  }, 0)}
                </p>
              </div>
              <div className="text-4xl">🎓</div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d] p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Görüntülenen</p>
                <p className="text-3xl font-bold text-[#bf1e1d]">{getFilteredDepartments().length}</p>
              </div>
              <div className="text-4xl">👁️</div>
            </div>
          </div>
        </div>

        {/* Arama Çubuğu */}
        <div className="mb-6">
          <div className="relative">
            <input
              type="text"
              placeholder="Bölüm ara..."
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

        {/* Departments List */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-[#bf1e1d]">
          <div className="px-6 py-4 border-b-2 border-[#bf1e1d] bg-[#0a294e] text-white">
            <h2 className="text-xl font-bold text-white">
              🏢 Bölümler ({getFilteredDepartments().length})
            </h2>
          </div>
          
          {/* Toplu İşlem Butonları */}
          {selectedDepartments.size > 0 && (
            <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4 mx-6 mt-4 flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <span className="text-yellow-800 font-semibold">
                  {selectedDepartments.size} bölüm seçildi
                </span>
                <button
                  onClick={() => setSelectedDepartments(new Set())}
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
                <span>Seçilenleri Sil ({selectedDepartments.size})</span>
              </button>
            </div>
          )}

          {/* Tablo Başlığı */}
          <div className="px-6 py-3 bg-gray-50 border-b border-gray-200">
            <div className="grid grid-cols-12 gap-4 text-sm font-semibold text-[#0a294e]">
              <div className="col-span-1 flex items-center justify-center">
                <input
                  type="checkbox"
                  checked={selectAll}
                  onChange={handleSelectAll}
                  className="w-4 h-4 text-[#bf1e1d] bg-gray-100 border-gray-300 rounded focus:ring-[#bf1e1d] focus:ring-2"
                />
              </div>
              <div className="col-span-2">🏢 Bölüm Adı</div>
              <div className="col-span-2">📚 Ana Sınıflar</div>
              <div className="col-span-3">🏛️ Alt Bölümler</div>
              <div className="col-span-2">🎓 Toplam Sınıf</div>
              <div className="col-span-2">⚙️ İşlemler</div>
            </div>
          </div>
          
          {getFilteredDepartments().length === 0 ? (
            departments.length === 0 ? (
              <div className="text-center py-16">
                <div className="text-8xl mb-6">🏢</div>
                <h3 className="text-2xl font-bold text-[#0a294e] mb-4">
                  Henüz bölüm eklenmemiş
                </h3>
                <p className="text-gray-600 mb-6 text-lg">
                  İlk bölümünüzü eklemek için yukarıdaki butona tıklayın.
                </p>
                <button
                  onClick={() => setShowAddForm(true)}
                  className="px-8 py-4 bg-[#bf1e1d] text-white rounded-xl hover:bg-[#bf1e1d]/90 transition-all duration-300 font-bold text-lg shadow-lg hover:shadow-xl transform hover:scale-105"
                >
                  🚀 İlk Bölümü Ekle
                </button>
              </div>
            ) : (
              <div className="text-center py-16">
                <div className="text-6xl mb-4">🔍</div>
                <h3 className="text-xl font-bold text-[#0a294e] mb-2">Bölüm Bulunamadı</h3>
                <p className="text-gray-600">"{searchTerm}" ile eşleşen bölüm bulunamadı</p>
              </div>
            )
          ) : (
            <div className="divide-y divide-gray-200">
              {getFilteredDepartments().map((department) => {
                const totalClasses = department.classes.length + 
                  (department.sub_departments?.reduce((sum, subDept) => sum + subDept.classes.length, 0) || 0)
                
                return (
                  <div key={department.id} className={`p-4 hover:bg-gray-50 transition-all duration-300 ${
                    selectedDepartments.has(department.id) ? 'bg-blue-50' : ''
                  }`}>
                    <div className="grid grid-cols-12 gap-4 items-center">
                      {/* Checkbox */}
                      <div className="col-span-1 flex items-center justify-center">
                        <input
                          type="checkbox"
                          checked={selectedDepartments.has(department.id)}
                          onChange={() => handleSelectDepartment(department.id)}
                          className="w-4 h-4 text-[#bf1e1d] bg-gray-100 border-gray-300 rounded focus:ring-[#bf1e1d] focus:ring-2"
                        />
                      </div>
                      {/* Bölüm Adı */}
                      <div className="col-span-2">
                        <h3 className="font-bold text-[#0a294e] text-lg">
                          {department.name}
                        </h3>
                      </div>
                      
                      {/* Ana Sınıflar */}
                      <div className="col-span-2">
                        <div className="flex flex-wrap gap-1">
                          {department.classes.map((className) => (
                            <span key={className} className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-[#0a294e] text-white">
                              {className}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      {/* Alt Bölümler */}
                      <div className="col-span-3">
                        {department.sub_departments && department.sub_departments.length > 0 ? (
                          <div className="space-y-1">
                            {department.sub_departments.map((subDept) => (
                              <div key={subDept.id} className="text-sm">
                                <span className="font-medium text-[#bf1e1d]">{subDept.name}</span>
                                <div className="flex flex-wrap gap-1 mt-1">
                                  {subDept.classes.map((className) => (
                                    <span key={className} className="inline-flex items-center px-1.5 py-0.5 rounded text-xs font-medium bg-[#bf1e1d]/20 text-[#bf1e1d]">
                                      {className}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <span className="text-sm text-gray-500">Alt bölüm yok</span>
                        )}
                      </div>
                      
                      {/* Toplam Sınıf */}
                      <div className="col-span-2">
                        <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-bold bg-gradient-to-r from-[#0a294e] to-[#bf1e1d] text-white">
                          {totalClasses} sınıf
                        </span>
                      </div>
                      
                      {/* İşlemler */}
                      <div className="col-span-2">
                        <div className="flex items-center space-x-2">
                          <button
                            onClick={() => handleEditDepartment(department)}
                            className="p-2 text-[#0a294e] hover:text-[#0a294e]/80 hover:bg-[#0a294e]/10 rounded-lg transition-all duration-300"
                            title="Düzenle"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                          </button>
                          <button
                            onClick={() => handleDeleteDepartment(department.id)}
                            className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-all duration-300"
                            title="Sil"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

