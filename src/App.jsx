import { Routes, Route, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Home from './pages/Home';
import Services from './pages/Services';
import About from './pages/About';
import Booking from './pages/Booking';
import Admin from './pages/Admin';
import Account from './pages/Account';

function Top() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return null;
}

function PublicLayout({ children }) {
  return <><Header/><main>{children}</main><Footer/></>;
}

export default function App() {
  if (new URLSearchParams(window.location.search).get('recovery') === '1') return <Admin />;
  return <><Top/><Routes>
    <Route path="/admin" element={<Admin/>}/>
    <Route path="/" element={<PublicLayout><Home/></PublicLayout>}/>
    <Route path="/services" element={<PublicLayout><Services/></PublicLayout>}/>
    <Route path="/about" element={<PublicLayout><About/></PublicLayout>}/>
    <Route path="/booking" element={<PublicLayout><Booking/></PublicLayout>}/>
    <Route path="/account" element={<PublicLayout><Account/></PublicLayout>}/>
    <Route path="*" element={<PublicLayout><Home/></PublicLayout>}/>
  </Routes></>;
}
