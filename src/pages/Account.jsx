import { useCallback, useEffect, useState } from 'react';
import { CalendarDays, Clock3, Scissors, UserRound, RefreshCw } from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import PageIntro from '../components/PageIntro';
import { useLanguage } from '../i18n/Language';

const copy={
 uk:{title:'МІЙ КАБІНЕТ',desc:'Твої записи та нагадування про візити.',upcoming:'МАЙБУТНІ ВІЗИТИ',past:'НЕЩОДАВНІ ВІЗИТИ',empty:'Записів поки немає.',loading:'Завантаження…',future:'МАЙБУТНЄ',completed:'МИНУЛЕ',expires:'Запис зникне з кабінету через 3 дні після завершення.',error:'Не вдалося завантажити записи. Спробуй ще раз.',guest:'Гостьовий кабінет',note:'Кабінет зберігається в цьому браузері. Для доступу з іншого пристрою потрібне підтвердження особи; SMS-коди вимкнені.',refresh:'ОНОВИТИ'},
 ru:{title:'МОЙ КАБИНЕТ',desc:'Твои записи и напоминания о визитах.',upcoming:'БУДУЩИЕ ВИЗИТЫ',past:'НЕДАВНИЕ ВИЗИТЫ',empty:'Записей пока нет.',loading:'Загрузка…',future:'БУДУЩЕЕ',completed:'ПРОШЛОЕ',expires:'Запись исчезнет из кабинета через 3 дня после завершения.',error:'Не удалось загрузить записи. Попробуй ещё раз.',guest:'Гостевой кабинет',note:'Кабинет сохраняется в этом браузере. Для доступа с другого устройства нужна проверка личности; SMS-коды отключены.',refresh:'ОБНОВИТЬ'},
 es:{title:'MI CUENTA',desc:'Tus citas y recordatorios de visitas.',upcoming:'PRÓXIMAS CITAS',past:'CITAS RECIENTES',empty:'Todavía no hay citas.',loading:'Cargando…',future:'PRÓXIMA',completed:'ANTERIOR',expires:'La cita desaparecerá de tu cuenta 3 días después de finalizar.',error:'No se pudieron cargar las citas. Inténtalo de nuevo.',guest:'Cuenta de invitado',note:'La cuenta permanece en este navegador. Para acceder desde otro dispositivo se requiere verificar la identidad; los códigos SMS están desactivados.',refresh:'ACTUALIZAR'},
 en:{title:'MY ACCOUNT',desc:'Your appointments and visit reminders.',upcoming:'UPCOMING VISITS',past:'RECENT VISITS',empty:'No appointments yet.',loading:'Loading…',future:'UPCOMING',completed:'PAST',expires:'This appointment disappears from your account 3 days after it ends.',error:'Could not load appointments. Please try again.',guest:'Guest account',note:'This account stays in this browser. Access from another device requires identity verification; SMS codes are disabled.',refresh:'REFRESH'}
};
const dateTime=(iso,lang)=>new Intl.DateTimeFormat(lang==='uk'?'uk-UA':lang==='ru'?'ru-RU':lang==='en'?'en-GB':'es-ES',{timeZone:'Europe/Kyiv',day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(iso));

export default function Account(){
 const {lang}=useLanguage(),t=copy[lang]||copy.es;
 const [user,setUser]=useState(null),[busy,setBusy]=useState(true),[loading,setLoading]=useState(false),[error,setError]=useState(''),[appointments,setAppointments]=useState([]);
 const loadAppointments=useCallback(async(currentUser)=>{
  if(!currentUser){setAppointments([]);return;}
  setLoading(true);
  try{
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
  async function init(){
   try{
    let {data,error:e}=await supabase.auth.getSession();if(e)throw e;
    let current=data.session?.user||null;
    if(!current){
     const {data:guest,error:guestError}=await supabase.auth.signInAnonymously();
     if(guestError)throw guestError;
     current=guest.user||guest.session?.user||null;
    }
    if(alive)setUser(current);
   }catch(e){console.error('BARBERIA guest session error:',e);if(alive)setError(e.message||t.error);}
   finally{if(alive)setBusy(false);}
  }
  init();
  const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,session)=>{if(alive)setUser(session?.user||null);});
  return()=>{alive=false;subscription.unsubscribe();};
 },[t.error]);
 useEffect(()=>{if(user)loadAppointments(user);else setAppointments([]);},[user,loadAppointments]);
 const now=Date.now(),future=appointments.filter(x=>new Date(x.starts_at).getTime()>=now&&['confirmed','pending'].includes(x.status)),past=appointments.filter(x=>new Date(x.ends_at).getTime()<now&&['confirmed','completed'].includes(x.status));
 const card=(item,isPast)=><article className={'accountAppointment '+(isPast?'accountPast':'accountFuture')} key={item.id}><div className="accountAppointmentTop"><span className="accountState">{isPast?t.completed:t.future}</span><strong>{dateTime(item.starts_at,lang)}</strong></div><h3><Scissors size={16}/> {item.service?.name||item.service_id}</h3><p><Clock3 size={14}/> {dateTime(item.starts_at,lang).split(', ').slice(-1)[0]} – {dateTime(item.ends_at,lang).split(', ').slice(-1)[0]}</p>{item.service?.price!=null&&<small>{item.service.price} €</small>}</article>;
 return <><PageIntro eyebrow="YARO / CLIENT AREA" title={t.title} accent="YARO." description={t.desc}/><section className="section accountSection"><div className="accountPanel">
  {busy?<p className="hint">{t.loading}</p>:!isSupabaseConfigured?<p className="formError">Supabase не налаштовано.</p>:!user?<div className="accountLogin"><UserRound size={28}/><p>{error||t.error}</p><button className="btn goldBtn" onClick={()=>window.location.reload()}>{t.refresh}</button></div>:<><div className="accountWelcome"><div><small>{t.guest}</small><h2>{t.title}</h2></div></div><p className="accountNote">{t.note}</p>{error&&<p className="formError">{error}</p>}<div className="accountGroup"><h3><CalendarDays size={17}/>{t.upcoming}</h3>{future.length?future.map(x=>card(x,false)):<p className="accountEmpty">{t.empty}</p>}</div><div className="accountGroup"><h3><Clock3 size={17}/>{t.past}</h3>{past.length?past.map(x=>card(x,true)):<p className="accountEmpty">{t.empty}</p>}<p className="accountNote">{t.expires}</p></div><button className="accountRefresh" onClick={()=>loadAppointments(user)} disabled={loading}><RefreshCw size={14}/>{loading?t.loading:t.refresh}</button></>}
 </div></section></>;
}
