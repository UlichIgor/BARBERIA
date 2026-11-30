import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays, Scissors, Images, Star, LayoutDashboard, LogOut, LockKeyhole,
  Plus, Search, Check, X, Clock3, Phone, UserRound, Trash2, Eye, EyeOff,
  Upload, RefreshCw, Settings, Menu, ChevronDown
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { services as defaultServices } from '../data/services';
import {useLanguage} from '../i18n/Language';

const adminUiExtra={"РОБОЧИЙ ПРОСТІР":["РОБОЧИЙ ПРОСТІР","РАБОЧЕЕ ПРОСТРАНСТВО","ESPACIO DE TRABAJO","WORKSPACE"],"СИСТЕМА АКТИВНА":["СИСТЕМА АКТИВНА","СИСТЕМА АКТИВНА","SISTEMA ACTIVA","SYSTEM ACTIVE"],"Оновити дані":["Оновити дані","Обновить данные","Actualizar datos","Refresh data"],"Ось що відбувається сьогодні у вашому барбершопі.":["Ось що відбувається сьогодні у вашому барбершопі.","Вот что происходит сегодня в вашей барбершопе.","Esto es lo que sucede hoy en tu barbería.","Here is what's happening today in your barbershop."],"Підтверджено":["Підтверджено","Подтверждено","Confirmada","Confirmed"],"Усі записи ↗":["Усі записи ↗","Все записи ↗","Todas las citas ↗","All appointments ↗"],"Послуги":["Послуги","Услуги","Servicios","Services"],"Галерея":["Галерея","Галерея","Galería","Gallery"],"Відгуки":["Відгуки","Отзывы","Opiniones","Reviews"],"КЕРУВАННЯ ЗАПИСАМИ":["КЕРУВАННЯ ЗАПИСАМИ","УПРАВЛЕНИЕ ЗАПИСАМИ","GESTIÓN DE CITAS","APPOINTMENT MANAGEMENT"],"ЗАПИСИ КЛІЄНТІВ":["ЗАПИСИ КЛІЄНТІВ","ЗАПИСЫ КЛИЕНТОВ","CITAS DE CLIENTES","CLIENT APPOINTMENTS"],"СКАСОВАНІ ЗАПИСИ":["СКАСОВАНІ ЗАПИСИ","ОТМЕНЁННЫЕ ЗАПИСЫ","CITAS CANCELADAS","CANCELLED APPOINTMENTS"],"АРХІВ":["АРХІВ","АРХИВ","ARCHIVO","ARCHIVE"],"Усі статуси":["Усі статуси","Все статусы","Todos los estados","All statuses"],"ДОДАТИ ПОСЛУГУ":["ДОДАТИ ПОСЛУГУ","ДОБАВИТЬ УСЛУГУ","AÑADIR SERVICIO","ADD SERVICE"],"Послуга YARO":["Послуга YARO","Услуга YARO","Servicio YARO","YARO service"],"Активна":["Активна","Активна","Activa","Active"],"Приховано":["Приховано","Скрыто","Oculto","Hidden"],"Редагувати":["Редагувати","Редактировать","Editar","Edit"],"Системний ID":["Системний ID","Системный ID","ID del sistema","System ID"],"Ціна (€)":["Ціна (€)","Цена (€)","Precio (€)","Price (€)"],"Тривалість (хв)":["Тривалість (хв)","Длительность (мин)","Duración (min)","Duration (min)"],"Послуга доступна на сайті":["Послуга доступна на сайті","Услуга доступна на сайте","Servicio disponible en el sitio","Service available on website"],"ПОРТФОЛІО МАЙСТРА":["ПОРТФОЛІО МАЙСТРА","ПОРТФОЛИО МАСТЕРА","PORTAFOLIO","PORTFOLIO"],"ОБРАТИ ФОТОГРАФІЮ":["ОБРАТИ ФОТОГРАФІЮ","ВЫБРАТЬ ФОТО","SELECCIONAR FOTO","CHOOSE PHOTO"],"ЗАВАНТАЖИТИ":["ЗАВАНТАЖИТИ","ЗАГРУЗИТЬ","SUBIR","UPLOAD"],"Назва роботи (необов’язково)":["Назва роботи (необов’язково)","Название работы (необязательно)","Título (opcional)","Title (optional)"],"Галерея поки порожня. Додайте першу роботу.":["Галерея поки порожня. Додайте першу роботу.","Галерея пока пуста. Добавьте работу.","Galería vacía. Añade un trabajo.","Gallery is empty. Add a work."],"Усі відгуки":["Усі відгуки","Все отзывы","Todas las reseñas","All reviews"],"Очікують модерації":["Очікують модерації","Ожидают модерации","Pendientes de moderación","Awaiting moderation"],"Опубліковані":["Опубліковані","Опубликованные","Publicadas","Published"],"Приховані":["Приховані","Скрытые","Ocultas","Hidden"],"Повернути на модерацію":["Повернути на модерацію","Вернуть на модерацию","Volver a moderación","Return to moderation"],"Відгуків немає.":["Відгуків немає.","Нет отзывов.","No hay reseñas.","No reviews."],"Понеділок – П’ятниця":["Понеділок – П’ятниця","Понедельник – Пятница","Lunes – Viernes","Monday – Friday"],"Субота":["Субота","Суббота","Sábado","Saturday"],"Неділя":["Неділя","Воскресенье","Domingo","Sunday"],"30 хвилин":["30 хвилин","30 минут","30 minutos","30 minutes"],"КЛІЄНТ":["КЛІЄНТ","КЛИЕНТ","CLIENTE","CLIENT"],"ПОСЛУГА":["ПОСЛУГА","УСЛУГА","SERVICIO","SERVICE"],"ДАТА / ЧАС":["ДАТА / ЧАС","ДАТА / ВРЕМЯ","FECHA / HORA","DATE / TIME"],"СТАТУС":["СТАТУС","СТАТУС","ESTADO","STATUS"],"ДІЇ":["ДІЇ","ДЕЙСТВИЯ","ACCIONES","ACTIONS"],"Записів поки немає.":["Записів поки немає.","Записей пока нет.","No hay citas.","No appointments."]};
const tExtra=(key,lang)=>adminUiExtra[key]?.[({uk:0,ru:1,es:2,en:3}[lang]??0)]??key;
const adminUi={"Робочий простір":["РОБОЧИЙ ПРОСТІР","РАБОЧЕЕ ПРОСТРАНСТВО","ESPACIO DE TRABAJO","WORKSPACE"],"Вийти":["Вийти","Выйти","Salir","Log out"],"Повернутися на сайт":["Повернутися на сайт","Вернуться на сайт","Volver al sitio","Back to website"],"Оновлення даних…":["Оновлення даних…","Обновление данных…","Actualizando datos…","Updating data…"],"Вітаємо":["Вітаємо","Добро пожаловать","Bienvenido","Welcome"],"Записи сьогодні":["Записи сьогодні","Записи сегодня","Citas de hoy","Today's appointments"],"Очікують підтвердження":["Очікують підтвердження","Ожидают подтверждения","Pendientes de confirmación","Awaiting confirmation"],"Дохід від виконаних послуг":["Дохід від виконаних послуг","Доход от выполненных услуг","Ingresos por servicios completados","Revenue from completed services"],"ОСТАННІ ЗАПИСИ":["ОСТАННІ ЗАПИСИ","ПОСЛЕДНИЕ ЗАПИСИ","ÚLTIMAS CITAS","RECENT APPOINTMENTS"],"Усі записи":["Усі записи","Все записи","Todas las citas","All appointments"],"КАТАЛОГ ПОСЛУГ":["КАТАЛОГ ПОСЛУГ","КАТАЛОГ УСЛУГ","CATÁLOGO DE SERVICIOS","SERVICES CATALOG"],"ПОСЛУГИ ТА ВАРТІСТЬ":["ПОСЛУГИ ТА ВАРТІСТЬ","УСЛУГИ И ЦЕНЫ","SERVICIOS Y PRECIOS","SERVICES & PRICES"],"ДОДАТИ ПОСЛУГУ":["ДОДАТИ ПОСЛУГУ","ДОБАВИТЬ УСЛУГУ","AÑADIR SERVICIO","ADD SERVICE"],"РЕДАГУВАТИ ПОСЛУГУ":["РЕДАГУВАТИ ПОСЛУГУ","РЕДАКТИРОВАТЬ УСЛУГУ","EDITAR SERVICIO","EDIT SERVICE"],"НОВА ПОСЛУГА":["НОВА ПОСЛУГА","НОВАЯ УСЛУГА","NUEVO SERVICIO","NEW SERVICE"],"Назва":["Назва","Название","Nombre","Name"],"Опис":["Опис","Описание","Descripción","Description"],"ЗБЕРЕГТИ ПОСЛУГУ":["ЗБЕРЕГТИ ПОСЛУГУ","СОХРАНИТЬ УСЛУГУ","GUARDAR SERVICIO","SAVE SERVICE"],"ГАЛЕРЕЯ РОБІТ":["ГАЛЕРЕЯ РОБІТ","ГАЛЕРЕЯ РАБОТ","GALERÍA DE TRABAJOS","WORK GALLERY"],"ЗАВАНТАЖИТИ":["ЗАВАНТАЖИТИ","ЗАГРУЗИТЬ","SUBIR","UPLOAD"],"Опубліковано":["Опубліковано","Опубликовано","Publicado","Published"],"Приховати":["Приховати","Скрыть","Ocultar","Hide"],"Опублікувати":["Опублікувати","Опубликовать","Publicar","Publish"],"Видалити":["Видалити","Удалить","Eliminar","Delete"],"ГРАФІК РОБОТИ":["ГРАФІК РОБОТИ","ГРАФИК РАБОТЫ","HORARIO","WORKING HOURS"],"ГРАФІК YARO":["ГРАФІК YARO","ГРАФИК YARO","HORARIO YARO","YARO HOURS"],"Вихідний":["Вихідний","Выходной","Cerrado","Closed"],"Крок між записами":["Крок між записами","Шаг между записями","Intervalo entre citas","Appointment interval"],"Пошук за ім’ям, телефоном або послугою…":["Пошук за ім’ям, телефоном або послугою…","Поиск по имени, телефону или услуге…","Buscar por nombre, teléfono o servicio…","Search by name, phone or service…"]};
const t=(key,lang)=>adminUi[key]?.[({uk:0,ru:1,es:2,en:3}[lang]??0)]??key;
const adminLabels={uk:['Огляд','Записи','Послуги','Галерея','Відгуки','Графік роботи'],ru:['Обзор','Записи','Услуги','Галерея','Отзывы','График работы'],es:['Resumen','Citas','Servicios','Galería','Opiniones','Horario'],en:['Overview','Appointments','Services','Gallery','Reviews','Working hours']};
const panelLocale={uk:'ПАНЕЛЬ КЕРУВАННЯ',ru:'ПАНЕЛЬ УПРАВЛЕНИЯ',es:'PANEL DE CONTROL',en:'CONTROL PANEL'};
const statusLocale={uk:{pending:'Очікує підтвердження',confirmed:'Підтверджено',completed:'Виконано',cancelled:'Скасовано',published:'Опубліковано',hidden:'Приховано'},ru:{pending:'Ожидает подтверждения',confirmed:'Подтверждено',completed:'Выполнено',cancelled:'Отменено',published:'Опубликовано',hidden:'Скрыто'},es:{pending:'Pendiente de confirmación',confirmed:'Confirmada',completed:'Completada',cancelled:'Cancelada',published:'Publicado',hidden:'Oculto'},en:{pending:'Pending confirmation',confirmed:'Confirmed',completed:'Completed',cancelled:'Cancelled',published:'Published',hidden:'Hidden'}};
const navIds=['overview','appointments','services','portfolio','reviews','settings'];
const navIcons=[LayoutDashboard,CalendarDays,Scissors,Images,Star,Settings];
const navFor=(lang)=>navIds.map((id,i)=>({id,label:adminLabels[lang]?.[i]||adminLabels.uk[i],icon:navIcons[i]}));
const money = (value) => `${Number(value || 0).toFixed(2).replace(/\.00$/, '')} €`;
const dateTime = (value,lang='uk') => new Date(value).toLocaleString(({uk:'uk-UA',ru:'ru-RU',es:'es-ES',en:'en-GB'}[lang]||'uk-UA'), { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Europe/Kyiv' });

function Login({ onLogin, recoveryMode, onRecoveryComplete, lang="uk" }) {
  const [email, setEmail] = useState('ulichigor55@gmail.com');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [showRecovery, setShowRecovery] = useState(false);

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    if (authError) { setError('Неправильна електронна пошта або пароль. Якщо пароль забуто — скористайтеся відновленням нижче.'); setBusy(false); return; }
    if (data.user?.app_metadata?.role !== 'admin') {
      await supabase.auth.signOut(); setError('Цей обліковий запис не має прав адміністратора.'); setBusy(false); return;
    }
    onLogin(data.user); setBusy(false);
  }

  async function sendRecovery(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const redirectTo = `${window.location.origin}${import.meta.env.BASE_URL}?recovery=1`;
    const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
    if (recoveryError) setError(recoveryError.message);
    else setMessage('Якщо для цієї адреси існує обліковий запис, лист із посиланням для зміни пароля надіслано. Перевірте також папку «Спам».');
    setBusy(false);
  }

  async function updatePassword(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    if (password.length < 8) { setError('Новий пароль має містити щонайменше 8 символів.'); setBusy(false); return; }
    if (password !== confirmPassword) { setError('Паролі не збігаються.'); setBusy(false); return; }
    const { data, error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) setError(updateError.message);
    else { setMessage('Пароль успішно змінено. Тепер можна увійти до панелі.'); setPassword(''); setConfirmPassword(''); onRecoveryComplete(data.user); }
    setBusy(false);
  }

  return <div className="adminLogin"><div className="adminLoginCard">
    <img src={`${import.meta.env.BASE_URL}images/yaro-logo.webp`} alt="YARO Barberia"/>
    <p className="adminEyebrow">YARO BARBERIA · CONTROL PANEL</p><h1>{recoveryMode ? <>НОВИЙ <em>ПАРОЛЬ.</em></> : showRecovery ? <>ВІДНОВЛЕННЯ <em>ДОСТУПУ.</em></> : <>ВХІД ДО <em>ПАНЕЛІ.</em></>}</h1>
    <p className="adminMuted">{recoveryMode ? 'Створіть новий пароль для облікового запису майстра.' : 'Доступ лише для авторизованих адміністраторів.'}</p>
    {recoveryMode ? <form onSubmit={updatePassword}>
      <label>НОВИЙ ПАРОЛЬ<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={8} required autoComplete="new-password"/></label>
      <label>ПОВТОРІТЬ НОВИЙ ПАРОЛЬ<input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength={8} required autoComplete="new-password"/></label>
      {error && <p className="adminError">{error}</p>}{message && <p className="adminMuted">{message}</p>}
      <button className="adminPrimary" disabled={busy}>{busy ? 'ЗБЕРЕЖЕННЯ…' : 'ЗМІНИТИ ПАРОЛЬ'}</button>
    </form> : showRecovery ? <form onSubmit={sendRecovery}>
      <label>ЕЛЕКТРОННА ПОШТА<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email"/></label>
      {error && <p className="adminError">{error}</p>}{message && <p className="adminMuted">{message}</p>}
      <button className="adminPrimary" disabled={busy}>{busy ? 'НАДСИЛАННЯ…' : 'НАДІСЛАТИ ПОСИЛАННЯ'}</button>
      <button type="button" className="adminTextButton" onClick={() => { setShowRecovery(false); setError(''); setMessage(''); }}>← Повернутися до входу</button>
    </form> : <form onSubmit={submit}>
      <label>ЕЛЕКТРОННА ПОШТА<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" required autoComplete="username"/></label>
      <label>ПАРОЛЬ<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••••" required autoComplete="current-password"/></label>
      {error && <p className="adminError">{error}</p>}
      <button className="adminPrimary" disabled={busy}>{busy ? 'ВХІД…' : <><LockKeyhole size={16}/> УВІЙТИ ДО ПАНЕЛІ</>}</button>
      <button type="button" className="adminTextButton" onClick={() => { setShowRecovery(true); setError(''); setMessage(''); }}>Забули пароль?</button>
    </form>}
    <span className="adminLoginFoot">ЗАХИЩЕНИЙ ДОСТУП · YARO</span>
  </div></div>;
}

export default function Admin() {
  const {lang,setLang}=useLanguage();
  const nav=navFor(lang);
  const statusLabels=statusLocale[lang]||statusLocale.uk;
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [section, setSection] = useState('overview');
  const [mobileNav, setMobileNav] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [serviceRows, setServiceRows] = useState([]);
  const [works, setWorks] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceForm, setServiceForm] = useState(null);
  const [workTitle, setWorkTitle] = useState('');
  const [workFile, setWorkFile] = useState(null);
  const [reviewFilter, setReviewFilter] = useState('all');

  useEffect(() => {
    if (!isSupabaseConfigured) { setAuthReady(true); return; }
    supabase.auth.getSession().then(({ data }) => {
      const current = data.session?.user;
      if (current?.app_metadata?.role === 'admin') setUser(current);
      else if (current) supabase.auth.signOut();
      setAuthReady(true);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      const current = session?.user;
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true);
      if (event === 'USER_UPDATED') setRecoveryMode(false);
      setUser(current?.app_metadata?.role === 'admin' ? current : null);
      setAuthReady(true);
    });
    return () => listener.subscription.unsubscribe();
  }, []);

  const loadData = useCallback(async () => {
    if (!user) return;
    setLoading(true); setNotice('');
    const [a, s, w, r] = await Promise.all([
      supabase.from('barber_appointments').select('*, barber_services(name, price, duration_minutes)').order('starts_at', { ascending: false }),
      supabase.from('barber_services').select('*').order('name'),
      supabase.from('barber_portfolio').select('*').order('created_at', { ascending: false }),
      supabase.from('barber_reviews').select('*').order('created_at', { ascending: false }),
    ]);
    const firstError = [a, s, w, r].find(x => x.error)?.error;
    if (firstError) setNotice(`Помилка завантаження: ${firstError.message}`);
    setAppointments(a.data || []); setServiceRows(s.data || []); setWorks(w.data || []); setReviews(r.data || []);
    setLoading(false);
  }, [user]);
  useEffect(() => { loadData(); }, [loadData]);

  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Europe/Kyiv' });
  const stats = useMemo(() => ({
    today: appointments.filter(a => a.starts_at && new Date(a.starts_at).toLocaleDateString('en-CA', { timeZone: 'Europe/Kyiv' }) === today && a.status !== 'cancelled').length,
    pending: appointments.filter(a => a.status === 'pending').length,
    confirmed: appointments.filter(a => a.status === 'confirmed').length,
    revenue: appointments.filter(a => a.status === 'completed').reduce((sum, a) => sum + Number(a.barber_services?.price || 0), 0),
  }), [appointments, today]);

  async function updateAppointment(id, status) {
    const { error } = await supabase.from('barber_appointments').update({ status }).eq('id', id);
    if (error) setNotice(error.message); else { setNotice('Статус запису оновлено.'); loadData(); }
  }
  async function saveService(event) {
    event.preventDefault();
    const row = { id: serviceForm.id.trim(), name: serviceForm.name.trim(), description: serviceForm.description.trim(), duration_minutes: Number(serviceForm.duration_minutes), price: Number(serviceForm.price), active: serviceForm.active };
    const { error } = await supabase.from('barber_services').upsert(row);
    if (error) setNotice(error.message); else { setServiceForm(null); setNotice('Послугу збережено.'); loadData(); }
  }
  async function toggleService(row) {
    const { error } = await supabase.from('barber_services').update({ active: !row.active }).eq('id', row.id);
    if (error) setNotice(error.message); else loadData();
  }
  async function uploadWork(event) {
    event.preventDefault();
    if (!workFile) { setNotice('Спочатку виберіть фотографію.'); return; }
    if (!workFile.type.startsWith('image/') || workFile.size > 6 * 1024 * 1024) { setNotice('Виберіть зображення розміром до 6 МБ.'); return; }
    const ext = workFile.name.split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('barber-portfolio').upload(path, workFile, { upsert: false, contentType: workFile.type });
    if (uploadError) { setNotice(uploadError.message); return; }
    const { data } = supabase.storage.from('barber-portfolio').getPublicUrl(path);
    const { error } = await supabase.from('barber_portfolio').insert({ title: workTitle.trim() || 'Нова робота', image_url: data.publicUrl, storage_path: path, published: true });
    if (error) { await supabase.storage.from('barber-portfolio').remove([path]); setNotice(error.message); return; }
    setWorkTitle(''); setWorkFile(null); event.target.reset(); setNotice('Фотографію опубліковано в галереї.'); loadData();
  }
  async function toggleWork(row) {
    const { error } = await supabase.from('barber_portfolio').update({ published: !row.published }).eq('id', row.id);
    if (error) setNotice(error.message); else loadData();
  }
  async function deleteWork(row) {
    if (!window.confirm('Видалити цю роботу з галереї?')) return;
    const { error } = await supabase.from('barber_portfolio').delete().eq('id', row.id);
    if (error) { setNotice(error.message); return; }
    if (row.storage_path) await supabase.storage.from('barber-portfolio').remove([row.storage_path]);
    setNotice('Роботу видалено.'); loadData();
  }
  async function updateReview(id, patch) {
    const { error } = await supabase.from('barber_reviews').update(patch).eq('id', id);
    if (error) setNotice(error.message); else loadData();
  }
  async function deleteReview(id) {
    if (!window.confirm('Видалити цей відгук без можливості відновлення?')) return;
    const { error } = await supabase.from('barber_reviews').delete().eq('id', id);
    if (error) setNotice(error.message); else loadData();
  }
  async function logout() { await supabase.auth.signOut(); setUser(null); }

  if (!isSupabaseConfigured) return <div className="adminSetup"><LockKeyhole size={35}/><p className="adminEyebrow">YARO · ADMIN SETUP</p><h1>ПІДКЛЮЧИМО <em>БАЗУ ДАНИХ.</em></h1><p>Адміністративна панель підготовлена для Supabase, але змінні VITE_SUPABASE_URL та VITE_SUPABASE_PUBLISHABLE_KEY ще не налаштовані. Створіть окремий проєкт Supabase з назвою BARBERIA та застосуйте SQL-міграції.</p></div>;
  if (!authReady) return <div className="adminLoading"><RefreshCw className="spin"/> Завантаження панелі…</div>;
  if (!user || recoveryMode) return <Login onLogin={setUser} recoveryMode={recoveryMode} onRecoveryComplete={() => setRecoveryMode(false)} lang={lang}/>;

  const filteredAppointments = appointments.filter(a => a.status !== 'cancelled' && (statusFilter === 'all' || a.status === statusFilter) && `${a.client_name} ${a.client_phone} ${a.barber_services?.name || ''}`.toLowerCase().includes(search.toLowerCase()));
  const cancelledAppointments = appointments.filter(a => a.status === 'cancelled' && `${a.client_name} ${a.client_phone} ${a.barber_services?.name || ''}`.toLowerCase().includes(search.toLowerCase()));
  const visibleReviews = reviews.filter(r => reviewFilter === 'all' || r.status === reviewFilter);
  const currentTitle = nav.find(n => n.id === section)?.label || 'Огляд';

  return <div className="adminShell">
    <aside className={`adminSidebar ${mobileNav ? 'isOpen' : ''}`}>
      <a className="adminBrand" href={`${import.meta.env.BASE_URL}#/`}><img src={`${import.meta.env.BASE_URL}images/yaro-logo.webp`}/><span>YARO<small>BARBERIA ADMIN</small></span></a>
      <div className="adminNavLabel">{tExtra("РОБОЧИЙ ПРОСТІР",lang)}</div>
      <nav>{nav.map(item => <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => { setSection(item.id); setMobileNav(false); }}><item.icon size={17}/>{item.label}{item.id === 'appointments' && stats.pending > 0 && <b>{stats.pending}</b>}</button>)}</nav>
      <div className="adminSideBottom"><div className="adminUser"><span className="adminUserAvatar">Y</span><div><strong>YARO MASTER</strong><small>{user.email}</small></div></div><button className="adminLogout" onClick={logout}><LogOut size={16}/> {t("Вийти",lang)}</button><a href={`${import.meta.env.BASE_URL}#/`} className="backSite">← {t("Повернутися на сайт",lang)}</a></div>
    </aside>
    <main className="adminMain">
      <header className="adminTopbar"><div className="adminLangSwitch" role="group" aria-label="Language"><button aria-pressed={lang==='uk'} onClick={()=>setLang('uk')}>🇺🇦 UA</button><button aria-pressed={lang==='ru'} onClick={()=>setLang('ru')}>🇷🇺 RU</button><button aria-pressed={lang==='es'} onClick={()=>setLang('es')}>🇪🇸 ES</button><button aria-pressed={lang==='en'} onClick={()=>setLang('en')}>🇬🇧 EN</button></div><button className="adminMobileMenu" onClick={() => setMobileNav(v => !v)}><Menu/></button><div><span className="adminEyebrow">YARO BARBERIA / CONTROL</span><h1>{currentTitle}</h1></div><div className="adminTopActions"><span className="adminLive"><i/> {tExtra("СИСТЕМА АКТИВНА",lang)}</span><button onClick={loadData} title={tExtra("Оновити дані",lang)}><RefreshCw size={17}/></button></div></header>
      {notice && <div className="adminNotice"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15}/></button></div>}
      {loading && <div className="adminLoading small"><RefreshCw className="spin"/> Оновлення даних…</div>}
      {section === 'overview' && <section className="adminContent"><div className="adminWelcome"><div><p className="adminEyebrow">{panelLocale[lang] || panelLocale.uk}</p><h2>Вітаємо, <em>YARO.</em></h2><p>{tExtra("Ось що відбувається сьогодні у вашому барбершопі.",lang)}</p></div><div className="welcomeDate">{new Date().toLocaleDateString('uk-UA', { dateStyle: 'full' })}</div></div>
        <div className="adminStats"><Stat icon={CalendarDays} label="Записи сьогодні" value={stats.today}/><Stat icon={Clock3} label="Очікують підтвердження" value={stats.pending}/><Stat icon={Check} label="Підтверджено" value={stats.confirmed}/><Stat icon={Star} label="Дохід від виконаних послуг" value={money(stats.revenue)}/></div>
        <div className="adminPanel"><div className="adminPanelHead"><div><p className="adminEyebrow">ОСТАННЯ АКТИВНІСТЬ</p><h3>{t("ОСТАННІ ЗАПИСИ",lang)}</h3></div><button className="adminTextButton" onClick={() => setSection('appointments')}>{tExtra("Усі записи ↗",lang)}</button></div><AppointmentTable rows={appointments.filter(a => a.status !== 'cancelled').slice(0, 6)} onStatus={updateAppointment} statusLabels={statusLabels} lang={lang}/></div>
        <div className="adminQuickGrid"><Quick icon={Scissors} title="Послуги" text={`${serviceRows.length} послуг у каталозі`} onClick={() => setSection('services')}/><Quick icon={Images} title="Галерея" text={`${works.filter(w => w.published).length} опублікованих робіт`} onClick={() => setSection('portfolio')}/><Quick icon={Star} title="Відгуки" text={`${reviews.filter(r => r.status === 'pending').length} очікують модерації`} onClick={() => setSection('reviews')}/></div>
      </section>}
      {section === 'appointments' && <section className="adminContent"><div className="adminToolbar"><div className="adminSearch"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("Пошук за ім’ям, телефоном або послугою…",lang)}/></div><select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="all">{tExtra("Усі статуси",lang)}</option>{['pending','confirmed','completed','cancelled'].map(s => <option value={s} key={s}>{statusLabels[s]}</option>)}</select></div><div className="adminPanel"><div className="adminPanelHead"><div><p className="adminEyebrow">{tExtra("КЕРУВАННЯ ЗАПИСАМИ",lang)}</p><h3>ЗАПИСИ КЛІЄНТІВ <span className="adminCount">{filteredAppointments.length}</span></h3></div></div><AppointmentTable rows={filteredAppointments} onStatus={updateAppointment} statusLabels={statusLabels}/></div><div className="adminPanel" style={{marginTop:24}}><div className="adminPanelHead"><div><p className="adminEyebrow">{tExtra("АРХІВ",lang)}</p><h3>СКАСОВАНІ ЗАПИСИ <span className="adminCount">{cancelledAppointments.length}</span></h3></div></div><AppointmentTable rows={cancelledAppointments} onStatus={updateAppointment}/></div></section>}
      {section === 'services' && <section className="adminContent"><div className="adminPanel"><div className="adminPanelHead"><div><p className="adminEyebrow">{t("КАТАЛОГ ПОСЛУГ",lang)}</p><h3>{t("ПОСЛУГИ ТА ВАРТІСТЬ",lang)}</h3></div><button className="adminGoldButton" onClick={() => setServiceForm({ id: '', name: '', description: '', duration_minutes: 30, price: 20, active: true })}><Plus size={15}/> ДОДАТИ ПОСЛУГУ</button></div><div className="adminServiceList">{serviceRows.map(s => <div className="adminServiceRow" key={s.id}><div className="adminServiceIcon"><Scissors size={18}/></div><div className="adminServiceInfo"><strong>{s.name}</strong><small>{s.description || 'Послуга YARO'} · {s.duration_minutes} min</small></div><strong className="adminServicePrice">{money(s.price)}</strong><span className={`adminStatus ${s.active ? 'published' : 'hidden'}`}>{s.active ? 'Активна' : 'Приховано'}</span><button className="adminIconButton" onClick={() => setServiceForm({ ...s })}>{tExtra("Редагувати",lang)}</button><button className="adminIconButton" onClick={() => toggleService(s)}>{s.active ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div>)}</div></div>
        {serviceForm && <div className="adminModalBackdrop" onClick={() => setServiceForm(null)}><form className="adminModal" onSubmit={saveService} onClick={e => e.stopPropagation()}><button type="button" className="adminModalClose" onClick={() => setServiceForm(null)}><X/></button><p className="adminEyebrow">РЕДАГУВАННЯ ПОСЛУГИ</p><h3>{serviceRows.some(s => s.id === serviceForm.id) ? 'РЕДАГУВАТИ ПОСЛУГУ' : 'НОВА ПОСЛУГА'}</h3><label>{tExtra("Системний ID",lang)}<input value={serviceForm.id} disabled={serviceRows.some(s => s.id === serviceForm.id)} onChange={e => setServiceForm({ ...serviceForm, id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} required/></label><label>{t("Назва",lang)}<input value={serviceForm.name} onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })} required/></label><label>{t("Опис",lang)}<textarea value={serviceForm.description || ''} onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })}/></label><div className="adminFormCols"><label>{tExtra("Ціна (€)",lang)}<input type="number" min="0" step="0.5" value={serviceForm.price} onChange={e => setServiceForm({ ...serviceForm, price: e.target.value })} required/></label><label>{tExtra("Тривалість (хв)",lang)}<input type="number" min="5" max="240" step="5" value={serviceForm.duration_minutes} onChange={e => setServiceForm({ ...serviceForm, duration_minutes: e.target.value })} required/></label></div><label className="adminCheck"><input type="checkbox" checked={serviceForm.active} onChange={e => setServiceForm({ ...serviceForm, active: e.target.checked })}/> Послуга доступна на сайті</label><button className="adminPrimary">{t("ЗБЕРЕГТИ ПОСЛУГУ",lang)}</button></form></div>}
      </section>}
      {section === 'portfolio' && <section className="adminContent"><div className="adminPanel"><div className="adminPanelHead"><div><p className="adminEyebrow">{tExtra("ПОРТФОЛІО МАЙСТРА",lang)}</p><h3>{t("ГАЛЕРЕЯ РОБІТ",lang)}</h3></div><span className="adminCount">{works.length} фото</span></div><form className="adminUploadForm" onSubmit={uploadWork}><label className="adminFilePick"><Upload size={20}/><span>{workFile ? workFile.name : 'ОБРАТИ ФОТОГРАФІЮ'}</span><small>JPG, PNG, WEBP · до 6 МБ</small><input type="file" accept="image/*" onChange={e => setWorkFile(e.target.files?.[0] || null)} required/></label><input value={workTitle} onChange={e => setWorkTitle(e.target.value)} placeholder={t("Пошук за ім’ям, телефоном або послугою…",lang)}/><button className="adminGoldButton"><Plus size={15}/> ЗАВАНТАЖИТИ</button></form><div className="adminWorkGrid">{works.map(w => <article className="adminWorkCard" key={w.id}><img src={w.image_url} alt={w.title}/><div><strong>{w.title}</strong><span className={`adminStatus ${w.published ? 'published' : 'hidden'}`}>{w.published ? 'Опубліковано' : 'Приховано'}</span></div><footer><button onClick={() => toggleWork(w)}>{w.published ? <><EyeOff size={14}/> Приховати</> : <><Eye size={14}/> Опублікувати</>}</button><button className="danger" onClick={() => deleteWork(w)}><Trash2 size={14}/> Видалити</button></footer></article>)}</div>{works.length === 0 && <p className="adminEmpty">{tExtra("Галерея поки порожня. Додайте першу роботу.",lang)}</p>}</div></section>}
      {section === 'reviews' && <section className="adminContent"><div className="adminToolbar"><select value={reviewFilter} onChange={e => setReviewFilter(e.target.value)}><option value="all">{tExtra("Усі відгуки",lang)}</option><option value="pending">{tExtra("Очікують модерації",lang)}</option><option value="published">{tExtra("Опубліковані",lang)}</option><option value="hidden">{tExtra("Приховані",lang)}</option></select></div><div className="adminReviewList">{visibleReviews.map(r => <article className="adminReviewCard" key={r.id}><div className="adminReviewHead"><div><strong>{r.client_name}</strong><small>{dateTime(r.created_at,lang)}</small></div><span className={`adminStatus ${r.status}`}>{statusLabels[r.status] || r.status}</span></div><div className="adminStars">{'★'.repeat(r.rating || 5)}<span>{'★'.repeat(5-(r.rating || 5))}</span></div><p>{r.message}</p><footer>{r.status !== 'published' && <button onClick={() => updateReview(r.id, { status: 'published' })}><Check size={14}/> Опублікувати</button>}{r.status === 'published' && <button onClick={() => updateReview(r.id, { status: 'hidden' })}><EyeOff size={14}/> Приховати</button>}{r.status !== 'pending' && <button onClick={() => updateReview(r.id, { status: 'pending' })}>{tExtra("Повернути на модерацію",lang)}</button>}<button className="danger" onClick={() => deleteReview(r.id)}><Trash2 size={14}/> Видалити</button></footer></article>)}{visibleReviews.length === 0 && <p className="adminEmpty">У цій категорії відгуків немає.</p>}</div></section>}
      {section === 'settings' && <section className="adminContent"><div className="adminPanel adminSchedule"><p className="adminEyebrow">{t("ГРАФІК РОБОТИ",lang)}</p><h3>{t("ГРАФІК YARO",lang)}</h3><div className="scheduleLine"><span>{tExtra("Понеділок – П’ятниця",lang)}</span><strong>09:00 – 19:00</strong></div><div className="scheduleLine"><span>{tExtra("Субота",lang)}</span><strong className="mutedValue">{t("Вихідний",lang)}</strong></div><div className="scheduleLine"><span>{tExtra("Неділя",lang)}</span><strong className="mutedValue">{t("Вихідний",lang)}</strong></div><div className="scheduleLine"><span>{t("Крок між записами",lang)}</span><strong>{tExtra("30 хвилин",lang)}</strong></div><p className="adminHint">Поточний графік відповідає налаштуванням форми онлайн-запису. Редагування графіка та винятків (відпустка, додаткові вихідні) буде додано в окремому календарному модулі.</p></div></section>}
    </main>
  </div>;
}

