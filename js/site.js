/* Comum a todas as páginas do protótipo Samcordis. */
{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];

/* Busca de convênios: filtra a lista já escrita no HTML. */
const lista=$('#lista');
if(lista){
 const q=$('#q'),nada=$('#nada'),mais=$('#mais'),cont=$('#contagem'),itens=$$('#lista li');
 const norm=s=>s.normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const limitado=lista.dataset.limite==='auto';let todos=!limitado;
 const draw=()=>{const t=norm(q.value.trim());let n=0;
  const lim=(t||todos)?Infinity:(innerWidth<1000?12:18);
  itens.forEach(li=>{const ok=!t||norm(li.dataset.n).includes(t);li.hidden=!ok;if(ok){li.classList.toggle('oculto',n>=lim);n++;}});
  nada.style.display=n?'none':'block';
  cont.textContent=t?(n?n+(n>1?' planos encontrados':' plano encontrado'):'Nenhum plano encontrado'):'';
  if(!n)$('#nadawa').href='https://wa.me/5521967611379?text='+encodeURIComponent('Olá! Vocês atendem o plano '+q.value.trim()+'?');
  if(mais)mais.style.display=(n>lim)?'inline-flex':'none';};
 if(mais)mais.addEventListener('click',()=>{todos=true;draw();});
 q.addEventListener('input',draw);draw();
}

/* Menu do celular. */
const b=$('#burger'),g=$('#gaveta');
const fecha=()=>{g.classList.remove('on');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label','Abrir menu');};
b.addEventListener('click',()=>{if(g.classList.contains('on'))return fecha();g.classList.add('on');const br=$('.bar');g.style.maxHeight=(innerHeight-g.getBoundingClientRect().top-(br&&getComputedStyle(br).display!=='none'?br.getBoundingClientRect().height:0))+'px';b.setAttribute('aria-expanded','true');b.setAttribute('aria-label','Fechar menu');});
g.addEventListener('click',e=>{if(e.target.tagName==='A')fecha();});
addEventListener('keydown',e=>{if(e.key==='Escape'&&g.classList.contains('on')){fecha();b.focus();}});

/* Aberto agora, pela hora de Brasília. Horários confirmados no site antigo. */
const HORARIOS={
 marcacao:{fecha:x=>x>=1&&x<=5?20*60:x===6?13*60:0,aberto:h=>`Marcação aberta agora, até as ${h}h`,fechado:p=>`Marcação fechada agora. Abre ${p} às 7h.`},
 cm:{fecha:x=>x>=1&&x<=4?18*60:x===5?17*60:0,aberto:h=>`Aberto agora, até as ${h}h`,fechado:p=>`Fechado agora. Abre ${p} às 7h`}};
const P=Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:'America/Sao_Paulo',weekday:'short',hour:'numeric',minute:'numeric',hourCycle:'h23'}).formatToParts(new Date()).map(x=>[x.type,x.value]));
const dia=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(P.weekday),min=(+P.hour)*60+(+P.minute),nome=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
$$('[data-horario]').forEach(el=>{const H=HORARIOS[el.dataset.horario];if(!H)return;const f=H.fecha;
 if(f(dia)&&min>=420&&min<f(dia))el.textContent=H.aberto(f(dia)/60);
 else{let k=1;while(!f((dia+k)%7))k++;el.textContent=H.fechado((f(dia)&&min<420)?'hoje':(k===1?'amanhã':nome[(dia+k)%7]));el.classList.add('fechado');}
 el.hidden=false;});

/* Botão fixo do WhatsApp (computador): some onde já há o mesmo botão e no rodapé. */
const fx=$('.fixo');
if(fx){const vis=new Set();
 const io=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target));fx.classList.toggle('fora',vis.size>0);},{threshold:0});
 [...$$('[data-sem-fixo]'),$('footer')].forEach(x=>x&&io.observe(x));}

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
  else{var p=v.split('|'); m+=(p[0]==='c'?'uma consulta de '+p[1]:'o exame: '+p[1])+'.';}
  if(conv.value==='Particular') m+=' Vai ser particular.';
  else if(conv.value==='outro') m+=' Vocês atendem o meu plano?';
  else if(conv.value) m+=' Convênio: '+conv.value+'.';
  txt.textContent=m; campo.value=m;
 }
 oque.addEventListener('change',monta); conv.addEventListener('change',monta); monta();
})();
