/* The sky (ray-marched clouds) and the aircraft. If WebGL is missing, the CSS gradient behind stays. */
{
  const canvas = $('#gl'); let R = null;
  try { R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); } catch { canvas.style.zIndex = -1; }
  if (R) start(R);

  function start(R) {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.autoClear = false;

    /* ---- light through the day ---- */
    const c = h => new THREE.Color(h), v = (x, y) => new THREE.Vector3(x, y, 1).normalize();
    const KEYS = [ // t, zenith, horizon, sun colour, cloud lit, cloud shade, sun direction, stars, plane light, ambient
      [0, '#4f7fb5', '#ffd2a6', '#ffb46b', '#ffe6cf', '#8f8fae', v(.34, .1), 0, 2.3, .75],
      [.25, '#2f74bb', '#cfe4f2', '#ffe9c4', '#ffffff', '#93a9c4', v(.45, .34), 0, 2.6, 1],
      [.5, '#1f67b4', '#bfdcf0', '#fff6e2', '#ffffff', '#9ab0c9', v(.3, .6), 0, 2.7, 1.05],
      [.67, '#4a79ab', '#ffd9a0', '#ffc063', '#ffeccb', '#a38f9f', v(-.32, .2), 0, 2.5, .8],
      [.77, '#3b4a80', '#ff9a63', '#ff7b3d', '#ffb795', '#6a5177', v(-.3, .05), .1, 2.1, .6],
      [.822, '#1f2a55', '#9c5a63', '#7a4038', '#8d6a83', '#332c50', v(-.3, -.14), .4, 1.1, .45],
      [.83, '#1b264f', '#7d5067', '#1c2140', '#7c6484', '#2c294c', v(.32, .22), .5, .7, .42],
      [.87, '#0b1532', '#27365f', '#aebfe6', '#5d6c94', '#141c38', v(.32, .3), .9, .9, .38],
      [1, '#050b1e', '#172446', '#c3d0f2', '#4e5c84', '#0d142b', v(.26, .34), 1, .95, .34],
    ].map(k => [k[0], ...k.slice(1, 6).map(c), ...k.slice(6)]);
    const L = { z: c(0), h: c(0), s: c(0), l: c(0), d: c(0), dir: v(0, 1), stars: 0, key: 1, amb: 1 };
    function light(t) {
      let i = 1; while (i < KEYS.length - 1 && KEYS[i][0] < t) i++;
      const a = KEYS[i - 1], b = KEYS[i], f = Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0])));
      ['z', 'h', 's', 'l', 'd'].forEach((n, j) => L[n].copy(a[j + 1]).lerp(b[j + 1], f));
      L.dir.copy(a[6]).lerp(b[6], f).normalize(); L.stars = a[7] + (b[7] - a[7]) * f; L.key = a[8] + (b[8] - a[8]) * f; L.amb = a[9] + (b[9] - a[9]) * f;
    }

    /* ---- sky pass, drawn small and scaled up ---- */
    const N = 256, base = new Uint8Array(N * N), px = new Uint8Array(N * N * 4);
    for (let i = 0; i < base.length; i++) base[i] = Math.random() * 256;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4; px[i] = base[y * N + x]; px[i + 1] = base[((y + 239) % N) * N + (x + 37) % N]; px[i + 3] = 255; }
    const noise = new THREE.DataTexture(px, N, N, THREE.RGBAFormat); noise.wrapS = noise.wrapT = THREE.RepeatWrapping; noise.minFilter = noise.magFilter = THREE.LinearFilter; noise.needsUpdate = true;
    const U = { n: { value: noise }, res: { value: new THREE.Vector2() }, time: { value: 0 }, trav: { value: 0 }, dir: { value: L.dir }, zc: { value: L.z }, hc: { value: L.h }, sc: { value: L.s }, lc: { value: L.l }, dc: { value: L.d }, stars: { value: 0 } };
    const VS = 'void main(){gl_Position=vec4(position.xy,0.,1.);}';
    const skyMat = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: U, vertexShader: VS, fragmentShader: `
      precision highp float; uniform sampler2D n; uniform vec2 res; uniform float time,trav,stars; uniform vec3 dir,zc,hc,sc,lc,dc;
      float ns(vec3 x){vec3 p=floor(x),f=fract(x);f=f*f*(3.-2.*f);vec2 q=p.xy+vec2(37.,239.)*p.z+f.xy;vec2 r=texture2D(n,(q+.5)/256.).xy;return mix(r.x,r.y,f.z);}
      float dens(vec3 p,float far){
        float big=ns(p*.16+7.);
        float f=ns(p*.55)*.52; f+=ns(p*1.15+3.)*.26; if(far<16.){f+=ns(p*2.5)*.13; f+=ns(p*5.3)*.065;} else f+=.095;
        float h=(p.y+3.1)/1.9;                       // 0 at the base, 1 at the tops
        return clamp((f+big*.42-.56-h*h*.3)*2.6,0.,1.)*smoothstep(0.,.12,h)*smoothstep(1.15,.7,h);
      }
      void main(){
        vec2 uv=(gl_FragCoord.xy-.5*res)/min(res.y,res.x*1.5);
        vec3 rd=normalize(vec3(uv.x,uv.y-.10,1.15)), ro=vec3(time*.05,0.,trav+time*.22);
        float up=max(rd.y,0.), sd=max(dot(rd,dir),0.);
        vec3 sky=mix(hc,zc,1.-exp(-up*4.2));
        sky+=sc*(pow(sd,2600.)*3.+pow(sd,220.)*.45+pow(sd,24.)*.2+pow(sd,6.)*.12)*(1.-stars*.55);
        if(stars>.02){vec2 g=rd.xy/rd.z*95.;vec2 id=floor(g);float s=fract(sin(dot(id,vec2(127.1,311.7)))*43758.5);vec2 o=fract(g)-.5;sky+=stars*step(.965,s)*smoothstep(.22,0.,length(o))*(.45+.55*fract(s*91.))*smoothstep(.02,.22,rd.y);
          sky+=stars*vec3(1.,.96,.86)*smoothstep(.99925,.9994,sd)*.9;}
        vec3 col=vec3(0.); float a=0.;
        if(rd.y<-.012){
          float t0=1.2/-rd.y, t1=min(3.1/-rd.y,70.);
          if(t0<70.){
            float st=(t1-t0)/30., t=t0+st*fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.5);
            for(int i=0;i<30;i++){
              if(a>.98||t>70.)break;
              vec3 p=ro+rd*t; float d=dens(p,t);
              if(d>.01){
                float lit=clamp((d-dens(p+dir*.55,t))*1.5+.42,0.,1.); float h=clamp((p.y+3.1)/1.9,0.,1.);
                vec3 k=mix(dc,lc,clamp(lit*.75+h*.38,0.,1.)); k+=sc*pow(sd,5.)*.28*(1.-d);
                k=mix(k,hc,1.-exp(-t*t*.0011));
                float al=1.-exp(-d*st*3.4); col+=(1.-a)*al*k; a+=(1.-a)*al;
              }
              t+=st;
            }
          }
        }
        vec3 below=mix(mix(dc,hc,.55),hc,smoothstep(-.32,0.,rd.y));
        vec3 bg=rd.y<0.?below:sky; bg=mix(bg,hc+sc*pow(sd,7.)*.2,exp(-abs(rd.y)*34.)*.75);
        col+=bg*(1.-a);
        gl_FragColor=vec4(sqrt(clamp(col,0.,1.)),1.);
      }` });
    const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMat); quad.frustumCulled = false;
    const skyScene = new THREE.Scene(); skyScene.add(quad);
    const rt = new THREE.WebGLRenderTarget(2, 2, { depthBuffer: false });
    const blit = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { t: { value: rt.texture }, res: U.res0 = { value: new THREE.Vector2() } }, vertexShader: VS, fragmentShader: `uniform sampler2D t;uniform vec2 res;float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
      void main(){vec3 c=texture2D(t,gl_FragCoord.xy/res).rgb;c*=c;gl_FragColor=vec4(c+(h(gl_FragCoord.xy)-.5)/120.,1.);}` });
    const blitQuad = new THREE.Mesh(quad.geometry, blit); blitQuad.frustumCulled = false; const blitScene = new THREE.Scene(); blitScene.add(blitQuad);
    const flat = new THREE.Camera();

    /* ---- the aircraft: nose towards +x ---- */
    const plane = new THREE.Group(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, .1, 200); scene.add(plane); cam.position.z = 24;
    const white = new THREE.MeshStandardMaterial({ color: 0xf6f4f0, roughness: .32, metalness: .12 }), gold = new THREE.MeshStandardMaterial({ color: 0xb98d3e, roughness: .3, metalness: .55 }), grey = new THREE.MeshStandardMaterial({ color: 0xc3c8ce, roughness: .4, metalness: .35 }), dark = new THREE.MeshStandardMaterial({ color: 0x11161d, roughness: .5, metalness: .3 });
    const tex = (w, h, draw) => { const k = document.createElement('canvas'); k.width = w; k.height = h; draw(k.getContext('2d'), w, h); const t = new THREE.CanvasTexture(k); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; t.wrapT = THREE.RepeatWrapping; return t; };
    const livery = glow => tex(4096, 1024, (g, w, h) => {
      const X = x => (x + 5) / 10 * w;
      g.fillStyle = glow ? '#000' : '#f8f6f2'; g.fillRect(0, 0, w, h);
      for (const m of [.25, .75]) { // the two sides
        const y = h * m, s = m < .5 ? -1 : 1;
        if (!glow) { g.fillStyle = '#b98d3e'; g.fillRect(0, y + s * 62, w, 9); g.fillStyle = '#14263a'; g.fillRect(0, y + s * 78, w, s * 400); }
        for (let x = -3.1; x < 3.65; x += .148) { if (Math.abs(x - 1.45) < .1 || Math.abs(x + 1.3) < .1) continue; g.fillStyle = glow ? '#ffd9a0' : '#1a2430'; g.beginPath(); g.ellipse(X(x), y, 13, 21, 0, 0, 7); g.fill(); }
        if (!glow) { g.strokeStyle = '#c9c4bb'; g.lineWidth = 3; for (const x of [3.8, -3.3]) g.strokeRect(X(x) - 26, y - 62, 52, 118);
          g.fillStyle = '#10161f'; g.beginPath(); g.moveTo(X(4.28), y - s * 62); g.lineTo(X(4.62), y - s * 58); g.lineTo(X(4.72), y - s * 118); g.lineTo(X(4.42), y - s * 140); g.fill();
          g.save(); g.translate(X(1.9), y - s * 88); if (s < 0) g.scale(-1, -1); g.fillStyle = '#14263a'; g.font = 'italic 700 92px Georgia, serif'; g.textAlign = 'center'; g.fillText('Vedanshi & Bhavya', 0, 14); g.restore(); }
      }
    });
    const prof = []; for (let i = 0; i <= 90; i++) { const x = -5 + i / 9, n = (5 - x) / 1.75, t = (x + 5) / 3.4; let r = .6; if (n < 1) r *= Math.pow(1 - (1 - n) * (1 - n), .56); if (t < 1) r *= .13 + .87 * Math.sin(t * Math.PI / 2); prof.push(new THREE.Vector2(Math.max(r, .002), x)); }
    const body = new THREE.LatheGeometry(prof, 64), P = body.attributes.position, T = body.attributes.uv;
    for (let i = 0; i < P.count; i++) { const x = P.getY(i), a = P.getX(i), b = P.getZ(i), ang = Math.atan2(b, a); // re-aim along x; u = length, v = angle around, 0.5 = top
      const lift = x < -1.6 ? Math.pow((-1.6 - x) / 3.4, 1.7) * .46 : 0; P.setXYZ(i, x, a + lift, b); T.setXY(i, (x + 5) / 10, Math.floor(i / prof.length) / 64 + .25); }
    body.computeVertexNormals();
    const Nn = body.attributes.normal, last = 64 * prof.length; // hide the seam
    for (let i = 0; i < prof.length; i++) { const n = new THREE.Vector3(Nn.getX(i) + Nn.getX(last + i), Nn.getY(i) + Nn.getY(last + i), Nn.getZ(i) + Nn.getZ(last + i)).normalize(); Nn.setXYZ(i, n.x, n.y, n.z); Nn.setXYZ(last + i, n.x, n.y, n.z); }
    const bodyMat = new THREE.MeshStandardMaterial({ map: livery(false), emissiveMap: livery(true), emissive: 0xffffff, emissiveIntensity: 0, roughness: .3, metalness: .1, side: THREE.DoubleSide }); plane.add(new THREE.Mesh(body, bodyMat));
    const slab = (pts, d, mat) => { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelThickness: d * .5, bevelSize: d * .55, bevelSegments: 4 }); return new THREE.Mesh(g, mat); };
    for (const s of [1, -1]) {
      const wing = new THREE.Group();
      const m = slab([[1.35, .3], [.35, 1.7], [-1.35, 5], [-1.95, 5.05], [-1.15, 1.75], [-1.2, .3]], .06, white); m.rotation.x = Math.PI / 2; wing.add(m); // shape y -> span
      const flap = slab([[-1.08, .6], [-1.02, 1.75], [-1.72, 4.6], [-1.86, 4.62], [-1.17, 1.76], [-1.23, .6]], .064, grey); flap.rotation.x = Math.PI / 2; wing.add(flap);
      const tip = slab([[-1.36, 0], [-2.05, .8], [-2.4, .82], [-1.95, 0]], .03, gold); tip.position.z = 5.04; tip.rotation.x = .22; wing.add(tip);
      wing.position.set(.25, -.3, 0); wing.rotation.x = -.09; if (s < 0) { const o = new THREE.Group(); o.add(wing); o.scale.z = -1; plane.add(o); } else plane.add(wing);
      const eng = new THREE.Group(), cowl = [[.2, -.72], [.27, -.5], [.31, 0], [.32, .4], [.29, .6], [.25, .62], [.24, .4]].map(p => new THREE.Vector2(...p));
      const cw = new THREE.Mesh(new THREE.LatheGeometry(cowl, 40), new THREE.MeshStandardMaterial({ color: 0x14263a, roughness: .3, metalness: .3, side: THREE.DoubleSide })); eng.add(cw);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(.27, .028, 12, 40), gold); lip.rotation.x = Math.PI / 2; lip.position.y = .61; eng.add(lip);
      const fan = new THREE.Mesh(new THREE.CircleGeometry(.25, 32), dark); fan.rotation.x = -Math.PI / 2; fan.position.y = .42; eng.add(fan);
      const cone = new THREE.Mesh(new THREE.ConeGeometry(.13, .5, 24), grey); cone.rotation.x = Math.PI; cone.position.y = -.86; eng.add(cone);
      eng.rotation.z = -Math.PI / 2; eng.position.set(.95, -.62, s * 1.75); plane.add(eng);
      const py = slab([[-.7, 0], [.55, 0], [.2, .24], [-.8, .24]], .05, white); py.position.set(.75, -.4, s * 1.75 - .025); plane.add(py);
      const st = slab([[-3.75, .1], [-4.55, 1.75], [-4.95, 1.75], [-4.75, .1]], .035, white); st.rotation.x = s > 0 ? Math.PI / 2 : -Math.PI / 2; st.position.y = .42; plane.add(st);
      const lamp = new THREE.Mesh(new THREE.SphereGeometry(.045, 10, 10), new THREE.MeshBasicMaterial({ color: s > 0 ? 0x44ff88 : 0xff4444 })); lamp.position.set(-1.3, .16, s * 5.05); plane.add(lamp);
    }
    const finTex = tex(512, 512, (g, w, h) => { const q = g.createLinearGradient(0, h, 0, 0); q.addColorStop(0, '#14263a'); q.addColorStop(1, '#1f3d5c'); g.fillStyle = q; g.fillRect(0, 0, w, h); g.fillStyle = '#d9b56a'; g.font = 'italic 500 104px "Bodoni Moda", Georgia, serif'; g.textAlign = 'center'; g.fillText('V&B', w * .5, h * .56); g.fillRect(0, h * .93, w, 8); });
    finTex.repeat.set(1 / 2, 1 / 2); finTex.offset.set(5.3 / 2, -.4 / 2);
    const fin = slab([[-3.05, .48], [-4.35, 2.3], [-4.98, 2.3], [-4.72, .5]], .05, new THREE.MeshStandardMaterial({ map: finTex, roughness: .35, metalness: .15 })); fin.position.z = -.025; plane.add(fin);
    const trail = tex(256, 32, (g, w, h) => { for (let y = 0; y < h; y++) { const q = g.createLinearGradient(0, 0, w, 0), e = Math.pow(Math.sin((y + .5) / h * Math.PI), 1.5); q.addColorStop(0, 'rgba(255,255,255,0)'); q.addColorStop(.9, `rgba(255,255,255,${.55 * e})`); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, y, w, 1); } });
    const trailMat = new THREE.MeshBasicMaterial({ map: trail, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    for (const s of [1, -1]) for (const r of [0, 1.57]) { const m = new THREE.Mesh(new THREE.PlaneGeometry(26, .34), trailMat); m.position.set(-13.4, -.62, s * 1.75); m.rotation.x = r; plane.add(m); }
    plane.traverse(o => { if (o.material && o.material.color && !o.material.userData.lin) { o.material.color.convertSRGBToLinear(); o.material.userData.lin = 1; } });
    const sun = new THREE.DirectionalLight(), rim = new THREE.DirectionalLight(0xffffff, .5), hemi = new THREE.HemisphereLight(); scene.add(sun, rim, hemi); rim.position.set(-3, 5, 6);

    /* ---- follow the scroll ---- */
    const secs = $$('#flight [data-t]'), stage = $('#flight'); let marks = [], W, H, q = .62, t = 0, side = 0, trav = 0, slow = 0, first = true;
    function size() {
      W = innerWidth; H = canvas.clientHeight; const d = Math.min(devicePixelRatio || 1, 2); R.setPixelRatio(d); R.setSize(W, H, false);
      rt.setSize(Math.round(W * q), Math.round(H * q)); U.res.value.set(rt.width, rt.height); U.res0.value.set(canvas.width, canvas.height);
      cam.aspect = W / H; cam.updateProjectionMatrix();
      marks = secs.map(s => ({ y: s.offsetTop + (s.offsetParent === stage ? 0 : s.offsetParent.offsetTop) + s.offsetHeight / 2, t: +s.dataset.t, side: +s.dataset.side }));
    }
    function at(y) { let i = 1; while (i < marks.length - 1 && marks[i].y < y) i++; const a = marks[i - 1], b = marks[i], f = Math.min(1, Math.max(0, (y - a.y) / (b.y - a.y))); return [a.t + (b.t - a.t) * f, a.side + (b.side - a.side) * f * f * (3 - 2 * f), f]; }
    let prev = 0;
    function frame(now) {
      requestAnimationFrame(frame);
      const dt = Math.min(100, now - prev); prev = now;
      if (stage.getBoundingClientRect().bottom < 0 || document.hidden) return;
      const time = calm ? 8 : now / 1000, [nt, ns] = at(scrollY + H / 2), k = first || calm ? 1 : 1 - Math.pow(.004, dt / 1000);
      const os = side; t += (nt - t) * k; side += (ns - side) * k; trav += (scrollY / H * 1.6 - trav) * k; first = false;
      light(t); U.time.value = time; U.trav.value = trav; U.stars.value = L.stars;
      const wide = W / H > 1.1, bank = Math.max(-.5, Math.min(.5, (side - os) * 14 * (60 * dt / 1000 ? 16 / dt : 1)));
      const s = wide ? 1 : Math.max(.46, W / H * 1.02), title = Math.max(0, 1 - scrollY / (H * .9));
      plane.scale.setScalar(s * (wide ? .86 : 1));
      plane.position.set(wide ? side * 3.7 : side * .35, (wide ? .2 : 0) - title * (wide ? 2.7 : 1.7) + Math.sin(time * .5) * .1, 0);
      plane.rotation.set(.16 + bank * .9 + Math.sin(time * .37) * .035, -.62 + side * .16, .07 + Math.sin(time * .43) * .012, 'YXZ');
      sun.position.set(L.dir.x * 9, L.dir.y * 9 + 2.5, 5); sun.color.copy(L.s).lerp(c('#ffffff'), .35); sun.intensity = L.key * .62; rim.intensity = L.amb * .5;
      hemi.color.copy(L.z).lerp(L.h, .6); hemi.groundColor.copy(L.l); hemi.intensity = L.amb * .62; bodyMat.emissiveIntensity = Math.max(0, (t - .72) * 5) > 1.3 ? 1.3 : Math.max(0, (t - .72) * 5); trailMat.opacity = 1 - L.stars * .75;
      R.setRenderTarget(rt); R.render(skyScene, flat); R.setRenderTarget(null); R.render(blitScene, flat); R.clearDepth(); R.render(scene, cam);
      // gentle on slower phones: lower the sky's resolution if frames take too long
      slow = dt > 30 ? slow + 1 : Math.max(0, slow - 1); if (slow > 40 && q > .3) { q -= .1; slow = 0; size(); }
    }
    addEventListener('resize', size); size();
    document.fonts.load('italic 500 74px "Bodoni Moda"').catch(() => {}).then(() => { bodyMat.map = livery(false); bodyMat.needsUpdate = true; });
    addEventListener('load', size);
    requestAnimationFrame(frame);
  }
}
