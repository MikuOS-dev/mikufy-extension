const MIKU_PHRASES = [
  {
    text: "世界は愛に満ちている",
    translation: "O mundo está cheio de amor",
    translationEn: "The world is full of love",
    song: "World is Mine",
    artist: "ryo (supercell)"
  },
  {
    text: "メルト",
    translation: "Derreter",
    translationEn: "Melt",
    song: "Melt",
    artist: "ryo (supercell)"
  },
  {
    text: "いーあるぼくいず",
    translation: "Ievan Polkka",
    translationEn: "Ievan Polkka",
    song: "Ievan Polkka",
    artist: "Otomania"
  },
  {
    text: "世界で一番おひめさま",
    translation: "A princesa mais importante do mundo",
    translationEn: "The most important princess in the world",
    song: "World is Mine",
    artist: "ryo (supercell)"
  },
  {
    text: "Tell Your World",
    translation: "Conte Seu Mundo",
    translationEn: "Tell Your World",
    song: "Tell Your World",
    artist: "kz (livetune)"
  },
  {
    text: "千本桜",
    translation: "Mil Cerejeiras",
    translationEn: "Senbonzakura",
    song: "Senbonzakura",
    artist: "WhiteFlame"
  },
  {
    text: "おちゃめ機能",
    translation: "Função Travessa",
    translationEn: "Ochame Kinou",
    song: "Ochame Kinou",
    artist: "GojimajiP"
  },
  {
    text: "ポーカーダンス",
    translation: "Dança do Poker",
    translationEn: "Poker Dance",
    song: "Poker Dance",
    artist: "HarryP"
  },
  {
    text: "桜ノ雨",
    translation: "Chuva de Sakura",
    translationEn: "Sakura Rain",
    song: "Sakura no Ame",
    artist: "halyosy"
  },
  {
    text: ".calc",
    translation: "Calculator",
    translationEn: "Calculator",
    song: ".calc",
    artist: "Kemu"
  },
  {
    text: "ロキ",
    translation: "Roki",
    translationEn: "Roki",
    song: "Roki",
    artist: "Mikito-P"
  },
  {
    text: "神っぽいな",
    translation: "Parece um Deus",
    translationEn: "God-ish",
    song: "God-ish",
    artist: "PinocchioP"
  },
  {
    text: "ブレス・ザ・アイス",
    translation: "Quebre o Gelo",
    translationEn: "Break the Ice",
    song: "Break the Ice",
    artist: "kz (livetune)"
  },
  {
    text: "ストロボラスト",
    translation: "Stroboscope Last",
    translationEn: "Stroboscope Last",
    song: "Stroboscope Last",
    artist: "Toku-P"
  },
  {
    text: "愛されなくても君がいる",
    translation: "Mesmo sem amor, você está aqui",
    translationEn: "Even if I'm not loved, you're here",
    song: "Ai Sarenakutemo Kimi ga Iru",
    artist: "Giga-P"
  },
  {
    text: "フキゲンワルツ",
    translation: "Valsa do Mal Humor",
    translationEn: "Fukigen Waltz",
    song: "Fukigen Waltz",
    artist: "Nanou"
  },
  {
    text: "からくりピエロ",
    translation: "Pierrô de Engrenagem",
    translationEn: "Clockwork Clown",
    song: "Karakuri Pierrot",
    artist: "40mP"
  },
  {
    text: "金曜日のおはよう",
    translation: "Bom Dia de Sexta-feira",
    translationEn: "Friday Morning",
    song: "Friday Morning",
    artist: "Mitchie M"
  },
  {
    text: "恋愛サーキュレーション",
    translation: "Circulação do Amor",
    translationEn: "Love Circulation",
    song: "Renai Circulation",
    artist: "Kana Hanazawa (cover by Miku)"
  },
  {
    text: "39ミュージック",
    translation: "Música 39 (Miku)",
    translationEn: "39 Music",
    song: "39 Music",
    artist: "mikito-P"
  }
];

function getRandomPhrase() {
  const index = Math.floor(Math.random() * MIKU_PHRASES.length);
  return MIKU_PHRASES[index];
}

function getPhraseByIndex(index) {
  return MIKU_PHRASES[index % MIKU_PHRASES.length];
}

function getAllPhrases() {
  return MIKU_PHRASES;
}

function getPhrasesCount() {
  return MIKU_PHRASES.length;
}
