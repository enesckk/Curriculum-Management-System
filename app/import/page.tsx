'use client'

import { useState } from 'react'
import { useSetupStore } from '@/lib/store'
import type { Setup } from '@/lib/types'

export default function ImportPage() {
  const [isLoading, setIsLoading] = useState(false)
  const [message, setMessage] = useState('')
  const { setSetup } = useSetupStore()

  const loadNaciTopcuogluData = async () => {
    setIsLoading(true)
    setMessage('')
    
    try {
          // Naci Topçuoğlu Meslek Yüksekokulu verilerini yükle
    const response = await fetch('/api/import/ntmyo')
      if (!response.ok) {
        throw new Error('Veri yükleme hatası')
      }
      
      const data: Setup = await response.json()
      
      // Sisteme yükle
      setSetup(data)
      
      setMessage('✅ Naci Topçuoğlu MYO verileri başarıyla sisteme yüklendi!')
    } catch (error) {
      console.error('Import hatası:', error)
      setMessage('❌ Veri yükleme sırasında hata oluştu: ' + (error as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  const loadSampleData = async () => {
    setIsLoading(true)
    setMessage('')
    
    try {
      // Örnek verileri yükle
      const response = await fetch('/api/import/sample')
      if (!response.ok) {
        throw new Error('Örnek veri yükleme hatası')
      }
      
      const data: Setup = await response.json()
      
      // Sisteme yükle
      setSetup(data)
      
      setMessage('✅ Örnek veriler başarıyla sisteme yüklendi!')
    } catch (error) {
      console.error('Import hatası:', error)
      setMessage('❌ Örnek veri yükleme sırasında hata oluştu: ' + (error as Error).message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            Veri İçe Aktarma
          </h1>
          
          <div className="space-y-6">
            {/* Naci Topçuoğlu MYO Verileri */}
            <div className="border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                                  Naci Topçuoğlu MYO Verileri
              </h2>
              <p className="text-gray-600 mb-4">
                Gaziantep Üniversitesi Nizip Turgut Özal Meslek Yüksekokulu'ndan çekilen 
                akademik personel, bölüm ve ders verilerini sisteme yükler.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                <h3 className="font-medium text-blue-900 mb-2">İçerik:</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• 69 akademik personel</li>
                  <li>• 11 bölüm</li>
                  <li>• 3 örnek ders</li>
                  <li>• 4 derslik</li>
                  <li>• 2 sınıf</li>
                </ul>
              </div>
              <button
                                  onClick={loadNaciTopcuogluData}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                                  {isLoading ? 'Yükleniyor...' : 'Naci Topçuoğlu MYO Verilerini Yükle'}
              </button>
            </div>

            {/* Örnek Veriler */}
            <div className="border border-gray-200 rounded-lg p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">
                Örnek Veriler
              </h2>
              <p className="text-gray-600 mb-4">
                Sistemin test edilmesi için hazırlanmış örnek verileri yükler.
              </p>
              <button
                onClick={loadSampleData}
                disabled={isLoading}
                className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-6 py-2 rounded-lg font-medium transition-colors"
              >
                {isLoading ? 'Yükleniyor...' : 'Örnek Verileri Yükle'}
              </button>
            </div>

            {/* Mesaj */}
            {message && (
              <div className={`p-4 rounded-lg ${
                message.includes('✅') 
                  ? 'bg-green-50 border border-green-200 text-green-800' 
                  : 'bg-red-50 border border-red-200 text-red-800'
              }`}>
                {message}
              </div>
            )}

            {/* Bilgi */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-2">Bilgi:</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Veriler yüklendikten sonra sistemin diğer sayfalarında görüntülenebilir</li>
                <li>• Mevcut veriler yeni verilerle değiştirilir</li>
                <li>• Veriler tarayıcı hafızasında saklanır</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
