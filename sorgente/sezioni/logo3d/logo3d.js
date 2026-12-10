/* IECI world · logo IECI in 3D (three.js r128, caricato solo quando serve)
   Il logo è ricostruito dai contorni del disegno originale (logo-ieci-1200.webp):
   telaio bianco con i cavi, solchi scuri, lettere in rilievo con il bordo blu e le scritte IMPIANTI / ELETTRICI.
   All'avvio la corrente corre lungo i bordi blu e il logo si accende; poi galleggia, segue il dito e
   l'inclinazione del telefono. Un tocco sul logo manda una scarica. */
(function(){
'use strict';
var L = window.IECI_LOGO; if (!L || !window.THREE) return;
var T = window.THREE;

function avvia(box, opz){
  opz = opz || {};
  var ridotto = !!opz.ridotto, manuale = !!opz.manuale;
  var canvas = document.createElement('canvas');
  canvas.className = 'iw-3d-tela';
  var renderer;
  try { renderer = new T.WebGLRenderer({canvas:canvas, antialias:true, alpha:true, preserveDrawingBuffer:!!opz.registra}); }
  catch(e){ return null; }
  if (!renderer.getContext()) return null;
  box.appendChild(canvas);
  var DPR = Math.min(window.devicePixelRatio || 1, opz.dpr || 3);
  renderer.setPixelRatio(DPR);
  renderer.outputEncoding = T.sRGBEncoding;
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.78;
  renderer.setClearColor(0x000000, 0);

  var scene = new T.Scene();
  var cam = new T.PerspectiveCamera(28, 1.5, 0.1, 100);

  // ---- luce d'ambiente riflessa: uno studio fatto di pannelli luminosi (niente file da scaricare)
  var pm = new T.PMREMGenerator(renderer);
  var studio = new T.Scene();
  studio.background = new T.Color(0x0b1626);
  function pannello(w, h, col, x, y, z, ry){
    var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({color:col, side:T.DoubleSide}));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); if (ry) m.rotation.z = ry; studio.add(m);
  }
  pannello(6, 2, 0xffffff, -3, 4, 4);
  pannello(4, 4, 0xbcd6ff, 4, 1, 3);
  pannello(8, 1, 0x3d7bff, 0, -3, 2);
  pannello(3, 6, 0xffffff, 0, 2, -5);
  scene.environment = pm.fromScene(studio, 0.035).texture;

  // ---- luci
  scene.add(new T.HemisphereLight(0xcfe0ff, 0x0b1626, 0.3));
  var chiave = new T.DirectionalLight(0xffffff, 1.25); chiave.position.set(-3, 4, 6); scene.add(chiave);
  var taglio = new T.PointLight(0x4f8dff, 1.4, 12); taglio.position.set(2.5, -1, 2.2); scene.add(taglio);
  var contro = new T.DirectionalLight(0xdbe8ff, 0.6); contro.position.set(2, 3.5, -2.5); scene.add(contro); // fa brillare gli smussi
  var lampo = new T.PointLight(0xa8d0ff, 0, 6); lampo.position.set(0, 0, 1.5); scene.add(lampo);

  // ---- geometrie dai contorni (larghezza del logo = 4 unità)
  var K = 4 / L.w, X0 = L.w / 2, Y0 = L.h / 2;
  function vec(p){ return new T.Vector2((p[0] - X0) * K, -(p[1] - Y0) * K); }
  function forme(lista){
    return lista.map(function(f){
      var s = new T.Shape(f[0].map(vec));
      f[1].forEach(function(h){ s.holes.push(new T.Path(h.map(vec))); });
      return s;
    });
  }
  function estrudi(lista, z0, prof, smusso){
    var g = new T.ExtrudeGeometry(forme(lista), {depth:prof, curveSegments:1, bevelEnabled:smusso > 0,
      bevelThickness:smusso, bevelSize:smusso * 0.8, bevelSegments:4});
    g.translate(0, 0, z0); g.computeVertexNormals(); return g;
  }
  function lin(h){ return new T.Color(h).convertSRGBToLinear(); } // i colori del logo sono in sRGB
  var bianco = new T.MeshPhysicalMaterial({color:lin(0xdfe4ea), roughness:0.42, metalness:0.0, clearcoat:0.45, clearcoatRoughness:0.3, envMapIntensity:0.6, transparent:true});
  var avorio = new T.MeshPhysicalMaterial({color:lin(0xeef1f5), roughness:0.3, metalness:0.0, clearcoat:0.7, clearcoatRoughness:0.18, envMapIntensity:0.65, transparent:true});
  var solco = new T.MeshStandardMaterial({color:lin(0x18202c), roughness:0.7, metalness:0.2, transparent:true});
  var blu = new T.MeshPhysicalMaterial({color:lin(0x24559f), roughness:0.3, metalness:0.2, clearcoat:0.5, clearcoatRoughness:0.1, envMapIntensity:0.55,
    emissive:lin(0x1b4fe0), emissiveIntensity:0, transparent:true});
  var bluTesto = blu.clone();

  var logo = new T.Group(); scene.add(logo);
  var corpo = new T.Mesh(estrudi(L.white, 0, 0.085, 0.016), bianco);
  var solchi = new T.Mesh(estrudi(L.dark, 0, 0.03, 0.004), solco);
  var lettere = new T.Mesh(estrudi(L.plate, 0.1, 0.095, 0.02), avorio);
  var bordo = new T.Mesh(estrudi(L.ring, 0.1, 0.13, 0.01), blu);
  var scritte = new T.Mesh(estrudi(L.text, 0.1, 0.014, 0.005), bluTesto);
  [corpo, solchi, lettere, bordo, scritte].forEach(function(m){ logo.add(m); });
  // retro: una lastra scura che chiude il logo quando lo giri
  var retro = new T.Mesh(estrudi(L.white.concat(L.dark), -0.04, 0.04, 0), new T.MeshStandardMaterial({color:lin(0x1d3557), roughness:0.5, metalness:0.6, transparent:true}));
  logo.add(retro);

  // ---- alone: luce blu dietro il logo, respira con il neon
  var cv = document.createElement('canvas'); cv.width = cv.height = 256;
  var cx = cv.getContext('2d'), gr = cx.createRadialGradient(128, 128, 0, 128, 128, 128);
  gr.addColorStop(0, 'rgba(90,150,255,0.9)'); gr.addColorStop(0.35, 'rgba(50,110,255,0.35)'); gr.addColorStop(1, 'rgba(30,80,220,0)');
  cx.fillStyle = gr; cx.fillRect(0, 0, 256, 256);
  var alone = new T.Mesh(new T.PlaneGeometry(6.4, 4.4), new T.MeshBasicMaterial({map:new T.CanvasTexture(cv), transparent:true, depthWrite:false, blending:T.AdditiveBlending, opacity:0, toneMapped:false}));
  alone.position.z = -0.6; logo.add(alone);

  // ---- il «world»: un pianeta stilizzato dietro il logo, con un'orbita che lo avvolge
  // il pianeta e l'orbita seguono il galleggiare del logo ma non i giri: il logo ruota davanti al suo mondo
  var PIANETA = opz.pianeta !== false, globo = null, orbita = null, satellite = null, mondo = new T.Group();
  scene.add(mondo);
  if (PIANETA){
    var gMat = new T.ShaderMaterial({
      uniforms:{t:{value:0}, acc:{value:0}},
      extensions:{derivatives:true},
      vertexShader:[
        'varying vec3 vN; varying vec3 vP; varying vec3 vV;',
        'void main(){ vP = position; vN = normalize(normalMatrix * normal);',
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = -mv.xyz; gl_Position = projectionMatrix * mv; }'].join('\n'),
      fragmentShader:[
        'uniform float t; uniform float acc; varying vec3 vN; varying vec3 vP; varying vec3 vV;',
        'float griglia(float v, float passo){ float g = v / passo; float d = abs(fract(g + 0.5) - 0.5) / max(fwidth(g), 1e-4); return 1.0 - min(d / 1.1, 1.0); }',
        'void main(){',
        '  vec3 p = normalize(vP); float lat = asin(clamp(p.y, -1.0, 1.0)); float lon = atan(p.z, p.x) + t * 0.12;',
        '  float l = max(griglia(lat, 0.3927), griglia(lon, 0.3927));',
        '  float eq = 1.0 - min(abs(lat) / max(fwidth(lat), 1e-4) / 1.6, 1.0);',
        '  vec3 n = normalize(vN); float luce = clamp(dot(n, normalize(vec3(-0.45, 0.6, 0.65))), 0.0, 1.0);',
        '  vec3 base = mix(vec3(0.015, 0.04, 0.11), vec3(0.06, 0.17, 0.4), luce);',
        '  float bordo = pow(1.0 - clamp(dot(n, normalize(vV)), 0.0, 1.0), 2.2);',
        '  vec3 c = base + (l * 0.5 + eq * 0.35) * vec3(0.25, 0.5, 1.0) * (0.45 + 0.55 * luce) + bordo * vec3(0.18, 0.42, 1.0) * 0.85;',
        '  gl_FragColor = vec4(c, acc);',
        '}'].join('\n'),
      transparent:true
    });
    globo = new T.Mesh(new T.SphereGeometry(2.6, 72, 54), gMat);
    globo.position.set(0, 0.35, -4.65); mondo.add(globo);
    orbita = new T.Mesh(new T.TorusGeometry(2.75, 0.024, 10, 220), new T.MeshBasicMaterial({color:0x5b93ff, transparent:true, opacity:0, toneMapped:false}));
    orbita.position.set(0, -0.18, -0.35); orbita.rotation.set(-1.1, 0.0, -0.2); mondo.add(orbita);
    var sv = document.createElement('canvas'); sv.width = sv.height = 64;
    var sx = sv.getContext('2d'), sg = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
    sg.addColorStop(0, 'rgba(255,255,255,1)'); sg.addColorStop(0.25, 'rgba(150,200,255,0.8)'); sg.addColorStop(1, 'rgba(60,120,255,0)');
    sx.fillStyle = sg; sx.fillRect(0, 0, 64, 64);
    satellite = new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(sv), transparent:true, depthWrite:false, blending:T.AdditiveBlending, toneMapped:false, opacity:0}));
    satellite.scale.set(0.42, 0.42, 1); orbita.add(satellite);
  }

  // ---- la corrente: scintille che corrono lungo i bordi blu delle lettere
  var pos = [], lung = [], fase = [];
  var ZS = 0.1 + 0.125 + 0.012;
  L.paths.forEach(function(p, k){
    var tot = 0, acc = [0];
    for (var i = 1; i < p.length; i++){ tot += Math.hypot(p[i][0] - p[i-1][0], p[i][1] - p[i-1][1]); acc.push(tot); }
    var off = (k * 0.137) % 1;
    p.forEach(function(q, i){ var v = vec(q); pos.push(v.x, v.y, ZS); lung.push(acc[i] / (tot || 1)); fase.push(off); });
  });
  var gp = new T.BufferGeometry();
  gp.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
  gp.setAttribute('aL', new T.Float32BufferAttribute(lung, 1));
  gp.setAttribute('aF', new T.Float32BufferAttribute(fase, 1));
  var scintille = new T.ShaderMaterial({
    uniforms:{t:{value:0}, traccia:{value:0}, scarica:{value:0}, px:{value:renderer.getPixelRatio()}, acceso:{value:0}},
    vertexShader:[
      'attribute float aL; attribute float aF; uniform float t; uniform float traccia; uniform float scarica; uniform float px; uniform float acceso;',
      'varying float vB;',
      'void main(){',
      '  float h = fract(aL - t * 0.22 + aF);',
      '  float cometa = pow(smoothstep(0.93, 1.0, h), 2.0) * 1.3 + smoothstep(0.996, 1.0, h) * 1.2;',
      '  float scia = step(aL, traccia) * (0.25 + 1.6 * smoothstep(traccia - 0.08, traccia, aL));',
      '  vB = max(cometa * acceso, scia) + scarica * (0.6 + 0.4 * sin(aL * 60.0 + t * 30.0));',
      '  vec4 mv = modelViewMatrix * vec4(position, 1.0);',
      '  gl_PointSize = px * (2.0 + 5.0 * vB) * (6.0 / -mv.z);',
      '  gl_Position = projectionMatrix * mv;',
      '}'].join('\n'),
    fragmentShader:[
      'varying float vB;',
      'void main(){',
      '  vec2 d = gl_PointCoord - 0.5; float r = length(d); if (r > 0.5 || vB < 0.02) discard;',
      '  float a = smoothstep(0.5, 0.0, r) * 0.7 + smoothstep(0.18, 0.0, r) * 0.6;',
      '  vec3 c = mix(vec3(0.25, 0.55, 1.0), vec3(0.9, 0.97, 1.0), clamp(vB * 0.6, 0.0, 1.0));',
      '  gl_FragColor = vec4(c * a * min(vB, 1.6) * 0.75, a * min(vB, 1.0));',
      '}'].join('\n'),
    transparent:true, depthWrite:false, blending:T.AdditiveBlending
  });
  logo.add(new T.Points(gp, scintille));

  // ---- inquadratura
  var W = 1, H = 1;
  function misura(){
    var r = box.getBoundingClientRect(); W = Math.max(1, r.width); H = Math.max(1, r.height);
    // nitido anche sugli schermi più fitti, senza superare ~3,5 milioni di pixel
    var pr = Math.min(DPR, Math.sqrt(3.5e6 / (W * H))); if (Math.abs(pr - renderer.getPixelRatio()) > 0.01) renderer.setPixelRatio(pr);
    renderer.setSize(W, H, false); cam.aspect = W / H;
    // il logo (4 × 2,6) deve stare tutto nell'inquadratura, con margine per quando gira
    var LH = PIANETA ? 4.35 : 2.6 * 1.4, LW = PIANETA ? 5.95 : 4 * 1.32;
    var vFov = cam.fov * Math.PI / 180, distH = LH / (2 * Math.tan(vFov / 2)), distW = LW / (2 * Math.tan(vFov / 2) * cam.aspect);
    cam.userData.d = Math.max(distH, distW);
    cam.updateProjectionMatrix();
  }
  misura();
  var ro = window.ResizeObserver ? new ResizeObserver(misura) : null; if (ro) ro.observe(box);

  // ---- dito e inclinazione
  var tx = 0, ty = 0, vx = 0, vy = 0, trasc = null, gx = 0, gy = 0, giro = 0, giroX = 0, ultimoTocco = -9;
  canvas.addEventListener('pointerdown', function(e){ trasc = {x:e.clientX, y:e.clientY, x0:tx, y0:ty, t:performance.now()}; try{ canvas.setPointerCapture(e.pointerId); }catch(_){} });
  canvas.addEventListener('pointermove', function(e){
    if (!trasc) return;
    tx = trasc.x0 + (e.clientX - trasc.x) / W * 3.2; ty = trasc.y0 + (e.clientY - trasc.y) / H * 1.6;
    ty = Math.max(-0.9, Math.min(0.9, ty));
  });
  function lascia(e){
    if (!trasc) return;
    var mosso = Math.hypot(e.clientX - trasc.x, e.clientY - trasc.y);
    if (mosso < 6 && performance.now() - trasc.t < 350) ultimoTocco = orologio(); // tocco: scarica!
    trasc = null;
  }
  canvas.addEventListener('pointerup', lascia); canvas.addEventListener('pointercancel', lascia);
  function inclina(e){ if (e.gamma == null) return; gx = Math.max(-1, Math.min(1, e.gamma / 35)); gy = Math.max(-1, Math.min(1, (e.beta - 45) / 45)); }
  window.addEventListener('deviceorientation', inclina);

  // ---- tempo
  var inizio = performance.now(), fermo = false, raf = 0, tManuale = 0;
  function orologio(){ return manuale ? tManuale : (performance.now() - inizio) / 1000; }
  function liscia(a, b, x){ x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }
  function neon(t){ // tremolio di accensione del neon
    if (t < 1.35) return 0; if (t > 2.05) return 1;
    var k = (t - 1.35) / 0.7; return (Math.sin(t * 61) > 0.15 - k ? 1 : 0.15) * (0.4 + 0.6 * k);
  }

  function disegna(t){
    var I = ridotto ? 99 : t;              // con «riduci animazioni» il logo è già acceso
    var trac = liscia(0.25, 1.55, I);       // la corrente traccia i bordi
    var corpoA = liscia(0.9, 2.1, I);       // il bianco si accende
    var n = neon(I), dt = t - ultimoTocco, sc = dt >= 0 && dt < 1.2 ? Math.pow(1 - dt / 1.2, 2) : 0;
    scintille.uniforms.t.value = t;
    scintille.uniforms.traccia.value = I > 2.4 ? 0 : trac * 1.02;
    scintille.uniforms.acceso.value = liscia(2.0, 2.8, I);
    scintille.uniforms.scarica.value = sc;
    var resp = 0.5 + 0.5 * Math.sin(t * 1.7);
    blu.emissiveIntensity = n * (0.05 + 0.05 * resp) + sc * 1.4;
    bluTesto.emissiveIntensity = blu.emissiveIntensity * 0.8;
    blu.opacity = bluTesto.opacity = Math.max(0.15 + 0.85 * trac, n);
    bianco.opacity = avorio.opacity = solco.opacity = retro.material.opacity = corpoA;
    lampo.intensity = sc * 3.5 + (n > 0 && n < 1 ? n * 2 : 0);
    alone.material.opacity = (opz.alone == null ? 1 : opz.alone) * (n * (0.16 + 0.05 * resp) + sc * 0.4);

    // movimento: entrata, galleggiamento, dito, inclinazione
    var ent = liscia(0, 2.6, I);
    if (!trasc){ tx *= 0.92; ty *= 0.92; }
    vx += ((tx + gx * 0.35) - vx) * 0.12; vy += ((ty + gy * 0.18) - vy) * 0.12;
    var gal = ridotto ? 0 : 1;
    logo.rotation.y = (1 - ent) * -0.9 + gal * 0.16 * Math.sin(t * 0.45) + vx + giro;
    logo.rotation.x = (1 - ent) * 0.35 + gal * 0.06 * Math.sin(t * 0.33) + vy + giroX;
    logo.rotation.z = gal * 0.012 * Math.sin(t * 0.27);
    logo.position.y = gal * 0.05 * Math.sin(t * 0.8);
    if (PIANETA){
      mondo.position.y = logo.position.y; mondo.rotation.z = logo.rotation.z;
      mondo.rotation.x = logo.rotation.x - giroX - vy * 0.7;
      mondo.rotation.y = logo.rotation.y - giro - vx * 0.7;
      globo.material.uniforms.t.value = t; globo.material.uniforms.acc.value = liscia(0.6, 2.0, I);
      orbita.material.opacity = opz.orbita === false ? 0 : 0.85 * trac;
      var an = t * 0.55; satellite.position.set(2.75 * Math.cos(an), 2.75 * Math.sin(an), 0);
      satellite.material.opacity = opz.satellite === false ? 0 : liscia(1.8, 2.6, I);
    }
    var d = cam.userData.d;
    cam.position.set(0, 0, d * (1 + (1 - ent) * 0.55));
    cam.lookAt(0, 0, 0);
    // luce che scorre sul bianco come un riflesso
    taglio.position.x = 3.2 * Math.sin(t * 0.35); taglio.position.y = -1 + 0.8 * Math.cos(t * 0.5);
    renderer.render(scene, cam);
  }

  // dopo l'accensione, quando nessuno lo tocca, il logo si ridisegna 30 volte al secondo invece di 60: metà lavoro e batteria
  var visibile = true, ultimo = 0;
  if (window.IntersectionObserver){ var io = new IntersectionObserver(function(v){ visibile = v[0].isIntersecting; if (visibile && !fermo && !raf) raf = requestAnimationFrame(ciclo); }); io.observe(canvas); }
  function ciclo(ora){
    raf = 0; if (fermo || !visibile) return;
    var t = orologio(), vivo = t < 3.2 || trasc || t - ultimoTocco < 1.3;
    if (vivo || !ultimo || ora - ultimo > 30){ ultimo = ora; disegna(t); }
    raf = requestAnimationFrame(ciclo);
  }
  var api = {
    canvas: canvas,
    pausa: function(){ fermo = true; if (raf) cancelAnimationFrame(raf); raf = 0; },
    riprendi: function(){ if (manuale) return; fermo = false; if (!raf) raf = requestAnimationFrame(ciclo); },
    ricomincia: function(){ inizio = performance.now(); },
    scarica: function(){ ultimoTocco = orologio(); },
    gira: function(a, b){ giro = a || 0; giroX = b || 0; },
    fotogramma: function(t){ tManuale = t; misura(); disegna(t); },
    chiudi: function(){ api.pausa(); if (ro) ro.disconnect(); if (io) io.disconnect(); window.removeEventListener('deviceorientation', inclina); renderer.dispose(); canvas.remove(); }
  };
  if (!manuale) api.riprendi();
  return api;
}
window.IECI3D = {avvia: avvia};
})();
