'use strict';
const $=s=>document.querySelector(s);
const paths={
 play:'M3 1h2v2h3v2h3v2h3v2h-3v2H8v2H5v2H3z',pause:'M3 2h4v12H3zM10 2h4v12h-4z',
 right:'M4 1h3v3h3v2h3v4h-3v2H7v3H4v-4h3V9h3V7H7V5H4z',
 left:'M12 1H9v3H6v2H3v4h3v2h3v3h3v-4H9V9H6V7h3V5h3z',
 close:'M2 2h3v3h3v2h0V5h3V2h3v3h-2v3h-2v1h2v2h2v3h-3v-2H9v-2H7v2H5v2H2v-3h2V9h2V7H4V5H2z',
 prev:'M2 2h2v12H2zM13 2v12h-2v-2H8v-2H5V6h3V4h3V2z',next:'M12 2h2v12h-2zM3 2h2v2h3v2h3v4H8v2H5v2H3z'};
function icon(button,name){button.innerHTML='<svg aria-hidden="true" viewBox="0 0 16 16"><path d="'+paths[name]+'"/></svg>'}
document.querySelectorAll('[data-icon]').forEach(b=>icon(b,b.dataset.icon));
const tray=$('.pastries'),opener=$('.opener'),art=$('#boxart'),closeBox=$('.closebox'),player=$('.player'),audio=$('audio'),toggle=$('.toggle'),slider=$('.slider');
let selected=0;

function render(){
 tray.replaceChildren();
 tracks.forEach((t,i)=>{
  const b=document.createElement('button'),im=new Image();
  b.className='pastry';b.title=t.artist+' — '+t.title;b.setAttribute('aria-label',b.title);im.src='art/d'+i+'.png';im.alt='';b.append(im);b.onclick=()=>playTrack(i);tray.append(b)
 });
 $('#status').textContent=tracks.length + ' donuts in one box';
}
const cursor=document.createElement('span');cursor.className='cursor';
function moveCursor(){
 const cols=matchMedia('(max-width:600px)').matches?4:8;
 cursor.style.transform='translate('+selected%cols*100+'%,'+Math.floor(selected/cols)*100+'%)';
 cursor.hidden=false;
}
window.addEventListener('resize',()=>{if(!player.hidden)moveCursor()});
function setOpen(open){
 art.src='art/'+(open?'open':'closed')+'.png';art.alt=open?'Open Rookies Donut box':'Closed Rookies Donut box';
 opener.hidden=$('.hint').hidden=open;tray.hidden=closeBox.hidden=!open;
 if(open){render();tray.append(cursor);cursor.hidden=true;art.classList.remove('arrive');void art.offsetWidth;art.classList.add('arrive');tray.firstChild.focus({preventScroll:true})}else{hidePlayer();opener.focus()}
}
opener.onclick=()=>setOpen(true);closeBox.onclick=()=>setOpen(false);
function requestPlay(){const source=audio.src;$('#error').hidden=true;audio.play().catch(e=>{if(audio.src===source && !player.hidden && e.name!=='AbortError')$('#error').hidden=false})}
function playTrack(i){
 selected=(i+tracks.length)%tracks.length;const t=tracks[selected];player.hidden=false;
 tray.querySelector('.active')?.classList.remove('active');
 tray.children[selected].classList.add('active');
 moveCursor();player.classList.remove('flash');void player.offsetWidth;player.classList.add('flash');
 $('#song').textContent=t.title;$('#artist').textContent=t.artist;$('.cover').src='covers/'+selected+'.jpg';$('.cover').alt='Cover art for '+t.key;
 slider.value=0;$('#elapsed').textContent=$('#duration').textContent='0:00';
 audio.src='audio/'+selected+'.mp3';requestPlay()
}
function state(){icon(toggle,audio.paused?'play':'pause');toggle.setAttribute('aria-label',audio.paused?'Play':'Pause')}
audio.onplay=audio.onpause=state;toggle.onclick=()=>audio.paused?requestPlay():audio.pause();
$('[data-icon=prev]').onclick=()=>playTrack(selected-1);$('[data-icon=next]').onclick=audio.onended=()=>playTrack(selected+1);
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
audio.ontimeupdate=audio.onloadedmetadata=()=>{if(Number.isFinite(audio.duration)){slider.value=audio.currentTime/audio.duration*100;$('#elapsed').textContent=time(audio.currentTime);$('#duration').textContent=time(audio.duration)}};
slider.oninput=()=>{if(Number.isFinite(audio.duration))audio.currentTime=audio.duration*slider.value/100};
function hidePlayer(){audio.pause();player.hidden=true;cursor.hidden=true;tray.querySelector('.active')?.classList.remove('active')}
$('.dismiss').onclick=()=>{hidePlayer();tray.children[selected].focus({preventScroll:true})};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(!player.hidden)$('.dismiss').click();else if(!tray.hidden)setOpen(false)}});
