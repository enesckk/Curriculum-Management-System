import { NextResponse } from 'next/server'
import { readFileSync } from 'fs'
import { join } from 'path'

export async function GET() {
  try {
    // NTMYO sistem verilerini oku
    const filePath = join(process.cwd(), 'ntmyo_system_data.json')
    const fileContent = readFileSync(filePath, 'utf-8')
    const data = JSON.parse(fileContent)
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('NTMYO veri okuma hatası:', error)
    return NextResponse.json(
      { error: 'NTMYO verileri okunamadı' },
      { status: 500 }
    )
  }
}
