import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Clock3, Scissors, UserRound, RefreshCw, KeyRound, Copy, LogOut } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import PageIntro from '../components/PageIntro';
import { useLanguage } from '../i18n/Language';
import PushNotifications from '../components/PushNotifications';

const copy={
 uk:{title:'МІЙ КАБІНЕТ',desc:'Твої записи та нагадування про візити.',upcoming:'МАЙБУТНІ ВІЗИТИ',past:'НЕЩОДАВНІ ВІЗИТИ',empty:'Записів поки немає.',loading:'Завантаження…',future:'МАЙБУТНЄ',completed:'МИНУЛЕ',expires:'Запис зникне з кабінету через 3 дні після завершення.',error:'Не вдалося завантажити записи. Спробуй ще раз.',guest:'ОСОБИСТИЙ КАБІНЕТ',identifier:'Номер телефону або електронна пошта',password:'Пароль або код доступу',note:'Увійди за номером телефону та кодом доступу або за електронною поштою й паролем. Не передавай пароль чи код іншим.',refresh:'ОНОВИТИ',phone:'Номер телефону',code:'Код доступу',login:'УВІЙТИ',loginTitle:'ВХІД ДО КАБІНЕТУ',loginError:'Неправильний номер або пароль.',forgot:'ЗАБУЛИ ПАРОЛЬ?',resetSent:'Лист для відновлення пароля надіслано на вашу пошту. Перевірте вхідні та спам.',resetError:'Не вдалося надіслати лист для відновлення. Перевірте адресу та налаштування пошти.',newPassword:'Новий пароль',confirmPassword:'Підтвердіть новий пароль',savePassword:'ЗБЕРЕГТИ НОВИЙ ПАРОЛЬ',passwordMismatch:'Паролі не збігаються або надто короткі (мінімум 8 символів).',passwordUpdated:'Пароль успішно змінено. Тепер увійдіть у кабінет.',access:'КОД ДЛЯ ІНШИХ ПРИСТРОЇВ',generate:'СТВОРИТИ НОВИЙ КОД',save:'Збережи код — повторно показати старий код неможливо.',copy:'КОПІЮВАТИ',copied:'Скопійовано',logout:'ВИЙТИ',codeError:'Не вдалося змінити код. Спробуй ще раз.',noPhone:'У профілі немає номера телефону.'},
 ru:{title:'МОЙ КАБИНЕТ',desc:'Твои записи и напоминания о визитах.',upcoming:'БУДУЩИЕ ВИЗИТЫ',past:'НЕДАВНИЕ ВИЗИТЫ',empty:'Записей пока нет.',loading:'Загрузка…',future:'БУДУЩЕЕ',completed:'ПРОШЛОЕ',expires:'Запись исчезнет из кабинета через 3 дня после завершения.',error:'Не удалось загрузить записи.',guest:'ЛИЧНЫЙ КАБИНЕТ',identifier:'Номер телефона или электронная почта',password:'Пароль или код доступа',note:'Войди по номеру телефона и коду доступа или по электронной почте и паролю. Не сообщай пароль или код другим.',refresh:'ОБНОВИТЬ',phone:'Номер телефона',code:'Код доступа',login:'ВОЙТИ',loginTitle:'ВХОД В КАБИНЕТ',loginError:'Неверный номер или пароль.',forgot:'ЗАБЫЛИ ПАРОЛЬ?',resetSent:'Письмо для восстановления пароля отправлено. Проверьте входящие и спам.',resetError:'Не удалось отправить письмо. Проверьте адрес и настройки почты.',newPassword:'Новый пароль',confirmPassword:'Подтвердите новый пароль',savePassword:'СОХРАНИТЬ НОВЫЙ ПАРОЛЬ',passwordMismatch:'Пароли не совпадают или слишком короткие (минимум 8 символов).',passwordUpdated:'Пароль успешно изменён. Теперь войдите в кабинет.',access:'КОД ДЛЯ ДРУГИХ УСТРОЙСТВ',generate:'СОЗДАТЬ НОВЫЙ КОД',save:'Сохрани код — старый код нельзя будет показать повторно.',copy:'КОПИРОВАТЬ',copied:'Скопировано',logout:'ВЫЙТИ',codeError:'Не удалось изменить код.',noPhone:'В профиле нет номера телефона.'},
 es:{title:'MI CUENTA',desc:'Tus citas y recordatorios de visitas.',upcoming:'PRÓXIMAS CITAS',past:'CITAS RECIENTES',empty:'Todavía no hay citas.',loading:'Cargando…',future:'PRÓXIMA',completed:'ANTERIOR',expires:'La cita desaparecerá de tu cuenta 3 días después de finalizar.',error:'No se pudieron cargar las citas.',guest:'MI CUENTA',identifier:'Teléfono o correo electrónico',password:'Contraseña o código de acceso',note:'Entra con tu teléfono y código de acceso, o con tu correo electrónico y contraseña. No compartas tus credenciales.',refresh:'ACTUALIZAR',phone:'Teléfono',code:'Código de acceso',login:'ENTRAR',loginTitle:'ENTRAR EN MI CUENTA',loginError:'Número o contraseña incorrectos.',forgot:'¿OLVIDASTE TU CONTRASEÑA?',resetSent:'Hemos enviado un correo para restablecer la contraseña. Revisa también el spam.',resetError:'No se pudo enviar el correo. Comprueba la dirección y la configuración.',newPassword:'Nueva contraseña',confirmPassword:'Confirma la contraseña',savePassword:'GUARDAR NUEVA CONTRASEÑA',passwordMismatch:'Las contraseñas no coinciden o son demasiado cortas (mínimo 8 caracteres).',passwordUpdated:'Contraseña actualizada. Ahora inicia sesión.',access:'CÓDIGO PARA OTROS DISPOSITIVOS',generate:'GENERAR CÓDIGO NUEVO',save:'Guarda el código; no se puede volver a mostrar el anterior.',copy:'COPIAR',copied:'Copiado',logout:'SALIR',codeError:'No se pudo cambiar el código.',noPhone:'No hay teléfono en el perfil.'},
 en:{title:'MY ACCOUNT',desc:'Your appointments and visit reminders.',upcoming:'UPCOMING VISITS',past:'RECENT VISITS',empty:'No appointments yet.',loading:'Loading…',future:'UPCOMING',completed:'PAST',expires:'This appointment disappears from your account 3 days after it ends.',error:'Could not load appointments.',guest:'MY ACCOUNT',identifier:'Phone number or email address',password:'Password or access code',note:'Sign in with your phone number and access code, or with your email address and password. Keep your credentials private.',refresh:'REFRESH',phone:'Phone number',code:'Access code',login:'SIGN IN',loginTitle:'SIGN IN TO YOUR ACCOUNT',loginError:'Incorrect phone number or password.',forgot:'FORGOT PASSWORD?',resetSent:'A password reset email has been sent. Check your inbox and spam folder.',resetError:'Could not send the reset email. Check the address and email settings.',newPassword:'New password',confirmPassword:'Confirm new password',savePassword:'SAVE NEW PASSWORD',passwordMismatch:'Passwords do not match or are too short (minimum 8 characters).',passwordUpdated:'Password updated. You can now sign in.',access:'CODE FOR OTHER DEVICES',generate:'GENERATE NEW CODE',save:'Save the code; the previous code cannot be shown again.',copy:'COPY',copied:'Copied',logout:'SIGN OUT',codeError:'Could not change the access code.',noPhone:'No phone number is attached to this profile.'}
};
const dateTime=(iso,lang)=>new Intl.DateTimeFormat(lang==='uk'?'uk-UA':lang==='ru'?'ru-RU':lang==='en'?'en-GB':'es-ES',{timeZone:'Europe/Kyiv',day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(iso));
const ACCESS_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function createAccessCode(){const bytes=new Uint8Array(20);crypto.getRandomValues(bytes);return [...bytes].map(x=>ACCESS_ALPHABET[x%ACCESS_ALPHABET.length]).join('');}
function normalizePhone(value){const raw=String(value||'').trim(),digits=raw.replace(/\D/g,'');let result='';if(raw.startsWith('+'))result='+'+digits;else if(raw.startsWith('00'))result='+'+digits.slice(2);else if(digits.startsWith('380'))result='+'+digits;else if(digits.startsWith('0'))result='+38'+digits.slice(1);else throw new Error('Use country prefix, e.g. +380501234567');if(!/^\+[1-9]\d{7,14}$/.test(result))throw new Error('Invalid phone number');return result;}

export default function Account(){
 const {lang}=useLanguage(),t=copy[lang]||copy.es;
 const [user,setUser]=useState(null),[busy,setBusy]=useState(true),[loading,setLoading]=useState(false),[error,setError]=useState(''),[appointments,setAppointments]=useState([]);
 const [loginPhone,setLoginPhone]=useState(''),[loginCode,setLoginCode]=useState(''),[loginBusy,setLoginBusy]=useState(false),[resetSent,setResetSent]=useState(false),[resetBusy,setResetBusy]=useState(false),[recoveryMode,setRecoveryMode]=useState(new URLSearchParams(window.location.search).get('password-recovery')==='1'),[newPassword,setNewPassword]=useState(''),[confirmPassword,setConfirmPassword]=useState(''),[accessCode,setAccessCode]=useState(''),[codeBusy,setCodeBusy]=useState(false),[copied,setCopied]=useState(false);
 const loadAppointments=useCallback(async(currentUser)=>{
  if(!currentUser){setAppointments([]);return;}
  setLoading(true);
  try{
   const {data,error:e}=await supabase.from('barber_appointments').select('id,service_id,client_name,starts_at,ends_at,status').eq('user_id',currentUser.id).order('starts_at',{ascending:true});
   if(e)throw e;
   const rows=data||[],ids=[...new Set(rows.map(x=>x.service_id))];let serviceMap={};
   if(ids.length){const {data:services,error:se}=await supabase.from('barber_services').select('id,name,duration_minutes,price').in('id',ids);if(se)throw se;serviceMap=Object.fromEntries((services||[]).map(x=>[x.id,x]));}
   const now=Date.now(),threeDays=3*24*60*60*1000;
   setAppointments(rows.filter(x=>x.status!=='cancelled'&&new Date(x.ends_at).getTime()+threeDays>now).map(x=>({...x,service:serviceMap[x.service_id]})));
   setError('');
  }catch(e){console.error('BARBERIA account load error:',e);setError(t.error);}
  finally{setLoading(false);}
 },[t.error]);
 useEffect(()=>{
  if(!isSupabaseConfigured){setBusy(false);return;}
  let alive=true;
  async function init(){
   try{
    const {data,error:e}=await supabase.auth.getSession();if(e)throw e;
    let current=data.session?.user||null;
    if(current?.is_anonymous){await supabase.auth.signOut();current=null;}
    if(alive){setUser(current);if(current?.phone)setLoginPhone(current.phone);setAccessCode(current?.phone?sessionStorage.getItem('barberia-access-code:'+current.phone)||'':'');}
   }catch(e){console.error('BARBERIA account session error:',e);if(alive)setError(e.message||t.error);}
   finally{if(alive)setBusy(false);}
  }
  init();
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(alive){const current=session?.user&&!session.user.is_anonymous?session.user:null;setUser(current);if(current?.phone)setLoginPhone(current.phone);}});
  return()=>{alive=false;subscription.unsubscribe();};
 },[t.error]);
 useEffect(()=>{if(user)loadAppointments(user);else setAppointments([]);},[user,loadAppointments]);
 async function login(e){
  e.preventDefault();setError('');setLoginBusy(true);
  try{
   const identifier=loginPhone.trim();
   const isEmail=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(identifier);
   let credentials;
   if(isEmail){credentials={email:identifier.toLowerCase(),password:loginCode};}
   else {const phone=normalizePhone(identifier),code=loginCode.trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{20}$/.test(code))throw new Error(t.loginError);credentials={phone,password:code};}
   const {data,error:e}=await supabase.auth.signInWithPassword(credentials);if(e)throw e;
   if(!data.user||data.user.is_anonymous)throw new Error(t.loginError);
   setUser(data.user);setLoginPhone(data.user.phone||data.user.email||identifier);setLoginCode('');setAccessCode(data.user.phone?sessionStorage.getItem('barberia-access-code:'+data.user.phone)||'':'');
  }catch(e){console.error('BARBERIA account login error:',e);setError(t.loginError);}
  finally{setLoginBusy(false);}
 }
 async function sendPasswordReset(){
  setError('');setResetSent(false);setResetBusy(true);
  try{
   const email=loginPhone.trim().toLowerCase();
   if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))throw new Error('email');
   const redirectTo=`${window.location.origin}${window.location.pathname}?password-recovery=1`;
   const {error:e}=await supabase.auth.resetPasswordForEmail(email,{redirectTo});if(e)throw e;
   setResetSent(true);
  }catch(e){console.error('BARBERIA password reset request:',e);setError(t.resetError);}
  finally{setResetBusy(false);}
 }
 async function saveNewPassword(e){
  e.preventDefault();setError('');
  if(newPassword.length<8||newPassword!==confirmPassword){setError(t.passwordMismatch);return;}
  setLoginBusy(true);
  try{
   const {error:e}=await supabase.auth.updateUser({password:newPassword});if(e)throw e;
   await supabase.auth.signOut();
   window.history.replaceState({},document.title,window.location.pathname);
   setRecoveryMode(false);setUser(null);setNewPassword('');setConfirmPassword('');setLoginCode('');setError(t.passwordUpdated);
  }catch(e){console.error('BARBERIA password update:',e);setError(e.message||t.resetError);}
  finally{setLoginBusy(false);}
 }
 async function regenerateCode(){
  setError('');setCodeBusy(true);
  try{if(!user?.phone)throw new Error(t.noPhone);const next=createAccessCode();const {error:e}=await supabase.auth.updateUser({password:next});if(e)throw e;sessionStorage.setItem('barberia-access-code:'+user.phone,next);setAccessCode(next);}
  catch(e){console.error('BARBERIA access code update error:',e);setError(t.codeError);}
  finally{setCodeBusy(false);}
 }
 async function logout(){await supabase.auth.signOut();setUser(null);setAppointments([]);setAccessCode('');}
 async function copyCode(){if(!accessCode)return;try{await navigator.clipboard.writeText(accessCode);setCopied(true);setTimeout(()=>setCopied(false),1800);}catch{setError(t.codeError);}}
 const emailEntered=/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginPhone.trim());
 const now=Date.now(),future=appointments.filter(x=>new Date(x.starts_at).getTime()>=now&&['confirmed','pending'].includes(x.status)),past=appointments.filter(x=>new Date(x.ends_at).getTime()<now&&['confirmed','completed'].includes(x.status));
 const card=(item,isPast)=><article className={'accountAppointment '+(isPast?'accountPast':'accountFuture')} key={item.id}><div className="accountAppointmentTop"><span className="accountState">{isPast?t.completed:t.future}</span><strong>{dateTime(item.starts_at,lang)}</strong></div><h3><Scissors size={16}/> {item.service?.name||item.service_id}</h3><p><Clock3 size={14}/> {dateTime(item.starts_at,lang).split(', ').slice(-1)[0]} – {dateTime(item.ends_at,lang).split(', ').slice(-1)[0]}</p>{item.service?.price!=null&&<small>{item.service.price} €</small>}</article>;
 return <><PageIntro eyebrow="YARO / CLIENT AREA" title={t.title} accent="YARO." description={t.desc}/><section className="section accountSection"><div className="accountPanel">
  {recoveryMode?<form className="accountLogin" onSubmit={saveNewPassword}><UserRound size={28}/><h2>{t.newPassword}</h2><label>{t.newPassword}<input className="field" type="password" autoComplete="new-password" minLength={8} value={newPassword} onChange={e=>setNewPassword(e.target.value)} required/></label><label>{t.confirmPassword}<input className="field" type="password" autoComplete="new-password" minLength={8} value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)} required/></label>{error&&<p className={error===t.passwordUpdated?'accountNote':'formError'}>{error}</p>}<button className="btn goldBtn" disabled={loginBusy}>{loginBusy?t.loading:t.savePassword}</button></form>:busy?<p className="hint">{t.loading}</p>:!isSupabaseConfigured?<p className="formError">Supabase не налаштовано.</p>:!user?<form className="accountLogin" onSubmit={login}><UserRound size={28}/><h2>{t.loginTitle}</h2><p className="accountNote">{t.note}</p><label>{t.identifier}<input className="field" type="text" autoComplete="username" placeholder="+380501234567 або name@example.com" value={loginPhone} onChange={e=>setLoginPhone(e.target.value)} required/></label><label>{t.password}<input className="field" type="password" autoComplete="current-password" placeholder="••••••••••••••••••••" value={loginCode} onChange={e=>setLoginCode(e.target.value)} required/></label>{error&&<p className="formError">{error}</p>}{resetSent&&<p className="accountNote">{t.resetSent}</p>}{emailEntered&&<button type="button" className="accountRefresh" onClick={sendPasswordReset} disabled={resetBusy}>{resetBusy?t.loading:t.forgot}</button>}<button className="btn goldBtn" disabled={loginBusy}>{loginBusy?t.loading:t.login}</button></form>:<><div className="accountWelcome"><div><small>{t.guest}</small><h2>{t.title}</h2><p>{user.phone||user.email||t.noPhone}</p>{user.phone&&user.email&&<p className="accountNote">{user.email}</p>}</div><button className="accountRefresh" onClick={logout}><LogOut size={14}/>{t.logout}</button></div><p className="accountNote">{t.note}</p><PushNotifications userId={user.id} lang={lang}/>{user.phone&&<div className="accountAccessCode"><small><KeyRound size={13}/> {t.access}</small>{accessCode?<><strong>{accessCode}</strong><button className="accountRefresh" onClick={copyCode}><Copy size={14}/>{copied?t.copied:t.copy}</button></>:<p>{t.save}</p>}<button className="btn goldBtn" onClick={regenerateCode} disabled={codeBusy}><RefreshCw size={14}/>{codeBusy?t.loading:t.generate}</button><p className="accountNote">{t.save}</p></div>}{error&&<p className="formError">{error}</p>}<div className="accountGroup"><h3><CalendarDays size={17}/>{t.upcoming}</h3>{future.length?future.map(x=>card(x,false)):<p className="accountEmpty">{t.empty}</p>}</div><div className="accountGroup"><h3><Clock3 size={17}/>{t.past}</h3>{past.length?past.map(x=>card(x,true)):<p className="accountEmpty">{t.empty}</p>}<p className="accountNote">{t.expires}</p></div><button className="accountRefresh" onClick={()=>loadAppointments(user)} disabled={loading}><RefreshCw size={14}/>{loading?t.loading:t.refresh}</button></>}
 </div></section></>;
}
