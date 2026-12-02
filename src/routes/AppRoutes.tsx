import { Route, Routes } from 'react-router'
import AppLayout from '../components/layout/AppLayout'
import About from '../pages/About'
import Bookmarks from '../pages/Bookmarks'
import ChantDetail from '../pages/ChantDetail'
import DivineOffice from '../pages/DivineOffice'
import Home from '../pages/Home'
import MassChants from '../pages/MassChants'
import NotFound from '../pages/NotFound'
import OtherChants from '../pages/OtherChants'
import Search from '../pages/Search'

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Home />} />
        <Route path="mass-chants" element={<MassChants />} />
        <Route path="divine-office" element={<DivineOffice />} />
        <Route path="other-chants" element={<OtherChants />} />
        <Route path="chants/:chantId" element={<ChantDetail />} />
        <Route path="search" element={<Search />} />
        <Route path="bookmarks" element={<Bookmarks />} />
        <Route path="about" element={<About />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}
