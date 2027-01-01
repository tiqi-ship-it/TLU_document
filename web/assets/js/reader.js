/* Beginner view. Use the same illustrations as the interactive networking labs. */
(() => {
  'use strict';
  const notes = window.NETLAB_START;
  const picks = new Map();
  const text = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const label = s => s.replace(/\b0\.5 Mb/g,'0,5 Mb');
  const list = s => s.split('|');
  const letter = i => 'ABC'[i];

  function path(items) {
    return '<div class="eg-route">'+items.map(item=>{
      const [type,title,sub]=list(item);
      return '<div class="eg-device">'+window.networkDevice(type)+'<b>'+text(title)+'</b><small>'+text(sub)+'</small></div>';
    }).join('')+'</div>';
  }

  function rows(items) {
    return '<table class="eg-table"><tbody>'+items.map(item=>{
      const [k,desc,val]=list(item);
      return '<tr><th scope="row">'+text(k)+'</th><td>'+text(desc)+'</td><td>'+text(val)+'</td></tr>';
    }).join('')+'</tbody></table>';
  }

  function bits(items) {
    return '<div class="eg-bitlist">'+items.map(item=>{
      const [k,bin,val]=list(item);
      return '<div class="eg-bitrow"><b>'+text(k)+'</b><span aria-label="'+text(bin)+'">'+[...bin].map(d=>'<i aria-hidden="true">'+d+'</i>').join('')+'</span><strong>'+val+'</strong></div>';
    }).join('')+'</div>';
  }

  function bars(items) {
    const lines=items.map(item=>{
      const [name,...cells]=list(item);
      const spans=cells.map(c=>c.split(','));
      return {name, spans, size:spans.reduce((sum,s)=>sum+Number(s[1]),0)};
    });
    const max=Math.max(...lines.map(l=>l.size));
    return '<div class="eg-bars">'+lines.map(line=>'<div><b>'+text(line.name)+'</b><div class="eg-track"><div style="width:'+100*line.size/max+'%">'+line.spans.map(([value,n,color])=>
      '<span class="eg-cell eg-'+color+'" style="flex:'+Number(n)+'">'+text(label(value))+'</span>'
    ).join('')+'</div></div></div>').join('')+'</div>';
  }

  function graph() {
    return '<svg role="img" aria-label="A nối B với chi phí 2. B nối C với chi phí 3. Đường trực tiếp từ A đến C có chi phí 7." viewBox="0 0 440 220" class="eg-graph">'+
      '<path d="M64 160H376" stroke="#9992b5" stroke-width="3" stroke-dasharray="7 6"/><path d="M64 160L220 46 376 160" fill="none" stroke="#6847dc" stroke-width="5"/>'+
      '<g fill="#44328e" font-weight="700" font-size="21" text-anchor="middle"><text x="125" y="90">2</text><text x="315" y="90">3</text><text x="220" y="192" fill="#777089">7</text></g>'+
      [[64,160,'A'],[220,46,'B'],[376,160,'C']].map(([x,y,s])=>'<g transform="translate('+x+' '+y+')"><circle r="28" fill="#6944da"/><circle r="34" fill="none" stroke="#cabefa" stroke-width="2"/><text text-anchor="middle" y="8" font-weight="700" fill="#fff" font-size="23">'+s+'</text></g>').join('')+'</svg>';
  }

  function draw(data,id) {
    const [type,title,...items]=data;
    const extra=items.find(s=>/^(key|back)\|/.test(s));
    const lines=items.filter(s=>s!==extra);
    const content=({path,rows,bits,bars,graph})[type](lines);
    const cap=extra?'<div class="eg-note '+(extra.startsWith('back')?'eg-return':'')+'">'+text(list(extra)[1])+'</div>':'';
    return '<figure class="eg-figure eg-'+type+'" data-ref="'+id+'"><figcaption>'+text(title)+'</figcaption><div class="eg-media">'+content+'</div>'+cap+'</figure>';
  }

  function exercise(item,id,staticMode) {
    const [q,...answers]=item.check;
    const picked=staticMode?undefined:picks.get(id);
    const show=picked!==undefined;
    const ok=picked===item.correct;
    const options=answers.map((a,k)=>{
      const tag=staticMode?'div':'button';
      const cls=show && k===item.correct?' right':picked===k?' wrong':'';
      return '<'+tag+' class="eg-answer'+cls+'"'+(staticMode?'':' type="button" data-pick="'+k+'"'+(show?' disabled':''))+'><b>'+letter(k)+'</b><span>'+text(a)+'</span></'+tag+'>';
    }).join('');
    const result=staticMode?'<p class="eg-solution"><b>Đáp án '+letter(item.correct)+'.</b> '+text(item.why)+'</p>':
      '<div class="eg-reply" role="status" tabindex="-1" '+(show?'':'hidden')+'>'+
      (show?'<p><b>'+(ok?'Đúng rồi.':'Bạn chọn '+letter(picked)+'. Đáp án đúng là '+letter(item.correct)+'.')+'</b> '+text(item.why)+'</p><button type="button" data-redo>Thử lại</button>':'')+'</div>';
    return '<div class="eg-question"><span>Tự kiểm tra</span><strong>'+text(q)+'</strong></div><div class="eg-choices">'+options+'</div>'+result;
  }

  function render(slide,staticMode=false) {
    const id=slide.id;
    const item=notes[id];
    const chapter=Number(slide.chapter.slice(2));
    const topic=chapter?('Chương '+chapter+' · '+window.netChapters[chapter-1][0]):'Tổng quan môn học';
    const steps=item.steps.map(step=>{
      const [title,desc]=list(step);
      return '<li><h3>'+text(title)+'</h3><p>'+text(desc)+'</p></li>';
    }).join('');
    return '<article class="eg-page" data-slide-id="'+id+'">'+
      '<header class="eg-header"><div class="eg-topic">'+text(topic)+' <span>'+id+'</span><small class="eg-page-no"></small></div>'+
      '<h2>'+text(item.title)+'</h2><p>'+text(item.lead)+'</p></header>'+
      '<div class="eg-body">'+draw(item.figure,id)+'<ol class="eg-steps">'+steps+'</ol></div>'+
      '<section class="eg-practice" aria-label="Tự kiểm tra">'+exercise(item,id,staticMode)+'</section></article>';
  }

  function bind(container,slide) {
    const quiz=container.querySelector('.eg-practice');
    if(!quiz) return;
    const id=slide.id;
    quiz.addEventListener('click',e=>{
      const button=e.target.closest('[data-pick],[data-redo]');
      if(!button)return;
      const retry=button.hasAttribute('data-redo');
      if(retry)picks.delete(id);
      else picks.set(id,Number(button.dataset.pick));
      quiz.innerHTML=exercise(notes[id],id,false);
      const target=quiz.querySelector(retry?'.eg-answer':'.eg-reply');
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest',behavior:'instant'});
    });
  }

  window.NetReader={render,bind};
})();
