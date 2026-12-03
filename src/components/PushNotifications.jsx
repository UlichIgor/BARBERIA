import { useEffect, useState } from 'react';
import { Bell, BellOff, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import '../styles/push.css';

const copy = {
  uk: { title: 'Push-сповіщення', description: 'Отримуйте підтвердження, нагадування, перенесення та скасування записів.', enable: 'УВІМКНУТИ СПОВІЩЕННЯ', test: 'НАДІСЛАТИ ТЕСТОВЕ СПОВІЩЕННЯ', testSent: 'Тестове сповіщення відправлено. Перевірте пристрій.', disable: 'ВИМКНУТИ СПОВІЩЕННЯ', enabled: 'Сповіщення увімкнено на цьому пристрої.', disabled: 'Сповіщення вимкнено на цьому пристрої.', unsupported: 'Цей браузер не підтримує push-сповіщення. На iPhone спочатку додайте BARBERIA на початковий екран.', denied: 'Дозвіл заблоковано в налаштуваннях браузера. Дозвольте сповіщення для цього сайту й повторіть спробу.', error: 'Не вдалося налаштувати сповіщення. Перевірте з’єднання та спробуйте ще раз.', permission: 'Дозвіл на сповіщення запитується лише після натискання кнопки.', security: 'Захищене підключення · налаштування цього пристрою' },
  ru: { title: 'Push-уведомления', description: 'Получайте подтверждения, напоминания, переносы и отмены записей.', enable: 'ВКЛЮЧИТЬ УВЕДОМЛЕНИЯ', test: 'ОТПРАВИТЬ ТЕСТОВОЕ УВЕДОМЛЕНИЕ', testSent: 'Тестовое уведомление отправлено. Проверьте устройство.', disable: 'ВЫКЛЮЧИТЬ УВЕДОМЛЕНИЯ', enabled: 'Уведомления включены на этом устройстве.', disabled: 'Уведомления выключены на этом устройстве.', unsupported: 'Браузер не поддерживает push. На iPhone сначала добавьте BARBERIA на главный экран.', denied: 'Разрешение заблокировано в настройках браузера. Разрешите уведомления для сайта и повторите попытку.', error: 'Не удалось настроить уведомления. Проверьте подключение и повторите попытку.', permission: 'Разрешение запрашивается только после нажатия кнопки.', security: 'Защищённое соединение · настройки этого устройства' },
  es: { title: 'Notificaciones push', description: 'Recibe confirmaciones, recordatorios, cambios y cancelaciones de tus citas.', enable: 'ACTIVAR NOTIFICACIONES', test: 'ENVIAR NOTIFICACIÓN DE PRUEBA', testSent: 'Notificación de prueba enviada. Comprueba el dispositivo.', disable: 'DESACTIVAR NOTIFICACIONES', enabled: 'Las notificaciones están activadas en este dispositivo.', disabled: 'Las notificaciones están desactivadas en este dispositivo.', unsupported: 'Este navegador no admite push. En iPhone, añade primero BARBERIA a la pantalla de inicio.', denied: 'El permiso está bloqueado en el navegador. Permite las notificaciones para este sitio y vuelve a intentarlo.', error: 'No se pudieron configurar las notificaciones. Comprueba la conexión e inténtalo de nuevo.', permission: 'El permiso solo se solicita después de pulsar el botón.', security: 'Conexión segura · configuración de este dispositivo' },
  en: { title: 'Push notifications', description: 'Get appointment confirmations, reminders, rescheduling and cancellation updates.', enable: 'ENABLE NOTIFICATIONS', test: 'SEND TEST NOTIFICATION', testSent: 'Test notification sent. Check your device.', disable: 'DISABLE NOTIFICATIONS', enabled: 'Notifications are enabled on this device.', disabled: 'Notifications are disabled on this device.', unsupported: 'This browser does not support push. On iPhone, add BARBERIA to your Home Screen first.', denied: 'Permission is blocked in browser settings. Allow notifications for this site and try again.', error: 'Could not configure notifications. Check your connection and try again.', permission: 'Permission is requested only after you press the button.', security: 'Secure connection · this device settings' },
};

export default function PushNotifications({ userId, lang = 'es' }) {
  const t = copy[lang] || copy.es;
  const [supported, setSupported] = useState(false);
  const [enabled, setEnabled] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [permission, setPermission] = useState('default');

  useEffect(() => {
    const appleMobile = /iphone|ipad|ipod/i.test(navigator.userAgent)
      || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const installed = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
    const canPush = typeof window !== 'undefined'
      && window.isSecureContext
      && 'serviceWorker' in navigator
      && 'PushManager' in window
      && 'Notification' in window
      && (!appleMobile || installed);
    setSupported(canPush);
    if (!canPush) return;
    setPermission(Notification.permission);
    let active = true;
    navigator.serviceWorker.ready.then(async (registration) => {
      const subscription = await registration.pushManager.getSubscription();
      if (active) setEnabled(Boolean(subscription));
    }).catch(() => {});
    return () => { active = false; };
  }, []);

  async function enable() {
    setError('');
    if (!supported) return;
    if (Notification.permission === 'denied') {
      setPermission('denied');
      setError(t.denied);
      return;
    }
    setBusy(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== 'granted') {
        if (result === 'denied') setError(t.denied);
        return;
      }
      const { data: keyData, error: keyError } = await supabase.functions.invoke('barberia-push', {
        body: { action: 'public-key' },
      });
      if (keyError || !keyData?.publicKey) throw keyError || new Error('Push public key is unavailable');
      const registration = await navigator.serviceWorker.ready;
      const applicationServerKey = Uint8Array.from(
        atob(keyData.publicKey.replace(/-/g, '+').replace(/_/g, '/') + '='.repeat((4 - keyData.publicKey.length % 4) % 4)),
        (char) => char.charCodeAt(0),
      );
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey,
      });
      const json = subscription.toJSON();
      const { error: saveError } = await supabase.from('barber_push_subscriptions').upsert({
        user_id: userId,
        endpoint: subscription.endpoint,
        p256dh: json.keys?.p256dh,
        auth: json.keys?.auth,
        expiration_time: subscription.expirationTime ? new Date(subscription.expirationTime).toISOString() : null,
        language: lang,
        user_agent: navigator.userAgent.slice(0, 500),
      }, { onConflict: 'endpoint' });
      if (saveError) throw saveError;
      setEnabled(true);
    } catch (err) {
      console.error('BARBERIA push subscription error:', err);
      setError(t.error);
    } finally {
      setBusy(false);
    }
  }

  async function sendTest() {
    setError('');
    setBusy(true);
    try {
      const { data, error: invokeError } = await supabase.functions.invoke('barberia-push', { body: { action: 'test' } });
      if (invokeError || !data?.ok || !data.sent) throw invokeError || new Error('No active push subscription');
      setError(t.testSent);
    } catch (err) {
      console.error('BARBERIA push test error:', err);
      setError(t.error);
    } finally { setBusy(false); }
  }

  async function disable() {
    setError('');
    setBusy(true);
    try {
      const registration = await navigator.serviceWorker.ready;
      const subscription = await registration.pushManager.getSubscription();
      if (subscription) {
        const endpoint = subscription.endpoint;
        await subscription.unsubscribe();
        const { error: deleteError } = await supabase.from('barber_push_subscriptions')
          .delete().eq('user_id', userId).eq('endpoint', endpoint);
        if (deleteError) throw deleteError;
      }
      setEnabled(false);
    } catch (err) {
      console.error('BARBERIA push unsubscribe error:', err);
      setError(t.error);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="pushSettings" aria-labelledby="push-settings-title">
      <div className="pushSettingsIcon"><Bell size={19} /></div>
      <div className="pushSettingsContent">
        <h3 id="push-settings-title">{t.title}</h3>
        <p>{t.description}</p>
        {!supported ? <p className="pushStatus">{t.unsupported}</p> : (
          <>
            <p className="pushStatus">{error || (enabled ? t.enabled : permission === 'denied' ? t.denied : t.disabled)}</p>
            <button type="button" className="btn goldBtn pushToggle" onClick={enabled ? disable : enable} disabled={busy}>
              {enabled ? <BellOff size={15} /> : <Bell size={15} />}
              {busy ? '…' : enabled ? t.disable : t.enable}
            </button>
            {enabled && <button type="button" className="btn goldBtn pushToggle" onClick={sendTest} disabled={busy}>{busy ? "…" : t.test}</button>}
            <small className="pushPrivacy"><ShieldCheck size={13} /> {t.security}</small>
            <small className="pushPrivacy">{t.permission}</small>
          </>
        )}
      </div>
    </section>
  );
}
