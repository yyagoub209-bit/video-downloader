/* Video Downloader — frontend logic (vanilla JS).
   No secrets here: all provider keys live on the server (server/.env). */
(() => {
'use strict';

// ---- Config: set to your deployed backend, or leave '' if same origin ----
const API_BASE = '';

// ---- Platforms ----
const HOSTS = {
  youtube:   ['youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be'],
  tiktok:    ['tiktok.com', 'vm.tiktok.com', 'vt.tiktok.com'],
  instagram: ['instagram.com'],
  facebook:  ['facebook.com', 'm.facebook.com', 'fb.watch', 'fb.com']
};

// ---- Translations ----
const T = {
  en: {nav_how:'How it works',nav_faq:'FAQ',nav_contact:'Contact',h1:'Download Videos Easily',
   sub:'Paste a link from YouTube, TikTok, Instagram or Facebook, preview it, and pick a format. For content you own or have permission to save.',
   auto:'Auto-detect',ph:'Paste a video link',paste:'Paste',download:'Download',busy:'Checking…',
   legal:'Only download content you own, that is in the public domain, or that you have permission to save. You are responsible for following each platform’s terms.',
   about_t:'About Us',about_p:'Video Downloader is a simple tool that sends your link to an authorized service and returns only the download options that service allows. We don’t bypass protections, DRM or access restrictions, and you never need an account.',
   how_t:'How it works',s1_t:'Paste the link',s1_p:'We check it and detect the platform.',s2_t:'Preview',s2_p:'Title and thumbnail appear when the platform provides them.',s3_t:'Choose a format',s3_p:'Only the formats the service is allowed to offer are listed.',
   faq_t:'FAQ',q1:'Why do I see “no download options”?',a1:'The platform or the licensed service doesn’t allow saving that video, it’s private, or no download service is configured on this server.',q2:'Do I need an account?',a2:'No. Allowed downloads work without signing in.',q3:'Can I download any video?',a3:'No. Only content you own or have permission to save, and never protected (DRM) or private content.',
   priv_t:'Privacy Policy',priv_p:'We process the link you submit only to return its preview and download options. We don’t require accounts and don’t sell data. Server logs (IP, time, error codes) are kept briefly for security and abuse prevention.',
   terms_t:'Terms of Service',terms_p:'By using this site you confirm you have the rights or permission to download the content and that you will follow the terms of the source platform and applicable copyright law. Abuse, automated flooding and attempts to bypass protections are prohibited.',
   contact_t:'Contact Us',c_name:'Name',c_msg:'Message',send:'Send message',
   e_empty:'Paste a video link first.',e_invalid:'This isn’t a valid https link.',e_unsupported:'This link isn’t from a supported platform.',e_mismatch:'The link doesn’t match the selected platform.',
   e_net:'Couldn’t reach the server. Check your connection and try again.',e_server:'The server couldn’t process this link.',e_none:'No download options are available for this video.',
   e_clip:'Clipboard access was blocked. Paste manually with Ctrl+V.',ready:'Ready. Choose a format.',saving:'Downloading…',saved:'Download finished.',
   opened:'The file opened in a new tab because the host blocks in-page downloads.',c_ok:'Message sent. Thank you!',c_bad:'Fill in all fields with a valid email.',c_fail:'Couldn’t send the message. Try again later.'},
  ar: {nav_how:'كيف يعمل',nav_faq:'الأسئلة الشائعة',nav_contact:'اتصل بنا',h1:'حمّل الفيديوهات بسهولة',
   sub:'الصق رابطًا من يوتيوب أو تيك توك أو إنستغرام أو فيسبوك، شاهد المعاينة، واختر الصيغة. للمحتوى الذي تملكه أو لديك إذن بحفظه.',
   auto:'تحديد تلقائي',ph:'الصق رابط الفيديو',paste:'لصق',download:'تحميل',busy:'جارٍ الفحص…',
   legal:'حمّل فقط المحتوى الذي تملكه أو المتاح للعموم أو الذي لديك إذن بحفظه. أنت مسؤول عن الالتزام بشروط كل منصة.',
   about_t:'من نحن',about_p:'Video Downloader أداة بسيطة ترسل رابطك إلى خدمة مصرّح بها وتعرض فقط خيارات التنزيل التي تسمح بها. لا نتجاوز أنظمة الحماية أو DRM أو قيود الوصول، ولا تحتاج إلى حساب.',
   how_t:'كيف يعمل',s1_t:'الصق الرابط',s1_p:'نتحقق منه ونحدد المنصة.',s2_t:'المعاينة',s2_p:'يظهر العنوان والصورة المصغرة عندما توفرها المنصة.',s3_t:'اختر الصيغة',s3_p:'تُعرض فقط الصيغ المسموح للخدمة بتقديمها.',
   faq_t:'الأسئلة الشائعة',q1:'لماذا تظهر «لا توجد خيارات تنزيل»؟',a1:'المنصة أو الخدمة المرخصة لا تسمح بحفظ هذا الفيديو، أو أنه خاص، أو لم تُضبط خدمة تنزيل على هذا الخادم.',q2:'هل أحتاج إلى حساب؟',a2:'لا. التنزيلات المسموحة تعمل دون تسجيل الدخول.',q3:'هل يمكنني تحميل أي فيديو؟',a3:'لا. فقط المحتوى الذي تملكه أو لديك إذن بحفظه، ولا المحتوى المحمي (DRM) أو الخاص.',
   priv_t:'سياسة الخصوصية',priv_p:'نعالج الرابط الذي ترسله فقط لإرجاع المعاينة وخيارات التنزيل. لا نطلب حسابات ولا نبيع البيانات. تُحفظ سجلات الخادم (العنوان والوقت ورموز الأخطاء) لفترة قصيرة لأغراض الأمان ومنع إساءة الاستخدام.',
   terms_t:'شروط الخدمة',terms_p:'باستخدامك الموقع تؤكد أن لديك الحقوق أو الإذن لتنزيل المحتوى، وأنك ستلتزم بشروط المنصة المصدر وقوانين حقوق النشر. يُمنع إساءة الاستخدام والطلبات الآلية المفرطة ومحاولة تجاوز الحماية.',
   contact_t:'اتصل بنا',c_name:'الاسم',c_msg:'الرسالة',send:'إرسال الرسالة',
   e_empty:'الصق رابط الفيديو أولًا.',e_invalid:'هذا ليس رابط https صالحًا.',e_unsupported:'هذا الرابط ليس من منصة مدعومة.',e_mismatch:'الرابط لا يطابق المنصة المحددة.',
   e_net:'تعذر الوصول إلى الخادم. تحقق من الاتصال وحاول مجددًا.',e_server:'تعذر على الخادم معالجة هذا الرابط.',e_none:'لا توجد خيارات تنزيل متاحة لهذا الفيديو.',
   e_clip:'تم حظر الوصول إلى الحافظة. الصق يدويًا بـ Ctrl+V.',ready:'جاهز. اختر الصيغة.',saving:'جارٍ التنزيل…',saved:'اكتمل التنزيل.',
   opened:'فُتح الملف في تبويب جديد لأن المضيف يمنع التنزيل داخل الصفحة.',c_ok:'تم إرسال رسالتك. شكرًا لك!',c_bad:'املأ كل الحقول وأدخل بريدًا صالحًا.',c_fail:'تعذر إرسال الرسالة. حاول لاحقًا.'}
};

const $ = id => document.getElementById(id);
const el = {url:$('url'),platform:$('platform'),go:$('goBtn'),paste:$('pasteBtn'),msg:$('msg'),prog:$('progress'),bar:$('bar'),pct:$('pct'),
  result:$('result'),thumb:$('thumb'),title:$('title'),author:$('author'),formats:$('formats'),badges:document.querySelectorAll('#badges span')};
let lang = localStorage.getItem('vd_lang') || (navigator.language.startsWith('ar') ? 'ar' : 'en');
const t = k => T[lang][k] || k;

// ---- i18n / theme ----
function applyLang() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  document.querySelectorAll('[data-i18n]').forEach(n => n.textContent = t(n.dataset.i18n));
  document.querySelectorAll('[data-i18n-ph]').forEach(n => n.placeholder = t(n.dataset.i18nPh));
  $('langBtn').textContent = lang === 'ar' ? 'English' : 'العربية';
  localStorage.setItem('vd_lang', lang);
}
function applyTheme(th) {
  document.documentElement.dataset.theme = th;
  $('themeBtn').textContent = th === 'dark' ? '☾' : '☀';
  localStorage.setItem('vd_theme', th);
}
$('langBtn').onclick = () => { lang = lang === 'ar' ? 'en' : 'ar'; applyLang(); };
$('themeBtn').onclick = () => applyTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
applyTheme(localStorage.getItem('vd_theme') || 'dark');
applyLang();
$('yr').textContent = new Date().getFullYear();

// ---- Messages ----
function say(text, type = 'info') {
  el.msg.hidden = !text; el.msg.textContent = text || ''; el.msg.className = 'msg ' + type;
}
function setProgress(p) {
  el.prog.hidden = p === null;
  if (p === null) return;
  const indet = p < 0;
  el.bar.parentElement.classList.toggle('indet', indet);
  el.bar.style.width = indet ? '' : p + '%';
  el.pct.textContent = indet ? '' : Math.round(p) + '%';
}

// ---- URL validation ----
function detect(raw) {
  let u;
  try { u = new URL(raw.trim()); } catch { return {error: 'e_invalid'}; }
  if (u.protocol !== 'https:') return {error: 'e_invalid'};
  const h = u.hostname.toLowerCase().replace(/^www\./, '');
  const p = Object.keys(HOSTS).find(k => HOSTS[k].some(d => h === d || h.endsWith('.' + d)));
  return p ? {platform: p, url: u.href} : {error: 'e_unsupported'};
}
function markBadge(p) { el.badges.forEach(b => b.classList.toggle('on', b.dataset.p === p)); }
el.url.addEventListener('input', () => {
  const d = detect(el.url.value);
  markBadge(d.platform);
  if (d.platform && el.platform.value === 'auto') say('');
});

el.paste.onclick = async () => {
  try { el.url.value = (await navigator.clipboard.readText()).trim(); el.url.dispatchEvent(new Event('input')); }
  catch { say(t('e_clip'), 'err'); }
};

// ---- Main flow ----
$('form').addEventListener('submit', async e => {
  e.preventDefault();
  el.result.hidden = true;
  const raw = el.url.value.trim();
  if (!raw) return say(t('e_empty'), 'err');
  const d = detect(raw);
  if (d.error) return say(t(d.error), 'err');
  if (el.platform.value !== 'auto' && el.platform.value !== d.platform) return say(t('e_mismatch'), 'err');

  el.go.disabled = true; el.go.textContent = t('busy'); say(''); setProgress(-1);
  try {
    const r = await fetch(API_BASE + '/api/info', {
      method: 'POST', headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({url: d.url, platform: d.platform})
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(data.error || t('e_server'));
    render(data);
  } catch (err) {
    say(err instanceof TypeError ? t('e_net') : err.message, 'err');
  } finally {
    setProgress(null); el.go.disabled = false; el.go.textContent = t('download');
  }
});

function render(d) {
  el.title.textContent = d.title || '';
  el.author.textContent = d.author || '';
  el.thumb.src = d.thumbnail && /^https:\/\//.test(d.thumbnail) ? d.thumbnail : '';
  el.thumb.style.display = el.thumb.src ? '' : 'none';
  el.formats.replaceChildren();
  const list = Array.isArray(d.formats) ? d.formats : [];
  list.forEach(f => {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fmt'; b.textContent = f.label;
    if (f.size) { const s = document.createElement('small'); s.textContent = f.size; b.append(s); }
    b.onclick = () => save(f, d.title);
    el.formats.append(b);
  });
  el.result.hidden = !(d.title || list.length);
  // Server note (e.g. "no provider configured") or generic none message
  if (!list.length) say(d.notice || t('e_none'), 'info'); else say(t('ready'), 'ok');
}

// Download with real progress via streaming; falls back to opening the link if CORS blocks it.
async function save(f, title) {
  if (!/^https:\/\//.test(f.url)) return say(t('e_server'), 'err');
  say(t('saving'), 'info'); setProgress(0);
  try {
    const r = await fetch(f.url);
    if (!r.ok || !r.body) throw new Error('bad');
    const total = +r.headers.get('content-length') || 0, chunks = [];
    let got = 0; const rd = r.body.getReader();
    for (;;) {
      const {done, value} = await rd.read();
      if (done) break;
      chunks.push(value); got += value.length;
      setProgress(total ? got / total * 100 : -1);
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob(chunks));
    a.download = (title || 'video').replace(/[\\/:*?"<>|]+/g, '_').slice(0, 80) + '.' + (f.ext || 'mp4');
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4e4);
    setProgress(100); say(t('saved'), 'ok');
  } catch {
    window.open(f.url, '_blank', 'noopener');
    setProgress(null); say(t('opened'), 'info');
  }
}

// ---- Contact form (posts to backend /api/contact) ----
$('contactForm').addEventListener('submit', async e => {
  e.preventDefault();
  const m = $('cMsg'); m.hidden = false;
  const body = {name: $('cName').value.trim(), email: $('cMail').value.trim(), message: $('cText').value.trim()};
  if (!body.name || !body.message || !/^\S+@\S+\.\S+$/.test(body.email)) { m.className = 'msg err'; m.textContent = t('c_bad'); return; }
  try {
    const r = await fetch(API_BASE + '/api/contact', {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)});
    if (!r.ok) throw 0;
    m.className = 'msg ok'; m.textContent = t('c_ok'); e.target.reset();
  } catch { m.className = 'msg err'; m.textContent = t('c_fail'); }
});
})();
