import { NextResponse } from 'next/server'
import { sampleSetup } from '@/lib/store'

export async function GET() {
  try {
    return NextResponse.json(sampleSetup)
  } catch (error) {
    console.error('Örnek veri okuma hatası:', error)
    return NextResponse.json(
      { error: 'Örnek veriler okunamadı' },
      { status: 500 }
    )
  }
}
