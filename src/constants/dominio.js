

export const CATEGORIAS_ONG = [
  'Assistência Social',
  'Segurança Alimentar',
  'Saúde',
  'Educação',
  'Meio Ambiente',
  'Proteção Animal',
  'Direitos Humanos',
]

const ALIASES_CATEGORIA = {
  Fome: 'Segurança Alimentar',
  Animais: 'Proteção Animal',
}

export function normalizarCategoria(categoria) {
  return ALIASES_CATEGORIA[categoria] || categoria
}

export const REGIOES = ['Norte', 'Nordeste', 'Centro-Oeste', 'Sudeste', 'Sul']

export const DASHBOARD_POR_TIPO = {
  doador: '/doador/dashboard',
  ong: '/ong/dashboard',
  empresa: '/empresa/dashboard',
}
