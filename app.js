'use strict';
const el=id=>document.getElementById(id);
const date=el('date'), time=el('time'), zone=el('offset'), copy=el('copy'), msg=el('msg'), manual=el('manual');
const two=n=>String(n).padStart(2,'0');
const fmt=new Intl.DateTimeFormat('id-ID',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});
const label=n=>'UTC '+(n<0?'−':'+')+two(Math.floor(Math.abs(n)/60))+':'+two(Math.abs(n)%60);
zone.replaceChildren();
for(let m=-720;m<=840;m+=15)zone.add(new Option(label(m),String(m),m===0,m===0));
const zones=[['WIB','Jakarta',7],['WITA','Makassar',8],['WIT','Jayapura',9]];
let message='';
const info=el('info'),example=info.textContent;
function refresh(){
 info.textContent='Pastikan selisih UTC sesuai dengan tanggal event.';
 msg.textContent='';manual.hidden=true;manual.value='';message='';copy.disabled=true;
 const result=el('results');result.replaceChildren();
 if(!date.value||!date.validity.valid||!time.value||!time.validity.valid){
  result.textContent='Lengkapi tanggal dari tahun 2000 sampai 2099 dan jam server yang valid.';return;
 }
 const [y,m,d]=date.value.split('-').map(Number),[h,i]=time.value.split(':').map(Number);
 const day=Date.UTC(y,m-1,d),at=day+(h*60+i-Number(zone.value))*60000;
 info.textContent=date.value==='2026-12-31'&&time.value==='16:30'&&zone.value==='0'?example:'Waktu acuan • '+fmt.format(day)+' • '+time.value+' '+label(Number(zone.value));
 const lines=['Jadwal event • '+fmt.format(day)+' • '+time.value+' '+label(Number(zone.value))];
 for(const [name,city,hours] of zones){
  const moment=new Date(at+hours*3600000),clock=two(moment.getUTCHours())+'.'+two(moment.getUTCMinutes());
  const shift=Math.floor((moment.getTime()-day)/86400000),when=shift===0?'Hari yang sama':shift<0?'Hari sebelumnya':shift===1?'Esok hari':'Dua hari kemudian';
  const box=document.createElement('div');box.className='zone';
  for(const [tag,s] of [['b',name+' · '+city],['strong',clock],['span',fmt.format(moment)],['small',when]]){
   const bit=document.createElement(tag);bit.textContent=s;box.append(bit);
  }
  if(shift)box.classList.add('shift');result.append(box);
  lines.push(clock+' '+name+' — '+fmt.format(moment));
 }
 message=lines.join('\n');copy.disabled=false;
}
for(const control of [date,time,zone])control.addEventListener('input',refresh);
el('reset').onclick=()=>{date.value='2026-12-31';time.value='16:30';zone.value='0';refresh();msg.textContent='Contoh dimuat.'};
copy.onclick=async()=>{try{await navigator.clipboard.writeText(message);msg.textContent='Jadwal tersalin.'}catch{manual.hidden=false;manual.value=message;manual.select();msg.textContent='Salin teks di bawah secara manual.'}};
refresh();
