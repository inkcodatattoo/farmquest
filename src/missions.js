const lines=[
 ['Apoiado na cerca','Chega mais! Daqui da cerca eu vejo a fazenda inteira. Só não vejo onde larguei a enxada.'],
 ['Acenando','Ô de casa! Sou o Gilson. Vamos dar uma olhada no que tem pra fazer hoje?'],
 ['Com o leitão','Esse aqui dormiu no meu colo. Agora me explica como é que eu vou trabalhar.'],
 ['Ajeitando o chapéu','Sol claro! Viu o rio brilhando? Até parece que a Cida derrubou um saco de moedas lá.'],
 ['Sentindo a chuva','Tá pingando! Repara nas rodinhas que a chuva faz na água do rio.'],
 ['Segurando o chapéu','Lá vem a ventania! Segura o chapéu e espia as folhas rodopiando.'],
 ['Enxugando a testa','Olha o ar tremendo em cima da terra. É calor dos brabos! Já molhei a toalha toda.'],
 ['Com a terra rachada','Viu as rachaduras no chão? É seca. O capim fica da cor do meu chapéu.'],
 ['Exibindo o nabo','Quando o nabo estiver pronto, toque no canteiro pra colher. O destino é o Armazém!'],
 ['Cuidando da muda','Escolha um canteiro livre, toque na semente e confirme o plantio. O resto é com a terra.'],
 ['Dando uma dica','Quer conferir o clima? É só olhar o quadrinho ao lado do sino.'],
 ['Consultando o relógio','Tá de olho no brotinho? Toque no canteiro pra ver quanto falta pra colher.'],
 ['Contando um segredo','A Cida fala bastante né?'],
 ['Dando risada','Falei pro porquinho que era hora do banho. Ele correu foi pro barro!'],
 ['Tomando café','Café passado na hora e a fazenda acordando. É a minha parte preferida do dia.'],
 ['Com a caixa da colheita','No Armazém, toque num item e depois no espaço de destino pra mudar tudo de lugar.'],
 ['Mostrando uma moeda','Na Feira, confira a quantidade e o total antes de fechar a venda com a Cida.'],
 ['Mostrando o peixe','O peixe que escapou ontem era o dobro desse. Pergunta pra ele se não acredita!'],
 ['Anotando na prancheta','Vire a folha pra ver as outras missões. Eu marco as que você já fez.'],
 ['Fazendo sinal de positivo','É isso aí! De canteiro em canteiro, a gente vai fazendo a fazenda crescer.'],
 ['De braços cruzados','Antes de gastar a última moeda, confira se ainda tem semente no Armazém.']
]
const tasks=[
 ['plant','Plante um nabo','Escolha um canteiro livre.'],
 ['harvest','Colha um nabo','Volte quando ele estiver maduro.'],
 ['store','Abra o Armazém','Confira o estoque da fazenda.'],
 ['feira','Visite a Feira','Passe na banca da Cida.'],
 ['sell','Venda um nabo','Confirme a venda na Feira.'],
 ['buy','Compre uma semente','Visite a Loja de sementes.']
]
const prefix='farmquest.gilson.missoes.v1.'
const local=new Set()
export function recordTask(id){
 local.add(id)
 try{localStorage.setItem(prefix+id,'1')}catch{}
}
function done(id){
 try{return local.has(id)||localStorage.getItem(prefix+id)==='1'}catch{return local.has(id)}
}
// IDs das poses que descrevem uma condição específica.
const weatherLines=new Map([['Sol claro',4],['Chuva',5],['Ventania',6],['Calor',7],['Seca',8]])
const reserved=new Set(weatherLines.values())
function weatherPose(){
 const active=document.querySelector('#fq-weather-options button[aria-pressed=true]')
 return weatherLines.get(active?.textContent.trim()) ?? 0
}
let queue=[],last=-1,previousWeather=-1
function pick(){
 const weather=weatherPose()
 if(weather!==previousWeather||!queue.length){
  previousWeather=weather
  queue=lines.map((_,i)=>i).filter(i=>!reserved.has(i+1)||i+1===weather)
  for(let n=queue.length-1;n>0;n--){
   const k=Math.floor(Math.random()*(n+1))
   const a=queue[k];queue[k]=queue[n];queue[n]=a
  }
  if(queue[queue.length-1]===last)queue.unshift(queue.pop())
 }
 return queue.pop()
}
export function showMissions(root,close,preview=false){
 root.innerHTML='<div class="gil-paper"><button class="gil-close" aria-label="Fechar missões">×</button><header><h2 id="detail-title">Missões</h2><b></b></header><nav><button aria-label="Folha anterior">‹</button><strong></strong><button aria-label="Próxima folha">›</button></nav><ol></ol><div class="gil-pages"></div></div><div class="gil-man"><img draggable="false" alt=""></div><section class="gil-balloon"><b>Gilson</b><p aria-live="polite"></p></section>'
 const find=s=>root.querySelector(s)
 let page=0
 function render(){
  const total=tasks.filter(task=>done(task[0])).length
  find('header b').textContent=total+' de 6'
  find('nav strong').textContent=['Primeira colheita','Dia de feira'][page]
  find('ol').innerHTML=tasks.slice(page*3,page*3+3).map(([id,title,desc])=>{
   const ok=done(id)
   return '<li class="'+(ok?'checked':'')+'"><i aria-label="'+(ok?'Concluída':'Pendente')+'">'+(ok?'✓':'')+'</i><div><strong>'+title+'</strong><small>'+desc+'</small></div></li>'
  }).join('')
  find('.gil-pages').textContent='Folha '+(page+1)+' de 2'
 }
 const draw=i=>{
  const [label,phrase]=lines[i],img=find('.gil-man img')
  img.src='/gilson/'+(i+1)+'.png';img.alt='Gilson · '+label
  find('p').textContent=phrase;last=i

 }
 for(const b of root.querySelectorAll('nav button'))b.onclick=()=>{page=1-page;render()}
 find('.gil-close').onclick=close

 render();draw(pick())
 window.addEventListener('storage',render)
 return ()=>{window.removeEventListener('storage',render)}
}
