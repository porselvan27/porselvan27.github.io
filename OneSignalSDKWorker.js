// The app's one service worker (OneSignal looks for this exact name at the top of the site).
// It loads sw.js, which keeps the app screen on the phone (fast start, offline) AND receives phone pop-ups (OneSignal).
importScripts('sw.js?v=202612041211');
