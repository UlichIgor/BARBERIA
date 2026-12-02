import { useEffect, useMemo, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Check, Clock3, CalendarDays, X } from 'lucide-react';
import PageIntro from '../components/PageIntro';
import { services as defaultServices } from '../data/services';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { useLanguage } from '../i18n/Language';
import {localizedService} from '../i18n/serviceLocales';
import { overlaps } from '../lib/bookingUtils';
import { OPEN_MINUTES, STEP_MINUTES, dayHours } from '../lib/bookingSchedule';

const parts=(date=new Date())=>Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(date).filter(p=>p.type!=='literal').map(p=>[p.type,p.value]));
const localDate=(date=new Date())=>{const p=parts(date);return `${p.year}-${p.month}-${p.day}`;};
function normalizePhone(value){const raw=String(value||'').trim(),digits=raw.replace(/\D/g,'');let normalized='';if(raw.startsWith('+'))normalized='+'+digits;else if(raw.startsWith('00'))normalized='+'+digits.slice(2);else if(digits.startsWith('380'))normalized='+'+digits;else if(digits.startsWith('0'))normalized='+38'+digits.slice(1);else throw new Error('Вкажіть номер із кодом країни, наприклад +380501234567.');if(!/^\+[1-9]\d{7,14}$/.test(normalized))throw new Error('Перевірте номер телефону та код країни.');return normalized;}
const ACCESS_ALPHABET='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function createAccessCode(){const bytes=new Uint8Array(20);crypto.getRandomValues(bytes);return [...bytes].map(x=>ACCESS_ALPHABET[x%ACCESS_ALPHABET.length]).join('');}
const minDate=localDate(),fmtTime=m=>`${String(Math.floor(m/60)).padStart(2,'0')}:${String(m%60).padStart(2,'0')}`;
function toIso(date,time){if(typeof date!=='string'||typeof time!=='string'||!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(date)||!/^[0-9]{2}:[0-9]{2}$/.test(time))return null;const [y,m,d]=date.split('-').map(Number),[h,min]=time.split(':').map(Number);if(m<1||m>12||d<1||d>31||h<0||h>23||min<0||min>59)return null;const check=new Date(Date.UTC(y,m-1,d));if(check.getUTCFullYear()!==y||check.getUTCMonth()!==m-1||check.getUTCDate()!==d)return null;const target=Date.UTC(y,m-1,d,h,min),f=new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});let guess=target;for(let i=0;i<3;i++){const p=Object.fromEntries(f.formatToParts(new Date(guess)).filter(x=>x.type!=='literal').map(x=>[x.type,Number(x.value)]));guess+=target-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute);}return Number.isFinite(guess)?new Date(guess).toISOString():null;}
function fromIso(iso){if(typeof iso!=='string'||!iso)return null;const parsed=new Date(iso);if(Number.isNaN(parsed.getTime()))return null;const p=Object.fromEntries(new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Kyiv',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(parsed).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));return {date:`${p.year}-${p.month}-${p.day}`,time:`${p.hour}:${p.minute}`};}
export default function Booking(){
 const {lang,t}=useLanguage();const [services,setServices]=useState(defaultServices),[bookings,setBookings]=useState([]),[loading,setLoading]=useState(false),[service,setService]=useState(sessionStorage.getItem('barberia-service')??defaultServices[0].id),[date,setDate]=useState(''),[time,setTime]=useState(''),[name,setName]=useState(''),[phone,setPhone]=useState(''),[sent,setSent]=useState(false),[error,setError]=useState(''),[needsAccountSwitch,setNeedsAccountSwitch]=useState(false);
 useEffect(()=>{try{sessionStorage.setItem('barberia-service',service||'');sessionStorage.setItem('barberia-date',date);sessionStorage.setItem('barberia-time',time);}catch{}},[service,date,time]);
 const item=services.find(s=>s.id===service)||services[0],dayIsOpen=v=>{if(!v)return false;if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;const [y,m,d]=v.split('-').map(Number);return dayHours(v)>0;};
 const loadAvailability=useCallback(async(targetDate=date)=>{if(!targetDate){setBookings([]);setError('');return;}const startIso=toIso(targetDate,'00:00');if(!startIso){setBookings([]);setError(t.dateError);return;}const [y,m,d]=targetDate.split('-').map(Number),nextDate=new Date(Date.UTC(y,m-1,d+1)),next=`${nextDate.getUTCFullYear()}-${String(nextDate.getUTCMonth()+1).padStart(2,'0')}-${String(nextDate.getUTCDate()).padStart(2,'0')}`,endIso=toIso(next,'00:00');if(!endIso){setBookings([]);setError(t.dateError);return;}try{const {data,error:e}=await supabase.from('barber_public_availability').select('starts_at,ends_at').lt('starts_at',endIso).gt('ends_at',startIso);if(e)throw e;const parsed=(data||[]).map(row=>{const a=fromIso(row?.starts_at),b=fromIso(row?.ends_at);if(!a||!b||a.date!==targetDate||b.date!==targetDate)return null;const sm=Number(a.time.slice(0,2))*60+Number(a.time.slice(3)),em=Number(b.time.slice(0,2))*60+Number(b.time.slice(3));return {...a,startMinutes:sm,endMinutes:em,duration:em-sm,status:'confirmed'};}).filter(Boolean);setBookings(parsed);setError('');}catch(err){console.error('BARBERIA availability error:',err);setBookings([]);setError(t.error);}},[date,t.dateError,t.error]);
 useEffect(()=>{if(!isSupabaseConfigured){try{setBookings(JSON.parse(localStorage.getItem('barberia-demo-bookings')||'[]'));}catch{setBookings([]);}return;}let active=true;supabase.from('barber_services').select('id,name,description,duration_minutes,price').eq('active',true).order('sort_order').then(({data})=>{if(active&&data?.length)setServices(data.map(s=>({...s,duration:s.duration_minutes})));});setLoading(Boolean(date));loadAvailability().finally(()=>{if(active)setLoading(false);});if(!date)return()=>{active=false};const channel=supabase.channel('barber-booking-live').on('postgres_changes',{event:'*',schema:'public',table:'barber_appointments'},()=>{if(active){setLoading(true);loadAvailability().finally(()=>{if(active)setLoading(false);});}}).subscribe();const timer=setInterval(()=>{if(active)loadAvailability();},20000);return()=>{active=false;clearInterval(timer);supabase.removeChannel(channel);};},[date,sent,lang,loadAvailability]);
 const slotList=useMemo(()=>{if(!date||!dayIsOpen(date))return[];const now=parts(),today=localDate(),nowMin=+now.hour*60+ +now.minute,all=[];for(let s=OPEN_MINUTES;s+item.duration<=dayHours(date);s+=STEP_MINUTES){const e=s+item.duration,occupied=bookings.some(b=>b.date===date&&overlaps(s,e,b.startMinutes,b.endMinutes)),past=date===today&&s<=nowMin;all.push({time:fmtTime(s),occupied,past});}return all;},[date,item.duration,bookings]);
 const slots=slotList.filter(v=>!v.occupied&&!v.past).map(v=>v.time);
 async function submit(e){
  e.preventDefault();setError('');
  const phoneDigits=phone.replace(/\D/g,'');
  if(phoneDigits.length<7||phoneDigits.length>15){setError(lang==='uk'?'Введіть коректний номер телефону: від 7 до 15 цифр':lang==='ru'?'Введите корректный номер телефона: от 7 до 15 цифр':lang==='es'?'Introduce un teléfono válido: de 7 a 15 dígitos':'Enter a valid phone number: 7 to 15 digits');return;}
  if(!dayIsOpen(date)){setError(t.dateError);return;}
  if(!time||!slots.includes(time)){setError(t.error);setTime('');return;}
  const sm=Number(time.slice(0,2))*60+Number(time.slice(3)),endsMinutes=sm+item.duration;
  if(endsMinutes>dayHours(date)){setError(t.dateError);return;}
  const starts=toIso(date,time),ends=toIso(date,fmtTime(endsMinutes));
  if(!starts||!ends){setError(t.dateError);return;}
  setLoading(true);
  try{
   let authSession=null,normalizedPhone=phone.trim(),newAccessCode='';
   if(isSupabaseConfigured){
    normalizedPhone=normalizePhone(phone);
    const {data:sessionData,error:sessionError}=await supabase.auth.getSession();
    if(sessionError)throw sessionError;
    authSession=sessionData.session;
    if(authSession?.user?.is_anonymous){
     const {error:signOutError}=await supabase.auth.signOut();
     if(signOutError)throw signOutError;
     authSession=null;
    }
    if(authSession?.user?.id){
     // Email-authenticated customers may book using the contact phone entered in this form.
     // Only enforce a match when the authenticated account itself has a verified phone.
     if(authSession.user.phone && authSession.user.phone!==normalizedPhone){setNeedsAccountSwitch(true);throw new Error('У браузері відкрито кабінет з іншим номером телефону. Увійдіть у кабінет, прив’язаний до цього номера, або вийдіть із поточного акаунта.');}
    }else{
     newAccessCode=createAccessCode();
     const {data:registerData,error:registerError}=await supabase.functions.invoke('register-barberia-customer',{body:{phone:normalizedPhone,password:newAccessCode}});
     if(registerError||!registerData?.ok){
      const reason=registerData?.error||registerError?.message||'';
      if(reason==='account_exists_or_could_not_be_created'||registerError?.context?.status===409)throw new Error('Цей номер уже має кабінет. Спочатку увійдіть у «Мій кабінет» за номером і вашим кодом доступу, а потім оформіть запис.');
      if(registerError?.context?.status===429)throw new Error('Забагато спроб із цього пристрою. Спробуйте через годину.');
      throw new Error('Не вдалося створити кабінет. Перевірте номер телефону та повторіть спробу.');
     }
     const {data:loginData,error:loginError}=await supabase.auth.signInWithPassword({phone:normalizedPhone,password:newAccessCode});
     if(loginError||!loginData.session)throw loginError||new Error('Не вдалося увійти до нового кабінету.');
     authSession=loginData.session;
     sessionStorage.setItem('barberia-access-code:'+normalizedPhone,newAccessCode);
    }
    if(!authSession?.user?.id)throw new Error('Не вдалося створити сесію клієнта. Оновіть сторінку та спробуйте ще раз.');
   }
   if(isSupabaseConfigured){
    const startDay=toIso(date,'00:00'),[yy,mm,dd]=date.split('-').map(Number),nd=new Date(Date.UTC(yy,mm-1,dd+1)),nextDate=`${nd.getUTCFullYear()}-${String(nd.getUTCMonth()+1).padStart(2,'0')}-${String(nd.getUTCDate()).padStart(2,'0')}`,nextDay=toIso(nextDate,'00:00');
    if(!startDay||!nextDay)throw new Error('Invalid booking date range');
    const {data:latest,error:checkError}=await supabase.from('barber_public_availability').select('starts_at,ends_at').lt('starts_at',nextDay).gt('ends_at',startDay);
    if(checkError)throw checkError;
    const collision=(latest||[]).some(r=>overlaps(starts,ends,r.starts_at,r.ends_at));
    if(collision){await loadAvailability();setError(lang==='uk'?'Цей час щойно зайняли. Календар оновлено — оберіть інший.':'This slot was just booked. Calendar refreshed — choose another.');setTime('');return;}
    const {error:insertError}=await supabase.from('barber_appointments').insert({user_id:authSession.user.id,service_id:item.id,client_name:name.trim(),client_phone:normalizedPhone,starts_at:starts,ends_at:ends,status:'confirmed'});
    if(insertError){console.error('BARBERIA booking insert error:',insertError);await loadAvailability();setError(insertError.code==='23P01'?(lang==='uk'?'Цей час щойно забронювали. Оберіть інший.':'This slot was just booked. Choose another.'):lang==='uk'?'Не вдалося створити запис. Перевірте дані та спробуйте ще раз.':'Could not create booking. Check your details and try again.');setTime('');return;}
    try{const {error:notifyError}=await supabase.functions.invoke('notify-whatsapp',{body:{client_name:name.trim(),client_phone:normalizedPhone,service_name:item.name,starts_at:starts}});if(notifyError)console.warn('BARBERIA notification failed:',notifyError.message);}catch(notifyException){console.warn('BARBERIA notification request failed:',notifyException);}
   }else{
    let current=[];try{current=JSON.parse(localStorage.getItem('barberia-demo-bookings')||'[]');}catch{}
    if(current.some(b=>b.date===date&&b.status!=='cancelled'&&overlaps(sm,endsMinutes,b.startMinutes||0,b.endMinutes||((b.startMinutes||0)+(b.duration||30))))){setError(lang==='uk'?'Цей час уже зайнятий. Оберіть інший.':'This slot is already booked. Choose another.');setTime('');return;}
    localStorage.setItem('barberia-demo-bookings',JSON.stringify([...current,{date,time,name:name.trim(),phone:phone.trim(),duration:item.duration,startMinutes:sm,endMinutes:endsMinutes,status:'confirmed'}]));
   }
   setSent(true);await loadAvailability();
  }catch(err){
   console.error('BARBERIA booking submit error:',err);
   const msg=String(err?.message||'');
   setError(msg|| (lang==='uk'?'Не вдалося виконати запис. Перевірте дані та спробуйте ще раз.':'Could not complete booking. Check your details and try again.'));
  }finally{setLoading(false);}
 }
 let savedAccessCode='';if(isSupabaseConfigured){try{savedAccessCode=sessionStorage.getItem('barberia-access-code:'+normalizePhone(phone))||'';}catch{}}
 return <><PageIntro eyebrow="03 / ONLINE APPOINTMENT" title={t.booking} accent="YARO." description={t.days}/><section className="section bookingSection"><form className="bookingForm" onSubmit={submit}><div className="formStep"><b>01</b><div><h3>{t.chooseService}</h3><div className="bookingServices">{services.map(s=><button type="button" key={s.id} className={service===s.id?'chosen':''} onClick={()=>{setService(s.id);setTime('');setSent(false);setError('');}}><span>{localizedService(s,lang).name}</span><strong>{s.price} €</strong><small>{s.duration} min</small>{service===s.id&&<span className="selectionCheck" aria-label={lang==='uk'?'Зняти вибір':'Clear selection'}><span className="selectionRemove" role="button" tabIndex={0} onClick={e=>{e.stopPropagation();setService('');setTime('');setSent(false);setError('');}} onKeyDown={e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();e.stopPropagation();setService('');setTime('');setSent(false);setError('');}}} aria-label={lang==='uk'?'Зняти вибір послуги':'Remove selected service'}><X size={15}/></span></span>}</button>)}</div></div></div><div className="formStep"><b>02</b><div><h3><CalendarDays size={15}/>　{t.chooseDate}</h3><div className={'dateSelection '+(date?'isSelected':'')}><input className="field" type="date" min={minDate} value={date} required onChange={e=>{setDate(e.target.value);setTime('');setSent(false);setError('');}}/>{date&&<button type="button" className="selectionRemove dateRemove" onClick={()=>{setDate('');setTime('');setSent(false);setError('');}} aria-label={lang==='uk'?'Зняти вибір дати':'Clear selected date'}><X size={15}/></button>}</div><p className="hint">{t.days}</p>{date&&!dayIsOpen(date)&&<p className="formError">{t.dateError}</p>}</div></div><div className="formStep"><b>03</b><div><h3>{t.slots}</h3><div className="slotLegend"><span><i className="slotGreen"/> {lang==='uk'?'Вільний':'Available'}</span><span><i className="slotRed"/> {lang==='uk'?'Заброньований':'Booked'}</span></div><div className="timeSlots">{slotList.map(v=><button type="button" key={v.time} className={v.occupied?'slotBooked':v.past?'slotPast':time===v.time?'chosen slotAvailable':'slotAvailable'} disabled={loading||sent||v.occupied||v.past} onClick={()=>{setTime(time===v.time?'':v.time);setError('');}}>{v.time}{time===v.time&&<span className="slotRemoveMark" aria-hidden="true"><X size={13}/></span>}</button>)}</div>{loading&&<p className="hint">{t.loading}</p>}{date&&dayIsOpen(date)&&!loading&&!slots.length&&<p className="hint">{t.noSlots}</p>}<p className="hint">{t.slotStep}</p></div></div><div className="formStep"><b>04</b><div><h3>{t.contact}</h3><div className="contactGrid"><label>{t.name}<input className="field" value={name} onChange={e=>setName(e.target.value)} required minLength={2}/></label><label>{t.phone}<input className="field" type="tel" inputMode="tel" autoComplete="tel" placeholder="+34 643 193 190 / +380..." value={phone} onChange={e=>{setPhone(e.target.value.replace(/[^0-9+() .-]/g,'').slice(0,30));setError('');setNeedsAccountSwitch(false);}} required minLength={7} maxLength={30} pattern="[+0-9() .-]{7,30}" title={lang==='uk'?'Введіть номер із кодом країни, наприклад +380501234567':'Enter phone with country code, e.g. +34643193190'}/></label></div><label className="consent"><input type="checkbox" required/> {t.consent}</label></div></div><div className="submitRow"><div><small>{lang==='uk'?'ВАШ ВИБІР':lang==='ru'?'ВАШ ВЫБОР':lang==='es'?'TU SELECCIÓN':'YOUR SELECTION'}</small><strong>{service?localizedService(item,lang).name:(lang==='uk'?'Послугу не вибрано':'No service selected')}</strong><span><Clock3 size={13}/> {item.duration} min · {item.price} €</span>{date&&<span><CalendarDays size={13}/> {date}</span>}{time&&<span><Clock3 size={13}/> {time}</span>}</div><button className={'btn goldBtn bookingSubmit '+(sent?'bookingSubmitted':'')+(service&&date&&time?' bookingReady':'')} disabled={sent||!service||!date||!time||loading}>{sent?<><Check size={15}/> {t.booked}</>:time?(lang==='uk'?'ЧАС ВИБРАНИЙ':lang==='ru'?'ВРЕМЯ ВЫБРАНО':lang==='es'?'HORA SELECCIONADA':'TIME SELECTED'):t.submit}</button></div>{error&&<p className="formError">{error}</p>}{needsAccountSwitch&&<div className="accountSwitchNotice"><p>{lang==='uk'?'У браузері відкрито кабінет з іншим номером. Щоб записати клієнта на введений номер, потрібно вийти з попереднього акаунта. Це не видаляє його записи.':'Another account is active in this browser. To book using the entered phone number, sign out of that account. Its appointments will not be deleted.'}</p><button type="button" className="btn goldBtn" disabled={loading} onClick={async()=>{setLoading(true);try{const {error:logoutError}=await supabase.auth.signOut();if(logoutError)throw logoutError;setNeedsAccountSwitch(false);setError('');await submit({preventDefault(){}});}catch(logoutError){console.error('BARBERIA account switch error:',logoutError);setError(lang==='uk'?'Не вдалося переключити акаунт. Спробуйте ще раз.':'Could not switch account. Please try again.');}finally{setLoading(false);}}}>{lang==='uk'?'ВИЙТИ Й ПРОДОВЖИТИ ЗАПИС':'SIGN OUT & CONTINUE BOOKING'}</button></div>}{sent&&<><p className="successMsg">{t.success}</p>{savedAccessCode&&<div className="accountAccessCode"><small>{lang==='uk'?'ВАШ КОД ДОСТУПУ — ЗБЕРЕЖІТЬ ЙОГО':'YOUR ACCESS CODE — SAVE IT'}</small><strong>{savedAccessCode}</strong><p>{lang==='uk'?'Цей код потрібен для входу з інших пристроїв. Не передавайте його стороннім.':'Use this code to sign in on other devices. Keep it private.'}</p></div>}<Link className="btn goldBtn" to="/account">{lang==='uk'?'ПЕРЕЙТИ ДО КАБІНЕТУ':lang==='ru'?'ПЕРЕЙТИ В КАБИНЕТ':lang==='es'?'IR A MI CUENTA':'GO TO MY ACCOUNT'} ↗</Link></>}</form></section></>;
}