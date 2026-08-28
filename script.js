const DEFAULT_SETTINGS = {
  bride: 'Анна', groom: 'Максим', eventDate: '2026-09-12T16:00:00+04:00',
  eventDateText: '12 сентября 2026', venueName: 'Ресторан «Сад»',
  venueAddress: 'г. Ереван, ул. Примерная, 12', mapUrl: 'https://maps.google.com',
  rsvpDeadline: '20 августа 2026', heroImage: '', accent: '#7b6f58',
  storyText: 'Когда-то мы просто встретились. Потом появились долгие разговоры, совместные поездки и тысячи маленьких моментов, которые стали нашей общей жизнью.',
  dressCode: 'Будем рады видеть вас в вечерних образах спокойных природных оттенков.',
  flowers: 'Вместо букетов можно подарить бутылку любимого вина для нашей семейной коллекции.',
  gifts: 'Главный подарок для нас — ваше присутствие. Остальное можно удобно поместить в конверт.'
};
let SETTINGS = {...DEFAULT_SETTINGS};
const $ = s => document.querySelector(s);
const config = window.INVITE_CONFIG || {};
const isConfigured = config.supabaseUrl && !config.supabaseUrl.includes('PASTE_') && config.supabaseAnonKey && !config.supabaseAnonKey.includes('PASTE_');
const db = isConfigured ? window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey) : null;

function initials(){ return `${SETTINGS.bride?.[0]||''} · ${SETTINGS.groom?.[0]||''}`.toUpperCase(); }
function applySettings(){
  $('#brideName').textContent=SETTINGS.bride; $('#groomName').textContent=SETTINGS.groom;
  $('#eventDateText').textContent=SETTINGS.eventDateText; $('#venueName').textContent=SETTINGS.venueName;
  $('#venueAddress').textContent=SETTINGS.venueAddress; $('#mapLink').href=SETTINGS.mapUrl;
  $('#rsvpDeadline').textContent=SETTINGS.rsvpDeadline; $('#signatureNames').textContent=`${SETTINGS.bride} и ${SETTINGS.groom}`;
  $('#brandTop').textContent=initials(); $('#brandFooter').textContent=initials();
  $('#storyText').textContent=SETTINGS.storyText; $('#dressCodeText').textContent=SETTINGS.dressCode;
  $('#flowersText').textContent=SETTINGS.flowers; $('#giftsText').textContent=SETTINGS.gifts;
  document.documentElement.style.setProperty('--accent', SETTINGS.accent || DEFAULT_SETTINGS.accent);
  document.documentElement.style.setProperty('--accent-dark', SETTINGS.accent || DEFAULT_SETTINGS.accent);
  const photo=$('#heroPhoto'); photo.style.backgroundImage=SETTINGS.heroImage ? `linear-gradient(rgba(20,24,20,.28),rgba(20,24,20,.55)),url("${SETTINGS.heroImage.replaceAll('"','%22')}")` : '';
  photo.classList.toggle('has-image',Boolean(SETTINGS.heroImage));
  document.title=`${SETTINGS.bride} & ${SETTINGS.groom} — Приглашение`;
}
async function loadSettings(){
  if(!db){ applySettings(); return; }
  const {data,error}=await db.from('event_settings').select('settings').eq('event_id',config.eventId).maybeSingle();
  if(!error && data?.settings) SETTINGS={...DEFAULT_SETTINGS,...data.settings};
  applySettings(); updateCountdown();
}
function updateCountdown(){
  const diff=Math.max(0,new Date(SETTINGS.eventDate).getTime()-Date.now());
  $('#days').textContent=String(Math.floor(diff/86400000)).padStart(2,'0');
  $('#hours').textContent=String(Math.floor((diff%86400000)/3600000)).padStart(2,'0');
  $('#minutes').textContent=String(Math.floor((diff%3600000)/60000)).padStart(2,'0');
  $('#seconds').textContent=String(Math.floor((diff%60000)/1000)).padStart(2,'0');
}
function setupReveal(){ const o=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('visible');o.unobserve(e.target)}}),{threshold:.12}); document.querySelectorAll('.reveal').forEach(x=>o.observe(x)); }
function showToast(text){ const t=$('#toast');t.textContent=text;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2600); }
function setupAttendanceToggle(){ document.querySelectorAll('input[name="attendance"]').forEach(r=>r.addEventListener('change',()=>{const c=r.value==='yes'&&r.checked;['#guestCountLabel','#childrenLabel','#drinksField','#foodLabel'].forEach(s=>$(s).classList.toggle('hidden',!c));$('#guestCount').disabled=!c;})); }
function setupRsvp(){ const f=$('#rsvpForm'),b=f.querySelector('button[type="submit"]'); if(!isConfigured)$('#formStatus').textContent='Демо-режим: подключите Supabase по инструкции.';
 f.addEventListener('submit',async e=>{e.preventDefault();const a=document.querySelector('input[name="attendance"]:checked')?.value,n=$('#guestName').value.trim();if(!n||!a)return;if(!db)return showToast('Сначала подключите Supabase');b.disabled=true;b.textContent='Сохраняем…';const {error}=await db.from('rsvp_responses').insert({event_id:config.eventId,guest_name:n,phone:$('#guestPhone').value.trim(),attendance:a,guest_count:a==='yes'?Number($('#guestCount').value):0,children_count:a==='yes'?Number($('#childrenCount').value):0,drinks:a==='yes'?[...document.querySelectorAll('input[name="drinks"]:checked')].map(x=>x.value).join(', '):'',food_preferences:a==='yes'?$('#foodPreferences').value.trim():'',comment:$('#guestComment').value.trim()});b.disabled=false;b.textContent='Отправить ответ';if(error){$('#formStatus').textContent='Не удалось сохранить. Попробуйте ещё раз.';return showToast('Ошибка отправки')}f.reset();$('#formStatus').textContent='Спасибо! Ваш ответ сохранён.';showToast('Ответ сохранён ✓');}); }
applySettings(); loadSettings(); updateCountdown(); setInterval(updateCountdown,1000); setupReveal(); setupAttendanceToggle(); setupRsvp();
