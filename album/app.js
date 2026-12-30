'use strict';
const base=location.protocol==='file:'? 'https://leejh50-dotcom.github.io/songgeun-song/album/':location.href;
const albumUrl=new URL('./?cover=dosan-wide',base).href;
const tracks=[
 {title:'그리운 내 고향 도산아',sub:'v1 · v2 통합곡',duration:556.424,cover:'dosan-cover.jpg',video:'../dosan/dosan.mp4',poster:'../dosan/poster.jpg',url:'../dosan/',name:'그리운_내고향_도산아_v1_v2_통합본.mp4'},
 {title:'선성 예안의 노래',sub:'남성 · 여성 통합곡',duration:513.0,cover:'yean-cover.jpg',video:'../yean/yean.mp4?v=20261222duet4',poster:'../yean/poster.jpg',url:'../yean/',name:'선성_예안의_노래.mp4'}
 ,{title:'세월아 고향아',sub:'남성 · 여성 통합곡',duration:580,cover:'sewol-cover.jpg',video:'../sewol/sewol.mp4',poster:'../sewol/poster.jpg',url:'../sewol/',name:'세월아_고향아_남녀통합본.mp4'}
];
const $=id=>document.getElementById(id),video=$('song'),seek=$('seek');
const fmt=t=>{const n=Math.max(0,Math.floor(Number(t)||0)); return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0')};
const modes=['전체 연속 재생','전체 반복 재생','한 곡 반복 재생','한 곡만 재생'];
let index=0,mode=0,loaded=false,dragging=false,timer,installPrompt=null,playToken=0;
const mediaUrl=t=>new URL(t.video,base).href, songUrl=t=>new URL(t.url,base).href;
function notify(s){$('status').textContent=s;$('status').hidden=false;clearTimeout(timer);timer=setTimeout(()=>$('status').hidden=true,4200)}
function openDialog(title,build){const d=$('dialog');if(d.open)d.close();$('dialogTitle').textContent=title;$('dialogBody').replaceChildren();build($('dialogBody'));d.showModal()}
function para(p,s){const e=document.createElement('p');e.textContent=s;p.append(e);return e}
function action(p,s,fn){const b=document.createElement('button');b.className='option';b.textContent=s;b.onclick=fn;p.append(b);return b}
function closeDialog(){if($('dialog').open)$('dialog').close()}
$('closeDialog').onclick=closeDialog;
function sync(){
 const t=tracks[index],duration=Number.isFinite(video.duration)&&video.duration>0?video.duration:t.duration;
 seek.max=duration;if(!dragging)seek.value=video.currentTime||0;
 $('elapsed').textContent=fmt(video.currentTime);$('total').textContent=fmt(duration);
 const playing=!video.paused&&!video.ended;
 $('playIcon').toggleAttribute('hidden',playing);$('pauseIcon').toggleAttribute('hidden',!playing);$('play').setAttribute('aria-label',playing?'일시정지':'재생');
 $('trackNumber').textContent=(index+1)+' / '+tracks.length;
 $('modeText').textContent=modes[mode];$('mode').dataset.repeat=String(mode===1||mode===2);$('mode').setAttribute('aria-label','재생 방식: '+modes[mode]+' (변경)');$('prev').disabled=index===0&&mode!==1;$('next').disabled=index===tracks.length-1&&mode!==1;
 if('mediaSession' in navigator){try{navigator.mediaSession.playbackState=playing?'playing':'paused'}catch{}}
}
function metadata(){const t=tracks[index];if('mediaSession' in navigator&&'MediaMetadata' in window){try{navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:'송근의 노래',album:'고향을 그리는 노래',artwork:[{src:new URL(t.cover,location.href).href,type:'image/jpeg'}]})}catch{}}}
async function play(){
 const token=++playToken;
 try{if(video.ended)video.currentTime=0;video.muted=false;video.defaultMuted=false;try{video.volume=1}catch{}await video.play()}catch(e){if(token===playToken&&e.name!=='AbortError')notify('재생 버튼을 눌러 주세요. 인터넷 연결도 확인해 주세요.')}
 if(token===playToken)sync();
}
function pause(){++playToken;video.pause();sync()}
function choose(i,start=true){
 if(i<0||i>=tracks.length)return;
 pause();video.loop=mode===2;index=i;dragging=false;const t=tracks[i];video.poster=new URL(t.poster,base).href;video.src=mediaUrl(t);video.preload='metadata';video.setAttribute('aria-label',t.title);video.load();loaded=true;
 $('home').hidden=true;$('player').hidden=false;seek.value=0;metadata();sync();window.scrollTo(0,0);if(start)play();
}
function setMode(m){mode=m;video.loop=mode===2;sync()}
function chooseRepeat(m){
 openDialog(modes[m],p=>{
  para(p,m===1?'어느 곡부터 반복할까요? 마지막 곡이 끝나면 첫 곡으로 돌아갑니다.':'반복해서 들을 곡을 선택하세요.');
  tracks.forEach((t,i)=>action(p,t.title,()=>{closeDialog();setMode(m);choose(i,true)}));
 });
}
function changeMode(){
 const detail=['마지막 곡까지 재생 후 종료','마지막 곡에서 첫 곡으로 돌아감','현재 곡만 계속 반복','현재 곡이 끝나면 종료'];
 openDialog('재생 방식 선택',p=>{
  modes.forEach((label,i)=>{
   const b=action(p,(mode===i?'✓ ':'')+label,()=>{closeDialog();setMode(i);notify(label)});
   b.setAttribute('aria-pressed',String(mode===i));b.title=detail[i];
   const desc=document.createElement('small');desc.textContent=detail[i];desc.style.display='block';desc.style.fontWeight='400';desc.style.fontSize='12px';b.append(desc);
  });
 });
}
function step(delta){let i=index+delta;if(mode===1)i=(i+tracks.length)%tracks.length;if(i>=0&&i<tracks.length)choose(i,true)}
function endTrack(){if($('player').hidden)return;if(mode===2){video.currentTime=0;play();return}if(mode===0&&index<tracks.length-1||mode===1){choose((index+1)%tracks.length,true);return}sync();notify('재생이 끝났습니다.')}
$('tracks').replaceChildren(...tracks.map((t,i)=>{
 const b=document.createElement('button');b.className='track';b.setAttribute('aria-label',t.title+' 재생');
 const img=document.createElement('img');img.src=t.cover;img.alt='';
 const c=document.createElement('span');c.className='track-copy';const strong=document.createElement('strong');strong.textContent=t.title;
 const small=document.createElement('span');small.className='small';small.textContent=(t.sub?t.sub+' · ':'')+fmt(t.duration);c.append(strong,small);
 const round=document.createElement('span');round.className='round';round.innerHTML='<svg class="fill" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l12-7z"/></svg>';b.append(img,c,round);b.onclick=()=>{setMode(3);choose(i,true)};return b;
}));
$('summary').textContent=tracks.length+'곡 · '+fmt(tracks.reduce((s,t)=>s+t.duration,0));
if($('allplay'))$('allplay').onclick=()=>{setMode(0);choose(0,true)};
if($('repeatAll'))$('repeatAll').onclick=()=>chooseRepeat(1);
if($('repeatOne'))$('repeatOne').onclick=()=>chooseRepeat(2);
$('back').onclick=()=>{pause();$('player').hidden=true;$('home').hidden=false;window.scrollTo(0,0)};
$('play').onclick=()=>video.paused||video.ended?play():pause();
$('prev').onclick=()=>step(-1);$('next').onclick=()=>step(1);$('mode').onclick=changeMode;
video.addEventListener('ended',endTrack);
for(const ev of ['loadedmetadata','durationchange','timeupdate','play','playing','pause','ended','emptied','seeked'])video.addEventListener(ev,sync);
video.addEventListener('error',()=>{if(loaded&&!$('player').hidden)notify('노래 파일을 읽지 못했습니다. 인터넷 또는 기존 곡 주소를 확인해 주세요.')});
seek.addEventListener('input',()=>{dragging=true;const x=Number(seek.value);$('elapsed').textContent=fmt(x);if(Number.isFinite(video.duration))video.currentTime=x});
seek.addEventListener('change',()=>{dragging=false;sync()});seek.addEventListener('pointerup',()=>{dragging=false;sync()});
if('mediaSession' in navigator){for(const [a,f] of Object.entries({play,pause,previoustrack:()=>step(-1),nexttrack:()=>step(1),seekto:d=>{if(Number.isFinite(d.seekTime)&&Number.isFinite(video.duration))video.currentTime=d.seekTime}})){try{navigator.mediaSession.setActionHandler(a,f)}catch{}}}
$('cast').onclick=async()=>{if(typeof video.webkitShowPlaybackTargetPicker==='function'){try{video.webkitShowPlaybackTargetPicker();return}catch{}}if(video.remote&&typeof video.remote.prompt==='function'){try{await video.remote.prompt();return}catch(e){if(e.name==='AbortError')return}}
 openDialog('외부 기기 연결',p=>{para(p,'아이폰은 제어센터의 AirPlay 또는 화면 미러링, 안드로이드는 화면 전송을 이용하세요. TV와 휴대폰을 동일한 Wi-Fi에 연결해 주세요.');para(p,'블루투스 스피커는 휴대폰의 블루투스 설정에서 연결하세요.')})};
