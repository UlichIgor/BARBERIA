import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CalendarDays, Scissors, Images, Star, LayoutDashboard, LogOut, LockKeyhole,
  Plus, Search, Check, X, Clock3, Phone, UserRound, Trash2, Eye, EyeOff,
  Upload, RefreshCw, Settings, Menu, ChevronDown, Pencil
} from 'lucide-react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { services as defaultServices } from '../data/services';
import {useLanguage} from '../i18n/Language';
import {localizedService} from '../i18n/serviceLocales';

const adminUiExtra={"РОБОЧИЙ ПРОСТІР":["РОБОЧИЙ ПРОСТІР","РАБОЧЕЕ ПРОСТРАНСТВО","ESPACIO DE TRABAJO","WORKSPACE"],"СИСТЕМА АКТИВНА":["СИСТЕМА АКТИВНА","СИСТЕМА АКТИВНА","SISTEMA ACTIVA","SYSTEM ACTIVE"],"Оновити дані":["Оновити дані","Обновить данные","Actualizar datos","Refresh data"],"Ось що відбувається сьогодні у вашому барбершопі.":["Ось що відбувається сьогодні у вашому барбершопі.","Вот что происходит сегодня в вашей барбершопе.","Esto es lo que sucede hoy en tu barbería.","Here is what's happening today in your barbershop."],"Підтверджено":["Підтверджено","Подтверждено","Confirmada","Confirmed"],"Усі записи ↗":["Усі записи ↗","Все записи ↗","Todas las citas ↗","All appointments ↗"],"Послуги":["Послуги","Услуги","Servicios","Services"],"Галерея":["Галерея","Галерея","Galería","Gallery"],"Відгуки":["Відгуки","Отзывы","Opiniones","Reviews"],"КЕРУВАННЯ ЗАПИСАМИ":["КЕРУВАННЯ ЗАПИСАМИ","УПРАВЛЕНИЕ ЗАПИСАМИ","GESTIÓN DE CITAS","APPOINTMENT MANAGEMENT"],"ЗАПИСИ КЛІЄНТІВ":["ЗАПИСИ КЛІЄНТІВ","ЗАПИСЫ КЛИЕНТОВ","CITAS DE CLIENTES","CLIENT APPOINTMENTS"],"СКАСОВАНІ ЗАПИСИ":["СКАСОВАНІ ЗАПИСИ","ОТМЕНЁННЫЕ ЗАПИСЫ","CITAS CANCELADAS","CANCELLED APPOINTMENTS"],"АРХІВ":["АРХІВ","АРХИВ","ARCHIVO","ARCHIVE"],"Усі статуси":["Усі статуси","Все статусы","Todos los estados","All statuses"],"ДОДАТИ ПОСЛУГУ":["ДОДАТИ ПОСЛУГУ","ДОБАВИТЬ УСЛУГУ","AÑADIR SERVICIO","ADD SERVICE"],"Послуга YARO":["Послуга YARO","Услуга YARO","Servicio YARO","YARO service"],"Активна":["Активна","Активна","Activa","Active"],"Приховано":["Приховано","Скрыто","Oculto","Hidden"],"Редагувати":["Редагувати","Редактировать","Editar","Edit"],"Системний ID":["Системний ID","Системный ID","ID del sistema","System ID"],"Ціна (€)":["Ціна (€)","Цена (€)","Precio (€)","Price (€)"],"Тривалість (хв)":["Тривалість (хв)","Длительность (мин)","Duración (min)","Duration (min)"],"Послуга доступна на сайті":["Послуга доступна на сайті","Услуга доступна на сайте","Servicio disponible en el sitio","Service available on website"],"ПОРТФОЛІО МАЙСТРА":["ПОРТФОЛІО МАЙСТРА","ПОРТФОЛИО МАСТЕРА","PORTAFOLIO","PORTFOLIO"],"ОБРАТИ ФОТОГРАФІЮ":["ОБРАТИ ФОТОГРАФІЮ","ВЫБРАТЬ ФОТО","SELECCIONAR FOTO","CHOOSE PHOTO"],"ЗАВАНТАЖИТИ":["ЗАВАНТАЖИТИ","ЗАГРУЗИТЬ","SUBIR","UPLOAD"],"Назва роботи (необов’язково)":["Назва роботи (необов’язково)","Название работы (необязательно)","Título (opcional)","Title (optional)"],"Галерея поки порожня. Додайте першу роботу.":["Галерея поки порожня. Додайте першу роботу.","Галерея пока пуста. Добавьте работу.","Galería vacía. Añade un trabajo.","Gallery is empty. Add a work."],"Усі відгуки":["Усі відгуки","Все отзывы","Todas las reseñas","All reviews"],"Очікують модерації":["Очікують модерації","Ожидают модерации","Pendientes de moderación","Awaiting moderation"],"Опубліковані":["Опубліковані","Опубликованные","Publicadas","Published"],"Приховані":["Приховані","Скрытые","Ocultas","Hidden"],"Повернути на модерацію":["Повернути на модерацію","Вернуть на модерацию","Volver a moderación","Return to moderation"],"Відгуків немає.":["Відгуків немає.","Нет отзывов.","No hay reseñas.","No reviews."],"Понеділок – П’ятниця":["Понеділок – П’ятниця","Понедельник – Пятница","Lunes – Viernes","Monday – Friday"],"Субота":["Субота","Суббота","Sábado","Saturday"],"Неділя":["Неділя","Воскресенье","Domingo","Sunday"],"30 хвилин":["30 хвилин","30 минут","30 minutos","30 minutes"],"КЛІЄНТ":["КЛІЄНТ","КЛИЕНТ","CLIENTE","CLIENT"],"ПОСЛУГА":["ПОСЛУГА","УСЛУГА","SERVICIO","SERVICE"],"ДАТА / ЧАС":["ДАТА / ЧАС","ДАТА / ВРЕМЯ","FECHA / HORA","DATE / TIME"],"СТАТУС":["СТАТУС","СТАТУС","ESTADO","STATUS"],"ДІЇ":["ДІЇ","ДЕЙСТВИЯ","ACCIONES","ACTIONS"],"Записів поки немає.":["Записів поки немає.","Записей пока нет.","No hay citas.","No appointments."]};
const tExtra=(key,lang)=>adminUiExtra[key]?.[({uk:0,ru:1,es:2,en:3}[lang]??0)]??key;
const adminUi={"Робочий простір":["РОБОЧИЙ ПРОСТІР","РАБОЧЕЕ ПРОСТРАНСТВО","ESPACIO DE TRABAJO","WORKSPACE"],"Вийти":["Вийти","Выйти","Salir","Log out"],"Повернутися на сайт":["Повернутися на сайт","Вернуться на сайт","Volver al sitio","Back to website"],"Оновлення даних…":["Оновлення даних…","Обновление данных…","Actualizando datos…","Updating data…"],"Вітаємо":["Вітаємо","Добро пожаловать","Bienvenido","Welcome"],"Записи сьогодні":["Записи сьогодні","Записи сегодня","Citas de hoy","Today's appointments"],"Очікують підтвердження":["Очікують підтвердження","Ожидают подтверждения","Pendientes de confirmación","Awaiting confirmation"],"Дохід від виконаних послуг":["Дохід від виконаних послуг","Доход от выполненных услуг","Ingresos por servicios completados","Revenue from completed services"],"ОСТАННІ ЗАПИСИ":["ОСТАННІ ЗАПИСИ","ПОСЛЕДНИЕ ЗАПИСИ","ÚLTIMAS CITAS","RECENT APPOINTMENTS"],"Усі записи":["Усі записи","Все записи","Todas las citas","All appointments"],"КАТАЛОГ ПОСЛУГ":["КАТАЛОГ ПОСЛУГ","КАТАЛОГ УСЛУГ","CATÁLOGO DE SERVICIOS","SERVICES CATALOG"],"ПОСЛУГИ ТА ВАРТІСТЬ":["ПОСЛУГИ ТА ВАРТІСТЬ","УСЛУГИ И ЦЕНЫ","SERVICIOS Y PRECIOS","SERVICES & PRICES"],"ДОДАТИ ПОСЛУГУ":["ДОДАТИ ПОСЛУГУ","ДОБАВИТЬ УСЛУГУ","AÑADIR SERVICIO","ADD SERVICE"],"РЕДАГУВАТИ ПОСЛУГУ":["РЕДАГУВАТИ ПОСЛУГУ","РЕДАКТИРОВАТЬ УСЛУГУ","EDITAR SERVICIO","EDIT SERVICE"],"НОВА ПОСЛУГА":["НОВА ПОСЛУГА","НОВАЯ УСЛУГА","NUEVO SERVICIO","NEW SERVICE"],"Назва":["Назва","Название","Nombre","Name"],"Опис":["Опис","Описание","Descripción","Description"],"ЗБЕРЕГТИ ПОСЛУГУ":["ЗБЕРЕГТИ ПОСЛУГУ","СОХРАНИТЬ УСЛУГУ","GUARDAR SERVICIO","SAVE SERVICE"],"ГАЛЕРЕЯ РОБІТ":["ГАЛЕРЕЯ РОБІТ","ГАЛЕРЕЯ РАБОТ","GALERÍA DE TRABAJOS","WORK GALLERY"],"ЗАВАНТАЖИТИ":["ЗАВАНТАЖИТИ","ЗАГРУЗИТЬ","SUBIR","UPLOAD"],"Опубліковано":["Опубліковано","Опубликовано","Publicado","Published"],"Приховати":["Приховати","Скрыть","Ocultar","Hide"],"Опублікувати":["Опублікувати","Опубликовать","Publicar","Publish"],"Видалити":["Видалити","Удалить","Eliminar","Delete"],"ГРАФІК РОБОТИ":["ГРАФІК РОБОТИ","ГРАФИК РАБОТЫ","HORARIO","WORKING HOURS"],"ГРАФІК YARO":["ГРАФІК YARO","ГРАФИК YARO","HORARIO YARO","YARO HOURS"],"Вихідний":["Вихідний","Выходной","Cerrado","Closed"],"Крок між записами":["Крок між записами","Шаг между записями","Intervalo entre citas","Appointment interval"],"Пошук за ім’ям, телефоном або послугою…":["Пошук за ім’ям, телефоном або послугою…","Поиск по имени, телефону или услуге…","Buscar por nombre, teléfono o servicio…","Search by name, phone or service…"]};
const adminUiUnified={...adminUiExtra,...adminUi,...{"Створіть новий пароль для облікового запису майстра.":["Створіть новий пароль для облікового запису майстра.","Создайте новый пароль учётной записи мастера.","Cree una nueva contraseña para la cuenta del maestro.","Create a new password for the barber account."],"Доступ лише для авторизованих адміністраторів.":["Доступ лише для авторизованих адміністраторів.","Доступ только для авторизованных администраторов.","Acceso solo para administradores autorizados.","Access is restricted to authorized administrators."],"НОВИЙ ПАРОЛЬ":["НОВИЙ ПАРОЛЬ","НОВЫЙ ПАРОЛЬ","NUEVA CONTRASEÑA","NEW PASSWORD"],"ПОВТОРІТЬ НОВИЙ ПАРОЛЬ":["ПОВТОРІТЬ НОВИЙ ПАРОЛЬ","ПОВТОРИТЕ НОВЫЙ ПАРОЛЬ","REPITA LA CONTRASEÑA","REPEAT NEW PASSWORD"],"ЕЛЕКТРОННА ПОШТА":["ЕЛЕКТРОННА ПОШТА","ЭЛЕКТРОННАЯ ПОЧТА","CORREO ELECTRÓNICO","EMAIL"],"ПАРОЛЬ":["ПАРОЛЬ","ПАРОЛЬ","CONTRASEÑA","PASSWORD"],"ВХІД ДО":["ВХІД ДО","ВХОД В","ACCESO AL","ADMIN"],"ВІДНОВЛЕННЯ ДОСТУПУ":["ВІДНОВЛЕННЯ ДОСТУПУ","ВОССТАНОВЛЕНИЕ ДОСТУПА","RECUPERAR ACCESO","RECOVER ACCESS"],"ВХІД…":["ВХІД…","ВХОД…","ENTRANDO…","SIGNING IN…"],"ОСТАННЯ АКТИВНІСТЬ":["ОСТАННЯ АКТИВНІСТЬ","ПОСЛЕДНЯ АКТИВНОСТЬ","ACTIVIDAD RECIENTE","RECENT ACTIVITY"],"Оновлення даних…":["Оновлення даних…","Обновление данных…","Actualizando datos…","Refreshing data…"],"ЗАПИСИ КЛІЄНТІВ":["ЗАПИСИ КЛІЄНТІВ","ЗАПИСИ КЛИЕНТОВ","CITAS DE CLIENTES","CLIENT BOOKINGS"],"СКАСОВАНІ ЗАПИСИ":["СКАСОВАНІ ЗАПИСИ","ОТМЕНЁННЫЕ ЗАПИСЫ","CITAS CANCELADAS","CANCELLED BOOKINGS"],"ЗАВАНТАЖИТИ":["ЗАВАНТАЖИТИ","ЗАГРУЗИТЬ","SUBIR","UPLOAD"],"Опубліковано":["Опубліковано","Опубликовано","Publicado","Published"],"Приховано":["Приховано","Скрыто","Oculto","Hidden"],"Виконано":["Виконано","Выполнено","Completada","Completed"],"Скасовано":["Скасовано","Отменено","Cancelada","Cancelled"],"Очікує підтвердження":["Очікує підтвердження","Ожидает подтверждения","Pendiente de confirmación","Pending confirmation"],"Змінити статус запису":["Змінити статус запису","Изменить статус записи","Cambiar estado de cita","Change booking status"],"Понеділок – П’ятниця":["Понеділок – П’ятниця","Понедельник – Пятница","Lunes – Viernes","Monday – Friday"],"Поточний графік відповідає налаштуванням форми онлайн-запису. Редагування графіка та винятків (відпустка, додаткові вихідні) буде додано в окремому календарному модулі.":["Поточний графік відповідає налаштуванням форми онлайн-запису. Редагування графіка та винятків (відпустка, додаткові вихідні) буде додано в окремому календарному модулі.","Текущий график соответствует форме записи. Редактирование графика и исключений будет добавлено отдельно.","El horario actual coincide con el formulario de reservas. La edición y excepciones se añadirán en un módulo aparte.","Current hours match the booking form. Schedule editing and exceptions will be added in a separate calendar module."]},...{"Завантаження панелі…":["Завантаження панелі…","Загрузка панели…","Cargando panel…","Loading panel…"],"Помилка завантаження:":["Помилка завантаження:","Ошибка загрузки:","Error de carga:","Loading error:"],"Статус запису оновлено.":["Статус запису оновлено.","Статус записи обновлён.","Estado actualizado.","Appointment status updated."],"Послугу збережено.":["Послугу збережено.","Услуга сохранена.","Servicio guardado.","Service saved."],"Спочатку виберіть фотографію.":["Спочатку виберіть фотографію.","Сначала выберите фотографию.","Seleccione primero una foto.","Select a photo first."],"Виберіть зображення розміром до 6 МБ.":["Виберіть зображення розміром до 6 МБ.","Выберите изображение до 6 МБ.","Seleccione una imagen de hasta 6 MB.","Choose an image up to 6 MB."],"Нова робота":["Нова робота","Новая работа","Nuevo trabajo","New work"],"Фотографію опубліковано в галереї.":["Фотографію опубліковано в галереї.","Фото опубликовано в галерее.","Foto publicada en la galería.","Photo published in gallery."],"Видалити цю роботу з галереї?":["Видалити цю роботу з галереї?","Удалить эту работу из галереи?","¿Eliminar este trabajo de la galería?","Delete this work from the gallery?"],"Роботу видалено.":["Роботу видалено.","Работа удалена.","Trabajo eliminado.","Work deleted."],"Видалити цей відгук без можливості відновлення?":["Видалити цей відгук без можливості відновлення?","Удалить отзыв без возможности восстановления?","¿Eliminar reseña permanentemente?","Delete this review permanently?"],"У цій категорії відгуків немає.":["У цій категорії відгуків немає.","В этой категории отзывов нет.","No hay reseñas en esta categoría.","No reviews in this category."],"ПІДКЛЮЧИМО БАЗУ ДАНИХ.":["ПІДКЛЮЧИМО БАЗУ ДАНИХ.","ПОДКЛЮЧИМ БАЗУ ДАННЫХ.","CONECTAR BASE DE DATOS.","CONNECT DATABASE."],"Адміністративна панель підготовлена для Supabase, але змінні VITE_SUPABASE_URL та VITE_SUPABASE_PUBLISHABLE_KEY ще не налаштовані. Створіть окремий проєкт Supabase з назвою BARBERIA та застосуйте SQL-міграції.":["Адміністративна панель підготовлена для Supabase, але змінні VITE_SUPABASE_URL та VITE_SUPABASE_PUBLISHABLE_KEY ще не налаштовані. Створіть окремий проєкт Supabase з назвою BARBERIA та застосуйте SQL-міграції.","Панель подготовлена для Supabase, но переменные VITE_SUPABASE_URL и VITE_SUPABASE_PUBLISHABLE_KEY не настроены. Создайте проект BARBERIA и примените SQL-миграции.","El panel está preparado para Supabase, pero faltan las variables VITE_SUPABASE_URL y VITE_SUPABASE_PUBLISHABLE_KEY. Cree el proyecto BARBERIA y aplique las migraciones SQL.","Admin is prepared for Supabase, but VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY are not configured. Create the BARBERIA project and apply SQL migrations."],"Вітаємо,":["Вітаємо,","Добро пожаловать,","Bienvenido,","Welcome,"]},...{"authInvalid":["Неправильна електронна пошта або пароль. Якщо пароль забуто — скористайтеся відновленням нижче.","Неверная почта или пароль. Используйте восстановление пароля.","Correo o contraseña incorrectos. Use la recuperación.","Incorrect email or password. Use password recovery."],"authNoAdmin":["Цей обліковий запис не має прав адміністратора.","У этой учётной записи нет прав администратора.","Esta cuenta no tiene permisos de administrador.","This account does not have admin access."],"recoverySent":["Якщо для цієї адреси існує обліковий запис, лист із посиланням для зміни пароля надіслано. Перевірте також папку «Спам».","Если аккаунт существует, отправлено письмо для сброса пароля. Проверьте спам.","Si existe la cuenta, se envió un correo de recuperación. Revise spam.","If the account exists, a password reset email was sent. Check spam."],"passwordShort":["Новий пароль має містити щонайменше 8 символів.","Пароль должен содержать минимум 8 символов.","La contraseña debe tener al menos 8 caracteres.","Password must be at least 8 characters."],"passwordMismatch":["Паролі не збігаються.","Пароли не совпадают.","Las contraseñas no coinciden.","Passwords do not match."],"passwordUpdated":["Пароль успішно змінено. Тепер можна увійти до панелі.","Пароль успешно изменён. Теперь можно войти.","Contraseña cambiada. Ya puede iniciar sesión.","Password changed. You can now sign in."],"saving":["ЗБЕРЕЖЕННЯ…","СОХРАНЕНИЕ…","GUARDANDO…","SAVING…"],"changePassword":["ЗМІНИТИ ПАРОЛЬ","ИЗМЕНИТЬ ПАРОЛЬ","CAMBIAR CONTRASEÑA","CHANGE PASSWORD"],"sending":["НАДСИЛАННЯ…","ОТПРАВКА…","ENVIANDO…","SENDING…"],"sendLink":["НАДІСЛАТИ ПОСИЛАННЯ","ОТПРАВИТЬ ССЫЛКУ","ENVIAR ENLACE","SEND LINK"],"backLogin":["← Повернутися до входу","← Вернуться ко входу","← Volver al inicio de sesión","← Back to login"],"loginButton":["УВІЙТИ ДО ПАНЕЛІ","ВОЙТИ В ПАНЕЛЬ","INICIAR SESIÓN","SIGN IN"],"forgotPassword":["Забули пароль?","Забыли пароль?","¿Olvidó su contraseña?","Forgot password?"],"secureAccess":["ЗАХИЩЕНИЙ ДОСТУП · YARO","ЗАЩИЩЁННЫЙ ДОСТУП · YARO","ACCESO PROTEGIDO · YARO","SECURE ACCESS · YARO"]},...{"Назва роботи (необов’язково)":["Назва роботи (необов’язково)","Название работы (необязательно)","Título (opcional)","Work title (optional)"]}};

