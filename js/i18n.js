// 20言語。1つ目は言語の名前、そのあとの並び順は KEYS と同じ。{n}=段 {t}=時間、| は言い回しの区切り。
export const KEYS = ['title', 'start', 'howto', 'back', 'loading', 'safe', 'goal', 'cUp', 'cDown', 'cHold', 'cTop', 'tip1', 'tip2', 'tip3', 'say1', 'say2', 'say3', 'realize', 'done', 'doneSub', 'half', 'halfSub', 'fell', 'fellSub', 'levels', 'time', 'again', 'share', 'home', 'copied', 'shDone', 'shHalf', 'shFell', 'sound'];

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
