/* Comum a todas as páginas do protótipo Samcordis. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

/* Busca de convênios: filtra a lista já escrita no HTML. Sem acento, sem maiúscula, por parte do nome. */
const lista=$('#lista');
if(lista){
 const q=$('#q'),nada=$('#nada'),mais=$('#mais'),cont=$('#contagem'),limpar=$('#limpar'),itens=$$('#lista li');
 const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const limitado=lista.dataset.limite==='auto';let todos=!limitado;
 const draw=()=>{const bruto=q.value.trim(),t=norm(bruto);let n=0;
  const lim=(t||todos)?Infinity:(innerWidth>=1180?18:innerWidth>=720?16:12);
  itens.forEach(li=>{const ok=!t||norm(li.dataset.n).includes(t);li.hidden=!ok;if(ok){li.classList.toggle('oculto',n>=lim);n++;}});
  nada.style.display=n?'none':'block';
  if(limpar)limpar.hidden=!bruto;
  cont.textContent=t?(n?n+(n>1?' planos encontrados':' plano encontrado'):'Nenhum plano com esse nome na lista'):(n>lim?'Mostrando '+lim+' de '+n+' planos':n+' planos na lista');
  if(!n)$('#nadawa').href='https://wa.me/5521967611379?text='+encodeURIComponent('Olá! Vocês atendem o plano '+bruto+'?');
  if(mais)mais.style.display=(n>lim)?'inline-flex':'none';};
 if(mais)mais.addEventListener('click',()=>{todos=true;draw();q.focus();});
 if(limpar)limpar.addEventListener('click',()=>{q.value='';draw();q.focus();});
 q.addEventListener('input',draw);draw();
}

/* Busca única de serviços: nome, nome popular e texto curto, sem acento. Nada sai da página. */
const qs=$('#qs');
if(qs){
 const dadosS=JSON.parse($('#qs-dados').textContent),res=$('#qs-res'),cont=$('#qs-cont'),nadaS=$('#qs-nada'),limparS=$('#qs-limpar');
 const nz=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim();
 const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const pontos=(d,t)=>{const n=nz(d.n),sin=d.s.map(nz);
  if(n===t||sin.includes(t))return 4;
  if(n.startsWith(t)||sin.some(x=>x.startsWith(t)))return 3;
  if(n.includes(t)||sin.some(x=>x.includes(t)))return 2;
  return t.length>3&&nz(d.t).includes(t)?1:0;};
 const drawS=()=>{const bruto=qs.value,t=nz(bruto);limparS.hidden=!bruto.trim();
  if(t.length<2){res.hidden=true;nadaS.hidden=true;cont.textContent='';return;}
  const achados=dadosS.map(d=>[pontos(d,t),d]).filter(x=>x[0]).sort((a,b)=>b[0]-a[0]).slice(0,8).map(x=>x[1]);
  res.innerHTML=achados.map(d=>'<li><a href="'+d.u+'"><span class="qs-c">'+d.c+'</span><b>'+esc(d.n)+'</b><span class="qs-o'+(d.ok?'':' pend')+'">'+esc(d.o)+'</span></a></li>').join('');
  res.hidden=!achados.length;nadaS.hidden=!!achados.length;
  cont.textContent=achados.length?(achados.length+(achados.length>1?' resultados':' resultado')):'Nenhum resultado';};
 qs.addEventListener('input',drawS);
 limparS.addEventListener('click',()=>{qs.value='';drawS();qs.focus();});
 qs.addEventListener('keydown',e=>{if(e.key==='Enter'){const a=res.querySelector('a');if(a&&!res.hidden){e.preventDefault();a.click();}}});
}

/* Celular: a barra de baixo sai enquanto um campo está em foco, para o teclado aberto não cobrir o campo. */
document.addEventListener('focusin',e=>{if(e.target.matches('input,select,textarea'))document.body.classList.add('digitando');});
document.addEventListener('focusout',e=>{if(e.target.matches('input,select,textarea'))document.body.classList.remove('digitando');});

