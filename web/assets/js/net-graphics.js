(() => {
 const txt=(x,y,s,cls='label',fill='currentColor')=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" class="'+cls+'" fill="'+fill+'">'+s+'</text>';
 const start=(w,h)=>'<svg viewBox="0 0 '+w+' '+h+'" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs>'+
  '<linearGradient id="paper" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#edeaff"/></linearGradient>'+
  '<linearGradient id="side" x2="1" y2=".4"><stop stop-color="#a69ade"/><stop offset="1" stop-color="#d0c8fb"/></linearGradient>'+
  '<linearGradient id="dark" x2="1" y2="1"><stop stop-color="#454070"/><stop offset="1" stop-color="#211d47"/></linearGradient>'+
  '<linearGradient id="violet" x2="1" y2="1"><stop stop-color="#ab91ff"/><stop offset="1" stop-color="#6640ee"/></linearGradient>'+
  '<linearGradient id="screen" x2=".7" y2="1"><stop stop-color="#595190"/><stop offset="1" stop-color="#282449"/></linearGradient>'+
  '<filter id="shadow" x="-80%" width="260%" y="-150%" height="400%"><feGaussianBlur stdDeviation="5"/></filter>'+
  '</defs>';
 const glyphs={
 printer:'<path d="M-43 -23H43L60 -5V32H-60V-5Z" fill="url(#side)" stroke="#685ba4" stroke-width="2"/><rect x="-60" y="-5" width="120" height="38" rx="7" fill="url(#dark)"/><path d="M-37 -16V-49H37V-16ZM-37 13H37V51H-37Z" stroke="#6654aa" stroke-width="2" fill="url(#paper)"/><path d="M-24 25H24M-24 32H19M-24 39H13" stroke="#7b5bce" stroke-width="3"/><circle cx="45" cy="5" r="4" fill="#75f4cb"/>',
 pc:`<path d="M-52-38q0-7 7-9l7-2 70 20q6 2 6 8v49l-9 5Z" fill="url(#side)" stroke="#675aab" stroke-width="1.5"/>
 <path d="M-52-38q0-8 7-6l69 19q6 2 6 8v49l-82-23Z" fill="#342e60" stroke="#272148" stroke-width="1.5"/>
 <path d="M-47-38 25-18v43L-47 5Z" fill="url(#screen)"/>
 <g transform="translate(-40 -28) skewY(15)" stroke-linecap="round" stroke-width="3">
  <path d="M0 0h11m6 0h26M7 20h26M0 27h13" stroke="#b59aff"/>
  <path d="M0 7h26m7 0h12M18 27h13" stroke="#f8faff"/>
  <path d="M7 14h9m6 0h25M38 20h11" stroke="#76e4dc"/>
 </g>
 <path d="m-52 9 82 22 29-13v5q0 4-5 6L20 47q-5 2-11 0l-73-22q-4-2-4-5v-4Z" fill="url(#side)" stroke="#7061ad" stroke-width="1.5"/>
 <path d="M-52 8 29 30 37 25 59 18 20 40q-6 3-12 1l-76-24Z" fill="url(#paper)" stroke="#8577c2" stroke-linejoin="round"/>
 <path d="m-47 12 68 19-10 5-66-19Z" fill="#7c72ac"/>
 <path d="m-39 13 27 8m-35-5 34 10m6 2 13 4" stroke="#c9bff2" stroke-width="1.8" stroke-linecap="round"/>
 <path d="m-11 29 16 5-5 3-17-5Z" fill="#b4a7de"/>
 <path d="m29 39 10-5" stroke="#514682" stroke-width="2.5" stroke-linecap="round"/>`,
 router:`<g stroke-linecap="round"><path d="M-37 4v-44M32 0v-47" stroke="#302a55" stroke-width="7"/><path d="M-38-10v-29M31-12v-34" stroke="#756d95" stroke-width="2"/></g>
 <path d="M-55 5v15q0 4 6 6L6 44q5 2 10-1l36-19q4-2 4-6V3" fill="url(#dark)" stroke="#322b5d" stroke-width="1.4"/>
 <path d="M11 27v18q3 0 6-2l36-19q3-2 3-6V3" fill="#241e42"/>
 <path d="M-54 4q-3-4 5-7l36-16q5-2 10 0L50-3q12 4 2 9L16 25q-5 3-12 1L-49 10q-5-2-5-6Z" fill="url(#paper)" stroke="#7566b9" stroke-width="1.5"/>
 <path d="m-54 6 59 19q6 2 11-1L55 4v7L15 32q-4 2-10 0l-59-19Z" fill="url(#side)"/>
 <path d="m-45 21 3 1m5 1.5 3 1m5 1.5 3 1" stroke="#64f4c1" stroke-width="3" stroke-linecap="round"/>
 <path d="m-15 30 6 2" stroke="#ae94ff" stroke-width="3" stroke-linecap="round"/>
 <g transform="translate(0 4) skewY(12) scale(.8 .5)" fill="none" stroke="#724bed" stroke-width="5" stroke-linecap="round"><path d="M-10 0h20M3-7l8 7-8 7M-11-9l-8 8 7 7"/></g>
 <g fill="none" stroke="#7951fb" stroke-linecap="round" stroke-width="4.4"><path d="M-19-40q17-16 34 0M-13-32q11-10 22 0M-6-24q4-3 8 0"/></g><circle cx="-2" cy="-17" r="2.7" fill="#7145f3"/>`,
 cloud:`<path d="M-43 28Q-69 11-54-9l9-6q2-9 14-13L-9-43Q10-55 25-36q5 7 7 15Q57-18 61 7q3 19-13 28l-10 5Z" fill="url(#side)" stroke="#8170ca" stroke-width="1.7"/>
 <path d="M-43 31C-72 26-71-11-45-13c2-14 14-20 25-16C-7-53 20-43 25-13c28-1 38 48 12 52Z" fill="url(#paper)" stroke="#8170ca" stroke-width="1.7"/>
 <g transform="translate(-4 2) skewY(6)" fill="none" stroke="#7753e6" stroke-width="2.8">
 <circle r="19"/><ellipse rx="8" ry="19"/><path d="M-19 0h38M-16-10q16 6 32 0M-16 10q16-6 32 0"/></g>`,
 server:[17,-6,-29].map((y,i)=>`<g transform="translate(0 ${y})">
 <path d="M-43-1V16Q-43 19-40 20L9 34Q13 35 16 33L43 19Q46 17 46 14V-4Z" fill="url(#dark)" stroke="#282345" stroke-width="1.7"/>
 <path d="M14 34V15L46-3V15Q46 18 41 20Z" fill="#262046"/>
 <path d="M-43 0q-1-3 3-5l27-13q3-2 7-1L42-6q8 2 2 6L16 15q-4 2-8 1L-40 3q-3-1-3-3Z" fill="${i===2?'url(#paper)':'#c6bcfd'}" stroke="#7261b5" stroke-width="1.5"/>
 <path d="m-43 1 53 15q3 1 6-1L46-1v5L16 20q-3 2-7 1L-43 6Z" fill="url(#side)"/>
 <path d="m-35 13 19 5" stroke="#a9a0d2" stroke-width="3.5" stroke-linecap="round"/>
 <circle cx="-3" cy="22" r="2.3" fill="#70edc6"/><circle cx="4" cy="24" r="2.3" fill="#61e5b5"/>
 </g>`).join(''),
 switch:`<path d="M-59-3v26L20 43l38-21V-3" fill="url(#dark)"/><path d="m-59-3 42-23L58-4 19 17Z" fill="url(#paper)" stroke="#8375bd" stroke-width="2"/><path d="M19 17v26l39-21V-4Z" fill="#6556a2"/>
 <g transform="skewY(14)">${Array.from({length:6},(_,i)=>'<rect x="'+(-54+11*i)+'" y="17" width="7" height="9" fill="#201a38" stroke="#a89ad8"/><circle cx="'+(-51+11*i)+'" cy="31" r="1.7" fill="#79f4ca"/>').join('')}</g>
 <path d="m-19-9 30 8-10 3m18-2-29-8 5-6" stroke="#7f56ee" stroke-width="3" fill="none"/>`,
 stack:[18,-1,-20].map((y,i)=>`<g transform="translate(0 ${y})"><path d="m-51 0 51 24L51 0v9L0 34-51 9Z" fill="#5137b2"/><path d="M-51 0 0-24 51 0 0 24Z" fill="${['#b2a0fa','#9071f3','#7855eb'][i]}" stroke="#6743d6"/><path d="m-20 0 20 10 20-10-20-9Z" fill="white"/></g>`).join('')
 };
 const packet=`<rect x="-19" y="-12" width="38" height="26" rx="6" fill="#4a2cab"/><rect x="-19" y="-15" width="38" height="26" rx="5" fill="url(#violet)" stroke="#5931d7" stroke-width="1.5"/><path d="M-16-11-3-1Q0 1 3-1L16-11" fill="none" stroke="#fff" stroke-width="2.5" stroke-linejoin="round"/>`;
 function topology(l,step,mobile){
  const types=l.types.split(' '), count=types.length, [a,b,caption,,,mode]=step;
  const dns=l.slug==='dns', star=['arp','switch'].includes(l.slug);
  const w=mobile?416:980,h=mobile?(count<=2?254:430):dns||star?368:302;
  let points=types.map((_,i)=>[count===2?215+i*550:106+i*768/(count-1),125]);
  if(dns) points=[[99,151],[379,151],[740,60],[843,166],[705,271]];
  if(star) points=[[115,150],[441,150],[813,78],[813,249]];
  if(mobile){
   points=count===2?[[61,106],[355,106]]:count===3?[[78,94],[338,94],[338,315]]:[[78,91],[338,91],[338,307],[78,307]];
   if(star) points=[[65,91],[211,185],[350,86],[350,321]];
   if(dns) points=[[60,80],[183,172],[345,58],[351,197],[280,339]];
  }
  const s=mobile ? (dns ? 0.65 : star ? 0.76 : 0.91) : dns ? 0.73 : star ? 0.92 : count===2 ? 1.25 : 1.1;
  const links=dns?[[0,1],[1,2],[1,3],[1,4]]:star?[[0,1],[1,2],[1,3]]:types.slice(1).map((_,i)=>[i,i+1]);
  let svg=start(w,h), overlays='';
  const line=(p,q,active)=>{
    const [x,y]=points[p],[z,t]=points[q],dx=z-x,dy=t-y,len=Math.hypot(dx,dy), mx=x+dx/2,my=y+dy/2;
    const color=active?(mode==='lost'?'#cf424c':'#7445ee'):'#aaa6c4';
    const endgap=66*s;
    const down=mobile && dx===0 && dy>0;
    const fx=x+dx*endgap/len,fy=y+dy*endgap/len+(down?36:0),tx=z-dx*endgap/len,ty=t-dy*endgap/len;
    const theta=Math.atan2(dy,dx)*180/Math.PI;
    svg+='<path d="M'+fx+' '+fy+'L'+tx+' '+ty+'" fill="none" stroke="'+color+'" stroke-width="'+(active?3:2.4)+'" stroke-linecap="round" stroke-dasharray="'+(active?'6 7':'4 7')+'" class="'+(active?'sending':'')+'"/>';
    if(!active)return;
    svg+='<path d="M-8-6 0 0-8 6" transform="translate('+tx+' '+ty+') rotate('+theta+')" fill="none" stroke="'+color+'" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>';
    const span=Math.min(50,Math.max(0,(len-2*endgap-42-(down?36:0))/2)),scale=mobile ? 0.77 : 1;
    const effect='--dx:'+dx*span/len+'px;--dy:'+dy*span/len+'px';
    overlays+='<g transform="translate('+mx+' '+(my+(down?18:0))+')"><g class="parcel" style="'+effect+'"><g transform="scale('+scale+')">'+(mode==='lost'?'<circle r="15" fill="#c94053"/><path d="M-6-6 6 6M6-6-6 6" stroke="white" stroke-width="3"/>':packet)+'</g></g></g>';
    if(q!==b)return;
    const labelWidth=caption.length*7.6+26;
    if(!mobile||(!dns&&!star)){
      const labelY=down?my+18:my-(mobile?33:39),labelX=down?mx-labelWidth/2-27:mx;
      overlays+='<rect x="'+(labelX-labelWidth/2)+'" y="'+(labelY-15)+'" width="'+labelWidth+'" height="26" rx="7" fill="#fff" stroke="#d9cffc"/>'+txt(labelX,labelY+3,caption,'packet-label',color);
    }
  };
  links.forEach(([i,j])=>{if(!((a===i&&b===j)||(b===i&&a===j))&&!(mode==='flood'&&j===3))line(i,j,false)});
  if(a!==b)line(a,b,true);
  if(mode==='flood')line(1,3,true);
  points.forEach(([x,y],i)=>{
    const active=i===a||i===b||mode==='flood'&&i===3;
    const labelY=y+72*s;
    svg+='<g transform="translate('+x+' '+y+') scale('+s+')">'+
      (active?'<ellipse cy="28" rx="75" ry="33" fill="#efeaff" stroke="#c5b5ff" stroke-width="1.2"/>':'')+
      '<ellipse cy="36" rx="51" ry="14" filter="url(#shadow)" fill="#44318d" opacity=".16"/>'+
      '<g class="machine">'+glyphs[types[i]]+'</g></g>'+
      txt(x,labelY+6,l.labels[i],mobile?'mob-label':'label',i===a?'#603ad4':'#242337')+
      txt(x,labelY+(mobile?22:27),l.meta[i],mobile?'mob-meta':'meta','#64627b');
  });
  if(a===b)overlays+='<g transform="translate('+points[a][0]+' '+(points[a][1]-57*s)+') scale(.85)">'+packet+'</g>';
  return svg+overlays+'</svg>';
 }
 function math(l,index,value,mobile){
   const w=mobile?420:860, h=mobile?330:268, mid=w/2;
   let html=start(w,h);
   const block=(x,y,width,height,t,accent=false,size='math')=>{
     html+='<rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" rx="9" fill="'+(accent?'#6942dd':'white')+'" stroke="'+(accent?'#5632c8':'#ccc4e6')+'" stroke-width="1.4"/>'+txt(x+width/2,y+height/2+5,t,size,accent?'white':'#3f356b');
   };
   if(l.types==='subnet'){
    const n=2**(32-value), low=Math.floor(77/n)*n, high=low+n-1;
    const bin=num=>num.toString(2).padStart(8,'0');
    const bw=mobile?39:58;
    html+=txt(mid,25,'192.168.1.77 / '+value+'   ·   8 bit cuối','label','#403069');
    [77,256-n,low].forEach((num,r)=>{
     const y=47+r*(mobile?60:49);
     html+=txt(mid-4*bw-(mobile?24:54),y+22,['IP','Mask','AND'][r],'meta','#56516a');
     bin(num).split('').forEach((b,i)=>block(mid+(i-4)*bw+4,y,bw-6,35,r===2&&index===0?'?':b,i<value-24));
     html+=txt(mid+4*bw+(mobile?19:55),y+22,r===2&&!index?'?':num,'math','#514180');
    });
    const line=mobile?247:211;
    block(8,line,(w-28)/3,42,index?'Mạng .'+low:'Mạng ?',index===1);
    block(14+(w-28)/3,line,(w-28)/3,42,index===3?(n-2)+' host':n+' IP',index===3);
    block(w-8-(w-28)/3,line,(w-28)/3,42,index>=2?'BC .'+high:'BC ?',index===2);
   } else if(l.types==='fragments'){
    const n=Math.floor((value-20)/8)*8, count=Math.ceil(3980/n), width=w-44;
    block(22,12,width,40,'IPv4   ·   20 + 3.980 byte',index===0);
    html+=txt(mid,82,'↓   MTU '+value+' byte','math','#5e49bd');
    let offset=0;
    for(let i=0;i<count;i++){
      const len=Math.min(3980-offset,n),row=mobile?39:32, y=99+i*row;
      const bw=width*(mobile ? 0.34 : 0.52)*len/n;
      block(22,y,Math.max(bw,65),row-4,index?len+' B':'?',index===1||index===3&&i===count-1);
      html+=txt(w*(mobile ? 0.571 : 0.69),y+row/2+3,'Offset '+(index>=2?offset/8:'?'),'math','#49425f')+txt(w*.874,y+row/2+3,'MF '+(index>=2?Number(i<count-1):'?'),'math','#49425f');
      offset+=len;
    }
   } else {
    const flip=value!=='Không lỗi',y=mobile?34:15;
    const lines=[['Dữ liệu','1101 000'],['Chia XOR','1101000 ⊕ 1001000'],['Chuỗi gửi','1101 100'],['Chuỗi nhận',flip?'1101 101':'1101 100']];
    lines.forEach(([name,num],i)=>{
      const yy=y+i*(mobile?61:55);
      html+=txt(w*.163,yy+25,name,'math','#504574');
      const v=i===1?'0100000 → 0000100':num;
      block(w*.32,yy,w*.62,40,i<=index?v:'···',i===index);
    });
    html+=txt(mid,h-15,['G = 1001   ·   r = 3','XOR tiếp với 0100100','Phần dư 100','Phần dư '+(flip?'001  ·  Có lỗi':'000  ·  Chưa phát hiện lỗi')][index],'label','#5f3ccc');
   }
   return html+'</svg>';
 }
 function layers(index,mobile){
   const width=mobile?422:900, x=mobile?12:184, unit=(width-x-12)/9;
   let out=start(width,mobile?372:288);
   const tags=['Thông điệp HTTP','TCP segment','IP datagram','Ethernet frame'];
   const fields=[['MAC',1.6,'#26756b'],['IP',1.3,'#3470bd'],['TCP',1.5,'#6943d3'],['HTTP',3.2,'#403467'],['FCS',1.4,'#26756b']];
   tags.forEach((tag,r)=>{
     const y=mobile?38+r*90:14+r*68;
     let startX=x;
     out+='<g opacity="'+(r<=index?1:0.27)+'">';
     if(mobile) out+=txt(width/2,y-12,tag,'mob-label',r===index?'#5f39ce':'#454156');
     else out+='<text x="10" y="'+(y+29)+'" class="label" fill="'+(r===index?'#5f39ce':'#454156')+'">'+tag+'</text>';
     fields.forEach(([label,size,color],j)=>{
       const visible=(j===4?r===3:j>=3-r),active=(j===4?index===3:j===3-index)&&r===index;
       if(visible){
         const w=unit*size-4;
         out+='<rect x="'+startX+'" y="'+y+'" width="'+w+'" height="46" rx="8" fill="'+(active?color:'#fff')+'" stroke="'+color+'" stroke-width="1.5"/>';
         out+=txt(startX+w/2,y+28,label,mobile?'mob-label':'label',active?'white':color);
       }
       startX+=unit*size;
     });
     out+='</g>';
   });
   return out+'</svg>';
 }
 function windows(index,mobile){
   const w=mobile?424:884, box=mobile?62:96, offset=mobile?77:240;
   let out=start(w,302);
   const rows=[
     ['Gói gửi',[0,0,0,0]],
     ['Gói đến',[0,1,0,0]],
     ['GBN',[2,3,3,3]],
     ['SR',[2,3,2,2]]
   ];
   const colors=['#ebe6ff','#fff0ed','#e0f7ee','#7146df'];
   const inks=['#5637bd','#b73740','#136547','#ffffff'];
   rows.forEach(([label,states],r)=>{
     const y=r*64+10;
     out+='<g opacity="'+(r<=index?1:.19)+'">';
     out+=txt(mobile?49:132,y+29,label,mobile?'mob-label':'label',r===index?'#5c37ce':'#39374c');
     states.forEach((code,k)=>{
       const x=offset+k*(box+12)+18;
       out+='<rect x="'+x+'" y="'+y+'" rx="9" width="'+box+'" height="46" fill="'+colors[code]+'" stroke="'+inks[code]+'" stroke-width="1.2" '+(code===1?'stroke-dasharray="5 3"':'')+'/>';
       out+=txt(x+box/2,y+29,['','× ','✓ ','↻ '][code]+(k+1),'label',inks[code]);
     });
     out+='</g>';
   });
   out+=txt(w/2,286,'×  Mất gói       ✓  Đã nhận đủ       ↻  Gửi lại',mobile?'mob-label':'label','#554e73');
   return out+'</svg>';
 }
 window.networkDevice = type => start(154,136)+'<g transform="translate(77 65)">'+glyphs[type]+'</g></svg>';
 window.drawNetModel=(lesson,step,index,value,mobile)=>{
   if(lesson.slug==='dong-goi')return layers(index,mobile);
   if(lesson.slug==='cua-so')return windows(index,mobile);
   if(['subnet','fragments','crc'].includes(lesson.types))return math(lesson,index,value,mobile);
   return topology(lesson,step,mobile);
 };
})();
