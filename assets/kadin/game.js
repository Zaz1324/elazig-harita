(()=>{
const $=s=>document.querySelector(s),canvas=$('canvas'),c=canvas.getContext('2d'),result=$('#result'),next=$('#advance'),pi=Math.PI
c.scale(2,2)
const stages=[
['İlk atış',[[675,300]],[[440,325]]],
['İki yıldız',[[445,213],[815,355]],[[593,310]]],
['Taş duvar',[[525,355],[832,215]],[[365,268],[663,300]]],
['Yüksek geçit',[[390,170],[625,356],[870,315]],[[505,240],[722,290]]],
['Kale kapısı',[[348,250],[560,165],[698,370],[882,275]],[[440,255],[766,305]]],
['Salıncak',[[415,260,85],[776,335]],[[567,250]]],
['İki sarkaç',[[485,235,100],[844,290,96]],[[335,300],[650,245]]],
['Dar sokak',[[375,296],[574,275,108],[835,350]],[[445,230],[705,240]]],
['Ters yönler',[[412,241,132],[620,235,-124],[862,230,93]],[[488,252],[735,275]]],
['Taş kemer',[[352,296],[538,255,124],[710,312],[886,229,-95]],[[414,226],[611,245],[778,245]]],
['Rüzgârlı vadi',[[380,245,126],[562,245,-152],[810,250,130]],[[450,198],[664,220]]],
['Surlar',[[375,330],[516,215,114],[681,266,-122],[876,330,65]],[[425,220],[575,205],[755,255]]],
['Gün batımı',[[366,247,-138],[552,224,133],[708,230,-135],[873,245,112]],[[425,194],[611,200],[775,215]]],
['Son geçit',[[310,262,110],[460,326],[587,240,-138],[730,245,125],[898,320,-70]],[[360,235],[505,255],[642,208],[793,228]]],
['Harput Kalesi',[[314,235,128],[464,244,-142],[595,232,136],[735,240,-135],[891,245,118]],[[366,208],[512,205],[651,180],[787,215]]]]
let clock=0
const height=([x,y,amp=0])=>y+amp*Math.sin(clock*(1.25+stage*.085))
const radius=()=>29-Math.floor(stage*.7)
let stage=0,targets,walls,shots,ball,drag,aim,fx,won,angle,power,trail
function stats(){ $('#stats').textContent='Kalan şeker  '+shots+'   ·   Kalan yıldız  '+targets.length }
function reset(){
 const [name,t,w]=stages[stage]
 $('#level').textContent='BÖLÜM '+(stage+1)+' / '+stages.length+'  ·  '+name
 setView(stage);clock=0;targets=t.slice();walls=w;shots=t.length+(stage<2?2:stage<10?1:0);try{localStorage.setItem('badem-stage',stage)}catch{};ball=drag=aim=null;fx=[];trail=[];angle=.65;power=80;result.hidden=true;stats()
}
$('#reset').onclick=reset
next.onclick=()=>{if(won)stage=(stage+1)%stages.length;reset();canvas.focus({preventScroll:true})}
function end(){
 ball=null;trail=[];won=!targets.length
 if(won||!shots){result.hidden=false;$('h3').textContent=won?(stage===stages.length-1?'15 bölümü de tamamladın!':'Bölüm tamamlandı!'):'Şekerler bitti';next.textContent=won?(stage===stages.length-1?'Baştan oyna':'Sonraki bölüm'):'Tekrar dene';next.focus({preventScroll:true})}
}
function setAim(a,p){angle=Math.min(1.42,Math.max(.04,a));power=Math.min(105,Math.max(0,p));aim=[power*Math.cos(angle),power*Math.sin(angle)]}
function launch(){
 if(!aim||power<8){aim=null;return}
 ball={x:150,y:345,v:aim[0]*7,w:-aim[1]*7};shots--;stats();aim=null
}
function pos(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*960/r.width,(e.clientY-r.top)*500/r.height]}
canvas.onpointerdown=e=>{if(ball||drag||!result.hidden||e.button)return;canvas.focus({preventScroll:true});canvas.setPointerCapture(e.pointerId);drag=pos(e);aim=null}
canvas.onpointermove=e=>{if(!drag)return;let [x,y]=pos(e),dx=drag[0]-x,dy=y-drag[1];setAim(Math.atan2(dy,Math.max(0,dx)),Math.hypot(Math.max(0,dx),Math.max(0,dy)))}
canvas.onpointerup=e=>{if(drag){drag=null;launch()}}
canvas.onpointercancel=()=>drag=aim=null
canvas.onkeydown=e=>{
 if(!['ArrowUp','ArrowDown','ArrowLeft','ArrowRight',' '].includes(e.key))return
 e.preventDefault();e.stopPropagation();if(ball||drag||!result.hidden)return
 setAim(angle+(e.key==='ArrowUp'?.025:e.key==='ArrowDown'?-.025:0),power+(e.key==='ArrowRight'?2:e.key==='ArrowLeft'?-2:0))
 if(e.key===' ')launch()
}
function blocked(x,y){return walls.some(([l,t])=>x>l-14&&x<l+56&&y>t-14)}
function tick(dt){
 if(!result.hidden)return;clock+=dt
 for(let f of fx){f.x+=f.v*dt;f.y+=f.w*dt;f.w+=490*dt;f.life-=dt}
 fx=fx.filter(f=>f.life>0)
 if(!ball)return
 let b=ball;b.x+=b.v*dt;b.y+=b.w*dt+265*dt*dt;b.w+=530*dt
 trail.push([b.x,b.y]);if(trail.length>28)trail.shift()
 if(blocked(b.x,b.y)||b.y>435||b.x>980){end();return}
 targets=targets.filter(target=>{const x=target[0],y=height(target)
 if(Math.hypot(x-b.x,y-b.y)>radius()+11)return true
 for(let i=0;i<24;i++)fx.push({x,y,v:Math.cos(i)*160,w:Math.sin(i)*160-70,life:.65})
 return false})
 if(!targets.length)end()
 statsIfChanged()
}
let count
function statsIfChanged(){if(count!==targets.length){stats();count=targets.length}}
function rect(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function oval(x,y,w,h,color){c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,0,0,2*pi);c.fill()}
function line(x,y,X,Y,w,color){c.strokeStyle=color;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke()}
function poly(pts,color){c.beginPath();for(let p of pts)c.lineTo(...p);c.closePath();c.fillStyle=color;c.fill()}
function star(x,y,r,color){poly(Array.from({length:10},(_,i)=>[x+Math.sin(i*pi/5)*r*(i%2?.48:1),y-Math.cos(i*pi/5)*r*(i%2?.48:1)]),color)}
const views=[["hazar","Hazar Gölü","Zeynep Kılınç","https://commons.wikimedia.org/wiki/File:Elaz%C4%B1%C4%9F_Hazar_G%C3%B6l%C3%BC.jpg","by-sa/4.0","CC BY-SA 4.0",0.52],["elazig-0","Keban · Fırat kıyısı","HALUK COMERTEL","https://commons.wikimedia.org/wiki/File:Alabal%C4%B1k_%C3%A7iftli%C4%9Fi-F%C4%B1rat_nehri-Keban-Elaz%C4%B1%C4%9F_-_panoramio.jpg","by/3.0","CC BY 3.0",0.5],["elazig-40","Palu Kalesi","S.yapici","https://commons.wikimedia.org/wiki/File:Palu_Kalesi.jpg","by-sa/3.0","CC BY-SA 3.0",0.5],["elazig-14","Hazar Gölü · Mavi sandal","Şenol zümrüt","https://commons.wikimedia.org/wiki/File:Hazar_G%C3%B6l%C3%BC_mavi_sandal.jpg","by-sa/4.0","CC BY-SA 4.0",0.5],["elazig-48","Palu · Karşıbahçeler","Fatih alataş","https://commons.wikimedia.org/wiki/File:Kar%C5%9F%C4%B1bah%C3%A7eler,_23500_Palu-El%C3%A2z%C4%B1%C4%9F,_Turkey_-_panoramio_(2).jpg","by-sa/3.0","CC BY-SA 3.0",0.5],["elazig-20","Hazar Gölü · Kış","Şenol zümrüt","https://commons.wikimedia.org/wiki/File:Hazar_G%C3%B6l%C3%BC%27nde_k%C4%B1%C5%9F.jpg","by-sa/4.0","CC BY-SA 4.0",0.98],["elazig-2","Keban Barajı çıkışı","HALUK COMERTEL","https://commons.wikimedia.org/wiki/File:F%C4%B1rat_nehri-Keban_baraj%C4%B1_%C3%A7%C4%B1k%C4%B1%C5%9F%C4%B1-Elaz%C4%B1%C4%9F_-_panoramio.jpg","by/3.0","CC BY 3.0",0.5],["elazig-16","Hazar Gölü · İskele","Şenol zümrüt","https://commons.wikimedia.org/wiki/File:Hazar_G%C3%B6l%C3%BC_ve_iskelede_sandal.jpg","by-sa/4.0","CC BY-SA 4.0",0.5],["elazig-45","Eski Palu","Ingeborg Simon","https://commons.wikimedia.org/wiki/File:Eski_Palu_%C3%9Cberblick.jpg","by-sa/3.0","CC BY-SA 3.0",0.5],["artuklu","Artuklu Sarayı kalıntıları","HALUK COMERTEL","https://commons.wikimedia.org/wiki/File:Harput_kalesi-Artuklu_saray%C4%B1_kal%C4%B1nt%C4%B1s%C4%B1-Elaz%C4%B1%C4%9F_-_panoramio.jpg","by/3.0","CC BY 3.0",0.1],["elazig-27","Hazar Gölü · Karlı dağlar","Şenol zümrüt","https://commons.wikimedia.org/wiki/File:Hazar_G%C3%B6l%C3%BCnde_K%C4%B1%C5%9F_ve_G%C3%BCne%C5%9F.jpg","by-sa/4.0","CC BY-SA 4.0",0.5],["elazig-5","Hazarbaba Dağı","Gakgos","https://commons.wikimedia.org/wiki/File:Lake_Hazar_and_Mount_Hazar_Baba.jpg","by-sa/3.0","CC BY-SA 3.0",0.5],["elazig-35","Hazar Gölü · Nisan","mehmetdeveci","https://commons.wikimedia.org/wiki/File:Lake_Hazar_(Turkey)_-_April_2015.jpg","by/2.0","CC BY 2.0",0.5],["elazig-102","Harput Kalesi · Surlar","Hüseyin Öcal","https://commons.wikimedia.org/wiki/File:Harput_Kalesi_-_panoramio.jpg","by/3.0","CC BY 3.0",0.5],["harput","Harput Kalesi","Hüseyin Öcal","https://commons.wikimedia.org/wiki/File:Harput_Kalesi,_Elaz%C4%B1%C4%9F_-_panoramio.jpg","by/3.0","CC BY 3.0",0.19]]
const bg=document.createElement('canvas');bg.width=1920;bg.height=1000
const g=bg.getContext('2d')
let current=-1
function setView(n){
 if(current===n)return
 current=n
 const [file,name,author,url,license,label,focus]=views[n]
 $('#place').textContent=name+' · Elazığ'


 const img=document.createElement('img')
 g.fillStyle='#382936';g.fillRect(0,0,1920,1000)
 img.onload=()=>{
 if(current!==n)return
 const scale=Math.max(1920/img.naturalWidth,900/img.naturalHeight)
 const w=img.naturalWidth*scale,h=img.naturalHeight*scale
 g.drawImage(img,(1920-w)/2,(900-h)*focus,w,h)
 let shade=g.createLinearGradient(0,0,0,900)
 shade.addColorStop(0,'#100e2799');shade.addColorStop(.44,'#21122b3d');shade.addColorStop(1,'#160b24ba')
 g.fillStyle=shade;g.fillRect(0,0,1920,900)
 g.fillStyle='#211622';g.fillRect(0,900,1920,100)
 g.fillStyle='#efbe82';g.fillRect(0,900,1920,5)
 for(let i=0;i<1920;i+=48){g.save();g.translate(i,952);g.rotate(Math.PI/4);g.strokeStyle='#bc875d';g.lineWidth=3;g.strokeRect(-10,-10,20,20);g.restore()}
 }
 img.src=file+'.jpg'
}
function draw(time){
 if(canvas.getBoundingClientRect && canvas.getBoundingClientRect().top>innerHeight)return
 c.drawImage(bg,0,0,960,500);c.shadowColor='#100a19dd';c.shadowBlur=7;c.shadowOffsetY=3
 for(let [x,y] of walls){rect(x,y,42,450-y,'#522738');for(let j=y;j<440;j+=24){rect(x+3,j,31,21,'#aa5350');rect(x+3,j,31,4,'#dc8060')}rect(x-4,y-2,50,9,'#ffd088')}
 for(let target of targets){let x=target[0],y=height(target);c.save();c.translate(x,y);c.scale(radius()/29,radius()/29);x=y=0;oval(x,y+4,29,29,'#712643');oval(x,y,29,29,'#ffe69a');oval(x,y,25,25,'#b32d47');star(x,y,19+Math.sin(time/220)*2,'#ffdf66');c.restore()}
 let [x,y]=aim?[150-aim[0],345+aim[1]]:[150,345]
 c.lineCap='round'
 for(let [X,Y] of [[120,339],[180,341],[148,445]]){line(150,390,X,Y,19,'#49202a');line(150,388,X,Y,11,'#c27843');line(147,386,X-3,Y,3,'#f9bd73')}
 c.shadowBlur=0;c.shadowOffsetY=0;line(180,341,x,y,7,'#402138')
 if(aim)for(let t=.06;t<1.85-stage*.095;t+=.06){let X=150+7*aim[0]*t,Y=345-7*aim[1]*t+265*t*t;if(X>960||Y>435||blocked(X,Y))break;oval(X,Y,4.5,4.5,'#1c1029bd');oval(X,Y,3,3,'#fff7d9')}
 trail.forEach(([X,Y],i)=>oval(X,Y,i/6,i/6,'#ffedce88'))
 c.save();c.translate(ball?ball.x:x,ball?ball.y:y);c.rotate(ball?time/95:-.5);oval(0,1,23,14,'#a86470');oval(0,-1,22,13,'#ffe4cf');oval(-1,-4,20,10,'#fffaf2');c.restore()
 line(120,339,x,y,6,'#612d3d')
 for(let f of fx)star(f.x,f.y,f.life*10,'#fff2a8')
}
try{let saved=Number(localStorage.getItem("badem-stage"));if(stages[saved])stage=saved}catch{}
reset();let last=0
function frame(t){let dt=Math.min(.05,(t-last)/1000);last=t;for(let i=0;i<8;i++)tick(dt/8);draw(t);requestAnimationFrame(frame)}
requestAnimationFrame(frame)
})()
