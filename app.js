    // ====== KİŞİSELLEŞTİRME ======
    const DATA = {
      herName: "Elifimmm",
      myName: "(Arda)",
      introLines: [
        "Mesafeler bizi ayırsa da…",
        "Kalbim hep yanında…",
        "Her gün seni özlüyorum…",
      ],
    cityA: { name: "Kocaeli (İzmit)", lat: 40.7654, lon: 29.9406 },
    cityB: { name: "Muğla (Milas)", lat: 37.3167, lon: 27.7839 }
    };

    // Yazıları uygula
    document.getElementById('herName').textContent = DATA.herName;
    document.getElementById('myName').textContent = DATA.myName;
    document.getElementById('nameA').textContent = DATA.cityA.name;
    document.getElementById('nameB').textContent = DATA.cityB.name;

    // ====== Başlat butonu: müzik ve hafif titreşimli parıltı ======
    const music = document.getElementById('bg-music');
    const startBtn = document.getElementById('startBtn');
    startBtn.addEventListener('click', async ()=>{
      try{ await music.play(); }catch(e){}
      startBtn.style.opacity = .5;
      document.getElementById("bg-music").play();
      startBtn.disabled = true;
      
    });

    // ====== Intro typed text ======
    const typedEl = document.getElementById('typed');
    let tIndex = 0, cIndex = 0;
    function typeLoop(){
      const line = DATA.introLines[tIndex % DATA.introLines.length] + (tIndex%DATA.introLines.length===DATA.introLines.length-1? ` — İyi ki doğdun ${DATA.herName} ❤️`:"");
      if(cIndex <= line.length){ typedEl.textContent = line.slice(0,cIndex++); setTimeout(typeLoop, 70); }
      else { setTimeout(()=>{ cIndex = 0; tIndex++; typeLoop(); }, 1500); }
    }
    typeLoop();

    // ====== Reveal on view ======
    const io = new IntersectionObserver((entries)=>{
      entries.forEach(e=>{ if(e.isIntersecting) e.target.classList.add('show'); });
    }, {threshold:.2});
    document.querySelectorAll('.reveal').forEach(el=>io.observe(el));

    // ====== Glow follow pointer ======
    window.addEventListener('pointermove', (e)=>{
      document.querySelectorAll('.glow').forEach(g=>{
        g.style.setProperty('--gx', (e.clientX/window.innerWidth*100)+'%');
        g.style.setProperty('--gy', (e.clientY/window.innerHeight*100)+'%');
      });
    });

    // ====== Map: equirectangular projection + animated arc ======
    const map = document.getElementById('map');
    const ctx = map.getContext('2d');
    function fitCanvas(){ map.width = map.clientWidth * devicePixelRatio; map.height = map.clientHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0); drawMap(true); }
    window.addEventListener('resize', fitCanvas); fitCanvas();

    function proj(lat, lon){ // lat,lon in degrees → x,y on canvas (simple equirectangular)
      const x = (lon+180)/360 * map.clientWidth; // 0..W
      const y = (90-lat)/180 * map.clientHeight; // 0..H
      return {x,y};
    }

    let anim=0;
    function drawMap(tick){
      const W = map.clientWidth, H = map.clientHeight;
      ctx.clearRect(0,0,W,H);
      // grid
      ctx.globalAlpha = .25;
      ctx.strokeStyle = '#2a2d57';
      for(let i=0;i<=12;i++){ let x = i*W/12; ctx.beginPath(); ctx.moveTo(x,0); ctx.lineTo(x,H); ctx.stroke(); }
      for(let j=0;j<=6;j++){ let y=j*H/6; ctx.beginPath(); ctx.moveTo(0,y); ctx.lineTo(W,y); ctx.stroke(); }
      ctx.globalAlpha = 1;

      // points
      const A = proj(DATA.cityA.lat, DATA.cityA.lon);
      const B = proj(DATA.cityB.lat, DATA.cityB.lon);

      // animated arc
      const mid = {x:(A.x+B.x)/2, y:Math.min(A.y,B.y)-Math.hypot(A.x-B.x,A.y-B.y)/6};
      const prog = Math.min(1, anim);
      ctx.lineWidth = 3; ctx.strokeStyle = '#ff7aa7';
      ctx.beginPath(); ctx.moveTo(A.x, A.y);
      // quadratic curve
      const cx = mid.x, cy = mid.y;
      // draw partial curve by sampling
      const steps = 80; let last = {x:A.x,y:A.y};
      for(let s=1; s<=steps*prog; s++){
        const t=s/steps; const x=(1-t)*(1-t)*A.x + 2*(1-t)*t*cx + t*t*B.x; const y=(1-t)*(1-t)*A.y + 2*(1-t)*t*cy + t*t*B.y; ctx.moveTo(last.x,last.y); ctx.lineTo(x,y); last={x,y};
      }
      ctx.stroke();

      // endpoints glow
      function pin(P,color,label){
        ctx.fillStyle=color; ctx.shadowColor=color; ctx.shadowBlur=16; ctx.beginPath(); ctx.arc(P.x,P.y,6,0,Math.PI*2); ctx.fill(); ctx.shadowBlur=0; ctx.font='12px system-ui'; ctx.fillStyle='#e9e9ff'; ctx.fillText(label, P.x+10, P.y-8);
      }
      pin(A,'#ff4f81', DATA.cityA.name);
      pin(B,'#61d2ff', DATA.cityB.name);

      // moving heart along arc
      const t = Math.min(1, prog);
      const hx = (1-t)*(1-t)*A.x + 2*(1-t)*t*cx + t*t*B.x; const hy = (1-t)*(1-t)*A.y + 2*(1-t)*t*cy + t*t*B.y;
      ctx.font = '24px serif'; ctx.save(); ctx.translate(hx, hy-8); ctx.fillText('❤️', 0, 0); ctx.restore();

      if(tick){ anim += 0.009; if(anim<=1.05) requestAnimationFrame(()=>drawMap(true)); }
    }

    // start map animation when section visible
    const mapSection = document.getElementById('scene3');
    const mapObs = new IntersectionObserver((ents)=>{
      ents.forEach(e=>{ if(e.isIntersecting){ anim=0; drawMap(true);} });
    }, {threshold:.4});
    mapObs.observe(mapSection);

    // ====== Finale confetti + hearts ======
    const canvas = document.getElementById('confetti');
    const c = canvas.getContext('2d');
    function size(){ canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; c.setTransform(devicePixelRatio,0,0,devicePixelRatio,0,0);} size(); addEventListener('resize', size);

    const pieces = []; const HEARTS = [];
    function spawn(){
      for(let i=0;i<14;i++) pieces.push({x:Math.random()*innerWidth, y:-10, vx:(Math.random()-.5)*1.3, vy:Math.random()*1.5+1.5, w:6+Math.random()*6, h:8+Math.random()*8, rot:Math.random()*Math.PI, vr:(Math.random()-.5)*.15});
      for(let i=0;i<4;i++) HEARTS.push({x:Math.random()*innerWidth, y:-10, vy:1.2+Math.random()*1.2, s:18+Math.random()*12});
    }
    let confettiOn = false;
    function draw(){
      c.clearRect(0,0,innerWidth,innerHeight);
      // confetti
      pieces.forEach(p=>{ c.save(); c.translate(p.x,p.y); c.rotate(p.rot); c.fillStyle = `hsl(${Math.random()*360}, 80%, 60%)`; c.fillRect(-p.w/2,-p.h/2,p.w,p.h); c.restore(); p.x+=p.vx; p.y+=p.vy; p.rot+=p.vr;});
      // hearts
      c.font = '20px serif';
      HEARTS.forEach(h=>{ c.fillText('❤️', h.x, h.y); h.y+=h.vy; });
      // cleanup
      for(let i=pieces.length-1;i>=0;i--) if(pieces[i].y>innerHeight+20) pieces.splice(i,1);
      for(let i=HEARTS.length-1;i>=0;i--) if(HEARTS[i].y>innerHeight+30) HEARTS.splice(i,1);
      requestAnimationFrame(draw);
    }
    draw();

    const finale = document.getElementById('finale');
    const finObs = new IntersectionObserver((ents)=>{
      ents.forEach(e=>{ if(e.isIntersecting && !confettiOn){ confettiOn = true; setInterval(spawn, 500); } });
    }, {threshold:.4});
    finObs.observe(finale);
