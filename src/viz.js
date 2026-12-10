'use strict';
// Gera um HTML autônomo (sem dependências) que desenha a rede P2P e anima, passo a passo,
// as mensagens trocadas em uma ou mais buscas (opcional do enunciado).

const fs = require('fs');

function buildHtml(net, runs = [], title = 'Rede P2P') {
  const data = {
    nodes: net.nodes.map((id) => ({ id, resources: [...net.resources.get(id)] })),
    edges: net.edges,
    runs: runs.map((r, i) => ({
      label: `#${i + 1} ${r.algo} · ${r.node} → ${r.resource} · ttl=${r.ttl}`,
      node: r.node, resource: r.resource, algo: r.algo, ttl: r.ttl,
      found: r.found, holder: r.holder, source: r.source,
      totalMessages: r.totalMessages, queryMessages: r.queryMessages, hitMessages: r.hitMessages,
      nodesInvolved: r.nodesInvolved, events: r.events || [],
    })),
  };
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><title>${title.replace(/</g, '&lt;')}</title>
<style>
 body{font-family:system-ui,Segoe UI,sans-serif;margin:0;background:#0f172a;color:#e2e8f0}
 header{padding:10px 16px;display:flex;flex-wrap:wrap;gap:12px;align-items:center;background:#1e293b}
 select,button{background:#334155;color:#e2e8f0;border:1px solid #475569;border-radius:6px;padding:6px 10px;font-size:14px}
 button{cursor:pointer} #info{padding:8px 16px;font-size:14px;min-height:40px}
 svg{width:100%;height:calc(100vh - 130px);display:block}
 .edge{stroke:#475569;stroke-width:1}.edge.active{stroke:#38bdf8;stroke-width:2.5}.edge.hit{stroke:#4ade80;stroke-width:3}
 .node circle{fill:#334155;stroke:#94a3b8;stroke-width:1.5}.node.involved circle{fill:#0369a1;stroke:#38bdf8}
 .node.origin circle{fill:#d97706;stroke:#fbbf24}.node.holder circle{fill:#15803d;stroke:#4ade80}
 .node text{font-size:10px;fill:#e2e8f0;text-anchor:middle;pointer-events:none}
 .legend span{display:inline-block;margin-right:12px}.dot{display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:4px}
</style></head><body>
<header><strong>${title.replace(/</g, '&lt;')}</strong>
 <select id="run"></select><button id="play">▶ Reproduzir</button><button id="step">Passo ▶</button><button id="reset">⏮ Reiniciar</button>
 <label>velocidade <input id="speed" type="range" min="100" max="1500" value="1000"></label>
 <span class="legend"><span><i class="dot" style="background:#fbbf24"></i>origem</span><span><i class="dot" style="background:#38bdf8"></i>envolvido</span><span><i class="dot" style="background:#4ade80"></i>possui o recurso</span></span>
</header><div id="info"></div><svg id="svg"></svg>
<script>
const D=${json};
const svg=document.getElementById('svg'),NS='http://www.w3.org/2000/svg';
const W=1000,H=700;svg.setAttribute('viewBox','0 0 '+W+' '+H);
const idx=new Map(D.nodes.map((n,i)=>[n.id,i]));
// layout de forças simples
const P=D.nodes.map((_,i)=>({x:W/2+Math.cos(i/D.nodes.length*6.283)*250,y:H/2+Math.sin(i/D.nodes.length*6.283)*250,vx:0,vy:0}));
const E=D.edges.map(([a,b])=>[idx.get(a),idx.get(b)]);
for(let it=0;it<400;it++){
 for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){let dx=P[i].x-P[j].x,dy=P[i].y-P[j].y,d2=dx*dx+dy*dy+0.01,f=1800/d2,d=Math.sqrt(d2);dx/=d;dy/=d;P[i].vx+=dx*f;P[i].vy+=dy*f;P[j].vx-=dx*f;P[j].vy-=dy*f}
 for(const[a,b]of E){let dx=P[b].x-P[a].x,dy=P[b].y-P[a].y,d=Math.sqrt(dx*dx+dy*dy)+0.01,f=(d-45)*0.02;dx/=d;dy/=d;P[a].vx+=dx*f;P[a].vy+=dy*f;P[b].vx-=dx*f;P[b].vy-=dy*f}
 for(const p of P){p.vx+=(W/2-p.x)*0.002;p.vy+=(H/2-p.y)*0.002;p.x=Math.min(W-20,Math.max(20,p.x+p.vx*0.5));p.y=Math.min(H-20,Math.max(20,p.y+p.vy*0.5));p.vx*=0.6;p.vy*=0.6}
}
const mk=(t,a)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);return e};
const edgeEls=E.map(([a,b])=>{const l=mk('line',{class:'edge',x1:P[a].x,y1:P[a].y,x2:P[b].x,y2:P[b].y});svg.appendChild(l);return l});
const edgeKey=new Map();E.forEach(([a,b],i)=>{edgeKey.set(a+'-'+b,i);edgeKey.set(b+'-'+a,i)});
const nodeEls=D.nodes.map((n,i)=>{const g=mk('g',{class:'node',transform:'translate('+P[i].x+','+P[i].y+')'});
 const r=D.nodes.length>60?7:11;g.appendChild(mk('circle',{r}));const t=mk('text',{y:3});t.textContent=D.nodes.length>60?'':n.id;g.appendChild(t);
 const tt=mk('title',{});tt.textContent=n.id+': '+n.resources.join(', ');g.appendChild(tt);svg.appendChild(g);return g});
const sel=document.getElementById('run'),info=document.getElementById('info');
D.runs.forEach((r,i)=>{const o=document.createElement('option');o.value=i;o.textContent=r.label;sel.appendChild(o)});
if(!D.runs.length){info.textContent='Nenhuma busca informada: use --search <no> <recurso> <ttl> <algoritmo> junto com --viz para animar.'}
let tick=0,timer=null;
function run(){return D.runs[+sel.value]}
function maxTick(){const r=run();return r&&r.events.length?r.events[r.events.length-1].tick:0}
function reset(){tick=0;stop();render()}
function stop(){clearInterval(timer);timer=null;document.getElementById('play').textContent='▶ Reproduzir'}
function render(){
 nodeEls.forEach(g=>g.setAttribute('class','node'));edgeEls.forEach(l=>l.setAttribute('class','edge'));
 const r=run();if(!r)return;
 nodeEls[idx.get(r.node)].classList.add('origin');
 const upto=r.events.filter(e=>e.tick<=tick);let sent=upto.length;
 upto.forEach(e=>{[e.from,e.to].forEach(n=>{if(n!==r.node)nodeEls[idx.get(n)].classList.add('involved')})});
 // consultas: só as do passo atual; respostas (hit): o caminho verde fica marcado até o fim
 upto.forEach(e=>{const l=edgeEls[edgeKey.get(idx.get(e.from)+'-'+idx.get(e.to))];if(e.type==='hit'){l.classList.remove('active');l.classList.add('hit')}else if(e.tick===tick&&!l.classList.contains('hit'))l.classList.add('active')});
 D.nodes.forEach((n,i)=>{if(n.resources.includes(r.resource)&&i!==idx.get(r.node))nodeEls[i].classList.add('holder')});
 const fh=r.events.find(e=>e.type==='hit');
 const achou=fh&&tick>=fh.tick?' · <b style="color:#4ade80">✔ recurso encontrado no passo '+fh.tick+'</b>: '+(r.source==='cache'?fh.from+' tem no cache a localização ('+r.holder+')':fh.from+' possui '+r.resource)+(tick<maxTick()?' — resposta voltando à origem':''):'';
 info.innerHTML='<b>'+r.label+'</b><br>passo '+tick+'/'+maxTick()+' · mensagens até agora: '+sent+achou+(tick>=maxTick()?' · <b>FIM</b>: '+(r.found?'recurso em '+r.holder+' ('+r.source+')':'não encontrado')+' · total='+r.totalMessages+' (consultas '+r.queryMessages+' + respostas '+r.hitMessages+') · nós envolvidos='+r.nodesInvolved:'');
}
function step(){if(tick<maxTick()){tick++;render()}else stop()}
document.getElementById('step').onclick=()=>{stop();step()};
document.getElementById('reset').onclick=reset;
document.getElementById('play').onclick=()=>{if(timer){stop();return}if(tick>=maxTick())tick=0;document.getElementById('play').textContent='⏸ Pausar';timer=setInterval(step,1600-document.getElementById('speed').value)};
document.getElementById('speed').oninput=()=>{if(timer){stop();document.getElementById('play').click()}};
sel.onchange=reset;render();
</script></body></html>`;
}

function writeViz(path, net, runs, title) {
  fs.writeFileSync(path, buildHtml(net, runs, title), 'utf8');
}

module.exports = { buildHtml, writeViz };
