/* Maquete do campus. Metros locais (leste, norte, altura).
 * Uma textura de piso sob os cones, uma malha estática sobre eles.
 * O mapa continua responsável pela projeção, pelos gestos e pela cobertura. */
window.criarCampus = function (dados, toLL) {
  "use strict";
  const piso = document.createElement("canvas");
  piso.width = 1980;
  piso.height = 1380;
  const ctx = piso.getContext("2d");
  const coordenadas = [[0,230],[330,230],[330,0],[0,0]].map(toLL);
  let chave, vertices, blocos, aberto = -1, visivel = true, sujo = true;

  function montar(noite, satelite) {
    const id = [noite, satelite].join("/");
    if (id === chave) return;
    chave = id;
    let seed = 82;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
    const tom = (dia, escuro) => noite ? escuro : dia;
    ctx.setTransform(6,0,0,-6,0,1380);
    function ret(x,y,w,h,cor) {
      ctx.fillStyle = cor;
      ctx.fillRect(x,y,w,h);
    }
    function mancha(x,y,r,cor) {
      const grad = ctx.createRadialGradient(x,y,0,x,y,r);
      grad.addColorStop(0,cor);
      grad.addColorStop(1,cor.slice(0,7)+"00");
      ret(x-r,y-r,2*r,2*r,grad);
    }
    function forma(pts, cor) {
      ctx.beginPath();
      pts.forEach(([x,y]) => ctx.lineTo(x,y));
      ctx.fillStyle = cor;
      ctx.fill();
    }

    // Cores por vértice e iluminação pré-calculada para evitar luzes por objeto.
    const malha = [];
    const tinta = (c,k) => [(c>>16)*k/255, (c>>8&255)*k/255, (c&255)*k/255];
    function face(a,b,c,d,cor,k=1) {
      const rgb = tinta(cor,k);
      malha.push(...a,...rgb,...b,...rgb,...c,...rgb);
      if (d) malha.push(...a,...rgb,...c,...rgb,...d,...rgb);
    }
    function caixa(x,y,z,w,d,h,cor,acesa=false) {
      const a=[x,y,z], b=[x+w,y,z], c=[x+w,y+d,z], e=[x,y+d,z];
      const A=[x,y,z+h], B=[x+w,y,z+h], C=[x+w,y+d,z+h], E=[x,y+d,z+h];
      face(a,b,B,A,cor,acesa?1:.86);
      face(b,c,C,B,cor,acesa?1:.63);
      face(c,e,E,C,cor,acesa?1:.56);
      face(e,a,A,E,cor,acesa?1:.94);
      face(A,B,C,E,cor);
    }
    const asfalto = tom("#68696b","#222f40");
    const concreto = tom("#cfc8b8","#45556a");
    const tintaVia = tom("#fff9e4","#b2c5d1");
    const metal = tom(0x485464,0x283c52);
    const muro = tom(0xe7ddcc,0x4a6079);
    const vidro = tom(0x416174,0x173046);
    const sombra = tom("#1c243950","#00091560");

    // Textura determinística, refeita apenas ao mudar a base ou a hora.
    ret(0,0,330,230,satelite ? tom("#718055","#203d38") : tom("#98a86b","#142d32"));
    for (let i=0;i<330;i+=12) ret(i,0,6,230,"#ede7bc09");
    for (let i=0;i<800;i++) mancha(330*rnd(),230*rnd(),3+10*rnd(),i%2?"#223e2021":"#bfc5820d");
    for (const b of dados.predios) {
      const [[x,y],,[X,Y]]=b.pts;
      ret(x-3,y-4,X-x+6,Y-y+7,concreto);
      ret(x,y,X-x,Y-y,tom("#ddd9ca","#354355"));
      for(let t=x;t<X;t+=5) ret(t,y,.1,Y-y,"#52607544");
      for(let t=y;t<Y;t+=5) ret(x,t,X-x,.1,"#52607544");
    }
    ret(60,6,80,62,concreto);
    forma(dados.estacionamentos[0],asfalto);
    ret(47,0,11,92,concreto);
    ret(49,0,7,92,asfalto);
    ret(53,31,10,10,asfalto);
    ret(135,31,17,10,asfalto);
    ret(215,98,72,32,concreto);
    ret(133,96,31,55,concreto);
    for(const {pts:[[x,y],[X,Y]],largura:w} of dados.vias) {
      for(const [m,cor] of [[w+4,concreto],[w,asfalto]]) {
        ret(x-m/2,y-m/2,X-x+m,Y-y+m,cor);
      }
    }
    ret(0,87.5,330,9,asfalto);
    for (let x=2;x<330;x+=8) ret(x,91.85,4,.32,tintaVia);
    for (let y=3;y<85;y+=8) ret(151.85,y,.3,4,tintaVia);
    for (let i=0;i<7;i++) {
      ret(148.7+i,82,.54,4,tintaVia);
      ret(143,88.8+i,3,.54,tintaVia);
      ret(49+i,2,.55,3,tintaVia);
    }
    for (let i=0;i<6;i++) ret(224+10*i,112,.32,18,tom("#ffe19c","#cfad71"));
    const lago = dados.agua[0];
    forma(lago,concreto);
    forma(lago.map(([x,y])=>[310+(x-310)*.9,112+(y-112)*.9]),tom("#45889a","#16526b"));
    for(let i=0;i<55;i++) ret(303+11*rnd(),105+13*rnd(),.5+3*rnd(),.14,"#9bdaf34a");

    // Estacionamento com duas alamedas de circulação.
    const carros = [0xebeae3,0x466e92,0x9d4039,0x374151,0xc2c9cd];
    for(const y of [10,24,43,57]) {
      ret(64,y,72,.22,tintaVia);
      for(let i=0;i<=18;i++) {
        const x=64+i*4;
        ret(x,y,.19,7,tintaVia);
        if (i===18 || rnd()>.35) continue;
        const cor = carros[Math.floor(rnd()*carros.length)];
        ret(x+.6,y+.75,3,6,sombra);
        caixa(x+.62,y+.6,.2,2.8,5.6,1,cor);
        caixa(x+.8,y+1.6,1.2,2.44,3.3,.74,0x1c3142);
        caixa(x+.84,y+1.98,1.94,2.36,2.54,.12,cor);
        for(const a of [.82,2.62]) caixa(x+a,y+.54,.68,.6,.1,.24,0xf17155);
      }
    }
    for (let i=0;i<56000;i++) ret(330*rnd(),230*rnd(),.36,.28,i%2?"#0a142311":"#ffeec00c");

    // Muros, pilares e cancela.
    for (const y of [0,229]) {
      if(y) caixa(0,y,0,330,1,2.7,muro);
      else for(const [x,w] of [[0,48],[57,91],[156,174]]) caixa(x,0,0,w,1,2.7,muro);
      for(let x=4;x<330;x+=16) {
        if(!y && ((x>48&&x<57)||(x>147&&x<157))) continue;
        caixa(x,y-.1,0,1.35,1.2,3.2,muro);
        if(noite) {
          caixa(x+.25,y-.18,2,.85,.14,.48,0xffdd90,true);
          mancha(x,y+1,7,"#ffbc565e");
        }
      }
    }
    for (const x of [0,329]) for (const [y,h] of [[0,86],[98,132]]) caixa(x,y,0,1,h,2.7,muro);
    caixa(47,9,0,1.4,1.4,2.4,0xd35132);
    for(let i=0;i<9;i++) caixa(48+i,9.5,1.9,1,.4,.42,i%2?0xf04439:0xfff9ed);

    // Copas irregulares, com faces iluminadas pelo mesmo sol das fachadas.
    function arvore(x,y,r) {
      const h=r*1.72;
      mancha(x+r*.65,y+r*.36,r*1.55,"#061b1d98");
      caixa(x-.34,y-.34,0,.68,.68,h,tom(0x70523a,0x1e2d35));
      const folha = (noite?[0x165557,0x256464,0x28605a]:[0x638434,0x82a244,0x4e7738,0x90a442])[Math.floor(rnd()*(noite?3:4))];
      for(let n=0;n<6;n++) {
        const t=n*1.257, raio=n?r*.63:r*.78;
        const cx=x+(n?Math.cos(t)*r*.54:0), cy=y+(n?Math.sin(t)*r*.54:0);
        const z=h+(n?rnd()*.35*r:r*.62);
        const topo=[cx,cy,z+raio], base=[cx,cy,z-raio];
        const anel=[];
        for(let i=0;i<7;i++){
          const a=i*2*Math.PI/7, d=raio*(.77+rnd()*.37);
          anel.push([cx+d*Math.cos(a),cy+d*Math.sin(a),z+rnd()*.38*raio]);
        }
        anel.forEach((p,i)=>{
          const q=anel[(i+1)%7];
          const luz=.88+.22*Math.cos(i*.9-3.6)+.19*rnd();
          face(p,q,topo,null,folha,luz);
          face(q,p,base,null,folha,luz*.57);
        });
      }
    }
    for(let x=8;x<328;x+=9+rnd()*7) {
      arvore(x,213+10*rnd(),3+rnd()*3);
      if(rnd()>.36) arvore(x,198+7*rnd(),2+rnd()*3);
    }
    for(let y=14;y<84;y+=14) for(const x of [9,313,178,197]) arvore(x+rnd()*4,y,3+rnd()*2);
    for(const y of [105,118,132]) for(const x of [116,127,174,185]) arvore(x,y,2.8+rnd()*1.6);
    for(const x of [15,29,44,78,93,104,201,299,320]) arvore(x,105,3+rnd());
    for(const y of [137,154,171,188]) for(const x of [9,314]) arvore(x,y,4);
    for (const y of [81,102]) for(let x=23;x<330;x+=36) {
      if(Math.abs(x-152)<10 || Math.abs(x-60)<6 || x>290) continue;
      caixa(x,y,0,.48,.48,6.8,metal);
      caixa(x-.6,y-.6,6.8,1.65,1.65,.52,tom(0xbbc4cd,0xffdfa4),true);
      if(noite) {
        mancha(x,y,14,"#ffbe535c");
        mancha(x,y,5,"#fff0ac70");
      }
    }
    // Os intervalos permitem ocultar somente o prédio da câmera selecionada.
    blocos = dados.predios.map((b,i)=>{
      const [[x,y],,[X,Y]]=b.pts, w=X-x, d=Y-y;
      const inicio=malha.length/6;
      const galpao=i===2 || i===3;
      // Exagero vertical apenas na ilustração, sem alterar as medidas da cobertura.
      const h=b.altura*1.65;
      const telha=galpao?tom(0xa8b2b8,0x304762):tom(0xd0c8bb,0x2b4159);
      forma([[x,y],[X,y],[X+h*.76,y+h*.38],[X+h*.76,Y+h*.38],[x+h*.76,Y+h*.38],[x,Y]],sombra);
      caixa(x,y,0,w,d,h,muro);
      caixa(x-.45,y-.45,h,w+.9,d+.9,.52,telha);
      for(const a of [x,X-.4]) caixa(a,y,h+.52,.4,d,.58,muro);
      for(const a of [y,Y-.4]) caixa(x,a,h+.52,w,.4,.58,muro);
      if (galpao) {
        const meio=x+w/2, beiral=h+1.2, cumeeira=beiral+4.5;
        for(const t of [y,Y]) {
          face([x,t,beiral],[X,t,beiral],[meio,t,cumeeira],null,muro,.8);
        }
        for(let a=x;a<X;a+=1.25) {
          const b=Math.min(a+1.25,X);
          const teto=u=>beiral+4.5*(1-Math.abs(u-meio)*2/w);
          face([a,y,teto(a)],[b,y,teto(b)],[b,Y,teto(b)],[a,Y,teto(a)],telha,a<meio?1.1:.85);
          caixa(a,y,teto(a),.12,d,.12,tom(0xd1dadc,0x486887));
        }
        caixa(meio-.35,y,cumeeira,.7,d,.24,muro);
      }
      for(let j=0;j<(i===4 || galpao?0:3);j++){
        const a=x+w*(.16+j*.28), t=y+d*(j%2?.42:.76);
        caixa(a+.65,t+.4,h+.53,6,4.5,.01,tom(0x908c85,0x152638));
        caixa(a,t,h+.54,5,3.8,1.65,tom(0xf0ede3,0x607891));
        caixa(a+.42,t+.36,h+2.19,4.16,3,.12,metal);
        for(let k=0;k<5;k++) caixa(a+.55,t+.6+k*.55,h+2.31,3.8,.16,.1,telha);
      }
      const andares = i===0?3:galpao?2:1;
      for(let j=0;j<andares;j++) {
        const z=(j+.22)*h/andares, alto=.57*h/andares;
        for(const lado of [0,1]) {
          for(let a=x+1.3;a<X-3;a+=3.4){
            if(galpao && !j && !lado) continue;
            const luz=noite && rnd()>.39;
            caixa(a,lado?Y-.14:y-.22,z,3.04,.36,alto,luz?(rnd()<.5?0xffcf85:0xffe4b6):vidro,luz);
          }
          for(let a=y+1.3;a<Y-3;a+=3.4) {
            const luz=noite && rnd()>.5;
            caixa(lado?X-.14:x-.22,a,z,.36,3.04,alto,luz?0xffd392:vidro,luz);
          }
        }
      }
      const portas=galpao?5:1;
      for(let j=0;j<portas;j++) {
        const a=x+w*(j+1)/(portas+1);
        const largura=i===4?4:galpao?7:10;
        caixa(a-largura/2,y-.55,0,largura,.65,h*.5,metal);
        caixa(a-largura/2+.35,y-.65,0,largura-.7,.16,h*.46,galpao?telha:vidro);
        if(galpao) {
          for(let t=.6;t<h*.46;t+=.7) caixa(a-largura/2+.4,y-.71,t,largura-.8,.1,.1,metal);
        } else if(i===0) {
          for(const dx of [-7,6]) caixa(a+dx,y-1.6,0,1.35,2,h,muro);
        }
        caixa(a-largura/2-1,y-3.2,h*.5,largura+2,3.3,.6,muro);
        if(noite) {
          caixa(a-1.5,y-3.26,h*.5,3,.2,.39,0xffdc92,true);
          mancha(a,y-3,10,"#ffb95470");
        }
      }
      return [inicio,malha.length/6];
    });
    vertices=new Float32Array(malha);
    sujo=true;
  }

  function instalar(mapa) {
    mapa.addSource("piso", { type:"canvas", canvas:piso, coordinates:coordenadas, animate:false });
    mapa.addLayer({id:"piso",type:"raster",source:"piso",paint:{"raster-fade-duration":0}}, "cegos");
    // Converter a matriz do MapLibre 4 em precisão dupla antes de enviá-la à GPU.
    // Assim as pequenas janelas não tremem nos níveis de zoom mais próximos.
    const merc = (x,y,z) => maplibregl.MercatorCoordinate.fromLngLat(toLL([x,y]),z);
    const origem=merc(0,0,0);
    const escala=[merc(1,0,0).x-origem.x,merc(0,1,0).y-origem.y,merc(0,0,1).z];
    const local=new Float32Array(16);
    let programa, buffer, matriz, pos, cor;
    mapa.addLayer({
      id:"maquete", type:"custom", renderingMode:"3d",
      onAdd(map,gl) {
        programa=gl.createProgram();
        function shader(tipo,fonte) {
          const parte=gl.createShader(tipo);
          gl.shaderSource(parte,fonte);
          gl.compileShader(parte);
          gl.attachShader(programa,parte);
          gl.deleteShader(parte);
        }
        shader(gl.VERTEX_SHADER,`
          uniform mat4 matriz;
          attribute vec3 pos, cor;
          varying mediump vec3 tinta;
          void main(){gl_Position=matriz*vec4(pos,1.0); tinta=cor;}`);
        shader(gl.FRAGMENT_SHADER,`
          varying mediump vec3 tinta;
          void main(){gl_FragColor=vec4(tinta,1.0);}`);
        gl.linkProgram(programa);
        if (!gl.getProgramParameter(programa,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(programa));
        matriz=gl.getUniformLocation(programa,"matriz");
        pos=gl.getAttribLocation(programa,"pos");
        cor=gl.getAttribLocation(programa,"cor");
        buffer=gl.createBuffer();
        sujo=true;
      },
      render(gl,m) {
        if(!visivel) return;
        for(let i=0;i<4;i++) {
          for(let j=0;j<3;j++) local[i+4*j]=m[i+4*j]*escala[j];
          local[i+12]=m[i]*origem.x+m[i+4]*origem.y+m[i+12];
        }
        gl.useProgram(programa);
        gl.uniformMatrix4fv(matriz,false,local);
        gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
        if(sujo) {
          gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
          sujo=false;
        }
        gl.enableVertexAttribArray(pos);
        gl.enableVertexAttribArray(cor);
        gl.vertexAttribPointer(pos,3,gl.FLOAT,false,24,0);
        gl.vertexAttribPointer(cor,3,gl.FLOAT,false,24,12);
        const [inicio,fim]=blocos[aberto] || [vertices.length/6,vertices.length/6];
        gl.drawArrays(gl.TRIANGLES,0,inicio);
        if(fim<vertices.length/6) gl.drawArrays(gl.TRIANGLES,fim,vertices.length/6-fim);
        gl.disableVertexAttribArray(pos);
        gl.disableVertexAttribArray(cor);
      },
      onRemove(map,gl) {
        gl.deleteBuffer(buffer);
        gl.deleteProgram(programa);
      }
    });
  }

  return {
    piso, instalar,
    pintar(mapa,tema,base) {
      montar(tema==="escuro",base==="satelite");
      const origem=mapa?.getSource("piso");
      // CanvasSource estática: uma única atualização da textura.
      if(origem?.play) { origem.play(); origem.pause(); }
    },
    mostrar(tresD,indice) { visivel=tresD; aberto=indice; }
  };
};
