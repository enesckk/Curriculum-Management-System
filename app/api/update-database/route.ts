import { NextResponse } from 'next/server'
import { exec } from 'child_process'
import { promisify } from 'util'

const execAsync = promisify(exec)

export async function POST() {
  try {
    // Python scriptini çalıştır
    const { stdout, stderr } = await execAsync('python scripts/update_database.py', {
      cwd: process.cwd()
    })

    if (stderr) {
      console.error('Script stderr:', stderr)
    }

    console.log('Script stdout:', stdout)

    return NextResponse.json({ 
      success: true, 
      message: 'Veritabanı başarıyla güncellendi',
      output: stdout 
    })
  } catch (error) {
    console.error('Database update error:', error)
    return NextResponse.json({ 
      error: 'Veritabanı güncellenirken hata oluştu' 
    }, { status: 500 })
  }
}
