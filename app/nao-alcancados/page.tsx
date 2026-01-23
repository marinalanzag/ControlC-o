// app/nao-alcancados/page.tsx

'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { UserX, Phone, Calendar, Syringe, User, RefreshCw, Search } from 'lucide-react'
import { format, differenceInDays } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface ClienteNaoAlcancado {
  id: string
  cliente_nome: string
  cliente_telefone: string | null
  cao_nome: string
  vacina_nome: string
  data_vacinacao: string
  data_proxima_dose: string
  vendedor_nome: string
  dias_atraso: number
  contatado: boolean
  data_contato: string | null
  observacoes_contato: string | null
}

const EMPRESA_ID = 'd9e9598d-deec-4dc9-a202-32312ea75e47'
const DIAS_LIMITE = 15

export default function NaoAlcancadosPage() {
  const [clientes, setClientes] = useState<ClienteNaoAlcancado[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [filtroVendedor, setFiltroVendedor] = useState<string>('')
  const [filtroVacina, setFiltroVacina] = useState<string>('')

  useEffect(() => {
    carregarClientesNaoAlcancados()
  }, [])

  async function carregarClientesNaoAlcancados() {
    try {
      setLoading(true)
      setError(null)

      // Buscar vacinações onde:
      // - data_proxima_dose < hoje - 15 dias (venceu há mais de 15 dias)
      // - cliente_retornou = false ou null
      const dataLimite = new Date()
      dataLimite.setDate(dataLimite.getDate() - DIAS_LIMITE)

      const { data, error: err } = await supabase
        .from('vacinacoes')
        .select(`
          id,
          data_vacinacao,
          data_proxima_dose,
          contatado,
          data_contato,
          observacoes_contato,
          cliente_retornou,
          clientes (
            id,
            nome,
            telefone
          ),
          caes (
            nome
          ),
          tipos_vacina (
            nome
          ),
          usuarios (
            nome
          )
        `)
        .eq('empresa_id', EMPRESA_ID)
        .lt('data_proxima_dose', dataLimite.toISOString().split('T')[0])
        .or('cliente_retornou.is.null,cliente_retornou.eq.false')
        .order('data_proxima_dose', { ascending: true })

      if (err) {
        console.error('Erro Supabase:', err)
        setError(`Erro ao carregar: ${err.message}`)
        return
      }

      // Mapear os dados
      const clientesFormatados: ClienteNaoAlcancado[] = (data || []).map((v: any) => ({
        id: v.id,
        cliente_nome: v.clientes?.nome || 'N/A',
        cliente_telefone: v.clientes?.telefone || null,
        cao_nome: v.caes?.nome || 'N/A',
        vacina_nome: v.tipos_vacina?.nome || 'N/A',
        data_vacinacao: v.data_vacinacao,
        data_proxima_dose: v.data_proxima_dose,
        vendedor_nome: v.usuarios?.nome || 'N/A',
        dias_atraso: differenceInDays(new Date(), new Date(v.data_proxima_dose)),
        contatado: v.contatado || false,
        data_contato: v.data_contato,
        observacoes_contato: v.observacoes_contato,
      }))

      setClientes(clientesFormatados)
    } catch (err) {
      console.error('Erro:', err)
      setError('Erro ao conectar com Supabase')
    } finally {
      setLoading(false)
    }
  }

  async function reativarCliente(vacinacaoId: string) {
    if (!confirm('Deseja mover este cliente de volta para o dashboard principal?')) return

    try {
      // Resetar o status para que volte ao dashboard
      const { error } = await supabase
        .from('vacinacoes')
        .update({
          data_proxima_dose: new Date().toISOString().split('T')[0], // Definir nova data como hoje
          contatado: false,
          data_contato: null,
          observacoes_contato: null,
        })
        .eq('id', vacinacaoId)

      if (error) throw error

      await carregarClientesNaoAlcancados()
      alert('Cliente reativado e movido para o dashboard!')
    } catch (err: any) {
      console.error('Erro:', err)
      alert(`Erro: ${err.message || 'Não foi possível reativar o cliente'}`)
    }
  }

  async function marcarClienteRetornou(vacinacaoId: string) {
    if (!confirm('Confirma que o cliente retornou e aplicou a vacina?')) return

    try {
      const { error } = await supabase
        .from('vacinacoes')
        .update({
          cliente_retornou: true,
          data_retorno: new Date().toISOString(),
        })
        .eq('id', vacinacaoId)

      if (error) throw error

      await carregarClientesNaoAlcancados()
      alert('Cliente retornou! Registro atualizado.')
    } catch (err: any) {
      console.error('Erro:', err)
      alert(`Erro: ${err.message || 'Não foi possível registrar o retorno'}`)
    }
  }

  // Filtros
  const vendedoresUnicos = [...new Set(clientes.map(c => c.vendedor_nome))].sort()
  const vacinasUnicas = [...new Set(clientes.map(c => c.vacina_nome))].sort()

  const clientesFiltrados = clientes.filter(c => {
    if (filtroVendedor && c.vendedor_nome !== filtroVendedor) return false
    if (filtroVacina && c.vacina_nome !== filtroVacina) return false
    return true
  })

  return (
    <main className="min-h-screen bg-gradient-to-br from-gray-100 via-gray-50 to-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="bg-gradient-to-r from-gray-600 to-gray-700 p-3 rounded-xl shadow-lg">
              <UserX className="text-white" size={32} />
            </div>
            <div>
              <h1 className="text-4xl font-bold text-gray-800">
                Clientes Nao Alcancados
              </h1>
              <p className="text-gray-600">
                Clientes que nao retornaram em ate {DIAS_LIMITE} dias apos o vencimento
              </p>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-gradient-to-br from-gray-500 to-gray-600 p-6 rounded-2xl shadow-xl text-white">
            <div className="text-4xl font-bold mb-2">{clientes.length}</div>
            <div className="text-gray-200 font-medium">Total nao alcancados</div>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-2xl shadow-xl text-white">
            <div className="text-4xl font-bold mb-2">
              {clientes.filter(c => c.dias_atraso > 30).length}
            </div>
            <div className="text-orange-200 font-medium">Mais de 30 dias</div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl shadow-xl text-white">
            <div className="text-4xl font-bold mb-2">
              {clientes.filter(c => c.contatado).length}
            </div>
            <div className="text-blue-200 font-medium">Foram contatados</div>
          </div>
        </div>

        {/* Filtros */}
        <div className="bg-white p-6 rounded-2xl shadow-lg mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Search size={20} className="text-gray-500" />
            <h2 className="font-semibold text-gray-700">Filtros</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Vendedor</label>
              <select
                value={filtroVendedor}
                onChange={(e) => setFiltroVendedor(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                <option value="">Todos</option>
                {vendedoresUnicos.map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-2">Vacina/Medicamento</label>
              <select
                value={filtroVacina}
                onChange={(e) => setFiltroVacina(e.target.value)}
                className="w-full border-2 border-gray-200 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-gray-400"
              >
                <option value="">Todos</option>
                {vacinasUnicas.map(v => (
                  <option key={v} value={v}>{v}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end">
              <button
                onClick={() => { setFiltroVendedor(''); setFiltroVacina('') }}
                className="bg-gray-200 text-gray-700 px-6 py-2 rounded-lg hover:bg-gray-300 font-medium transition-all"
              >
                Limpar filtros
              </button>
            </div>
          </div>
        </div>

        {/* Carregando */}
        {loading && (
          <div className="bg-white p-12 rounded-2xl shadow-xl text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-gray-600 mb-4"></div>
            <p className="text-gray-600 text-lg">Carregando clientes...</p>
          </div>
        )}

        {/* Erro */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-xl mb-6 shadow-lg">
            <p className="text-red-700 font-semibold mb-3">{error}</p>
            <button
              onClick={carregarClientesNaoAlcancados}
              className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-lg hover:from-red-600 hover:to-red-700 font-medium shadow-lg transition-all"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Nenhum cliente */}
        {!loading && !error && clientesFiltrados.length === 0 && (
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-16 rounded-2xl shadow-xl text-center border-2 border-green-200">
            <div className="text-7xl mb-4">🎉</div>
            <p className="text-2xl font-bold text-green-700">Nenhum cliente nao alcancado!</p>
            <p className="text-green-600 mt-2">Todos os clientes retornaram ou estao no prazo</p>
          </div>
        )}

        {/* Tabela de clientes */}
        {!loading && !error && clientesFiltrados.length > 0 && (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-gray-600 to-gray-700 text-white">
                  <tr>
                    <th className="px-6 py-4 text-left font-semibold">Cliente</th>
                    <th className="px-6 py-4 text-left font-semibold">Pet</th>
                    <th className="px-6 py-4 text-left font-semibold">Vacina</th>
                    <th className="px-6 py-4 text-left font-semibold">Vacinacao</th>
                    <th className="px-6 py-4 text-left font-semibold">Vencimento</th>
                    <th className="px-6 py-4 text-left font-semibold">Atraso</th>
                    <th className="px-6 py-4 text-left font-semibold">Vendedor</th>
                    <th className="px-6 py-4 text-left font-semibold">Status</th>
                    <th className="px-6 py-4 text-center font-semibold">Acoes</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {clientesFiltrados.map((cliente) => (
                    <tr key={cliente.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-gray-900">{cliente.cliente_nome}</p>
                          {cliente.cliente_telefone && (
                            <p className="text-sm text-gray-500 flex items-center gap-1">
                              <Phone size={12} />
                              {cliente.cliente_telefone}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-gray-700">{cliente.cao_nome}</td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 bg-purple-100 text-purple-700 px-3 py-1 rounded-full text-sm font-medium">
                          <Syringe size={14} />
                          {cliente.vacina_nome}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {format(new Date(cliente.data_vacinacao), 'dd/MM/yyyy', { locale: ptBR })}
                      </td>
                      <td className="px-6 py-4 text-gray-700">
                        {format(new Date(cliente.data_proxima_dose), 'dd/MM/yyyy', { locale: ptBR })}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${
                          cliente.dias_atraso > 30
                            ? 'bg-red-100 text-red-700'
                            : 'bg-orange-100 text-orange-700'
                        }`}>
                          {cliente.dias_atraso} dias
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center gap-1 text-gray-700">
                          <User size={14} />
                          {cliente.vendedor_nome}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {cliente.contatado ? (
                          <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                            Contatado
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-sm">
                            Nao contatado
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center gap-2">
                          <button
                            onClick={() => reativarCliente(cliente.id)}
                            className="bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 text-sm font-medium transition-all flex items-center gap-1"
                            title="Reativar no dashboard"
                          >
                            <RefreshCw size={14} />
                            Reativar
                          </button>
                          <button
                            onClick={() => marcarClienteRetornou(cliente.id)}
                            className="bg-green-500 text-white px-3 py-2 rounded-lg hover:bg-green-600 text-sm font-medium transition-all"
                            title="Marcar que retornou"
                          >
                            Retornou
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </main>
  )
}
