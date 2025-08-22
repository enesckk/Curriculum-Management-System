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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-xl shadow-2xl border-2 border-[#bf1e1d] p-8">
          <h1 className="text-3xl font-bold text-[#0a294e] mb-6">
            📊 Veri İçe Aktarma
          </h1>
          
          <div className="space-y-6">
            {/* Naci Topçuoğlu MYO Verileri */}
            <div className="border-2 border-[#bf1e1d] rounded-xl p-6 bg-gradient-to-br from-[#0a294e]/5 to-[#bf1e1d]/5">
              <h2 className="text-xl font-bold text-[#0a294e] mb-4">
                                  🏢 Naci Topçuoğlu MYO Verileri
              </h2>
              <p className="text-gray-600 mb-4">
                Gaziantep Üniversitesi Nizip Turgut Özal Meslek Yüksekokulu'ndan çekilen 
                akademik personel, bölüm ve ders verilerini sisteme yükler.
              </p>
              <div className="bg-gradient-to-r from-[#0a294e]/10 to-[#bf1e1d]/10 border border-[#bf1e1d]/30 rounded-xl p-4 mb-4">
                <h3 className="font-bold text-[#0a294e] mb-2">📋 İçerik:</h3>
                <ul className="text-sm text-gray-700 space-y-1">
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
                className="bg-gradient-to-r from-[#0a294e] to-[#bf1e1d] hover:from-[#bf1e1d] hover:to-[#0a294e] disabled:from-gray-400 disabled:to-gray-500 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105"
              >
                                  {isLoading ? '⏳ Yükleniyor...' : '🚀 Naci Topçuoğlu MYO Verilerini Yükle'}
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
