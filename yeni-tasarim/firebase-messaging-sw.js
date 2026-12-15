self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(list=>{const w=list.find(c=>new URL(c.url).pathname==='/personel.html');return w?w.focus():clients.openWindow('/personel.html');}));});
importScripts('https://www.gstatic.com/firebasejs/13.5.1/firebase-app-compat.js','https://www.gstatic.com/firebasejs/13.5.1/firebase-messaging-compat.js');
firebase.initializeApp({"apiKey":"AIzaSyBlVlbjtn11g7F9oup4zuwMepCaVmoJvtc","authDomain":"yiyingari-a1148.firebaseapp.com","projectId":"yiyingari-a1148","storageBucket":"yiyingari-a1148.firebasestorage.app","messagingSenderId":"255674806086","appId":"1:255674806086:web:7530a03ed6c05719d83f47"});
firebase.messaging().onBackgroundMessage(({data,notification})=>{if(notification||!data)return;return self.registration.showNotification(data.title||'Yiyingari',{body:data.body||'',tag:data.tag||'yiyingari',icon:'/assets/personel-icon.svg',badge:'/assets/personel-icon.svg',data:{url:'/personel.html'}});});

self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
