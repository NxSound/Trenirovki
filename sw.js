const CACHE = 'trenirovki-v10';
const FILES = ["./", "./index.html", "./app.js", "./data.js", "./manifest.webmanifest", "./icons/icon-192.png", "./icons/icon-512.png", "./icons/maskable-512.png", "./img/Band_Assisted_Pull-Up_0.jpg", "./img/Band_Assisted_Pull-Up_1.jpg", "./img/Barbell_Glute_Bridge_0.jpg", "./img/Barbell_Glute_Bridge_1.jpg", "./img/Butt_Lift_Bridge_0.jpg", "./img/Butt_Lift_Bridge_1.jpg", "./img/Butterfly_0.jpg", "./img/Butterfly_1.jpg", "./img/Calf_Press_On_The_Leg_Press_Machine_0.jpg", "./img/Calf_Press_On_The_Leg_Press_Machine_1.jpg", "./img/Cat_Stretch_0.jpg", "./img/Cat_Stretch_1.jpg", "./img/Close-Grip_Front_Lat_Pulldown_0.jpg", "./img/Close-Grip_Front_Lat_Pulldown_1.jpg", "./img/Dead_Bug_0.jpg", "./img/Dead_Bug_1.jpg", "./img/Dip_Machine_0.jpg", "./img/Dip_Machine_1.jpg", "./img/Dumbbell_Floor_Press_0.jpg", "./img/Dumbbell_Floor_Press_1.jpg", "./img/Dumbbell_Flyes_0.jpg", "./img/Dumbbell_Flyes_1.jpg", "./img/Dumbbell_Rear_Lunge_0.jpg", "./img/Dumbbell_Rear_Lunge_1.jpg", "./img/Dumbbell_Step_Ups_0.jpg", "./img/Dumbbell_Step_Ups_1.jpg", "./img/Full_Range-Of-Motion_Lat_Pulldown_0.jpg", "./img/Full_Range-Of-Motion_Lat_Pulldown_1.jpg", "./img/Goblet_Squat_0.jpg", "./img/Goblet_Squat_1.jpg", "./img/Hammer_Curls_0.jpg", "./img/Hammer_Curls_1.jpg", "./img/Leg_Extensions_0.jpg", "./img/Leg_Extensions_1.jpg", "./img/Leg_Press_0.jpg", "./img/Leg_Press_1.jpg", "./img/Leverage_Chest_Press_0.jpg", "./img/Leverage_Chest_Press_1.jpg", "./img/Leverage_High_Row_0.jpg", "./img/Leverage_High_Row_1.jpg", "./img/Leverage_Incline_Chest_Press_0.jpg", "./img/Leverage_Incline_Chest_Press_1.jpg", "./img/Leverage_Iso_Row_0.jpg", "./img/Leverage_Iso_Row_1.jpg", "./img/Lying_Dumbbell_Tricep_Extension_0.jpg", "./img/Lying_Dumbbell_Tricep_Extension_1.jpg", "./img/Lying_Leg_Curls_0.jpg", "./img/Lying_Leg_Curls_1.jpg", "./img/Lying_T-Bar_Row_0.jpg", "./img/Lying_T-Bar_Row_1.jpg", "./img/Machine_Bicep_Curl_0.jpg", "./img/Machine_Bicep_Curl_1.jpg", "./img/Machine_Preacher_Curls_0.jpg", "./img/Machine_Preacher_Curls_1.jpg", "./img/Machine_Triceps_Extension_0.jpg", "./img/Machine_Triceps_Extension_1.jpg", "./img/Narrow_Stance_Leg_Press_0.jpg", "./img/Narrow_Stance_Leg_Press_1.jpg", "./img/One-Arm_Dumbbell_Row_0.jpg", "./img/One-Arm_Dumbbell_Row_1.jpg", "./img/Plank_0.jpg", "./img/Plank_1.jpg", "./img/Pushups_0.jpg", "./img/Pushups_1.jpg", "./img/Reverse_Machine_Flyes_0.jpg", "./img/Reverse_Machine_Flyes_1.jpg", "./img/Seated_Calf_Raise_0.jpg", "./img/Seated_Calf_Raise_1.jpg", "./img/Seated_Dumbbell_Curl_0.jpg", "./img/Seated_Dumbbell_Curl_1.jpg", "./img/Seated_Leg_Curl_0.jpg", "./img/Seated_Leg_Curl_1.jpg", "./img/Seated_Side_Lateral_Raise_0.jpg", "./img/Seated_Side_Lateral_Raise_1.jpg", "./img/Side_Bridge_0.jpg", "./img/Side_Bridge_1.jpg", "./img/Single-Leg_Leg_Extension_0.jpg", "./img/Single-Leg_Leg_Extension_1.jpg", "./img/Single_Leg_Glute_Bridge_0.jpg", "./img/Single_Leg_Glute_Bridge_1.jpg", "./img/Split_Squat_with_Dumbbells_0.jpg", "./img/Split_Squat_with_Dumbbells_1.jpg", "./img/Standing_Dumbbell_Calf_Raise_0.jpg", "./img/Standing_Dumbbell_Calf_Raise_1.jpg", "./img/Standing_Leg_Curl_0.jpg", "./img/Standing_Leg_Curl_1.jpg", "./img/Thigh_Abductor_0.jpg", "./img/Thigh_Abductor_1.jpg", "./img/Thigh_Adductor_0.jpg", "./img/Thigh_Adductor_1.jpg", "./img/Underhand_Cable_Pulldowns_0.jpg", "./img/Underhand_Cable_Pulldowns_1.jpg", "./img/V-Bar_Pulldown_0.jpg", "./img/V-Bar_Pulldown_1.jpg"];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Страница: сначала сеть (свежая версия), без сети — из кэша. Остальное: сначала кэш.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  const isPage = e.request.mode === 'navigate' || url.pathname.endsWith('/') || url.pathname.endsWith('/index.html') || url.pathname.endsWith('/app.js') || url.pathname.endsWith('/data.js');
  if (isPage) {
    e.respondWith(
      Promise.race([
        fetch(e.request, {cache: 'no-store'}).then(res => {
          if (res.ok) { const cp = res.clone(); caches.open(CACHE).then(c => c.put(e.request.mode === 'navigate' ? './index.html' : e.request, cp)); }
          return res;
        }),
        new Promise((_, rej) => setTimeout(() => rej('timeout'), 4000))
      ]).catch(() => caches.match(e.request.mode === 'navigate' ? './index.html' : e.request, {ignoreSearch: true}))
    );
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request)));
});
