import Link from 'next/link'
import { LayoutDashboard, Syringe, ClipboardList, ArrowRight } from 'lucide-react'

export default function Home() {
  const features = [
    {
      icon: LayoutDashboard,
      title: 'Dashboard Inteligente',
      description: 'Visualize vacinações urgentes e vencimentos em tempo real',
      color: 'from-blue-500 to-blue-600',
      href: '/dashboard',
    },
    {
      icon: Syringe,
      title: 'Registro Rápido',
      description: 'Cadastre medicamentos e vacinações de forma simples e eficiente',
      color: 'from-purple-500 to-purple-600',
      href: '/vacinacoes',
    },
    {
      icon: ClipboardList,
      title: 'Gestão Completa',
      description: 'Gerencie vendedores, medicamentos e vacinas em um só lugar',
      color: 'from-pink-500 to-pink-600',
      href: '/cadastros',
    },
  ]

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-16">
          <div className="inline-block mb-6">
            <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 p-6 rounded-3xl shadow-2xl animate-pulse">
              <span className="text-7xl">💊</span>
            </div>
          </div>
          <h1 className="text-6xl font-bold mb-6">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              MedControl
            </span>
          </h1>
          <p className="text-2xl text-gray-600 mb-4">
            Sistema completo de gestão de medicamentos e vacinas para pets
          </p>
          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            Controle vacinações, gerencie reforços e mantenha seus clientes sempre informados
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => {
            const Icon = feature.icon
            return (
              <Link
                key={index}
                href={feature.href}
                className="group bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all p-8 border-2 border-transparent hover:border-purple-200 transform hover:-translate-y-2"
              >
                <div className={`bg-gradient-to-r ${feature.color} w-16 h-16 rounded-xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg`}>
                  <Icon className="text-white" size={32} />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-3 group-hover:text-purple-600 transition-colors">
                  {feature.title}
                </h3>
                <p className="text-gray-600 mb-4">{feature.description}</p>
                <div className="flex items-center text-purple-600 font-semibold group-hover:gap-2 transition-all">
                  Acessar
                  <ArrowRight size={20} className="ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            )
          })}
        </div>

        {/* Stats Section */}
        <div className="bg-white rounded-2xl shadow-2xl p-12">
          <h2 className="text-3xl font-bold text-center mb-8 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Por que usar o MedControl?
          </h2>
          <div className="grid md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-5xl font-bold text-blue-600 mb-2">🎯</div>
              <div className="text-gray-600">Alertas automáticos de vencimento</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-purple-600 mb-2">📱</div>
              <div className="text-gray-600">Integração com WhatsApp</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-pink-600 mb-2">📊</div>
              <div className="text-gray-600">Dashboard em tempo real</div>
            </div>
            <div className="text-center">
              <div className="text-5xl font-bold text-indigo-600 mb-2">⚡</div>
              <div className="text-gray-600">Registro rápido e fácil</div>
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-3 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 text-white px-10 py-5 rounded-full text-xl font-bold shadow-2xl hover:shadow-3xl transform hover:scale-105 transition-all"
          >
            Começar Agora
            <ArrowRight size={24} />
          </Link>
        </div>
      </div>
    </main>
  )
}
