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

  const toggleClass = (className: string) => {
    const updatedClasses = formData.classes.includes(className)
      ? formData.classes.filter(c => c !== className)
      : [...formData.classes, className]
    setFormData({ ...formData, classes: updatedClasses })
  }

  const addSubDepartment = () => {
    const newSubDept: SubDepartment = {
      id: Date.now().toString(),
      name: '',
      classes: ['1. Sınıf', '2. Sınıf']
    }
    setFormData({
      ...formData,
      sub_departments: [...formData.sub_departments, newSubDept]
    })
  }

  const updateSubDepartment = (index: number, field: string, value: any) => {
    const updatedSubDepts = [...formData.sub_departments]
    updatedSubDepts[index] = { ...updatedSubDepts[index], [field]: value }
    setFormData({ ...formData, sub_departments: updatedSubDepts })
  }

  const removeSubDepartment = (index: number) => {
    const updatedSubDepts = formData.sub_departments.filter((_, i) => i !== index)
    setFormData({ ...formData, sub_departments: updatedSubDepts })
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
                Bölüm ve Sınıf Yönetimi
              </h1>
            </div>
            
            <button
              onClick={() => setShowAddForm(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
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
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 p-6 mb-8">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
              {editingDepartment ? 'Bölüm Düzenle' : 'Yeni Bölüm Ekle'}
            </h2>
            
            <div className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Ana Bölüm Adı *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="El Sanatları"
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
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
                      <span className="text-sm text-gray-700 dark:text-gray-300">{className}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Alt Bölümler */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                    Alt Bölümler
                  </label>
                  <button
                    onClick={addSubDepartment}
                    className="px-3 py-1 bg-green-600 text-white rounded text-sm hover:bg-green-700"
                  >
                    + Alt Bölüm Ekle
                  </button>
                </div>
                
                {formData.sub_departments.map((subDept, index) => (
                  <div key={subDept.id} className="border border-gray-200 dark:border-gray-600 rounded-lg p-4 mb-3">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium text-gray-900 dark:text-white">Alt Bölüm {index + 1}</h4>
                      <button
                        onClick={() => removeSubDepartment(index)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Sil
                      </button>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                          Alt Bölüm Adı
                        </label>
                        <input
                          type="text"
                          value={subDept.name}
                          onChange={(e) => updateSubDepartment(index, 'name', e.target.value)}
                          placeholder="Halıcılık ve Kilimcilik"
                          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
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
                              <span className="text-xs text-gray-700 dark:text-gray-300">{className}</span>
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
                className="px-4 py-2 text-gray-700 dark:text-gray-300 bg-gray-200 dark:bg-gray-700 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
              >
                İptal
              </button>
              <button
                onClick={editingDepartment ? handleUpdateDepartment : handleAddDepartment}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                {editingDepartment ? 'Güncelle' : 'Ekle'}
              </button>
            </div>
          </div>
        )}

        {/* Departments List */}
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              Bölümler ({departments.length})
            </h2>
          </div>
          
          {departments.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🏫</div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                Henüz bölüm eklenmemiş
              </h3>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                İlk bölümünüzü eklemek için yukarıdaki butona tıklayın.
              </p>
              <button
                onClick={() => setShowAddForm(true)}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                İlk Bölümü Ekle
              </button>
            </div>
          ) : (
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {departments.map((department) => (
                <div key={department.id} className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                        {department.name}
                      </h3>
                      
                      <div className="flex flex-wrap gap-2">
                        {department.classes.map((className) => (
                          <span key={className} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                            {className}
                          </span>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => handleEditDepartment(department)}
                        className="p-2 text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteDepartment(department.id)}
                        className="p-2 text-red-600 hover:text-red-800 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>

                  {/* Alt Bölümler */}
                  {department.sub_departments && department.sub_departments.length > 0 && (
                    <div className="ml-6 border-l-2 border-gray-200 dark:border-gray-600 pl-4">
                      <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">Alt Bölümler:</h4>
                      <div className="space-y-3">
                        {department.sub_departments.map((subDept) => (
                          <div key={subDept.id} className="bg-gray-50 dark:bg-gray-700 rounded-lg p-3">
                            <h5 className="font-medium text-gray-900 dark:text-white mb-2">
                              {subDept.name}
                            </h5>
                            <div className="flex flex-wrap gap-1">
                              {subDept.classes.map((className) => (
                                <span key={className} className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                                  {className}
                                </span>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
