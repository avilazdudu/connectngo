import { Routes, Route } from 'react-router-dom'
import Home from '../pages/Home'
import Login from '../pages/Login'
import Cadastro from '../pages/Cadastro'
import Sobre from '../pages/Sobre'
import DoadorDashboard from '../pages/DoadorDashboard'
import DoadorOngs from '../pages/DoadorOngs'
import OngDashboard from '../pages/OngDashboard'
import OngMarketplace from '../pages/OngMarketplace'
import EmpresaDashboard from '../pages/EmpresaDashboard'
import EmpresaProdutos from '../pages/EmpresaProdutos'
import Perfil from '../pages/Perfil'
import Feed from '../pages/Feed'
import ComprarCreditos from '../pages/ComprarCreditos'
import ComprovanteDoacao from '../pages/ComprovanteDoacao'
import SobreNos from '../pages/SobreNos'
import ScrollToTop from './ScrollToTop'
import ProtectedRoute from './ProtectedRoute'

const so = (perfis, elemento) => <ProtectedRoute perfis={perfis}>{elemento}</ProtectedRoute>

function AppRoutes() {
  return (
    <>
    <ScrollToTop />
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/cadastro" element={<Cadastro />} />
      <Route path="/sobre" element={<Sobre />} />
      <Route path="/sobre-nos" element={<SobreNos />} />
      <Route path="/doador/dashboard" element={so(['doador'], <DoadorDashboard />)} />
      <Route path="/doador/ongs" element={so(['doador'], <DoadorOngs />)} />
      <Route path="/doador/creditos" element={so(['doador'], <ComprarCreditos />)} />
      <Route path="/doador/comprovante" element={so(['doador'], <ComprovanteDoacao />)} />
      <Route path="/doador/comprovante/:id" element={so(['doador'], <ComprovanteDoacao />)} />
      <Route path="/ong/dashboard" element={so(['ong'], <OngDashboard />)} />
      <Route path="/ong/marketplace" element={so(['ong'], <OngMarketplace />)} />
      <Route path="/empresa/dashboard" element={so(['empresa'], <EmpresaDashboard />)} />
      <Route path="/empresa/produtos" element={so(['empresa'], <EmpresaProdutos />)} />
      <Route path="/perfil/:id" element={<Perfil />} />
      <Route path="/feed" element={<Feed />} />
    </Routes>
    </>
  )
}

export default AppRoutes