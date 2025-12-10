/* =========================
   Meetup Clone - script.js
   Adds: meeting view, expanded modal with image, voice assistant
   ========================= */

/* ---------- Data: events (9 images assumed present: assets/event1.jpg ... event9.jpg) ---------- */
const events = [
  { id: 1, title: "Tech Meetup", desc: "Explore latest tech trends and demos.", date: "2025-10-05", time: "18:00", img: "assets/event1.jpg", category: "Tech", host: "Ravi Kor", location: "Bangalore, Kormangala", participants: 42 },
  { id: 2, title: "Startup Pitch Night", desc: "Founders pitch to local investors.", date: "2025-10-10", time: "19:00", img: "assets/event2.jpg", category: "Startup", host: "Anita Shah", location: "Mumbai, Bandra", participants: 88 },
  { id: 3, title: "Art Festival", desc: "Local artists, stalls and live painting.", date: "2025-10-12", time: "11:00", img: "assets/event3.jpg", category: "Art", host: "ArtHouse Collective", location: "Pune, Koregaon", participants: 120 },
  { id: 4, title: "Music Night", desc: "Indie bands and acoustic sets.", date: "2025-10-15", time: "20:00", img: "assets/event4.jpg", category: "Music", host: "Rhythm Org", location: "Chennai, Nungambakkam", participants: 200 },
  { id: 5, title: "Data Science Workshop", desc: "Hands-on ML and data viz.", date: "2025-10-18", time: "09:30", img: "assets/event5.jpg", category: "Tech", host: "DS Labs", location: "Hyderabad, Hitech City", participants: 64 },
  { id: 6, title: "Yoga & Wellness", desc: "Morning yoga in the park.", date: "2025-10-20", time: "06:00", img: "assets/event6.jpg", category: "Wellness", host: "YogaWithMe", location: "Delhi, Lodhi Garden", participants: 30 },
  { id: 7, title: "Film Screening", desc: "Indie short film showcase.", date: "2025-10-22", time: "18:30", img: "assets/event7.jpg", category: "Film", host: "CinemaHub", location: "Bengaluru, MG Road", participants: 90 },
  { id: 8, title: "AI Workshop", desc: "Hands-on AI learning", date: "2025-10-25", time: "15:00", img: "assets/event8.jpg", category: "Tech", host: "David Lee", location: "Berlin", participants: 120 },
  { id: 9, title: "Dance Night", desc: "Groove to amazing beats", date: "2025-10-28", time: "20:00", img: "assets/event9.jpg", category: "Music", host: "Sophia White", location: "Dubai", participants: 250 }
];

/* ---------- State ---------- */
let filteredEvents = [...events];
let joinedEventIds = JSON.parse(localStorage.getItem('joinedEvents') || '[]');
let currentUser = JSON.parse(localStorage.getItem('meetupUser') || 'null');

/* ---------- DOM references ---------- */
const eventsContainer = document.getElementById('eventsContainer');
const joinedEventsList = document.getElementById('joinedEventsList');
const userInfo = document.getElementById('userInfo');
const categoryBar = document.getElementById('categoryBar');
const searchInput = document.getElementById('searchInput');
const loader = document.getElementById('loader');

/* detail modal references */
const detailModal = document.getElementById('detailModal');
const detailTitle = document.getElementById('detailTitle');
const detailDesc = document.getElementById('detailDesc');
const detailDateTime = document.getElementById('detailDateTime');
const detailLocation = document.getElementById('detailLocation');
const detailHost = document.getElementById('detailHost');
const detailParticipants = document.getElementById('detailParticipants');
const detailImg = document.getElementById('detailImg');
const detailJoinBtn = document.getElementById('detailJoinBtn');

/* meeting view references */
const meetingView = document.getElementById('meetingView');
const meetingTitle = document.getElementById('meetingTitle');
const meetingImage = document.getElementById('meetingImage');
const meetingParticipantsList = document.getElementById('meetingParticipants');
const leaveMeetingBtn = document.getElementById('leaveMeetingBtn');
const chatBox = document.getElementById('chatBox');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');

/* auth modal references */
const authModal = document.getElementById('authModal');
const authTitle = document.getElementById('authTitle');
const authForm = document.getElementById('authForm');
const authName = document.getElementById('authName');
const authEmail = document.getElementById('authEmail');
const switchAuthBtn = document.getElementById('switchAuth');