function Stat({ icon: Icon, label, value }) { return <div className="adminStat"><span><Icon size={19}/></span><small>{label}</small><strong>{value}</strong></div>; }
function Quick({ icon: Icon, title, text, onClick }) { return <button className="adminQuick" onClick={onClick}><Icon size={20}/><strong>{title}</strong><span>{text}</span><b>↗</b></button>; }
function AppointmentTable({ rows, onStatus, statusLabels, lang="uk" }) { return <div className="adminTableWrap"><table className="adminTable"><thead><tr><th>{tExtra("КЛІЄНТ",lang)}</th><th>{tExtra("ПОСЛУГА",lang)}</th><th>{tExtra("ДАТА / ЧАС",lang)}</th><th>{tExtra("СТАТУС",lang)}</th><th>{tExtra("ДІЇ",lang)}</th></tr></thead><tbody>{rows.map(a => <tr key={a.id}><td><strong>{a.client_name}</strong><small><Phone size={11}/> {a.client_phone}</small></td><td>{a.barber_services?.name || a.service_id}</td><td>{dateTime(a.starts_at,lang)}</td><td><span className={`adminStatus ${a.status}`}>{statusLabels[a.status] || a.status}</span></td><td><select aria-label="Змінити статус запису" value={a.status} onChange={e => onStatus(a.id, e.target.value)}><option value="pending">Очікує підтвердження</option><option value="confirmed">{tExtra("Підтверджено",lang)}</option><option value="completed">Виконано</option><option value="cancelled">Скасовано</option></select></td></tr>)}</tbody></table>{rows.length === 0 && <p className="adminEmpty">{tExtra("Записів поки немає.",lang)}</p>}</div>; }
