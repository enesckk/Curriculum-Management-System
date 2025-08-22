import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { filename } = body

    if (!filename) {
      return NextResponse.json(
        { error: 'Dosya adı gerekli' },
        { status: 400 }
      )
    }

    // Arşiv dosyasını bul
    const archivePath = path.join(process.cwd(), 'data', 'archives', filename)
    if (!fs.existsSync(archivePath)) {
      return NextResponse.json(
        { error: 'Arşiv dosyası bulunamadı!' },
        { status: 404 }
      )
    }

    // Mevcut programı arşivle
    const currentSchedulePath = path.join(process.cwd(), 'data', 'schedule.json')
    if (fs.existsSync(currentSchedulePath)) {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-')
      const backupPath = path.join(process.cwd(), 'data', 'archives', `schedule_backup_${timestamp}.json`)
      fs.copyFileSync(currentSchedulePath, backupPath)
    }

    // Arşiv dosyasını mevcut program olarak geri yükle
    const archiveContent = fs.readFileSync(archivePath, 'utf8')
    const archiveSchedule = JSON.parse(archiveContent)

    // Metadata güncelle
    const restoredSchedule = {
      ...archiveSchedule,
      restored_at: new Date().toISOString(),
      restored_from: filename,
      version: (archiveSchedule.version || '1.0') + '_restored'
    }

    fs.writeFileSync(currentSchedulePath, JSON.stringify(restoredSchedule, null, 2))

    return NextResponse.json({
      success: true,
      message: 'Program başarıyla geri yüklendi',
      schedule: restoredSchedule
    })
  } catch (error) {
    console.error('Program geri yükleme hatası:', error)
    return NextResponse.json(
      { error: 'Program geri yüklenirken hata oluştu!' },
      { status: 500 }
    )
  }
}
