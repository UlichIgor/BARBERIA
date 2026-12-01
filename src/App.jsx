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
  useEffect(() => {
    // Do not return the browser API result from an effect callback.
    // React expects either undefined or a cleanup function.
    try { window.scrollTo({ top: 0, left: 0, behavior: 'instant' }); }
    catch { window.scrollTo(0, 0); }
  }, [pathname]);
  return null;
}

function PublicLayout({ children }) {
  return <><Header/><main>{children}</main><Footer/></>;
}

export default function App() {
  if (new URLSearchParams(window.location.search).get('recovery') === '1') return <Admin />;
  if (new URLSearchParams(window.location.search).get('password-recovery') === '1') return <PublicLayout><Account /></PublicLayout>;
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
