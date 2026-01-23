// app/cadastros/page.tsx

'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Plus, Save, X, Edit2, Trash2 } from 'lucide-react'

const EMPRESA_ID = 'd9e9598d-deec-4dc9-a202-32312ea75e47'

interface Usuario {
  id: string
  nome: string
  email: string | null
  cargo: string | null
  ativo: boolean
}

interface TipoVacina {
  id: string
  nome: string
  intervalo_dias: number
  descricao: string | null
  ativo: boolean
}

interface Cliente {
  id: string
  nome: string
  telefone: string | null
  ativo: boolean
}

type TabType = 'vendedores' | 'medicamentos' | 'clientes'

export default function CadastrosPage() {
  const [activeTab, setActiveTab] = useState<TabType>('vendedores')

  // Vendedores
  const [usuarios, setUsuarios] = useState<Usuario[]>([])
  const [showUsuarioModal, setShowUsuarioModal] = useState(false)
  const [editingUsuario, setEditingUsuario] = useState<Usuario | null>(null)
  const [usuarioForm, setUsuarioForm] = useState({
    nome: '',
    email: '',
  })

  // Medicamentos/Vacinas
  const [medicamentos, setMedicamentos] = useState<TipoVacina[]>([])
  const [showMedicamentoModal, setShowMedicamentoModal] = useState(false)
  const [editingMedicamento, setEditingMedicamento] = useState<TipoVacina | null>(null)
  const [medicamentoForm, setMedicamentoForm] = useState({
    nome: '',
    intervalo_dias: 0,
    descricao: '',
  })

  // Clientes
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [showClienteModal, setShowClienteModal] = useState(false)
  const [editingCliente, setEditingCliente] = useState<Cliente | null>(null)
  const [clienteForm, setClienteForm] = useState({
    nome: '',
    telefone: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    carregarDados()
  }, [])

  async function carregarDados() {
    try {
      const [usuariosRes, medicamentosRes, clientesRes] = await Promise.all([
        supabase.from('usuarios').select('*').eq('empresa_id', EMPRESA_ID).order('nome'),
        supabase.from('tipos_vacina').select('*').eq('empresa_id', EMPRESA_ID).order('nome'),
        supabase.from('clientes').select('*').eq('empresa_id', EMPRESA_ID).order('nome'),
      ])

      if (usuariosRes.error) throw usuariosRes.error
      if (medicamentosRes.error) throw medicamentosRes.error
      if (clientesRes.error) throw clientesRes.error

      setUsuarios(usuariosRes.data || [])
      setMedicamentos(medicamentosRes.data || [])
      setClientes(clientesRes.data || [])
    } catch (err: any) {
      const errorMessage = err?.message || err?.error_description || 'Erro ao carregar dados'
      setError(errorMessage)
    }
  }

  // CRUD Vendedores
  function abrirModalUsuario(usuario?: Usuario) {
    if (usuario) {
      setEditingUsuario(usuario)
      setUsuarioForm({
        nome: usuario.nome,
        email: usuario.email || '',
      })
    } else {
      setEditingUsuario(null)
      setUsuarioForm({ nome: '', email: '' })
    }
    setShowUsuarioModal(true)
  }

  async function salvarUsuario() {
    if (!usuarioForm.nome) {
      alert('Nome é obrigatório')
      return
    }

    try {
      setLoading(true)
      setError(null)

      if (editingUsuario) {
        // Atualizar
        const { error } = await supabase
          .from('usuarios')
          .update({
            nome: usuarioForm.nome,
            email: usuarioForm.email || null,
            cargo: 'Vendedor',
          })
          .eq('id', editingUsuario.id)

        if (error) throw error
        setSuccess('Vendedor atualizado com sucesso!')
      } else {
        // Criar novo
        const { error } = await supabase.from('usuarios').insert([
          {
            empresa_id: EMPRESA_ID,
            nome: usuarioForm.nome,
            email: usuarioForm.email || null,
            cargo: 'Vendedor',
          },
        ])

        if (error) throw error
        setSuccess('Vendedor criado com sucesso!')
      }

      setShowUsuarioModal(false)
      carregarDados()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      const errorMessage = err?.message || err?.error_description || 'Erro ao salvar vendedor'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  async function excluirUsuario(id: string) {
    if (!confirm('Tem certeza que deseja desativar este vendedor?')) return

    try {
      const { error } = await supabase
        .from('usuarios')
        .update({ ativo: false })
        .eq('id', id)

      if (error) throw error

      setSuccess('Vendedor desativado com sucesso!')
      carregarDados()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      const errorMessage = err?.message || err?.error_description || 'Erro ao desativar vendedor'
      setError(errorMessage)
    }
  }

  // CRUD Medicamentos
  function abrirModalMedicamento(medicamento?: TipoVacina) {
    if (medicamento) {
      setEditingMedicamento(medicamento)
      setMedicamentoForm({
        nome: medicamento.nome,
        intervalo_dias: medicamento.intervalo_dias,
        descricao: medicamento.descricao || '',
      })
    } else {
      setEditingMedicamento(null)
      setMedicamentoForm({ nome: '', intervalo_dias: 0, descricao: '' })
    }
    setShowMedicamentoModal(true)
  }

  async function salvarMedicamento() {
    if (!medicamentoForm.nome) {
      alert('Nome é obrigatório')
      return
    }

    try {
      setLoading(true)
      setError(null)

      if (editingMedicamento) {
        // Atualizar
        const { error } = await supabase
          .from('tipos_vacina')
          .update({
            nome: medicamentoForm.nome,
            intervalo_dias: medicamentoForm.intervalo_dias,
            descricao: medicamentoForm.descricao || null,
          })
          .eq('id', editingMedicamento.id)

        if (error) throw error
        setSuccess('Medicamento/Vacina atualizado com sucesso!')
      } else {
        // Criar novo
        const { error } = await supabase.from('tipos_vacina').insert([
          {
            empresa_id: EMPRESA_ID,
            nome: medicamentoForm.nome,
            intervalo_dias: medicamentoForm.intervalo_dias,
            descricao: medicamentoForm.descricao || null,
          },
        ])

        if (error) throw error
        setSuccess('Medicamento/Vacina criado com sucesso!')
      }

      setShowMedicamentoModal(false)
      carregarDados()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      const errorMessage = err?.message || err?.error_description || 'Erro ao salvar medicamento'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  async function excluirMedicamento(id: string) {
    if (!confirm('Tem certeza que deseja desativar este medicamento?')) return

    try {
      const { error } = await supabase
        .from('tipos_vacina')
        .update({ ativo: false })
        .eq('id', id)

      if (error) throw error

      setSuccess('Medicamento/Vacina desativado com sucesso!')
      carregarDados()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      const errorMessage = err?.message || err?.error_description || 'Erro ao desativar medicamento'
      setError(errorMessage)
    }
  }

  // CRUD Clientes
  function abrirModalCliente(cliente?: Cliente) {
    if (cliente) {
      setEditingCliente(cliente)
      setClienteForm({
        nome: cliente.nome,
        telefone: cliente.telefone || '',
      })
    } else {
      setEditingCliente(null)
      setClienteForm({ nome: '', telefone: '' })
    }
    setShowClienteModal(true)
  }

  async function salvarCliente() {
    if (!clienteForm.nome) {
      alert('Nome é obrigatório')
      return
    }

    try {
      setLoading(true)
      setError(null)

      if (editingCliente) {
        // Atualizar
        const { error } = await supabase
          .from('clientes')
          .update({
            nome: clienteForm.nome,
            telefone: clienteForm.telefone || null,
          })
          .eq('id', editingCliente.id)

        if (error) throw error
        setSuccess('Cliente atualizado com sucesso!')
      } else {
        // Criar novo
        const { error } = await supabase.from('clientes').insert([
          {
            empresa_id: EMPRESA_ID,
            nome: clienteForm.nome,
            telefone: clienteForm.telefone || null,
          },
        ])

        if (error) throw error
        setSuccess('Cliente criado com sucesso!')
      }

      setShowClienteModal(false)
      carregarDados()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      const errorMessage = err?.message || err?.error_description || 'Erro ao salvar cliente'
      setError(errorMessage)
    } finally {
      setLoading(false)
    }
  }

  async function excluirCliente(id: string) {
    if (!confirm('Tem certeza que deseja desativar este cliente?')) return

    try {
      const { error } = await supabase
        .from('clientes')
        .update({ ativo: false })
        .eq('id', id)

      if (error) throw error

      setSuccess('Cliente desativado com sucesso!')
      carregarDados()
      setTimeout(() => setSuccess(null), 3000)
    } catch (err: any) {
      const errorMessage = err?.message || err?.error_description || 'Erro ao desativar cliente'
      setError(errorMessage)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2">
            📋 Cadastros
          </h1>
          <p className="text-gray-600">Gerencie vendedores e medicamentos/vacinas</p>
        </div>

        {/* Alertas */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-lg mb-6 shadow-sm">
            <p className="text-red-700 font-medium">❌ {error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-4 rounded-lg mb-6 shadow-sm">
            <p className="text-green-700 font-medium">✅ {success}</p>
          </div>
        )}

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('vendedores')}
                className={`flex-1 px-6 py-4 text-center font-semibold transition-all ${activeTab === 'vendedores'
                  ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-md'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
              >
                👨‍💼 Vendedores
              </button>
              <button
                onClick={() => setActiveTab('medicamentos')}
                className={`flex-1 px-6 py-4 text-center font-semibold transition-all ${activeTab === 'medicamentos'
                  ? 'bg-gradient-to-r from-purple-500 to-purple-600 text-white shadow-md'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
              >
                💊 Medicamentos/Vacinas
              </button>
              <button
                onClick={() => setActiveTab('clientes')}
                className={`flex-1 px-6 py-4 text-center font-semibold transition-all ${activeTab === 'clientes'
                  ? 'bg-gradient-to-r from-green-500 to-green-600 text-white shadow-md'
                  : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
                  }`}
              >
                👥 Clientes
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Tab: Vendedores */}
            {activeTab === 'vendedores' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Lista de Vendedores</h2>
                  <button
                    onClick={() => abrirModalUsuario()}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 font-medium flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
                  >
                    <Plus size={20} />
                    Novo Vendedor
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {usuarios.filter(u => u.ativo).map((usuario) => (
                    <div
                      key={usuario.id}
                      className="bg-gradient-to-br from-white to-blue-50 p-6 rounded-xl border border-blue-100 shadow-md hover:shadow-lg transition-all"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex-1">
                          <h3 className="font-bold text-lg text-gray-900">{usuario.nome}</h3>
                          {usuario.cargo && (
                            <p className="text-xs text-blue-600 font-semibold mt-1">📋 {usuario.cargo}</p>
                          )}
                          {usuario.email && (
                            <p className="text-sm text-gray-600 mt-1">✉️ {usuario.email}</p>
                          )}
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => abrirModalUsuario(usuario)}
                          className="flex-1 bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 font-medium flex items-center justify-center gap-1 transition-all"
                        >
                          <Edit2 size={16} />
                          Editar
                        </button>
                        <button
                          onClick={() => excluirUsuario(usuario.id)}
                          className="flex-1 bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 font-medium flex items-center justify-center gap-1 transition-all"
                        >
                          <Trash2 size={16} />
                          Desativar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {usuarios.filter(u => u.ativo).length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    Nenhum vendedor cadastrado
                  </div>
                )}
              </div>
            )}

            {/* Tab: Medicamentos */}
            {activeTab === 'medicamentos' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Lista de Medicamentos/Vacinas</h2>
                  <button
                    onClick={() => abrirModalMedicamento()}
                    className="bg-gradient-to-r from-purple-500 to-purple-600 text-white px-6 py-3 rounded-lg hover:from-purple-600 hover:to-purple-700 font-medium flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
                  >
                    <Plus size={20} />
                    Novo Medicamento
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {medicamentos.filter(m => m.ativo).map((med) => (
                    <div
                      key={med.id}
                      className="bg-gradient-to-br from-white to-purple-50 p-6 rounded-xl border border-purple-100 shadow-md hover:shadow-lg transition-all"
                    >
                      <div className="mb-4">
                        <h3 className="font-bold text-lg text-gray-900">{med.nome}</h3>
                        {med.descricao && (
                          <p className="text-sm text-gray-600 mt-2">{med.descricao}</p>
                        )}
                        <div className="mt-3 inline-block bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                          {med.intervalo_dias > 0
                            ? `Reforço em ${med.intervalo_dias} dias`
                            : 'Dose única'
                          }
                        </div>
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => abrirModalMedicamento(med)}
                          className="flex-1 bg-purple-500 text-white px-3 py-2 rounded-lg hover:bg-purple-600 font-medium flex items-center justify-center gap-1 transition-all"
                        >
                          <Edit2 size={16} />
                          Editar
                        </button>
                        <button
                          onClick={() => excluirMedicamento(med.id)}
                          className="flex-1 bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 font-medium flex items-center justify-center gap-1 transition-all"
                        >
                          <Trash2 size={16} />
                          Desativar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {medicamentos.filter(m => m.ativo).length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    Nenhum medicamento/vacina cadastrado
                  </div>
                )}
              </div>
            )}

            {/* Tab: Clientes */}
            {activeTab === 'clientes' && (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-800">Lista de Clientes</h2>
                  <button
                    onClick={() => abrirModalCliente()}
                    className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 font-medium flex items-center gap-2 shadow-lg hover:shadow-xl transition-all"
                  >
                    <Plus size={20} />
                    Novo Cliente
                  </button>
                </div>

                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                  {clientes.filter(c => c.ativo).map((cliente) => (
                    <div
                      key={cliente.id}
                      className="bg-gradient-to-br from-white to-green-50 p-6 rounded-xl border border-green-100 shadow-md hover:shadow-lg transition-all"
                    >
                      <div className="mb-4">
                        <h3 className="font-bold text-lg text-gray-900">{cliente.nome}</h3>
                        {cliente.telefone && (
                          <p className="text-sm text-gray-600 mt-2">📞 {cliente.telefone}</p>
                        )}
                      </div>
                      <div className="flex gap-2 mt-4">
                        <button
                          onClick={() => abrirModalCliente(cliente)}
                          className="flex-1 bg-green-500 text-white px-3 py-2 rounded-lg hover:bg-green-600 font-medium flex items-center justify-center gap-1 transition-all"
                        >
                          <Edit2 size={16} />
                          Editar
                        </button>
                        <button
                          onClick={() => excluirCliente(cliente.id)}
                          className="flex-1 bg-red-500 text-white px-3 py-2 rounded-lg hover:bg-red-600 font-medium flex items-center justify-center gap-1 transition-all"
                        >
                          <Trash2 size={16} />
                          Desativar
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {clientes.filter(c => c.ativo).length === 0 && (
                  <div className="text-center py-12 text-gray-500">
                    Nenhum cliente cadastrado
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal: Vendedor */}
      {showUsuarioModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                {editingUsuario ? 'Editar Vendedor' : 'Novo Vendedor'}
              </h3>
              <button
                onClick={() => setShowUsuarioModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={28} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nome *</label>
                <input
                  type="text"
                  value={usuarioForm.nome}
                  onChange={(e) => setUsuarioForm({ ...usuarioForm, nome: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="Nome do vendedor"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={usuarioForm.email}
                  onChange={(e) => setUsuarioForm({ ...usuarioForm, email: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  placeholder="email@exemplo.com"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={salvarUsuario}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 font-semibold disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Save size={20} />
                {loading ? 'Salvando...' : 'Salvar'}
              </button>
              <button
                onClick={() => setShowUsuarioModal(false)}
                className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 font-semibold transition-all"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Medicamento */}
      {showMedicamentoModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                {editingMedicamento ? 'Editar Medicamento' : 'Novo Medicamento'}
              </h3>
              <button
                onClick={() => setShowMedicamentoModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={28} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nome *</label>
                <input
                  type="text"
                  value={medicamentoForm.nome}
                  onChange={(e) => setMedicamentoForm({ ...medicamentoForm, nome: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Ex: Vacina V10, Antipulgas..."
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Intervalo para reforço (dias)
                </label>
                <input
                  type="number"
                  min="0"
                  value={medicamentoForm.intervalo_dias}
                  onChange={(e) => setMedicamentoForm({ ...medicamentoForm, intervalo_dias: parseInt(e.target.value) || 0 })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="0 para dose única"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Descrição</label>
                <textarea
                  value={medicamentoForm.descricao}
                  onChange={(e) => setMedicamentoForm({ ...medicamentoForm, descricao: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  placeholder="Informações adicionais..."
                  rows={3}
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={salvarMedicamento}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 font-semibold disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Save size={20} />
                {loading ? 'Salvando...' : 'Salvar'}
              </button>
              <button
                onClick={() => setShowMedicamentoModal(false)}
                className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 font-semibold transition-all"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal: Cliente */}
      {showClienteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-2xl font-bold text-gray-900">
                {editingCliente ? 'Editar Cliente' : 'Novo Cliente'}
              </h3>
              <button
                onClick={() => setShowClienteModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <X size={28} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nome *</label>
                <input
                  type="text"
                  value={clienteForm.nome}
                  onChange={(e) => setClienteForm({ ...clienteForm, nome: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  placeholder="Nome do cliente"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Telefone</label>
                <input
                  type="tel"
                  value={clienteForm.telefone}
                  onChange={(e) => setClienteForm({ ...clienteForm, telefone: e.target.value })}
                  className="w-full border-2 border-gray-200 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                  placeholder="(11) 99999-9999"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-8">
              <button
                onClick={salvarCliente}
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-lg hover:from-green-600 hover:to-green-700 font-semibold disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg transition-all"
              >
                <Save size={20} />
                {loading ? 'Salvando...' : 'Salvar'}
              </button>
              <button
                onClick={() => setShowClienteModal(false)}
                className="flex-1 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 font-semibold transition-all"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  )
}
