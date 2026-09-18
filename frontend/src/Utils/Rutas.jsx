import React from 'react'
import { Route, Routes } from 'react-router-dom'
import MenuPrincipal from '../Components/MenuPrincipal'
import Dashboard from '../Components/Dashboard'
import Clientes from '../Components/Clientes'
import Equipos from '../Components/Equipos'
import Pagos from '../Components/Pagos'
import Reportes from '../Components/Reportes'
import Ventas from '../Components/Ventas'
import CategoriaClientes from '../Components/CategoriaClientes'
import Mantenimiento from '../Components/Mantenimiento'
import Ajustes from '../Components/Ajustes'
import Marcas from '../Components/Marcas'

const Rutas = () => {
  return (
    <Routes>
      <Route element={<MenuPrincipal />}>
        <Route path='/' element={<Dashboard />} />
        <Route path='clientes' element={<Clientes />} />
        <Route path='equipos' element={<Equipos />} />
        <Route path='marcas' element={<Marcas />} />
        <Route path='categorias' element={<CategoriaClientes />} />
        <Route path='mantenimiento' element={<Mantenimiento />} />
        <Route path='ajustes' element={<Ajustes />} />
        <Route path='Reportes' element={<Reportes />} />
        <Route path='pagos' element={<Pagos />} />
        <Route path='ventas' element={<Ventas />} />
      </Route>
    </Routes>
  )
}

export default Rutas
