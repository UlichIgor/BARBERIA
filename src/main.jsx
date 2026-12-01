import React from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import App from './App';
import { LanguageProvider } from './i18n/Language';
import './styles/global.css';


// Global diagnostics for runtime and rejected promises (also visible outside React).
function showRuntimeDiagnostic(label, detail) {
  let panel = document.getElementById('barberia-runtime-diagnostic');
  if (!panel) {
    panel = document.createElement('section');
    panel.id = 'barberia-runtime-diagnostic';
    panel.style.cssText = 'position:fixed;z-index:999999;inset:0;overflow:auto;background:#170b0b;color:#fff;padding:24px;font:14px/1.5 monospace';
    document.body.appendChild(panel);
  }
  panel.innerHTML = '';
  const heading = document.createElement('h1'); heading.textContent = 'BARBERIA — runtime diagnostic'; heading.style.color='#ffb4a9'; panel.appendChild(heading);
  const title = document.createElement('strong'); title.textContent=label; panel.appendChild(title);
  const pre = document.createElement('pre'); pre.style.cssText='white-space:pre-wrap;overflow-wrap:anywhere;margin-top:12px'; pre.textContent=detail; panel.appendChild(pre);
}
window.addEventListener('error', (event) => showRuntimeDiagnostic('JavaScript error', [event.message, event.filename, event.lineno && ('line '+event.lineno), event.error?.stack].filter(Boolean).join('\\n')));
window.addEventListener('unhandledrejection', (event) => showRuntimeDiagnostic('Unhandled promise rejection', event.reason?.stack || String(event.reason)));

class AppErrorBoundary extends React.Component {
  constructor(props) { super(props); this.state = { error: null }; }
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error, info) {
    this.setState({ errorInfo: info });
    console.error('BARBERIA rendering error:', error, info?.componentStack);
  }
  render() {
    if (this.state.error) return <main style={{minHeight:'100vh',background:'#0b0b0a',color:'#f5f0e8',padding:'48px 24px',fontFamily:'sans-serif'}}>
      <h1 style={{color:'#c8a36a'}}>BARBERIA — помилка запуску</h1>
      <p>React не зміг відобразити сторінку. Повідомлення помилки:</p>
      <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',background:'#222',padding:16,borderRadius:8}}>{String(this.state.error?.message || this.state.error)}</pre>
      <details style={{margin:'16px 0',background:'#171717',padding:12,borderRadius:8}}>
        <summary style={{cursor:'pointer',color:'#c8a36a'}}>Технічні подробиці для діагностики</summary>
        <p>Сторінка: {window.location.href}</p>
        <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{this.state.error?.stack || 'Stack trace недоступний'}</pre>
        <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{this.state.errorInfo?.componentStack || ''}</pre>
      </details>
      <p>Перезавантажте сторінку. Якщо помилка повториться, відкрийте технічні подробиці та надішліть їх для діагностики.</p>
      <button onClick={()=>location.reload()} style={{padding:12}}>Перезавантажити</button>
    </main>;
    return this.props.children;
  }
}

document.documentElement.style.setProperty('--hero-image', `url("${import.meta.env.BASE_URL}images/barber-hero.jpg")`);
const root = document.getElementById('root');
if (!root) throw new Error('Не знайдено контейнер #root в index.html');
createRoot(root).render(<React.StrictMode><AppErrorBoundary><HashRouter><LanguageProvider><App/></LanguageProvider></HashRouter></AppErrorBoundary></React.StrictMode>);
