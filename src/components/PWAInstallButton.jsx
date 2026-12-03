import { useEffect, useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import '../styles/pwa.css';

function isAppleMobile() {
  return /iphone|ipad|ipod/i.test(navigator.userAgent)
    || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
}

export default function PWAInstallButton({ onDone }) {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [showIosHelp, setShowIosHelp] = useState(false);
  const [installed, setInstalled] = useState(
    window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true
  );
  const appleMobile = isAppleMobile();

  useEffect(() => {
    const onBeforeInstall = (event) => {
      event.preventDefault();
      setInstallPrompt(event);
    };
    const onInstalled = () => {
      setInstalled(true);
      setInstallPrompt(null);
      setShowIosHelp(false);
      onDone?.();
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [onDone]);

  if (installed) return null;

  const install = async () => {
    if (appleMobile) {
      setShowIosHelp(true);
      return;
    }
    if (!installPrompt) {
      // Some browsers do not expose the install prompt event; browser menu remains available.
      setShowIosHelp(true);
      return;
    }
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    if (choice?.outcome === 'accepted') setInstallPrompt(null);
  };

  return (
    <>
      <button className="pwaInstallButton" type="button" onClick={install}>
        <Download size={15} aria-hidden="true" />
        <span>{appleMobile ? 'ДОДАТИ НА ЕКРАН' : 'ВСТАНОВИТИ ДОДАТОК'}</span>
      </button>
      {showIosHelp && (
        <div className="pwaHelpBackdrop" role="presentation" onClick={() => setShowIosHelp(false)}>
          <section className="pwaHelpDialog" role="dialog" aria-modal="true" aria-labelledby="pwa-help-title" onClick={(event) => event.stopPropagation()}>
            <button className="pwaHelpClose" type="button" onClick={() => setShowIosHelp(false)} aria-label="Закрити">
              <X size={20} />
            </button>
            <p className="pwaHelpEyebrow">BARBERIA YARO</p>
            <h2 id="pwa-help-title">Додайте додаток на головний екран</h2>
            <ol>
              <li>Відкрийте сайт у Safari.</li>
              <li>Натисніть <Share size={15} aria-label="Поділитися" /> «Поділитися» внизу екрана.</li>
              <li>Прокрутіть меню та виберіть «На початковий екран».</li>
              <li>Натисніть «Додати».</li>
            </ol>
            <p className="pwaHelpNote">Якщо ви використовуєте інший браузер, відкрийте меню браузера та знайдіть команду встановлення або додавання на головний екран.</p>
            <button className="pwaHelpOk" type="button" onClick={() => setShowIosHelp(false)}>ЗРОЗУМІЛО</button>
          </section>
        </div>
      )}
    </>
  );
}
