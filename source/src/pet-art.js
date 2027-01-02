/* ═══════════════════════════════════════════════════════════
   4-3. 펫 그림: 아기, 어린이, 어른 (왼쪽을 보는 그림, 두 장을 번갈아 그린다)
   대문자 A D L은 고른 색(본색, 어두운 색, 밝은 색), K는 눈, E는 빛나는 눈, W는 눈 속의 빛, 소문자는 물감(Paint)의 색
   눈을 감은 모습은 K와 E를 지우고 아랫줄만 남겨서 만든다 (looks.js의 petPic)
   두 번째 장은 달라지는 줄만 [몇째 줄, 그림]으로 적는다
   ═══════════════════════════════════════════════════════════ */
const PET_ART = {
  꼬마고양이: [
    [['A.A......', 'AAAA....A', 'AKAA....A', 'cAAAAAAA.', '.AAAAAAA.', '.AcccAAA.', '.A.A.A.A.'], [[1, 'AAAA...A.'], [6, '..A.A.A..']]],
    [['.A...A......', '.AA.AA.....A', '.AAAAA....AA', 'AKAAKAA...A.', 'AKAAKAA..AA.', 'AAAiAAADADA.', '.cccAAAAAAA.', '..AAAADADAA.', '..AcccccAAA.', '..AA.A.AA.A.', '..cc.c.cc.c.'], [[1, '.AA.AA....A.'], [2, '.AAAAA....A.'], [9, '...AA.AA.AA.'], [10, '...cc.cc.cc.']]],
    [['.A....A.........', '.AA..AA.......A.', '.AiAAiA......AAA', 'AAAAAAAA.....AAD', 'AKKAAKKA.....AA.', 'AKKAAKKA....AAD.', 'AAAiiAAAA...AA..', '.ccccccADAADAA..', '..rrrrAADAADAA..', '..AyyAAAAAAAAA..', '..AAAAAAAAAAAA..', '..AAcccccccAAA..', '..AAA.AA.AA.AA..', '..AA..AA.AA.AA..', '..cc..cc.cc.cc..'], [[1, '.AA..AA......A..'], [2, '.AiAAiA.....AAA.'], [3, 'AAAAAAAA....AAD.'], [12, '..AA.AAA.AAAA...'], [13, '...AA.AA..AAA...'], [14, '...cc.cc..cc....']]]
  ],
  꼬마강아지: [
    [['.AAn.....', 'AKAn....A', 'kAAnn..AA', 'AAAnAAAA.', '..AAAAAA.', '..AwwwAA.', '..A.A.A.A'], [[1, 'AKAn...A.'], [6, '...A.A.A.']]],
    [['..AAAA......', '.nAAAAn....A', 'nnAAAAnn..AA', 'nnKAAKnn..A.', 'nnKAAKnnAAA.', '.nwkkwAAAAA.', '..wwwwAAAAA.', '...bbbAAAAA.', '...AAwwwAAA.', '...AA.A.AA.A', '...ww.w.ww.w'], [[1, '.nAAAAn...A.'], [2, 'nnAAAAnn..A.'], [9, '....AA.AA.A.'], [10, '....ww.ww.w.']]],
    [['....AAAAA.......', '...AAAAAAA.....A', '.nnAAAAAAnn...AA', 'nnnAAAAAAnnn..AA', 'nnAKKAAKKAnn.AA.', 'nnAKKAAKKAnnAAA.', '.nAAwkkwAAnAAA..', '..AwwkkwwAAAAA..', '...wwwwwwAAAAA..', '...rrrrrrAAAAA..', '...AAyyAAAAAAA..', '...AAwwwwwAAAA..', '...AAA.AA.AAAA..', '...AA..AA.AA.A..', '...ww..ww.ww.w..'], [[1, '...AAAAAAA....A.'], [2, '.nnAAAAAAnn..AA.'], [3, 'nnnAAAAAAnnn.AA.'], [12, '...AA.AAA.AAA...'], [13, '....AA.AA.AA....'], [14, '....ww.ww.ww....']]]
  ],
  병아리: [
    [['..yyy...', '.yKyy...', 'oyyyy..y', '.yyyyyyy', '.yywwyy.', '..yyyy..', '..o..o..'], [[6, '...oo...']]],
    [['...rr......', '..yyyyy....', '.yyKyyy...y', '.yyKyyy..yy', 'ooyyyyyyyyy', '.oryyywwyyy', '..yyywwwwy.', '..yyyywwyy.', '...yyyyyy..', '....o..o...', '...oo.oo...'], [[9, '.....oo....'], [10, '....ooo....']]],
    [['...rrrr........', '..rrrrrr....g..', '..wwwwww...gbb.', '.wwKKwww..gbbg.', '.wwKKwww..gbb..', 'ooowwwwwwwwgg..', 'oorrwwwwwwwwww.', '..rrwwwccwwwww.', '..wwwwwcccwwww.', '..wwwwwwcccwww.', '...wwwwwwwwww..', '....wwwwwwww...', '.....o...o.....', '.....o...o.....', '....oo..oo.....'], [[1, '..rrrrrr.....g.'], [2, '..wwwwww....gbb'], [3, '.wwKKwww...gbbg'], [12, '......o.o......'], [13, '......o.o......'], [14, '.....oo.oo.....']]]
  ],
  슬라임: [
    [['........', '..AAAA..', '.ALAAAA.', '.AKAKAA.', 'AAAAAAAA', 'AAAAAAAD', 'DDDDDDDD'], [[0, '..AAAA..'], [1, '.ALAAAA.'], [2, '.AAAAAA.'], [4, '.AAAAAA.'], [5, '.AAAAAD.'], [6, '.DDDDDD.']]],
    [['............', '...AAAAAA...', '..AAAAAAAA..', '.AALLAAAAAA.', '.ALAAAAAAAA.', 'AAKAAAKAAAAA', 'AAKAAAKAAAAA', 'AiiAkAiiAAAD', 'AAAAAAAAAADD', '.DDDDDDDDDD.'], [[0, '...AAAAAA...'], [1, '..AAAAAAAA..'], [2, '..ALLAAAAA..'], [3, '.AALAAAAAAA.'], [4, '.AAAAAAAAAA.'], [5, '.AKAAAKAAAA.'], [6, '.AKAAAKAAAA.'], [7, '.iiAkAiiAAD.'], [8, '.AAAAAAAADD.'], [9, '..DDDDDDDD..']]],
    [['....y..y..y....', '....yyyyyyy....', '....yryyyry....', '...AAAAAAAAA...', '..AALLAAAAAAA..', '.AALLAAAAAAAAA.', '.AALAAAAAAAAAA.', 'AAAKKAAAKKAAAAA', 'AAAKWAAAKWAAAAA', 'AAAKKAAAKKAAAAD', 'AAiiAkAkAiiAAAD', 'AAAAAAkAAAAAADD', 'AAAAAAAAAAAADDD', '.DDDDDDDDDDDDD.'], [[0, '...............'], [1, '....y..y..y....'], [2, '....yyyyyyy....'], [3, '...AyryyyryA...'], [4, '..AAAAAAAAAAA..']]]
  ],
  벽돌이: [
    [['.AAAAAAAA.', '.ALLAAAAA.', '.AKAAKAAA.', '.AKAAKAAA.', '.DDDDDDDD.', '..k....k..'], [[5, '...k..k...']]],
    [['...AAAAAAA...', '...ALLAAAA...', '...DDDDDDD...', '.AAAAAAAAAAA.', '.AKAAAKAAAAA.', 'AAKAAAKAAAAAA', 'A.AAkAAAAAA.A', '..DDDDDDDDD..', '..AAAA.AAAA..', '..DDDD.DDDD..', '..kkk...kkk..'], [[6, 'AAAAkAAAAAAAA'], [8, '...AAA.AAAA..'], [9, '...DDD.DDDD..'], [10, '...kkk..kkk..']]],
    [['.......kyy......', '.......kyyyy....', '.......kyy......', '..AA.AAA.AAA....', '..ALAAAAAAAA....', '..DDDDDDDDDD....', '..AAAAA.AAAA....', '..AKKAAAKKAA....', '.AAKKAAAKKAAA...', 'AAADDDDDDDDDAA..', 'AA.AAkkkAAAA.AA.', 'DD.AAAAAAAAA.DD.', '...DDDDDDDDD....', '...AAAA.AAAA....', '...DDDD.DDDD....', '..kkkk..kkkk....'], [[0, '.......kyyyy....'], [1, '.......kyy......'], [2, '.......k........'], [10, 'AAAAAkkkAAAAAAA.'], [13, '....AAA.AAAA....'], [14, '....DDD.DDDD....'], [15, '...kkkk.kkkk....']]]
  ],
  유령: [
    [['..wwww..', '.wwwwww.', '.wKwKww.', '.wwwwww.', '.wwwwww.', '.w.ww.w.'], [[5, '.ww.ww..']]],
    [['...wwwww...', '..wwwwwww..', '.wwwwwwwww.', '.wKKwwKKww.', '.wKKwwKKww.', '.wiwkkwiww.', '.wwwwwwwww.', '.wwwwwwwwww', '.wwwwwwwwww', '.ww.www.ww.'], [[9, '..www.ww.ww']]],
    [['....kkkkkk.....', '....kkkkkk.....', '....pppppp.....', '..kkkkkkkkkk...', '..wwwwwwwwww...', '.wwwwwwwwwwww..', '.wwKKwwwKKwww..', '.wwKKwwwKKwww..', '.wiiwwkwwiiww..', '.wwwwwkwwwwww..', '..wwwrwrwwwwww.', '..wwwrrrwwwwww.', '..wwwrwrwwwwwww', '..wwwwwwwwwwww.', '..ww.wwww.www..'], [[14, '...wwww.wwww.w.']]]
  ],
  나비: [
    [['AA...AA', 'ALA.ALA', 'AAAkAAA', '.AAkAA.', '.AA.AA.'], [[0, '.......'], [1, '..A.A..'], [2, '..AkA..'], [3, '..AkA..'], [4, '..A.A..']]],
    [['AAA.k.k.AAA', 'ALwA.k.AwLA', 'AwLAAkAALwA', '.AAAAkAAAA.', '..DAAkAAD..', '.AAyAkAyAA.', '.ALA...ALA.', '..A.....A..'], [[0, '....k.k....'], [1, '..AA.k.AA..'], [2, '..ALAkALA..'], [3, '..AAAkAAA..'], [4, '...DAkAD...'], [5, '..AyAkAyA..'], [6, '...AA.AA...'], [7, '...........']]],
    [['.AA...k...k...AA.', 'AAAAA..k.k..AAAAA', 'ALwwAA..k..AAwwLA', 'AAwLLAA.k.AALLwAA', '.AALLAAAkAAALLAA.', '..DDAAAAkAAAADD..', '...DDAAAkAAADD...', '..AAyAAAkAAAyAA..', '.AALyAAAkAAAyLAA.', '.AALLAA.k.AALLAA.', '..DAAA.....AAAD..', '...DD.......DD...', '....D.......D....'], [[0, '......k...k......'], [1, '...AA..k.k..AA...'], [2, '...ALA..k..ALA...'], [3, '...AwLA.k.ALwA...'], [4, '....ALAAkAALA....'], [5, '....DAAAkAAAD....'], [6, '.....DAAkAAD.....'], [7, '....AyAAkAAyA....'], [8, '....ALyAkAyLA....'], [9, '....AALAkALAA....'], [10, '.....DAA.AAD.....'], [11, '......DD.DD......'], [12, '.................']]]
  ],
  꼬마로봇: [
    [['...k....', '.eeeeee.', '.eAKAKe.', '.eeeeee.', '..eAAe..', '..eeee..', '..k..k..'], [[0, '...r....'], [6, '...kk...']]],
    [['.....k......', '.....k......', '..eeeeeeee..', '.ekkkkkkkke.', 'AekEEkkEEkeA', 'AekEEkkEEkeA', '.ekkkkkkkke.', '..eeeeeeee..', '...eAAAAe...', '.eeeAwwAeee.', '.e..eeee..e.', '....k..k....', '...kk..kk...'], [[0, '.....r......'], [9, '.ee.AwwA.ee.'], [10, 'ee..eeee..ee'], [11, '.....kk.....'], [12, '....kkkk....']]],
    [['.......k.......', '.......k.......', '..eeeeeeeeeee..', '.eekkkkkkkkkee.', 'AekkEEkkkEEkkeA', 'AekkEEkkkEEkkeA', '.eekkkkwkkkkee.', '..eeeeeeeeeee..', '.....kkkkk.....', '.eeAAAAAAAAAee.', 'ee.AwwAAArrA.ee', 'e..AwwAAAyyA..e', 'AA.eeeeeeeee.AA', '....ee...ee....', '...kkk...kkk...'], [[0, '.......r.......'], [6, '.eekkkwwwkkkee.'], [13, '.....ee.ee.....'], [14, '....kkk.kkk....']]]
  ],
  거북이: [
    [['....ggg..', '.l.gmgmg.', 'lKggmgmgg', 'lllgggggg', '..l...l..'], [[4, '...l.l...']]],
    [['......gggg...', '....ggmmgmgg.', '.ll.gmmggmmgg', 'lllllgggggggg', 'lKllgmmgmmggg', 'lKllggggggggg', '.lllllllllll.', '...ll....ll..', '...ll....ll..'], [[7, '....ll..ll...'], [8, '....ll..ll...']]],
    [['.......ggg......', '......ggggg.....', '......ggggg..r..', '.......ggg..rrr.', '........n..rrrrr', '........n...wkw.', '.....ggggggggggg', '...gggmmggmmgggg', '.ll.gmmggmmggmmg', 'lllllggggggggggg', 'lKKllgmmggmmgggg', 'lKKlllgggggggggg', 'lllllllllllllll.', '.kkllll..lllll..', '...lll....lll...', '...lll....lll...'], [[14, '....lll..lll....'], [15, '....lll..lll....']]]
  ],
  꼬마구름: [
    [['..www....', '.wwwwwww.', 'wwKwKwwww', '.sssssss.', '.........', '..s..s...'], [[4, '...s..s..'], [5, '.........']]],
    [['....www......', '..wwwwwww.ww.', '.wwwwwwwwwwww', 'wwKwwwKwwwwww', 'wwKwwwKwwwwww', 'wiiwkwiiwwwww', '.wwwwwwwwwww.', '..sssssssss..', '.............', '..s...s...s..'], [[8, '....s...s....'], [9, '.............']]],
    [['....rrrrrrr.....', '..rroooooooor...', '.rooyyyyyyyoor..', '.royyggggggyyor.', 'rooygggbbbggyoor', 'royyg.wwwbggyyor', '...wwwwwwww.ww..', '.wwwwwwwwwwwwwww', 'wwwKKwwwKKwwwwww', 'wwwKKwwwKKwwwwww', 'wiiwwkkkwwiiwwww', '.wwwwwwwwwwwwww.', '..ssssssssssss..'], [[12, '.ssssssssssssss.']]]
  ],
  별똥별: [
    [['...y...', '..yyy..', 'yyKyKyy', '.yyyyy.', '.yy.yy.'], [[0, '...w...']]],
    [['.....y.....', '....yyy....', '....yyy....', 'yyyyyyyyyyy', '.yyKyyyKyy.', '..yKyyyKy..', '..iyykyyi..', '..yyyyyyy..', '.yyyy.yyyy.', '.yy.....yy.'], [[0, '.....w.....'], [1, '....ywy....']]],
    [['.......y.......', '......yyy......', '......yyy......', '.....yyyyy.....', 'yyyyyyyyyyyyyyy', '.yyyKKyyyKKyyy.', '..yyKKyyyKKyy..', '...iiykykyii...', '...yyyykyyyy...', '...yyyyyyyyy...', '..yyyyyyyyyyy..', '..yyyyo.oyyyy..', '.yyyo.....oyyy.', '.oo.........oo.'], [[0, '.......w.......'], [1, '......ywy......'], [2, '......yyy......'], [4, 'wyyyyyyyyyyyyyw']]]
  ],
  고무오리: [
    [['..yyy....', 'oyKyy...y', '.yyyy.yyy', '..yyyyyy.', '..yywwyy.', '...yyyy..'], [[0, '.........'], [1, '..yyy....'], [2, 'oyKyy...y'], [3, '.yyyy.yyy'], [4, '..yyyyyy.'], [5, '..yyyyyy.']]],
    [['...yyyy.....', '..yyyyyy....', '..yKyyyy...y', 'ooyKyyyy.yyy', '.oyyyyy.yyyy', '...yyyyyyyyy', '..yyywwwwyyy', '..yyyywwwyy.', '...yyyyyyy..'], [[0, '............'], [1, '...yyyy.....'], [2, '..yyyyyy...y'], [3, '..yKyyyy.yyy'], [4, 'ooyKyyy.yyyy'], [5, '.oyyyyyyyyyy']]],
    [['...wwwwww......', '..wwwwwwww.....', '..wwwyywww.....', '..kkkkkkkk.....', '...yyyyyyy.....', '..yKKyyyyy.....', 'oooKKyyyyy...yy', 'ooooyyyyyy.yyyy', '..yyyyyy.yyyyyy', '..yyyyyyyyyyyyy', '..yyyywwwwwyyy.', '..yyyyywwwwyyy.', '...yyyyyyyyyy..', '....yyyyyyyy...'], [[13, '...yyyyyyyyyy..']]]
  ],
  알: [
    [['....www....', '...wwwww...', '..wAAwwww..', '..wAAwwAw..', '.wwwwwwwww.', '.wwwAAwwwA.', '.wAwAAwwww.', '.wwwwwwAww.', '..wwAwwww..', '...eeeee...'], []],
    [['..y.y.....', '.AAAAA....', 'AAAAAAA..y', 'AKAAKAA.AA', 'AKAAKAA.A.', 'AiAAiAADA.', '.cccAAADA.', '..ccAAAAA.', '..AA.AA...'], [[2, 'AAAAAAA.y.'], [3, 'AKAAKAA.AA'], [8, '...AAA....']]],
    [['.y...y.......', '.yA.Ay....D..', '.AAAAAA..DD..', 'AAAAAAA.DDD..', 'AKAAKAA.DLD.y', 'AKAAKAADDDDAA', 'AiAkAiAAAAAA.', '.cccAAAAAAA..', '..cccAAAAAA..', '..ccccAAAA...', '...AA..AA....', '..www.www....'], [[1, '.yA.Ay.......'], [2, '.AAAAAA......'], [3, 'AAAAAAA..DD..'], [4, 'AKAAKAA.DDDDy'], [10, '...AAA.AA....'], [11, '...www.ww....']]],
    [['..y...y......D..', '..yA.Ay.....DD..', '..AAAAAA...DDD..', '.AAAAAAAA.DDLDD.', '.AKKAAKKA.DLLDD.', '.AKKAAKKA.DLLDDD', 'AAAAAAAAADDDDD.y', 'AkAAkAAiAADDD.yy', 'AAAAAAAAAAAAA.A.', '.wAwAAAAAAAAAAA.', '..rrrAAAAAAAAA..', '...cccAAAAAAA...', '...ccccAAAAAA...', '...AAA..AAAA....', '...AAA..AAA.....', '..wwww.wwww.....'], [[0, '..y...y.........'], [1, '..yA.Ay.........'], [2, '..AAAAAA........'], [3, '.AAAAAAAA..DDDD.'], [4, '.AKKAAKKA.DDLLDD'], [5, '.AKKAAKKA.DLLDDD'], [13, '....AAA.AAAA....'], [14, '....AAA.AAA.....'], [15, '...wwwwwwww.....']]]
  ]
};
if (typeof module !== 'undefined') module.exports = PET_ART;
