import { supabase } from './supabase'


const FUNCAO_INEXISTENTE = 'PGRST202'

async function rpcComFallback(nomeFuncao, params, fallback) {
  const { data, error } = await supabase.rpc(nomeFuncao, params)
  if (!error) return data
  if (error.code === FUNCAO_INEXISTENTE) {
    console.warn(`[creditos] ${nomeFuncao} não existe no banco; usando fallback não atômico.`)
    return fallback()
  }
  throw new Error(error.message || 'Operação não concluída.')
}

const hoje = () => new Date().toISOString().split('T')[0]
const novoIdTransacao = () => `t_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`

async function inserirTransacao(campos) {
  const { error } = await supabase
    .from('transacoes')
    .insert({ id: novoIdTransacao(), data: hoje(), ...campos })
  if (error) throw error
}

async function lerNumero(tabela, coluna, id) {
  const { data, error } = await supabase.from(tabela).select(coluna).eq('id', id).maybeSingle()
  if (error) throw error
  return Number(data?.[coluna]) || 0
}

async function gravarNumero(tabela, coluna, id, valor) {
  const { error } = await supabase.from(tabela).update({ [coluna]: valor }).eq('id', id)
  if (error) throw error
}

function validarValor(valor) {
  const n = Number(valor)
  if (!Number.isInteger(n) || n <= 0) throw new Error('Informe um valor inteiro maior que zero.')
  return n
}

export function doarCreditos({ doadorId, ongId, valor }) {
  const v = validarValor(valor)
  return rpcComFallback('doar_creditos', { p_doador_id: doadorId, p_ong_id: ongId, p_valor: v }, async () => {
    const saldo = await lerNumero('usuarios', 'saldo_creditos', doadorId)
    if (saldo < v) throw new Error('Saldo de créditos insuficiente.')
    await inserirTransacao({ origem: doadorId, destino_usuario_id: ongId, valor: v, tipo: 'doacao' })
    await gravarNumero('usuarios', 'saldo_creditos', doadorId, saldo - v)
    const recebidos = await lerNumero('ongs', 'creditos_recebidos', ongId)
    await gravarNumero('ongs', 'creditos_recebidos', ongId, recebidos + v)
  })
}

export const PACOTES_PERMITIDOS = [100, 300, 500, 1000]

export function comprarCreditos({ doadorId, creditos }) {
  const v = validarValor(creditos)
  if (!PACOTES_PERMITIDOS.includes(v)) throw new Error('Pacote inválido.')
  return rpcComFallback('comprar_creditos', { p_doador_id: doadorId, p_creditos: v }, async () => {
    const saldo = await lerNumero('usuarios', 'saldo_creditos', doadorId)
    await inserirTransacao({ origem: doadorId, destino_usuario_id: doadorId, valor: v, tipo: 'compra' })
    await gravarNumero('usuarios', 'saldo_creditos', doadorId, saldo + v)
  })
}
export function resgatarProduto({ ongId, produtoId, empresaId, valor }) {
  const v = validarValor(valor)
  return rpcComFallback('resgatar_produto', { p_ong_id: ongId, p_produto_id: produtoId }, async () => {
    const saldo = await lerNumero('ongs', 'creditos_recebidos', ongId)
    if (saldo < v) throw new Error('Créditos insuficientes para este resgate.')
    await inserirTransacao({ origem: ongId, destino_produto_id: produtoId, valor: v, tipo: 'resgate' })
    await gravarNumero('ongs', 'creditos_recebidos', ongId, saldo - v)
    const acumulados = await lerNumero('empresas', 'creditos_acumulados', empresaId)
    await gravarNumero('empresas', 'creditos_acumulados', empresaId, acumulados + v)
  })
}

export function converterCreditos({ empresaId }) {
  return rpcComFallback('converter_creditos_empresa', { p_empresa_id: empresaId }, async () => {
    const acumulados = await lerNumero('empresas', 'creditos_acumulados', empresaId)
    if (acumulados <= 0) throw new Error('Não há créditos para converter.')
    await inserirTransacao({ origem: empresaId, destino_usuario_id: empresaId, valor: acumulados, tipo: 'conversao' })
    await gravarNumero('empresas', 'creditos_acumulados', empresaId, 0)
    return acumulados
  })
}
