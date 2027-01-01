(() => {
 'use strict';
 const $=id=>document.getElementById(id), icon=window.netIcon, lessons=window.netLessons;
 const pad=n=>String(n).padStart(2,'0'), chapterOf=i=>Math.floor(i/3)+1;
 const key='netlab_completed_1';
 let done=new Set(),i=0,chapter=1,current,steps=[],index=0,setting,timer=null,choice=null;
 let openChapters=new Set();
 try{done=new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(id=>lessons.some(l=>l.slug===id)));}catch{}
 const narrow=matchMedia('(max-width: 900px)'), mini=matchMedia('(max-width: 620px)');
 const chapterQuiz=()=> 'quiz.html?chapter='+chapter;
 const deck=()=> 'baigiang.html#CH'+pad(chapter)+'-'+pad(current.slide);
 function sidebar(){
   $('progress-info').innerHTML='<span>Tiến độ học</span><b>'+done.size+' / '+lessons.length+' bài</b>';
   $('progress').style.width=done.size/lessons.length*100+'%';
   $('chapters').innerHTML=netChapters.map(([title,glyph],c)=>{
     const open=openChapters.has(c);
     const sub=lessons.slice(3*c,3*c+3).map((l,k)=>{
       const n=3*c+k,active=i===n,read=done.has(l.slug);
       return '<a class="row'+(active?' selected':'')+(read?' complete':'')+'" href="#'+l.slug+'" '+(active?'aria-current="step"':'')+'><span class="pin">'+(read?icon('check'):active?icon('play'):'')+'</span>'+l.name+'</a>';
     }).join('');
     return '<section class="unit '+(chapter===c+1?'this-unit':'')+'"><button class="chapter" data-chapter="'+c+'" aria-expanded="'+open+'" aria-controls="unit-'+c+'"><span class="chapter-icon">'+icon(glyph)+'</span><span><small>CHƯƠNG '+pad(c+1)+'</small>'+title+'</span>'+icon(open?'down':'right')+'</button><div class="sub" id="unit-'+c+'" '+(open?'':'hidden')+'>'+sub+'</div></section>';
   }).join('');
 }
 function intro(){
   const id=pad(chapter)+'.'+pad(i%3+1);
   $('lesson-intro').innerHTML='<div class="overline"><button class="icon-btn contents-btn" data-action="collapse" title="Mở mục lục" aria-label="Mở mục lục">'+icon('panel')+'</button>Chương '+pad(chapter)+' '+icon('right')+' '+netChapters[chapter-1][0]+' '+icon('right')+' <span>Bài '+id+'</span></div>'+
    '<div class="heading"><h1>'+current.name+'</h1><div class="links"><a class="btn" href="'+deck()+'">'+icon('slides')+'Đọc slide</a><a class="btn secondary" href="'+chapterQuiz()+'&q='+current.q+'">'+icon('quiz')+'Làm quiz</a></div></div>'+
    '<p>'+current.intro+'</p>';
   $('legend').innerHTML=current.control?'<label for="parameter">'+current.control[0]+'</label><select id="parameter">'+current.control[1].map((v,k)=>'<option value="'+k+'" '+(setting===v?'selected':'')+'>'+v+' '+current.control[2]+'</option>').join('')+'</select>':'<i></i>MÔ PHỎNG TƯƠNG TÁC';
 }
 function draw(){
   const tiny=$('picture').clientWidth<596;
   $('picture').innerHTML=drawNetModel(current,steps[index],index,setting,tiny);
   $('picture').setAttribute('role','img');
   const [a,b,c,d]=steps[index];
   $('picture').setAttribute('aria-label',current.labels?current.labels[a]+(a!==b?' → '+current.labels[b]:'')+' · '+c:d);
 }
 function paint(){
   const step=steps[index];
   draw();
   $('explain').innerHTML='<div class="step-meta"><span>BƯỚC '+(index+1)+' / '+steps.length+'</span><h2>'+step[3]+'</h2></div><p>'+step[4]+'</p>';
   $('timeline').innerHTML=steps.map((s,n)=>'<button title="'+(n+1)+'. '+s[3]+'" aria-label="Bước '+(n+1)+' · '+s[3]+'" class="'+(n<=index?'reached':'')+'" '+(n===index?'aria-current="step"':'')+' data-step="'+n+'"></button>').join('');
   $('prev').disabled=index===0;
   $('next').innerHTML=(index===steps.length-1?'Tự kiểm tra':'Bước tiếp')+icon('arrow');
   autoButton();
 }
 function autoButton(){
   $('auto').innerHTML=timer?icon('pause')+'Tạm dừng':icon('play')+(index===steps.length-1?'Phát lại':'Tự chạy');
   $('auto').setAttribute('aria-pressed',String(!!timer));
 }
 function stop(){clearTimeout(timer); timer=null;autoButton();}
 function schedule(){
   $('player').classList.remove('paused');
   timer=setTimeout(()=>{
     index++;
     if(index===steps.length-1)stop(); else schedule();
     paint();
   },Math.max(5200,stepDelay()));
   autoButton();
 }
 function stepDelay(){return steps[index][4].length*51;}
 function play(){
   if(timer){stop();$('player').classList.add('paused');return;}
   if(index===steps.length-1){index=0;paint();}
   schedule();
 }
 function jump(n){
   stop();
   $('player').classList.remove('paused');
   if(n>=steps.length){
     expand(false);
     $('check-title').focus({preventScroll:true});
     $('practice').scrollIntoView({block:'center',behavior:'smooth'});
   }else{index=Math.max(0,n);paint();}
 }
 function practice(){
   const picked=choice!==null, ok=choice===current.correct;
   $('practice').innerHTML='<div class="test-heading"><h2 id="check-title" tabindex="-1">'+icon('target')+'Kiểm tra nhanh</h2><a href="'+chapterQuiz()+'">Quiz chương '+chapter+' '+icon('arrow')+'</a></div>'+
     '<p>'+current.ask+'</p><div class="choices">'+current.opts.map((opt,k)=>{
       const cls=!picked?'':k===current.correct?'good':choice===k?'bad':'';
       return '<button data-choice="'+k+'" class="'+cls+'" '+(picked?'disabled':'')+'><b>'+'ABC'[k]+'</b>'+opt+'</button>';
     }).join('')+'</div><div role="status">'+(picked?'<div class="feedback '+(ok?'good':'bad')+'"><strong>'+(ok?'Chính xác!':'Đáp án đúng là '+'ABC'[current.correct]+'.')+'</strong> '+current.why+' <button data-action="retry">Làm lại</button></div>':'')+'</div>';
   const next=lessons[i+1],read=done.has(current.slug);
   $('end').innerHTML='<button class="btn '+(read?'finished':'')+'" data-action="complete" aria-pressed="'+read+'">'+icon('check')+(read?'Đã hoàn thành':'Đánh dấu hoàn thành')+'</button>'+
    '<a class="next-lesson" href="'+(next?'#'+next.slug:'quiz.html?mode=exam')+'">'+(next?'Bài tiếp theo':'Thi thử tổng hợp')+icon('arrow')+'</a>';
 }
 function expand(force){
   const state=$('player').classList.toggle('wide',force);
   document.body.classList.toggle('locked',state);
   $('maximize').innerHTML=icon(state?'shrink':'expand');
   $('maximize').title=state?'Thu nhỏ (Esc)':'Mở rộng mô hình';
   $('maximize').setAttribute('aria-label',$('maximize').title);
   $('lesson-intro').inert=state;
   ['netnav','contents','practice','end'].forEach(id=>$(id).inert=state);
   if(state)$('maximize').focus();
   draw();
 }
 function collapse(){
   if(narrow.matches){
     const open=$('layout').classList.toggle('opened');
     document.body.classList.toggle('drawer-active',open);
     $('lesson').inert=open;
     if(open) $('contents').querySelector('button').focus(); else document.querySelector('.contents-btn').focus({preventScroll:true});
   } else $('layout').classList.toggle('collapsed');
 }
 function enter(){
   stop();
   $('player').classList.remove('paused');
   if($('player').classList.contains('wide'))expand(false);
   if($('layout').classList.contains('opened'))collapse();
   i=Math.max(0,lessons.findIndex(x=>x.slug===location.hash.slice(1)));
   chapter=chapterOf(i);
   current=lessons[i]; setting=current.control?.[3];
   index=0;choice=null;steps=typeof current.steps==='function'?current.steps(setting):current.steps;
   document.title=current.name+' · NetLab';
   openChapters=new Set([chapter-1]);
   sidebar(); intro(); paint();practice();
   window.scrollTo(0,0);
   const active=$('chapters').querySelector('.selected');
   if(active.getBoundingClientRect().bottom>$('contents').getBoundingClientRect().bottom)$('contents').scrollTop+=active.getBoundingClientRect().bottom-$('contents').getBoundingClientRect().bottom+38;
 }
 function mark(doneNow){
   if(doneNow)done.add(current.slug);else done.delete(current.slug);
   try{ localStorage.setItem(key,JSON.stringify([...done])); }catch{}
   sidebar();practice();
 }
 const actions={
   collapse,expand:()=>expand(!$('player').classList.contains('wide')),auto:play,
   reset:()=>jump(0),prev:()=>jump(index-1),next:()=>jump(index+1),
   retry:()=>{choice=null;practice();$('practice').querySelector('[data-choice]').focus({preventScroll:true});},
   complete:()=>mark(!done.has(current.slug))
 };
 document.addEventListener('click',e=>{
   const el=e.target.closest('button,a');
   if(!el)return;
   const d=el.dataset;
   if(d.action)actions[d.action]();
   else if(d.step!=null){jump(+d.step);$('timeline').children[index].focus({preventScroll:true});}
   else if(d.chapter!=null){
     const c=+d.chapter;
     if(openChapters.has(c))openChapters.delete(c);else openChapters.add(c);
     sidebar();$('chapters').querySelector('[data-chapter="'+c+'"]').focus({preventScroll:true});
   } else if(d.choice!=null){
     stop();choice=+d.choice;
     if(choice===current.correct)mark(true); else practice();
   } else if(el.matches('a.selected')&&$('layout').classList.contains('opened'))collapse();
 });
 $('legend').addEventListener('change',e=>{
   if(e.target.id==='parameter'){
     stop();setting=current.control[1][+e.target.value];steps=current.steps(setting);paint();
   }
 });
 window.addEventListener('keydown',e=>{
   if(e.key==='Escape'){
     if($('layout').classList.contains('opened'))collapse();
     if($('player').classList.contains('wide'))expand(false);
   }
   if(e.altKey||e.metaKey||e.ctrlKey||e.target.matches('input,select,textarea')||$('layout').classList.contains('opened'))return;
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(index+(e.key==='ArrowLeft'?-1:1));}
   if(e.code==='Space'&&e.target===document.body){e.preventDefault();play();}
 });
 window.addEventListener('hashchange',enter);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
 narrow.addEventListener('change',()=>{
   $('layout').classList.remove('opened','collapsed');document.body.classList.remove('drawer-active');$('lesson').inert=false;
 });
 enter();
 let wasTiny=$('picture').clientWidth<596;
 if('ResizeObserver' in window)new ResizeObserver(()=>{
   const tiny=$('picture').clientWidth<596;
   if(wasTiny!==tiny){wasTiny=tiny;draw();}
 }).observe($('picture'));
 else mini.addEventListener('change',draw);
})();

