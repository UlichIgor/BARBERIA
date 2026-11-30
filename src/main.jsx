import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { LanguageProvider } from './i18n/Language';
import './styles/global.css';

class AppErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) {
    console.error('BARBERIA rendering error:', error, info?.componentStack);
  }
  render() {
    if (this.state.error) return <main style={{minHeight:'100vh',background:'#0b0b0a',color:'#f5f0e8',padding:'48px 24px',fontFamily:'sans-serif'}}>
      <h1 style={{color:'#c8a36a'}}>BARBERIA — помилка запуску</h1>
      <p>React не зміг відобразити сторінку. Повідомлення помилки:</p>
      <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',background:'#222',padding:16,borderRadius:8}}>{String(this.state.error?.message || this.state.error)}</pre>
      <p>Перезавантажте сторінку. Якщо помилка повториться, скопіюйте це повідомлення для діагностики.</p>
      <button onClick={()=>location.reload()} style={{padding:12}}>Перезавантажити</button>
    </main>;
    return this.props.children;
  }
}

document.documentElement.style.setProperty('--hero-image', `url("${import.meta.env.BASE_URL}images/barber-hero.jpg")`);
const root = document.getElementById('root');
if (!root) throw new Error('Не знайдено контейнер #root в index.html');
createRoot(root).render(<React.StrictMode><AppErrorBoundary><HashRouter><LanguageProvider><App/></LanguageProvider></HashRouter></AppErrorBoundary></React.StrictMode>);
