/* Media catalog: every sound, picture and pack the app offers, with its tier and where to get it.
   tier: 'free', 'subscriber' or 'pack:<name>'; the app locks paid sounds and pictures by it (rules: features.js). Files are fetched from ASSET_BASE + file (they ship inside the app: public/sounds/, public/pictures/).
   The list order sets the numbers people see (1., 2., ...), so add new items at the end. A media server later must allow CORS.
   Sounds: vol = scales the Volume slider for that sound (.67 = its top is the old 2/3 point, for finer control when quiet; user's call, Dec 9). None = 1.
   Pictures: fx, fy = the focus point (0–1 across and down) kept when the video shape crops the photo. */
export const ASSET_BASE='';
export const MEDIA=[
  {id:'brook',type:'sound',name:'Flowing Brook',file:'sounds/water.mp3',tier:'free',vol:.67},  // from a WhatsApp recording; swap in the original if sent
  {id:'chime',type:'sound',name:'Wind Chime and Creek',file:'sounds/wind-chime-creek.mp3',tier:'subscriber'},
  {id:'fount',type:'sound',name:'Fountain Rain',file:'sounds/fountain-rain.mp3',tier:'subscriber',vol:.67},
  {id:'mbirds',type:'sound',name:'Morning Birds',file:'sounds/morning-birds.mp3',tier:'subscriber',vol:.67},  // first 2 minutes of the original
  {id:'bsong',type:'sound',name:'Bird Song',file:'sounds/bird-song.mp3',tier:'subscriber',vol:.67},
  {id:'jrain',type:'sound',name:'Jungle Rain and Birds',file:'sounds/jungle-rain-birds.mp3',tier:'subscriber',vol:.67},
  {id:'jstorm',type:'sound',name:'Calm Jungle Thunderstorm',file:'sounds/jungle-thunderstorm.mp3',tier:'subscriber',vol:.67},
  {id:'storm',type:'sound',name:'Thunderstorm and Rain',file:'sounds/thunderstorm-rain.mp3',tier:'subscriber'},
  {id:'arch',type:'picture',name:'Window Arch',file:'pictures/p1.jpg',fx:.5,fy:.5,tier:'free'},
  {id:'rays',type:'picture',name:'Desert Rays',file:'pictures/p2.jpg',fx:.5,fy:.6,tier:'free'},
  {id:'cliffs',type:'picture',name:'Autumn Cliffs',file:'pictures/p3.jpg',fx:.5,fy:.48,tier:'free'},
  {id:'rainbow',type:'picture',name:'Rainbow Hills',file:'pictures/p4.jpg',fx:.68,fy:.5,tier:'free'},
  {id:'valley',type:'picture',name:'Mountain Valley',file:'pictures/p5.jpg',fx:.55,fy:.55,tier:'free'},
  {id:'flowers',type:'picture',name:'Wildflowers by the Sea',file:'pictures/p6.jpg',fx:.5,fy:.5,tier:'free'},
  {id:'sunset',type:'picture',name:'Canyon Sunset',file:'pictures/p7.jpg',fx:.5,fy:.45,tier:'free'},
  {id:'coast',type:'picture',name:'Island Coast',file:'pictures/p8.jpg',fx:.45,fy:.5,tier:'free'},  // small original (600x450): replace with a bigger copy
];
export const media=id=>MEDIA.find(m=>m.id===id);
export const mediaOf=type=>MEDIA.filter(m=>m.type===type);  // all items, locked ones included (the app shows a lock)
