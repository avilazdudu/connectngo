import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { DASHBOARD_POR_TIPO } from '../constants/dominio'

// Guarda de rota por perfil. Visitante vai para /login (e volta depois);
// usuário logado com outro perfil vai para o próprio painel.
//
// Limite conhecido: isto protege a NAVEGAÇÃO, não os dados. Enquanto a sessão
// for o objeto em localStorage (sem Supabase Auth + RLS), quem editar o
// localStorage passa pela guarda. A proteção real precisa ficar no banco.
function ProtectedRoute({ perfis, children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) {
    return <p className="py-20 text-center text-gray-500">Verificando acesso...</p>
  }

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (perfis && !perfis.includes(user.tipo)) {
    return <Navigate to={DASHBOARD_POR_TIPO[user.tipo] || '/'} replace />
  }

  return children
}

export default ProtectedRoute
