const falas = [
"Olha só quem apareceu! Já estava sentindo sua falta!",
"Bom te ver por aqui, meu bem! Como anda a fazenda?",
"Chega mais, que hoje a feira tá uma beleza!",
"Mas que alegria receber sua visita! Trouxe novidades?",
"Pode entrar, meu bem! Aqui você é sempre de casa.",
"Vamos ver o que você trouxe de bom pra mim hoje?",
"Produto fresquinho da fazenda é comigo mesmo!",
"Pode colocar na bancada, que eu faço as contas!",
"Hoje é dia de encher os bolsos de moedinhas!",
"Da sua fazenda pra minha banca, não tem coisa melhor!",
"Já comeu hoje? Não adianta cuidar da fazenda e esquecer de você!",
"Devagar se vai longe, meu bem. Até a maior árvore já foi uma sementinha.",
"Não esqueça de descansar. Amanhã a terra ainda estará lá!",
"Guarde umas moedinhas, nunca se sabe quando vai precisar.",
"Tudo que a gente planta com amor cresce mais bonito!",
"Se trouxer mais um nabo, vou ter que aprender umas receitas novas!",
"O Gilson passou por aqui hoje... Ô homem que gosta de conversar!",
"Pode vender tranquilo, que eu não conto pra ninguém quanto você ganhou!",
"Fofoca eu não faço, meu bem. Só repasso as notícias da feira!",
"Se a vida te der limões, traz pra mim que eu compro!",
"Você viu a Princesa por aí? Essa cachorrinha some toda hora!!"
]
export function sortearCida(ultimo = -1, random = Math.random()) {
  const n = Math.floor(random * (falas.length - Number(ultimo >= 0)))
  return ultimo >= 0 && n >= ultimo ? n+1 : n
}
export function falaCida(i:number) {
  const j = i % 7
  return {texto:falas[i], imagem:'/cida/poses'+(1+Math.floor(i/7))+'.png',
    coluna:j%4, linha:Math.floor(j/4)}
}
