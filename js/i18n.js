// 20言語。1つ目は言語の名前、そのあとの並び順は KEYS と同じ。{n}=段 {t}=時間、| は言い回しの区切り。
export const KEYS = ['title', 'start', 'howto', 'back', 'loading', 'safe', 'goal', 'cUp', 'cDown', 'cHold', 'cTop', 'tip1', 'tip2', 'tip3', 'say1', 'say2', 'say3', 'realize', 'done', 'doneSub', 'half', 'halfSub', 'fell', 'fellSub', 'levels', 'time', 'again', 'share', 'home', 'copied', 'shDone', 'shHalf', 'shFell', 'sound', 'next', 'cSide', 'tip4', 'tip5', 'tip6', 'cue', 'sneeze', 'all', 'daily', 'dailyDone', 'splash', 'tip7', 'tip8', 'endless', 'record', 'best', 'shEnd', 'tip9', 'mates', 'newMate', 'mBase', 'mFish', 'mBaker', 'mTwins', 'tip10', 'pause', 'resume', 'offer', 'watch', 'giveUp', 'redo', 'privacy', 'adSet'];

const L = {
ja: ['日本語',
  '人間タワー', // title
  'はじめる', // start
  '遊び方', // howto
  'もどる', // back
  '準備中…', // loading
  '絶対にまねをしないでください。', // safe
  '人の肩をつかんで登り、頂上で手を挙げ、崩れる前に地面まで降りよう。', // goal
  '1段登る', // cUp
  '1段降りる', // cDown
  'しがみついて揺れに耐える', // cHold
  '手を挙げる', // cTop
  '揺れが大きい時に動くと、もっと揺れる。小さくなるのを待とう。', // tip1
  'でも、待つほど下の人は疲れていく。', // tip2
  'しがみつくと揺れは早くおさまるが、下の人は早く疲れる。', // tip3
  'まだいける！|まかせろ！', // say1
  'うっ……|そろそろ……', // say2
  '早く……！|もうだめ……！', // say3
  '……まだ、降りなきゃ。', // realize
  '完成！', // done
  '登って、降りきった！', // doneSub
  '登りきった！', // half
  'でも、降りる途中で崩れた', // halfSub
  'もう一度！', // fell
  'みんな無事。受け止めてもらった', // fellSub
  '段', // levels
  '時間', // time
  'もう一回', // again
  'シェア', // share
  'タイトルへ', // home
  'コピーしました', // copied
  '人間タワー、{n}段を登って降りきった！タイムは{t}。', // shDone
  '人間タワーの頂上で手を挙げた！でも、降りる途中で崩れた……。', // shHalf
  '人間タワー、{n}段目で崩れた……。次こそ頂上へ！', // shFell
  '音', // sound
  '次の塔へ', // next
  'となりの人の肩へ移る', // cSide
  '疲れて震えている人の肩をつかむと、大きく揺れる。元気な人の肩をえらぼう。', // tip4
  '白い帽子のパン屋が鼻をむずむずさせたら、もうすぐくしゃみ。しがみついて耐えよう。', // tip5
  '紺のしま服の漁師は疲れにくい。黄緑の服の新人はすぐ震える。赤い服の双子は、いっしょに震える。', // tip6
  'ハ……ハ……', // cue
  'ハックション！', // sneeze
  'すべての塔を完成させた！', // all
  '今日の塔', // daily
  '今日の挑戦はここまで。また明日！', // dailyDone
  'わっ、水だ！', // splash
  '水が飛んでくる塔もある。となりの肩へ移るか、しがみついてしのごう。濡れると、しばらくすべりやすい。', // tip7
  '今日の塔は、世界中のみんなが同じ塔。挑戦できるのは1日1回。', // tip8
  'どこまでも', // endless
  '新記録！', // record
  '最高記録', // best
  '人間タワー「どこまでも」で{n}段まで登った！', // shEnd
  '「どこまでも」は、塔が上へ伸び続ける。10段ごとの歓声で、みんな少し元気になる。', // tip9
  '仲間', // mates
  '新しい仲間', // newMate
  '力持ち', // mBase
  '漁師', // mFish
  'パン屋', // mBaker
  '双子', // mTwins
  '塔を完成させるたびに、仲間が1人加わる。仲間が増えるほど、土台がにぎやかになり、「どこまでも」でもっと高く登れる。', // tip10
  'ひと休み', // pause
  'つづける', // resume
  'もう一度、組み直す？', // offer
  '広告を見て、崩れる前に戻る', // watch
  'このまま終わる', // giveUp
  '組み直し {n}回', // redo
  'プライバシーポリシー', // privacy
  '広告の設定', // adSet
],
en: ['English',
  'Human Tower', // title
  'Start', // start
  'How to play', // howto
  'Back', // back
  'Getting ready…', // loading
  'Never try this in real life.', // safe
  'Climb people by their shoulders, raise your hand at the top, then get back to the ground before it all falls.', // goal
  'Climb one level', // cUp
  'Go down one level', // cDown
  'Cling on and ride out the sway', // cHold
  'Raise your hand', // cTop
  'Moving while the tower sways makes it sway even more. Wait for a calm moment.', // tip1
  'But the longer you wait, the more tired the people below get.', // tip2
  'Clinging settles the sway faster, but tires the people below faster too.', // tip3
  'We’ve got this!|I’m fine!', // say1
  'Ngh…|Any time now…', // say2
  'Hurry…!|Can’t hold on…!', // say3
  '…I still have to get down.', // realize
  'Complete!', // done
  'All the way up, and all the way down!', // doneSub
  'You reached the top!', // half
  '…but it fell on the way down', // halfSub
  'Try again!', // fell
  'Everyone’s safe. They caught you', // fellSub
  'Levels', // levels
  'Time', // time
  'Play again', // again
  'Share', // share
  'Title screen', // home
  'Copied', // copied
  'I climbed a {n}-level human tower and got back down in {t}!', // shDone
  'I raised my hand at the top of the human tower… then it fell on the way down!', // shHalf
  'My human tower fell at level {n}. Next time, the top!', // shFell
  'Sound', // sound
  'Next tower', // next
  'Move to the next person’s shoulders', // cSide
  'Grabbing someone tired and shaking makes the tower sway a lot. Choose someone who still has strength.', // tip4
  'When the baker in the white cap wrinkles their nose, a sneeze is coming. Cling on!', // tip5
  'The fisher in navy stripes hardly tires. The rookie in lime green shakes early. The twins in red shake together.', // tip6
  'Ah… ah…', // cue
  'ACHOO!', // sneeze
  'You completed every tower!', // all
  'Today’s tower', // daily
  'That’s it for today. See you tomorrow!', // dailyDone
  'Whoa, water!', // splash
  'At some towers, water comes flying. Move to the next shoulders or cling on. Once wet, you slip for a while.', // tip7
  'Everyone in the world gets the same tower today. One try per day.', // tip8
  'Endless', // endless
  'New record!', // record
  'Best', // best
  'I climbed {n} levels up the endless human tower!', // shEnd
  'In Endless, the tower keeps growing. A cheer every 10 levels gives everyone a little strength back.', // tip9
  'Friends', // mates
  'New friend', // newMate
  'Strong one', // mBase
  'Fisher', // mFish
  'Baker', // mBaker
  'Twins', // mTwins
  'Each time you complete a tower, a friend joins. The more friends you have, the livelier the base and the higher you can climb in Endless.', // tip10
  'Paused', // pause
  'Continue', // resume
  'Rebuild the tower?', // offer
  'Watch an ad to go back before the fall', // watch
  'End here', // giveUp
  'Rebuilds: {n}', // redo
  'Privacy policy', // privacy
  'Ad settings', // adSet
],
es: ['Español',
  'Torre Humana', // title
  'Empezar', // start
  'Cómo se juega', // howto
  'Volver', // back
  'Preparando…', // loading
  'No lo intentes nunca en la vida real.', // safe
  'Trepa agarrándote a los hombros, levanta la mano en la cima y baja al suelo antes de que todo se caiga.', // goal
  'Subir un piso', // cUp
  'Bajar un piso', // cDown
  'Agarrarte fuerte y aguantar el vaivén', // cHold
  'Levantar la mano', // cTop
  'Si te mueves cuando la torre se balancea, se balancea aún más. Espera a que se calme.', // tip1
  'Pero cuanto más esperas, más se cansan los de abajo.', // tip2
  'Agarrarte calma antes el vaivén, pero también cansa antes a los de abajo.', // tip3
  '¡Aguantamos!|¡Yo puedo!', // say1
  'Uf…|Ve acabando…', // say2
  '¡Rápido…!|¡No puedo más…!', // say3
  '…Todavía tengo que bajar.', // realize
  '¡Completada!', // done
  '¡Has subido y has bajado!', // doneSub
  '¡Llegaste a la cima!', // half
  '…pero se cayó durante la bajada', // halfSub
  '¡Otra vez!', // fell
  'Todos están bien. Te han recogido', // fellSub
  'Pisos', // levels
  'Tiempo', // time
  'Jugar otra vez', // again
  'Compartir', // share
  'Inicio', // home
  'Copiado', // copied
  '¡Subí una torre humana de {n} pisos y bajé en {t}!', // shDone
  'Levanté la mano en la cima de la torre humana… ¡y se cayó cuando bajaba!', // shHalf
  'Mi torre humana se cayó en el piso {n}. ¡La próxima, hasta la cima!', // shFell
  'Sonido', // sound
  'Siguiente torre', // next
  'Pasar a los hombros de al lado', // cSide
  'Si te agarras a alguien cansado que tiembla, la torre se balancea mucho. Elige a alguien con fuerzas.', // tip4
  'Si quien lleva el gorro blanco de panadero arruga la nariz, viene un estornudo. ¡Agárrate fuerte!', // tip5
  'Quien pesca, de rayas azul marino, casi no se cansa. Quien es novato, de verde lima, tiembla pronto. Los gemelos de rojo tiemblan a la vez.', // tip6
  'Ah… ah…', // cue
  '¡ACHÍS!', // sneeze
  '¡Has completado todas las torres!', // all
  'Torre de hoy', // daily
  'Eso es todo por hoy. ¡Hasta mañana!', // dailyDone
  '¡Agua!', // splash
  'En algunas torres te lanzan agua. Pasa a los hombros de al lado o agárrate fuerte. Si te mojas, resbalas un rato.', // tip7
  'Hoy todo el mundo tiene la misma torre. Un intento al día.', // tip8
  'Sin fin', // endless
  '¡Nuevo récord!', // record
  'Mejor marca', // best
  '¡Subí {n} pisos de la torre humana sin fin!', // shEnd
  'En Sin fin, la torre no deja de crecer. Cada 10 pisos, los vítores devuelven algo de fuerza a todos.', // tip9
  'Amistades', // mates
  'Se une', // newMate
  'Forzudo', // mBase
  'Pescador', // mFish
  'Panadero', // mBaker
  'Gemelos', // mTwins
  'Cada vez que completas una torre, alguien se une. Cuanta más gente, más animada la base y más alto llegas en Sin fin.', // tip10
  'En pausa', // pause
  'Continuar', // resume
  '¿Levantar otra vez la torre?', // offer
  'Ver un anuncio y volver a antes de la caída', // watch
  'Terminar aquí', // giveUp
  'Reconstrucciones: {n}', // redo
  'Política de privacidad', // privacy
  'Ajustes de anuncios', // adSet
],
pt: ['Português',
  'Torre Humana', // title
  'Começar', // start
  'Como jogar', // howto
  'Voltar', // back
  'Preparando…', // loading
  'Nunca tente isto na vida real.', // safe
  'Suba agarrando os ombros das pessoas, levante a mão no topo e volte ao chão antes que tudo caia.', // goal
  'Subir um andar', // cUp
  'Descer um andar', // cDown
  'Agarrar-se e aguentar o balanço', // cHold
  'Levantar a mão', // cTop
  'Mover-se enquanto a torre balança faz com que ela balance ainda mais. Espere acalmar.', // tip1
  'Mas quanto mais você espera, mais cansado fica quem está embaixo.', // tip2
  'Agarrar-se acalma o balanço mais rápido, mas também cansa mais rápido quem está embaixo.', // tip3
  'A gente aguenta!|Deixa comigo!', // say1
  'Uf…|Anda logo…', // say2
  'Rápido…!|Não aguento mais…!', // say3
  '…Ainda preciso descer.', // realize
  'Completa!', // done
  'Subiu tudo e desceu tudo!', // doneSub
  'Você chegou ao topo!', // half
  '…mas ela caiu na descida', // halfSub
  'De novo!', // fell
  'Todos estão bem. Eles seguraram você', // fellSub
  'Andares', // levels
  'Tempo', // time
  'Jogar de novo', // again
  'Compartilhar', // share
  'Início', // home
  'Copiado', // copied
  'Subi uma torre humana de {n} andares e desci em {t}!', // shDone
  'Levantei a mão no topo da torre humana… e ela caiu na descida!', // shHalf
  'Minha torre humana caiu no andar {n}. Na próxima, chego ao topo!', // shFell
  'Som', // sound
  'Próxima torre', // next
  'Passar para os ombros ao lado', // cSide
  'Agarrar alguém cansado e tremendo faz a torre balançar muito. Escolha quem ainda tem força.', // tip4
  'Quando o padeiro de gorro branco franzir o nariz, vem um espirro. Agarre-se!', // tip5
  'O pescador de listras azul-marinho quase não se cansa. O novato de verde-limão treme cedo. Os gêmeos de vermelho tremem juntos.', // tip6
  'Ah… ah…', // cue
  'ATCHIM!', // sneeze
  'Você completou todas as torres!', // all
  'Torre de hoje', // daily
  'Por hoje é só. Até amanhã!', // dailyDone
  'Água!', // splash
  'Em algumas torres jogam água. Passe para os ombros ao lado ou agarre-se. Molhado, você escorrega por um tempo.', // tip7
  'Hoje o mundo todo tem a mesma torre. Uma tentativa por dia.', // tip8
  'Sem fim', // endless
  'Novo recorde!', // record
  'Recorde', // best
  'Subi {n} andares da torre humana sem fim!', // shEnd
  'No Sem fim, a torre não para de crescer. A cada 10 andares, os aplausos devolvem um pouco de força a todos.', // tip9
  'Amigos', // mates
  'Novo amigo', // newMate
  'Fortão', // mBase
  'Pescador', // mFish
  'Padeiro', // mBaker
  'Gêmeos', // mTwins
  'A cada torre completa, um amigo se junta. Com mais amigos, a base fica mais animada e você sobe mais alto no Sem fim.', // tip10
  'Em pausa', // pause
  'Continuar', // resume
  'Reerguer a torre?', // offer
  'Ver um anúncio e voltar para antes da queda', // watch
  'Terminar aqui', // giveUp
  'Reconstruções: {n}', // redo
  'Política de privacidade', // privacy
  'Configurações de anúncios', // adSet
],
de: ['Deutsch',
  'Menschenturm', // title
  'Start', // start
  'Anleitung', // howto
  'Zurück', // back
  'Gleich geht’s los…', // loading
  'Niemals in echt nachmachen.', // safe
  'Klettere an den Schultern hoch, hebe oben die Hand und komm wieder herunter, bevor alles einstürzt.', // goal
  'Eine Stufe hoch', // cUp
  'Eine Stufe runter', // cDown
  'Festklammern und das Schwanken aushalten', // cHold
  'Hand heben', // cTop
  'Wer sich bewegt, während der Turm schwankt, bringt ihn noch mehr ins Schwanken. Warte auf einen ruhigen Moment.', // tip1
  'Aber je länger du wartest, desto müder werden die Leute unten.', // tip2
  'Festklammern beruhigt den Turm schneller, macht die Leute unten aber auch schneller müde.', // tip3
  'Wir schaffen das!|Geht noch!', // say1
  'Uff…|Mach langsam hin…', // say2
  'Schnell…!|Ich kann nicht mehr…!', // say3
  '…Ich muss ja noch runter.', // realize
  'Geschafft!', // done
  'Ganz hoch und wieder ganz runter!', // doneSub
  'Du warst ganz oben!', // half
  '…aber beim Abstieg ist er eingestürzt', // halfSub
  'Noch einmal!', // fell
  'Allen geht es gut. Du wurdest aufgefangen', // fellSub
  'Stufen', // levels
  'Zeit', // time
  'Nochmal spielen', // again
  'Teilen', // share
  'Startseite', // home
  'Kopiert', // copied
  'Ich bin einen Menschenturm mit {n} Stufen hoch- und in {t} wieder runtergeklettert!', // shDone
  'Ich habe oben auf dem Menschenturm die Hand gehoben… und beim Abstieg ist er eingestürzt!', // shHalf
  'Mein Menschenturm ist auf Stufe {n} eingestürzt. Nächstes Mal bis ganz nach oben!', // shFell
  'Ton', // sound
  'Nächster Turm', // next
  'Zu den Schultern nebenan wechseln', // cSide
  'Wer sich an müden, zitternden Leuten festhält, bringt den Turm stark ins Schwanken. Wähle jemanden mit Kraft.', // tip4
  'Rümpft der Bäcker mit der weißen Mütze die Nase, kommt gleich ein Niesen. Festklammern!', // tip5
  'Der Fischer mit den dunkelblauen Streifen wird kaum müde. Der Neuling in Hellgrün zittert früh. Die Zwillinge in Rot zittern gemeinsam.', // tip6
  'Ha… ha…', // cue
  'HATSCHI!', // sneeze
  'Du hast alle Türme geschafft!', // all
  'Turm des Tages', // daily
  'Das war’s für heute. Bis morgen!', // dailyDone
  'Achtung, Wasser!', // splash
  'Bei manchen Türmen kommt Wasser geflogen. Wechsle zu den Schultern nebenan oder klammere dich fest. Wer nass ist, rutscht eine Weile.', // tip7
  'Alle auf der Welt haben heute denselben Turm. Ein Versuch pro Tag.', // tip8
  'Endlos', // endless
  'Neuer Rekord!', // record
  'Rekord', // best
  'Ich bin im endlosen Menschenturm {n} Stufen hochgeklettert!', // shEnd
  'Im Modus Endlos wächst der Turm immer weiter. Alle 10 Stufen gibt der Jubel allen etwas Kraft zurück.', // tip9
  'Freunde', // mates
  'Neu dabei', // newMate
  'Kraftprotz', // mBase
  'Fischer', // mFish
  'Bäcker', // mBaker
  'Zwillinge', // mTwins
  'Für jeden geschafften Turm kommt jemand dazu. Je mehr Freunde, desto mehr los ist unten und desto höher kommst du im Modus Endlos.', // tip10
  'Pause', // pause
  'Weiter', // resume
  'Den Turm neu aufbauen?', // offer
  'Werbung ansehen und vor den Einsturz zurückkehren', // watch
  'Hier beenden', // giveUp
  'Neu aufgebaut: {n}', // redo
  'Datenschutz', // privacy
  'Werbeeinstellungen', // adSet
],
fr: ['Français',
  'Tour Humaine', // title
  'Commencer', // start
  'Comment jouer', // howto
  'Retour', // back
  'Préparation…', // loading
  'N’essayez jamais cela en vrai.', // safe
  'Grimpez en vous agrippant aux épaules, levez la main au sommet, puis redescendez avant que tout ne s’écroule.', // goal
  'Monter d’un étage', // cUp
  'Descendre d’un étage', // cDown
  'S’agripper et résister au balancement', // cHold
  'Lever la main', // cTop
  'Bouger quand la tour se balance la fait se balancer encore plus. Attendez une accalmie.', // tip1
  'Mais plus vous attendez, plus ceux d’en bas se fatiguent.', // tip2
  'S’agripper calme la tour plus vite, mais fatigue aussi plus vite ceux d’en bas.', // tip3
  'On tient bon !|Ça va !', // say1
  'Ouf…|Faudrait y aller…', // say2
  'Vite… !|Je n’en peux plus… !', // say3
  '…Il faut encore redescendre.', // realize
  'Réussi !', // done
  'Monté tout en haut, redescendu jusqu’en bas !', // doneSub
  'Sommet atteint !', // half
  '…mais elle s’est écroulée à la descente', // halfSub
  'On recommence !', // fell
  'Tout le monde va bien. On vous a rattrapé', // fellSub
  'Étages', // levels
  'Temps', // time
  'Rejouer', // again
  'Partager', // share
  'Accueil', // home
  'Copié', // copied
  'J’ai grimpé une tour humaine de {n} étages et je suis redescendu en {t} !', // shDone
  'J’ai levé la main au sommet de la tour humaine… et elle s’est écroulée à la descente !', // shHalf
  'Ma tour humaine s’est écroulée à l’étage {n}. La prochaine fois, le sommet !', // shFell
  'Son', // sound
  'Tour suivante', // next
  'Passer aux épaules d’à côté', // cSide
  'S’agripper à quelqu’un de fatigué qui tremble fait beaucoup balancer la tour. Choisissez quelqu’un en forme.', // tip4
  'Quand le boulanger au bonnet blanc plisse le nez, il va éternuer. Agrippez-vous !', // tip5
  'Le pêcheur à rayures bleu marine ne fatigue presque pas. Le débutant en vert citron tremble vite. Les jumeaux en rouge tremblent ensemble.', // tip6
  'Ah… ah…', // cue
  'ATCHOUM !', // sneeze
  'Vous avez terminé toutes les tours !', // all
  'Tour du jour', // daily
  'C’est tout pour aujourd’hui. À demain !', // dailyDone
  'Oh, de l’eau !', // splash
  'À certaines tours, on lance de l’eau. Passez aux épaules d’à côté ou agrippez-vous. Une fois mouillé, ça glisse un moment.', // tip7
  'Aujourd’hui, tout le monde a la même tour. Un essai par jour.', // tip8
  'Sans fin', // endless
  'Nouveau record !', // record
  'Record', // best
  'J’ai grimpé {n} étages de la tour humaine sans fin !', // shEnd
  'En mode Sans fin, la tour grandit toujours. Tous les 10 étages, les acclamations redonnent un peu de force à tous.', // tip9
  'Amis', // mates
  'Nouvel ami', // newMate
  'Costaud', // mBase
  'Pêcheur', // mFish
  'Boulanger', // mBaker
  'Jumeaux', // mTwins
  'À chaque tour terminée, un ami vous rejoint. Plus vous avez d’amis, plus la base est animée et plus vous montez haut en mode Sans fin.', // tip10
  'Pause', // pause
  'Continuer', // resume
  'Remonter la tour ?', // offer
  'Regarder une pub et revenir avant la chute', // watch
  'Terminer ici', // giveUp
  'Tours remontées : {n}', // redo
  'Confidentialité', // privacy
  'Réglages des pubs', // adSet
],
it: ['Italiano',
  'Torre Umana', // title
  'Inizia', // start
  'Come si gioca', // howto
  'Indietro', // back
  'Un attimo…', // loading
  'Non provarci mai nella realtà.', // safe
  'Sali aggrappandoti alle spalle, alza la mano in cima e torna a terra prima che crolli tutto.', // goal
  'Sali di un piano', // cUp
  'Scendi di un piano', // cDown
  'Aggrappati e resisti all’oscillazione', // cHold
  'Alza la mano', // cTop
  'Se ti muovi mentre la torre oscilla, oscillerà ancora di più. Aspetta che si calmi.', // tip1
  'Ma più aspetti, più si stanca chi sta sotto.', // tip2
  'Aggrapparsi calma prima la torre, ma stanca anche prima chi sta sotto.', // tip3
  'Ce la facciamo!|Ci sono!', // say1
  'Uff…|Sbrigati…', // say2
  'Presto…!|Non ce la faccio più…!', // say3
  '…Devo ancora scendere.', // realize
  'Completata!', // done
  'Fino in cima e di nuovo giù!', // doneSub
  'Sei arrivato in cima!', // half
  '…ma è crollata durante la discesa', // halfSub
  'Riprova!', // fell
  'Tutti sani e salvi. Ti hanno preso al volo', // fellSub
  'Piani', // levels
  'Tempo', // time
  'Gioca ancora', // again
  'Condividi', // share
  'Inizio', // home
  'Copiato', // copied
  'Ho scalato una torre umana di {n} piani e sono sceso in {t}!', // shDone
  'Ho alzato la mano in cima alla torre umana… ed è crollata durante la discesa!', // shHalf
  'La mia torre umana è crollata al piano {n}. La prossima volta arrivo in cima!', // shFell
  'Audio', // sound
  'Prossima torre', // next
  'Passa alle spalle accanto', // cSide
  'Aggrapparsi a chi è stanco e trema fa oscillare molto la torre. Scegli chi ha ancora forza.', // tip4
  'Quando il fornaio col berretto bianco arriccia il naso, sta per starnutire. Tieniti forte!', // tip5
  'Il pescatore a righe blu si stanca pochissimo. Il novellino in verde lime trema presto. I gemelli in rosso tremano insieme.', // tip6
  'Ah… ah…', // cue
  'ETCIÙ!', // sneeze
  'Hai completato tutte le torri!', // all
  'Torre di oggi', // daily
  'Per oggi è tutto. A domani!', // dailyDone
  'Oh, acqua!', // splash
  'In alcune torri arriva dell’acqua. Passa alle spalle accanto o tieniti forte. Da bagnato si scivola per un po’.', // tip7
  'Oggi tutto il mondo ha la stessa torre. Un tentativo al giorno.', // tip8
  'Senza fine', // endless
  'Nuovo record!', // record
  'Record', // best
  'Ho scalato {n} piani della torre umana senza fine!', // shEnd
  'In Senza fine la torre continua a crescere. Ogni 10 piani gli applausi ridanno un po’ di forza a tutti.', // tip9
  'Amici', // mates
  'Nuovo amico', // newMate
  'Forzuto', // mBase
  'Pescatore', // mFish
  'Fornaio', // mBaker
  'Gemelli', // mTwins
  'Per ogni torre completata si unisce un amico. Più amici hai, più la base è vivace e più in alto arrivi in Senza fine.', // tip10
  'In pausa', // pause
  'Continua', // resume
  'Ricostruire la torre?', // offer
  'Guarda una pubblicità e torna a prima del crollo', // watch
  'Finisci qui', // giveUp
  'Ricostruzioni: {n}', // redo
  'Informativa sulla privacy', // privacy
  'Impostazioni annunci', // adSet
],
ko: ['한국어',
  '인간 탑 오르기', // title
  '시작', // start
  '게임 방법', // howto
  '뒤로', // back
  '준비 중…', // loading
  '절대 따라 하지 마세요.', // safe
  '사람들의 어깨를 잡고 올라가 꼭대기에서 손을 들고, 무너지기 전에 땅까지 내려오세요.', // goal
  '한 단 올라가기', // cUp
  '한 단 내려가기', // cDown
  '매달려 흔들림 버티기', // cHold
  '손 들기', // cTop
  '크게 흔들릴 때 움직이면 더 크게 흔들려요. 잦아들 때를 기다리세요.', // tip1
  '하지만 기다릴수록 아래 사람들은 지쳐 가요.', // tip2
  '매달리면 흔들림이 빨리 잦아들지만, 아래 사람들도 빨리 지쳐요.', // tip3
  '아직 괜찮아!|맡겨 둬!', // say1
  '으윽…|슬슬…', // say2
  '빨리…!|더는 못 버텨…!', // say3
  '…아직 내려가야 하는구나.', // realize
  '완성!', // done
  '끝까지 올라갔다가 무사히 내려왔어요!', // doneSub
  '꼭대기 도착!', // half
  '하지만 내려오다 무너졌어요', // halfSub
  '다시 한번!', // fell
  '모두 무사해요. 밑에서 받아 줬어요', // fellSub
  '단', // levels
  '시간', // time
  '다시 하기', // again
  '공유', // share
  '처음으로', // home
  '복사했어요', // copied
  '{n}단 인간 탑을 올랐다가 내려오기까지 성공! 기록은 {t}.', // shDone
  '인간 탑 꼭대기에서 손을 들었다! 그런데 내려오다 무너졌다…', // shHalf
  '인간 탑이 {n}단에서 무너졌다… 다음엔 꼭대기까지!', // shFell
  '소리', // sound
  '다음 탑으로', // next
  '옆 사람 어깨로 옮기기', // cSide
  '지쳐서 떠는 사람의 어깨를 잡으면 크게 흔들려요. 힘이 남은 사람을 고르세요.', // tip4
  '하얀 모자를 쓴 제빵사가 코를 찡긋하면 곧 재채기가 나와요. 꼭 매달려 버티세요!', // tip5
  '남색 줄무늬 어부는 잘 지치지 않아요. 연두색 옷의 신입은 금방 떨어요. 빨간 옷의 쌍둥이는 함께 떨어요.', // tip6
  '에… 에…', // cue
  '에취!', // sneeze
  '모든 탑을 완성했어요!', // all
  '오늘의 탑', // daily
  '오늘 도전은 여기까지. 내일 또 만나요!', // dailyDone
  '앗, 물이다!', // splash
  '물이 날아오는 탑도 있어요. 옆 사람 어깨로 옮기거나 꼭 매달리세요. 젖으면 한동안 미끄러워요.', // tip7
  '오늘의 탑은 전 세계 모두에게 같은 탑이에요. 도전은 하루 한 번.', // tip8
  '끝없이', // endless
  '신기록!', // record
  '최고 기록', // best
  '끝없는 인간 탑을 {n}단까지 올랐다!', // shEnd
  '「끝없이」에서는 탑이 계속 자라요. 10단마다 환호를 받아 모두 조금씩 기운을 되찾아요.', // tip9
  '동료', // mates
  '새 동료', // newMate
  '장사', // mBase
  '어부', // mFish
  '제빵사', // mBaker
  '쌍둥이', // mTwins
  '탑을 완성할 때마다 동료가 한 명 늘어요. 동료가 많을수록 바닥이 북적이고 「끝없이」에서 더 높이 오를 수 있어요.', // tip10
  '잠시 휴식', // pause
  '계속하기', // resume
  '탑을 다시 쌓을까요?', // offer
  '광고를 보고 무너지기 전으로 돌아가기', // watch
  '여기서 끝내기', // giveUp
  '다시 쌓기 {n}회', // redo
  '개인정보처리방침', // privacy
  '광고 설정', // adSet
],
'zh-Hant': ['繁體中文',
  '攀登人塔', // title
  '開始', // start
  '玩法說明', // howto
  '返回', // back
  '準備中…', // loading
  '請絕對不要模仿。', // safe
  '抓著人們的肩膀往上爬，在塔頂舉起手，並在倒塌之前回到地面。', // goal
  '往上爬一層', // cUp
  '往下爬一層', // cDown
  '緊緊抱住，撐過搖晃', // cHold
  '舉手', // cTop
  '搖晃很大時移動，會晃得更厲害。等它平穩一點再動。', // tip1
  '但等得越久，下面的人就越累。', // tip2
  '緊抱能讓搖晃更快平息，但下面的人也會更快疲累。', // tip3
  '還撐得住！|交給我！', // say1
  '嗚……|差不多了吧……', // say2
  '快點……！|撐不住了……！', // say3
  '……還得爬下去呢。', // realize
  '完成！', // done
  '爬上塔頂，也平安下來了！', // doneSub
  '登頂成功！', // half
  '但在下來的途中倒塌了', // halfSub
  '再來一次！', // fell
  '大家都平安，有人接住了你', // fellSub
  '層', // levels
  '時間', // time
  '再玩一次', // again
  '分享', // share
  '回標題', // home
  '已複製', // copied
  '我爬上{n}層人塔並平安回到地面！時間：{t}。', // shDone
  '我在人塔頂端舉起了手！但下來的途中倒塌了……', // shHalf
  '人塔在第{n}層倒塌了……下次一定要登頂！', // shFell
  '聲音', // sound
  '下一座塔', // next
  '移到旁邊的人的肩膀', // cSide
  '抓住疲累發抖的人，塔會晃得很厲害。選還有力氣的人吧。', // tip4
  '戴白帽的麵包師傅皺鼻子時，就快打噴嚏了。緊緊抱住撐過去！', // tip5
  '穿深藍條紋的漁夫不容易累。穿黃綠色的新手很快就發抖。穿紅色的雙胞胎會一起發抖。', // tip6
  '哈……哈……', // cue
  '哈啾！', // sneeze
  '所有的塔都完成了！', // all
  '今日之塔', // daily
  '今天的挑戰到此為止。明天見！', // dailyDone
  '哇，有水！', // splash
  '有些塔會有水飛過來。移到旁邊的肩膀，或緊緊抱住。弄濕後會滑一陣子。', // tip7
  '今日之塔全世界都一樣。每天只能挑戰一次。', // tip8
  '無限攀登', // endless
  '新紀錄！', // record
  '最佳紀錄', // best
  '我在無限人塔爬到了第{n}層！', // shEnd
  '「無限攀登」的塔會一直長高。每10層響起歡呼，大家就恢復一點力氣。', // tip9
  '夥伴', // mates
  '新夥伴', // newMate
  '大力士', // mBase
  '漁夫', // mFish
  '麵包師傅', // mBaker
  '雙胞胎', // mTwins
  '每完成一座塔，就有一位夥伴加入。夥伴越多，底座越熱鬧，在「無限攀登」也能爬得越高。', // tip10
  '暫停', // pause
  '繼續', // resume
  '要重新疊好塔嗎？', // offer
  '看廣告，回到倒塌之前', // watch
  '到此結束', // giveUp
  '重新疊塔 {n} 次', // redo
  '隱私權政策', // privacy
  '廣告設定', // adSet
],
id: ['Bahasa Indonesia',
  'Menara Manusia', // title
  'Mulai', // start
  'Cara bermain', // howto
  'Kembali', // back
  'Menyiapkan…', // loading
  'Jangan pernah menirunya di dunia nyata.', // safe
  'Panjat dengan berpegangan pada bahu orang, angkat tangan di puncak, lalu turun ke tanah sebelum semuanya runtuh.', // goal
  'Naik satu tingkat', // cUp
  'Turun satu tingkat', // cDown
  'Berpegangan erat menahan goyangan', // cHold
  'Angkat tangan', // cTop
  'Bergerak saat menara bergoyang membuatnya makin bergoyang. Tunggu sampai tenang.', // tip1
  'Tapi makin lama menunggu, makin lelah orang di bawah.', // tip2
  'Berpegangan erat meredakan goyangan lebih cepat, tapi orang di bawah juga lebih cepat lelah.', // tip3
  'Masih kuat!|Serahkan padaku!', // say1
  'Ugh…|Ayo, dong…', // say2
  'Cepat…!|Sudah tidak kuat…!', // say3
  '…Masih harus turun.', // realize
  'Berhasil!', // done
  'Naik sampai puncak, turun sampai tanah!', // doneSub
  'Sampai di puncak!', // half
  '…tapi runtuh saat turun', // halfSub
  'Coba lagi!', // fell
  'Semua selamat. Kamu ditangkap mereka', // fellSub
  'Tingkat', // levels
  'Waktu', // time
  'Main lagi', // again
  'Bagikan', // share
  'Halaman awal', // home
  'Disalin', // copied
  'Aku memanjat menara manusia {n} tingkat dan turun lagi dalam {t}!', // shDone
  'Aku mengangkat tangan di puncak menara manusia… lalu runtuh saat turun!', // shHalf
  'Menara manusiaku runtuh di tingkat {n}. Lain kali sampai puncak!', // shFell
  'Suara', // sound
  'Menara berikutnya', // next
  'Pindah ke bahu orang di sebelah', // cSide
  'Memegang orang yang lelah dan gemetar membuat menara sangat goyang. Pilih yang masih kuat.', // tip4
  'Kalau tukang roti bertopi putih mengernyitkan hidung, sebentar lagi ia bersin. Berpegangan erat!', // tip5
  'Nelayan bergaris biru tua jarang lelah. Si pemula berbaju hijau limau cepat gemetar. Si kembar berbaju merah gemetar bersama.', // tip6
  'Ha… ha…', // cue
  'HACIH!', // sneeze
  'Semua menara selesai!', // all
  'Menara hari ini', // daily
  'Cukup untuk hari ini. Sampai besok!', // dailyDone
  'Wah, air!', // splash
  'Di beberapa menara, air akan disiramkan. Pindah ke bahu sebelah atau berpegangan erat. Kalau basah, licin untuk sementara.', // tip7
  'Hari ini semua orang di dunia mendapat menara yang sama. Satu kali coba per hari.', // tip8
  'Tanpa akhir', // endless
  'Rekor baru!', // record
  'Rekor', // best
  'Aku memanjat {n} tingkat menara manusia tanpa akhir!', // shEnd
  'Di Tanpa akhir, menara terus bertambah tinggi. Setiap 10 tingkat, sorakan memulihkan sedikit tenaga semua orang.', // tip9
  'Teman', // mates
  'Teman baru', // newMate
  'Si kuat', // mBase
  'Nelayan', // mFish
  'Tukang roti', // mBaker
  'Si kembar', // mTwins
  'Setiap menara yang selesai menambah satu teman. Makin banyak teman, makin ramai bagian bawah dan makin tinggi kamu bisa naik di Tanpa akhir.', // tip10
  'Jeda', // pause
  'Lanjutkan', // resume
  'Susun menara lagi?', // offer
  'Tonton iklan untuk kembali ke sebelum runtuh', // watch
  'Akhiri di sini', // giveUp
  'Susun ulang: {n}', // redo
  'Kebijakan privasi', // privacy
  'Setelan iklan', // adSet
],
ru: ['Русский',
  'Башня из людей', // title
  'Начать', // start
  'Как играть', // howto
  'Назад', // back
  'Подготовка…', // loading
  'Никогда не повторяйте это в жизни.', // safe
  'Взбирайтесь, держась за плечи, поднимите руку на вершине и спуститесь на землю, пока всё не рухнуло.', // goal
  'Вверх на ярус', // cUp
  'Вниз на ярус', // cDown
  'Вцепиться и переждать качку', // cHold
  'Поднять руку', // cTop
  'Если двигаться, когда башня качается, она раскачается ещё сильнее. Дождитесь затишья.', // tip1
  'Но чем дольше ждёте, тем сильнее устают люди внизу.', // tip2
  'Если вцепиться, качка стихнет быстрее, но и люди внизу быстрее устанут.', // tip3
  'Держимся!|Всё нормально!', // say1
  'Ух…|Давай уже…', // say2
  'Скорее…!|Больше не могу…!', // say3
  '…Ещё ведь спускаться.', // realize
  'Готово!', // done
  'До самого верха и обратно!', // doneSub
  'Вершина взята!', // half
  '…но на спуске башня рухнула', // halfSub
  'Ещё раз!', // fell
  'Все целы. Вас поймали', // fellSub
  'Ярусы', // levels
  'Время', // time
  'Ещё раз', // again
  'Поделиться', // share
  'В начало', // home
  'Скопировано', // copied
  'Башня из людей, ярусов: {n}. Подъём и спуск за {t}!', // shDone
  'Рука поднята на вершине башни из людей… но на спуске всё рухнуло!', // shHalf
  'Моя башня из людей рухнула на ярусе {n}. В следующий раз — до вершины!', // shFell
  'Звук', // sound
  'Следующая башня', // next
  'Перейти на плечи соседа', // cSide
  'Если схватиться за уставшего и дрожащего, башня сильно качнётся. Выбирай того, у кого есть силы.', // tip4
  'Если пекарь в белой шапке морщит нос, он сейчас чихнёт. Держись крепче!', // tip5
  'Рыбак в тёмно-синюю полоску почти не устаёт. Новичок в салатовом быстро начинает дрожать. Близнецы в красном дрожат вместе.', // tip6
  'А… а…', // cue
  'АПЧХИ!', // sneeze
  'Все башни построены!', // all
  'Башня дня', // daily
  'На сегодня всё. До завтра!', // dailyDone
  'Ой, вода!', // splash
  'У некоторых башен летит вода. Перейди на соседние плечи или держись крепче. Мокрые руки какое-то время скользят.', // tip7
  'Сегодня у всех в мире одна и та же башня. Одна попытка в день.', // tip8
  'Без конца', // endless
  'Новый рекорд!', // record
  'Рекорд', // best
  'Мой рекорд в бесконечной живой башне — уровень {n}!', // shEnd
  'В режиме «Без конца» башня всё растёт. Каждые 10 уровней крики толпы возвращают всем немного сил.', // tip9
  'Друзья', // mates
  'Новый друг', // newMate
  'Силач', // mBase
  'Рыбак', // mFish
  'Пекарь', // mBaker
  'Близнецы', // mTwins
  'За каждую пройденную башню приходит новый друг. Чем больше друзей, тем многолюднее внизу и тем выше заберёшься в режиме «Без конца».', // tip10
  'Пауза', // pause
  'Продолжить', // resume
  'Собрать башню заново?', // offer
  'Посмотреть рекламу и вернуться к моменту до падения', // watch
  'Закончить', // giveUp
  'Собрано заново: {n}', // redo
  'Конфиденциальность', // privacy
  'Настройки рекламы', // adSet
],
vi: ['Tiếng Việt',
  'Tháp Người', // title
  'Bắt đầu', // start
  'Cách chơi', // howto
  'Quay lại', // back
  'Đang chuẩn bị…', // loading
  'Tuyệt đối không bắt chước ngoài đời.', // safe
  'Bám vai mọi người để leo lên, giơ tay trên đỉnh rồi xuống đất trước khi tháp đổ.', // goal
  'Leo lên một tầng', // cUp
  'Xuống một tầng', // cDown
  'Bám chặt để chịu rung lắc', // cHold
  'Giơ tay', // cTop
  'Di chuyển khi tháp đang lắc sẽ làm nó lắc mạnh hơn. Hãy chờ lúc lắng xuống.', // tip1
  'Nhưng càng chờ lâu, người ở dưới càng mệt.', // tip2
  'Bám chặt giúp tháp bớt lắc nhanh hơn, nhưng người ở dưới cũng mệt nhanh hơn.', // tip3
  'Vẫn ổn!|Cứ để tôi!', // say1
  'Ư…|Nhanh lên nào…', // say2
  'Nhanh lên…!|Hết chịu nổi rồi…!', // say3
  '…Vẫn còn phải xuống nữa.', // realize
  'Hoàn thành!', // done
  'Leo tới đỉnh và xuống tận đất!', // doneSub
  'Đã lên tới đỉnh!', // half
  '…nhưng tháp đổ khi đang xuống', // halfSub
  'Thử lại nào!', // fell
  'Mọi người đều an toàn. Bạn đã được đỡ', // fellSub
  'Tầng', // levels
  'Thời gian', // time
  'Chơi lại', // again
  'Chia sẻ', // share
  'Trang đầu', // home
  'Đã sao chép', // copied
  'Tôi đã leo tháp người {n} tầng và xuống đất trong {t}!', // shDone
  'Tôi đã giơ tay trên đỉnh tháp người… rồi tháp đổ khi đang xuống!', // shHalf
  'Tháp người của tôi đổ ở tầng {n}. Lần sau sẽ lên tới đỉnh!', // shFell
  'Âm thanh', // sound
  'Tháp tiếp theo', // next
  'Chuyển sang vai người bên cạnh', // cSide
  'Bám vào người đang mệt và run sẽ làm tháp lắc mạnh. Hãy chọn người còn khỏe.', // tip4
  'Khi thợ bánh đội mũ trắng nhăn mũi, họ sắp hắt hơi. Bám thật chặt!', // tip5
  'Ngư dân áo sọc xanh đậm rất lâu mệt. Người mới áo xanh chanh run sớm. Cặp song sinh áo đỏ cùng run với nhau.', // tip6
  'Hắt… hắt…', // cue
  'HẮT XÌ!', // sneeze
  'Bạn đã hoàn thành mọi tòa tháp!', // all
  'Tháp hôm nay', // daily
  'Hôm nay đến đây thôi. Hẹn mai nhé!', // dailyDone
  'Ôi, nước!', // splash
  'Ở một số tháp, nước sẽ bay tới. Hãy sang vai bên cạnh hoặc bám thật chặt. Bị ướt thì sẽ trơn một lúc.', // tip7
  'Hôm nay cả thế giới có cùng một tòa tháp. Mỗi ngày chỉ thử một lần.', // tip8
  'Vô tận', // endless
  'Kỷ lục mới!', // record
  'Kỷ lục', // best
  'Tôi đã leo {n} tầng của tháp người vô tận!', // shEnd
  'Ở chế độ Vô tận, tháp cứ cao mãi. Cứ 10 tầng, tiếng reo hò giúp mọi người hồi lại chút sức.', // tip9
  'Bạn bè', // mates
  'Bạn mới', // newMate
  'Lực sĩ', // mBase
  'Ngư dân', // mFish
  'Thợ bánh', // mBaker
  'Song sinh', // mTwins
  'Mỗi lần hoàn thành một tháp, một người bạn sẽ tham gia. Càng nhiều bạn, chân tháp càng đông vui và bạn càng leo cao hơn ở Vô tận.', // tip10
  'Tạm dừng', // pause
  'Tiếp tục', // resume
  'Dựng lại tháp?', // offer
  'Xem quảng cáo để quay lại trước khi đổ', // watch
  'Kết thúc tại đây', // giveUp
  'Số lần dựng lại: {n}', // redo
  'Chính sách quyền riêng tư', // privacy
  'Cài đặt quảng cáo', // adSet
],
tr: ['Türkçe',
  'İnsan Kulesi', // title
  'Başla', // start
  'Nasıl oynanır', // howto
  'Geri', // back
  'Hazırlanıyor…', // loading
  'Bunu gerçek hayatta asla denemeyin.', // safe
  'Omuzlara tutunarak tırman, tepede elini kaldır ve her şey yıkılmadan yere in.', // goal
  'Bir kat çık', // cUp
  'Bir kat in', // cDown
  'Sıkıca tutunup sallantıya dayan', // cHold
  'Elini kaldır', // cTop
  'Kule sallanırken hareket edersen daha çok sallanır. Sakinleşmesini bekle.', // tip1
  'Ama bekledikçe alttakiler yorulur.', // tip2
  'Sıkıca tutunmak sallantıyı daha çabuk yatıştırır ama alttakileri de daha çabuk yorar.', // tip3
  'Dayanırız!|Bende bu iş!', // say1
  'Off…|Hadi artık…', // say2
  'Çabuk…!|Dayanamıyorum…!', // say3
  '…Daha inmem lazım.', // realize
  'Tamamlandı!', // done
  'Tepeye çıktın, yere kadar indin!', // doneSub
  'Tepeye ulaştın!', // half
  '…ama inerken yıkıldı', // halfSub
  'Bir daha!', // fell
  'Herkes iyi. Seni yakaladılar', // fellSub
  'Kat', // levels
  'Süre', // time
  'Tekrar oyna', // again
  'Paylaş', // share
  'Ana ekran', // home
  'Kopyalandı', // copied
  '{n} katlı insan kulesine çıkıp indim! Sürem: {t}.', // shDone
  'İnsan kulesinin tepesinde elimi kaldırdım… ama inerken yıkıldı!', // shHalf
  'İnsan kulem {n}. katta yıkıldı. Bir dahaki sefere tepeye!', // shFell
  'Ses', // sound
  'Sonraki kule', // next
  'Yandaki kişinin omzuna geç', // cSide
  'Yorgun ve titreyen birine tutunmak kuleyi çok sallar. Gücü yerinde olanı seç.', // tip4
  'Beyaz şapkalı fırıncı burnunu kırıştırırsa hapşırmak üzeredir. Sıkı tutun!', // tip5
  'Lacivert çizgili balıkçı kolay yorulmaz. Açık yeşilli acemi çabuk titrer. Kırmızılı ikizler birlikte titrer.', // tip6
  'Ha… ha…', // cue
  'HAPŞU!', // sneeze
  'Bütün kuleleri tamamladın!', // all
  'Bugünün kulesi', // daily
  'Bugünlük bu kadar. Yarın görüşürüz!', // dailyDone
  'Eyvah, su!', // splash
  'Bazı kulelerde su atılır. Yandaki omuza geç ya da sıkı tutun. Islanınca bir süre kayarsın.', // tip7
  'Bugün bütün dünya aynı kuleye tırmanıyor. Günde bir deneme.', // tip8
  'Sonsuz', // endless
  'Yeni rekor!', // record
  'Rekor', // best
  'Sonsuz insan kulesinde {n} kat tırmandım!', // shEnd
  'Sonsuz modunda kule hep büyür. Her 10 katta bir tezahürat herkese biraz güç verir.', // tip9
  'Dostlar', // mates
  'Yeni dost', // newMate
  'Pehlivan', // mBase
  'Balıkçı', // mFish
  'Fırıncı', // mBaker
  'İkizler', // mTwins
  'Her tamamlanan kulede bir dost katılır. Dostların arttıkça taban şenlenir ve Sonsuz modunda daha yükseğe çıkarsın.', // tip10
  'Duraklatıldı', // pause
  'Devam et', // resume
  'Kule yeniden kurulsun mu?', // offer
  'Reklam izle, yıkılmadan öncesine dön', // watch
  'Burada bitir', // giveUp
  'Yeniden kurma: {n}', // redo
  'Gizlilik politikası', // privacy
  'Reklam ayarları', // adSet
],
th: ['ไทย',
  'หอคอยมนุษย์', // title
  'เริ่ม', // start
  'วิธีเล่น', // howto
  'กลับ', // back
  'กำลังเตรียม…', // loading
  'ห้ามเลียนแบบเด็ดขาด', // safe
  'เกาะไหล่ผู้คนปีนขึ้นไป ชูมือบนยอด แล้วลงมาถึงพื้นก่อนที่หอคอยจะล้ม', // goal
  'ปีนขึ้นหนึ่งชั้น', // cUp
  'ลงหนึ่งชั้น', // cDown
  'เกาะแน่นทนแรงแกว่ง', // cHold
  'ชูมือ', // cTop
  'ถ้าขยับตอนหอคอยแกว่งแรง จะยิ่งแกว่งหนักขึ้น รอให้นิ่งก่อน', // tip1
  'แต่ยิ่งรอนาน คนข้างล่างก็ยิ่งเหนื่อย', // tip2
  'การเกาะแน่นช่วยให้หยุดแกว่งเร็วขึ้น แต่คนข้างล่างก็เหนื่อยเร็วขึ้นด้วย', // tip3
  'ยังไหว!|ไว้ใจได้เลย!', // say1
  'อึ๊บ…|ใกล้หมดแรงแล้ว…', // say2
  'เร็วเข้า…!|ไม่ไหวแล้ว…!', // say3
  '…ยังต้องลงไปอีกนี่นา', // realize
  'สำเร็จ!', // done
  'ขึ้นถึงยอดและลงถึงพื้นแล้ว!', // doneSub
  'ถึงยอดแล้ว!', // half
  '…แต่ล้มระหว่างทางลง', // halfSub
  'ลองอีกครั้ง!', // fell
  'ทุกคนปลอดภัย มีคนรับไว้ทัน', // fellSub
  'ชั้น', // levels
  'เวลา', // time
  'เล่นอีกครั้ง', // again
  'แชร์', // share
  'หน้าแรก', // home
  'คัดลอกแล้ว', // copied
  'ปีนหอคอยมนุษย์ {n} ชั้นและลงถึงพื้นได้ใน {t}!', // shDone
  'ชูมือบนยอดหอคอยมนุษย์ได้แล้ว… แต่ล้มระหว่างทางลง!', // shHalf
  'หอคอยมนุษย์ล้มที่ชั้น {n} คราวหน้าต้องถึงยอด!', // shFell
  'เสียง', // sound
  'หอถัดไป', // next
  'ย้ายไปไหล่ของคนข้าง ๆ', // cSide
  'ถ้าจับไหล่คนที่เหนื่อยจนตัวสั่น หอจะโยกแรงมาก เลือกคนที่ยังมีแรงเถอะ', // tip4
  'ถ้าคนทำขนมปังหมวกขาวย่นจมูก อีกเดี๋ยวจะจาม เกาะให้แน่น!', // tip5
  'ชาวประมงเสื้อลายสีกรมท่าไม่ค่อยเหนื่อย มือใหม่เสื้อสีเขียวมะนาวสั่นเร็ว ฝาแฝดเสื้อแดงจะสั่นพร้อมกัน', // tip6
  'ฮะ… ฮะ…', // cue
  'ฮัดชิ้ว!', // sneeze
  'สร้างหอครบทุกหอแล้ว!', // all
  'หอประจำวัน', // daily
  'วันนี้พอแค่นี้ พรุ่งนี้เจอกันใหม่!', // dailyDone
  'โอ๊ะ น้ำ!', // splash
  'บางหอจะมีน้ำสาดมา ย้ายไปไหล่ข้าง ๆ หรือเกาะให้แน่น ถ้าเปียกจะลื่นไปสักพัก', // tip7
  'วันนี้ทุกคนทั่วโลกได้หอเดียวกัน ลองได้วันละครั้ง', // tip8
  'ไม่มีที่สิ้นสุด', // endless
  'สถิติใหม่!', // record
  'สถิติสูงสุด', // best
  'ฉันปีนหอมนุษย์ไม่มีที่สิ้นสุดได้ {n} ชั้น!', // shEnd
  'ในโหมดไม่มีที่สิ้นสุด หอจะสูงขึ้นเรื่อย ๆ ทุก 10 ชั้น เสียงเชียร์จะทำให้ทุกคนมีแรงขึ้นเล็กน้อย', // tip9
  'เพื่อน', // mates
  'เพื่อนใหม่', // newMate
  'จอมพลัง', // mBase
  'ชาวประมง', // mFish
  'คนทำขนมปัง', // mBaker
  'ฝาแฝด', // mTwins
  'ทุกครั้งที่ทำหอสำเร็จ จะมีเพื่อนมาเพิ่มหนึ่งคน ยิ่งเพื่อนมาก ฐานยิ่งคึกคัก และปีนได้สูงขึ้นในโหมดไม่มีที่สิ้นสุด', // tip10
  'พักก่อน', // pause
  'เล่นต่อ', // resume
  'ตั้งหอคอยใหม่ไหม', // offer
  'ดูโฆษณาเพื่อย้อนกลับไปก่อนหอคอยล้ม', // watch
  'จบแค่นี้', // giveUp
  'ตั้งใหม่ {n} ครั้ง', // redo
  'นโยบายความเป็นส่วนตัว', // privacy
  'ตั้งค่าโฆษณา', // adSet
],
ar: ['العربية',
  'البرج البشري', // title
  'ابدأ', // start
  'طريقة اللعب', // howto
  'رجوع', // back
  'جارٍ التحضير…', // loading
  'لا تجرّب هذا في الواقع أبدًا.', // safe
  'تسلّق متمسكًا بأكتاف الناس، وارفع يدك عند القمة، ثم انزل إلى الأرض قبل أن ينهار البرج.', // goal
  'الصعود طابقًا', // cUp
  'النزول طابقًا', // cDown
  'التشبث بقوة لتحمّل التمايل', // cHold
  'رفع اليد', // cTop
  'التحرك أثناء تمايل البرج يزيد تمايله. انتظر حتى يهدأ.', // tip1
  'لكن كلما طال انتظارك، تعب من في الأسفل أكثر.', // tip2
  'التشبث يهدّئ التمايل أسرع، لكنه يُتعب من في الأسفل أسرع أيضًا.', // tip3
  'ما زلنا صامدين!|لا تقلق!', // say1
  'أوف…|هيا بنا…', // say2
  'أسرع…!|لم أعد أحتمل…!', // say3
  '…ما زال عليّ النزول.', // realize
  'اكتمل!', // done
  'صعدت إلى القمة ونزلت إلى الأرض!', // doneSub
  'وصلت إلى القمة!', // half
  '…لكنه انهار أثناء النزول', // halfSub
  'حاول مجددًا!', // fell
  'الجميع بخير. لقد التقطوك', // fellSub
  'الطوابق', // levels
  'الوقت', // time
  'العب مجددًا', // again
  'مشاركة', // share
  'الشاشة الرئيسية', // home
  'تم النسخ', // copied
  'تسلقتُ برجًا بشريًا (عدد الطوابق: {n}) ونزلتُ خلال {t}!', // shDone
  'رفعتُ يدي على قمة البرج البشري… ثم انهار أثناء النزول!', // shHalf
  'انهار برجي البشري عند الطابق {n}. في المرة القادمة إلى القمة!', // shFell
  'الصوت', // sound
  'البرج التالي', // next
  'الانتقال إلى كتفي الشخص المجاور', // cSide
  'التمسك بشخص متعب يرتجف يجعل البرج يتأرجح بشدة. اختر من لا يزال قويًا.', // tip4
  'إذا جعّد الخباز ذو القبعة البيضاء أنفه فالعطسة قادمة. تشبّث جيدًا!', // tip5
  'الصياد ذو الخطوط الكحلية نادرًا ما يتعب. المبتدئ ذو القميص الأخضر الليموني يرتجف سريعًا. التوأمان بالأحمر يرتجفان معًا.', // tip6
  'آه… آه…', // cue
  'عطسة!', // sneeze
  'أكملت كل الأبراج!', // all
  'برج اليوم', // daily
  'هذا كل شيء لليوم. إلى الغد!', // dailyDone
  'ماء!', // splash
  'في بعض الأبراج يُرشّ الماء. انتقل إلى الكتفين المجاورين أو تشبّث جيدًا. إذا ابتللت ستنزلق لبعض الوقت.', // tip7
  'اليوم للجميع في العالم البرج نفسه. محاولة واحدة في اليوم.', // tip8
  'بلا نهاية', // endless
  'رقم قياسي جديد!', // record
  'أفضل رقم', // best
  'تسلقت {n} طوابق في البرج البشري الذي لا ينتهي!', // shEnd
  'في «بلا نهاية» يستمر البرج في الارتفاع. كل 10 طوابق يعيد الهتاف للجميع بعض القوة.', // tip9
  'الأصدقاء', // mates
  'صديق جديد', // newMate
  'القوي', // mBase
  'الصياد', // mFish
  'الخباز', // mBaker
  'التوأمان', // mTwins
  'كلما أكملت برجًا انضم إليك صديق. كلما زاد الأصدقاء ازدحمت القاعدة وصعدت أعلى في «بلا نهاية».', // tip10
  'استراحة', // pause
  'متابعة', // resume
  'هل نعيد بناء البرج؟', // offer
  'شاهد إعلانًا للعودة إلى ما قبل السقوط', // watch
  'إنهاء هنا', // giveUp
  'مرات إعادة البناء: {n}', // redo
  'سياسة الخصوصية', // privacy
  'إعدادات الإعلانات', // adSet
],
hi: ['हिन्दी',
  'मानव मीनार', // title
  'शुरू करें', // start
  'कैसे खेलें', // howto
  'वापस', // back
  'तैयारी हो रही है…', // loading
  'असल ज़िंदगी में इसकी नकल कभी न करें।', // safe
  'लोगों के कंधे पकड़कर चढ़ो, चोटी पर हाथ उठाओ और सब गिरने से पहले ज़मीन पर उतर आओ।', // goal
  'एक मंज़िल ऊपर', // cUp
  'एक मंज़िल नीचे', // cDown
  'कसकर पकड़ो और झूलना झेलो', // cHold
  'हाथ उठाओ', // cTop
  'मीनार के झूलते समय हिलोगे तो वह और ज़्यादा झूलेगी। थमने का इंतज़ार करो।', // tip1
  'पर जितना रुकोगे, नीचे वाले उतना थकेंगे।', // tip2
  'कसकर पकड़ने से झूलना जल्दी थमता है, पर नीचे वाले भी जल्दी थकते हैं।', // tip3
  'अभी दम है!|हम संभाल लेंगे!', // say1
  'उफ़…|अब चलो भी…', // say2
  'जल्दी…!|अब नहीं होगा…!', // say3
  '…अभी तो उतरना बाकी है।', // realize
  'पूरा हुआ!', // done
  'चोटी तक चढ़े और नीचे भी उतर आए!', // doneSub
  'चोटी पर पहुँच गए!', // half
  '…पर उतरते समय मीनार गिर गई', // halfSub
  'एक बार और!', // fell
  'सब सुरक्षित हैं। नीचे वालों ने थाम लिया', // fellSub
  'मंज़िलें', // levels
  'समय', // time
  'फिर खेलें', // again
  'शेयर करें', // share
  'मुख्य पृष्ठ', // home
  'कॉपी हो गया', // copied
  '{n} मंज़िल की मानव मीनार पर चढ़ना और उतरना, सब {t} में!', // shDone
  'मानव मीनार की चोटी पर हाथ उठाया… पर उतरते समय सब गिर गया!', // shHalf
  'मेरी मानव मीनार मंज़िल {n} पर गिर गई। अगली बार चोटी तक!', // shFell
  'आवाज़', // sound
  'अगली मीनार', // next
  'बगल वाले के कंधों पर जाएँ', // cSide
  'थके और काँपते व्यक्ति को पकड़ने से मीनार बहुत हिलती है। जिसमें दम बाकी हो, उसे चुनें।', // tip4
  'सफ़ेद टोपी वाला बेकर नाक सिकोड़े तो छींक आने वाली है। कसकर पकड़ें!', // tip5
  'गहरी नीली धारियों वाला मछुआरा कम थकता है। हल्के हरे कपड़ों वाला नया साथी जल्दी काँपता है। लाल कपड़ों वाले जुड़वाँ साथ-साथ काँपते हैं।', // tip6
  'आ… आ…', // cue
  'आक्छी!', // sneeze
  'सारी मीनारें पूरी हो गईं!', // all
  'आज की मीनार', // daily
  'आज के लिए बस इतना ही। कल मिलते हैं!', // dailyDone
  'अरे, पानी!', // splash
  'कुछ मीनारों पर पानी फेंका जाता है। बगल के कंधों पर जाएँ या कसकर पकड़ें। भीगने पर थोड़ी देर फिसलन रहती है।', // tip7
  'आज दुनिया भर में सबके लिए एक ही मीनार है। दिन में एक ही मौका।', // tip8
  'अंतहीन', // endless
  'नया रिकॉर्ड!', // record
  'सर्वश्रेष्ठ', // best
  'मैं अंतहीन मानव मीनार पर {n} मंज़िल तक पहुँचा!', // shEnd
  'अंतहीन में मीनार बढ़ती ही जाती है। हर 10 मंज़िल पर तालियाँ सबको थोड़ी ताकत लौटाती हैं।', // tip9
  'साथी', // mates
  'नया साथी', // newMate
  'पहलवान', // mBase
  'मछुआरा', // mFish
  'बेकर', // mBaker
  'जुड़वाँ', // mTwins
  'हर पूरी मीनार पर एक साथी जुड़ता है। जितने ज़्यादा साथी, उतनी रौनक नीचे और उतनी ऊँची चढ़ाई अंतहीन में।', // tip10
  'रुका हुआ', // pause
  'जारी रखें', // resume
  'मीनार फिर से बनाएँ?', // offer
  'विज्ञापन देखकर गिरने से पहले पर लौटें', // watch
  'यहीं समाप्त करें', // giveUp
  'फिर से बनाई: {n}', // redo
  'गोपनीयता नीति', // privacy
  'विज्ञापन सेटिंग', // adSet
],
bn: ['বাংলা',
  'মানব মিনার', // title
  'শুরু', // start
  'কীভাবে খেলবেন', // howto
  'ফিরে যান', // back
  'প্রস্তুত হচ্ছে…', // loading
  'বাস্তবে কখনও এটা করার চেষ্টা করবেন না।', // safe
  'মানুষের কাঁধ ধরে ওপরে উঠুন, চূড়ায় হাত তুলুন, আর সব ভেঙে পড়ার আগে মাটিতে নেমে আসুন।', // goal
  'এক তলা ওপরে', // cUp
  'এক তলা নিচে', // cDown
  'শক্ত করে ধরে দুলুনি সামলান', // cHold
  'হাত তুলুন', // cTop
  'মিনার দোলার সময় নড়লে আরও বেশি দুলবে। শান্ত হওয়ার অপেক্ষা করুন।', // tip1
  'কিন্তু যত অপেক্ষা করবেন, নিচের মানুষেরা তত ক্লান্ত হবে।', // tip2
  'শক্ত করে ধরলে দুলুনি তাড়াতাড়ি থামে, তবে নিচের মানুষেরাও তাড়াতাড়ি ক্লান্ত হয়।', // tip3
  'এখনও পারব!|চিন্তা নেই!', // say1
  'উফ…|এবার চলুন…', // say2
  'তাড়াতাড়ি…!|আর পারছি না…!', // say3
  '…এখনও তো নামা বাকি।', // realize
  'সম্পূর্ণ!', // done
  'চূড়ায় উঠে আবার নেমেও এসেছেন!', // doneSub
  'চূড়ায় পৌঁছে গেছেন!', // half
  '…কিন্তু নামার সময় ভেঙে পড়ল', // halfSub
  'আরেকবার!', // fell
  'সবাই নিরাপদ। নিচের সবাই ধরে ফেলেছে', // fellSub
  'তলা', // levels
  'সময়', // time
  'আবার খেলুন', // again
  'শেয়ার', // share
  'শুরুর পাতা', // home
  'কপি হয়েছে', // copied
  '{n} তলা মানব মিনারে উঠে আবার নেমে এসেছি, সময় {t}!', // shDone
  'মানব মিনারের চূড়ায় হাত তুলেছি… কিন্তু নামার সময় ভেঙে পড়ল!', // shHalf
  'আমার মানব মিনার {n} নম্বর তলায় ভেঙে পড়ল। পরের বার চূড়ায়!', // shFell
  'শব্দ', // sound
  'পরের মিনার', // next
  'পাশের জনের কাঁধে যান', // cSide
  'ক্লান্ত হয়ে কাঁপছে এমন কাউকে ধরলে মিনার খুব দোলে। যার শক্তি আছে তাকে বেছে নিন।', // tip4
  'সাদা টুপি পরা রুটিওয়ালা নাক কুঁচকালে এখনই হাঁচি আসবে। শক্ত করে ধরে থাকুন!', // tip5
  'গাঢ় নীল ডোরাকাটা জেলে সহজে ক্লান্ত হয় না। হালকা সবুজ জামার নতুন জন তাড়াতাড়ি কাঁপে। লাল জামার যমজ একসঙ্গে কাঁপে।', // tip6
  'হ্যাঁ… হ্যাঁ…', // cue
  'হ্যাঁচ্চো!', // sneeze
  'সব মিনার সম্পূর্ণ!', // all
  'আজকের মিনার', // daily
  'আজ এ পর্যন্তই। কাল দেখা হবে!', // dailyDone
  'আরে, পানি!', // splash
  'কিছু মিনারে পানি ছুটে আসে। পাশের কাঁধে যান বা শক্ত করে ধরে থাকুন। ভিজলে কিছুক্ষণ পিছল থাকে।', // tip7
  'আজ সারা বিশ্বে সবার জন্য একই মিনার। দিনে একবার চেষ্টা।', // tip8
  'অন্তহীন', // endless
  'নতুন রেকর্ড!', // record
  'সেরা', // best
  'অন্তহীন মানব মিনারে আমি {n} তলা পর্যন্ত উঠেছি!', // shEnd
  'অন্তহীনে মিনার বাড়তেই থাকে। প্রতি ১০ তলায় উল্লাস সবাইকে একটু শক্তি ফিরিয়ে দেয়।', // tip9
  'সঙ্গী', // mates
  'নতুন সঙ্গী', // newMate
  'পালোয়ান', // mBase
  'জেলে', // mFish
  'রুটিওয়ালা', // mBaker
  'যমজ', // mTwins
  'প্রতিটি মিনার শেষ করলে একজন সঙ্গী যোগ দেয়। সঙ্গী যত বেশি, নিচে তত জমজমাট, আর অন্তহীনে তত উঁচুতে ওঠা যায়।', // tip10
  'বিরতি', // pause
  'চালিয়ে যান', // resume
  'মিনারটি আবার গড়বেন?', // offer
  'বিজ্ঞাপন দেখে ভেঙে পড়ার আগে ফিরে যান', // watch
  'এখানেই শেষ', // giveUp
  'আবার গড়া: {n} বার', // redo
  'গোপনীয়তা নীতি', // privacy
  'বিজ্ঞাপন সেটিংস', // adSet
],
ur: ['اردو',
  'انسانی مینار', // title
  'شروع کریں', // start
  'کھیلنے کا طریقہ', // howto
  'واپس', // back
  'تیاری ہو رہی ہے…', // loading
  'حقیقت میں اس کی نقل ہرگز نہ کریں۔', // safe
  'لوگوں کے کندھے پکڑ کر چڑھیں، چوٹی پر ہاتھ اٹھائیں اور سب کچھ گرنے سے پہلے زمین پر اتر آئیں۔', // goal
  'ایک منزل اوپر', // cUp
  'ایک منزل نیچے', // cDown
  'مضبوطی سے پکڑ کر جھولنا برداشت کریں', // cHold
  'ہاتھ اٹھائیں', // cTop
  'مینار جھولتے وقت حرکت کریں گے تو وہ اور زیادہ جھولے گا۔ تھمنے کا انتظار کریں۔', // tip1
  'مگر جتنا رکیں گے، نیچے والے اتنا ہی تھکیں گے۔', // tip2
  'مضبوطی سے پکڑنے سے جھولنا جلدی تھمتا ہے، مگر نیچے والے بھی جلدی تھکتے ہیں۔', // tip3
  'ابھی دم ہے!|ہم سنبھال لیں گے!', // say1
  'اُف…|اب چلو بھی…', // say2
  'جلدی…!|اب نہیں ہوتا…!', // say3
  '…ابھی تو اترنا باقی ہے۔', // realize
  'مکمل!', // done
  'چوٹی تک چڑھے اور نیچے بھی اتر آئے!', // doneSub
  'چوٹی پر پہنچ گئے!', // half
  '…مگر اترتے وقت مینار گر گیا', // halfSub
  'ایک بار اور!', // fell
  'سب محفوظ ہیں۔ نیچے والوں نے تھام لیا', // fellSub
  'منزلیں', // levels
  'وقت', // time
  'دوبارہ کھیلیں', // again
  'شیئر کریں', // share
  'مرکزی صفحہ', // home
  'کاپی ہو گیا', // copied
  '{n} منزلہ انسانی مینار پر چڑھنا اور اترنا، سب {t} میں!', // shDone
  'انسانی مینار کی چوٹی پر ہاتھ اٹھایا… مگر اترتے وقت سب گر گیا!', // shHalf
  'میرا انسانی مینار منزل {n} پر گر گیا۔ اگلی بار چوٹی تک!', // shFell
  'آواز', // sound
  'اگلا مینار', // next
  'ساتھ والے کے کندھوں پر جائیں', // cSide
  'تھکے اور کانپتے شخص کو پکڑنے سے مینار بہت ڈولتا ہے۔ جس میں ابھی طاقت ہو اسے چنیں۔', // tip4
  'سفید ٹوپی والا نانبائی ناک سکیڑے تو چھینک آنے والی ہے۔ مضبوطی سے پکڑیں!', // tip5
  'گہری نیلی دھاریوں والا مچھیرا کم تھکتا ہے۔ ہلکے سبز کپڑوں والا نیا ساتھی جلد کانپتا ہے۔ سرخ کپڑوں والے جڑواں ایک ساتھ کانپتے ہیں۔', // tip6
  'آ… آ…', // cue
  'آچھی!', // sneeze
  'تمام مینار مکمل ہو گئے!', // all
  'آج کا مینار', // daily
  'آج کے لیے بس اتنا ہی۔ کل ملیں گے!', // dailyDone
  'ارے، پانی!', // splash
  'کچھ میناروں پر پانی پھینکا جاتا ہے۔ ساتھ والے کندھوں پر جائیں یا مضبوطی سے پکڑیں۔ بھیگنے پر کچھ دیر پھسلن رہتی ہے۔', // tip7
  'آج دنیا بھر میں سب کے لیے ایک ہی مینار ہے۔ دن میں ایک ہی موقع۔', // tip8
  'لامتناہی', // endless
  'نیا ریکارڈ!', // record
  'بہترین', // best
  'میں لامتناہی انسانی مینار کی {n} منزل تک چڑھا!', // shEnd
  'لامتناہی میں مینار بڑھتا ہی جاتا ہے۔ ہر 10 منزل پر نعرے سب کو تھوڑی طاقت لوٹاتے ہیں۔', // tip9
  'ساتھی', // mates
  'نیا ساتھی', // newMate
  'پہلوان', // mBase
  'مچھیرا', // mFish
  'نانبائی', // mBaker
  'جڑواں', // mTwins
  'ہر مکمل مینار پر ایک ساتھی شامل ہوتا ہے۔ جتنے زیادہ ساتھی، نیچے اتنی رونق اور لامتناہی میں اتنی ہی اونچی چڑھائی۔', // tip10
  'وقفہ', // pause
  'جاری رکھیں', // resume
  'مینار دوبارہ بنائیں؟', // offer
  'اشتہار دیکھ کر گرنے سے پہلے پر واپس جائیں', // watch
  'یہیں ختم کریں', // giveUp
  'دوبارہ بنایا: {n}', // redo
  'رازداری کی پالیسی', // privacy
  'اشتہار کی ترتیبات', // adSet
],
sw: ['Kiswahili',
  'Mnara wa Watu', // title
  'Anza', // start
  'Jinsi ya kucheza', // howto
  'Rudi', // back
  'Inaandaliwa…', // loading
  'Usijaribu kamwe katika maisha halisi.', // safe
  'Panda kwa kushika mabega ya watu, inua mkono kileleni, kisha shuka hadi chini kabla mnara haujaanguka.', // goal
  'Panda ngazi moja', // cUp
  'Shuka ngazi moja', // cDown
  'Shikilia sana na uvumilie kuyumba', // cHold
  'Inua mkono', // cTop
  'Ukisogea mnara ukiyumba, utayumba zaidi. Subiri utulie.', // tip1
  'Lakini kadiri unavyosubiri, ndivyo walio chini wanavyochoka.', // tip2
  'Kushikilia sana hutuliza mnara haraka, lakini pia huwachosha walio chini haraka.', // tip3
  'Bado tuna nguvu!|Niachie mimi!', // say1
  'Aa…|Haya, twende…', // say2
  'Haraka…!|Siwezi tena…!', // say3
  '…Bado natakiwa kushuka.', // realize
  'Umekamilisha!', // done
  'Umepanda hadi juu na kushuka hadi chini!', // doneSub
  'Umefika kileleni!', // half
  '…lakini mnara ulianguka ukishuka', // halfSub
  'Jaribu tena!', // fell
  'Wote wako salama. Wamekudaka', // fellSub
  'Ngazi', // levels
  'Muda', // time
  'Cheza tena', // again
  'Shiriki', // share
  'Mwanzo', // home
  'Imenakiliwa', // copied
  'Nimepanda mnara wa watu wa ngazi {n} na kushuka kwa {t}!', // shDone
  'Niliinua mkono kileleni mwa mnara wa watu… kisha ukaanguka nikishuka!', // shHalf
  'Mnara wangu wa watu ulianguka kwenye ngazi ya {n}. Mara ijayo hadi kileleni!', // shFell
  'Sauti', // sound
  'Mnara unaofuata', // next
  'Hamia mabega ya mtu wa pembeni', // cSide
  'Ukimshika mtu aliyechoka na anayetetemeka, mnara unayumba sana. Chagua mwenye nguvu bado.', // tip4
  'Mwokaji mwenye kofia nyeupe akikunja pua, chafya inakuja. Shikilia kwa nguvu!', // tip5
  'Mvuvi wa mistari ya bluu iliyokolea hachoki upesi. Mgeni wa kijani cha limau hutetemeka mapema. Mapacha wa nguo nyekundu hutetemeka pamoja.', // tip6
  'Ha… ha…', // cue
  'CHAFYA!', // sneeze
  'Umekamilisha minara yote!', // all
  'Mnara wa leo', // daily
  'Yatosha kwa leo. Tuonane kesho!', // dailyDone
  'Lo, maji!', // splash
  'Kwenye baadhi ya minara, maji hurushwa. Hamia mabega ya pembeni au shikilia kwa nguvu. Ukilowa, utateleza kwa muda.', // tip7
  'Leo dunia nzima ina mnara uleule. Jaribio moja kwa siku.', // tip8
  'Bila mwisho', // endless
  'Rekodi mpya!', // record
  'Rekodi', // best
  'Nimepanda ngazi {n} za mnara wa watu usio na mwisho!', // shEnd
  'Katika Bila mwisho, mnara huzidi kukua. Kila ngazi 10, shangwe huwarudishia wote nguvu kidogo.', // tip9
  'Marafiki', // mates
  'Rafiki mpya', // newMate
  'Mwenye nguvu', // mBase
  'Mvuvi', // mFish
  'Mwokaji', // mBaker
  'Mapacha', // mTwins
  'Kila ukikamilisha mnara, rafiki mmoja hujiunga. Marafiki wakiongezeka, chini huchangamka na utapanda juu zaidi katika Bila mwisho.', // tip10
  'Mapumziko', // pause
  'Endelea', // resume
  'Ujenge mnara tena?', // offer
  'Tazama tangazo urudi kabla ya kuanguka', // watch
  'Maliza hapa', // giveUp
  'Kujenga tena: {n}', // redo
  'Sera ya faragha', // privacy
  'Mipangilio ya matangazo', // adSet
],
ta: ['தமிழ்',
  'மனிதக் கோபுரம்', // title
  'தொடங்கு', // start
  'விளையாடும் முறை', // howto
  'பின்செல்', // back
  'தயாராகிறது…', // loading
  'நிஜத்தில் இதை ஒருபோதும் முயற்சிக்க வேண்டாம்.', // safe
  'மக்களின் தோள்களைப் பிடித்து ஏறி, உச்சியில் கையை உயர்த்தி, எல்லாம் சரிவதற்குள் தரைக்கு இறங்குங்கள்.', // goal
  'ஒரு அடுக்கு ஏறு', // cUp
  'ஒரு அடுக்கு இறங்கு', // cDown
  'இறுகப் பிடித்து ஆட்டத்தைத் தாங்கு', // cHold
  'கையை உயர்த்து', // cTop
  'கோபுரம் ஆடும்போது நகர்ந்தால் இன்னும் அதிகமாக ஆடும். அது அடங்கும் வரை காத்திருங்கள்.', // tip1
  'ஆனால் காத்திருக்கும் அளவுக்கு கீழே இருப்பவர்கள் களைப்படைவார்கள்.', // tip2
  'இறுகப் பிடித்தால் ஆட்டம் விரைவில் அடங்கும்; ஆனால் கீழே இருப்பவர்களும் விரைவில் களைப்படைவார்கள்.', // tip3
  'இன்னும் தாங்குவோம்!|கவலை வேண்டாம்!', // say1
  'உஃப்…|சீக்கிரம்…', // say2
  'வேகமாக…!|இனி முடியாது…!', // say3
  '…இன்னும் இறங்க வேண்டுமே.', // realize
  'முடிந்தது!', // done
  'உச்சி வரை ஏறி, தரை வரை இறங்கிவிட்டீர்கள்!', // doneSub
  'உச்சியை அடைந்தீர்கள்!', // half
  '…ஆனால் இறங்கும்போது சரிந்தது', // halfSub
  'மீண்டும் ஒருமுறை!', // fell
  'அனைவரும் நலம். உங்களைத் தாங்கிப் பிடித்தார்கள்', // fellSub
  'அடுக்குகள்', // levels
  'நேரம்', // time
  'மீண்டும் விளையாடு', // again
  'பகிர்', // share
  'முகப்பு', // home
  'நகலெடுக்கப்பட்டது', // copied
  '{n} அடுக்கு மனிதக் கோபுரத்தில் ஏறி இறங்கிவிட்டேன்! நேரம்: {t}.', // shDone
  'மனிதக் கோபுரத்தின் உச்சியில் கையை உயர்த்தினேன்… ஆனால் இறங்கும்போது சரிந்தது!', // shHalf
  'என் மனிதக் கோபுரம் {n}-வது அடுக்கில் சரிந்தது. அடுத்த முறை உச்சி வரை!', // shFell
  'ஒலி', // sound
  'அடுத்த கோபுரம்', // next
  'பக்கத்தில் உள்ளவரின் தோளுக்கு மாறு', // cSide
  'களைத்து நடுங்குபவரைப் பிடித்தால் கோபுரம் அதிகம் ஆடும். இன்னும் வலிமை உள்ளவரைத் தேர்ந்தெடு.', // tip4
  'வெள்ளைத் தொப்பி அணிந்த ரொட்டிக்காரர் மூக்கைச் சுருக்கினால் தும்மல் வரப்போகிறது. இறுகப் பிடி!', // tip5
  'கருநீலக் கோடு போட்ட மீனவர் எளிதில் களைப்பதில்லை. இளம்பச்சை உடை புதியவர் விரைவில் நடுங்குவார். சிவப்பு உடை இரட்டையர் ஒன்றாக நடுங்குவர்.', // tip6
  'ஆ… ஆ…', // cue
  'அச்சூ!', // sneeze
  'எல்லாக் கோபுரங்களும் முடிந்தன!', // all
  'இன்றைய கோபுரம்', // daily
  'இன்றைக்கு இவ்வளவுதான். நாளை சந்திப்போம்!', // dailyDone
  'ஆ, தண்ணீர்!', // splash
  'சில கோபுரங்களில் தண்ணீர் பாயும். பக்கத்துத் தோளுக்கு மாறு அல்லது இறுகப் பிடி. நனைந்தால் சிறிது நேரம் வழுக்கும்.', // tip7
  'இன்று உலகம் முழுவதும் ஒரே கோபுரம். ஒரு நாளுக்கு ஒரு முயற்சி.', // tip8
  'முடிவில்லா', // endless
  'புதிய சாதனை!', // record
  'சிறந்தது', // best
  'முடிவில்லா மனிதக் கோபுரத்தில் {n} அடுக்கு வரை ஏறினேன்!', // shEnd
  'முடிவில்லா ஆட்டத்தில் கோபுரம் வளர்ந்துகொண்டே போகும். ஒவ்வொரு 10 அடுக்கிலும் ஆரவாரம் எல்லோருக்கும் கொஞ்சம் வலிமை தரும்.', // tip9
  'நண்பர்கள்', // mates
  'புதிய நண்பர்', // newMate
  'பலசாலி', // mBase
  'மீனவர்', // mFish
  'ரொட்டிக்காரர்', // mBaker
  'இரட்டையர்', // mTwins
  'ஒவ்வொரு கோபுரத்தை முடிக்கும்போதும் ஒரு நண்பர் சேர்வார். நண்பர்கள் கூடக் கூட அடித்தளம் களைகட்டும்; முடிவில்லா ஆட்டத்தில் இன்னும் உயரம் ஏறலாம்.', // tip10
  'இடைநிறுத்தம்', // pause
  'தொடர்க', // resume
  'கோபுரத்தை மீண்டும் அமைக்கவா?', // offer
  'விளம்பரம் பார்த்து, சரிவதற்கு முன் திரும்புங்கள்', // watch
  'இங்கேயே முடி', // giveUp
  'மீண்டும் அமைத்தது: {n}', // redo
  'தனியுரிமைக் கொள்கை', // privacy
  'விளம்பர அமைப்புகள்', // adSet
],
};
export const LANGS = Object.keys(L);
export const nameOf = k => L[k][0];
export const table = k => Object.fromEntries(KEYS.map((key, i) => [key, L[k][i + 1]]));
export const isRTL = k => k === 'ar' || k === 'ur';
export function detect(list) {
  for (const x of list) {
    const s = String(x).toLowerCase(); if (s.startsWith('zh')) return 'zh-Hant';
    const b = s.split('-')[0]; if (b === 'in') return 'id'; if (L[b]) return b;
  }
  return 'en';
}
