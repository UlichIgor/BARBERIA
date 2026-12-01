import { useCallback, useEffect, useState } from 'react';
import { LogOut, CalendarDays, Clock3, Scissors, UserRound, RefreshCw } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import PageIntro from '../components/PageIntro';
import { useLanguage } from '../i18n/Language';

const copy={
 uk:{title:'МІЙ КАБІНЕТ',desc:'Твої записи та нагадування про візити.',phone:'Номер телефону',send:'НАДІСЛАТИ SMS-КОД',code:'Код із SMS',verify:'ПІДТВЕРДИТИ ТА УВІЙТИ',upcoming:'МАЙБУТНІ ВІЗИТИ',past:'НЕЩОДАВНІ ВІЗИТИ',empty:'Записів поки немає.',login:'Увійди за номером телефону, щоб переглянути свої записи.',logout:'ВИЙТИ',loading:'Завантаження…',future:'МАЙБУТНЄ',completed:'МИНУЛЕ',expires:'Запис зникне з кабінету через 3 дні після завершення.',error:'Не вдалося завантажити записи. Спробуй ще раз.',badPhone:'Вкажи номер у міжнародному форматі, наприклад +380501234567.',sent:'SMS-код надіслано.',badCode:'Перевір SMS-код і спробуй ще раз.'},
 ru:{title:'МОЙ КАБИНЕТ',desc:'Твои записи и напоминания о визитах.',phone:'Номер телефона',send:'ОТПРАВИТЬ SMS-КОД',code:'Код из SMS',verify:'ПОДТВЕРДИТЬ И ВОЙТИ',upcoming:'БУДУЩИЕ ВИЗИТЫ',past:'НЕДАВНИЕ ВИЗИТЫ',empty:'Записей пока нет.',login:'Войди по номеру телефона, чтобы посмотреть свои записи.',logout:'ВЫЙТИ',loading:'Загрузка…',future:'БУДУЩЕЕ',completed:'ПРОШЛОЕ',expires:'Запись исчезнет из кабинета через 3 дня после завершения.',error:'Не удалось загрузить записи. Попробуй ещё раз.',badPhone:'Укажи номер в международном формате, например +380501234567.',sent:'SMS-код отправлен.',badCode:'Проверь SMS-код и попробуй ещё раз.'},
 es:{title:'MI CUENTA',desc:'Tus citas y recordatorios de visitas.',phone:'Número de teléfono',send:'ENVIAR CÓDIGO SMS',code:'Código SMS',verify:'VERIFICAR E INICIAR SESIÓN',upcoming:'PRÓXIMAS CITAS',past:'CITAS RECIENTES',empty:'Todavía no hay citas.',login:'Inicia sesión con tu teléfono para ver tus citas.',logout:'CERRAR SESIÓN',loading:'Cargando…',future:'PRÓXIMA',completed:'ANTERIOR',expires:'La cita desaparecerá de tu cuenta 3 días después de finalizar.',error:'No se pudieron cargar las citas. Inténtalo de nuevo.',badPhone:'Introduce el número con prefijo internacional, por ejemplo +34643193190.',sent:'Código SMS enviado.',badCode:'Comprueba el código SMS e inténtalo de nuevo.'},
 en:{title:'MY ACCOUNT',desc:'Your appointments and visit reminders.',phone:'Phone number',send:'SEND SMS CODE',code:'SMS code',verify:'VERIFY & SIGN IN',upcoming:'UPCOMING VISITS',past:'RECENT VISITS',empty:'No appointments yet.',login:'Sign in with your phone number to view your appointments.',logout:'SIGN OUT',loading:'Loading…',future:'UPCOMING',completed:'PAST',expires:'This appointment disappears from your account 3 days after it ends.',error:'Could not load appointments. Please try again.',badPhone:'Enter a phone number with country code, e.g. +34643193190.',sent:'SMS code sent.',badCode:'Check the SMS code and try again.'}
};
function phoneE164(value){const raw=String(value||'').trim(),digits=raw.replace(/\D/g,'');if(raw.startsWith('+'))return '+'+digits;if(raw.startsWith('00'))return '+'+digits.slice(2);if(digits.startsWith('380'))return '+'+digits;if(digits.startsWith('0'))return '+38'+digits.slice(1);if(digits.length===9)return '+34'+digits;throw new Error('phone');}
const dateTime=(iso,lang)=>new Intl.DateTimeFormat(lang==='uk'?'uk-UA':lang==='ru'?'ru-RU':lang==='en'?'en-GB':'es-ES',{timeZone:'Europe/Kyiv',day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(iso));

export default function Account(){
 const {lang}=useLanguage(),t=copy[lang]||copy.es;
 const [user,setUser]=useState(null),[phone,setPhone]=useState(''),[code,setCode]=useState(''),[otpSent,setOtpSent]=useState(false),[busy,setBusy]=useState(true),[loading,setLoading]=useState(false),[error,setError]=useState(''),[appointments,setAppointments]=useState([]);
 const loadAppointments=useCallback(async(currentUser)=>{
  if(!currentUser){setAppointments([]);return;}
  setLoading(true);
  try{
   const {error:claimError}=await supabase.rpc('claim_my_appointments');if(claimError)console.warn('BARBERIA legacy appointment linking:',claimError.message);
   const {data,error:e}=await supabase.from('barber_appointments').select('id,service_id,client_name,starts_at,ends_at,status').eq('user_id',currentUser.id).order('starts_at',{ascending:true});
   if(e)throw e;
   const rows=data||[],ids=[...new Set(rows.map(x=>x.service_id))];
   let serviceMap={};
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
  supabase.auth.getSession().then(({data})=>{if(alive){setUser(data.session?.user||null);setBusy(false);if(data.session?.user)loadAppointments(data.session.user);}});
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(alive){const next=session?.user||null;setUser(next);if(next)loadAppointments(next);else setAppointments([]);}});
  return()=>{alive=false;subscription.unsubscribe();};
 },[loadAppointments]);
 async function requestCode(e){e.preventDefault();setError('');try{const normalized=phoneE164(phone);const {error:e2}=await supabase.auth.signInWithOtp({phone:normalized});if(e2)throw e2;setPhone(normalized);setOtpSent(true);setError(t.sent);}catch(e){setError(e.message==='phone'?t.badPhone:e.message||t.badPhone);}}
 async function verifyCode(e){e.preventDefault();setError('');try{const normalized=phoneE164(phone);const {data,error:e2}=await supabase.auth.verifyOtp({phone:normalized,token:code,type:'sms'});if(e2)throw e2;setUser(data.user);setOtpSent(false);setCode('');await loadAppointments(data.user);}catch(e){setError(t.badCode);}}
 async function signOut(){await supabase.auth.signOut();setUser(null);setAppointments([]);}
 const now=Date.now(),future=appointments.filter(x=>new Date(x.starts_at).getTime()>=now&&['confirmed','pending'].includes(x.status)),past=appointments.filter(x=>new Date(x.ends_at).getTime()<now&&['confirmed','completed'].includes(x.status));
 const card=(item,isPast)=><article className={'accountAppointment '+(isPast?'accountPast':'accountFuture')} key={item.id}><div className="accountAppointmentTop"><span className="accountState">{isPast?t.completed:t.future}</span><strong>{dateTime(item.starts_at,lang)}</strong></div><h3><Scissors size={16}/> {item.service?.name||item.service_id}</h3><p><Clock3 size={14}/> {dateTime(item.starts_at,lang).split(', ').slice(-1)[0]} – {dateTime(item.ends_at,lang).split(', ').slice(-1)[0]}</p>{item.service?.price!=null&&<small>{item.service.price} €</small>}</article>;
 return <><PageIntro eyebrow="YARO / CLIENT AREA" title={t.title} accent="YARO." description={t.desc}/><section className="section accountSection"><div className="accountPanel">
  {busy?<p className="hint">{t.loading}</p>:!isSupabaseConfigured?<p className="formError">Supabase не налаштовано.</p>:!user?<div className="accountLogin"><UserRound size={28}/><p>{t.login}</p><form onSubmit={otpSent?verifyCode:requestCode}><label>{t.phone}<input className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="+34 643 193 190" value={phone} onChange={e=>{setPhone(e.target.value);setOtpSent(false);setCode('');}} required/></label>{otpSent&&<label>{t.code}<input className="field" inputMode="numeric" autoComplete="one-time-code" maxLength={6} value={code} onChange={e=>setCode(e.target.value.replace(/\D/g,'').slice(0,6))} required/></label>}<button className="btn goldBtn" disabled={loading}>{otpSent?t.verify:t.send}</button></form>{error&&<p className="formError">{error}</p>}</div>:<><div className="accountWelcome"><div><small>{user.phone||user.email}</small><h2>{t.title}</h2></div><button className="accountLogout" onClick={signOut}><LogOut size={15}/>{t.logout}</button></div>{error&&<p className="formError">{error}</p>}<div className="accountGroup"><h3><CalendarDays size={17}/>{t.upcoming}</h3>{future.length?future.map(x=>card(x,false)):<p className="accountEmpty">{t.empty}</p>}</div><div className="accountGroup"><h3><Clock3 size={17}/>{t.past}</h3>{past.length?past.map(x=>card(x,true)):<p className="accountEmpty">{t.empty}</p>}<p className="accountNote">{t.expires}</p></div><button className="accountRefresh" onClick={()=>loadAppointments(user)} disabled={loading}><RefreshCw size={14}/>{loading?t.loading:(lang==='uk'?'ОНОВИТИ':lang==='ru'?'ОБНОВИТЬ':lang==='en'?'REFRESH':'ACTUALIZAR')}</button></>}
 </div></section></>;
}
