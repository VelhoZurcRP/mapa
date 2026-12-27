/* Modelo 3D do parque. Unidades em metros: x cresce para leste, z cresce para sul.
   A, B e C convertem pontos medidos em três vistas de satélite para metros. */
window.criarParque = function (THREE, leve, maxTex, caminhos) {
  const A = (x, y) => [(x - 648) * .49, (y - 454) * .49];
  const B = (x, y) => [(x - 648) * .245 + 44.2, (y - 454) * .245 + 61.2];
  const C = (x, y) => [(x - 285) * .189 - 116.6, (y - 537) * .189 - 48.5];
  const lista = (f, s) => s.trim().split(/\s+/).map(p => f(...p.split(',').map(Number)));

  let semente = 7;
  const rnd = () => { semente = (semente * 16807) % 2147483647; return (semente - 1) / 2147483646; };
  const entre = (a, b) => a + (b - a) * rnd();
  const um = a => a[Math.floor(rnd() * a.length)];
  const dentro = ([x, z], pol) => {
    let ok = false;
    for (let i = 0, j = pol.length - 1; i < pol.length; j = i++) {
      const [xi, zi] = pol[i], [xj, zj] = pol[j];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) ok = !ok;
    }
    return ok;
  };
  const espalhar = (pol, n, min) => {
    const xs = pol.map(p => p[0]), zs = pol.map(p => p[1]), out = [];
    for (let t = 0; t < n * 60 && out.length < n; t++) {
      const p = [entre(Math.min(...xs), Math.max(...xs)), entre(Math.min(...zs), Math.max(...zs))];
      if (dentro(p, pol) && out.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > min)) out.push(p);
    }
    return out;
  };
  /* praia: arco com centro em (20, 3); ângulo 0 aponta para oeste, negativo para o norte */
  const arco = (g, r) => { const a = g * Math.PI / 180; return [20 - r * Math.cos(a), 3 + r * Math.sin(a)]; };

  /* ---------- contornos ---------- */
  const PISCINA = lista(B, '610,92 570,92 520,120 480,165 457,215 450,265 458,315 480,343 545,332 612,308 665,335 718,350 753,262 705,238 650,212 625,140');
  const MURO_ONDA = lista(B, '753,262 783,275 745,368 718,350');
  const KIDS = lista(B, '365,440 385,415 430,408 470,405 495,450 490,495 455,525 410,525 372,500');
  const PISC_SURF = lista(B, '815,490 888,464 940,595 865,625');
  const DECK_SURF = lista(B, '792,470 885,438 955,600 838,648');
  const TERRENO = lista(A, '545,282 655,243 905,147 1055,590 545,785 500,770 432,640 335,420 330,350 400,318');
  /* limites riscados pelo dono do parque: ao norte fica a obra, ao sul a área de funcionários */
  const metros = s => lista((x, z) => [x, z], s);
  const BORDA_N = metros('3.9,-103.6 9.1,-94.8 17,-85.8 25.3,-78.3 32.7,-68.2 37.7,-58.1 38.3,-45.7 38.8,-34.5 42.4,-22.1 47.4,-9.8 56.4,.3 65.4,5.5 76.6,7.1 85.6,12.3 91.9,15.6 88.3,23.9 84.5,30.7 81.6,39.7 90.1,41.9 99.1,44.2 109.2,46.9 132.9,47.5 157.6,46 172.2,44.2 182.4,36.3 187.8,32.3');
  const BORDA_S = metros('81.1,111.8 75.5,97 71.7,83.5 65.4,86.9 56.4,93.6 46.2,97.7 33.8,94.8 14.7,89.1 9.1,92.5 .1,97 -19,93.2 -25.8,84.6 -31.4,72.3 -34.8,59.9 -40.4,46.4 -49.4,36.3 -58.4,32.9 -76.4,32.5 -89.9,32.3 -95,30.9 -106.2,32.8 -112,36.4 -117,44 -119.5,52 -119.5,59.9 -115.3,69.6 -105.8,91.1');
  const OBRA = [...BORDA_N, TERRENO[2]], EQUIPE = [...BORDA_S, TERRENO[5], TERRENO[4]];
  /* distância de um ponto até a beira do caminho mais perto; cada caminho é [de, até, largura] */
  const folga = ([x, z]) => Math.min(...caminhos.map(([a, b, larg]) => { const dx = b[0] - a[0], dz = b[1] - a[1], k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - dx * k, z - a[1] - dz * k) - (larg || 3.4) / 2; }));
  const COQUEIRAL1 = lista(C, '400,805 545,862 640,822 560,885 402,915');
  const COQUEIRAL2 = lista(B, '285,235 300,330 345,405 320,400 270,380 222,300');
  const JARDIM_O = lista(C, '118,500 235,478 250,540 235,620 190,690 118,692');
  const JARDIM_SO = lista(C, '150,730 225,712 235,760 205,800 230,850 180,860');
  const PATIO = lista(A, '108,405 300,356 442,770 292,835 236,790 165,600');
  const RUA = lista(A, '322,345 343,420 380,520 428,640 500,800');
  const ILHA = lista(C, '480,618 560,608 640,622 650,700 640,768 590,770 520,730 455,690');
  const AREIA = [[33, -58], [36, -30], [30, 0], [3, 34], [1, 45], [-7, 49], [-13, 45]];
  for (let g = 46; g >= -86; g -= 4) AREIA.push(arco(g, 53));

  /* ---------- chão pintado ---------- */
  const X0 = -275, Z0 = -160, LX = 490, LZ = 350;
  const S = Math.min(leve ? 5.5 : 8.5, maxTex / LX);
  const tela = document.createElement('canvas');
  tela.width = LX * S; tela.height = LZ * S;
  const g = tela.getContext('2d');
  g.setTransform(S, 0, 0, S, -X0 * S, -Z0 * S);
  g.lineJoin = g.lineCap = 'round';
  const traco = (pts, macio) => {
    g.beginPath();
    if (!macio) { pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.closePath(); return; }
    const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], n = pts.length;
    g.moveTo(...m(pts[n - 1], pts[0]));
    pts.forEach((p, i) => g.quadraticCurveTo(...p, ...m(p, pts[(i + 1) % n])));
  };
  const area = (pts, cor, macio, borda, larg) => {
    traco(pts, macio);
    if (borda) { g.strokeStyle = borda; g.lineWidth = larg; g.stroke(); }
    g.fillStyle = cor; g.fill();
  };
  const via = (pts, larg, cor) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.strokeStyle = cor; g.lineWidth = larg; g.stroke(); };
  const pontos = (n, cores, r0, r1, pol) => {
    g.save(); if (pol) { traco(pol); g.clip(); }
    for (let i = 0; i < n; i++) { g.fillStyle = um(cores); g.beginPath(); g.arc(entre(X0, X0 + LX), entre(Z0, Z0 + LZ), entre(r0, r1), 0, 7); g.fill(); }
    g.restore();
  };
  const TERRA = '#d8cb95', PEDRA = '#ead7bb', GRAMA = '#93c25c';
  g.fillStyle = TERRA; g.fillRect(X0, Z0, LX, LZ);
  pontos(2600, ['rgba(150,165,85,.28)', 'rgba(130,155,75,.2)', 'rgba(240,226,175,.35)', 'rgba(190,150,95,.16)'], .6, 3.4);
  via([A(280, 412), A(400, 318), A(545, 262), A(655, 222), A(910, 122)], 9, '#e6c796');
  area(PATIO, '#a5a19b', false, '#b9b3a8', 1.5);
  pontos(1500, ['rgba(255,255,255,.12)', 'rgba(90,86,80,.14)'], .4, 1.6, PATIO);
  area(TERRENO, GRAMA);
  pontos(4200, ['rgba(120,170,70,.35)', 'rgba(170,205,105,.4)', 'rgba(105,155,65,.25)'], .3, 1.5, TERRENO);
  area(OBRA, '#dcb581');
  pontos(2200, ['rgba(170,120,65,.22)', 'rgba(245,220,170,.4)', 'rgba(196,150,95,.3)'], .5, 2.6, OBRA);
  g.save(); traco(OBRA); g.clip(); for (let x = -160; x < 260; x += 11) via([[x, 80], [x + 240, -160]], 3.4, 'rgba(255,244,214,.3)'); g.restore();
  area(EQUIPE, '#c9c9a0');
  pontos(1500, ['rgba(150,150,105,.25)', 'rgba(225,222,185,.4)'], .5, 2.2, EQUIPE);
  via([A(660, 247), A(903, 155), A(1048, 588), A(545, 777), A(505, 755), A(478, 690)], 5, '#a9a49b');
  via(RUA, 7.5, '#d9c9ae');
  /* praça de pedra entre a entrada e a praia */
  area(lista(C, '250,478 330,520 430,572 590,602 712,556 800,512 920,482 1010,520 900,520 800,590 745,680 700,790 690,900 720,1000 660,960 640,820 560,850 400,770 395,960 345,960 240,900 150,700 210,700 245,620 250,540'), PEDRA);
  pontos(5200, ['rgba(205,170,130,.35)', 'rgba(255,246,228,.5)', 'rgba(215,160,135,.28)'], .35, 1.05, lista(C, '250,478 430,572 590,602 712,556 920,482 800,590 700,790 640,820 560,850 400,770 395,960 240,900 150,700 245,620'));
  via([A(440, 640), A(420, 560), A(478, 520), A(520, 505)], 7, '#a9a49b');
  for (const [p, c] of [[ILHA, '#7fb54c'], [COQUEIRAL1, '#79b04a'], [COQUEIRAL2, '#79b04a'], [JARDIM_O, '#7fb54c'], [JARDIM_SO, '#7fb54c']]) area(p, c, true, '#c79f74', .9);
  via([C(736, 580), C(700, 680), C(666, 786)], 3.6, '#7fb54c');
  /* caminhos por onde as pessoas andam; os que passam na rua não são pintados */
  for (const [mais, c] of [[1.1, '#cfae80'], [0, '#f3e4cb']]) for (const [a, b, larg] of caminhos) if (larg) via([a, b], larg + mais, c);
  area(AREIA, '#fbf0d9', false, '#efd9b2', 1.4);
  pontos(2600, ['rgba(232,207,165,.4)', 'rgba(255,255,255,.7)'], .25, .8, AREIA);
  g.save(); traco(AREIA); g.clip(); for (const [a, b] of caminhos) via([a, b], 2.6, '#efdcb4'); g.restore();
  area(PISCINA, '#e9dcbd', false, '#f7ead0', 3);
  area(KIDS, '#d9f2ea', true, '#d9bb8f', 5);
  area(DECK_SURF, '#f1e6d2', false, '#d9c19b', .8);
  area(lista(B, '940,560 1185,470 1195,430 925,520'), '#e2cda8');
  area(lista(B, '597,455 680,425 703,503 622,531'), '#fbeccb', false, '#cfae7d', 1.6);
  const textura = new THREE.CanvasTexture(tela);
  textura.anisotropy = leve ? 4 : 8;

  /* ---------- peças juntadas numa malha só ---------- */
  const pos = [], cor = [];
  let M = new THREE.Matrix4();
  const tinta = new THREE.Color(), v = new THREE.Vector3();
  const juntar = (geo, c, m) => {
    const n = geo.index ? geo.toNonIndexed() : geo, p = n.attributes.position;
    tinta.set(c); m.premultiply(M);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(m); pos.push(v.x, v.y, v.z); cor.push(tinta.r, tinta.g, tinta.b); }
  };
  const add = (geo, c, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) =>
    juntar(geo, c, new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz)).setPosition(x, y, z));
  const em = (x, z, graus, fn, y = 0) => { const antes = M; M = antes.clone().multiply(new THREE.Matrix4().makeRotationY(-graus * Math.PI / 180).setPosition(x, y, z)); fn(); M = antes; };
  const caixa = (w, h, d, c, x = 0, y = 0, z = 0) => add(new THREE.BoxGeometry(w, h, d), c, x, y + h / 2, z);
  const tubo = (r1, r2, h, c, x = 0, y = 0, z = 0, lados = 8) => add(new THREE.CylinderGeometry(r1, r2, h, lados), c, x, y + h / 2, z);
  const viga = (a, b, r, c) => {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...b), d = q.clone().sub(p);
    const m = new THREE.Matrix4().makeRotationFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.clone().normalize()));
    juntar(new THREE.CylinderGeometry(r, r, d.length(), 5), c, m.setPosition(p.add(q).multiplyScalar(.5)));
  };
  const malha = verts => { const b = new THREE.BufferGeometry(); b.setAttribute('position', new THREE.Float32BufferAttribute(verts.flat(), 3)); return b; };
  const quad = (a, b, c, d) => [a, b, c, a, c, d];
  const telhado = (w, d, h, c, y) => {
    const X = w / 2, Z = d / 2;
    add(malha([...quad([-X, 0, Z], [X, 0, Z], [X, h, 0], [-X, h, 0]), ...quad([-X, 0, -Z], [-X, h, 0], [X, h, 0], [X, 0, -Z])]), c, 0, y, 0);
    add(malha([[-X + .3, 0, Z - .3], [-X + .3, h - .2, 0], [-X + .3, 0, -Z + .3], [X - .3, 0, Z - .3], [X - .3, 0, -Z + .3], [X - .3, h - .2, 0]]), '#cbb08a', 0, y, 0);
    caixa(w, .25, .5, '#4a3227', 0, y + h - .1, 0);
  };
  /* salão aberto com mesas, como os restaurantes */
  const salao = (w, d, pe, alt, corTelha) => {
    telhado(w + 2, d + 2, alt, corTelha, pe);
    caixa(w, .3, d, '#d8bb92');
    for (let x = -w / 2 + .5; x <= w / 2; x += (w - 1) / Math.round(w / 6)) for (const z of [-d / 2 + .5, d / 2 - .5]) tubo(.22, .26, pe, '#7a5237', x, 0, z, 6);
    caixa(w - 2, pe - .4, 3, '#b98a5c', 0, .3, -d / 2 + 2.4);
    for (let x = -w / 2 + 4; x < w / 2 - 2; x += 5) for (let z = -d / 2 + 7; z < d / 2 - 1; z += 4.4) { caixa(1.7, .12, 1.2, '#8a5c3b', x, 1.05, z); caixa(.25, .8, .25, '#6b452c', x, .3, z); caixa(1.6, .5, .4, '#a4724a', x, .3, z + 1.1); caixa(1.6, .5, .4, '#a4724a', x, .3, z - 1.1); }
  };
  const casa = (w, d, pe, alt, corTelha, parede = '#e9d3ac') => {
    caixa(w - 1.4, pe, d - 1.4, parede); telhado(w, d, alt, corTelha, pe);
    for (let x = -w / 2 + 3; x < w / 2 - 2; x += 4) { caixa(1.5, 1.5, .2, '#5d4433', x, 1.1, d / 2 - .65); caixa(1.5, 1.5, .2, '#5d4433', x, 1.1, -d / 2 + .65); }
  };

  /* restaurante: telhado cinza grande */
  em(-19.3, -77.2, -20, () => salao(42, 25, 5, 5.5, '#b09f82'));
  /* vestiario: telhado marrom, fechado, com portas viradas para a praça */
  em(-67.5, -63, -20, () => {
    casa(37, 22, 4.4, 5.2, '#6b443a');
    for (const x of [-9, 9]) { caixa(3.6, 3.2, .5, '#f7ecd4', x, 0, 10.4); caixa(2.4, 2.7, .7, '#0a86b8', x, 0, 10.4); caixa(4.6, .25, 2.2, '#12875a', x, 3.3, 11.2); }
  });
  em(-48.2, -47.7, -20, () => casa(17, 13, 4, 3, '#c0905f'));
  /* lojas: os dois telhados compridos no caminho da praia, com vitrines para a passagem do meio */
  const vitrines = (w, z, s) => { for (let x = -w / 2 + 4; x <= w / 2 - 3; x += 6.4) { caixa(4.6, 2.3, .3, '#fff3d6', x, .4, z); caixa(4.2, 1.9, .5, '#7fd0e6', x, .6, z); add(new THREE.BoxGeometry(5, .15, 2), um(['#ffc629', '#f0501a', '#12875a']), x, 3, z + s * 1, s * .28); } };
  em(-68.8, -19.6, 24, () => { casa(27, 11.5, 3.6, 3, '#63423a'); vitrines(27, 5.1, 1); });
  em(-76.9, 1.2, 24, () => { casa(26, 10, 3.6, 2.8, '#6b483d'); vitrines(26, -4.4, -1); });
  em(-100.2, -40.5, 26, () => casa(13, 7, 3.4, 2.4, '#63423a'));
  /* bilheteria: telhado branco ao lado da entrada, com guiches */
  em(-116.2, -3, 22, () => {
    casa(11, 17, 4, 2.4, '#f3efe6');
    for (const x of [-3, 0, 3]) { caixa(2.2, 1.5, .4, '#35495c', x, 1.3, -7.9); caixa(2.5, .2, 1, '#ffc629', x, 1.1, -8.2); }
    add(new THREE.BoxGeometry(10.4, .16, 2.4), '#0a86b8', 0, 3.3, -8.9, -.25);
    for (const z of [-4.6, -.8, 3]) { caixa(.4, 1.5, 2.6, '#35495c', -4.8, 1.3, z); caixa(1, .2, 2.9, '#ffc629', -5.1, 1.1, z); }
    add(new THREE.BoxGeometry(2.4, .16, 14), '#0a86b8', -5.9, 3.3, -.8, 0, 0, .25);
  });
  em(-115, 18.2, -18, () => casa(11, 27, 3.6, 2.8, '#7a5344'));
  em(-96.5, 48, -18, () => casa(12, 29, 4, 2.6, '#c07a58'));
  em(-80.9, 82.3, -18, () => casa(13, 38, 4, 3, '#b39a7f'));
  em(-64.2, 128.4, -18, () => { caixa(11, 4, 12, '#dfe3e4'); caixa(11.6, .3, 12.6, '#f4f6f6', 0, 4); });

  /* entrada: pórtico aberto com telhado e catracas */
  em(-106.8, -25.3, 28, () => {
    telhado(16, 20, 4.6, '#74493b', 5.2);
    for (const x of [-6.6, 6.6]) for (const z of [-8.6, -3, 3, 8.6]) tubo(.38, .46, 5.2, '#7a5237', x, 0, z);
    caixa(5, 3.6, 4.4, '#f0d9ae', 0, 0, -7); caixa(5, 3.6, 4.4, '#f0d9ae', 0, 0, 7);
    caixa(5.2, .3, 4.6, '#12875a', 0, 3.6, -7); caixa(5.2, .3, 4.6, '#12875a', 0, 3.6, 7);
    for (const z of [-3.4, -1.15, 1.15, 3.4]) { caixa(1.6, 1.1, .5, '#0a86b8', 1, 0, z); caixa(.9, .1, .1, '#ffc629', 1, .8, z + .6); }
  });
  /* caixa d'água */
  em(-103, -58, 0, () => { tubo(2.2, 2.4, 11, '#e3e8ea', 0, 0, 0, 14); tubo(2.9, 2.9, 3.4, '#f7fafb', 0, 11, 0, 14); });

  /* 10 quiosques em arco */
  const QUIOSQUES = [[5.4, -51.4], [-5, -47], [-14.6, -39.2], [-24.6, -29], [-30.6, -18.6], [-35.4, -7], [-36.6, 8.2], [-35.2, 19.4], [-32, 30], [-27, 39.4]];
  QUIOSQUES.forEach(([x, z], i) => em(x, z, i * 13, () => {
    const k = i % 3 === 2 ? 1.1 : .95, r = 4.4 * k;
    add(new THREE.CylinderGeometry(1.1 * k, r, 2.7, 11), um(['#c89b5f', '#bd8f56', '#d0a569']), 0, 4, 0);
    add(new THREE.ConeGeometry(1.5 * k, 1.5, 9), '#a87d49', 0, 5.8, 0);
    tubo(r - .1, r, .3, '#a97c47', 0, 2.5, 0, 11);
    tubo(2.6 * k, 2.6 * k, 1.1, '#8b5e3c', 0, 0, 0, 11); tubo(2.9 * k, 2.9 * k, .14, '#e7c48d', 0, 1.1, 0, 11);
    tubo(1.1, 1.1, 2.6, '#f0dcb8', 0, 0, 0, 8);
    for (let a = 0; a < 6; a++) tubo(.12, .12, 2.7, '#6d4a31', Math.cos(a * 1.047) * r * .8, 0, Math.sin(a * 1.047) * r * .8, 5);
  }));
  /* pergolados de madeira na areia */
  const pergola = (w, d) => {
    for (const x of [-w / 2 + .2, w / 2 - .2]) for (const z of [-d / 2 + .2, d / 2 - .2]) tubo(.1, .12, 2.7, '#6d4a31', x, 0, z, 5);
    for (let x = -w / 2; x <= w / 2; x += .75) caixa(.36, .16, d + .5, '#7c5539', x, 2.7, 0);
    caixa(1.9, .32, .7, '#ffffff', -w / 5, .15, 0); caixa(1.9, .32, .7, '#ffffff', w / 5, .15, .4);
  };
  for (let a = -76; a <= -10; a += 6.6) if (Math.abs(a + 40) > 3 && folga(arco(a, 47.5)) > 1.3) em(...arco(a, 47.5), 90 - a, () => pergola(4.8, 3.2));
  for (let a = 9; a <= 38; a += 6.4) if (folga(arco(a, 49)) > 1.9) em(...arco(a, 49), 90 - a, () => pergola(4.8, 3.2));
  for (const [x, z, a] of [[-18, 20, 80], [-12, -12, 60], [3.4, -30, 30]]) em(x, z, a, () => pergola(6, 4));

  /* muro das ondas */
  em(78 - 5.5, 26.6, 0, () => {
    const c = [72.5, 26.6];
    add(malha(MURO_ONDA.flatMap((p, i) => { const q = MURO_ONDA[(i + 1) % 4], a = [p[0] - c[0], p[1] - c[1]], b = [q[0] - c[0], q[1] - c[1]]; return [...quad([a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], 4.4, b[1]], [a[0], 4.4, a[1]]), [0, 4.4, 0], [a[0], 4.4, a[1]], [b[0], 4.4, b[1]]]; })), '#b98a62');
  });
  em(74, 26, 0, () => { for (const x of [-2, 2]) for (const z of [-2, 2]) tubo(.12, .12, 7, '#6d4a31', x, 0, z, 5); add(new THREE.ConeGeometry(4, 2, 4), '#a87d49', 0, 8, 0, 0, Math.PI / 4); });

  /* banheiros: um ao lado do kids e outro ao lado do ultimo quiosque */
  for (const [x, z, a] of [[17, 49.4, 5], [28.5, -56, 14]]) em(x, z, a, () => {
    casa(6, 14, 3, 2.6, '#c89b5f', '#f3e3c4');
    for (const k of [-3.6, 3.6]) { caixa(.4, 2.3, 1.5, '#0a86b8', -2.4, 0, k); caixa(.3, 2.6, 2, '#ffffff', -2.3, 0, k); }
  });

  /* parque aquático infantil */
  em(...B(430, 462), -14, () => {
    caixa(7.4, 2.4, 6, '#57b947'); caixa(7.6, .3, 6.2, '#2f8d3c', 0, 2.4);
    for (const x of [-3.2, 3.2]) for (const z of [-2.6, 2.6]) tubo(.22, .22, 7.6, '#f5efdd', x, 0, z);
    caixa(5, .25, 4.6, '#2f8d3c', 0, 5);
    add(new THREE.BoxGeometry(6.4, .3, 6), '#e2543c', 3, 7.6, 0, 0, 0, -.3);
    add(new THREE.ConeGeometry(3.3, 2, 4), '#17a08c', -3.4, 7.4, 0, 0, Math.PI / 4);
    for (const z of [-1.7, 1.7]) viga([-1.6, 7, z], [.2, 11, z * .8], .2, '#ffc629'), viga([2.2, 7, z], [.4, 11, z * .8], .2, '#ffc629');
    tubo(1.75, 1.35, 2.9, '#8a5a3a', .3, 8.8, 0, 12); tubo(1.8, 1.8, .3, '#ffc629', .3, 11.4, 0, 12); tubo(1.62, 1.6, .3, '#ffc629', .3, 9.8, 0, 12);
    const escorrega = (pts, c1, c2) => {
      const curva = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)));
      for (let i = 0; i < 8; i++) { const a = curva.getPoint(i / 8), b = curva.getPoint((i + .5) / 8), c = curva.getPoint((i + 1) / 8); add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([a, b, c]), 4, .85, 9), i % 2 ? c2 : c1); }
    };
    escorrega([[-3, 4.4, 1], [-7, 4, 2], [-10, 3, 5], [-8.5, 1.9, 8], [-5, .8, 8.6]], '#2fa8dc', '#ffd65a');
    escorrega([[3, 4.2, -1.6], [7, 3.6, -3], [9.4, 2.5, -.6], [9, 1.4, 3], [8.4, .7, 5]], '#ff8b3d', '#ffd65a');
    caixa(2.2, .3, 6, '#2fa8dc', 0, .5, 5.4);
    for (let i = 0; i < 7; i++) caixa(2, .34, .75, '#2f8d3c', 5, .1 + i * .34, 5.6 - i * .72);
    [['#f26aa8', -9, -4], ['#ffc629', -5, -7.4], ['#8bd05a', 8, -7], ['#f26aa8', 11, 6]].forEach(([c, x, z]) => { tubo(.14, .14, 4, '#e9f3e4', x, 0, z, 6); for (let a = 0; a < 6; a++) add(new THREE.SphereGeometry(.55, 6, 5), c, x + Math.cos(a * 1.05) * .8, 4.2, z + Math.sin(a * 1.05) * .8); add(new THREE.SphereGeometry(.5, 6, 5), '#fff3c4', x, 4.4, z); });
  });

  /* quadras de areia */
  em(...B(650, 478), -20, () => {
    for (const x of [-5.4, 5.4]) { for (const k of [-4.4, 4.4]) tubo(.09, .09, 2.6, '#0a86b8', x + k, 0, 0, 6); caixa(8.8, .9, .06, '#ffffff', x, 1.6, 0); for (const k of [-8, 8]) caixa(8.4, .05, .12, '#0a86b8', x, .06, k); for (const k of [-4.2, 4.2]) caixa(.12, .05, 16, '#0a86b8', x + k, .06, 0); }
    for (let x = -10.8; x <= 11; x += 5.4) for (const z of [-10, 10]) tubo(.08, .08, 4.4, '#5f7a86', x, 0, z, 5);
    for (const x of [-10.8, 10.8]) { for (const z of [-5, 0, 5]) tubo(.08, .08, 4.4, '#5f7a86', x, 0, z, 5); caixa(.08, .08, 20, '#5f7a86', x, 4.3, 0); caixa(.08, .08, 20, '#5f7a86', x, 2.2, 0); }
    for (const z of [-10, 10]) { caixa(21.6, .08, .08, '#5f7a86', 0, 4.3, z); caixa(21.6, .08, .08, '#5f7a86', 0, 2.2, z); }
  });

  /* Surf Hill: torre de madeira e seis pistas */
  em(181, 59, 160, () => {
    const P = 3.8, mad = '#6a4a35', esc = '#553a2a', H = 26, alturas = [0, 4.7, 9.4, 14.17, 20, H];
    for (const x of [-P, P]) for (const z of [-P, P]) tubo(.36, .46, H, mad, x, 0, z, 6);
    alturas.slice(1).forEach((y, i) => {
      caixa(P * 2 + 1.4, .35, P * 2 + 1.4, i % 2 ? '#7d583f' : '#70503a', 0, y - .35);
      const b = alturas[i];
      for (const s of [-P, P]) { viga([-P, b, s], [P, y, s], .14, esc); viga([P, b, s], [-P, y, s], .14, esc); viga([s, b, -P], [s, y, P], .14, esc); viga([s, b, P], [s, y, -P], .14, esc); }
      caixa(P * 2 + 1.4, .12, .12, '#8b654a', 0, y + 1, P + .6); caixa(P * 2 + 1.4, .12, .12, '#8b654a', 0, y + 1, -P - .6);
    });
    caixa(5.4, 2.2, 5.4, '#8b654a', 0, H); add(new THREE.ConeGeometry(7, 2.4, 4), '#4c342a', 0, H + 3.2, 0, 0, Math.PI / 4);
    add(new THREE.BoxGeometry(5, .2, 6), '#4c342a', -5.6, 19, 0, 0, 0, .35);
    const L = 74, ini = 3.6, n = 34, perfil = t => .55 + 13.6 * Math.pow(1 - t, 2.5);
    const faixa = (z0, z1, c, dy) => { const q = []; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, xa = ini + a * (L - ini), xb = ini + b * (L - ini); q.push(...quad([xa, perfil(a) + dy, z0], [xb, perfil(b) + dy, z0], [xb, perfil(b) + dy, z1], [xa, perfil(a) + dy, z1])); } add(malha(q), c); };
    ['#1c87d6', '#3aa2ea', '#ff8a1f', '#ffa23d', '#17986a', '#35b184'].forEach((c, i) => faixa(-4.8 + i * 1.6, -3.2 + i * 1.6, c, 0));
    for (let i = 0; i <= 6; i++) faixa(-4.9 + i * 1.6, -4.7 + i * 1.6, '#ffffff', .22);
    for (const s of [-4.95, 4.95]) { const q = []; for (let i = 0; i < n; i++) { const a = i / n, b = (i + 1) / n, xa = ini + a * (L - ini), xb = ini + b * (L - ini); q.push(...quad([xa, perfil(a) - .9, s], [xb, Math.max(0, perfil(b) - .9), s], [xb, perfil(b) + .3, s], [xa, perfil(a) + .3, s])); } add(malha(q), '#f4efe4'); }
    for (let i = 1; i < 9; i++) { const t = i / 10, x = ini + t * (L - ini), y = perfil(t) - .3; if (y > 1) for (const z of [-4, 4]) tubo(.2, .26, y, '#c9ced0', x, 0, z, 6); }
  });

  /* estacionamento com as placas solares por cima das vagas */
  const carros = [];
  const FILEIRAS = [[322, 649], [331, 673], [339, 697], [347, 722], [356, 746], [365, 770]].map(p => A(...p));
  const estacionar = ([cx, cz], de, ate, chance) => { const a = -19.5 * Math.PI / 180; for (let x = de; x <= ate; x += 2.9) if (rnd() < chance && folga([cx + x * Math.cos(a), cz + x * Math.sin(a)]) > 1.2) carros.push({ x: cx + x * Math.cos(a), z: cz + x * Math.sin(a), r: -a, c: um(['#ffffff', '#e8e8e8', '#c9ced2', '#35495c', '#c8372d', '#2a6fb5', '#2b2f33', '#e3b23c']) }); };
  FILEIRAS.forEach((p, i) => {
    em(...p, -19.5, () => {
      add(new THREE.BoxGeometry(61, .2, 5.4), '#27405f', 0, 3.3, 0, .16);
      for (let x = -28; x <= 28; x += 7) { tubo(.14, .16, 3.2, '#c3cbd0', x, 0, 0, 6); add(new THREE.BoxGeometry(.16, .24, 5.4), '#8fa6bb', x + 3.4, 3.33, 0, .16); }
    });
    estacionar(p, -28.5, 28.5, i < 3 ? .6 : .28);
  });
  estacionar(A(300, 588), -26, 32, .55); estacionar(A(292, 560), -26, 32, .35);
  /* cerca do terreno */
  TERRENO.forEach((p, i) => { const q = TERRENO[(i + 1) % TERRENO.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 7)); if (i > 5 && i < 9) return; for (let k = 0; k < n; k++) { const a = k / n, b = (k + 1) / n, f = t => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], [x1, z1] = f(a), [x2, z2] = f(b); tubo(.12, .12, 2, '#8c6d50', x1, 0, z1, 5); viga([x1, 1.7, z1], [x2, 1.7, z2], .06, '#a98a68'); viga([x1, .9, z1], [x2, .9, z2], .06, '#a98a68'); } });
  /* tapume listrado na beira da obra e grade simples na área de funcionários */
  const barreira = (pts, passo, fn) => pts.slice(1).forEach((q, i) => { const p = pts[i], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / passo)); for (let k = 0; k < n; k++) { const t = (k + .5) / n; em(p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, Math.atan2(q[1] - p[1], q[0] - p[0]) * 180 / Math.PI, () => fn(L / n, k + i)); } });
  barreira(BORDA_N, 2.6, (c, k) => { tubo(.1, .1, 1.9, '#7a5237', -c / 2, 0, 0, 5); caixa(c, .6, .12, k % 2 ? '#ffffff' : '#f0701a', 0, 1.15); caixa(c, .6, .12, k % 2 ? '#f0701a' : '#ffffff', 0, .35); });
  barreira(BORDA_S, 3.4, c => { tubo(.1, .1, 1.7, '#5b6f78', -c / 2, 0, 0, 5); caixa(c, .16, .1, '#8aa0aa', 0, 1.45); caixa(c, .16, .1, '#8aa0aa', 0, .85); caixa(c, .16, .1, '#8aa0aa', 0, .3); });

  const scene = new THREE.Scene();
  const geoPecas = new THREE.BufferGeometry();
  geoPecas.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  geoPecas.setAttribute('color', new THREE.Float32BufferAttribute(cor, 3));
  geoPecas.computeVertexNormals();
  const pecas = new THREE.Mesh(geoPecas, new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }));
  pecas.castShadow = pecas.receiveShadow = true; scene.add(pecas);

  /* ---------- objetos repetidos ---------- */
  const eixoY = new THREE.Vector3(0, 1, 0);
  const repetir = (geo, material, itens, sombra = true) => {
    const im = new THREE.InstancedMesh(geo, material, itens.length), m = new THREE.Matrix4(), q = new THREE.Quaternion();
    itens.forEach((o, i) => { const s = o.s || [1, 1, 1]; m.compose(new THREE.Vector3(o.x, o.y || 0, o.z), q.setFromAxisAngle(eixoY, o.r || 0), new THREE.Vector3(...s)); im.setMatrixAt(i, m); if (o.c) im.setColorAt(i, tinta.set(o.c)); });
    im.castShadow = sombra; im.receiveShadow = false; im.frustumCulled = false; scene.add(im); return im;
  };
  const fosco = (c, lado) => new THREE.MeshLambertMaterial({ color: c, side: lado || THREE.FrontSide });

  const folhas = [];
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2, cx = Math.cos(a), sx = Math.sin(a), k = i % 2 ? 1 : .86;
    const est = [[.1, .1, .12], [1.2, .75, .55], [2.4, .55, .6], [3.4, -.35, .42], [4, -1.35, .06]].map(([r, y, w]) => [[r * k * cx - sx * w, y, r * k * sx + cx * w], [r * k * cx, y + w * .35, r * k * sx], [r * k * cx + sx * w, y, r * k * sx - cx * w]]);
    for (let j = 0; j < 4; j++) for (const l of [0, 1]) folhas.push(...quad(est[j][l], est[j + 1][l], est[j + 1][l + 1], est[j][l + 1]));
  }
  const copa = malha(folhas); copa.translate(0, 6.3, 0); copa.computeVertexNormals();
  const tronco = new THREE.CylinderGeometry(.15, .27, 6.5, 6); tronco.translate(0, 3.25, 0);
  /* nada de coqueiro ou moita em cima dos caminhos */
  const livre = p => folga(p) > 1.9;
  const palmas = [
    ...espalhar(COQUEIRAL1, 26, 3.1), ...espalhar(COQUEIRAL2, 26, 3.1),
    ...espalhar(JARDIM_O, 10, 5), ...espalhar(JARDIM_SO, 9, 4.2),
    ...lista(C, '770,492 800,486 830,478 862,470 892,462 485,622 520,612 610,616 642,640 648,690 640,745 450,715 500,735 395,650 412,620 360,745 350,700'),
    ...lista(B, '437,236 441,244 500,128 508,135 800,480 830,455 868,440 812,600 822,628 836,642 545,430 560,520 575,540 700,540 760,478 375,520 398,545 440,552 480,535 505,512 352,470 350,430 590,350 640,370 520,362'),
    ...lista(A, '432,340 445,372 690,300 698,312')
  ].filter(livre)
    /* cerca viva de coqueiros ao lado do caminho dos quiosques */
    .concat(lista(C, '736,578 726,602 718,628 710,652 703,676 696,700 688,722 680,745 672,768 664,790').filter(p => folga(p) > .4))
    .map(([x, z]) => ({ x, z, r: rnd() * 6.3, s: Array(3).fill(entre(.72, 1.12)) }));
  repetir(copa, fosco('#4f9f3d', THREE.DoubleSide), palmas); repetir(tronco, fosco('#a98560'), palmas);

  const moita = new THREE.IcosahedronGeometry(1, 0);
  const moitas = [...espalhar(JARDIM_O, 34, 1.8), ...espalhar(JARDIM_SO, 18, 1.8), ...espalhar(COQUEIRAL1, 22, 2), ...espalhar(COQUEIRAL2, 20, 2), ...espalhar(ILHA, 26, 2).filter(p => Math.hypot(p[0] + 68.8, p[1] + 19.6) > 8)].filter(livre)
    .map(([x, z]) => { const s = entre(.6, 1.2); return { x, y: s * .4, z, r: rnd() * 6, s: [s, s * .8, s], c: um(['#5aa545', '#6fb551', '#4a9340', '#e889a8', '#f0c24a']) }; });
  const fora = espalhar([[-330, -270], [330, -270], [330, 290], [-330, 290]], 420, 7).filter(p => !dentro(p, TERRENO) && !dentro(p, PATIO) && livre(p) && !(p[0] < -95 && p[1] > -30 && p[0] > -200));
  fora.forEach(([x, z]) => { const s = entre(1, 2.8); moitas.push({ x, y: s * .5, z, r: rnd() * 6, s: [s, s * entre(.7, 1.1), s], c: um(['#8fa04f', '#a3aa58', '#7d9446', '#b7a45c']) }); });
  repetir(moita, fosco('#ffffff'), moitas);

  const rochas = [];
  const pedras = (pts, passo, t0, t1, fechado) => pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length]; if (!fechado && i === pts.length - 1) return; const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / passo); for (let k = 0; k < n; k++) { const t = k / n, s = entre(t0, t1); rochas.push({ x: p[0] + (q[0] - p[0]) * t + entre(-.4, .4), y: s * .35, z: p[1] + (q[1] - p[1]) * t + entre(-.4, .4), r: rnd() * 6, s: [s * 1.2, s, s], c: um(['#b07c55', '#a56f4a', '#c08d63', '#96644a']) }); } });
  pedras(PISCINA.slice(7, 12), 1.8, 1, 1.7); pedras([...PISCINA.slice(12), PISCINA[0]], 1.8, 1, 1.7);
  pedras(MURO_ONDA.slice(1, 3), 2.2, 2, 3.2); pedras(MURO_ONDA, 2.4, 1.6, 2.6, true);
  pedras(lista(B, '365,440 372,500 410,525 455,525 490,495'), 1.9, .8, 1.3);
  pedras(lista(C, '150,560 185,540 215,565 205,605 170,615'), 1.7, .8, 1.6, true); pedras(lista(C, '160,545 200,540'), 1.4, 1.8, 2.8);
  repetir(new THREE.DodecahedronGeometry(1, 0), fosco('#ffffff'), rochas);

  const lataria = new THREE.BoxGeometry(1.85, .75, 4.2); lataria.translate(0, .72, 0);
  const cabine = new THREE.BoxGeometry(1.6, .62, 2.2); cabine.translate(0, 1.38, .15);
  repetir(lataria, fosco('#ffffff'), carros); repetir(cabine, fosco('#3c5568'), carros.map(o => ({ ...o, c: null })));

  /* guarda-sóis, espreguiçadeiras e gente */
  const sois = [], cadeiras = [], corpos = [], cabecas = [];
  for (let a = -66; a <= 42; a += 9) if (Math.abs(a) > 9 && a !== 24) {
    const [x, z] = arco(a + entre(-2, 2), 37 + entre(-2, 2)); if (folga([x, z]) < 1) continue; sois.push({ x, z, r: rnd() });
    for (const k of [-1.4, 1.4]) cadeiras.push({ x: x + 1.2, z: z + k, y: .32, r: entre(-.3, .3) });
  }
  lista(B, '806,505 812,525 806,560 818,585 830,610').forEach(([x, z]) => cadeiras.push({ x, z, y: .32, r: .35 }));
  const cone = new THREE.ConeGeometry(2, 1, 10); cone.translate(0, 2.7, 0);
  const haste = new THREE.CylinderGeometry(.07, .07, 2.4, 5); haste.translate(0, 1.2, 0);
  repetir(cone, fosco('#d3a867'), sois); repetir(haste, fosco('#7a5237'), sois);
  repetir(new THREE.BoxGeometry(1.9, .3, .7), fosco('#ffffff'), cadeiras);
  const gente = (x, z, y = 0) => { const h = entre(.72, 1.05); corpos.push({ x, y, z, r: rnd() * 6, s: [h, h, h], c: um(['#e8503a', '#1c87d6', '#ffc629', '#17986a', '#f26aa8', '#ffffff', '#ff8a1f', '#35495c']) }); cabecas.push({ x, y: y + 1.5 * h, z, s: [h, h, h], c: um(['#8a5a3c', '#a9714b', '#c58f66', '#e0b08a', '#6f452e']) }); };
  espalhar(AREIA, 34, 2.4).filter(p => !dentro(p, PISCINA) && Math.hypot(p[0] + 17, p[1] - 7.5) > 7).forEach(p => gente(...p));
  espalhar(PISCINA, 26, 3).filter(p => p[0] < 45).forEach(p => gente(p[0], p[1], p[0] < 5 ? -.35 : -.75));
  espalhar(KIDS, 13, 2).filter(p => Math.hypot(p[0] + 9, p[1] - 63) > 6).forEach(p => gente(p[0], p[1], -.15));
  espalhar(PISC_SURF, 5, 4).forEach(p => gente(p[0], p[1], -.7));
  lista(C, '300,610 318,630 420,660 432,700 400,740 560,600 570,612 690,640 650,760 470,590 280,650').forEach(p => gente(...p));
  lista(B, '640,460 655,490 672,470 625,500 560,530 700,528 790,450 960,428').forEach(p => gente(...p));
  const corpo = new THREE.CylinderGeometry(.24, .2, 1.3, 7); corpo.translate(0, .65, 0);
  repetir(corpo, fosco('#ffffff'), corpos); repetir(new THREE.SphereGeometry(.23, 8, 6), fosco('#ffffff'), cabecas, false);

  /* ---------- chão, céu e água ---------- */
  const chao = new THREE.Mesh(new THREE.PlaneGeometry(LX, LZ), new THREE.MeshLambertMaterial({ map: textura }));
  chao.rotation.x = -Math.PI / 2; chao.position.set(X0 + LX / 2, 0, Z0 + LZ / 2); chao.receiveShadow = true; scene.add(chao);
  const halo = document.createElement('canvas'); halo.width = halo.height = 256;
  const hg = halo.getContext('2d'), grad = hg.createRadialGradient(128, 128, 30, 128, 128, 128);
  grad.addColorStop(0, 'rgba(255,255,255,1)'); grad.addColorStop(.45, 'rgba(255,255,255,1)'); grad.addColorStop(1, 'rgba(255,255,255,0)');
  hg.fillStyle = grad; hg.fillRect(0, 0, 256, 256);
  const longe = new THREE.Mesh(new THREE.CircleGeometry(900, 48), new THREE.MeshLambertMaterial({ color: TERRA, map: new THREE.CanvasTexture(halo), transparent: true, depthWrite: false }));
  longe.rotation.x = -Math.PI / 2; longe.position.y = -.35; longe.renderOrder = -1; scene.add(longe);

  const ceu = new THREE.Mesh(new THREE.SphereGeometry(1600, 24, 16), new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying float h; void main(){ h = normalize(position).y; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }',
    fragmentShader: 'varying float h; void main(){ vec3 c = mix(vec3(.88,.96,.98), vec3(.33,.74,.92), smoothstep(0.,.55,h)); gl_FragColor = vec4(c,1.); }'
  }));
  ceu.renderOrder = -2; ceu.frustumCulled = false; scene.add(ceu);
  const nuvens = [];
  for (let i = 0; i < 16; i++) { const a = rnd() * 6.28, r = entre(620, 900), x = Math.cos(a) * r, z = Math.sin(a) * r, y = entre(120, 240); for (let k = 0; k < 5; k++) { const s = entre(18, 42); nuvens.push({ x: x + entre(-55, 55), y: y + entre(-6, 12), z: z + entre(-30, 30), s: [s * 1.5, s * .55, s] }); } }
  const nuvemMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: .85 });
  const grupoNuvens = repetir(new THREE.SphereGeometry(1, 10, 8), nuvemMat, nuvens, false);

  const tempo = { value: 0 };
  const agua = (pts, macio, y, fundo, raso, foco, raio, onda) => {
    const s = new THREE.Shape(), n = pts.length, P = pts.map(p => [p[0], -p[1]]), md = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    if (macio) { s.moveTo(...md(P[n - 1], P[0])); P.forEach((p, i) => s.quadraticCurveTo(...p, ...md(p, P[(i + 1) % n]))); } else P.forEach((p, i) => i ? s.lineTo(...p) : s.moveTo(...p));
    const mesh = new THREE.Mesh(new THREE.ShapeGeometry(s, 8), new THREE.ShaderMaterial({
      uniforms: { t: tempo, f: { value: new THREE.Color(fundo) }, r: { value: new THREE.Color(raso) }, c: { value: new THREE.Vector2(...foco) }, R: { value: raio }, o: { value: onda } },
      vertexShader: 'varying vec2 p; void main(){ vec4 w = modelMatrix * vec4(position,1.); p = w.xz; gl_Position = projectionMatrix * viewMatrix * w; }',
      fragmentShader: `uniform float t,R,o; uniform vec3 f,r; uniform vec2 c; varying vec2 p;
        void main(){
          float d = length(p-c), k = clamp(d/R,0.,1.);
          vec3 cor = mix(f, r, smoothstep(.15,1.,k));
          float br = sin(p.x*1.3+t*1.1+sin(p.y*.9+t*.7)*1.6)*sin(p.y*1.5-t*.9+sin(p.x*.7)*1.8);
          cor += smoothstep(.72,1.,br)*.16;
          float w = fract((d + sin(atan(p.y-c.y,p.x-c.x)*9.)*.9)/15. - t*.16);
          float espuma = smoothstep(.86,.97,w)*(1.-smoothstep(.975,1.,w)) * smoothstep(.18,.6,k) * o;
          float sombra = smoothstep(.55,.86,w)*(1.-smoothstep(.86,.9,w)) * smoothstep(.18,.6,k) * o;
          cor = mix(cor, f*.9, sombra*.35); cor = mix(cor, vec3(1.), espuma*.9);
          gl_FragColor = vec4(cor,1.);
        }`
    }));
    mesh.rotation.x = -Math.PI / 2; mesh.position.y = y; scene.add(mesh);
  };
  agua(PISCINA, false, .14, '#0c9fae', '#d2f4ea', [66, 26], 72, 1);
  agua(KIDS, true, .12, '#5fd3d6', '#c8f2ee', B(430, 462), 20, .0);
  agua(PISC_SURF, false, .2, '#0fa5b8', '#c4f1ec', B(925, 540), 30, .0);
  agua(lista(C, '150,560 185,540 215,565 205,605 170,615'), true, .16, '#2aa8a4', '#8fdcd2', C(180, 580), 9, .0);

  /* ---------- luz ---------- */
  scene.add(new THREE.HemisphereLight('#ffffff', '#d9c39a', .66));
  const sol = new THREE.DirectionalLight('#fff2d6', .56);
  sol.position.set(-130, 210, 150); sol.target.position.set(20, 0, 10); scene.add(sol, sol.target);
  sol.castShadow = true; sol.shadow.mapSize.set(leve ? 2048 : 4096, leve ? 2048 : 4096);
  Object.assign(sol.shadow.camera, { left: -270, right: 230, top: 200, bottom: -200, near: 10, far: 760 });
  sol.shadow.bias = -.0006; sol.shadow.normalBias = .12;

  return { scene, tempo, nuvens: grupoNuvens };
};
