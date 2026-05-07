// ── EmailJS ──
emailjs.init('qRwBbTHxziYR7Wxjh');

function handleSubmit(e) {
  e.preventDefault();
  const btn = e.target.querySelector('button[type=submit]');
  const msg = document.getElementById('success-msg');
  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  msg.textContent = '';
  emailjs.send('service_nltqq14', 'template_cs98j8g', {
    from_name:  document.getElementById('from-name').value,
    from_email: document.getElementById('from-email').value,
    message:    document.getElementById('message').value
  })
  .then(() => { msg.textContent = '✅ Message sent! I\'ll get back to you soon.'; msg.style.color = '#6ee7b7'; e.target.reset(); })
  .catch(() => { msg.textContent = '❌ Failed to send. Email me directly.'; msg.style.color = '#f87171'; })
  .finally(() => { btn.disabled = false; btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message'; });
}

// ── Custom Cursor ──
const cursor    = document.getElementById('cursor');
const cursorDot = document.getElementById('cursor-dot');
let mouseX = 0, mouseY = 0, curX = 0, curY = 0;

document.addEventListener('mousemove', e => {
  mouseX = e.clientX;
  mouseY = e.clientY;
  cursorDot.style.left = mouseX - 2 + 'px';
  cursorDot.style.top  = mouseY - 2 + 'px';
});

(function animateCursor() {
  curX += (mouseX - curX) * 0.12;
  curY += (mouseY - curY) * 0.12;
  cursor.style.left = curX - 16 + 'px';
  cursor.style.top  = curY - 16 + 'px';
  requestAnimationFrame(animateCursor);
})();

document.querySelectorAll('a, button, .vs-btn').forEach(el => {
  el.addEventListener('mouseenter', () => {
    cursor.style.transform = 'scale(1.8)';
    cursor.style.borderColor = 'rgba(99,102,241,0.8)';
    cursor.style.background = 'rgba(99,102,241,0.08)';
  });
  el.addEventListener('mouseleave', () => {
    cursor.style.transform = 'scale(1)';
    cursor.style.borderColor = 'rgba(99,102,241,0.4)';
    cursor.style.background = 'transparent';
  });
});

// ── Magnetic Buttons ──
document.querySelectorAll('.magnetic').forEach(btn => {
  btn.addEventListener('mousemove', e => {
    const rect = btn.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width  / 2;
    const y = e.clientY - rect.top  - rect.height / 2;
    btn.style.transform = `translate(${x * 0.25}px, ${y * 0.25}px)`;
  });
  btn.addEventListener('mouseleave', () => { btn.style.transform = 'translate(0,0)'; });
});

// ── Active Nav + Hide floating panel ──
const sections   = document.querySelectorAll('section[id]');
const navLinks   = document.querySelectorAll('.nav-link');
const floatPanel = document.getElementById('floating-panel');

window.addEventListener('scroll', () => {
  let current = '';
  sections.forEach(s => { if (window.scrollY >= s.offsetTop - 120) current = s.id; });
  navLinks.forEach(l => { l.classList.toggle('active', l.getAttribute('href') === '#' + current); });
  if (window.scrollY > 200) {
    floatPanel.style.opacity = '0';
    floatPanel.style.pointerEvents = 'none';
  } else {
    floatPanel.style.opacity = '1';
    floatPanel.style.pointerEvents = 'all';
  }
});

// ── Scroll Reveal ──
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach(el => { if (el.isIntersecting) el.target.classList.add('visible'); });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal, .reveal-left, .reveal-right').forEach(el => revealObserver.observe(el));

// ── Visual Canvas Engine ──
(function () {
  const canvas = document.getElementById('orb-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let t = 0, currentVisual = 0, animId;

  function resize() {
    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resize();
  window.addEventListener('resize', () => { resize(); cancelAnimationFrame(animId); t = 0; visuals[currentVisual](); });

  // ── 1. NEURAL NETWORK ──
  const nodes = Array.from({ length: 60 }, () => ({
    x: 30 + Math.random() * (window.innerWidth  - 60),
    y: 30 + Math.random() * (window.innerHeight - 60),
    vx: (Math.random() - 0.5) * 0.5,
    vy: (Math.random() - 0.5) * 0.5,
    r: 2 + Math.random() * 2.5,
    pulse: Math.random() * Math.PI * 2
  }));

  function drawNeural() {
    const W = canvas.width, H = canvas.height, cx = W/2, cy = H/2;
    ctx.clearRect(0, 0, W, H);
    t += 0.012;
    const bg = ctx.createRadialGradient(cx, cy, 0, cx, cy, Math.max(W,H) * 0.7);
    bg.addColorStop(0, 'rgba(30,40,80,0.4)');
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    nodes.forEach(n => {
      n.x += n.vx; n.y += n.vy;
      if (n.x < 20 || n.x > W-20) n.vx *= -1;
      if (n.y < 20 || n.y > H-20) n.vy *= -1;
      n.pulse += 0.03;
      // mouse repulsion
      const dx = n.x - mouseX, dy = n.y - mouseY;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist < 120) { n.x += (dx/dist)*1.5; n.y += (dy/dist)*1.5; }
    });
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i+1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x, dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 90) {
          ctx.beginPath(); ctx.moveTo(nodes[i].x, nodes[i].y); ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.strokeStyle = `rgba(148,163,255,${(1-dist/90)*0.5})`; ctx.lineWidth = 0.6; ctx.stroke();
        }
      }
    }
    nodes.forEach(n => {
      const pulse = (Math.sin(n.pulse)+1)/2;
      const glow = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, n.r*4);
      glow.addColorStop(0, `rgba(99,102,241,${0.6+pulse*0.4})`);
      glow.addColorStop(1, 'rgba(99,102,241,0)');
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r*4, 0, Math.PI*2); ctx.fillStyle = glow; ctx.fill();
      ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI*2);
      ctx.fillStyle = `rgba(200,210,255,${0.7+pulse*0.3})`; ctx.fill();
    });
    const pIdx = Math.floor(t*3) % nodes.length, pNext = (pIdx+7) % nodes.length, frac = (t*3)%1;
    const px = nodes[pIdx].x + (nodes[pNext].x - nodes[pIdx].x)*frac;
    const py = nodes[pIdx].y + (nodes[pNext].y - nodes[pIdx].y)*frac;
    const pg = ctx.createRadialGradient(px, py, 0, px, py, 8);
    pg.addColorStop(0, 'rgba(165,180,252,0.9)'); pg.addColorStop(1, 'rgba(165,180,252,0)');
    ctx.beginPath(); ctx.arc(px, py, 8, 0, Math.PI*2); ctx.fillStyle = pg; ctx.fill();
    animId = requestAnimationFrame(drawNeural);
  }

  // ── 2. ABSTRACT GLASS ──
  const cubes = Array.from({ length: 14 }, () => ({
    x: 60 + Math.random() * (window.innerWidth  - 120),
    y: 60 + Math.random() * (window.innerHeight - 120),
    size: 28 + Math.random() * 44,
    rotX: Math.random() * Math.PI * 2, rotY: Math.random() * Math.PI * 2,
    speedX: (Math.random()-0.5)*0.008, speedY: (Math.random()-0.5)*0.008,
    floatY: Math.random() * Math.PI * 2, floatSpeed: 0.01 + Math.random()*0.01,
    hue: Math.random() > 0.5 ? '99,210,255' : '99,102,241'
  }));

  function drawGlassCube(x, y, s, rx, ry, hue) {
    const hw = s/2;
    function proj(px, py, pz) {
      const ry2 = py*Math.cos(rx) - pz*Math.sin(rx), rz2 = py*Math.sin(rx) + pz*Math.cos(rx);
      return { x: x + px*Math.cos(ry) + rz2*Math.sin(ry), y: y + ry2 };
    }
    const c = [proj(-hw,-hw,-hw),proj(hw,-hw,-hw),proj(hw,hw,-hw),proj(-hw,hw,-hw),proj(-hw,-hw,hw),proj(hw,-hw,hw),proj(hw,hw,hw),proj(-hw,hw,hw)];
    [[0,1,2,3],[4,5,6,7],[0,1,5,4],[2,3,7,6],[0,3,7,4],[1,2,6,5]].forEach((f,fi) => {
      ctx.beginPath(); ctx.moveTo(c[f[0]].x, c[f[0]].y);
      f.slice(1).forEach(i => ctx.lineTo(c[i].x, c[i].y)); ctx.closePath();
      ctx.fillStyle = `rgba(${hue},${0.04+fi*0.015})`; ctx.fill();
      ctx.strokeStyle = `rgba(${hue},0.35)`; ctx.lineWidth = 0.8; ctx.stroke();
    });
  }

  function drawGlass() {
    const W = canvas.width, H = canvas.height, cx = W/2, cy = H/2;
    ctx.clearRect(0, 0, W, H); t += 0.008;
    const bg = ctx.createRadialGradient(cx, cy-40, 0, cx, cy, Math.max(W,H)*0.8);
    bg.addColorStop(0,'rgba(10,20,50,0.5)'); bg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
    cubes.forEach(c => {
      c.rotX += c.speedX; c.rotY += c.speedY; c.floatY += c.floatSpeed;
      drawGlassCube(c.x, c.y + Math.sin(c.floatY)*8, c.size, c.rotX, c.rotY, c.hue);
    });
    animId = requestAnimationFrame(drawGlass);
  }

  // ── 3. DIGITAL CORE ──
  const rings = Array.from({length:5},(_,i) => ({ r:40+i*22, speed:(i%2===0?1:-1)*(0.004+i*0.002), angle:(i*Math.PI)/5, dotCount:6+i*3 }));
  const bits  = Array.from({length:30},() => ({ x:(Math.random()-0.5)*800, y:(Math.random()-0.5)*600, vy:-0.4-Math.random()*0.8, alpha:Math.random(), char:Math.random()>0.5?'1':'0' }));

  function drawCore() {
    const W = canvas.width, H = canvas.height, cx = W/2, cy = H/2;
    ctx.clearRect(0,0,W,H); t += 0.01;
    const bg = ctx.createRadialGradient(cx,cy,0,cx,cy,Math.max(W,H)*0.6);
    bg.addColorStop(0,'rgba(0,40,60,0.5)'); bg.addColorStop(0.5,'rgba(0,20,40,0.3)'); bg.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle = bg; ctx.fillRect(0,0,W,H);
    const cg = ctx.createRadialGradient(cx,cy,0,cx,cy,28);
    cg.addColorStop(0,'rgba(0,255,220,0.9)'); cg.addColorStop(1,'rgba(0,150,150,0)');
    ctx.beginPath(); ctx.arc(cx,cy,28,0,Math.PI*2); ctx.fillStyle=cg; ctx.fill();
    rings.forEach(ring => {
      ring.angle += ring.speed;
      ctx.beginPath(); ctx.arc(cx,cy,ring.r,0,Math.PI*2); ctx.strokeStyle='rgba(0,200,180,0.12)'; ctx.lineWidth=1; ctx.stroke();
      for (let d=0; d<ring.dotCount; d++) {
        const a = ring.angle + (d/ring.dotCount)*Math.PI*2;
        const dx = cx+Math.cos(a)*ring.r, dy = cy+Math.sin(a)*ring.r;
        const dg = ctx.createRadialGradient(dx,dy,0,dx,dy,5);
        dg.addColorStop(0,'rgba(0,255,220,0.9)'); dg.addColorStop(1,'rgba(0,255,220,0)');
        ctx.beginPath(); ctx.arc(dx,dy,5,0,Math.PI*2); ctx.fillStyle=dg; ctx.fill();
      }
    });
    ctx.font = '9px Space Mono, monospace';
    bits.forEach(b => {
      b.y += b.vy; b.alpha -= 0.003;
      if (b.alpha <= 0) { b.x=(Math.random()-0.5)*W; b.y=H*0.5; b.alpha=0.6+Math.random()*0.4; b.char=Math.random()>0.5?'1':'0'; }
      ctx.fillStyle=`rgba(0,255,200,${b.alpha})`; ctx.fillText(b.char, cx+b.x, cy+b.y);
    });
    ctx.beginPath();
    for (let i=0;i<6;i++) { const a=(i/6)*Math.PI*2+t*0.3; i===0?ctx.moveTo(cx+Math.cos(a)*Math.min(W,H)*0.45, cy+Math.sin(a)*Math.min(W,H)*0.45):ctx.lineTo(cx+Math.cos(a)*Math.min(W,H)*0.45, cy+Math.sin(a)*Math.min(W,H)*0.45); }
    ctx.closePath(); ctx.strokeStyle='rgba(0,200,180,0.18)'; ctx.lineWidth=1; ctx.stroke();
    animId = requestAnimationFrame(drawCore);
  }

  const visuals = [drawNeural, drawGlass, drawCore];

  window.switchVisual = function(idx, btn) {
    cancelAnimationFrame(animId); t = 0; currentVisual = idx;
    document.querySelectorAll('.vs-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    visuals[idx]();
  };

  drawNeural();
})();
