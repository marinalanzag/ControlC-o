// app/vacinacoes/page.tsx

'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { Plus, Save, X } from 'lucide-react'

const EMPRESA_ID = 'd9e9598d-deec-4dc9-a202-32312ea75e47'

interface Cliente {
  id: string
  nome: string
  telefone: string | null
}

interface Cao {
  id: string
  nome: string
  cliente_id: string
}

interface TipoVacina {
  id: string
  nome: string
  intervalo_dias: number
}

interface Usuario {
  id: string
  nome: string
}

interface FormData {
  cliente_id: string
  cao_id: string
  tipo_vacina_id: string
  vendedor_id: string
  numero_dose: number
  data_vacinacao: string
  data_proxima_dose: string
  lote_vacina: string
  local_vacinacao: 'loja' | 'residencia' | ''
  notas: string
}

export default function VacinacoesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([])
  const [caes, setCaes] = useState<Cao[]>([])
  const [tiposVacina, setTiposVacina] = useState<TipoVacina[]>([])
  const [usuarios, setUsuarios] = useState<Usuario[]>([])

  const [novoCliente, setNovoCliente] = useState(false)
  const [novoCao, setNovoCao] = useState(false)

  const [formData, setFormData] = useState<FormData>({
    cliente_id: '',
    cao_id: '',
    tipo_vacina_id: '',
    vendedor_id: '',
    numero_dose: 1,
    data_vacinacao: new Date().toISOString().split('T')[0],
    data_proxima_dose: '',
    lote_vacina: '',
    local_vacinacao: '',
    notas: '',
  })

  const [novoClienteData, setNovoClienteData] = useState({
    nome: '',
    telefone: '',
  })

  const [novoCaoData, setNovoCaoData] = useState({
    nome: '',
    raca: '',
  })

  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Carregar dados iniciais
  useEffect(() => {
    carregarDados()
  }, [])

  // Carregar cães quando cliente mudar
  useEffect(() => {
    if (formData.cliente_id) {
      carregarCaes()
    }
  }, [formData.cliente_id])

  // Carregar próxima dose quando tipo de vacina mudar
  useEffect(() => {
    if (formData.tipo_vacina_id && formData.data_vacinacao) {
      const vacina = tiposVacina.find((v) => v.id === formData.tipo_vacina_id)
      if (vacina && vacina.intervalo_dias > 0) {
        const dataProxima = new Date(formData.data_vacinacao)
        dataProxima.setDate(dataProxima.getDate() + vacina.intervalo_dias)
        setFormData((prev) => ({
          ...prev,
          data_proxima_dose: dataProxima.toISOString().split('T')[0],
        }))
      }
    }
  }, [formData.tipo_vacina_id, formData.data_vacinacao, tiposVacina])

  async function carregarDados() {
    try {
      const [clientesRes, tiposRes, usuariosRes] = await Promise.all([
        supabase.from('clientes').select('id, nome, telefone').eq('empresa_id', EMPRESA_ID).eq('ativo', true),
        supabase.from('tipos_vacina').select('id, nome, intervalo_dias').eq('empresa_id', EMPRESA_ID).eq('ativo', true),
        supabase.from('usuarios').select('id, nome').eq('empresa_id', EMPRESA_ID).eq('ativo', true),
      ])

      if (clientesRes.error) throw clientesRes.error
      if (tiposRes.error) throw tiposRes.error
      if (usuariosRes.error) throw usuariosRes.error

      setClientes(clientesRes.data || [])
      setTiposVacina(tiposRes.data || [])
      setUsuarios(usuariosRes.data || [])
    } catch (err) {
      console.error('Erro ao carregar:', err)
      setError('Erro ao carregar dados')
    }
  }

  async function carregarCaes() {
    try {
      const { data, error } = await supabase
        .from('caes')
        .select('id, nome, cliente_id')
        .eq('cliente_id', formData.cliente_id)
        .eq('ativo', true)

      if (error) throw error
      setCaes(data || [])
    } catch (err) {
      console.error('Erro:', err)
    }
  }

  async function criarNovoCliente() {
    if (!novoClienteData.nome) {
      alert('Nome do cliente é obrigatório')
      return
    }

    try {
      const { data, error } = await supabase
        .from('clientes')
        .insert([
          {
            empresa_id: EMPRESA_ID,
            nome: novoClienteData.nome,
            telefone: novoClienteData.telefone,
          },
        ])
        .select()

      if (error) throw error

      const novoCliente = data[0]
      setClientes([...clientes, novoCliente])
      setFormData((prev) => ({ ...prev, cliente_id: novoCliente.id }))
      setNovoCliente(false)
      setNovoClienteData({ nome: '', telefone: '' })
    } catch (err) {
      console.error('Erro:', err)
      alert('Erro ao criar cliente')
    }
  }

  async function criarNovoCao() {
    if (!novoCaoData.nome || !formData.cliente_id) {
      alert('Nome do cão e cliente são obrigatórios')
      return
    }

    try {
      const { data, error } = await supabase
        .from('caes')
        .insert([
          {
            cliente_id: formData.cliente_id,
            nome: novoCaoData.nome,
            raca: novoCaoData.raca,
          },
        ])
        .select()

      if (error) throw error

      const novoCao = data[0]
      setCaes([...caes, novoCao])
      setFormData((prev) => ({ ...prev, cao_id: novoCao.id }))
      setNovoCao(false)
      setNovoCaoData({ nome: '', raca: '' })
    } catch (err) {
      console.error('Erro:', err)
      alert('Erro ao criar cão')
    }
  }

  async function salvarVacinacao(e: React.FormEvent) {
    e.preventDefault()

    if (!formData.cliente_id || !formData.cao_id || !formData.tipo_vacina_id || !formData.vendedor_id) {
      alert('Preencha todos os campos obrigatórios')
      return
    }

    try {
      setLoading(true)
      setError(null)

      const { error } = await supabase.from('vacinacoes').insert([
        {
          empresa_id: EMPRESA_ID,
          cao_id: formData.cao_id,
          cliente_id: formData.cliente_id,
          tipo_vacina_id: formData.tipo_vacina_id,
          vendedor_id: formData.vendedor_id,
          numero_dose: formData.numero_dose,
          data_vacinacao: formData.data_vacinacao,
          data_proxima_dose: formData.data_proxima_dose || null,
          lote_vacina: formData.lote_vacina,
          local_vacinacao: formData.local_vacinacao,
          notas: formData.notas,
        },
      ])

      if (error) throw error

      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)

      // Resetar formulário
      setFormData({
        cliente_id: '',
        cao_id: '',
        tipo_vacina_id: '',
        vendedor_id: '',
        numero_dose: 1,
        data_vacinacao: new Date().toISOString().split('T')[0],
        data_proxima_dose: '',
        lote_vacina: '',
        local_vacinacao: '',
        notas: '',
      })
    } catch (err) {
      console.error('Erro:', err)
      setError('Erro ao salvar vacinação')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-5xl font-bold mb-2">
          <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            💉 Registrar Medicamento/Vacinação
          </span>
        </h1>
        <p className="text-gray-600 text-lg mb-6">Preencha os dados do medicamento ou vacinação do cão</p>

        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-5 rounded-xl mb-6 shadow-lg">
            <p className="text-red-700 font-semibold">❌ {error}</p>
          </div>
        )}

        {success && (
          <div className="bg-green-50 border-l-4 border-green-500 p-5 rounded-xl mb-6 shadow-lg animate-pulse">
            <p className="text-green-700 font-semibold">✅ Vacinação registrada com sucesso!</p>
          </div>
        )}

        <form onSubmit={salvarVacinacao} className="bg-white p-10 rounded-2xl shadow-2xl space-y-8">
          {/* Seção: Cliente */}
          <div className="border-b-2 border-gray-200 pb-8">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">👤 Cliente</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cliente *
                </label>
                <div className="flex gap-2">
                  <select
                    value={formData.cliente_id}
                    onChange={(e) => setFormData({ ...formData, cliente_id: e.target.value, cao_id: '' })}
                    className="flex-1 border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    required
                  >
                    <option value="">Selecione um cliente</option>
                    {clientes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome} {c.telefone ? `(${c.telefone})` : ''}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setNovoCliente(true)}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-5 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 flex items-center gap-2 font-semibold shadow-lg transition-all transform hover:scale-105"
                  >
                    <Plus size={20} />
                    Novo
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Modal: Novo Cliente */}
          {novoCliente && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold">Novo Cliente</h3>
                  <button
                    onClick={() => setNovoCliente(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nome *</label>
                    <input
                      type="text"
                      value={novoClienteData.nome}
                      onChange={(e) => setNovoClienteData({ ...novoClienteData, nome: e.target.value })}
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Telefone</label>
                    <input
                      type="tel"
                      value={novoClienteData.telefone}
                      onChange={(e) => setNovoClienteData({ ...novoClienteData, telefone: e.target.value })}
                      placeholder="(11) 99999-9999"
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    onClick={criarNovoCliente}
                    className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 font-medium"
                  >
                    Salvar
                  </button>
                  <button
                    onClick={() => setNovoCliente(false)}
                    className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 font-medium"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Seção: Cão */}
          <div className="border-b-2 border-gray-200 pb-8">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">🐕 Cão</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cão *
                </label>
                <div className="flex gap-2">
                  <select
                    value={formData.cao_id}
                    onChange={(e) => setFormData({ ...formData, cao_id: e.target.value })}
                    className="flex-1 border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100"
                    required
                    disabled={!formData.cliente_id}
                  >
                    <option value="">Selecione um cão</option>
                    {caes.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nome}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => setNovoCao(true)}
                    disabled={!formData.cliente_id}
                    className="bg-gradient-to-r from-blue-500 to-blue-600 text-white px-5 py-3 rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 flex items-center gap-2 font-semibold shadow-lg transition-all transform hover:scale-105"
                  >
                    <Plus size={20} />
                    Novo
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Modal: Novo Cão */}
          {novoCao && (
            <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
              <div className="bg-white p-6 rounded-lg shadow-lg max-w-md w-full">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-bold">Novo Cão</h3>
                  <button
                    onClick={() => setNovoCao(false)}
                    className="text-gray-500 hover:text-gray-700"
                  >
                    <X size={24} />
                  </button>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Nome *</label>
                    <input
                      type="text"
                      value={novoCaoData.nome}
                      onChange={(e) => setNovoCaoData({ ...novoCaoData, nome: e.target.value })}
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Raça</label>
                    <input
                      type="text"
                      value={novoCaoData.raca}
                      onChange={(e) => setNovoCaoData({ ...novoCaoData, raca: e.target.value })}
                      placeholder="Ex: Poodle, Labrador..."
                      className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    onClick={criarNovoCao}
                    className="flex-1 bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 font-medium"
                  >
                    Salvar
                  </button>
                  <button
                    onClick={() => setNovoCao(false)}
                    className="flex-1 bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 font-medium"
                  >
                    Cancelar
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Seção: Medicamento/Vacina */}
          <div className="border-b-2 border-gray-200 pb-8">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">💉 Medicamento/Vacina</h2>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tipo de Medicamento/Vacina *
                </label>
                <select
                  value={formData.tipo_vacina_id}
                  onChange={(e) => setFormData({ ...formData, tipo_vacina_id: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  required
                >
                  <option value="">Selecione</option>
                  {tiposVacina.map((t) => (
                    <option key={t.id} value={t.id}>
                      {t.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número da Dose *
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.numero_dose}
                  onChange={(e) => setFormData({ ...formData, numero_dose: parseInt(e.target.value) })}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data da Vacinação *
                </label>
                <input
                  type="date"
                  value={formData.data_vacinacao}
                  onChange={(e) => setFormData({ ...formData, data_vacinacao: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Data Próxima Dose
                </label>
                <input
                  type="date"
                  value={formData.data_proxima_dose}
                  onChange={(e) => setFormData({ ...formData, data_proxima_dose: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Lote da Vacina
                </label>
                <input
                  type="text"
                  value={formData.lote_vacina}
                  onChange={(e) => setFormData({ ...formData, lote_vacina: e.target.value })}
                  placeholder="Ex: AB123456"
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Local da Vacinação *
                </label>
                <select
                  value={formData.local_vacinacao}
                  onChange={(e) => setFormData({ ...formData, local_vacinacao: e.target.value as 'loja' | 'residencia' | '' })}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  required
                >
                  <option value="">Selecione o local</option>
                  <option value="loja">🏪 Loja</option>
                  <option value="residencia">🏠 Residência do Tutor</option>
                </select>
              </div>
            </div>
          </div>

          {/* Seção: Vendedor e Notas */}
          <div className="border-b-2 border-gray-200 pb-8">
            <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">👨‍💼 Informações Adicionais</h2>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Vendedor *
                </label>
                <select
                  value={formData.vendedor_id}
                  onChange={(e) => setFormData({ ...formData, vendedor_id: e.target.value })}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  required
                >
                  <option value="">Selecione</option>
                  {usuarios.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notas
                </label>
                <textarea
                  value={formData.notas}
                  onChange={(e) => setFormData({ ...formData, notas: e.target.value })}
                  placeholder="Observações adicionais sobre a vacinação..."
                  rows={4}
                  className="w-full border-2 border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                />
              </div>
            </div>
          </div>

          {/* Botão Submit */}
          <div className="flex gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-8 py-4 rounded-xl hover:from-green-600 hover:to-green-700 disabled:opacity-50 font-bold text-xl flex items-center justify-center gap-3 shadow-2xl transition-all transform hover:scale-105"
            >
              <Save size={28} />
              {loading ? 'Salvando...' : 'Salvar Vacinação'}
            </button>
          </div>
        </form>
      </div>
    </main>
  )
}
