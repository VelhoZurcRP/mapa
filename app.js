/* Interação do mapa: pinos, fotos, rotas, passeio e cartaz com QR Code. */
{
  /* Endereço que vai dentro do QR Code. Vazio: usa o endereço onde o mapa estiver no ar. */
  const ENDERECO = '';

  /* Contato comercial. zap: número como o WhatsApp cadastrou, com 55 e DDD. Com null, a plaquinha não aparece. */
  const CONTATO = { nome: 'Bel Bomfim', numero: '(77) 99940-7313', zap: '557799407313' };

  /* No link de exemplo o navegador bloqueia o GPS, e o mapa oferece uma demonstração no lugar. */
  const EXEMPLO = ENDERECO.includes('claude.ai') && window.self !== window.top;

  /* Latitude e longitude do ponto [0, 0] da maquete. Medido em seis pontos do parque no Google Maps, com diferença de até 4 m. */
  const paraMetros = (lat, lon) => [(lon + 46.171858) * 108068, (-13.926255 - lat) * 110640];

  /* pino: [x, altura, z] · de/para: de onde a foto é tirada e para onde ela olha · perto: distância da câmera
     no: ponto do caminho onde o lugar fica; com vários, a rota vai para o mais perto · portas: a pessoa escolhe para qual quer ir
     foto: caminho da foto real quando existir, por exemplo 'fotos/entrada.jpg' */
  const LUGARES = [
    { id: 'entrada', nome: 'Entrada', art: 'a', no: 'entrada', pino: [-106.8, 11, -25.3], de: [-126.5, 2.3, -36], para: [-107, 4, -25.5], perto: 58, foto: '', texto: 'Por aqui você entra no parque. A bilheteria fica logo ao lado.' },
    { id: 'bilheteria', nome: 'Bilheteria', art: 'a', no: 'bilheteria', pino: [-116.2, 8, -3], de: [-126, 2.4, -22], para: [-115.5, 2.6, -5], perto: 50, foto: '', texto: 'Compra e retirada de ingressos, no telhado branco ao lado da entrada.' },
    { id: 'cascata', nome: 'Cascata', art: 'a', no: 'cascata', pino: [-137, 7, -39], de: [-118, 2.4, -34], para: [-137, 1.6, -39.5], perto: 46, foto: '', texto: 'A água da cascata é tratada com plantas e peças de cerâmica de barro, sem cloro.' },
    { id: 'lojas', nome: 'Lojas', art: 'as', no: 'lojas', pino: [-62, 4, -4], de: [-88, 2.8, -16.8], para: [-66, 2.4, -6], perto: 62, fov: 60, foto: '', texto: 'São duas construções no caminho da praia, com moda praia, acessórios, protetor solar e brinquedos.' },
    { id: 'vestiario', nome: 'Vestiário', art: 'o', no: 'vestiario', pino: [-67.5, 12, -63], de: [-71, 2.7, -32], para: [-68.5, 4.2, -60], perto: 74, foto: '', texto: 'Espaço para tomar banho e trocar de roupa.' },
    { id: 'restaurantes', nome: 'Restaurante', art: 'o', no: 'restaurante', pino: [-19.3, 18, -77.2], de: [-13, 3, -48], para: [-17, 4.4, -74], perto: 84, fov: 58, foto: '', texto: 'Área coberta para almoçar, na parte de cima do parque.' },
    { id: 'quiosques', nome: 'Quiosques', art: 'os', no: ['quiosques', 'quiosquenorte', 'quiosquesul'], pino: [-36.6, 8.6, 8.2], de: [-13, 2.3, 7], para: [-37, 2.9, 8], perto: 52, foto: '', texto: '10 quiosques com pratos, petiscos e bebidas, de frente para a praia.' },
    { id: 'banheiro-praia', nome: 'Banheiro da praia', art: 'o', no: 'banheiropraia', pino: [28.5, 6.5, -56], de: [11, 2.4, -47], para: [27, 2, -56], perto: 44, foto: '', texto: 'Fica ao lado do último quiosque, na ponta da praia.' },
    { id: 'piscina-de-ondas', nome: 'Piscina de Ondas', art: 'a', no: ['ondas', 'ondasnorte', 'ondassul'], pino: [34, 5, 4], de: [-13.5, 3.1, 18.5], para: [40, .6, 9], perto: 96, foto: '', texto: 'Praia de areia branca e ondas para a família toda. São 2.400 m² de água, e dá para entrar por toda a beirada.' },
    { id: 'kids', nome: 'Kids', art: 'o', no: 'kids', pino: [-9, 11.5, 63], de: [8, 2.6, 41], para: [-8.5, 5, 62], perto: 52, foto: '', texto: 'Parque aquático infantil, com escorregadores, mini toboáguas e túneis de água.' },
    { id: 'banheiro-kids', nome: 'Banheiro do Kids', art: 'o', no: 'banheirokids', pino: [17, 12, 49.4], de: [1, 2.4, 45], para: [16, 1.9, 49.6], perto: 44, foto: '', texto: 'Fica bem ao lado do parque aquático infantil.' },
    { id: 'quadra', nome: 'Quadra de Areia', art: 'a', no: 'quadra', pino: [44.7, 6, 67], de: [26, 3.4, 88], para: [45, 1.4, 67], perto: 50, foto: '', texto: 'Quadras cercadas para futevôlei, beach tênis e vôlei de praia.' },
    { id: 'surf-hill', nome: 'Surf Hill', art: 'o', no: 'piscinasurf', portas: [{ nome: 'Entrada', no: 'piscinasurf', ate: 'o Surf Hill' }, { nome: 'Subida da torre', no: 'surf', ate: 'a torre do Surf Hill' }], pino: [132, 9, 77], de: [84, 3, 91], para: [150, 10.5, 71], perto: 138, fov: 38, foto: '', texto: 'Seis pistas saem de uma plataforma de 14,17 m e terminam numa piscina tranquila.' },
    { id: 'estacionamento', nome: 'Energia solar / Estacionamento', ate: 'o estacionamento', no: 'estacionamento', pino: [-152, 7, 104], de: [-124, 7, 177], para: [-146, 2.4, 128], perto: 92, fov: 56, foto: '', texto: 'Pátio para deixar o carro, com as placas solares que geram energia para o parque.' }
  ];

  /* caminhos do parque, tirados dos riscos vermelhos que o dono fez sobre a planta */
  const NOS = {
    rua: [-133.8, -66], cascata: [-118.9, -39.9], entrada: [-120.3, -29.6], calcada: [-136.7, -18.3], esquina: [-151.1, -16.1], patio: [-163, 11.6], estacionamento: [-132.2, 106], bilheteria: [-123.1, -6.2],
    praca: [-95.8, -16.5], praca2: [-91.7, -23.9], alto: [-64.7, -41.3], vestiario: [-65.2, -51], canto: [-44.9, -22.1], encontro: [-43.5, 5.1], calcadao: [-26.9, -48.9], calcadao2: [-23.3, -45.7], restaurante: [-17.2, -63.3],
    norte: [22.2, -56.3], banheiropraia: [24.8, -55.4], areianorte: [23.7, -46.2], areianorte2: [19.5, -36.5], pontadapraia: [33, -44.4], quiosquenorte: [9.1, -47.8], quiosques: [-30.9, 2.8], quiosquesul: [-29.4, 46],
    areiameio: [11.8, -29.6], beira: [-8.2, -9.8], areiasul: [-15.2, 15.6], areiasul2: [-12.3, 26.2], ondasnorte: [16.3, -23.7], ondas: [1.9, -3.7], ondassul: [-3.5, 26.2], saida: [-7.5, 36.8],
    coqueiral: [-50.3, 8.7], lojas: [-69.2, -8.4], desvio: [6, 51.4], banheirokids: [11.6, 50.2], kids: [8.4, 57.9], beiraquadra: [33, 84.2], quadra: [34.8, 73.4], beirasurf: [72.6, 70.2], piscinasurf: [86.9, 84.6], surf: [170.2, 54.3]
  };
  /* cada linha: largura do piso (0 = na rua, sem pintar) e os pontos por onde passa, pelo nome ou em metros */
  const LIGA = [];
  [
    [3.4, 'rua -126.8,-58.3 -121.4,-51.4 cascata entrada'],
    [3.4, 'entrada -126.8,-25.5 -132.6,-19.9 calcada esquina'],
    [0, 'esquina -157.4,-4.2 patio'],
    [0, 'esquina -147.9,-4.8 -143,8.4 -138.9,26.4 -135.1,43.3 -130.8,56.5 -127.9,66.7 -126.8,84.6 -128.4,97 estacionamento'],
    [3.4, 'calcada -129.5,-11.8 bilheteria'],
    [4.4, 'entrada -111.7,-27.3 -102.5,-21.5 praca'],
    [3.4, 'praca praca2 -86.1,-33.8 -84.7,-39.9 -76.4,-38.3 -68.5,-36.8 alto'],
    [3.4, 'alto vestiario'],
    [3.4, 'alto -57.5,-36.3 -51,-32.5 canto'],
    [3.4, 'canto -47.2,-9.8 -46,-2.6 encontro'],
    [3.4, 'canto -38.8,-35.4 -34.1,-46.2 calcadao calcadao2'],
    [4.4, 'calcadao2 -20.8,-52.9 -18.8,-58.3 restaurante'],
    [3.4, 'calcadao2 -31.5,-28.2 -37.9,-12.7 -41.3,-1.2 encontro'],
    [4.4, 'calcadao2 -15.4,-50.7 -4.2,-55 6.8,-59.5 15.8,-57.7 norte banheiropraia'],
    [3.4, 'norte areianorte areianorte2'],
    [3.4, 'areianorte quiosquenorte -5.5,-41.3 -19,-28.7 -27.3,-14.5 quiosques'],
    [3.4, 'pontadapraia 26,-40.8 areianorte2 areiameio 4.4,-23.3 -3.5,-14.5 beira -12.5,1.5 -14.5,9.3 areiasul'],
    [3.4, 'beira ondas'],
    [3.4, 'areiameio ondasnorte'],
    [3.4, 'areiasul2 ondassul'],
    [4.4, 'encontro quiosques -23.8,11.1 areiasul areiasul2 saida'],
    [4.4, 'praca2 -84.8,-16.9 lojas -57.5,-2.1 coqueiral'],
    [3.4, 'praca -101.6,-5.3 -104.3,6 -101.8,15.6 -96.9,21.9 -83.2,28.4 -70.8,24.8 -60.7,16.1 coqueiral encontro'],
    [3.4, 'coqueiral -44.7,14 -40.6,23.9 -35.4,36.1 quiosquesul -21.3,46.9 -13.8,39.2 saida'],
    [6.4, 'saida .6,43 desvio kids 19.7,72.9 beiraquadra 40.6,88.5 52.5,82.4 beirasurf 79.3,59 94.6,51.6 105.6,53.6 119.4,55.6 144.1,56.3 surf'],
    [3.4, 'beiraquadra 33.6,77.9 quadra'],
    [3.4, 'beirasurf 80.9,75 piscinasurf'],
    [3.4, 'desvio banheirokids']
  ].forEach(([larg, linha], i) => linha.split(' ').reduce((antes, p, j) => {
    const k = p.includes(',') ? 'p' + i + '_' + j : p; if (k !== p) NOS[k] = p.split(',').map(Number);
    if (antes) LIGA.push([antes, k, larg]); return k;
  }, null));
  /* partes do terreno onde o visitante não entra; aparecem com o nome, mas não são destino */
  const ZONAS = [{ nome: 'Área em construção', obra: true, p: [98, 1, -52] }, { nome: 'Área de funcionários', p: [-54, 1, 64] }];
  const $ = i => document.getElementById(i);
  const por = id => LUGARES.find(l => l.id === id);
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const guarda = { ler: k => { try { return localStorage.getItem(k); } catch { return null; } }, por: (k, v) => { try { localStorage.setItem(k, v); return true; } catch { return false; } } };

  const opcoes = LUGARES.map(l => `<option value="${l.id}">${l.nome}</option>`).join('');
  $('ponto').innerHTML = opcoes;
  for (const i of ['origem', 'origem2']) $(i).innerHTML = '<option value="gps">Minha localização</option>' + opcoes;
  $('lugares').innerHTML = LUGARES.map((l, i) => `<button data-id="${l.id}"><i>${i + 1}</i>${l.nome}</button>`).join('');
  $('pinos').innerHTML = LUGARES.map((l, i) => `<button class="pino" data-id="${l.id}" aria-label="${l.nome}"><b>${i + 1}</b><span>${l.nome}</span></button>`).join('') + ZONAS.map(z => `<span class="zona${z.obra ? ' obra' : ''}">${z.nome}</span>`).join('') + '<i id="eu" hidden></i>'
    + (CONTATO ? `<a id="ajuda" href="https://wa.me/${CONTATO.zap}" target="_blank" rel="noopener"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M16 2a14 14 0 0 0-12 21.2L2.2 30l7-1.8A14 14 0 1 0 16 2z" fill="#1faa53"/><path d="M11.6 9.2c-.3-.7-.6-.7-.9-.7h-.8c-.3 0-.7.1-1.1.5-.4.4-1.4 1.4-1.4 3.4s1.5 4 1.7 4.2c.2.3 2.9 4.6 7.1 6.2 3.5 1.4 4.2 1.1 5 1 .8-.1 2.4-1 2.8-1.9.3-1 .3-1.8.2-1.9-.1-.2-.4-.3-.8-.5l-2.8-1.4c-.4-.1-.7-.2-1 .2l-1.3 1.6c-.2.3-.5.3-.9.1-.4-.2-1.7-.6-3.300-2-1.200-1.100-2-2.400-2.300-2.800-.2-.4 0-.6.2-.8l.6-.7c.2-.2.300-.4.400-.7.100-.3 0-.5 0-.7z" fill="#fff"/></svg><span><b>Precisa de ajuda?</b>Contato comercial<br>${CONTATO.nome}<br>${CONTATO.numero}</span></a>` : '');

  if (CONTATO) { $('contato').hidden = false; $('contato').href = $('ajuda').href; $('contato').innerHTML = `Contato comercial: ${CONTATO.nome}<br>WhatsApp ${CONTATO.numero}`; }

  const falhou = () => { $('aviso').textContent = 'Este aparelho não conseguiu abrir o 3D. Tente atualizar o navegador.'; };

  const iniciar = () => {
    const leve = matchMedia('(pointer: coarse)').matches || Math.min(innerWidth, innerHeight) < 600;
    const tela = $('mapa');
    const render = new THREE.WebGLRenderer({ canvas: tela, antialias: true });
    render.shadowMap.enabled = true; render.shadowMap.type = THREE.PCFSoftShadowMap; render.shadowMap.autoUpdate = false; render.shadowMap.needsUpdate = true;
    const { scene, tempo, nuvens } = criarParque(THREE, leve, render.capabilities.maxTextureSize, LIGA.map(([a, b, larg]) => [NOS[a], NOS[b], larg]));
    const camera = new THREE.PerspectiveCamera(38, 1, 1, 3400);
    const controle = new THREE.OrbitControls(camera, tela);
    Object.assign(controle, { enableDamping: true, dampingFactor: .08, maxPolarAngle: 1.5, minDistance: 14, maxDistance: 900, screenSpacePanning: false, rotateSpeed: .6 });

    let W = 0, H = 0, bordas = { e: 0, b: 0, t: 0 }, cabeca = [], origem = 'entrada', atual = null, porta = 0, voo = null, passeio = null, seguindo = false, mexeu = true;

    /* ---------- enquadramento ---------- */
    const medir = () => {
      W = innerWidth; H = innerHeight;
      const estreito = W <= 760, p = $('painel');
      bordas = { t: estreito ? 100 : 74, e: estreito || p.hidden ? 0 : 360, b: estreito && !p.hidden ? p.offsetHeight : 0 };
      cabeca = [...document.querySelectorAll('#marca,#acoes button')].map(e => { const r = e.getBoundingClientRect(); return [r.x - 6, r.y - 6, r.width + 12, r.height + 12]; });
      render.setPixelRatio(Math.min(devicePixelRatio, 2)); render.setSize(W, H, false);
      aplicar(); mexeu = true;
    };
    const aplicar = () => { camera.aspect = W / H; camera.setViewOffset(W, H, -bordas.e / 2, (bordas.b - (bordas.b ? bordas.t : 0)) / 2, W, H); };
    const EXTREMOS = [[-146, 0, -45], [-118, 0, -62], [-40, 6, -92], [0, 6, -90], [36, 0, -60], [84, 0, 14], [195, 30, 58], [186, 0, 66], [90, 0, 104], [30, 0, 92], [-14, 0, 86], [-176, 0, 98], [-140, 0, 138]].map(p => new THREE.Vector3(...p));
    /* em pé, no celular, basta o começo do estacionamento; os telhados de cima precisam caber na largura */
    const EM_PE = EXTREMOS.slice(0, -2).concat([[-152, 0, 116], [-19, 18, -92], [-67, 12, -78]].map(p => new THREE.Vector3(...p)));
    const enquadrar = (empe, larg, alt, b, folga, pontos, minimo, altura) => {
      const cam = new THREE.PerspectiveCamera(camera.fov, larg / alt, 1, 3400);
      cam.setViewOffset(larg, alt, -b.e / 2, (b.b - (b.b ? b.t : 0)) / 2, larg, alt);
      const uw = larg - b.e, uh = alt - b.b - b.t;
      const dir = (empe ? new THREE.Vector3(-1, 1.05, .16) : new THREE.Vector3(-.16, altura, 1)).normalize();
      const alvo = new THREE.Vector3(20, 0, 0), v = new THREE.Vector3(); let d = 330;
      for (let k = 0; k < 14; k++) {
        cam.position.copy(alvo).addScaledVector(dir, d); cam.lookAt(alvo); cam.updateMatrixWorld();
        let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (const p of pontos || (empe ? EM_PE : EXTREMOS)) { v.copy(p).project(cam); const x = (v.x + 1) / 2 * larg, y = (1 - v.y) / 2 * alt; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
        const mpp = 2 * d * Math.tan(cam.fov * Math.PI / 360) / alt;
        const dx = ((x0 + x1) / 2 - (b.e + uw / 2)) * mpp, dy = ((y0 + y1) / 2 - (b.t + uh / 2)) * mpp;
        const dirXZ = new THREE.Vector3(-dir.x, 0, -dir.z).normalize(), lado = new THREE.Vector3(-dirXZ.z, 0, dirXZ.x);
        alvo.addScaledVector(lado, dx * .9).addScaledVector(dirXZ, -dy / dir.y * .8);
        d *= 1 + (Math.max((x1 - x0) / (uw - folga * 2), (y1 - y0) / (uh - folga)) - 1) * .85; d = Math.max(d, minimo);
      }
      return { p: alvo.clone().addScaledVector(dir, d), a: alvo, cam, d };
    };
    /* olha o parque pelo lado em que ele aparece maior nesta tela; o cartaz sai sempre deitado */
    const geral = (larg = W, alt = H, b = bordas, folga = 22, pontos = null, minimo = 0, cartaz = 0) => {
      const ver = (empe, pts, min) => enquadrar(empe, larg, alt, b, folga, pts, min, cartaz || .92);
      return ver(!cartaz && ver(true, null, 0).d < ver(false, null, 0).d, pontos, minimo);
    };
    const voar = (p, a, ms = 1500) => {
      passeio = null; guia.visible = false;
      if (calmo) { controle.enabled = true; camera.position.copy(p); controle.target.copy(a); controle.update(); mexeu = true; return; }
      controle.enabled = false; voo = { p0: camera.position.clone(), a0: controle.target.clone(), p, a, t0: performance.now(), ms };
    };
    const verTudo = ms => { const g = geral(); voar(g.p, g.a, ms); };

    /* ---------- foto de frente ---------- */
    const desenhar = (cam, w, h) => {
      const c = document.createElement('canvas'); c.width = w; c.height = h;
      render.setPixelRatio(1); render.setSize(w, h, false);
      const r = fita.visible, q = roda.visible; fita.visible = marcas.visible = roda.visible = false;
      render.render(scene, cam); c.getContext('2d').drawImage(tela, 0, 0);
      fita.visible = marcas.visible = r; roda.visible = q;
      render.setPixelRatio(Math.min(devicePixelRatio, 2)); render.setSize(W, H, false); render.render(scene, camera);
      return c;
    };
    const prontas = {};
    const fotoDe = l => {
      const minha = guarda.ler('foto:' + l.id);
      if (minha) return { src: minha, txt: 'Sua foto de teste, só neste aparelho.' };
      if (l.foto) return { src: l.foto, txt: '' };
      if (!prontas[l.id]) {
        const cam = new THREE.PerspectiveCamera(l.fov || 50, 1.6, .3, 3000);
        cam.position.set(...l.de); cam.lookAt(...l.para); cam.updateMatrixWorld();
        prontas[l.id] = desenhar(cam, 1120, 700).toDataURL('image/jpeg', .86);
      }
      return { src: prontas[l.id], txt: 'Vista da maquete. A foto real entra aqui.' };
    };
    const mostrarFoto = l => { const f = fotoDe(l); $('img').src = f.src; $('img').alt = 'Vista de frente: ' + l.nome; $('credito').textContent = f.txt; };

    /* ---------- telas do painel ---------- */
    const secao = nome => {
      seguindo = false;
      for (const s of ['lista', 'lugar', 'rota', 'sobre']) $('s-' + s).hidden = s !== nome;
      $('painel').hidden = false; $('andar').hidden = true; $('painel').scrollTop = 0; $('pinos').classList.remove('quieto');
      medir();
    };
    const marcar = () => document.querySelectorAll('.pino').forEach(b => { b.classList.toggle('on', b.dataset.id === atual); b.classList.toggle('aqui', b.dataset.id === origem && !!rotaAtual); });
    const abrirLista = () => { atual = null; limparRota(); secao('lista'); marcar(); verTudo(); };
    const abrirLugar = (id, recado = '') => {
      const l = por(id); if (id !== atual) porta = 0; atual = id; limparRota();
      $('chegou').textContent = recado; $('chegou').hidden = !recado;
      $('nome').textContent = l.nome; $('texto').textContent = l.texto;
      $('bt-rota').hidden = id === origem;
      mostrarFoto(l); secao('lugar'); marcar();
      const a = new THREE.Vector3(l.pino[0], Math.min(l.pino[1] * .4, 6), l.pino[2]);
      const d = new THREE.Vector3(l.de[0] - l.para[0], 0, l.de[2] - l.para[2]).normalize(); d.y = .78; d.normalize();
      const k = W / (H - bordas.b) < .9 ? 1.45 : 1;
      voar(a.clone().addScaledVector(d, l.perto * k), a);
    };

    /* ---------- rota ---------- */
    const marcas = new THREE.Group(); scene.add(marcas);
    const risco = document.createElement('canvas'); risco.width = 64; risco.height = 64;
    { const c = risco.getContext('2d'); c.fillStyle = '#f0501a'; c.fillRect(0, 0, 64, 64); c.strokeStyle = '#fff'; c.lineWidth = 11; c.lineCap = c.lineJoin = 'round'; c.beginPath(); c.moveTo(22, 16); c.lineTo(42, 32); c.lineTo(22, 48); c.stroke(); }
    const riscoTex = new THREE.CanvasTexture(risco); riscoTex.wrapS = THREE.RepeatWrapping; riscoTex.anisotropy = 8;
    const fita = new THREE.Group(); scene.add(fita);
    const fitaA = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshBasicMaterial({ map: riscoTex, side: THREE.DoubleSide }));
    const fitaB = new THREE.Mesh(fitaA.geometry, new THREE.MeshBasicMaterial({ color: '#f0501a', side: THREE.DoubleSide, transparent: true, opacity: .45, depthTest: false }));
    fitaA.frustumCulled = fitaB.frustumCulled = false; fitaB.renderOrder = 5; fitaA.renderOrder = 6; fita.add(fitaA, fitaB); fita.visible = false;
    let rotaAtual = null;
    const guia = new THREE.Group(); guia.visible = false; scene.add(guia);
    { const m = c => new THREE.MeshLambertMaterial({ color: c }), a = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.4, 20), m('#f0501a')), b = new THREE.Mesh(new THREE.SphereGeometry(1.5, 20, 14), m('#f0501a')), c = new THREE.Mesh(new THREE.SphereGeometry(.75, 14, 10), m('#ffffff')); a.rotation.x = Math.PI; a.position.y = 1.9; b.position.y = 4.1; c.position.set(0, 4.4, 1); guia.add(a, b, c); guia.scale.setScalar(.8); }
    const limparRota = () => { rotaAtual = null; fita.visible = marcas.visible = false; mexeu = true; };

    const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
    /* distância de cada ponto até o destino, e por onde seguir */
    const rumoA = b => {
      const custo = { [b]: 0 }, segue = {}, abertos = new Set(Object.keys(NOS));
      while (abertos.size) {
        let n = null; for (const k of abertos) if (custo[k] != null && (n == null || custo[k] < custo[n])) n = k;
        if (n == null) break; abertos.delete(n);
        for (const [p, q] of LIGA) { const o = p === n ? q : q === n ? p : null; if (o && abertos.has(o)) { const c = custo[n] + dist(NOS[n], NOS[o]); if (custo[o] == null || c < custo[o]) { custo[o] = c; segue[o] = n; } } }
      }
      return { custo, desde: a => { const r = [NOS[a]]; while (a !== b) r.push(NOS[a = segue[a]]); return r; } };
    };
    /* ponto dos caminhos mais perto de onde a pessoa está */
    const encostar = p => {
      let m = null;
      for (const [a, b] of LIGA) {
        const A = NOS[a], B = NOS[b], dx = B[0] - A[0], dz = B[1] - A[1], k = Math.max(0, Math.min(1, ((p[0] - A[0]) * dx + (p[1] - A[1]) * dz) / (dx * dx + dz * dz)));
        const q = [A[0] + dx * k, A[1] + dz * k], d = dist(p, q); if (!m || d < m.d) m = { a, b, q, d };
      }
      return m;
    };
    /* o melhor caminho até a entrada mais perto do lugar */
    const caminho = destinos => {
      let m = null;
      const e = origem === 'gps' && encostar(gps.p), sai = e ? null : [].concat(por(origem).no)[0];
      for (const b of destinos) {
        const r = rumoA(b), falta = k => dist(e.q, NOS[k]) + r.custo[k], n = sai || (falta(e.a) < falta(e.b) ? e.a : e.b), c = e ? falta(n) : r.custo[n];
        if (!m || c < m.c) m = { c, pts: r.desde(n) };
      }
      if (e) { m.pts.unshift(e.q); if (e.d > 12) m.pts.unshift(gps.p); }
      return m.pts.filter((p, i) => !i || dist(p, m.pts[i - 1]) > .6).map(p => new THREE.Vector3(p[0], 0, p[1]));
    };
    const portaDe = l => (l.portas || [])[porta] || l;
    const nomeDe = l => portaDe(l).ate || l.ate || l.art + ' ' + l.nome;
    const CHEGOU = 14;
    /* desenha a rota até o lugar aberto; devolve false quando a pessoa já está nele */
    const tracar = () => {
      const l = por(atual), pontos = caminho([].concat(portaDe(l).no)); if (pontos.length < 2) return false;
      const curva = new THREE.CatmullRomCurve3(pontos, false, 'catmullrom', .28), comp = curva.getLength();
      if (origem === 'gps' && comp < CHEGOU) return false;
      const n = Math.ceil(comp / 1.2), P = [], U = [], I = [], larg = 1.7;
      for (let i = 0; i <= n; i++) {
        const p = curva.getPointAt(i / n), t = curva.getTangentAt(i / n);
        P.push(p.x - t.z * larg, .42, p.z + t.x * larg, p.x + t.z * larg, .42, p.z - t.x * larg);
        const u = i / n * comp / 4.6; U.push(u, 0, u, 1); if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); }
      }
      const g = fitaA.geometry; g.dispose(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I);
      marcas.children.forEach(m => { m.geometry.dispose(); m.material.dispose(); }); marcas.clear();
      for (const [k, cor] of [[0, '#f0501a'], [1, '#ffc629']]) { if (!k && origem === 'gps') continue; const p = curva.getPointAt(k); for (const [r, c, y] of [[3.6, '#ffffff', .5], [2.7, cor, .56]]) { const m = new THREE.Mesh(new THREE.CircleGeometry(r, 28), new THREE.MeshBasicMaterial({ color: c, depthTest: false })); m.renderOrder = 7 + y; m.rotation.x = -Math.PI / 2; m.position.set(p.x, y, p.z); marcas.add(m); } }
      fita.visible = marcas.visible = true; rotaAtual = { curva, comp }; gps.tracado = gps.p; mexeu = true;
      const metros = Math.round(comp / 10) * 10;
      $('r-titulo').textContent = 'Até ' + nomeDe(l); $('r-min').textContent = Math.max(1, Math.round(comp / 65)) + ' min'; $('r-metros').textContent = `a pé, cerca de ${metros} m`;
      $('bt-andar').textContent = origem === 'gps' ? 'Começar' : 'Andar pela rota';
      return true;
    };
    const abrirRota = () => {
      const l = por(atual), o = por(origem);
      if (l.id === origem) return abrirLugar(l.id);
      if (!tracar()) return abrirLugar(l.id, 'Você já está aqui');
      const inicio = o ? new THREE.Vector3(...o.pino) : new THREE.Vector3(gps.p[0], 0, gps.p[1]);
      $('origem2').value = origem;
      $('portas').hidden = !l.portas; $('portas').innerHTML = (l.portas || []).map((p, i) => `<button class="bt leve" data-porta="${i}" aria-pressed="${i === porta}">${p.nome}</button>`).join('');
      secao('rota'); marcar();
      const g2 = geral(W, H, bordas, 60, [...rotaAtual.curva.getSpacedPoints(24), new THREE.Vector3(...l.pino), inicio, ...(l.id === 'surf-hill' || origem === 'surf-hill' ? [new THREE.Vector3(186, 30, 58)] : [])], 120);
      voar(g2.p, g2.a);
    };

    /* ---------- GPS ---------- */
    const gps = { p: null, tracado: null, vigia: null, demo: null, antes: 'entrada', toque: -1e9 };
    const roda = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: '#1a73e8', transparent: true, opacity: .16, depthTest: false }));
    roda.rotation.x = -Math.PI / 2; roda.position.y = .4; roda.renderOrder = 4; roda.visible = false; scene.add(roda);
    const dizer = (txt, acao, fn) => {
      const els = [...document.querySelectorAll('.gps-txt')]; if (!acao && els[0].textContent === txt) return;
      for (const el of els) { el.textContent = txt; el.hidden = !txt; if (acao) { const b = document.createElement('button'); b.textContent = acao; b.onclick = fn; el.append(' ', b); } }
      medir();
    };
    const botaoGps = () => document.querySelectorAll('.gps').forEach(b => b.setAttribute('aria-pressed', origem === 'gps'));
    const desligarGps = () => {
      if (gps.vigia != null) navigator.geolocation.clearWatch(gps.vigia); clearInterval(gps.demo);
      gps.vigia = gps.demo = gps.p = null; $('eu').hidden = true; roda.visible = false; mexeu = true;
    };
    /* o GPS caiu ou a pessoa está longe: a rota volta a sair do último lugar escolhido */
    const semGps = (txt, acao, fn) => {
      const era = origem === 'gps', emRota = seguindo || !$('s-rota').hidden; desligarGps();
      if (era) { trocarOrigem(gps.antes); if (emRota && atual) abrirRota(); }
      dizer(txt, acao, fn);
    };
    const receber = (p, prec) => {
      const longe = encostar(p).d;
      if (longe - prec > 160) return semGps(`Você está a ${longe < 950 ? Math.round(longe / 50) * 50 + ' m' : Math.round(longe / 1000).toLocaleString('pt-BR') + ' km'} do parque. Quando chegar, toque em GPS de novo.`);
      if (prec > 120) { if (!gps.p) dizer('O sinal está fraco. Vá para um lugar aberto ou escolha na lista onde você está.'); return; }
      const novo = !gps.p, k = prec < 15 ? .7 : .45;
      gps.p = novo || dist(gps.p, p) > 30 ? p : [gps.p[0] + (p[0] - gps.p[0]) * k, gps.p[1] + (p[1] - gps.p[1]) * k];
      if (novo) { roda.position.x = p[0]; roda.position.z = p[1]; if (origem !== 'gps') gps.antes = origem; trocarOrigem('gps'); }
      $('eu').hidden = false; roda.visible = true; roda.scale.setScalar(Math.max(4, Math.min(60, prec))); mexeu = true;
      dizer(gps.demo ? 'Demonstração com uma posição inventada.' : `GPS ligado. A posição pode variar uns ${Math.max(5, Math.ceil(prec / 5) * 5)} m.`);
      if (seguindo || !$('s-rota').hidden) {
        if (novo && !seguindo) return abrirRota();
        if (dist(gps.p, gps.tracado || [1e9, 0]) < 3) return;
        if (!tracar()) return abrirLugar(atual, 'Você chegou!');
        if (seguindo) acompanhar();
      }
    };
    const demonstrar = () => {
      desligarGps(); gps.demo = setInterval(() => { if (seguindo && rotaAtual) { const q = rotaAtual.curva.getPointAt(Math.min(1, 9 / rotaAtual.comp)); receber([q.x, q.z], 6); } }, 1000);
      receber([-86, -13], 6);
    };
    const ligarGps = () => {
      if (gps.p) { const a = new THREE.Vector3(gps.p[0], 0, gps.p[1]); return voar(a.clone().add(new THREE.Vector3(-12, 62, 62)), a, 1000); }
      const bloqueado = () => semGps('Neste link de exemplo o GPS é bloqueado.', 'Ver demonstração', demonstrar);
      if (!navigator.geolocation || !window.isSecureContext) return EXEMPLO ? bloqueado() : semGps('Este navegador não informa a localização. Escolha na lista onde você está.');
      desligarGps(); dizer('Procurando sua localização…');
      gps.vigia = navigator.geolocation.watchPosition(o => receber(paraMetros(o.coords.latitude, o.coords.longitude), o.coords.accuracy), e => {
        if (e.code === 1) return EXEMPLO ? bloqueado() : semGps('A localização não foi liberada. Libere nas permissões do navegador e toque em GPS de novo.');
        if (!gps.p) semGps('Não deu para achar sua localização. Vá para um lugar aberto e toque em GPS de novo, ou escolha na lista.');
      }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 25000 });
    };
    /* a câmera vai atrás da pessoa, olhando para onde a rota segue */
    const acompanhar = () => {
      const { curva, comp } = rotaAtual, a = curva.getPointAt(0), d = curva.getPointAt(Math.min(1, 16 / comp)).sub(a).normalize(), m = Math.max(10, Math.round(comp / 10) * 10);
      $('a-texto').textContent = `${por(atual).nome}: ${m === 10 ? 'falta' : 'faltam'} ${m} m`;
      if (performance.now() - gps.toque < 6000) return;
      voar(a.clone().addScaledVector(d, -30).setY(W < H ? 36 : 28), a.clone().addScaledVector(d, 12), 1100);
    };
    const seguir = () => {
      $('painel').hidden = true; $('andar').hidden = false; $('pinos').classList.add('quieto'); medir();
      seguindo = true; gps.toque = -1e9; acompanhar();
    };
    const andar = () => {
      if (!rotaAtual) return;
      if (origem === 'gps') return seguir();
      $('painel').hidden = true; $('andar').hidden = false; $('a-texto').textContent = 'Indo até ' + nomeDe(por(atual)); $('pinos').classList.add('quieto');
      medir(); voo = null; controle.enabled = false;
      passeio = { ...rotaAtual, d: 0, t: performance.now(), destino: atual, p0: camera.position.clone(), a0: controle.target.clone() };
    };
    const pararPasseio = () => { passeio = null; guia.visible = false; controle.enabled = true; };

    /* ---------- pinos ---------- */
    const pinos = LUGARES.map((l, i) => { const el = $('pinos').children[i]; return { l, el, v: new THREE.Vector3(...l.pino), larg: el.offsetWidth }; });
    const zonas = ZONAS.map((z, i) => { const el = $('pinos').children[LUGARES.length + i]; return { el, v: new THREE.Vector3(...z.p), larg: el.offsetWidth }; });
    const ajuda = $('ajuda') && { el: $('ajuda'), locais: [[138, -14], [160, 116], [178, -80], [110, 132]].map(([x, z]) => new THREE.Vector3(x, 0, z)), em: 0, larg: $('ajuda').offsetWidth, alt: $('ajuda').offsetHeight + 12 };
    const pv = new THREE.Vector3(), eu = $('eu');
    const posicionar = () => {
      if (gps.p) { pv.set(roda.position.x, .5, roda.position.z).project(camera); eu.style.visibility = pv.z > 1 ? 'hidden' : 'visible'; eu.style.transform = `translate(${((pv.x + 1) / 2 * W).toFixed(1)}px,${((1 - pv.y) / 2 * H).toFixed(1)}px)`; }
      const vis = [], cruza = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + 30 && a[1] + 30 > b[1];
      for (const o of pinos) {
        pv.copy(o.v).project(camera);
        const x = (pv.x + 1) / 2 * W, y = (1 - pv.y) / 2 * H, some = pv.z > 1 || x < -40 || x > W + 40 || y < -40 || y > H + 40;
        o.el.style.visibility = some ? 'hidden' : 'visible'; if (some) continue;
        o.x = x - 16; o.y = y - 46; o.el.style.transform = `translate(${o.x.toFixed(1)}px,${o.y.toFixed(1)}px)`; vis.push(o);
      }
      /* o nome só aparece quando não cobre outro pino nem outro nome */
      const nomes = [];
      for (const o of vis.sort((a, b) => (b.l.id === atual) - (a.l.id === atual) || a.larg - b.larg)) {
        const r = [o.x, o.y, o.larg], cabe = o.x + o.larg < W - 4 && !nomes.some(n => cruza(r, n)) && !vis.some(p => p !== o && cruza(r, [p.x, p.y, 34]));
        o.el.classList.toggle('mini', !cabe); if (cabe) nomes.push(r);
      }
      /* a plaquinha usa o primeiro canto livre perto do tobogã, e some quando cobriria um lugar ou os botões de cima */
      let placa = null;
      if (ajuda) {
        for (const i of [ajuda.em, 0, 1, 2, 3]) {
          pv.copy(ajuda.locais[i]).project(camera); const x = (pv.x + 1) / 2 * W - ajuda.larg / 2, y = (1 - pv.y) / 2 * H - ajuda.alt;
          const bate = [...cabeca, ...nomes, ...vis.map(p => [p.x, p.y, 34])].some(n => x < n[0] + n[2] && x + ajuda.larg > n[0] && y < n[1] + (n[3] || 30) && y + ajuda.alt > n[1]);
          if (pv.z < 1 && x > bordas.e + 4 && x + ajuda.larg < W - 4 && y > 4 && y + ajuda.alt < H - bordas.b && !bate) { placa = [x, y]; ajuda.em = i; break; }
        }
        ajuda.el.style.visibility = placa ? 'visible' : 'hidden'; if (placa) ajuda.el.style.transform = `translate(${placa[0].toFixed(1)}px,${placa[1].toFixed(1)}px)`;
      }
      for (const z of zonas) {
        pv.copy(z.v).project(camera); const x = (pv.x + 1) / 2 * W - z.larg / 2, y = (1 - pv.y) / 2 * H - 15, r = [x, y, z.larg];
        z.el.style.visibility = pv.z > 1 || x < 0 || x + z.larg > W || y < 0 || y > H || nomes.some(n => cruza(r, n)) || vis.some(p => cruza(r, [p.x, p.y, 34])) || (placa && x < placa[0] + ajuda.larg && x + z.larg > placa[0] && y < placa[1] + ajuda.alt && y + 30 > placa[1]) ? 'hidden' : 'visible';
        z.el.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
      }
    };
    /* ---------- cartaz ---------- */
    const enderecoDe = id => (ENDERECO || location.origin + location.pathname) + '#aqui-' + id;
    const cartaz = async () => {
      const id = $('ponto').value, k = leve ? .55 : 1, L = Math.round(3508 * k), A = Math.round(2480 * k), c = $('cartaz'); c.width = L; c.height = A;
      await document.fonts.load('800 40px "Baloo 2"'); await document.fonts.load('800 40px Nunito');
      const g = c.getContext('2d'), col = Math.round(L * .27), mw = L - col, u = L / 1000;
      const vista = geral(mw, A, { e: 0, b: 0, t: 40 * u }, 30 * u, EXTREMOS, 0, 1.5);
      g.drawImage(desenhar(vista.cam, mw, A), 0, 0);
      g.textBaseline = 'middle';
      const bola = (x, y, r, t, cor, tx) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = '#fff'; g.fill(); g.beginPath(); g.arc(x, y, r * .84, 0, 7); g.fillStyle = cor; g.fill(); g.fillStyle = tx; g.font = `800 ${r * 1.05}px Nunito`; g.textAlign = 'center'; g.fillText(t, x, y + r * .07); };
      for (const z of ZONAS) {
        pv.set(...z.p).project(vista.cam); const x = (pv.x + 1) / 2 * mw, y = (1 - pv.y) / 2 * A; g.font = `800 ${12 * u}px Nunito`; g.textAlign = 'center'; const w = g.measureText(z.nome).width + 16 * u;
        g.fillStyle = z.obra ? '#f0701a' : '#5b6f78'; g.fillRect(x - w / 2, y - 10 * u, w, 20 * u); g.fillStyle = '#fff'; g.fillText(z.nome, x, y + u);
      }
      LUGARES.map((l, i) => [l, i]).sort((a, b) => (a[0].id === id) - (b[0].id === id)).forEach(([l, i]) => {
        pv.set(...l.pino).project(vista.cam); const x = (pv.x + 1) / 2 * mw, y = (1 - pv.y) / 2 * A, aqui = l.id === id, r = 11.5 * u;
        g.fillStyle = '#fff'; g.fillRect(x - u, y - 6 * u, 2 * u, 12 * u);
        if (aqui) {
          /* a etiqueta procura um lado que não cubra os outros números */
          g.font = `800 ${15 * u}px Nunito`; const w = g.measureText('Você está aqui').width + 20 * u, h = 25 * u, cy = y - 16 * u;
          const outros = LUGARES.filter(o => o !== l).map(o => { pv.set(...o.pino).project(vista.cam); return [(pv.x + 1) / 2 * mw, (1 - pv.y) / 2 * A - 16 * u]; });
          const lados = [[x - w / 2, cy - 42 * u], [x + 17 * u, cy - h / 2], [x - 17 * u - w, cy - h / 2], [x - w / 2, cy + 17 * u]].map(([a, b], n) => [n % 3 ? a : Math.max(5 * u, Math.min(mw - w - 5 * u, a)), b]);
          const cobre = ([a, b]) => (a < 4 * u || a + w > mw - 4 * u ? 9 : 0) + outros.filter(([p, q]) => p > a - r && p < a + w + r && q > b - r && q < b + h + r).length;
          const [ex, ey] = lados.reduce((m, c) => cobre(c) < cobre(m) ? c : m);
          g.fillStyle = '#f0501a'; g.fillRect(ex, ey, w, h); g.beginPath(); g.moveTo(x, cy); g.lineTo(Math.max(ex, Math.min(ex + w, x - 8 * u)), ey + h / 2); g.lineTo(Math.max(ex, Math.min(ex + w, x + 8 * u)), ey + h / 2); g.fill();
          g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('Você está aqui', ex + w / 2, ey + h / 2 + u);
        }
        bola(x, y - 16 * u, r, i + 1, aqui ? '#f0501a' : '#0a7fae', '#fff');
      });
      g.fillStyle = '#0a7fae'; g.fillRect(mw, 0, col, A);
      const m = mw + 20 * u; g.textAlign = 'left'; g.fillStyle = '#fff';
      g.font = `800 ${35 * u}px "Baloo 2"`; g.fillText('Aldeia', m, 40 * u); g.fillText('Praia Park', m, 73 * u);
      const passo = Math.min(37, 296 / (LUGARES.length - 1)), rb = Math.min(13, passo * .46); LUGARES.forEach((l, i) => { const y = (108 + i * passo) * u; bola(m + 13 * u, y, rb * u, i + 1, l.id === id ? '#f0501a' : '#ffc629', l.id === id ? '#fff' : '#06324a'); g.fillStyle = '#fff'; g.textAlign = 'left'; g.font = `800 ${Math.min(18.5, passo * .68) * u}px Nunito`; const cabe = (col - 64 * u) / g.measureText(l.nome).width; if (cabe < 1) g.font = `800 ${Math.min(18.5, passo * .68) * u * cabe}px Nunito`; g.fillText(l.nome, m + 34 * u, y + u); });
      const lado = 188 * u, qy = 432 * u; g.fillStyle = '#ffc629'; g.fillRect(mw, qy - 14 * u, col, A - qy + 14 * u);
      const q = qrcode(0, 'M'); q.addData(enderecoDe(id)); q.make(); const n = q.getModuleCount(), cel = lado / (n + 6);
      g.fillStyle = '#fff'; g.fillRect(m, qy, lado, lado); g.fillStyle = '#06324a';
      for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) if (q.isDark(a, b)) g.fillRect(Math.floor(m + (b + 3) * cel), Math.floor(qy + (a + 3) * cel), Math.ceil(cel), Math.ceil(cel));
      g.fillStyle = '#06324a'; g.font = `800 ${17 * u}px Nunito`; ['Aponte a câmera e abra', 'o mapa 3D no celular'].forEach((t, i) => g.fillText(t, m, qy + lado + (18 + i * 21) * u));
    };

    /* ---------- botões ---------- */
    $('lugares').onclick = $('pinos').onclick = e => { const b = e.target.closest('[data-id]'); if (b) abrirLugar(b.dataset.id); };
    const trocarOrigem = id => {
      if (id !== 'gps') { if (gps.p || gps.vigia != null) { desligarGps(); dizer(''); } $('ponto').value = id; }
      origem = id; $('origem').value = $('origem2').value = id; botaoGps(); marcar();
    };
    const escolher = e => { const id = e.target.value; if (id === 'gps') { e.target.value = origem; ligarGps(); return false; } trocarOrigem(id); return true; };
    $('origem').onchange = escolher; $('origem2').onchange = e => { if (escolher(e)) abrirRota(); };
    document.querySelectorAll('.gps').forEach(b => { b.onclick = ligarGps; });
    $('bt-cima').onclick = abrirLista; $('bt-voltar').onclick = abrirLista; $('bt-sobre-fim').onclick = abrirLista;
    $('bt-sobre').onclick = () => { atual = null; limparRota(); secao('sobre'); marcar(); verTudo(); };
    $('portas').onclick = e => { const b = e.target.closest('[data-porta]'); if (b && +b.dataset.porta !== porta) { porta = +b.dataset.porta; abrirRota(); } };
    $('bt-rota').onclick = abrirRota; $('bt-andar').onclick = andar;
    $('bt-fim').onclick = () => abrirLugar(atual);
    $('bt-parar').onclick = () => { pararPasseio(); abrirRota(); };
    $('abre-foto').onclick = () => { $('img-grande').src = $('img').src; $('img-grande').alt = $('img').alt; $('grande').showModal(); };
    $('fecha-foto').onclick = () => $('grande').close();
    $('arquivo').onchange = async e => {
      const f = e.target.files[0]; e.target.value = ''; if (!f) return;
      try {
        const b = await createImageBitmap(f), k = Math.min(1, 1280 / Math.max(b.width, b.height)), c = document.createElement('canvas');
        c.width = b.width * k; c.height = b.height * k; c.getContext('2d').drawImage(b, 0, 0, c.width, c.height);
        if (guarda.por('foto:' + atual, c.toDataURL('image/jpeg', .8))) mostrarFoto(por(atual)); else { $('img').src = c.toDataURL('image/jpeg', .8); $('credito').textContent = 'Foto de teste. Ela some ao fechar a página.'; }
      } catch { $('credito').textContent = 'Não deu para abrir essa foto. Tente uma em JPG ou PNG.'; }
    };
    $('bt-impresso').onclick = () => { $('impresso').showModal(); cartaz(); };
    $('ponto').onchange = cartaz; $('fecha-impresso').onclick = () => $('impresso').close();
    window.claude?.use?.('downloads').then(d => {
      if (!d) return; $('bt-baixar').hidden = false;
      $('bt-baixar').onclick = () => $('cartaz').toBlob(b => d.save({ filename: `mapa-${$('ponto').value}.png`, data: b }).catch(() => { }), 'image/png');
    }).catch(() => { });
    if (window.self === window.top) {
      $('bt-baixar').hidden = false;
      $('bt-baixar').onclick = () => $('cartaz').toBlob(b => { const l = document.createElement('a'); l.href = URL.createObjectURL(b); l.download = `mapa-${$('ponto').value}.png`; l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 5000); }, 'image/png');
    }
    tela.addEventListener('pointerdown', () => { gps.toque = performance.now(); if (voo) { voo = null; controle.enabled = true; } }, true);
    controle.addEventListener('change', () => { mexeu = true; });
    addEventListener('resize', () => { medir(); if (!atual && !passeio) { const g = geral(); camera.position.copy(g.p); controle.target.copy(g.a); } });

    /* ---------- laço de desenho ---------- */
    const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
    const olhar = new THREE.Vector3(); let quadro = 0;
    const laco = agora => {
      requestAnimationFrame(laco); quadro++;
      if (document.hidden) return;
      if (voo) {
        const t = Math.min(1, (agora - voo.t0) / voo.ms), s = suave(Math.max(0, t));
        camera.position.lerpVectors(voo.p0, voo.p, s); controle.target.lerpVectors(voo.a0, voo.a, s);
        if (t >= 1) { voo = null; controle.enabled = true; } mexeu = true;
      }
      if (passeio) {
        const dt = Math.max(0, Math.min(.25, (agora - passeio.t) / 1000)); passeio.t = agora; passeio.d += dt * (calmo ? 40 : 13);
        /* a câmera segue o marcador por trás, num voo baixo */
        const em = d => { const k = d / passeio.comp, q = passeio.curva.getPointAt(Math.max(0, Math.min(1, k))); if (k < 0) q.addScaledVector(passeio.curva.getTangentAt(0), d); return q; };
        const p = em(passeio.d - 24), f = em(passeio.d + 7), aqui = em(passeio.d);
        guia.visible = true; guia.position.set(aqui.x, .5 + Math.abs(Math.sin(passeio.d * .45)) * .7, aqui.z);
        p.y = W < H ? 19 : 15; f.y = 1.5; const e = suave(Math.min(1, passeio.d / 26));
        guia.rotation.y = Math.atan2(camera.position.x - aqui.x, camera.position.z - aqui.z);
        camera.position.lerpVectors(passeio.p0, p, e); controle.target.lerpVectors(passeio.a0, f, e);
        mexeu = true;
        if (passeio.d > passeio.comp + 6) { const id = passeio.destino; pararPasseio(); trocarOrigem(id); abrirLugar(id); }
      }
      if (gps.p) { const dx = gps.p[0] - roda.position.x, dz = gps.p[1] - roda.position.z; if (Math.abs(dx) + Math.abs(dz) > .04) { roda.position.x += dx * .07; roda.position.z += dz * .07; mexeu = true; } }
      if (!mexeu && quadro % 2) return;
      controle.update(); if (camera.position.y < 1.6) camera.position.y = 1.6;
      if (!calmo) { tempo.value = agora / 1000; riscoTex.offset.x = -agora / 1100 % 1; nuvens.position.x = Math.sin(agora / 60000) * 40; }
      render.render(scene, camera); if (mexeu) posicionar(); mexeu = false;
    };

    const chegou = () => { const id = (location.hash.match(/^#aqui-([a-z-]+)$/) || [])[1]; return por(id) ? id : null; };
    trocarOrigem(chegou() || 'entrada');
    addEventListener('hashchange', () => { if (chegou()) { trocarOrigem(chegou()); abrirLista(); } });
    medir(); marcar();
    const g = geral(); camera.position.copy(g.p); controle.target.copy(g.a); controle.update();
    if (!calmo) { camera.position.copy(g.a).addScaledVector(g.p.clone().sub(g.a), 1.35); voar(g.p, g.a, 1900); }
    requestAnimationFrame(laco); $('espera').hidden = true;
    window.mapa = { fotoDe, LUGARES, abrirLugar, abrirRota, andar, abrirLista, cartaz, camera, controle, render, gps };
  };

  if (!window.THREE || !window.criarParque) falhou();
  else setTimeout(() => { try { iniciar(); } catch (e) { console.error(e); falhou(); } }, 60);
}
