'use client'

import Link from 'next/link'
import { useState } from 'react'
import Image from 'next/image'
import { usePathname } from 'next/navigation'

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const pathname = usePathname()

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen)
  }

  return (
    <nav className="sticky top-0 z-50 bg-[#0a294e] shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <div className="flex-shrink-0 flex items-center space-x-3">
            <Link href="/" className="flex items-center space-x-3 group">
              <div className="relative w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105">
                <span className="text-[#0a294e] text-xl font-bold">NT</span>
              </div>
              <div className="hidden sm:block">
                <span className="text-xl font-bold text-white group-hover:text-gray-200 transition-colors duration-300">
                  Naci Topçuoğlu MYO
                </span>
                <div className="text-xs text-gray-300 font-medium">Ders Programı Yönetim Sistemi</div>
              </div>
            </Link>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-center space-x-1">
              <Link 
                href="/" 
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  pathname === '/' 
                    ? 'bg-white text-[#0a294e] shadow-lg' 
                    : 'text-white hover:text-gray-200 hover:bg-white/10'
                }`}
              >
                🏠 Anasayfa
              </Link>

              <Link 
                href="/bolumler" 
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  pathname === '/bolumler' 
                    ? 'bg-white text-[#0a294e] shadow-lg' 
                    : 'text-white hover:text-gray-200 hover:bg-white/10'
                }`}
              >
                🏢 Bölümler
              </Link>

              <Link 
                href="/dersler" 
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  pathname === '/dersler' 
                    ? 'bg-white text-[#0a294e] shadow-lg' 
                    : 'text-white hover:text-gray-200 hover:bg-white/10'
                }`}
              >
                📚 Dersler
              </Link>

              <Link 
                href="/derslikler" 
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  pathname === '/derslikler' 
                    ? 'bg-white text-[#0a294e] shadow-lg' 
                    : 'text-white hover:text-gray-200 hover:bg-white/10'
                }`}
              >
                🏫 Derslikler
              </Link>

              <Link 
                href="/egitmenler" 
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  pathname === '/egitmenler' 
                    ? 'bg-white text-[#0a294e] shadow-lg' 
                    : 'text-white hover:text-gray-200 hover:bg-white/10'
                }`}
              >
                👨‍🏫 Eğitmenler
              </Link>

              <Link 
                href="/program" 
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 ${
                  pathname === '/program' 
                    ? 'bg-white text-[#0a294e] shadow-lg' 
                    : 'text-white hover:text-gray-200 hover:bg-white/10'
                }`}
              >
                📅 Program
              </Link>

              <Link 
                href="/import" 
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 ${
                  pathname === '/import' 
                    ? 'bg-[#bf1e1d] text-white' 
                    : 'bg-[#bf1e1d] text-white hover:bg-[#bf1e1d]/90'
                }`}
              >
                📊 Veri Yükle
              </Link>
            </div>
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <button
              onClick={toggleMenu}
              className="text-white hover:text-gray-200 focus:outline-none focus:text-gray-200 p-2 rounded-lg hover:bg-white/10 transition-all duration-300"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isMenuOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 bg-white border-t border-gray-200 shadow-lg">
              <Link 
                href="/" 
                className={`block px-3 py-3 rounded-lg text-base font-semibold transition-all duration-300 ${
                  pathname === '/' 
                    ? 'bg-[#0a294e] text-white' 
                    : 'text-[#0a294e] hover:text-[#bf1e1d] hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                🏠 Anasayfa
              </Link>

              <Link 
                href="/bolumler" 
                className={`block px-3 py-3 rounded-lg text-base font-semibold transition-all duration-300 ${
                  pathname === '/bolumler' 
                    ? 'bg-[#0a294e] text-white' 
                    : 'text-[#0a294e] hover:text-[#bf1e1d] hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                🏢 Bölümler
              </Link>

              <Link 
                href="/dersler" 
                className={`block px-3 py-3 rounded-lg text-base font-semibold transition-all duration-300 ${
                  pathname === '/dersler' 
                    ? 'bg-[#0a294e] text-white' 
                    : 'text-[#0a294e] hover:text-[#bf1e1d] hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                📚 Dersler
              </Link>

              <Link 
                href="/derslikler" 
                className={`block px-3 py-3 rounded-lg text-base font-semibold transition-all duration-300 ${
                  pathname === '/derslikler' 
                    ? 'bg-[#0a294e] text-white' 
                    : 'text-[#0a294e] hover:text-[#bf1e1d] hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                🏫 Derslikler
              </Link>

              <Link 
                href="/egitmenler" 
                className={`block px-3 py-3 rounded-lg text-base font-semibold transition-all duration-300 ${
                  pathname === '/egitmenler' 
                    ? 'bg-[#0a294e] text-white' 
                    : 'text-[#0a294e] hover:text-[#bf1e1d] hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                👨‍🏫 Eğitmenler
              </Link>

              <Link 
                href="/program" 
                className={`block px-3 py-3 rounded-lg text-base font-semibold transition-all duration-300 ${
                  pathname === '/program' 
                    ? 'bg-[#0a294e] text-white' 
                    : 'text-[#0a294e] hover:text-[#bf1e1d] hover:bg-gray-50'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                📅 Program
              </Link>

              <Link 
                href="/import" 
                className={`block px-3 py-3 rounded-lg text-base font-semibold transition-all duration-300 shadow-lg hover:shadow-xl transform hover:scale-105 ${
                  pathname === '/import' 
                    ? 'bg-[#bf1e1d] text-white' 
                    : 'bg-[#bf1e1d] text-white hover:bg-[#bf1e1d]/90'
                }`}
                onClick={() => setIsMenuOpen(false)}
              >
                📊 Veri Yükle
              </Link>
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar
