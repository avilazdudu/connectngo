import { useState, useEffect, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { Navbar, Footer, Badge, Button, MetricCard, ExcluirContaCard, ConversaoModal } from '../components'
import { converterCreditos } from '../services/creditosService'
import { VALOR_CREDITO_REAIS, AMBIENTE_SIMULACAO } from '../config/fiscal'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../services/supabase'

function EmpresaDashboard() {
  const { user } = useAuth()
  const empresaId = user?.id ? Number(user.id) : null

  const [loading, setLoading] = useState(true)
  const [empresa, setEmpresa] = useState(null)
  const [totalProdutos, setTotalProdutos] = useState(0)
  const [resgates, setResgates] = useState([])
  const [conversaoAberta, setConversaoAberta] = useState(false)
  const [convertendo, setConvertendo] = useState(false)
  const [aviso, setAviso] = useState(null)

  const carregarDashboard = useCallback(async () => {
    if (!empresaId) {
      setLoading(false)
      return
    }

    setLoading(true)
    try {
      const [resEmpresa, resProdutos] = await Promise.all([
        supabase.from('empresas').select('*').eq('id', empresaId).maybeSingle(),
        supabase.from('produtos').select('id, nome, creditos_necessarios').eq('empresa_id', empresaId),
      ])

      setEmpresa(resEmpresa.data)

      const produtos = resProdutos.data || []
      setTotalProdutos(produtos.length)

      const produtoIds = produtos.map((p) => p.id)
      const nomesPorProduto = new Map(produtos.map((p) => [p.id, p.nome]))

      if (produtoIds.length > 0) {
        const { data: transacoesData } = await supabase
          .from('transacoes')
          .select('id, origem, destino_produto_id, valor, data')
          .eq('tipo', 'resgate')
          .in('destino_produto_id', produtoIds)
          .order('data', { ascending: false })

        const ongIds = [...new Set((transacoesData || []).map((t) => t.origem))]
        const { data: ongsData } =
          ongIds.length > 0
            ? await supabase.from('usuarios').select('id, nome').in('id', ongIds)
            : { data: [] }

        const nomesPorOng = new Map((ongsData || []).map((o) => [o.id, o.nome]))

        setResgates(
          (transacoesData || []).map((t) => ({
            ...t,
            nomeOng: nomesPorOng.get(t.origem) || 'ONG',
            nomeProduto: nomesPorProduto.get(t.destino_produto_id) || 'Produto',
          }))
        )
      } else {
        setResgates([])
      }
    } catch (err) {
      console.error('Erro ao carregar dashboard da empresa:', err.message)
    } finally {
      setLoading(false)
    }
  }, [empresaId])

  useEffect(() => {
    carregarDashboard()
  }, [carregarDashboard])

  const creditosAcumulados = Number(empresa?.creditos_acumulados) || 0

  async function handleConverter() {
    setConvertendo(true)
    setAviso(null)
    try {
      await converterCreditos({ empresaId })
      setAviso({
        tipo: 'sucesso',
        texto: `Conversão de ${creditosAcumulados} créditos registrada (R$ ${(creditosAcumulados * VALOR_CREDITO_REAIS).toFixed(2)}).${AMBIENTE_SIMULACAO ? ' Liquidação simulada: nenhum valor foi transferido.' : ''}`,
      })
      setConversaoAberta(false)
      await carregarDashboard()
    } catch (err) {
      setAviso({ tipo: 'erro', texto: err.message })
      setConversaoAberta(false)
    } finally {
      setConvertendo(false)
    }
  }

  if (loading) {
    return (
      <>
        <Navbar />
        <section className="max-w-5xl mx-auto px-4 sm:px-6 py-20 text-center text-gray-500">
          Carregando painel...
        </section>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Navbar />

      <section className="max-w-5xl mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <Badge variant="info" className="mb-2">Painel da empresa</Badge>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800">
              Olá, {user?.nome}
            </h1>
            {empresa?.segmento && (
              <p className="text-gray-600 mt-1">Segmento: {empresa.segmento}</p>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={creditosAcumulados <= 0}
              onClick={() => setConversaoAberta(true)}
            >
              Converter créditos
            </Button>
            <Link to="/empresa/produtos">
              <Button variant="primary">Gerenciar produtos</Button>
            </Link>
          </div>
        </div>

        {aviso && (
          <div
            role="status"
            className={`mb-6 p-4 rounded-lg text-sm border ${
              aviso.tipo === 'sucesso'
                ? 'bg-green-50 border-green-200 text-green-700'
                : 'bg-red-50 border-red-200 text-red-700'
            }`}
          >
            {aviso.texto}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
          <MetricCard value={creditosAcumulados} label="Créditos acumulados" />
          <MetricCard value={totalProdutos} label="Produtos cadastrados" />
          <MetricCard value={resgates.length} label="Resgates recebidos" />
        </div>

        <h2 className="text-xl font-bold text-gray-800 mb-4">Resgates recentes</h2>

        {resgates.length === 0 ? (
          <div className="bg-white rounded-xl border border-gray-100 p-8 text-center text-gray-500">
            Nenhum resgate registrado ainda.
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {resgates.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="font-semibold text-gray-800">
                    {r.nomeOng} resgatou "{r.nomeProduto}"
                  </p>
                  <p className="text-xs text-gray-400">{r.data}</p>
                </div>
                <span className="font-semibold text-blue-700 whitespace-nowrap">
                  +{r.valor} créditos
                </span>
              </div>
            ))}
          </div>
        )}

        <div className="mt-12">
          <ExcluirContaCard creditos={empresa?.creditos_acumulados || 0} />
        </div>
      </section>

      {conversaoAberta && (
        <ConversaoModal
          valorDisponivel={creditosAcumulados}
          valorReais={creditosAcumulados * VALOR_CREDITO_REAIS}
          simulacao={AMBIENTE_SIMULACAO}
          processando={convertendo}
          onClose={() => setConversaoAberta(false)}
          onConfirm={handleConverter}
        />
      )}

      <Footer />
    </>
  )
}

export default EmpresaDashboard
