'use client'

import { useState } from 'react'

interface PasteBoxProps {
  importType: string
  onSuccess: (message: string) => void
  onError: (errors: string[]) => void
}

export default function PasteBox({ importType, onSuccess, onError }: PasteBoxProps) {
  const [pastedData, setPastedData] = useState('')
  const [loading, setLoading] = useState(false)

  const handlePaste = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setPastedData(e.target.value)
  }

  const handleSubmit = async () => {
    if (!pastedData.trim()) {
      onError(['Lütfen veri yapıştırın.'])
      return
    }

    setLoading(true)

    try {
      // CSV formatına çevir
      const csvData = pastedData
        .split('\n')
        .map(row => row.split('\t').join(','))
        .join('\n')

      const response = await fetch('/api/import/sample', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          data: csvData,
          type: importType,
        }),
      })

      if (response.ok) {
        const result = await response.json()
        onSuccess(result.message)
        setPastedData('')
      } else {
        const error = await response.json()
        onError([error.message])
      }
    } catch (error) {
      console.error('Import error:', error)
      onError(['Veri işleme sırasında hata oluştu.'])
    } finally {
      setLoading(false)
    }
  }

  const getPlaceholder = () => {
    switch (importType) {
      case 'rooms':
        return `room_id,name,capacity,type,building,campus
B-201,Ana Derslik 1,50,lecture,Ana Bina,Ana Kampüs
B-202,Ana Derslik 2,40,lecture,Ana Bina,Ana Kampüs
LAB-101,Bilgisayar Lab 1,30,lab,Lab Binası,Ana Kampüs`
      case 'instructors':
        return `instructor_id,name,email,department,title
PROF001,Dr. Ahmet Yılmaz,ahmet@uni.edu,Matematik,Profesör
DOC001,Dr. Ayşe Demir,ayse@uni.edu,Fizik,Doçent
OGR001,Mehmet Kaya,mehmet@uni.edu,Kimya,Öğretim Görevlisi`
      case 'courses':
        return `course_id,name,department,level,ects,course_type
MAT101,Matematik I,Matematik,Lisans,6,Teorik
FIZ101,Fizik I,Fizik,Lisans,5,Teorik
KIM101,Kimya I,Kimya,Lisans,4,Teorik`
      case 'departments':
        return `department_id,name,classes
MAT,Matematik Bölümü,"1,2,3,4"
FIZ,Fizik Bölümü,"1,2,3,4"
KIM,Kimya Bölümü,"1,2,3,4"`
      default:
        return 'Excel\'den kopyaladığınız veriyi buraya yapıştırın...'
    }
  }

  return (
    <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-6">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Excel'den Veri Yapıştırın
          </label>
          <textarea
            value={pastedData}
            onChange={handlePaste}
            placeholder={getPlaceholder()}
            rows={8}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 font-mono text-sm"
          />
        </div>

        <div className="text-xs text-gray-500">
          💡 İpucu: Excel'den veriyi kopyalayıp yapıştırabilirsiniz. Tab karakterleri otomatik olarak virgüle çevrilecektir.
        </div>

        <button
          onClick={handleSubmit}
          disabled={!pastedData.trim() || loading}
          className="w-full px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
        >
          {loading ? '⏳ İşleniyor...' : '📋 Veriyi İçe Aktar'}
        </button>
      </div>
    </div>
  )
}
