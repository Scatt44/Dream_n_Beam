// statybų logika
const S=[
{n:'Lyginimas',d:'Pirmiausia sklypas turi būti lygus: nugrėbk kauburius ir išlygink žemę.',m:['Žvyras','Stiklas','Šiaudai'],t:['Grėblys','Plaktukas','Teptukas'],ok:[0,0],hm:'Aikštelei reikia kieto, laidaus vandeniui pagrindo.',ht:'Žemę lyginame grėbliu.',dur:16},
{n:'Poliai',d:'Namą laikys poliai: ištempk siūlus, išgręžk duobes, įleisk armatūros strypus ir užpilk betonu.',m:['Betoniniai poliai','Stiklas','Audinys'],t:['Žemės grąžtas','Teptukas','Pjūklas'],ok:[0,0],hm:'Poliai turi būti tvirti ir atsparūs drėgmei.',ht:'Duobėms išgręžti reikia grąžto.',dur:28},
{n:'Pamatas',d:'Aplink polius sumontuojame klojinį ir užpilame betoną.',m:['Betonas','Smėlis','Šiaudai'],t:['Kastuvas','Plaktukas','Teptukas'],ok:[0,0],hm:'Pamatams reikia kažko labai tvirto ir patvaraus.',ht:'Betoną reikia semti ir paskleisti kastuvu.',dur:14},
{n:'Sienos',d:'Sienas mūrijame iki lango apačios, statome pastolius, mūrijame iki viršaus, užbetonuojame sienų žiedą, nuimame klojinius ir tik tada mūrijame frontonų trikampius.',m:['Plytos','Stiklas','Audinys'],t:['Pjūklas','Mūrininko mentė','Teptukas'],ok:[0,1],hm:'Sienoms reikia kieto, šilumą laikančio mūro blokelio.',ht:'Mūrijant skiedinys paskleidžiamas mente.',dur:75},
{n:'Langai',d:'Į angas įstatome rėmus ir stiklą.',m:['Stiklas','Plienas','Plytos'],t:['Silikono pistoletas','Kastuvas','Plaktukas'],ok:[0,0],hm:'Pro langą turi matytis lauke, todėl reikia skaidrios medžiagos.',ht:'Stiklą reikia sandarinti, o ne daužyti ar kasti.',dur:7},
{n:'Stogas',d:'Pastatome pastolius, sumontuojame medinį karkasą (murlotai, gegnės, lentos), tada uždengiame stogo danga.',m:['Popierius','Čerpės','Betonas'],t:['Plaktukas','Šepetys','Kastuvas'],ok:[1,0],hm:'Reikia lietų atstumiančios dangos, kuri nesuplyš.',ht:'Čerpes reikia prikalti.',dur:70},
{n:'Tvora',d:'Aptveriame sklypą: stulpai ir skersiniai.',m:['Mediena','Stiklas','Smėlis'],t:['Plaktukas','Mentė','Kastuvas'],ok:[0,0],hm:'Tvorai reikia lentų ir stulpų.',ht:'Medieną sujungiame vinimis.',dur:18},
{n:'Trinkelės',d:'Iškloti taką nuo durų iki vartų.',m:['Trinkelės','Šiaudai','Mediena'],t:['Guminis plaktukas','Pjūklas','Teptukas'],ok:[0,0],hm:'Takui reikia akmens trinkelių.',ht:'Trinkeles įtvirtina švelnūs smūgiai guminiu plaktuku.',dur:10}];
const done=[];let sel=0,sm=-1,st=-1,bld=null;
const lock=k=>k>0&&!done[k<6?k-1:5];
function toast(s,t=2600){const e=$('toast');e.textContent=s;e.style.opacity=1;clearTimeout(toast.h);toast.h=setTimeout(()=>e.style.opacity=0,t)}
function render(){
 const c=$('chips');c.innerHTML='';
 S.forEach((s,k)=>{const b=document.createElement('button');b.className='c'+(k==sel?' on':'')+(done[k]?' dn':'');b.textContent=s.n+(done[k]?' ✓':'');b.disabled=lock(k);b.onclick=()=>{if(!done[k]){sel=k;sm=st=-1;render()}};c.appendChild(b)});
 const s=S[sel];$('pt').textContent=s.n;$('pd').textContent=done[sel]?'Šis etapas baigtas.':s.d;
 for(const[id,arr,v,key]of[['mm',s.m,sm,'m'],['tt',s.t,st,'t']]){const e=$(id);e.innerHTML='';arr.forEach((n,i)=>{const b=document.createElement('button');b.className='o'+(v==i?' on':'');b.textContent=n;b.onclick=()=>{if(key=='m')sm=i;else st=i;render()};e.appendChild(b)})}
 $('go').style.display=done[sel]?'none':'block'}
$('bb').onclick=()=>{if(bld)return;if(typeof plotGate==='function'&&!plotGate())return;if(done[sel]||lock(sel)){sel=S.findIndex((s,k)=>!done[k]&&!lock(k));if(sel<0)sel=0;sm=st=-1}render();$('pn').hidden=false};
$('x').onclick=()=>$('pn').hidden=true;
$('go').onclick=()=>{const s=S[sel];
 if(sm<0||st<0)return toast('Pasirink medžiagą ir įrankį.');
 if(sm!=s.ok[0])return toast(`„${s.m[sm]}“ netinka. ${s.hm}`,3600);
 if(st!=s.ok[1])return toast(`„${s.t[st]}“ netinka. ${s.ht}`,3600);
 $('pn').hidden=true;bld={k:sel,p:0};$('pbw').style.display='block';$('pl').textContent='Statoma: '+s.n;toast('Gera pasirinkimas! Statytojas ima darbą.')};