async function copyUrl(url){try{await navigator.clipboard.writeText(url);notify('주소를 복사했습니다.')}catch{openDialog('주소 복사',p=>{const a=document.createElement('input');a.value=url;a.readOnly=true;a.style.width='100%';p.append(a);a.select();para(p,'주소를 길게 눌러 복사하세요.')})}}
async function shareUrl(title,url){if(typeof navigator.share==='function'){try{await navigator.share({title,url});return}catch(e){if(e.name==='AbortError')return}}await copyUrl(url)}
$('albumShare').onclick=()=>shareUrl('송근의 노래',albumUrl);
$('share').onclick=()=>shareUrl(tracks[index].title,songUrl(tracks[index]));
const ua=navigator.userAgent||'',ios=/iPhone|iPad|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
function download(t){const a=document.createElement('a');a.href=mediaUrl(t);a.download=t.name;document.body.append(a);a.click();a.remove()}
$('save').onclick=()=>{
 const t=tracks[index];pause();
 if(!ios){download(t);return}
 openDialog('노래 MP4 저장',p=>{
  const msg=para(p,'파일을 준비하고 있습니다. 잠시 기다려 주세요.');
  const btn=action(p,'준비 중…',()=>{});btn.disabled=true;
  fetch(mediaUrl(t)).then(r=>{if(!r.ok)throw Error();return r.blob()}).then(blob=>{
   const f=new File([blob],t.name,{type:'video/mp4'});
   if(!navigator.canShare||!navigator.canShare({files:[f]}))throw Error();
   if(!p.contains(btn))return;msg.textContent='“비디오 저장”을 선택하면 사진 앱에, “파일에 저장”을 선택하면 파일 앱에 저장됩니다.';btn.disabled=false;btn.textContent='저장 메뉴 열기';
   btn.onclick=async()=>{try{await navigator.share({files:[f]});closeDialog()}catch(e){if(e.name!=='AbortError'){msg.textContent='Safari에서 개별 노래 주소를 열고 다시 저장해 주세요.'}}};
  }).catch(()=>{if(!p.contains(btn))return;msg.textContent='이 브라우저에서는 저장 메뉴를 열 수 없습니다. Safari에서 개별 노래 주소를 열어 저장해 주세요.';btn.disabled=false;btn.textContent='개별 노래 주소 복사';btn.onclick=()=>copyUrl(songUrl(t))});
 })
};
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
$('install').onclick=async()=>{if(installPrompt){const e=installPrompt;installPrompt=null;await e.prompt();return}openDialog('홈 화면에 추가',p=>{if(ios){para(p,'Safari에서 앨범 주소를 열고 하단 공유 버튼을 누른 후 “홈 화면에 추가”를 선택하세요.')}else{para(p,'Chrome에서 앨범 주소를 열고 오른쪽 위 ⋮ 메뉴에서 “홈 화면에 추가” 또는 “앱 설치”를 선택하세요.')}action(p,'앨범 주소 복사',()=>copyUrl(albumUrl))})};
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)$('install').hidden=true;
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
sync();
