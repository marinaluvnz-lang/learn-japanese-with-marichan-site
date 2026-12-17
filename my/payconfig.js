// ⚡ Where PayPal sends its instant "someone paid" message (Marichan's own Google Apps Script web app, free).
// The lesson then turns "paid" and the Zoom button appears within seconds. Empty = the 1-minute email check still works.
window.MJ_IPN = 'https://script.google.com/macros/s/AKfycbxI0I9V9kI8H0djiORvL36X37VMCf9uduGyGPNkRDyWIU0WaLXLDCMmHXvvF9tlM5CUuw/exec';

// 🤝 Friend-price lessons: only students Marichan marks as 友達割 (students/{sid}.friend) can see and request these.
// mins = the planned length shown to the student; block = time kept free in Marichan's calendar (lessons often run longer).
window.MJ_FRIEND = [
  { k: 'casual', emoji: '☕', title: 'Casual free conversation', mins: 30, block: 60, price: 15 },
  { k: 'prep', emoji: '📝', title: 'Personalized Lesson (with prep)', mins: 30, block: 60, price: 25 }];
