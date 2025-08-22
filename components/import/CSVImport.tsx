'use client'

import { useState } from 'react'

interface CSVImportProps {
  isOpen: boolean
  onClose: () => void
}

export default function CSVImport({ isOpen, onClose }: CSVImportProps) {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [importType, setImportType] = useState('rooms')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0]
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile)
    } else {
      alert('Lütfen geçerli bir CSV dosyası seçin.')
    }
  }

  const handleUpload = async () => {
    if (!file) {
      alert('Lütfen bir dosya seçin.')
      return
    }

    setLoading(true)
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', importType)

    try {
      const response = await fetch('/api/import/sample', {
        method: 'POST',
        body: formData,
      })

      if (response.ok) {
        const result = await response.json()
        alert(`✅ ${result.message}`)
        onClose()
      } else {
        const error = await response.json()
        alert(`❌ Hata: ${error.message}`)
      }
    } catch (error) {
      console.error('Upload error:', error)
      alert('❌ Dosya yükleme sırasında hata oluştu.')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Veri Tipi Seçin
          </label>
          <select
            value={importType}
            onChange={(e) => setImportType(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="rooms">🏫 Derslikler</option>
            <option value="instructors">👨‍🏫 Öğretim Üyeleri</option>
            <option value="courses">📚 Dersler</option>
            <option value="departments">🏢 Bölümler</option>
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            CSV Dosyası Seçin
          </label>
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {file && (
          <div className="bg-green-50 border border-green-200 rounded-md p-3">
            <p className="text-sm text-green-800">
              ✅ Seçilen dosya: {file.name}
            </p>
          </div>
        )}

        <button
          onClick={handleUpload}
          disabled={!file || loading}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? '⏳ Yükleniyor...' : '📤 Dosyayı Yükle'}
        </button>
      </div>
    </div>
  )
}