adminUiUnified["НОВИЙ ПАРОЛЬ"]=["НОВИЙ ПАРОЛЬ","НОВЫЙ ПАРОЛЬ","NUEVA CONTRASEÑA","NEW PASSWORD"];
adminUiUnified["ПОВТОРІТЬ НОВИЙ ПАРОЛЬ"]=["ПОВТОРІТЬ НОВИЙ ПАРОЛЬ","ПОВТОРИТЕ НОВЫЙ ПАРОЛЬ","REPITA LA CONTRASEÑA","REPEAT NEW PASSWORD"];
adminUiUnified["Записи сьогодні"]=["Записи сьогодні","Записи сегодня","Citas de hoy","Today's appointments"];
adminUiUnified["Очікують підтвердження"]=["Очікують підтвердження","Ожидают подтверждения","Pendientes de confirmación","Awaiting confirmation"];
adminUiUnified["Підтверджено"]=["Підтверджено","Подтверждено","Confirmadas","Confirmed"];
adminUiUnified["ДОДАТИ ПОСЛУГУ"]=["ДОДАТИ ПОСЛУГУ","ДОБАВИТЬ УСЛУГУ","AÑADIR SERVICIO","ADD SERVICE"];
adminUiUnified["РЕДАГУВАННЯ ПОСЛУГИ"]=["РЕДАГУВАННЯ ПОСЛУГИ","РЕДАКТИРОВАНИЕ УСЛУГИ","EDITAR SERVICIO","EDITING SERVICE"];
adminUiUnified["РЕДАГУВАТИ ПОСЛУГУ"]=["РЕДАГУВАТИ ПОСЛУГУ","РЕДАКТИРОВАТЬ УСЛУГУ","EDITAR SERVICIO","EDIT SERVICE"];
adminUiUnified["НОВА ПОСЛУГА"]=["НОВА ПОСЛУГА","НОВАЯ УСЛУГА","NUEVO SERVICIO","NEW SERVICE"];
adminUiUnified["Послуга доступна на сайті"]=["Послуга доступна на сайті","Услуга доступна на сайте","Servicio disponible en el sitio","Service available on website"];
adminUiUnified["Активна"]=["Активна","Активна","Activa","Active"];
adminUiUnified["Приховано"]=["Приховано","Скрыто","Oculto","Hidden"];
adminUiUnified["JPG, PNG, WEBP · до 6 МБ"]=["JPG, PNG, WEBP · до 6 МБ","JPG, PNG, WEBP · до 6 МБ","JPG, PNG, WEBP · hasta 6 MB","JPG, PNG, WEBP · up to 6 MB"];
adminUiUnified["Опублікувати"]=["Опублікувати","Опубликовать","Publicar","Publish"];
adminUiUnified["Приховати"]=["Приховати","Скрыть","Ocultar","Hide"];
adminUiUnified["Видалити"]=["Видалити","Удалить","Eliminar","Delete"];
adminUiUnified["У цій категорії відгуків немає."]=["У цій категорії відгуків немає.","В этой категории отзывов нет.","No hay reseñas en esta categoría.","No reviews in this category."];
adminUiUnified["Поточний графік відповідає налаштуванням форми онлайн-запису. Редагування графіка та винятків (відпустка, додаткові вихідні) буде додано в окремому календарному модулі."]=["Поточний графік відповідає налаштуванням форми онлайн-запису. Редагування графіка та винятків (відпустка, додаткові вихідні) буде додано в окремому календарному модулі.","Текущий график соответствует форме онлайн-записи. Редактирование графика и исключений будет добавлено в отдельном календарном модуле.","El horario actual coincide con el formulario de reservas. La edición y las excepciones se añadirán en un módulo de calendario.","Current hours match the booking form. Schedule and exception editing will be added in a separate calendar module."];
adminUiUnified["Очікує підтвердження"]=["Очікує підтвердження","Ожидает подтверждения","Pendiente de confirmación","Pending confirmation"];
adminUiUnified["Виконано"]=["Виконано","Выполнено","Completada","Completed"];
adminUiUnified["Скасовано"]=["Скасовано","Отменено","Cancelada","Cancelled"];
adminUiUnified["Змінити статус запису"]=["Змінити статус запису","Изменить статус записи","Cambiar estado de cita","Change booking status"];
const t=(key,lang)=>adminUiUnified[key]?.[({uk:0,ru:1,es:2,en:3}[lang]??0)]??key;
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
  const [mfaStage, setMfaStage] = useState('');
  const [factorId, setFactorId] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [qrCode, setQrCode] = useState('');
  const [secret, setSecret] = useState('');

  async function startMfa() {
    const { data: factorsData, error: factorsError } = await supabase.auth.mfa.listFactors();
    if (factorsError) throw factorsError;
    const verified = (factorsData?.totp || []).find(f => f.status === 'verified');
    if (verified) {
      const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: verified.id });
      if (challengeError) throw challengeError;
      setFactorId(verified.id); setChallengeId(challenge.id); setMfaStage('verify');
      return;
    }
    const { data: enrolled, error: enrollError } = await supabase.auth.mfa.enroll({ factorType: 'totp', friendlyName: 'YARO Admin Authenticator' });
    if (enrollError) throw enrollError;
    const { data: challenge, error: challengeError } = await supabase.auth.mfa.challenge({ factorId: enrolled.id });
    if (challengeError) throw challengeError;
    setFactorId(enrolled.id); setChallengeId(challenge.id);
    setQrCode(enrolled.totp?.qr_code || ''); setSecret(enrolled.totp?.secret || '');
    setMfaStage('enroll');
  }

  async function verifyMfa(event) {
    event.preventDefault(); setBusy(true); setError('');
    try {
      const { error: verifyError } = await supabase.auth.mfa.verify({ factorId, challengeId, code: otpCode.replace(/\s/g, '') });
      if (verifyError) throw verifyError;
      const { data: current, error: currentError } = await supabase.auth.getUser();
      if (currentError) throw currentError;
      if (current.user?.app_metadata?.role !== 'admin') throw new Error(t('authNoAdmin',lang));
      const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
      if (assurance?.currentLevel !== 'aal2') throw new Error('Не вдалося підтвердити другий фактор. Спробуйте ще раз.');
      onLogin(current.user);
    } catch (e) { setError(e.message || 'Невірний код автентифікатора.'); }
    finally { setBusy(false); }
  }

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    try {
      const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password });
      if (authError) throw authError;
      if (data.user?.app_metadata?.role !== 'admin') {
        await supabase.auth.signOut(); throw new Error('NO_ADMIN_ROLE');
      }
      setPassword('');
      await startMfa();
    } catch (e) { setError(e.message === 'NO_ADMIN_ROLE' ? t('authNoAdmin',lang) : t('authInvalid',lang)); }
    finally { setBusy(false); }
  }

  async function sendRecovery(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const redirectTo = window.location.origin + import.meta.env.BASE_URL + '?recovery=1';
    const { error: recoveryError } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), { redirectTo });
    if (recoveryError) setError(recoveryError.message);
    else setMessage(t('recoverySent',lang));
    setBusy(false);
  }

  async function updatePassword(event) {
    event.preventDefault(); setBusy(true); setError(''); setMessage('');
    const strong = password.length >= 12 && /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password) && /[^A-Za-z0-9]/.test(password);
    if (!strong) { setError('Пароль має містити щонайменше 12 символів, великі й малі літери, цифру та спеціальний символ.'); setBusy(false); return; }
    if (password !== confirmPassword) { setError(t('passwordMismatch',lang)); setBusy(false); return; }
    const { data, error: updateError } = await supabase.auth.updateUser({ password });
    if (updateError) setError(updateError.message);
    else { setMessage(t('passwordUpdated',lang)); setPassword(''); setConfirmPassword(''); onRecoveryComplete(data.user); }
    setBusy(false);
  }

  return <div className="adminLogin"><div className="adminLoginCard">
    <img src={import.meta.env.BASE_URL + 'images/yaro-logo.webp'} alt="YARO Barberia"/>
    <p className="adminEyebrow">YARO BARBERIA · CONTROL PANEL</p><h1>{recoveryMode ? <>НОВИЙ <em>ПАРОЛЬ.</em></> : mfaStage ? <>ДРУГИЙ <em>ФАКТОР.</em></> : showRecovery ? <>ВІДНОВЛЕННЯ <em>ДОСТУПУ.</em></> : <>ВХІД ДО <em>ПАНЕЛІ.</em></>}</h1>
    <p className="adminMuted">{recoveryMode ? 'Створіть надійний пароль для облікового запису адміністратора.' : mfaStage === 'enroll' ? 'Відскануйте QR-код у Google Authenticator, Microsoft Authenticator або 1Password. Потім введіть 6-значний код.' : mfaStage === 'verify' ? 'Введіть поточний 6-значний код із вашого застосунку-автентифікатора.' : t('Доступ лише для авторизованих адміністраторів.',lang)}</p>
    {mfaStage ? <form onSubmit={verifyMfa}>
      {mfaStage === 'enroll' && <>{qrCode && <img src={qrCode} alt="TOTP QR code" style={{width:220,maxWidth:'100%',margin:'12px auto',display:'block',background:'#fff',padding:12,borderRadius:8}}/>}<label>СЕКРЕТНИЙ КЛЮЧ (ЗБЕРЕЖІТЬ У БЕЗПЕЧНОМУ МІСЦІ)<input readOnly value={secret}/></label></>}
      <label>КОД АВТЕНТИФІКАТОРА<input inputMode="numeric" autoComplete="one-time-code" pattern="[0-9 ]{6,8}" maxLength={8} value={otpCode} onChange={e=>setOtpCode(e.target.value.replace(/[^0-9 ]/g,''))} required/></label>
      {error && <p className="adminError">{error}</p>}
      <button className="adminPrimary" disabled={busy || otpCode.replace(/\s/g,'').length!==6}>{busy?'ПЕРЕВІРКА…':'ПІДТВЕРДИТИ КОД'}</button>
    </form> : recoveryMode ? <form onSubmit={updatePassword}>
      <label>НОВИЙ ПАРОЛЬ<input type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={12} required autoComplete="new-password"/></label>
      <label>ПОВТОРІТЬ НОВИЙ ПАРОЛЬ<input type="password" value={confirmPassword} onChange={e => setConfirmPassword(e.target.value)} minLength={12} required autoComplete="new-password"/></label>
      {error && <p className="adminError">{error}</p>}{message && <p className="adminMuted">{message}</p>}
      <button className="adminPrimary" disabled={busy}>{busy ? 'ЗБЕРЕЖЕННЯ…' : t('changePassword',lang)}</button>
    </form> : showRecovery ? <form onSubmit={sendRecovery}>
      <label>ЕЛЕКТРОННА ПОШТА<input type="email" value={email} onChange={e => setEmail(e.target.value)} required autoComplete="email"/></label>
      {error && <p className="adminError">{error}</p>}{message && <p className="adminMuted">{message}</p>}
      <button className="adminPrimary" disabled={busy}>{busy ? t('sending',lang) : t('sendLink',lang)}</button>
      <button type="button" className="adminTextButton" onClick={() => { setShowRecovery(false); setError(''); setMessage(''); }}>← Повернутися до входу</button>
    </form> : <form onSubmit={submit}>
      <label>ЕЛЕКТРОННА ПОШТА<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="admin@example.com" required autoComplete="username"/></label>
      <label>ПАРОЛЬ<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••••" required autoComplete="current-password"/></label>
      {error && <p className="adminError">{error}</p>}
      <button className="adminPrimary" disabled={busy}>{busy ? t('ВХІД…',lang) : <><LockKeyhole size={16}/> УВІЙТИ ДО ПАНЕЛІ</>}</button>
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
  const [editingWork, setEditingWork] = useState(null);
  const [editWorkFile, setEditWorkFile] = useState(null);
  const [masterPhotoFile, setMasterPhotoFile] = useState(null);
  const [featuredPhotoFiles, setFeaturedPhotoFiles] = useState({});
  const [reviewFilter, setReviewFilter] = useState('all');
  const [showCancelledAppointments, setShowCancelledAppointments] = useState(() => { try { return localStorage.getItem('yaro-show-cancelled') !== 'false'; } catch { return true; } });
  useEffect(() => { try { localStorage.setItem('yaro-show-cancelled', String(showCancelledAppointments)); } catch {} }, [showCancelledAppointments]);

  useEffect(() => {
    if (!isSupabaseConfigured) { setAuthReady(true); return; }
    let alive = true;
    (async () => {
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const current = sessionData.session?.user;
        if (current?.app_metadata?.role === 'admin') {
          const { data: assurance } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
          if (assurance?.currentLevel === 'aal2') { if (alive) setUser(current); }
          else { await supabase.auth.signOut(); }
        } else if (current) await supabase.auth.signOut();
      } catch (e) { console.error('YARO admin session check:', e); }
      finally { if (alive) setAuthReady(true); }
    })();
    const { data: listener } = supabase.auth.onAuthStateChange((event) => {
      if (event === 'PASSWORD_RECOVERY') setRecoveryMode(true);
      if (event === 'USER_UPDATED') setRecoveryMode(false);
      if (event === 'SIGNED_OUT') setUser(null);
    });
    return () => { alive = false; listener.subscription.unsubscribe(); };
  }, []);

  useEffect(() => {
    if (!user) return;
    let timer;
    const expire = async () => { await supabase.auth.signOut(); setUser(null); setNotice('Сесію завершено через 20 хвилин бездіяльності.'); };
    const reset = () => { window.clearTimeout(timer); timer = window.setTimeout(expire, 20 * 60 * 1000); };
    const events = ['pointerdown','keydown','mousemove','touchstart','scroll'];
    events.forEach(name => window.addEventListener(name, reset, { passive: true }));
    reset();
    return () => { window.clearTimeout(timer); events.forEach(name => window.removeEventListener(name, reset)); };
  }, [user]);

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

  async function confirmAdminIdentity() {
    // Admin login already requires TOTP. Reuse the verified AAL2 session
    // instead of asking for the password again for every admin action.
    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData?.user) {
      setNotice('Сесія адміністратора завершилася. Увійдіть повторно.');
      setUser(null);
      return false;
    }
    if (userData.user.app_metadata?.role !== 'admin') {
      setNotice('Цей обліковий запис не має прав адміністратора.');
      await supabase.auth.signOut();
      setUser(null);
      return false;
    }
    const { data: assurance, error: assuranceError } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
    if (assuranceError || assurance?.currentLevel !== 'aal2') {
      setNotice('Потрібно повторно увійти до панелі та підтвердити двофакторну авторизацію.');
      await supabase.auth.signOut();
      setUser(null);
      return false;
    }
    return true;
  }

  async function updateAppointment(id, status) {
    if (!await confirmAdminIdentity()) return;
    const patch = status === 'cancelled' ? { status, cancelled_at: new Date().toISOString() } : { status, cancelled_at: null };
    const { error } = await supabase.from('barber_appointments').update(patch).eq('id', id);
    if (error) setNotice(error.message); else { setNotice('Статус запису оновлено.'); loadData(); }
  }
  async function saveService(event) {
    event.preventDefault();
    if (!await confirmAdminIdentity()) return;
    const row = { id: serviceForm.id.trim(), name: serviceForm.name.trim(), description: serviceForm.description.trim(), duration_minutes: Number(serviceForm.duration_minutes), price: Number(serviceForm.price), active: serviceForm.active };
    const { error } = await supabase.from('barber_services').upsert(row);
    if (error) setNotice(error.message); else { setServiceForm(null); setNotice('Послугу збережено.'); loadData(); }
  }
  async function toggleService(row) {
    if (!await confirmAdminIdentity()) return;
    const { error } = await supabase.from('barber_services').update({ active: !row.active }).eq('id', row.id);
    if (error) setNotice(error.message); else loadData();
  }
  async function uploadMasterPhoto(event) {
    event.preventDefault();
    if (!await confirmAdminIdentity()) return;
    if (!masterPhotoFile || !masterPhotoFile.type.startsWith('image/') || masterPhotoFile.size > 6 * 1024 * 1024) { setNotice('Оберіть фото до 6 МБ.'); return; }
    const path = `master-profile-${Date.now()}.${(masterPhotoFile.name||'photo.jpg').split('.').pop().toLowerCase().replace(/[^a-z0-9]/g,'') || 'jpg'}`;
    const { error: uploadError } = await supabase.storage.from('barber-portfolio').upload(path, masterPhotoFile, { upsert: true, contentType: masterPhotoFile.type });
    if (uploadError) { setNotice(uploadError.message); return; }
    const { data } = supabase.storage.from('barber-portfolio').getPublicUrl(path);
    const { data: existing } = await supabase.from('barber_portfolio').select('id,storage_path').eq('title','YARO_PROFILE').limit(1);
    const payload = { title: 'YARO_PROFILE', image_url: data.publicUrl, storage_path: path, published: true };
    const result = existing?.length ? await supabase.from('barber_portfolio').update(payload).eq('id', existing[0].id) : await supabase.from('barber_portfolio').insert(payload);
    if (result.error) { setNotice(result.error.message); return; }
    setMasterPhotoFile(null); event.target.reset(); setNotice('Фото майстра оновлено.'); loadData();
  }
  async function saveFeaturedPhoto(index, event) {
    event.preventDefault();
    if (!await confirmAdminIdentity()) return;
    const file = featuredPhotoFiles[index];
    if (!file || !file.type.startsWith('image/') || file.size > 6 * 1024 * 1024) {
      setNotice('Оберіть зображення розміром до 6 МБ.');
      return;
    }
    const title = `YARO_FEATURED_${index}`;
    const ext = (file.name || 'photo.jpg').split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `featured-work-${index}-${Date.now()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('barber-portfolio').upload(path, file, { upsert: false, contentType: file.type });
    if (uploadError) { setNotice(uploadError.message); return; }
    const publicUrl = supabase.storage.from('barber-portfolio').getPublicUrl(path).data.publicUrl;
    const { data: existing, error: lookupError } = await supabase.from('barber_portfolio').select('id,storage_path').eq('title', title).limit(1);
    if (lookupError) {
      await supabase.storage.from('barber-portfolio').remove([path]);
      setNotice(lookupError.message);
      return;
    }
    const payload = { title, image_url: publicUrl, storage_path: path, published: true };
    const result = existing?.length
      ? await supabase.from('barber_portfolio').update(payload).eq('id', existing[0].id)
      : await supabase.from('barber_portfolio').insert(payload);
    if (result.error) {
      await supabase.storage.from('barber-portfolio').remove([path]);
      setNotice(result.error.message);
      return;
    }
    const oldPath = existing?.[0]?.storage_path;
    if (oldPath && oldPath !== path) await supabase.storage.from('barber-portfolio').remove([oldPath]);
    setFeaturedPhotoFiles(current => ({ ...current, [index]: null }));
    event.target.reset();
    setNotice(`Фото портфоліо №${index} оновлено.`);
    loadData();
  }

  async function uploadWork(event) {
    event.preventDefault();
    if (!await confirmAdminIdentity()) return;
    if (!workFile) { setNotice('Спочатку виберіть фотографію.'); return; }
    if (!workFile.type.startsWith('image/') || workFile.size > 6 * 1024 * 1024) { setNotice('Виберіть зображення розміром до 6 МБ.'); return; }
    const ext = (workFile.name||'photo.jpg').split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
    const path = `${crypto.randomUUID()}.${ext}`;
    const { error: uploadError } = await supabase.storage.from('barber-portfolio').upload(path, workFile, { upsert: false, contentType: workFile.type });
    if (uploadError) { setNotice(uploadError.message); return; }
    const { data } = supabase.storage.from('barber-portfolio').getPublicUrl(path);
    const { error } = await supabase.from('barber_portfolio').insert({ title: workTitle.trim() || 'Нова робота', image_url: data.publicUrl, storage_path: path, published: true });
    if (error) { await supabase.storage.from('barber-portfolio').remove([path]); setNotice(error.message); return; }
    setWorkTitle(''); setWorkFile(null); event.target.reset(); setNotice('Фотографію опубліковано в галереї.'); loadData();
  }
  async function saveWorkEdit(event) {
    event.preventDefault();
    if (!editingWork || !await confirmAdminIdentity()) return;
    const title = editingWork.title.trim();
    if (!title) { setNotice('Вкажіть назву роботи.'); return; }
    let nextPath = editingWork.storage_path || null;
    let nextUrl = editingWork.image_url;
    if (editWorkFile) {
      if (!editWorkFile.type.startsWith('image/') || editWorkFile.size > 6 * 1024 * 1024) { setNotice('Виберіть зображення розміром до 6 МБ.'); return; }
      const ext = (editWorkFile.name || 'photo.jpg').split('.').pop().toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg';
      nextPath = crypto.randomUUID() + '.' + ext;
      const { error: uploadError } = await supabase.storage.from('barber-portfolio').upload(nextPath, editWorkFile, { upsert: false, contentType: editWorkFile.type });
      if (uploadError) { setNotice(uploadError.message); return; }
      nextUrl = supabase.storage.from('barber-portfolio').getPublicUrl(nextPath).data.publicUrl;
    }
    const { error } = await supabase.from('barber_portfolio').update({ title, image_url: nextUrl, storage_path: nextPath }).eq('id', editingWork.id);
    if (error) { if (editWorkFile && nextPath) await supabase.storage.from('barber-portfolio').remove([nextPath]); setNotice(error.message); return; }
    if (editWorkFile && editingWork.storage_path && editingWork.storage_path !== nextPath) await supabase.storage.from('barber-portfolio').remove([editingWork.storage_path]);
    setEditingWork(null); setEditWorkFile(null); setNotice('Зміни роботи збережено.'); loadData();
  }
  async function toggleWork(row) {
    if (!await confirmAdminIdentity()) return;
    const { error } = await supabase.from('barber_portfolio').update({ published: !row.published }).eq('id', row.id);
    if (error) setNotice(error.message); else loadData();
  }
  async function deleteWork(row) {
    if (!window.confirm('Видалити цю роботу з галереї?')) return;
    if (!await confirmAdminIdentity()) return;
    const { error } = await supabase.from('barber_portfolio').delete().eq('id', row.id);
    if (error) { setNotice(error.message); return; }
    if (row.storage_path) await supabase.storage.from('barber-portfolio').remove([row.storage_path]);
    setNotice('Роботу видалено.'); loadData();
  }
  async function updateReview(id, patch) {
    if (!await confirmAdminIdentity()) return;
    const { error } = await supabase.from('barber_reviews').update(patch).eq('id', id);
    if (error) setNotice(error.message); else loadData();
  }
  async function deleteReview(id) {
    if (!window.confirm('Видалити цей відгук без можливості відновлення?')) return;
    if (!await confirmAdminIdentity()) return;
    const { error } = await supabase.from('barber_reviews').delete().eq('id', id);
    if (error) setNotice(error.message); else loadData();
  }
  async function logout() { await supabase.auth.signOut(); setUser(null); }

  if (!isSupabaseConfigured) return <div className="adminSetup"><LockKeyhole size={35}/><p className="adminEyebrow">YARO · ADMIN SETUP</p><h1>ПІДКЛЮЧИМО <em>БАЗУ ДАНИХ.</em></h1><p>Адміністративна панель підготовлена для Supabase, але змінні VITE_SUPABASE_URL та VITE_SUPABASE_PUBLISHABLE_KEY ще не налаштовані. Створіть окремий проєкт Supabase з назвою BARBERIA та застосуйте SQL-міграції.</p></div>;
  if (!authReady) return <div className="adminLoading"><RefreshCw className="spin"/> Завантаження панелі…</div>;
  if (!user || recoveryMode) return <Login onLogin={setUser} recoveryMode={recoveryMode} onRecoveryComplete={() => setRecoveryMode(false)} lang={lang}/>;

  const filteredAppointments = appointments.filter(a => a.status !== 'cancelled' && (statusFilter === 'all' || a.status === statusFilter) && `${a.client_name} ${a.client_phone} ${a.barber_services?.name || ''}`.toLowerCase().includes(search.toLowerCase()));
  const cancelledAppointments = appointments.filter(a => a.status === 'cancelled' && Date.now() - new Date(a.cancelled_at || a.created_at).getTime() < 3 * 24 * 60 * 60 * 1000 && `${a.client_name} ${a.client_phone} ${a.barber_services?.name || ''}`.toLowerCase().includes(search.toLowerCase()));
  const visibleReviews = reviews.filter(r => reviewFilter === 'all' || r.status === reviewFilter);
  const currentTitle = nav.find(n => n.id === section)?.label || adminLabels[lang]?.[0] || adminLabels.uk[0];

  return <div className="adminShell">
    <aside className={`adminSidebar ${mobileNav ? 'isOpen' : ''}`}>
      <a className="adminBrand" href={`${import.meta.env.BASE_URL}#/`}><img src={`${import.meta.env.BASE_URL}images/yaro-logo.webp`}/><span>YARO<small>BARBERIA ADMIN</small></span></a>
      <div className="adminNavLabel">{t("РОБОЧИЙ ПРОСТІР",lang)}</div>
      <nav>{nav.map(item => <button key={item.id} className={section === item.id ? 'active' : ''} onClick={() => { setSection(item.id); setMobileNav(false); }}><item.icon size={17}/>{item.label}{item.id === 'appointments' && stats.pending > 0 && <b>{stats.pending}</b>}</button>)}</nav>
      <div className="adminSideBottom"><div className="adminUser"><span className="adminUserAvatar">Y</span><div><strong>YARO MASTER</strong><small>{user.email}</small></div></div><button className="adminLogout" onClick={logout}><LogOut size={16}/> {t("Вийти",lang)}</button><a href={`${import.meta.env.BASE_URL}#/`} className="backSite">← {t("Повернутися на сайт",lang)}</a></div>
    </aside>
    <main className="adminMain">
      <header className="adminTopbar"><div className="adminLangSwitch" role="group" aria-label="Language"><button aria-pressed={lang==='uk'} onClick={()=>setLang('uk')}>🇺🇦 UA</button><button aria-pressed={lang==='ru'} onClick={()=>setLang('ru')}>🇷🇺 RU</button><button aria-pressed={lang==='es'} onClick={()=>setLang('es')}>🇪🇸 ES</button><button aria-pressed={lang==='en'} onClick={()=>setLang('en')}>🇬🇧 EN</button></div><button className="adminMobileMenu" onClick={() => setMobileNav(v => !v)}><Menu/></button><div><span className="adminEyebrow">YARO BARBERIA / CONTROL</span><h1>{currentTitle}</h1></div><div className="adminTopActions"><span className="adminLive"><i/> {t("СИСТЕМА АКТИВНА",lang)}</span><button onClick={loadData} title={t("Оновити дані",lang)}><RefreshCw size={17}/></button></div></header>
      {notice && <div className="adminNotice"><span>{notice}</span><button onClick={() => setNotice('')}><X size={15}/></button></div>}
      {loading && <div className="adminLoading small"><RefreshCw className="spin"/> Оновлення даних…</div>}
      {section === 'overview' && <section className="adminContent"><div className="adminWelcome"><div><p className="adminEyebrow">{panelLocale[lang] || panelLocale.uk}</p><h2>{t("Вітаємо",lang)}, <em>YARO.</em></h2><p>{t("Ось що відбувається сьогодні у вашому барбершопі.",lang)}</p></div><div className="welcomeDate">{new Date().toLocaleDateString(({uk:'uk-UA',ru:'ru-RU',es:'es-ES',en:'en-GB'}[lang]||'uk-UA'), { dateStyle: 'full', timeZone: 'Europe/Kyiv' })}</div></div>
        <div className="adminStats"><Stat icon={CalendarDays} label={t("Записи сьогодні",lang)} value={stats.today}/></div>
        <div className="adminPanel"><div className="adminPanelHead"><div><p className="adminEyebrow">{t('ОСТАННЯ АКТИВНІСТЬ',lang)}</p><h3>{t("ОСТАННІ ЗАПИСИ",lang)}</h3></div><button className="adminTextButton" onClick={() => setSection('appointments')}>{t("Усі записи ↗",lang)}</button></div><AppointmentTable rows={appointments.filter(a => a.status !== 'cancelled').slice(0, 6)} onStatus={updateAppointment} statusLabels={statusLabels} lang={lang}/></div>
        <div className="adminQuickGrid"><Quick icon={Scissors} title={t("Послуги",lang)} text={`${serviceRows.length} ${lang==="ru"?"услуг в каталоге":lang==="es"?"servicios en catálogo":lang==="en"?"services in catalog":"послуг у каталозі"}`} onClick={() => setSection('services')}/><Quick icon={Images} title={t("Галерея",lang)} text={`${works.filter(w => w.published).length} ${lang==="ru"?"опубликованных работ":lang==="es"?"trabajos publicados":lang==="en"?"published works":"опублікованих робіт"}`} onClick={() => setSection('portfolio')}/><Quick icon={Star} title={t("Відгуки",lang)} text={`${reviews.filter(r => r.status === 'pending').length} ${lang==="ru"?"ожидают модерации":lang==="es"?"pendientes de moderación":lang==="en"?"awaiting moderation":"очікують модерації"}`} onClick={() => setSection('reviews')}/></div>
      </section>}
      {section === 'appointments' && <section className="adminContent"><div className="adminToolbar"><div className="adminSearch"><Search size={16}/><input value={search} onChange={e => setSearch(e.target.value)} placeholder={t("Назва роботи (необов’язково)",lang)}/></div><select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}><option value="all">{t("Усі статуси",lang)}</option>{['pending','confirmed','completed','cancelled'].map(s => <option value={s} key={s}>{statusLabels?.[s] || statusLocale.uk[s] || s}</option>)}</select></div><div className="adminPanel"><div className="adminPanelHead"><div><p className="adminEyebrow">{t("КЕРУВАННЯ ЗАПИСАМИ",lang)}</p><h3>{t('ЗАПИСИ КЛІЄНТІВ',lang)} <span className="adminCount">{filteredAppointments.length}</span></h3></div></div><AppointmentTable rows={filteredAppointments} onStatus={updateAppointment} statusLabels={statusLabels} lang={lang}/></div><div className="adminPanel" style={{marginTop:24}}><div className="adminPanelHead"><div><p className="adminEyebrow">{t("АРХІВ",lang)}</p><h3>{t('СКАСОВАНІ ЗАПИСИ',lang)} <span className="adminCount">{cancelledAppointments.length}</span></h3></div><button className="adminIconButton" type="button" onClick={() => setShowCancelledAppointments(v => !v)}>{showCancelledAppointments ? <><EyeOff size={16}/> {lang === 'en' ? 'Hide cancelled' : lang === 'es' ? 'Ocultar canceladas' : lang === 'ru' ? 'Скрыть отменённые' : 'Приховати скасовані'}</> : <><Eye size={16}/> {lang === 'en' ? 'Show cancelled' : lang === 'es' ? 'Mostrar canceladas' : lang === 'ru' ? 'Показать отменённые' : 'Показати скасовані'}</>}</button></div>{showCancelledAppointments && <AppointmentTable rows={cancelledAppointments} onStatus={updateAppointment} statusLabels={statusLabels} lang={lang}/>}</div></section>}
      {section === 'services' && <section className="adminContent"><div className="adminPanel"><div className="adminPanelHead"><div><p className="adminEyebrow">{t("КАТАЛОГ ПОСЛУГ",lang)}</p><h3>{t("ПОСЛУГИ ТА ВАРТІСТЬ",lang)}</h3></div><button className="adminGoldButton" onClick={() => setServiceForm({ id: '', name: '', description: '', duration_minutes: 30, price: 20, active: true })}><Plus size={15}/> {t("ДОДАТИ ПОСЛУГУ",lang)}</button></div><div className="adminServiceList">{serviceRows.map(s => <div className="adminServiceRow" key={s.id}><div className="adminServiceIcon"><Scissors size={18}/></div><div className="adminServiceInfo"><strong>{localizedService(s,lang).name}</strong><small>{localizedService(s,lang).description || (lang==='uk'?'Послуга YARO':lang==='ru'?'Услуга YARO':lang==='es'?'Servicio YARO':'YARO service')} · {s.duration_minutes} min</small></div><strong className="adminServicePrice">{money(s.price)}</strong><span className={`adminStatus ${s.active ? 'published' : 'hidden'}`}>{s.active ? 'Активна' : 'Приховано'}</span><button className="adminIconButton" onClick={() => setServiceForm({ ...s })}>{t("Редагувати",lang)}</button><button className="adminIconButton" onClick={() => toggleService(s)}>{s.active ? <EyeOff size={16}/> : <Eye size={16}/>}</button></div>)}</div></div>
        {serviceForm && <div className="adminModalBackdrop" onClick={() => setServiceForm(null)}><form className="adminModal" onSubmit={saveService} onClick={e => e.stopPropagation()}><button type="button" className="adminModalClose" onClick={() => setServiceForm(null)}><X/></button><p className="adminEyebrow">{t("РЕДАГУВАННЯ ПОСЛУГИ",lang)}</p><h3>{serviceRows.some(s => s.id === serviceForm.id) ? t('РЕДАГУВАТИ ПОСЛУГУ',lang) : t('НОВА ПОСЛУГА',lang)}</h3><label>{t("Системний ID",lang)}<input value={serviceForm.id} disabled={serviceRows.some(s => s.id === serviceForm.id)} onChange={e => setServiceForm({ ...serviceForm, id: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-') })} required/></label><label>{t("Назва",lang)}<input value={serviceForm.name} onChange={e => setServiceForm({ ...serviceForm, name: e.target.value })} required/></label><label>{t("Опис",lang)}<textarea value={serviceForm.description || ''} onChange={e => setServiceForm({ ...serviceForm, description: e.target.value })}/></label><div className="adminFormCols"><label>{t("Ціна (€)",lang)}<input type="number" min="0" step="0.5" value={serviceForm.price} onChange={e => setServiceForm({ ...serviceForm, price: e.target.value })} required/></label><label>{t("Тривалість (хв)",lang)}<input type="number" min="5" max="240" step="5" value={serviceForm.duration_minutes} onChange={e => setServiceForm({ ...serviceForm, duration_minutes: e.target.value })} required/></label></div><label className="adminCheck"><input type="checkbox" checked={serviceForm.active} onChange={e => setServiceForm({ ...serviceForm, active: e.target.checked })}/> {t("Послуга доступна на сайті",lang)}</label><button className="adminPrimary">{t("ЗБЕРЕГТИ ПОСЛУГУ",lang)}</button></form></div>}
      </section>}
      {section === 'portfolio' && <section className="adminContent"><div className="adminPanel"><div className="adminPanelHead"><div><p className="adminEyebrow">{t("ПОРТФОЛІО МАЙСТРА",lang)}</p><h3>{t("ГАЛЕРЕЯ РОБІТ",lang)}</h3></div><span className="adminCount">{works.filter(w => !/^YARO_FEATURED_[1-4]$/.test(w.title)).length} фото</span></div><form className="adminUploadForm" onSubmit={uploadMasterPhoto}><label className="adminFilePick"><Upload size={20}/><span>{masterPhotoFile ? masterPhotoFile.name : "ЗМІНИТИ ФОТО МАЙСТРА"}</span><small>JPG, PNG, WEBP · до 6 МБ</small><input type="file" accept="image/*" onChange={e => setMasterPhotoFile(e.target.files?.[0] || null)} required/></label><button className="adminGoldButton" disabled={!masterPhotoFile}>ОНОВИТИ ФОТО МАЙСТРА</button></form><div className="adminFeaturedPhotos"><h4>ОСНОВНІ ФОТО ПОРТФОЛІО</h4><p>Замініть будь-яке з чотирьох фото, які показуються на сторінці «Про майстра». Нове зображення з’явиться на сайті після збереження.</p><div className="adminFeaturedGrid">{[1,2,3,4].map(index => { const row = works.find(item => item.title === `YARO_FEATURED_${index}`); return <form className="adminFeaturedCard" key={index} onSubmit={event => saveFeaturedPhoto(index,event)}><strong>Фото №{index}</strong>{row?.image_url && <img src={row.image_url} alt={`Поточне фото портфоліо №${index}`}/>}<label className="adminFilePick"><Upload size={16}/><span>{featuredPhotoFiles[index]?.name || "ОБРАТИ НОВЕ ФОТО"}</span><small>JPG, PNG, WEBP · до 6 МБ</small><input type="file" accept="image/*" onChange={event => setFeaturedPhotoFiles(current => ({...current,[index]:event.target.files?.[0] || null}))} required/></label><button className="adminGoldButton" disabled={!featuredPhotoFiles[index]}>ЗБЕРЕГТИ ФОТО №{index}</button></form>; })}</div></div><form className="adminUploadForm" onSubmit={uploadWork}><label className="adminFilePick"><Upload size={20}/><span>{workFile ? workFile.name : t("ОБРАТИ ФОТОГРАФІЮ",lang)}</span><small>{t("JPG, PNG, WEBP · до 6 МБ",lang)}</small><input type="file" accept="image/*" onChange={e => setWorkFile(e.target.files?.[0] || null)} required/></label><input value={workTitle} onChange={e => setWorkTitle(e.target.value)} placeholder={t("Пошук за ім’ям, телефоном або послугою…",lang)}/><button className="adminGoldButton"><Plus size={15}/> {t("ЗАВАНТАЖИТИ",lang)}</button></form><div className="adminWorkGrid">{works.filter(w => !/^YARO_FEATURED_[1-4]$/.test(w.title)).map(w => <article className="adminWorkCard" key={w.id}><img src={w.image_url} alt={w.title}/><div><strong>{w.title}</strong><span className={`adminStatus ${w.published ? 'published' : 'hidden'}`}>{w.published ? 'Опубліковано' : 'Приховано'}</span></div><footer><button onClick={() => { setEditingWork({ ...w }); setEditWorkFile(null); }}><Pencil size={14}/> Редагувати</button><button onClick={() => toggleWork(w)}>{w.published ? <><EyeOff size={14}/> {t("Приховати",lang)}</> : <><Eye size={14}/> {t("Опублікувати",lang)}</>}</button><button className="danger" onClick={() => deleteWork(w)}><Trash2 size={14}/> {t("Видалити",lang)}</button></footer></article>)}</div>{editingWork && <div className="adminModalBackdrop" onClick={() => { setEditingWork(null); setEditWorkFile(null); }}><form className="adminModal" onSubmit={saveWorkEdit} onClick={e => e.stopPropagation()}><button type="button" className="adminModalClose" onClick={() => { setEditingWork(null); setEditWorkFile(null); }}><X/></button><p className="adminEyebrow">YARO · PORTFOLIO</p><h3>РЕДАГУВАТИ РОБОТУ</h3><div className="adminEditPreview"><img src={editWorkFile ? URL.createObjectURL(editWorkFile) : editingWork.image_url} alt={editingWork.title}/></div><label>Назва роботи<input value={editingWork.title || ""} onChange={e => setEditingWork({ ...editingWork, title: e.target.value })} maxLength={100} required/></label><label className="adminFilePick"><Upload size={18}/><span>{editWorkFile ? editWorkFile.name : "ЗАМІНИТИ ФОТОГРАФІЮ (НЕОБОВ’ЯЗКОВО)"}</span><small>JPG, PNG, WEBP · до 6 МБ</small><input type="file" accept="image/*" onChange={e => setEditWorkFile(e.target.files?.[0] || null)}/></label><button className="adminPrimary">ЗБЕРЕГТИ ЗМІНИ</button></form></div>}{works.filter(w => !/^YARO_FEATURED_[1-4]$/.test(w.title)).length === 0 && <p className="adminEmpty">{t("Галерея поки порожня. Додайте першу роботу.",lang)}</p>}</div></section>}
      {section === 'reviews' && <section className="adminContent"><div className="adminToolbar"><select value={reviewFilter} onChange={e => setReviewFilter(e.target.value)}><option value="all">{t("Усі відгуки",lang)}</option><option value="pending">{t("Очікують модерації",lang)}</option><option value="published">{t("Опубліковані",lang)}</option><option value="hidden">{t("Приховані",lang)}</option></select></div><div className="adminReviewList">{visibleReviews.map(r => <article className="adminReviewCard" key={r.id}><div className="adminReviewHead"><div><strong>{r.client_name}</strong><small>{dateTime(r.created_at,lang)}</small></div><span className={`adminStatus ${r.status}`}>{statusLabels?.[r.status] || statusLocale.uk[r.status] || r.status}</span></div><div className="adminStars">{'★'.repeat(r.rating || 5)}<span>{'★'.repeat(5-(r.rating || 5))}</span></div><p>{r.message}</p><footer>{r.status !== 'published' && <button onClick={() => updateReview(r.id, { status: 'published' })}><Check size={14}/> {t("Опублікувати",lang)}</button>}{r.status === 'published' && <button onClick={() => updateReview(r.id, { status: 'hidden' })}><EyeOff size={14}/> {t("Приховати",lang)}</button>}{r.status !== 'pending' && <button onClick={() => updateReview(r.id, { status: 'pending' })}>{t("Повернути на модерацію",lang)}</button>}<button className="danger" onClick={() => deleteReview(r.id)}><Trash2 size={14}/> {t("Видалити",lang)}</button></footer></article>)}{visibleReviews.length === 0 && <p className="adminEmpty">{t("У цій категорії відгуків немає.",lang)}</p>}</div></section>}
      {section === 'settings' && <section className="adminContent"><div className="adminPanel adminSchedule"><p className="adminEyebrow">{t("ГРАФІК РОБОТИ",lang)}</p><h3>{t("ГРАФІК YARO",lang)}</h3><div className="scheduleLine"><span>{t("Понеділок – П’ятниця",lang)}</span><strong>10:00 – 19:00</strong></div><div className="scheduleLine"><span>{t("Субота",lang)}</span><strong>10:00 – 15:00</strong></div><div className="scheduleLine"><span>{t("Неділя",lang)}</span><strong className="mutedValue">{t("Вихідний",lang)}</strong></div><div className="scheduleLine"><span>{t("Крок між записами",lang)}</span><strong>{t("30 хвилин",lang)}</strong></div><p className="adminHint">{t("Поточний графік відповідає налаштуванням форми онлайн-запису. Редагування графіка та винятків (відпустка, додаткові вихідні) буде додано в окремому календарному модулі.",lang)}</p></div></section>}
    </main>
  </div>;
}

function Stat({ icon: Icon, label, value }) { return <div className="adminStat"><span><Icon size={19}/></span><small>{label}</small><strong>{value}</strong></div>; }
function Quick({ icon: Icon, title, text, onClick }) { return <button className="adminQuick" onClick={onClick}><Icon size={20}/><strong>{title}</strong><span>{text}</span><b>↗</b></button>; }
function AppointmentTable({ rows = [], onStatus = () => {}, statusLabels = statusLocale.uk, lang="uk" }) { return <div className="adminTableWrap"><table className="adminTable"><thead><tr><th>{t("КЛІЄНТ",lang)}</th><th>{t("ПОСЛУГА",lang)}</th><th>{t("ДАТА / ЧАС",lang)}</th><th>{t("СТАТУС",lang)}</th><th>{t("ДІЇ",lang)}</th></tr></thead><tbody>{rows.map(a => <tr key={a.id}><td><strong>{a.client_name}</strong><small><Phone size={11}/> {a.client_phone}</small></td><td>{a.barber_services?.name || a.service_id}</td><td>{dateTime(a.starts_at,lang)}</td><td><span className={`adminStatus ${a.status}`}>{statusLabels?.[a.status] || a.status}</span></td><td><select aria-label={t("Змінити статус запису",lang)} value={a.status} onChange={e => onStatus(a.id, e.target.value)}><option value="pending">{t("Очікує підтвердження",lang)}</option><option value="confirmed">{t("Підтверджено",lang)}</option><option value="completed">{t("Виконано",lang)}</option><option value="cancelled">{t("Скасовано",lang)}</option></select></td></tr>)}</tbody></table>{rows.length === 0 && <p className="adminEmpty">{t("Записів поки немає.",lang)}</p>}</div>; }