/* Menu do celular. */
const b=$('#burger'),g=$('#gaveta');
const fecha=()=>{g.classList.remove('on');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Abrir menu');};
b.addEventListener('click',()=>{if(g.classList.contains('on'))return fecha();g.classList.add('on');const br=$('.bar');g.style.maxHeight=(innerHeight-g.getBoundingClientRect().top-(br&&getComputedStyle(br).display!=='none'?br.getBoundingClientRect().height:0))+'px';b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','Fechar menu');});
g.addEventListener('click',e=>{if(e.target.tagName==='A')fecha();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&g.classList.contains('on')){fecha();b.focus();}});

/* Aberto agora, pela hora de Brasília. Horários confirmados no site antigo. */
const HORARIOS={
 marcacao:{fecha:x=>x>=1&&x<=5?20*60:x===6?13*60:0,aberto:h=>`Marcação aberta agora, até as ${h}h`,fechado:p=>`Marcação fechada agora. Abre ${p} às 7h.`},
 cm:{fecha:x=>x>=1&&x<=4?18*60:x===5?17*60:0,aberto:h=>`Aberto agora, até as ${h}h`,fechado:p=>`Fechado agora. Abre ${p} às 7h.`}};
const P=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
const dia=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(P.weekday),min=(+P.hour)*60+(+P.minute),nome=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
/* Feriado: não sabemos o horário do dia, então o aviso pede para confirmar. */
const ymd=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date()).map(x=>[x.type,+x.value]));
const feriado=(()=>{const y=ymd.year,a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f2=Math.floor((b+8)/25),g2=Math.floor((b-f2+1)/3),h=(19*a+b-d-g2+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mes=Math.floor((h+l-7*m+114)/31),dd=((h+l-7*m+114)%31)+1;
 const pascoa=Date.UTC(y,mes-1,dd),hoje=Date.UTC(y,ymd.month-1,ymd.day),dif=Math.round((hoje-pascoa)/864e5);
 const fixos=['1-1','4-21','4-23','5-1','9-7','10-12','11-2','11-15','11-20','12-25'];
 return fixos.includes(ymd.month+'-'+ymd.day)||[-48,-47,-2,60].includes(dif);})();
$$('[data-horario]').forEach(el=>{const H=HORARIOS[el.dataset.horario];if(!H)return;const f=H.fecha;
 if(feriado){el.textContent='Hoje é feriado. Confirme o horário pelo WhatsApp.';el.classList.add('fechado');el.hidden=false;return;}
 if(f(dia)&&min>=420&&min<f(dia))el.textContent=H.aberto(f(dia)/60);
 else{let k=1;while(!f((dia+k)%7))k++;el.textContent=H.fechado((f(dia)&&min<420)?'hoje':(k===1?'amanhã':nome[(dia+k)%7]));el.classList.add('fechado');}
 el.hidden=false;});

/* Cabeçalho: linha ao rolar; no celular some ao descer e volta ao subir. */
const top=$('#top');top.addEventListener('focusin',()=>top.classList.remove('some'));let ult=scrollY;
addEventListener('scroll',()=>{const y=scrollY;top.classList.toggle('sombra',y>8);if(!g.classList.contains('on'))top.classList.toggle('some',y>ult&&y>240);ult=y;},{passive:true});
}

// índice do artigo: recolhido no celular, aberto no computador
document.querySelectorAll('.art-ind').forEach(function(d){if(window.innerWidth<1000)d.removeAttribute('open');});

// formulários do protótipo: confere os campos e avisa que o envio ainda não está ligado
document.querySelectorAll('form[data-prev]').forEach(function(f){
 var av=f.querySelector('.aviso-form');
 f.addEventListener('submit',function(e){
  e.preventDefault();
  f.querySelectorAll('.erro').forEach(function(x){x.classList.remove('erro');});
  var ruins=[];
  f.querySelectorAll('[required]').forEach(function(c){
   var ok=c.type==='radio'?!!f.querySelector('input[name="'+c.name+'"]:checked'):c.type==='checkbox'?c.checked:c.value.trim()!=='';
   if(c.type==='email'&&c.value&&!c.checkValidity())ok=false;
   if(!ok){var alvo=c.type==='radio'?c.closest('.opcoes'):c.type==='checkbox'?c.closest('.ciente'):c;if(ruins.indexOf(alvo)<0)ruins.push(alvo);}
  });
  av.hidden=false;
  if(ruins.length){ruins.forEach(function(x){x.classList.add('erro');});av.className='aviso-form ruim';
   av.textContent='Falta preencher '+(ruins.length===1?'1 campo':ruins.length+' campos')+', marcados em vermelho.';
   var p=ruins[0].querySelector?ruins[0].querySelector('input,select,textarea')||ruins[0]:ruins[0];p.focus();return;}
  av.className='aviso-form';
  av.textContent='Tudo certo. Nesta prévia o envio ainda não está ligado: no site final, a mensagem chega à equipe e você recebe a confirmação.';
 });
});

// marcação: monta a mensagem do WhatsApp com o que a pessoa escolheu
(function(){
 var f=document.getElementById('montar'); if(!f) return;
 var oque=document.getElementById('m-oque'),conv=document.getElementById('m-conv'),txt=document.getElementById('m-texto'),campo=document.getElementById('m-campo');
 function monta(){
  var v=oque.value,m='Olá! Quero marcar ';
  if(!v) m+='consulta ou exame.';
  else{var p=v.split('|'); m+=(p[0]==='c'?'uma consulta de '+p[1].toLowerCase():p[1].toLowerCase())+'.';}
  if(conv.value==='Particular') m+=' Vai ser particular.';
  else if(conv.value==='outro') m+=' Vocês atendem o meu plano? Ele é: ';
  else if(conv.value) m+=' Convênio: '+conv.value+'.';
  txt.textContent=m; campo.value=m;
 }
 oque.addEventListener('change',monta); conv.addEventListener('change',monta); monta();
})();
