import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    const schedulePath = path.join(process.cwd(), 'data', 'schedule.json')
    
    // Dosya var mı kontrol et
    if (!fs.existsSync(schedulePath)) {
      return NextResponse.json(
        { error: 'Henüz bir program oluşturulmamış. Ana sayfadan program oluşturun.' },
        { status: 404 }
      )
    }

    // Dosyayı oku
    const scheduleData = fs.readFileSync(schedulePath, 'utf8')
    const schedule = JSON.parse(scheduleData)

    return NextResponse.json(schedule)

  } catch (error) {
    console.error('Program verisi okuma hatası:', error)
    return NextResponse.json(
      { error: 'Program verileri yüklenirken hata oluştu.' },
      { status: 500 }
    )
  }
}
