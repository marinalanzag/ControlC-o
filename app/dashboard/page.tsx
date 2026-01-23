// app/dashboard/page.tsx

'use client'

import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'
import { AlertTriangle, Clock, CheckCircle2, Phone, Copy } from 'lucide-react'
import { format } from 'date-fns'
import { ptBR } from 'date-fns/locale'

interface VacinacaoUrgente {
  vacinacao_id: string
  cliente_nome: string
  cliente_telefone: string | null
  cao_nome: string
  vacina_nome: string
  dias_para_vencer: number
  data_proxima_dose: string
  status: string
  prioridade: number
  vendedor_nome: string
  contatado: boolean
  data_contato: string | null
  observacoes_contato: string | null
}

const EMPRESA_ID = 'd9e9598d-deec-4dc9-a202-32312ea75e47'
const DIAS_LIMITE_NAO_ALCANCADO = 15

export default function DashboardPage() {
  const [vacinacoes, setVacinacoes] = useState<VacinacaoUrgente[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    carregarVacinacoes()
  }, [])

  async function carregarVacinacoes() {
    try {
      setLoading(true)
      setError(null)

      const { data, error: err } = await supabase.rpc(
        'listar_vacinacoes_urgentes',
        { p_empresa_id: EMPRESA_ID }
      )

      if (err) {
        console.error('Erro Supabase:', err)
        setError(`Erro ao carregar: ${err.message}`)
        return
      }

      // Filtrar clientes que estao vencidos ha mais de 15 dias (vao para pagina de nao alcancados)
      const vacinacoesFiltradas = (data || []).filter((v: VacinacaoUrgente) => {
        // Se venceu ha mais de DIAS_LIMITE_NAO_ALCANCADO dias, nao mostra no dashboard
        return v.dias_para_vencer >= -DIAS_LIMITE_NAO_ALCANCADO
      })

      setVacinacoes(vacinacoesFiltradas)
    } catch (err) {
      console.error('Erro:', err)
      setError('Erro ao conectar com Supabase')
    } finally {
      setLoading(false)
    }
  }

  function copiarTelefone(telefone: string) {
    navigator.clipboard.writeText(telefone)
    alert('Telefone copiado!')
  }

  function gerarMensagemWhatsApp(vac: VacinacaoUrgente): string {
    const dataFormatada = format(new Date(vac.data_proxima_dose), "dd/MM/yyyy", { locale: ptBR })

    let mensagem = `Olá, ${vac.cliente_nome}!\n\n`

    // Primeira linha com informação principal
    if (vac.dias_para_vencer < 0) {
      mensagem += `Informamos que a vacina/medicamento *${vac.vacina_nome}* do(a) *${vac.cao_nome}* venceu há ${Math.abs(vac.dias_para_vencer)} dias (${dataFormatada}).\n\n`
    } else if (vac.dias_para_vencer === 0) {
      mensagem += `Informamos que a vacina/medicamento *${vac.vacina_nome}* do(a) *${vac.cao_nome}* vence hoje (${dataFormatada}).\n\n`
    } else if (vac.dias_para_vencer === 1) {
      mensagem += `Informamos que a vacina/medicamento *${vac.vacina_nome}* do(a) *${vac.cao_nome}* vence amanhã (${dataFormatada}).\n\n`
    } else {
      mensagem += `Informamos que a vacina/medicamento *${vac.vacina_nome}* do(a) *${vac.cao_nome}* vence em ${vac.dias_para_vencer} dias (${dataFormatada}).\n\n`
    }

    mensagem += `Manter o cronograma de vacinação e medicação em dia é fundamental para garantir a saúde, a proteção e o bem-estar do seu pet, além de prevenir doenças graves.\n\n`
    mensagem += `Venha até a nossa loja e procure por *${vac.vendedor_nome}*. Estamos te aguardando com muito carinho!`

    return encodeURIComponent(mensagem)
  }

  async function marcarComoContatado(vacinacaoId: string) {
    const observacao = prompt('Observações sobre o contato (opcional):')
    if (observacao === null) return // Cancelou

    try {
      const { error } = await supabase
        .from('vacinacoes')
        .update({
          contatado: true,
          data_contato: new Date().toISOString(),
          observacoes_contato: observacao || null
        })
        .eq('id', vacinacaoId)

      if (error) throw error

      await carregarVacinacoes()
      alert('✅ Contato registrado com sucesso!')
    } catch (err: any) {
      console.error('Erro:', err)
      alert(`Erro: ${err.message || 'Não foi possível registrar o contato'}`)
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
          contatado: true, // Garantir que está marcado como contatado também
          data_contato: new Date().toISOString()
        })
        .eq('id', vacinacaoId)

      if (error) throw error

      await carregarVacinacoes()
      alert('🎉 Cliente retornou! Vacinação concluída.')
    } catch (err: any) {
      console.error('Erro:', err)
      alert(`Erro: ${err.message || 'Não foi possível registrar o retorno'}`)
    }
  }

  function getStatusColor(dias: number) {
    if (dias < 0) return { bg: 'bg-red-50', border: 'border-red-300', icon: AlertTriangle, color: 'text-red-600' }
    if (dias <= 3) return { bg: 'bg-red-50', border: 'border-red-300', icon: AlertTriangle, color: 'text-red-600' }
    if (dias <= 7) return { bg: 'bg-yellow-50', border: 'border-yellow-300', icon: Clock, color: 'text-yellow-600' }
    return { bg: 'bg-green-50', border: 'border-green-300', icon: CheckCircle2, color: 'text-green-600' }
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-5xl font-bold mb-2">
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
              🐕 Dashboard MedControl
            </span>
          </h1>
          <p className="text-gray-600 text-lg">Medicamentos e vacinações que precisam de contato</p>
        </div>

        {/* Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-red-500 to-red-600 p-6 rounded-2xl shadow-xl text-white transform hover:scale-105 transition-all">
            <div className="text-4xl font-bold mb-2">{vacinacoes.filter(v => v.dias_para_vencer < 0).length}</div>
            <div className="text-red-100 font-medium">Vencidas</div>
          </div>
          <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-6 rounded-2xl shadow-xl text-white transform hover:scale-105 transition-all">
            <div className="text-4xl font-bold mb-2">{vacinacoes.filter(v => v.dias_para_vencer >= 0 && v.dias_para_vencer <= 3).length}</div>
            <div className="text-orange-100 font-medium">Vence em 3 dias</div>
          </div>
          <div className="bg-gradient-to-br from-yellow-500 to-yellow-600 p-6 rounded-2xl shadow-xl text-white transform hover:scale-105 transition-all">
            <div className="text-4xl font-bold mb-2">{vacinacoes.filter(v => v.dias_para_vencer > 3 && v.dias_para_vencer <= 7).length}</div>
            <div className="text-yellow-100 font-medium">Vence em 7 dias</div>
          </div>
          <div className="bg-gradient-to-br from-blue-500 to-blue-600 p-6 rounded-2xl shadow-xl text-white transform hover:scale-105 transition-all">
            <div className="text-4xl font-bold mb-2">{vacinacoes.length}</div>
            <div className="text-blue-100 font-medium">Total para contato</div>
          </div>
        </div>

        {/* Carregando */}
        {loading && (
          <div className="bg-white p-12 rounded-2xl shadow-xl text-center">
            <div className="inline-block animate-spin rounded-full h-16 w-16 border-b-4 border-purple-600 mb-4"></div>
            <p className="text-gray-600 text-lg">Carregando vacinações...</p>
          </div>
        )}

        {/* Erro */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-6 rounded-xl mb-6 shadow-lg">
            <p className="text-red-700 font-semibold mb-3">❌ {error}</p>
            <button
              onClick={carregarVacinacoes}
              className="bg-gradient-to-r from-red-500 to-red-600 text-white px-6 py-3 rounded-lg hover:from-red-600 hover:to-red-700 font-medium shadow-lg transition-all"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {/* Lista de Vacinações */}
        {!loading && !error && vacinacoes.length === 0 && (
          <div className="bg-gradient-to-br from-green-50 to-green-100 p-16 rounded-2xl shadow-xl text-center border-2 border-green-200">
            <div className="text-7xl mb-4">✅</div>
            <p className="text-2xl font-bold text-green-700">Nenhuma vacinação urgente no momento!</p>
            <p className="text-green-600 mt-2">Todos os medicamentos estão em dia</p>
          </div>
        )}

        {!loading && !error && vacinacoes.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {vacinacoes.map((vac) => {
              const status = getStatusColor(vac.dias_para_vencer)
              const Icon = status.icon

              return (
                <div
                  key={vac.vacinacao_id}
                  className={`${status.bg} border-2 ${status.border} p-6 rounded-2xl shadow-lg hover:shadow-2xl transition-all transform hover:-translate-y-1`}
                >
                  {/* Header */}
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                      <h3 className="font-bold text-lg text-gray-900">{vac.cliente_nome}</h3>
                      <p className="text-sm text-gray-600">{vac.cao_nome}</p>
                    </div>
                    <Icon className={`${status.color} w-6 h-6`} />
                  </div>

                  {/* Info Vacina */}
                  <div className="bg-white bg-opacity-50 p-3 rounded mb-3">
                    <p className="text-sm font-medium text-gray-700">Vacina: <span className="font-bold">{vac.vacina_nome}</span></p>
                    <p className="text-sm text-gray-600">
                      Data: <span className="font-bold">{format(new Date(vac.data_proxima_dose), 'dd/MM/yyyy', { locale: ptBR })}</span>
                    </p>
                  </div>

                  {/* Status */}
                  <div className="mb-3 p-2 bg-white bg-opacity-50 rounded">
                    <p className={`text-sm font-bold ${vac.dias_para_vencer < 0 ? 'text-red-600' : 'text-gray-700'}`}>
                      {vac.dias_para_vencer < 0
                        ? `⚠️ Vencida há ${Math.abs(vac.dias_para_vencer)} dias`
                        : vac.dias_para_vencer === 0
                        ? '🔴 Vence HOJE'
                        : `⏰ Vence em ${vac.dias_para_vencer} dias`}
                    </p>
                  </div>

                  {/* Telefone */}
                  {vac.cliente_telefone && (
                    <div className="mb-3 p-2 bg-white bg-opacity-50 rounded flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Phone size={16} className="text-blue-600" />
                        <span className="text-sm font-medium">{vac.cliente_telefone}</span>
                      </div>
                      <button
                        onClick={() => copiarTelefone(vac.cliente_telefone!)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Copiar telefone"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  )}

                  {/* Status do Contato */}
                  {vac.contatado && (
                    <div className="mb-3 p-2 bg-blue-50 border border-blue-200 rounded">
                      <p className="text-xs font-semibold text-blue-700">
                        ✅ Contatado em {format(new Date(vac.data_contato!), 'dd/MM/yyyy HH:mm', { locale: ptBR })}
                      </p>
                      {vac.observacoes_contato && (
                        <p className="text-xs text-blue-600 mt-1">💬 {vac.observacoes_contato}</p>
                      )}
                    </div>
                  )}

                  {/* Vendedor */}
                  <p className="text-xs text-gray-500 mb-3">Vendedor: {vac.vendedor_nome}</p>

                  {/* Botões */}
                  <div className="flex flex-col gap-2">
                    {/* Linha 1: WhatsApp e Contatar */}
                    <div className="flex gap-2">
                      {vac.cliente_telefone && (
                        <a
                          href={`https://wa.me/55${vac.cliente_telefone.replace(/\D/g, '')}?text=${gerarMensagemWhatsApp(vac)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex-1 bg-gradient-to-r from-green-500 to-green-600 text-white px-4 py-2 rounded-lg hover:from-green-600 hover:to-green-700 font-semibold text-center shadow-lg transition-all transform hover:scale-105 text-sm"
                        >
                          💬 WhatsApp
                        </a>
                      )}
                      <button
                        onClick={() => marcarComoContatado(vac.vacinacao_id)}
                        disabled={vac.contatado}
                        className={`flex-1 px-4 py-2 rounded-lg font-semibold shadow-lg transition-all transform hover:scale-105 text-sm ${
                          vac.contatado
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-gradient-to-r from-blue-500 to-blue-600 text-white hover:from-blue-600 hover:to-blue-700'
                        }`}
                      >
                        {vac.contatado ? '✓ Contatado' : '📞 Contatar'}
                      </button>
                    </div>

                    {/* Linha 2: Cliente Retornou */}
                    <button
                      onClick={() => marcarClienteRetornou(vac.vacinacao_id)}
                      className="w-full bg-gradient-to-r from-purple-500 to-purple-600 text-white px-4 py-3 rounded-lg hover:from-purple-600 hover:to-purple-700 font-bold shadow-lg transition-all transform hover:scale-105"
                    >
                      🎉 Cliente Retornou
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}

