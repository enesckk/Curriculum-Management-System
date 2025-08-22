import { NextResponse } from 'next/server'
import fs from 'fs'
import path from 'path'

export async function GET() {
  try {
    const archiveDir = path.join(process.cwd(), 'data', 'archives')
    
    if (!fs.existsSync(archiveDir)) {
      return NextResponse.json({ archives: [] })
    }

    const files = fs.readdirSync(archiveDir)
    const archives = []

    for (const file of files) {
      if (file.endsWith('.json')) {
        const filePath = path.join(archiveDir, file)
        const content = fs.readFileSync(filePath, 'utf8')
        const schedule = JSON.parse(content)
        
        archives.push({
          filename: file,
          created_at: schedule.created_at || 'Bilinmiyor',
          total_assignments: schedule.total_assignments || 0,
          version: schedule.version || '1.0',
          file_size: fs.statSync(filePath).size
        })
      }
    }

    // Tarihe göre sırala (en yeni en üstte)
    archives.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())

    return NextResponse.json({ archives })
  } catch (error) {
    console.error('Arşiv listesi hatası:', error)
    return NextResponse.json(
      { error: 'Arşiv listesi alınırken hata oluştu!' },
      { status: 500 }
    )
  }
}