let isLogin = true;

/* ---------- Utilities ---------- */
function saveJoined() { localStorage.setItem('joinedEvents', JSON.stringify(joinedEventIds)); }
function saveUser() { localStorage.setItem('meetupUser', JSON.stringify(currentUser)); }

/* ---------- Render categories ---------- */
function getUniqueCategories() {
  const cats = Array.from(new Set(events.map(e => e.category)));
  return ['All', ...cats];
}
function renderCategories() {
  const cats = getUniqueCategories();
  categoryBar.innerHTML = '';
  cats.forEach((cat, i) => {
    const btn = document.createElement('button');
    btn.className = 'category' + (i === 0 ? ' active' : '');
    btn.textContent = cat;
    btn.onclick = () => {
      document.querySelectorAll('.category').forEach(c=>c.classList.remove('active'));
      btn.classList.add('active');
      filterByCategory(cat === 'All' ? null : cat);
    };
    categoryBar.appendChild(btn);
  });
}

/* ---------- Render events ---------- */
function createEventCard(e) {
  const card = document.createElement('article');
  card.className = 'event-card';
  card.setAttribute('role','listitem');
  card.innerHTML = `
    <img src="${e.img}" alt="${escapeHtml(e.title)}" loading="lazy" />
    <h3>${escapeHtml(e.title)}</h3>
    <p class="muted">${escapeHtml(e.desc)}</p>
    <div class="event-meta">
      <small>${escapeHtml(e.date)} ${escapeHtml(e.time)}</small>
      <small>${escapeHtml(e.category)}</small>
    </div>
    <div class="event-actions">
      <button class="small" onclick="openDetails(${e.id})">View Details</button>
      <button class="small" onclick="openEventById(${e.id})">Open</button>
      <button class="small" onclick="joinEventAndEnter(${e.id})">${joinedEventIds.includes(e.id) ? 'Joined' : 'Join'}</button>
    </div>
  `;
  return card;
}

function renderEvents(list) {
  eventsContainer.innerHTML = '';
  (list.length ? list : []).forEach(e => {
    eventsContainer.appendChild(createEventCard(e));
  });
}

/* ---------- Joined events UI ---------- */
function updateJoinedUI() {
  joinedEventsList.innerHTML = '';
  if (!joinedEventIds.length) {
    joinedEventsList.innerHTML = '<li class="muted">No joined events yet</li>';
    return;
  }
  joinedEventIds.forEach(id => {
    const ev = events.find(x => x.id === id);
    if (!ev) return;
    const li = document.createElement('li');
    li.textContent = `${ev.title} — ${ev.date} ${ev.time}`;
    joinedEventsList.appendChild(li);
  });
}

/* ---------- User UI ---------- */
function renderUserUI() {
  if (!currentUser) {
    userInfo.innerHTML = '<p class="muted">Not logged in</p>';
    return;
  }
  userInfo.innerHTML = `
    <div class="user-card">
      <strong>${escapeHtml(currentUser.name)}</strong>
      <p class="muted">${escapeHtml(currentUser.email)}</p>
      <p><small>Welcome back! 🎉</small></p>
      <div style="margin-top:8px">
        <button class="small" onclick="logout()">Logout</button>
      </div>
    </div>
  `;
}

/* ---------- Filters & search ---------- */
function filterByCategory(category) {
  if (!category) filteredEvents = [...events];
  else filteredEvents = events.filter(e => e.category.toLowerCase() === category.toLowerCase());
  renderEvents(filteredEvents);
}
function searchEvents(q) {
  const term = q !== undefined ? q : (searchInput.value || '').trim();
  const ql = term.toLowerCase();
  if (!ql) { filteredEvents = [...events]; renderEvents(filteredEvents); return; }
  filteredEvents = events.filter(e => 
    e.title.toLowerCase().includes(ql) ||
    e.desc.toLowerCase().includes(ql) ||
    e.category.toLowerCase().includes(ql) ||
    e.host?.toLowerCase()?.includes(ql) ||
    e.location?.toLowerCase()?.includes(ql)
  );
  renderEvents(filteredEvents);
}
document.getElementById('searchBtn').addEventListener('click', ()=>searchEvents());
searchInput.addEventListener('keyup', (ev)=> { if(ev.key==='Enter') searchEvents(); });

