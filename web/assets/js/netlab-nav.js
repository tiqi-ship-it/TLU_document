(() => {
  const paths = {
    models:'M12 2 2.6 7.5v10L12 23l9.4-5.5v-10L12 2Zm0 11L2.6 7.5M12 13l9.4-5.5M12 13v10M7.3 4.75l9.4 5.5',
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    quiz:'M6 3h12a3 3 0 0 1 3 3v12a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3ZM7.5 12l3 3 6-6',
    folder:'M2 7v-1a2 2 0 0 1 2-2h5l2 2h8a2 2 0 0 1 2 2v1H3L1.7 18a2 2 0 0 0 2 2h15a2 2 0 0 0 2-1.7L22 9h-1M2 7v9',
    clock:'M20 14a8 8 0 1 1-16 0 8 8 0 1 1 16 0ZM10 2h4m-2 4V2m0 12 3-4m3-2 2-2',
    arrow:'M5 12h14m-6-6 6 6-6 6',left:'M19 12H5m6 6-6-6 6-6', up:'M6 18 18 6M7 6h11v11',
    panel:'M4 4h16q2 0 2 2v12q0 2-2 2H4q-2 0-2-2V6q0-2 2-2Zm5 0v16',
    expand:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',shrink:'M9 4v5H4m16 0h-5V4M4 15h5v5m6 0v-5h5',
    reset:'M3 4v6h6M3 10a9 9 0 1 1 1 7',
    bookmark:'M6 3h12q1 0 1 1v17l-7-4-7 4V4q0-1 1-1Z',
    down:'m6 9 6 6 6-6', right:'m9 6 6 6-6 6',
    slides:'M2 3h20M4 3v13h16V3M8 21l4-5 4 5M8 9h8m-8 3h4',
    check:'m5 12 4 4 10-10', play:'M6 4.5q0-1 1-.5l12 7.4q1 .6 0 1.2L7 20q-1 .5-1-.5Z',
    pause:'M6 4h4v16H6zM14 4h4v16h-4z',
    bulb:'M9 18c0-4-4-4-4-9a7 7 0 1 1 14 0c0 5-4 5-4 9Zm1 3h4',
    menu:'M3 6h18M3 12h18M3 18h18', close:'M6 6l12 12M18 6 6 18', back:'M9 4 1 12l8 8m-8-8h21',
    globe:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM3 12h18M12 3c-6 4-6 14 0 18 6-4 6-14 0-18Z',
    layers:'M2 7 12 2l10 5-10 5Zm0 5 10 5 10-5M2 17l10 5 10-5',
    nodes:'M9 2h6v6H9zM2 16h6v6H2zm14 0h6v6h-6zM5 16v-4h14v4m-7-4V8',
    swap:'M3 8h17l-4-4M21 16H4l4 4', network:'M7 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm15 0a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM14.5 19a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0ZM7 5h10M6 7l5 10m7-10-5 10',
    target:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 12h.01',
    chart:'M4 20v-6m8 6V4m8 16V9',pdf:'M6 2h8l5 5v15H5V2h1Zm8 0v6h5M9 12h6m-6 4h4',
    moon:'M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z', sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1'
  };
  const icon = window.netIcon = name => '<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="'+(['play','pause'].includes(name)?'currentColor':'none')+'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[name]+'"/></svg>';
  const nav = document.querySelector('#netnav');
  const page = document.body.dataset.nav;
  const mark = '<svg aria-hidden="true" viewBox="0 0 40 40" width="37" height="37"><path fill="#aa93ff" d="M2 26 20 16l18 10v4L20 40 2 30Z"/><path fill="#794df6" d="M2 18 20 8l18 10v4L20 32 2 22Z"/><path fill="#5231da" d="M2 10 20 0l18 10v4L20 24 2 14Z"/><path fill="#7855ff" d="M2 10 20 0l18 10-18 10Z"/><path fill="white" d="m12 10 8-4.5 8 4.5-8 4.5Z"/></svg>';
  const links = [['models','Mô phỏng','index.html'],['book','Bài giảng','baigiang.html'],['quiz','Quiz ôn tập','quiz.html'],['layers','Bộ đề','bode.html'],['bulb','Bài tập','baitap.html'],['folder','Tài liệu','tailieu.html?view=ebook']];
  nav.innerHTML = '<div class="net-inner"><a class="net-logo" href="index.html">'+mark+'NetLab</a><nav aria-label="Điều hướng chính">'+links.map(([id,name,url])=>'<a href="'+url+'" '+(page===id?'aria-current="page"':'')+'>'+icon(id)+name+'</a>').join('')+'</nav><div class="net-right"><a class="net-exam" href="quiz.html?mode=exam">'+icon('clock')+'Thi thử</a></div></div>';
  document.querySelectorAll('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
})();
