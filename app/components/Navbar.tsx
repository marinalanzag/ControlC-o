// app/components/Navbar.tsx

'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { LayoutDashboard, Syringe, ClipboardList, Home, UserX } from 'lucide-react'

export default function Navbar() {
  const pathname = usePathname()

  const navItems = [
    { href: '/', label: 'Inicio', icon: Home },
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/nao-alcancados', label: 'Nao Alcancados', icon: UserX },
    { href: '/vacinacoes', label: 'Registrar', icon: Syringe },
    { href: '/cadastros', label: 'Cadastros', icon: ClipboardList },
  ]

  return (
    <nav className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 shadow-2xl sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center space-x-3 group">
            <div className="bg-white p-2 rounded-lg shadow-lg group-hover:scale-110 transition-transform">
              <span className="text-2xl">💊</span>
            </div>
            <div className="flex flex-col">
              <span className="text-white font-bold text-xl tracking-tight">MedControl</span>
              <span className="text-blue-100 text-xs">Gestão de Medicamentos</span>
            </div>
          </Link>

          {/* Navigation Links */}
          <div className="flex space-x-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    isActive
                      ? 'bg-white text-purple-600 shadow-lg scale-105'
                      : 'text-white hover:bg-white/20 hover:scale-105'
                  }`}
                >
                  <Icon size={20} />
                  <span className="hidden sm:inline">{item.label}</span>
                </Link>
              )
            })}
          </div>
        </div>
      </div>
    </nav>
  )
}