/* ---------- Modal (detail) ---------- */
function openDetails(id) {
  const e = events.find(x => x.id === id);
  if (!e) return;
  detailImg.src = e.img;
  detailTitle.textContent = e.title;
  detailDesc.textContent = e.desc;
  detailDateTime.textContent = `${e.date} ${e.time}`;
  detailLocation.textContent = e.location;
  detailHost.textContent = e.host || 'Organizer';
  detailParticipants.textContent = e.participants;
  detailJoinBtn.textContent = joinedEventIds.includes(id) ? 'Joined' : 'Join Event';
  detailJoinBtn.onclick = () => { joinEventAndEnter(id); };
  openModal(detailModal);
}
function openModal(mod) { mod.style.display = 'flex'; mod.setAttribute('aria-hidden','false'); }
function closeModalByEl(mod) { mod.style.display = 'none'; mod.setAttribute('aria-hidden','true'); }
document.getElementById('detailClose').onclick = () => closeModalByEl(detailModal);
document.getElementById('detailCloseBtn').onclick = () => closeModalByEl(detailModal);

/* ---------- Meeting view ---------- */
function joinEventAndEnter(id) {
  // preserve previous join behavior
  if (!joinedEventIds.includes(id)) {
    joinedEventIds.push(id);
    saveJoined();
    updateJoinedUI();
  }
  // open meeting view for that event
  openMeetingView(id);
}

function openMeetingView(id) {
  const e = events.find(x => x.id === id);
  if(!e) return;
  meetingTitle.textContent = `Meeting — ${e.title}`;
  meetingImage.src = e.img;
  // participants (mock): show host + some attendees
  meetingParticipantsList.innerHTML = '';
  const liHost = document.createElement('li'); liHost.textContent = `Host: ${e.host}`; meetingParticipantsList.appendChild(liHost);
  const self = document.createElement('li'); self.textContent = `You`; meetingParticipantsList.appendChild(self);
  for(let i=0;i<Math.min(6, e.participants); i++){
    const li = document.createElement('li'); li.textContent = `Participant ${i+1}`; meetingParticipantsList.appendChild(li);
  }
  // chat clear and placeholder
  chatBox.innerHTML = `<div class="muted">Welcome to ${e.title} chat</div>`;
  // show meeting view
  meetingView.style.display = 'block';
  meetingView.setAttribute('aria-hidden','false');
}

leaveMeetingBtn.addEventListener('click', () => {
  meetingView.style.display = 'none';
  meetingView.setAttribute('aria-hidden','true');
});

/* chat send */
chatSend.addEventListener('click', () => {
  const text = chatInput.value.trim();
  if(!text) return;
  const p = document.createElement('div'); p.textContent = `You: ${text}`;
  p.style.padding = '6px 8px';
  chatBox.appendChild(p);
  chatInput.value = '';
  chatBox.scrollTop = chatBox.scrollHeight;
});

/* ---------- Join event (existing behaviour kept) ---------- */
function joinEventById(id) {
  if(!joinedEventIds.includes(id)){
    joinedEventIds.push(id);
    saveJoined();
    updateJoinedUI();
    alert('You joined the event ✅');
  } else {
    alert('Already joined!');
  }
}

/* ---------- Sidebar & auth (existing logic preserved) ---------- */
document.getElementById('logoBtn').addEventListener('click', () => {
  if (!currentUser) openAuthModal(true);
  else document.querySelector('.sidebar').scrollIntoView({ behavior:'smooth' });
});

/* Auth modal ui */
function openAuthModal(login = true) {
  isLogin = !!login;
  authTitle.textContent = isLogin ? 'Login' : 'Signup';
  openModal(authModal);
  authName.value = currentUser ? currentUser.name : '';
  authEmail.value = currentUser ? currentUser.email : '';
}
document.getElementById('authClose').onclick = () => closeModalByEl(authModal);
document.getElementById('loginBtn').onclick = () => openAuthModal(true);
document.getElementById('signupBtn').onclick = () => openAuthModal(false);
switchAuthBtn.onclick = () => {
  isLogin = !isLogin;
  authTitle.textContent = isLogin ? 'Login' : 'Signup';
};

