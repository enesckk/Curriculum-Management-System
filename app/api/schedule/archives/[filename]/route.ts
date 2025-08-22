import { NextRequest, NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET(
  request: NextRequest,
  { params }: { params: { filename: string } }
) {
  try {
    const { filename } = params
    const archivePath = path.join(process.cwd(), 'data', 'archives', filename)
    
    if (!fs.existsSync(archivePath)) {
      return NextResponse.json(
        { error: 'Arşiv dosyası bulunamadı!' },
        { status: 404 }
      )
    }

    const content = fs.readFileSync(archivePath, 'utf8')
    const schedule = JSON.parse(content)

    return NextResponse.json(schedule)
  } catch (error) {
    console.error('Arşiv yükleme hatası:', error)
    return NextResponse.json(
      { error: 'Arşiv yüklenirken hata oluştu!' },
      { status: 500 }
    )
  }
}