authForm.addEventListener('submit', (ev) => {
  ev.preventDefault();
  const name = authName.value.trim();
  const email = authEmail.value.trim();
  if(!name || !email) return alert('Please provide name and email.');
  currentUser = { name, email };
  saveUser();
  renderUserUI();
  closeModalByEl(authModal);
});

function logout() {
  if (!confirm('Logout?')) return;
  currentUser = null;
  saveUser();
  renderUserUI();
}

/* ---------- Search / Filter helpers (exposed) ---------- */
function openEventById(id) { openDetails(id); }
function resetFilters(){
  document.querySelectorAll('.category').forEach(c=>c.classList.remove('active'));
  document.querySelector('.category')?.classList.add('active'); // first = All
  filteredEvents = [...events];
  searchInput.value = '';
  renderEvents(filteredEvents);
}

/* ---------- Voice Assistant (Web Speech API) ---------- */
const voiceBtn = document.getElementById('voiceBtn');
const voiceIcon = document.getElementById('voiceIcon');
let recognition = null;
if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  recognition = new SpeechRecognition();
  recognition.lang = 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onstart = () => { voiceBtn.classList.add('listening'); };
  recognition.onend = () => { voiceBtn.classList.remove('listening'); };
  recognition.onresult = (event) => {
    const spoken = event.results[0][0].transcript.trim();
    handleVoiceCommand(spoken);
  };
  recognition.onerror = (ev) => {
    alert('Voice error: ' + (ev.error || 'unknown'));
  };
} else {
  recognition = null;
}

voiceBtn.addEventListener('click', () => {
  if (!recognition) {
    alert('Speech Recognition not supported in this browser. Try Chrome.');
    return;
  }
  try { recognition.start(); } catch(e) { console.warn(e); }
});

function handleVoiceCommand(text) {
  // show user what was heard
  console.log('Voice heard:', text);
  const t = text.toLowerCase();

  // search <term>
  if (t.startsWith('search ') || t.startsWith('find ')) {
    const term = t.replace(/^search\s+|^find\s+/,'').trim();
    searchInput.value = term;
    searchEvents(term);
    return;
  }

  // show category <cat>
  if (t.startsWith('show category ') || t.startsWith('show ') || t.startsWith('category ')) {
    const cat = t.replace(/^(show category|show|category)\s+/,'').trim();
    const match = getUniqueCategories().find(c => c.toLowerCase()===cat.toLowerCase());
    if (match) {
      document.querySelectorAll('.category').forEach(c=>c.classList.remove('active'));
      [...document.querySelectorAll('.category')].find(c=>c.textContent===match).classList.add('active');
      filterByCategory(match==='All' ? null : match);
      return;
    } else {
      alert('Category not found: ' + cat);
    }
  }

  // join <id/title>
  if (t.startsWith('join ')) {
    const rest = t.replace(/^join\s+/,'').trim();
    const byId = Number(rest);
    if (byId && events.some(e=>e.id===byId)) { joinEventAndEnter(byId); return; }
    const found = events.find(e=> e.title.toLowerCase().includes(rest));
    if (found) { joinEventAndEnter(found.id); return; }
    alert('Could not find event to join: ' + rest);
  }

  // open <id/title>
  if (t.startsWith('open ') || t.startsWith('open event ')) {
    const rest = t.replace(/^open\s+|^open event\s+/,'').trim();
    const byId = Number(rest);
    if (byId && events.some(e=>e.id===byId)) { openDetails(byId); return; }
    const found = events.find(e=> e.title.toLowerCase().includes(rest));
    if (found) { openDetails(found.id); return; }
    alert('Could not find event to open: ' + rest);
  }

  // fallback help
  alert('Voice command processed. Try commands like:\n"Search AI", "Show Tech", "Open Music Night", "Join 3"');
}

/* ---------- Escape HTML helper ---------- */
function escapeHtml(s='') {
  return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}

/* ---------- Initialization ---------- */
function boot() {
  renderCategories();
  filteredEvents = [...events];
  renderEvents(filteredEvents);
  updateJoinedUI();
  renderUserUI();
}
boot();

/* ---------- Expose small functions globally (used by inline handlers) ---------- */
window.joinEventById = joinEventById;
window.openDetails = openDetails;
window.openEventById = openEventById;
window.resetFilters = resetFilters;
window.searchEvents = searchEvents;
window.filterByCategory = filterByCategory;
window.joinEventAndEnter = joinEventAndEnter;
