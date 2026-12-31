'use strict';
{
/* ===== 設定：ここの数字を変えると難しさが変わります ===== */
/* コーヒーを奢るボタンの行き先。'' の間はボタンが出ない。
   例: 'https://buymeacoffee.com/自分の名前' */
const COFFEE = '';
const CONFIG = {
  guns: 3,         // 持ち替えられる銃の数
  reload: 3.0,     // 1丁の弾込めにかかる秒数
  swap: 0.5,       // 持ち替えの秒数
  playerHp: 100,   // 自分の体力
  fenceHp: 75,      // 柵の体力
  tkFence: 330,    // 武田軍で攻めるときの、敵の柵の体力
  bombs: 2,        // 1つの隊ごとに使える焙烙玉
  volleyKills: 10, // 一斉射撃がたまる撃破数
  mates: 60,       // 柵の外で戦う味方の槍足軽の数
  extras: 44,      // 乱戦に来る敵の数（残り人数とは別）
  walk: 2.6,       // 銃を持って歩く速さ（m/秒）
  run: 4.8,        // 刀を持って走る速さ（m/秒）
  foes: 3,         // 同時に自分へ斬りかかる敵の数
  bowDraw: 0.75,   // 弓を引ききるまでの秒数
  bowNock: 0.55,   // 次の矢をつがえる秒数
  bowRange: 45,    // 弓がよく効く距離（m）。これより遠いと威力が半分
  arrows: 24,      // 1つの隊ごとに使える矢の数
  misfire: 0.06,   // 晴れの日の不発の割合
  misfireRain: 0.26, // 雨の日に火縄が消える割合
  hatamoto: 26,    // 本陣で後から来る旗本（はたもと：大将を守る精鋭）の数
  hataHp: 3,       // 旗本の体力。刀なら3回、鉄砲なら2発
  aideHp: 48,      // 勝頼を守る側近の体力
  lordHp: 170,      // 総大将の体力
  wound: 0.28,     // 強い攻撃を受けたとき、腕か足に傷を負う割合
  horse: 11,       // 馬の速さ（m/秒）
  yari: 12,        // 槍ぶすまが続く秒数
  champHp: 20,     // 名のある武将の体力
  footHp: 2,       // 敵の足軽の体力。刀なら2回、鉄砲なら1発
  footDmg: 11,     // 足軽の一撃の強さ
  footBlock: 0.18, // 足軽がこちらの刀を受け止める割合
  look: 0.0042,    // 視点を動かす速さ
};
/* n=敵の数, squad=一度に来る数, gap=次の組までの秒数, speed=馬の速さ(m/秒), foot=足軽の割合 */
const WAVES = [
  {name:'山県昌景', sub:'一番　赤備えの騎馬', n:14, squad:3, gap:5.2, speed:11,  foot:.25, col:'#9c1a10'},
  {name:'武田信廉', sub:'二番　鉄砲足軽を連れた隊', n:20, squad:4, gap:5.2, speed:11.5,foot:.45, col:'#5c6b22'},
  {name:'小幡一党', sub:'三番　赤武者の騎馬', n:26, squad:5, gap:5,   speed:13,  foot:.15, col:'#b5290f'},
  {name:'武田信豊', sub:'四番　黒武者の騎馬', n:30, squad:5, gap:5,   speed:13.5,foot:.25, col:'#1f1c1e'},
  {name:'馬場信春', sub:'五番　最後の突撃', n:36, squad:6, gap:5,   speed:14.5,foot:.2,  col:'#5a1d50'},
  {name:'総攻め', sub:'柵を越え、本陣の武田勝頼を討て', n:0, squad:0, gap:9, speed:12, foot:.5, col:'#8b1a12'},
];
/* 隊ごとの天気。den=霧の濃さ, sun=日の強さ, dk=空の暗さ, rain=雨の量 */
const WX = [
  {t:'朝霧',   fog:'#bdbab0', den:.0125, sun:2.0, sc:'#ffe6c4', hemi:1.35, dk:.55, tn:[1,1,1],       rain:0},
  {t:'晴れ',   fog:'#b9a68c', den:.0068, sun:4.2, sc:'#ffd7a0', hemi:1.25, dk:0,   tn:[1,1,1],       rain:0},
  {t:'雨',     fog:'#7f888c', den:.0105, sun:.7,  sc:'#c9d6e2', hemi:1.3,  dk:.8,  tn:[.9,.95,1],    rain:1},
  {t:'くもり', fog:'#a3a29a', den:.0078, sun:1.7, sc:'#f3e8d6', hemi:1.4,  dk:.6,  tn:[1,1,1],       rain:0},
  {t:'夕焼け', fog:'#cf8a58', den:.0066, sun:4.6, sc:'#ff9a4c', hemi:.95,  dk:0,   tn:[1.15,.8,.66], rain:0},
  {t:'夕暮れ', fog:'#8d6a68', den:.0058, sun:3.2, sc:'#ff8450', hemi:1.05, dk:.1,  tn:[.95,.62,.62], rain:0},
  {t:'夜',     fog:'#0d1424', den:.0105, sun:.5,  sc:'#9db8ff', hemi:.34, dk:.12, tn:[.06,.09,.19], rain:0, nt:1},
];
const AIDES = ['跡部勝資','小山田信茂']; // 本陣で勝頼を守る側近
const CHAMPS = ['土屋昌続','真田信綱','真田昌輝','原昌胤','内藤昌秀'];
const RANKS = [[0,'初陣の働き'],[6000,'なかなかの働き'],[14000,'見事な働き'],[25000,'一番槍の働き'],[38000,'一番手柄'],[50000,'天下に聞こえた働き']];
/* 難しさ。hurt=受ける傷の倍率, n=敵の数の倍率, up=引き起こしてもらえる回数 */
/* 現代編の銃。mag=弾倉の弾数, rate=1秒に撃つ数, rel=弾倉交換の秒数, pc=貫く人数 */
const GG = [{t:'小銃',mag:40,rate:6.5,rel:.8,sp:.011,pc:4},{t:'機関銃',mag:200,rate:9,rel:1.3,sp:.024,pc:5}];
/* 飛行機。fuel=飛べる秒数, wait=次に呼べるまでの秒数, v=速さ(m/秒), boost=加速中の速さ */
const AIR = {fuel:45, wait:35, v:27, boost:50, bomb:5, missile:8};
const GENGOAL = 300; // 現代編で、本陣が現れるまでに倒す人数
const LV = [
  {t:'やさしい', hurt:.5, fence:.45, n:.65, up:3, boss:.5, hata:.4},
  {t:'ふつう',   hurt:1,  fence:1,   n:1,   up:1, boss:1,  hata:1},
  {t:'難しい',   hurt:1,  fence:1,   n:1,   up:1, boss:1,  hata:1},
];
const ROLES = {
  teppo:{t:'鉄砲足軽', d:'銃が1丁多く、弾込めが早い'},
  yumi: {t:'弓足軽',   d:'弓を早く引ける。騎馬も一矢で倒す'},
  samurai:{t:'侍',     d:'柵の外から始まる。近くの武器の威力が2倍'},
  kiba: {t:'騎馬武者', d:'丈夫で速い馬に乗って始まる'},
};
/* 近くの武器。r=届く距離, arc=当たる広さ, n=一度に当たる人数, ki=使う気力, sp=振る速さ, dm=威力,
   st=踏み込みで近づく距離, brk=受けをくずす強さ, pow=吹き飛ばす強さ, fence=柵への威力, hz=左手の位置 */
const MEL = {
  katana:  {t:'刀',   v:'斬る', d:'速くて扱いやすい。3通りに斬る', f:'刀で斬り伏せた', r:2.8, arc:1.05, n:3, ki:9,  sp:2.3,  dm:1, st:1.4, brk:1, pow:1,   fence:5,  hz:0},
  yari:    {t:'槍',   v:'突く', d:'遠くまで届く。3回目は、上からたたきつける', f:'槍で突き伏せた', r:4.3, arc:.36, n:3, ki:7,  sp:2.5,  dm:2, st:2.9, brk:1, pow:1.1, fence:4,  hz:.42},
  naginata:{t:'薙刀', v:'薙ぐ', d:'広く振って、6人まで一度に斬る', f:'薙刀で薙ぎ倒した', r:3.5, arc:1.5, n:6, ki:16, sp:1.6,  dm:1, st:2,   brk:1, pow:1.1, fence:6,  hz:.36},
  kanabo:  {t:'金棒', v:'叩く', d:'重くて遅いが、受けられず吹き飛ばす', f:'金棒で叩き飛ばした', r:2.8, arc:.8, n:4, ki:19, sp:1.3,  dm:3, st:1.5, brk:3, pow:2.1, fence:18, hz:.04},
  nagae:   {t:'長槍', v:'突く', d:'約6mの長い槍。3回目は、上からたたきつける。近すぎると弱い', f:'長槍で突き伏せた', r:5.6, arc:.3, n:5, ki:11, sp:1.7,  dm:2, st:4.2, brk:1, pow:1.2, fence:4,  hz:.5},
  jumonji: {t:'十文字槍', v:'突く', d:'十の字の刃。突きの幅が広い。3回目は、上からたたきつける', f:'十文字槍で突き伏せた', r:4.1, arc:.68, n:4, ki:10, sp:2.05, dm:2, st:2.9, brk:1, pow:1.1, fence:5, hz:.42},
  tessen:  {t:'鉄扇', v:'打つ', d:'とても速い。「受ける」が得意で、弾や矢もはらい落とす', f:'鉄扇で打ち倒した', r:2.3, arc:1.05, n:2, ki:4, sp:3.1, dm:1, st:1.2, brk:1, pow:.9, fence:2, hz:0},
  odachi:  {t:'大太刀', v:'斬る', d:'とても長い刀。重くて遅いが、受けられず、まとめて斬る', f:'大太刀で斬り伏せた', r:3.7, arc:1.25, n:5, ki:18, sp:1.4, dm:2, st:1.5, brk:3, pow:1.5, fence:9, hz:.06},
};
/* 鉄砲。rel=弾込めの長さの倍率, sp=弾の散り, pc=多く貫く人数, fov=のぞいたときの広さ, blast=爆発の広さ */
const GUN = {
  hinawa:{t:'火縄銃', d:'弾込めが早く、続けて撃てる', rel:1,    sp:1,   pc:0, kick:1,   lord:1},
  naga:  {t:'長筒',   d:'遠くまで正確。3人まで貫くが弾込めは長め', rel:1.35, sp:.3,  pc:2, kick:1.1, lord:1.5, fov:23},
  ozutsu:{t:'大筒',   d:'当たった所が爆発する。弾込めはかなり長い', rel:1.8,  sp:1.7, pc:0, kick:2,   lord:2, blast:3.6},
};
/* 今日の合戦の特別ルール */
const MODS = [
  {id:'uma', t:'騎馬だらけ', d:'敵のほとんどが騎馬'},
  {id:'ashi',t:'足軽の大軍', d:'敵のほとんどが足軽'},
  {id:'kaze',t:'大風',       d:'煙はすぐ消え、矢が流される'},
  {id:'busho',t:'武将ぞろい', d:'名のある武将が次々に来る'},
  {id:'shike',t:'しけた火薬', d:'鉄砲がよく不発になる'},
];
const ACH = [
  ['tut','はじめの一歩','練習を最後までやる'],['w1','柵は守った','一番隊を退ける'],['win','勝ちどき','総大将の武田勝頼を討ち取る'],['hard','鬼武者','「難しい」で勝頼を討ち取る'],
  ['noff','味方思い','五番隊まで味方を一人も斬らない'],['bow','弓の名手','三番隊を弓だけで退ける'],['champ','武将きらい','1回の戦で武将を5人討ち取る'],['mikiri','見切りの達人','1回の戦で10回見切る'],
  ['ride','人馬一体','1回の戦で馬で15人はねる'],['bomb','花火師','焙烙玉1発で5人倒す'],['push','力くらべ','鍔迫り合いで3回押し勝つ'],['day','日々鍛錬','今日の合戦を3日守りぬく'],
  ['gen','時をこえた兵士','現代編で武田勝頼を倒す'],['air','空の王者','1回の戦で、飛行機から100人倒す'],['musou','一騎当千','現代編で500人倒す'],
  ['takeda','歴史を変える','武田軍で柵を破って勝つ'],['roles','何でも屋','4つの役目で一番隊を退ける'],
  ['night','夜目が利く','夜戦を守りぬく'],['chase','追いの名人','追撃戦で馬場信春を倒す'],['rear','しんがりの誉れ','殿で勝頼を逃がしきる'],['duel','無敗','勝ち抜き戦で8人を倒す'],['story','ある足軽の一日','物語を最後まで読む'],['zuk','物知り','武将図鑑をぜんぶ埋める'],
  ['jinkei','陣立ての勝ち','敵の陣形に強い陣形で、ぶつかって勝つ'],
  ['suke','助太刀','囲まれた味方を、一つの戦で3人助ける'],
  ['hashi','橋をかける','攻城戦で堀に橋をかける'],['maruta','丸太つき','丸太を3回ついて城門を破る'],['seirou','空からの一番乗り','井楼から城へ飛びこむ'],['naka','天守を取る','天守の中で城主を討つ'],['hensou','敵の姿','敵の鎧を着てまぎれこむ'],['ichi','長篠の一日','本当にあった順に、すべての場面を戦う'],
  ['rush','人馬の嵐','一度の大突撃で8人吹き飛ばす'],['yadome','矢止め','1つの戦で矢を5本打ち落とす'],['ubau','槍取り','敵の槍をつかんで奪う'],['hirumu','鬼の気迫','1つの戦で10人に武器を捨てさせる'],['kai','貝を止めろ','法螺貝の敵を倒す'],['busho','名将を育てる','家来を武将にする'],['ban','盤上の勝ち','陣取り盤で勝つ'],['ban2','盤の名人','陣取り盤で「強い」に勝つ'],
  ['fune','船奪い','敵の船を4そう奪う'],['machi','辻の主','城下町の戦いに勝つ'],['haya','風の使い','伝令の早駆けを成功させる'],['hime','篠姫の恩人','篠姫を助け出す'],['kiba','馬上無双','馬上の一騎打ちに勝ちぬく'],['tou','塔の頂','百段の塔を登りきる'],['yado','よく眠る者','夜の陣地で朝を迎える'],['meshi','飯たき名人','ふっくらした飯をたく'],['hiki','引き斬り','つばぜり合いから引いて斬る'],['tai','体で戦う','1つの戦で体術を20回当てる'],['aid','命の恩人','1つの戦で味方を5人助ける'],['hako','背負う者','傷ついた味方を安全な所へ運ぶ'],['nise','はかりごと','うその旗を立てる'],['shiro','大きな城','城の建物をすべて完成させる'],['shashin','絵になる一枚','写真をとる'],
  ['shi','長篠の証人','史実の長篠を最後まで戦いぬく'],['furu','古強者ごろし','1回の戦で、かぶとや金の飾りの古強者を15人倒す'],['nasake','情け深い武士','1回の戦で、命乞いをする敵を5人見のがす'],['todome','情けの一太刀','1回の戦で、とどめを10回さす'],['oke','雨の奇襲','桶狭間で今川義元を討つ'],['kawa','車がかり破り','川中島で上杉謙信に勝つ'],['seki','天下分け目','関ヶ原を戦いぬく'],['osa','日本一の兵','大坂夏の陣で三度の突撃をやりとげる'],['tabi','天下への旅','桶狭間から大坂までを戦いぬく'],['minna','みんなで帰ろう','8人以上の仲間と旅を終える'],['bugu','名物集め','名のある武具を5つ集める'],['dai','大決戦の勝者','三つの戦を休みなく勝ちぬく'],['mitu','三方の守り手','三つの戦場を守りぬく'],['sen','千人破り','千人の大乱戦に勝つ'],['zen','最後の一人','全滅するまでの戦に勝つ'],['sei','百人の火','大斉射で15人以上を倒す'],['tot','百人の先頭','百人の総突撃を命じる'],['rvg','返り討ち','仕返しに来た強敵を倒す'],['oo','大男たおし','金棒の大男を倒す'],['tak','太鼓止め','敵の太鼓役を倒す'],['tss','扇の達人','1回の戦で、鉄扇で10回受ける'],['nok','生き残りの隊','名のついた兵を5人にする'],['ro','城は落ちず','長篠城を守りぬく'],['sana','日の本一の兵','真田丸を守り、打って出る'],['siro','城落とし','攻城戦で天守を落とす'],['hata','旗取り名人','敵の旗を3本うばう'],['cart','荷は届いた','荷車を最後まで守る'],['goei','頼れる護衛','若殿を送り届ける'],['yabu','馬上の名手','流鏑馬に合格する'],['mato','百発百中','鉄砲の的当てに合格する'],['endl','底なしの力','無限の乱戦で100人倒す'],['cap','情けの心','降参した敵を捕らえる'],['rival','好敵手','鬼頭三郎太に5回勝つ'],['tenka','天下人','すべての国を手に入れる'],
];
const UPS = [
  {id:'fast', t:'早合', d:'一発分の火薬と弾を入れた筒。弾込めが速くなり、手順も3つから2つに減る', f:()=>{S.reload*=.75;S.quick=true},ok:()=>!S.quick},
  {id:'gun', t:'控えの銃', d:'持ち替えられる銃が1丁増える', f:()=>S.guns.push(0), ok:()=>S.guns.length<5},
  {id:'fix', t:'柵を直す', d:'馬防柵の体力が半分回復する', f:()=>S.fence=Math.min(CONFIG.fenceHp,S.fence+CONFIG.fenceHp/2), ok:()=>S.fence<CONFIG.fenceHp*.9},
  {id:'big', t:'大筒の弾', d:'弾が後ろの敵ひとりにも届く', f:()=>S.pierce=1, ok:()=>!S.pierce},
  {id:'bomb', t:'焙烙玉を増やす', d:'隊ごとに使える数が2つ増える', f:()=>S.maxBomb+=2, ok:()=>S.maxBomb<6},
  {id:'cover', t:'火縄の雨覆い', d:'不発と、雨で火縄が消えることが半分に減る', f:()=>S.dry=true, ok:()=>!S.dry},
  {id:'ya', t:'矢を増やす', d:'使える矢が12本増える', f:()=>S.maxYa+=12, ok:()=>S.maxYa<60},
  {id:'ally', t:'腕利きの味方', d:'左右の鉄砲隊がよく当てるようになる', f:()=>S.ally+=.12, ok:()=>S.ally<.35},
];

const $=i=>document.getElementById(i), R=Math.random, rr=(a,b)=>a+R()*(b-a), clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), mix=(a,b,t)=>a+(b-a)*t, PI=Math.PI;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
let S=null,mode='title',T=0,best=0,muted=false,touch=matchMedia('(pointer:coarse)').matches||/Android|iPhone|iPad/i.test(navigator.userAgent);let lite=0,U6=1,fpsN=0;const BIG=[];
const store={get(k,d){try{const v=localStorage.getItem('nagashino-'+k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem('nagashino-'+k,JSON.stringify(v))}catch(e){}},del(k){try{localStorage.removeItem('nagashino-'+k)}catch(e){}}};
try{best=+localStorage.getItem('nagashino-best-3d')||0}catch(e){}
document.body.classList.toggle('touch',touch);

/* later：ゲーム内の時計で、少し後に動かす（休止中は止まる） */
let amb=0,todo=[];const later=(ms,f)=>todo.push({t:ms/1000,f});

/* ===== 音：すべてブラウザの中で合成 ===== */
let ac,out,muf,verb,noise,rumble,rainG,jetG;
function initAudio(){try{
  if(!ac){ac=new (window.AudioContext||window.webkitAudioContext)();
    const n=ac.sampleRate*2;noise=ac.createBuffer(1,n,ac.sampleRate);const d=noise.getChannelData(0);for(let i=0;i<n;i++)d[i]=R()*2-1;
    out=ac.createDynamicsCompressor();out.threshold.value=-14;out.ratio.value=6;muf=ac.createBiquadFilter();muf.type='lowpass';muf.frequency.value=20000;out.connect(muf).connect(ac.destination);
    const ir=ac.createBuffer(2,ac.sampleRate*2.6,ac.sampleRate);for(let ch=0;ch<2;ch++){const q=ir.getChannelData(ch);for(let i=0;i<q.length;i++)q[i]=(R()*2-1)*Math.pow(1-i/q.length,3.2)}
    verb=ac.createConvolver();verb.buffer=ir;const vg=ac.createGain();vg.gain.value=.5;verb.connect(vg).connect(out);
    const s=ac.createBufferSource(),f=ac.createBiquadFilter(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain();rumble=ac.createGain();rumble.gain.value=0;
    s.buffer=noise;s.loop=true;f.type='lowpass';f.frequency.value=130;l.frequency.value=8.5;lg.gain.value=.5;g.gain.value=.6;l.connect(lg).connect(g.gain);s.connect(f).connect(g).connect(rumble).connect(out);s.start();l.start();
    const rs=ac.createBufferSource(),rf=ac.createBiquadFilter();rainG=ac.createGain();rainG.gain.value=0;rs.buffer=noise;rs.loop=true;rf.type='bandpass';rf.frequency.value=2600;rf.Q.value=.4;rs.connect(rf).connect(rainG).connect(out);rs.start();
    jetG=ac.createGain();jetG.gain.value=0;for(const [f,q,v] of [[240,.6,1.5],[1500,1.2,.55],[3300,6,.3]]){const a=ac.createBufferSource(),b=ac.createBiquadFilter(),c=ac.createGain();a.buffer=noise;a.loop=true;a.playbackRate.value=.9;b.type='bandpass';b.frequency.value=f;b.Q.value=q;c.gain.value=v;a.connect(b).connect(c).connect(jetG);a.start()}jetG.connect(out)}
  if(window.VOICES&&!initAudio.v){initAudio.v=1;for(const k in VOICES){const b=atob(VOICES[k]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);ac.decodeAudioData(u.buffer,q=>{vb[k]=q},()=>{})}}
  ac.resume().catch(()=>{})}catch(e){}}
/* vo：録った声を鳴らす。far=遠さ(0〜1)で、こもらせて響きを増やす */
const vb={},vLast={};let vN=0;
function vo(k,vol=1,pan=0,far=0,rate=1){if(Array.isArray(k)){const l=k.filter(q=>vb[q]&&q!==vLast[k[0]]);const q=l[R()*l.length|0];if(!q)return false;vLast[k[0]]=q;k=q}
  if(!ac||!vb[k])return false;if(muted||(vN>=11&&vol<.7))return true;const s=ac.createBufferSource(),g=ac.createGain(),f=ac.createBiquadFilter(),w=ac.createGain();s.buffer=vb[k];s.playbackRate.value=rate;f.type='lowpass';f.frequency.value=mix(9000,1300,far);g.gain.value=vol;w.gain.value=.25+far*.7;s.connect(f).connect(g);let o=g;if(ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=clamp(pan,-1,1);g.connect(o)}o.connect(out);o.connect(w).connect(verb);vN++;s.onended=()=>vN--;s.start();return true}
const PAIN=['gua1','gua2','gya','aa','ugu','yarareta'],WAR=['orya','sei','toa','da','uo2'],BARK=['mada2','koi','hirumu','ose','uo1','orya','toa','kakare','da'];
/* 画面に出た言葉に合う声 */
const LINES={'寝返りだ！':'uragiri','二の柵へ下がれ！':'saku2','三の柵へ下がれ！':'saku2','敵の鉄砲隊が構えた！':'fuse','逃がすな！':'nigasu','申し上げます！':'msg','進め！':'susume','守れ！':'mamore','引け！':'hike','敵は総崩れだ！':'kuzure','味方がくずれた！':'mikata','組頭を討ち取った。隊がくずれる':'kumi','鉄の鳥だ！　逃げろ！':'nani','ここは……長篠？':'r_open','砲撃を要請':'r_arty','敵の本陣を発見':'r_lord','騎馬隊の突撃が来る':'totu','化け物だ！　逃げろ！':'bake','鉄砲が止まらぬ！':'tama','撃ち方、始め':'utikata','かかれ！':'kakare','放て！':'hanate','構え':'kamae','槍ぶすま！':'yari','しっかりしろ！':'shikkari','大将が来た':'boss','武田の本陣':'hirumu','武田勝頼、討ち取ったり':'uti','われこそは総大将なり':'ware','まだ終わらぬ！　者ども、かかれ':'mada','武田の名にかけて、ここは退かぬ':'hiku','殿には指一本ふれさせぬ':'aide','いざ、勝負':'shobu','柵から出て、われと勝負せよ':'hisho','左から回り込んできた！':'flank','右から回り込んできた！':'flank','敵が逃げ出した':'nige','盾をかまえた敵が来る':'enemy','騎馬が来る':'enemy','味方を斬ってしまった！':'ff'};
const speak=t=>{const k=LINES[t];if(k)vo(k,.95,0,.08,k==='ff'?1.05:1)};
function hiss(type,f0,f1,len,vol,wet=0,pan=0,when=0,q=1){if(!ac||muted)return;const t=ac.currentTime+when,s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();
  s.buffer=noise;f.type=type;f.Q.value=q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+len);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0008,t+len);
  s.connect(f).connect(g);let o=g;if(ac.createStereoPanner){o=ac.createStereoPanner();o.pan.value=clamp(pan,-1,1);g.connect(o)}o.connect(out);if(wet){const w=ac.createGain();w.gain.value=wet;o.connect(w).connect(verb)}s.start(t,R()*1.2,len+.05)}
function tone(type,a,b,len,vol,wet=0,when=0,att=.004){if(!ac||muted)return;const t=ac.currentTime+when,o=ac.createOscillator(),g=ac.createGain(),f=ac.createBiquadFilter();f.type='lowpass';f.frequency.value=1100;
  o.type=type;o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+len);g.gain.setValueAtTime(.0008,t);g.gain.exponentialRampToValueAtTime(vol,t+att);g.gain.exponentialRampToValueAtTime(.0008,t+len);
  o.connect(f).connect(g).connect(out);if(wet){const w=ac.createGain();w.gain.value=wet;g.connect(w).connect(verb)}o.start(t);o.stop(t+len+.05)}
function tone2(f,len,vol,p){if(!ac||muted)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.0005,t+len);o.connect(g);let q=g;if(ac.createStereoPanner){q=ac.createStereoPanner();q.pan.value=clamp(p,-1,1);g.connect(q)}q.connect(out);q.connect(verb);o.start(t);o.stop(t+len+.02)}
const sfx={
  rifle(m){hiss('highpass',2600,900,.045,.9,.3);hiss('lowpass',m?3800:4800,180,.24,m?1.25:1.15,.55);tone('sine',m?135:165,38,.2,1.1,.25);tone('triangle',m?240:310,60,.07,.7,.1)},
  step2(){hiss('lowpass',260,90,.13,.32,.1);tone('sine',88,46,.16,.3,.2)},
  punch(){hiss('lowpass',900,160,.09,.75);tone('sine',190,60,.1,.6)},
  launch(){hiss('bandpass',900,2600,.7,1,.6);hiss('lowpass',5000,90,.4,1.2,.8)},
  shot(){hiss('highpass',2600,900,.09,.9,.5);hiss('lowpass',7000,120,.55,1.1,.9);tone('sine',170,34,.4,1.2,.5)},
  far(pan,v){hiss('lowpass',1700,140,.5,v,1,pan);tone('sine',110,40,.22,v*.7,.6)},
  boom(){hiss('lowpass',2600,45,1.6,1.5,1.2);tone('sine',95,22,1.1,1.6,.6);hiss('highpass',1500,500,.2,.6,.6)},
  hit(){tone('square',1500,700,.05,.16);hiss('bandpass',2400,1100,.1,.45,0,0,0,2)},
  thud(p){hiss('lowpass',520,70,.3,.7,.2,p);tone('sine',90,40,.2,.5)},
  wood(p){hiss('bandpass',620,240,.22,1.1,.3,p,0,3);tone('triangle',170,70,.16,.5)},
  neigh(p){if(!ac||muted)return;const t=ac.currentTime,o=ac.createOscillator(),l=ac.createOscillator(),lg=ac.createGain(),g=ac.createGain(),f=ac.createBiquadFilter();o.type='sawtooth';o.frequency.setValueAtTime(620,t);o.frequency.linearRampToValueAtTime(1150,t+.18);o.frequency.exponentialRampToValueAtTime(380,t+.95);l.frequency.value=13;lg.gain.value=90;l.connect(lg).connect(o.frequency);f.type='bandpass';f.frequency.value=1500;f.Q.value=1.3;g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(.13,t+.1);g.gain.exponentialRampToValueAtTime(.001,t+1);o.connect(f).connect(g).connect(out);const w=ac.createGain();w.gain.value=.6;g.connect(w).connect(verb);o.start(t);l.start(t);o.stop(t+1.05);l.stop(t+1.05)},
  cry(v=.2){if(vo(['crowd1','crowd2'],Math.min(1,v*3.4),rr(-.3,.3),clamp(1-v*4,.1,.8),rr(.94,1.06)))return;if(!ac||muted)return;const t=ac.currentTime,b=ac.createGain();b.gain.setValueAtTime(.001,t);b.gain.linearRampToValueAtTime(v,t+.5);b.gain.linearRampToValueAtTime(v*.8,t+1.7);b.gain.exponentialRampToValueAtTime(.001,t+3);
    for(const [f,q,k] of [[480,5,1],[850,6,.8],[2500,5,.16]]){const n=ac.createBiquadFilter(),g=ac.createGain();n.type='bandpass';n.frequency.value=f;n.Q.value=q;g.gain.value=k;b.connect(n).connect(g);g.connect(out);g.connect(verb)}
    for(let i=0;i<16;i++){const o=ac.createOscillator(),p=rr(115,230);o.type='sawtooth';o.frequency.setValueAtTime(p*.85,t);o.frequency.linearRampToValueAtTime(p*1.15,t+rr(.3,.8));o.frequency.linearRampToValueAtTime(p*.8,t+3);o.connect(b);o.start(t+R()*.25);o.stop(t+3)}},
  horn(){for(const k of [1,1.5]){tone('sawtooth',146*k,196*k,2.2,.16,.9,0,.3);tone('sawtooth',196*k,220*k,1.8,.14,.9,1.7,.2)}},
  taiko(){for(const w of [0,.36,.54,.9]){tone('sine',120,48,.4,.8,.7,w);hiss('lowpass',800,100,.09,.4,.4,0,w)}},
  clang(p,v=.3){for(const f of [2100,3170,4630])tone2(f*rr(.93,1.07),rr(.12,.32),v*.3,p);hiss('highpass',5200,3000,.05,v,.3,p)},
  yell(p,v,f=.2){vo(WAR,v,p,f,rr(.9,1.12))},
  scream(p,v=.2){if(vo(PAIN,Math.min(1,v*2.1),p,clamp(.75-v*2,0,.75),rr(.86,1.14)))return;if(!ac||muted)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain(),l=rr(.35,.7),b=rr(190,300);o.type='sawtooth';o.frequency.setValueAtTime(b,t);o.frequency.linearRampToValueAtTime(b*1.45,t+.09);o.frequency.exponentialRampToValueAtTime(b*.55,t+l);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.04);g.gain.exponentialRampToValueAtTime(.001,t+l);o.connect(g);const pn=ac.createStereoPanner?ac.createStereoPanner():ac.createGain();if(pn.pan)pn.pan.value=clamp(p,-1,1);for(const [f,q,k] of [[760,6,1],[1250,7,.7],[2700,7,.2]]){const n=ac.createBiquadFilter(),h=ac.createGain();n.type='bandpass';n.frequency.value=f;n.Q.value=q;h.gain.value=k;g.connect(n).connect(h).connect(pn)}pn.connect(out);pn.connect(verb);o.start(t);o.stop(t+l+.05)},
  arrows(p){for(let i=0;i<7;i++)hiss('bandpass',rr(2600,4200),900,.3,.22,.3,p+rr(-.4,.4),i*.06+R()*.05,8)},
  slash(){hiss('bandpass',900,4200,.16,.7,.1,0,0,2)},
  bow(){tone('triangle',310,120,.16,.5,.2);hiss('bandpass',2600,700,.14,.5,.1,0,0,3)}, draw(){hiss('bandpass',420,760,.5,.16,0,0,0,9)},
  fizz(){hiss('highpass',5200,2600,.5,.28,.1)}, powder(){hiss('highpass',3600,5200,.22,.3)}, ram(){hiss('bandpass',900,500,.12,.6,0,0,0,5);tone('triangle',420,190,.09,.4)},
  ring(){if(!ac||muted)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.value=3650;g.gain.setValueAtTime(.09,t);g.gain.exponentialRampToValueAtTime(.0006,t+4.2);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+4.3)},
  click(){hiss('bandpass',3200,2200,.035,.5,0,0,0,4)}, whiz(p){hiss('bandpass',3800,900,.22,.8,.1,p,0,7)}, hurt(){hiss('lowpass',420,60,.35,1.2);tone('sine',70,30,.3,1)},
};

/* ===== 3Dの準備 ===== */
const cv=$('cv');let ren;
for(const o of [{antialias:(devicePixelRatio||1)<2,powerPreference:'high-performance'},{antialias:false},{antialias:false,precision:'mediump',powerPreference:'low-power'}])try{ren=new THREE.WebGLRenderer({canvas:cv,...o});break}catch(e){ren=null}if(!ren){window.bad6&&bad6('このブラウザでは3Dを表示できません。Chrome（クローム）で開いてください。');throw new Error('WebGLが使えません')}
const QS=['auto','low','mid','high'];let ql=store.get('q','auto');if(!QS.includes(ql))ql='auto';let crN=999;const prOf=()=>Math.min(devicePixelRatio||1,ql==='low'?.9:ql==='mid'?1.4:ql==='high'?2:touch?1.6:2);let pr=prOf();ren.toneMapping=THREE.ACESFilmicToneMapping;ren.toneMappingExposure=1.05;ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(60,1,.03,900);scene.add(cam);
const FOG=new THREE.Color('#b9a68c');scene.fog=new THREE.FogExp2(FOG,.0068);
const SUN=new THREE.Vector3(-.5,.36,-.62).normalize();
const sun=new THREE.DirectionalLight('#ffd7a0',4.2);sun.castShadow=true;sun.shadow.mapSize.set(touch?1024:2048,touch?1024:2048);
const hemi=new THREE.HemisphereLight('#c9d3dc','#5d4a30',1.25);
{const s=sun.shadow.camera;s.left=-26;s.right=26;s.top=30;s.bottom=-22;s.near=5;s.far=130}sun.shadow.bias=-.0006;sun.shadow.normalBias=.04;sun.target.position.set(0,0,-18);sun.position.copy(SUN).multiplyScalar(65).add(sun.target.position);scene.add(sun,sun.target);
scene.add(hemi);
const uSc={value:new THREE.Color(0,0,0)},uT={value:0},uDk={value:0},uTn={value:new THREE.Vector3(1,1,1)},uDen={value:.0068},uE={value:1},uSn={value:0},uWd={value:.35},uMk={value:new THREE.Color(.85,.8,.7)},uNb={value:new THREE.Color('#d9a514')};const WKW=128,WKH=192,WKD=new Uint8Array(WKW*WKH*4),wkTex=new THREE.DataTexture(WKD,WKW,WKH);wkTex.magFilter=wkTex.minFilter=THREE.LinearFilter;wkTex.needsUpdate=true;const uWk={value:wkTex},uWet={value:0},uWs={value:new THREE.Color('#888')};const SEA={tint:{value:new THREE.Color('#ffffff')}};let PLT=null;
const skyMat=new THREE.ShaderMaterial({defines:{OCT:5},side:THREE.BackSide,depthWrite:false,fog:false,uniforms:{uT,uDk,uTn,uE,uSc,sd:{value:SUN},fg:{value:FOG}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform vec3 sd,fg,uTn,uSc;uniform float uT,uDk,uE;
  float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<OCT;i++){s+=a*n(p);p=p*2.07+3.1;a*=.5;}return s;}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(vec3(.62,.5,.37),vec3(.1,.17,.27),pow(y,.5));
  vec2 p=v.xz/(y+.16)*1.25+uT*.006;float k=fb(p+fb(p*1.7)*.7),m=smoothstep(.36,.62,k);float s=max(dot(v,sd),0.);
  vec3 cl=mix(vec3(.12,.12,.15),vec3(.9,.62,.38),(1.-smoothstep(.36,.66,k))*.75+pow(s,5.)*.5);c=mix(c,cl,m*smoothstep(.0,.22,y)*.92);
  c+=vec3(1.,.62,.28)*(pow(s,7.)*.55+pow(s,90.)*2.+pow(s,1200.)*14.)*(1.-m*.55);
  c=mix(fg+vec3(1.,.6,.25)*pow(s,5.)*.35*uE,c*uTn,smoothstep(-.01,.2,v.y));c=mix(c,fg*(.84+.25*k)*(vec3(1.)+uSc*pow(s,5.)*.8),uDk);c=mix(fg*(vec3(1.)+uSc*pow(s,5.)),c,smoothstep(.04,.04+.55*max(.2,uDk),v.y));gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});
const sky=new THREE.Mesh(new THREE.SphereGeometry(700,32,20),skyMat);sky.frustumCulled=false;
{const s=new THREE.Scene();s.add(sky);const g=new THREE.PMREMGenerator(ren);scene.environment=g.fromScene(s,.02,1,900).texture;s.remove(sky);scene.add(sky)}

/* ----- 手作りの模様（テクスチャ） ----- */
function tex(w,h,fn,srgb=true){const k=document.createElement('canvas');k.width=w;k.height=h;fn(k.getContext('2d'),w,h);const t=new THREE.CanvasTexture(k);t.wrapS=t.wrapT=THREE.MirroredRepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
const lat=new Float32Array(65536).map(()=>R());
const vn=(x,y)=>{const i=Math.floor(x),j=Math.floor(y);let f=x-i,g=y-j;f=f*f*(3-2*f);g=g*g*(3-2*g);const a=(p,q)=>lat[((q&255)<<8)|(p&255)];return mix(mix(a(i,j),a(i+1,j),f),mix(a(i,j+1),a(i+1,j+1),f),g)};
const fbm=(x,y,o=5)=>{let s=0,a=.5;for(let i=0;i<o;i++){s+=a*vn(x,y);x=x*2.03+17;y=y*2.03+9;a*=.5}return s};
const px=(fn)=>(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const c=fn(x,y);d.data[i]=c[0];d.data[i+1]=c[1];d.data[i+2]=c[2];d.data[i+3]=255}g.putImageData(d,0,0)};
const gField=(x,y)=>clamp(fbm(x/26,y/26,6)*1.15+(lat[(y*613+x*37)&65535]-.5)*.22,0,1);
const tGround=tex(512,512,px((x,y)=>{const n=gField(x,y),v=120+n*150;return[v,v*.97,v*.9]})),tGB=tex(512,512,px((x,y)=>{const v=gField(x,y)*255;return[v,v,v]}),false);
for(const t of [tGround,tGB])t.repeat.set(110,90);
const wood=(a,b)=>px((x,y)=>{const n=fbm(x/5,y/90,4)*.75+fbm(x/1.6,y/60,2)*.35;return a.map((v,i)=>mix(v,b[i],clamp(n*1.3-.2,0,1)))});
const tWood=tex(128,512,wood([58,36,20],[176,126,80])),tStock=tex(128,512,wood([48,18,8],[142,72,34]));
const tCloth=tex(64,160,(g,w,h)=>{g.fillStyle='#000';g.fillRect(0,0,w,h);g.fillStyle='#fff';const d=(x,y,r)=>{g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*1.45,y);g.lineTo(x,y+r);g.lineTo(x-r*1.45,y);g.fill()};d(32,30,9);d(32,52,9);d(17,41,9);d(47,41,9)},false);
const tNobu=tex(64,160,(g,w)=>{g.fillStyle='#000';g.fillRect(0,0,64,160);g.strokeStyle=g.fillStyle='#fff';for(const y of [32,80,128]){g.lineWidth=5;g.beginPath();g.arc(32,y,17,0,7);g.stroke();g.lineWidth=3;g.strokeRect(26,y-6,12,12)}},false);
const tPuff=tex(128,128,(g,w,h)=>{const d=g.createImageData(w,h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const r=Math.hypot(x-63.5,y-63.5)/64,n=fbm(x/17+40,y/17,5);const a=clamp((1-r)*1.9-(1-n)*1.05,0,1)*clamp((1-r)*4,0,1);d.data[i]=d.data[i+1]=d.data[i+2]=150+n*150;d.data[i+3]=a*255}g.putImageData(d,0,0)},false);

/* ----- 形を作る道具 ----- */
const col=h=>new THREE.Color(h);
/* loft：輪を順につないで、なめらかな体の形を作る。輪=[x,y,z,横半径,縦半径,傾き] */
function loft(rings,seg=12){const p=[],uv=[],ix=[];rings.forEach(([x,y,z,a,b,t=0],i)=>{for(let j=0;j<=seg;j++){const q=j/seg*PI*2,u=Math.cos(q)*a,v=Math.sin(q)*b;p.push(x+u,y+v*Math.cos(t),z+v*Math.sin(t));uv.push(j/seg,i/(rings.length-1))}});
  const n=seg+1;for(let i=0;i<rings.length-1;i++)for(let j=0;j<seg;j++){const A=i*n+j,B=A+1,C=A+n,D=C+1;ix.push(A,B,C,B,D,C)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const N=g.attributes.normal;for(let i=0;i<rings.length;i++){const a=i*n,b=a+seg,x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}return g}
const UP=-PI/2,DN=PI/2,O=new THREE.Object3D();
const at=(g,c,x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>{O.position.set(x,y,z);O.rotation.set(rx,ry,rz);O.scale.set(sx,sy,sz);O.updateMatrix();return[g.clone().applyMatrix4(O.matrix),col(c)]};
function merge(list){const P=[],N=[],C=[];for(const [g0,c] of list){const g=g0.index?g0.toNonIndexed():g0,p=g.attributes.position,n=g.attributes.normal;const c9=g.attributes.c9;for(let i=0;i<p.count;i++){P.push(p.getX(i),p.getY(i),p.getZ(i));N.push(n.getX(i),n.getY(i),n.getZ(i));c9?C.push(c9.getX(i)*c.r,c9.getY(i)*c.g,c9.getZ(i)*c.b):C.push(c.r,c.g,c.b)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));return g}
const Bx=(x,y,z)=>new THREE.BoxGeometry(x,y,z),Cy=(a,b,h,s=8)=>new THREE.CylinderGeometry(a,b,h,s),Sp=(r,a=10,b=8)=>new THREE.SphereGeometry(r,a,b),To=(r,t,arc=PI*2,s=6,n=20)=>new THREE.TorusGeometry(r,t,s,n,arc);
const segLoft=(a,b,r0,r1,s=8)=>{const v=new THREE.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]),L=v.length(),g=Cy(r1,r0,L,s);O.position.set((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2);O.scale.set(1,1,1);O.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),v.normalize());O.updateMatrix();return g.applyMatrix4(O.matrix)};
function fogX(m){let f=null;m.customProgramCacheKey=()=>'fx'+(f?f.toString():'');const w=(q,rn)=>{if(f)f(q,rn);q.uniforms.uSd={value:SUN};q.uniforms.uSc=uSc;
  q.vertexShader=q.vertexShader.replace('#include <fog_pars_vertex>','#include <fog_pars_vertex>\n#ifdef USE_FOG\nvarying vec3 vFw;\n#endif').replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\nvFw=mvPosition.xyz*mat3(viewMatrix);\n#endif');
  q.fragmentShader=q.fragmentShader.replace('#include <fog_pars_fragment>','#include <fog_pars_fragment>\n#ifdef USE_FOG\nvarying vec3 vFw;uniform vec3 uSd,uSc;\n#endif').replace('#include <fog_fragment>','#ifdef USE_FOG\n{float ff=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth);float ss=pow(max(dot(normalize(vFw),uSd),0.),5.);gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor*(vec3(1.)+uSc*ss),ff);}\n#endif')};
  Object.defineProperty(m,'onBeforeCompile',{configurable:true,get:()=>w,set:v=>{f=v}});return m}
const std=(o)=>fogX(new THREE.MeshStandardMaterial(o));

/* ----- 馬（前は+z） ----- */
const W1='#ffffff',DK='#30241d',RD='#ff5030',GD='#ffc24a';
const gHBody=merge([
  at(loft([[0,1.16,-.95,.02,.02],[0,1.15,-.9,.16,.18],[0,1.13,-.72,.265,.29],[0,1.1,-.45,.275,.3],[0,1.05,-.1,.27,.315],[0,1.05,.2,.265,.32],[0,1.08,.45,.235,.31],[0,1.12,.64,.17,.23],[0,1.14,.73,.06,.09],[0,1.14,.74,.001,.001]],16),W1),
  at(loft([[0,1.4,-.38,.02,.02],[0,1.36,-.34,.22,.08],[0,1.35,-.1,.25,.075],[0,1.37,.14,.22,.08],[0,1.42,.2,.02,.03]],12),'#3a1c10'),
  ...[-1,1].flatMap(s=>[at(Bx(.02,.46,.42),'#5a2a18',s*.285,1.08,-.1,0,0,s*.06),at(Bx(.03,.12,.1),'#111',s*.31,.78,.02)]),
  at(To(.27,.018,PI*2,5,18),RD,0,1.12,.52,.25,0,0,1,1.1,1),...[-.18,-.09,0,.09,.18].map(x=>at(Cy(.012,.03,.14,6),RD,x,.84+Math.abs(x)*.5,.62)),
  at(To(.27,.016,PI*2,5,18),RD,0,1.13,-.6,-.5,0,0,1,1.1,1)]);
const mane=[];for(let i=0;i<9;i++){const k=i/8;mane.push(at(Bx(.05,.17,.13),DK,rr(-.02,.02),mix(.2,.68,k),mix(-.16,.27,k),-.75+rr(-.2,.2),0,rr(-.25,.25)))}
const gHHead=merge([
  at(loft([[0,-.16,-.1,.17,.26,-.75],[0,.08,.04,.135,.23,-.75],[0,.3,.2,.1,.17,-.75],[0,.5,.34,.085,.125,-.6],[0,.6,.4,.07,.09,-.4]],12),W1),
  at(loft([[0,.63,.3,.02,.02,.7],[0,.61,.35,.075,.1,.7],[0,.52,.47,.085,.125,.75],[0,.38,.62,.06,.09,.75],[0,.26,.75,.052,.066,.75],[0,.2,.82,.05,.058,.75],[0,.18,.845,.01,.01,.75]],12),W1),
  at(loft([[0,.24,.77,.054,.066,.75],[0,.19,.835,.052,.06,.75],[0,.17,.86,.01,.01,.75]],10),'#57463c'),
  ...mane,at(Bx(.05,.18,.04),DK,0,.6,.47,.6),
  ...[-1,1].flatMap(s=>[at(new THREE.ConeGeometry(.032,.14,7),W1,s*.055,.74,.34,.1,0,-s*.25),at(Sp(.021),'#050303',s*.075,.53,.5),at(Sp(.012),'#050303',s*.036,.215,.825),at(segLoft([s*.09,.6,.4],[s*.06,.3,.7],.009,.009,5),RD)]),
  at(To(.075,.01,PI*2,5,14),RD,0,.33,.67,-.8,0,0,1,1.3,1),at(To(.1,.01,PI*2,5,14),RD,0,.54,.46,-.8,0,0,1,1.35,1)]);
const gHTail=merge([at(loft([[0,0,0,.05,.05,DN],[0,-.12,-.14,.075,.075,1.2],[0,-.45,-.24,.085,.07,DN],[0,-.75,-.26,.03,.03,DN],[0,-.8,-.26,.002,.002,DN]],8),DK)]);
const gHU=merge([at(loft([[0,.16,0,.05,.09,DN],[0,.06,0,.1,.15,DN],[0,-.18,0,.08,.105,DN],[0,-.4,0,.052,.062,DN],[0,-.5,0,.052,.06,DN]],10),W1)]);
const gHL=merge([at(loft([[0,.03,0,.048,.055,DN],[0,-.1,0,.04,.045,DN],[0,-.28,0,.031,.036,DN],[0,-.38,.0,.042,.046,DN]],9),'#8a7a6e'),at(loft([[0,-.37,0,.043,.047,DN],[0,-.43,.02,.05,.058,DN],[0,-.5,.03,.062,.075,DN],[0,-.501,.03,.001,.001,DN]],9),'#241a14')]);

/* ----- 武者（腰が原点） ----- */
const lace='#e8c9a0',cl='#454a5e';
/* 頂点ごとに色を重ねる（かげ・泥）。計算は作るときの1回だけ */
const bk=(g,f)=>{const c=g.attributes.color,p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<c.count;i++){const k=f(p.getX(i),p.getY(i),p.getZ(i),n.getX(i),n.getY(i),n.getZ(i));if(k.length)c.setXYZ(i,mix(c.getX(i),.2,k[1])*k[0],mix(c.getY(i),.145,k[1])*k[0],mix(c.getZ(i),.09,k[1])*k[0]);else c.setXYZ(i,c.getX(i)*k,c.getY(i)*k,c.getZ(i)*k)}return g};
const plate=(r0,r1,h,a,w,rz)=>new THREE.CylinderGeometry(r0,r1,h,3,1,true,a-w/2,w).scale(1,1,rz);
/* ----- 胴：肩が広く、腰がしまった体つき。'to'は着る人の色、'tt'は金具・ひも・帯など色の変わらない物 ----- */
const band=(y,h,a,b,f=.008,s=18,oz=0)=>loft([[0,y-h/2,oz,a+f*.6,b+f*.6,UP],[0,y-h/2+.004,oz,a+f+.003,b+f+.003,UP],[0,y+h/2-.012,oz,a+.001,b+.001,UP],[0,y+h/2,oz,a-.006,b-.006,UP]],s);
const DO22=[[.035,.158,.128,0],[.098,.163,.133,.002],[.161,.174,.143,.006],[.224,.186,.153,.01],[.287,.196,.16,.012],[.345,.199,.158,.01]];
const sod=(s,q)=>{const w=1.62,r=.132+q*.006;return[s*(.128+q*.0085),.468-q*.056,-.004,0,0,s*(.07+q*.05),1,1,1.12,r,w]};
const gTorso=bk(merge([
  at(loft([[0,-.13,0,.142,.115,UP],[0,-.02,0,.14,.112,UP],[0,.1,.002,.146,.118,UP],[0,.25,.008,.176,.135,UP],[0,.36,.006,.196,.135,UP],[0,.415,-.004,.196,.115,UP],[0,.452,-.012,.142,.09,UP],[0,.485,-.012,.076,.07,UP],[0,.52,-.01,.01,.01,UP]],16),'#70707c'),
  ...DO22.map(([y,a,b,o],i)=>at(band(y,.071,a,b,.009,20,o),i>4?'#eeeef4':i%2?'#dcdce4':W1)),
  /* 胸板と、わきの板 */
  at(loft([[0,.372,.012,.17,.146,UP],[0,.38,.012,.176,.15,UP],[0,.418,.008,.155,.13,UP],[0,.424,.008,.147,.122,UP]],20),W1),
  /* 草摺：7枚のたれ。4段ずつ、すそが広がる */
  ...[...Array(7)].flatMap((_,i)=>[0,1,2,3].map(q=>at(plate(.176+q*.024,.202+q*.026,.075,i/7*PI*2,.76-q*.025,.86),q%2?'#cfcfd8':W1,0,-.09-q*.063,0))),
  /* 大きな袖（肩のたて）：5段。外へ反る */
  ...[-1,1].flatMap(s=>[0,1,2,3,4].map(q=>{const[x,y,z,a,b,c,X,Y,Z,r,w]=sod(s,q);return at(new THREE.CylinderGeometry(r,r+.011,.069,8,1,true,s*PI/2-w/2,w),q%2?'#cfcfd8':W1,x,y,z,a,b,c,X,Y,Z)}))]),
  (x,y,z,nx,ny)=>{const R0=Math.hypot(x,z*1.2),u=Math.abs(x)>.165&&y>.02&&y<.33&&Math.abs(x)<.2?.66:1;return (y<-.07?mix(1,.66,clamp((-.07-y)/.3,0,1)*(R0<.19?1:.3)):1)*u*(ny<-.4?.5:1)*(1+.16*clamp((y-.1)/.35,0,1))});
const LQ=new THREE.PlaneGeometry(.0095,.024);const GDk='#a87a2c';
const mkTrim=vet=>{const lc=vet?'#d9b25a':'#a9987a',ed=vet?GD:'#7a6a4c';return merge([
  /* おどし（板をつなぐひも）：たての列 */
  ...DO22.slice(0,5).flatMap(([y,a,b,o],i)=>[...Array(vet?18:16)].map((_,k,A)=>{const q=(k+.5)/A.length*PI*2,A1=a+.012,B1=b+.012;return at(LQ,lc,Math.sin(q)*(A1+.003),y+.031,Math.cos(q)*(B1+.003)+o,0,Math.atan2(Math.sin(q)*B1,Math.cos(q)*A1),0)})),
  ...[...Array(7)].flatMap((_,i)=>[0,1,2].flatMap(q=>[-.24,0,.24].map(k=>{const t=i/7*PI*2+k,r=.2065+q*.0255;return at(LQ,lc,Math.sin(t)*r,-.122-q*.063,Math.cos(t)*r*.86,0,t,0)}))),
  ...[...Array(7)].map((_,i)=>at(plate(.2735,.2765,.011,i/7*PI*2,.66,.86),ed,0,-.309,0)),
  at(loft([[0,.415,.008,.158,.133,UP],[0,.422,.008,.163,.138,UP],[0,.43,.008,.156,.13,UP]],20),ed),
  ...[-1,1].flatMap(s=>{const[x,y,z,a,b,c,X,Y,Z,r,w]=sod(s,0),[x4,y4,z4,a4,b4,c4,X4,Y4,Z4,r4,w4]=sod(s,4);return[at(new THREE.CylinderGeometry(r-.004,r+.001,.026,8,1,true,s*PI/2-w/2,w),'#1d1a1c',x-s*.003,y+.044,z,a,b,c,X,Y,Z),at(new THREE.CylinderGeometry(r+.0005,r+.001,.007,8,1,true,s*PI/2-w/2,w),ed,x-s*.003,y+.034,z,a,b,c,X,Y,Z),at(new THREE.CylinderGeometry(r4+.0125,r4+.0135,.01,8,1,true,s*PI/2-w/2,w),ed,x4,y4-.031,z4,a4,b4,c4,X4,Y4,Z4),
    at(Sp(.088,12,8),cl,s*.185,.395,-.004,0,0,s*.2,1.02,.86,.98),at(segLoft([s*.115,.43,.12],[s*.15,.455,-.07],.02,.02,6),'#241d1c')]}),
  /* 帯・結び目・えり */
  at(loft([[0,-.05,0,.16,.13,UP],[0,-.038,0,.17,.139,UP],[0,-.012,0,.172,.141,UP],[0,.002,0,.161,.131,UP]],18),vet?'#8a1f18':'#cdbf9f'),at(loft([[0,-.031,0,.1735,.1425,UP],[0,-.022,0,.1735,.1425,UP]],18),vet?GD:'#8f8060'),
  at(Sp(.021,8,6),vet?'#a02a20':'#d9cdb0',.03,-.025,.148,0,0,0,1.3,.9,.7),...[-1,1].map(s=>at(segLoft([.03,-.03,.152],[.03+s*.028,-.13,.178],.011,.016,5),vet?'#8a1f18':'#cdbf9f')),
  at(To(.075,.0165,PI*2,7,20),'#e9e2d2',0,.468,-.004,PI/2-.2,0,0,1,1.02,1.1),at(To(.09,.018,PI*2,7,20),'#2a3148',0,.452,-.006,PI/2-.2,0,0,1,1,1),
  /* 腰の大小（刀とわき差し）：反りのあるさや */
  ...(()=>{const P0=[[-.165,.0,.17],[-.19,-.035,.02],[-.215,-.095,-.15],[-.235,-.175,-.33],[-.245,-.24,-.45]],o=[];for(let i=0;i<4;i++)o.push(at(segLoft(P0[i],P0[i+1],.0165-i*.0008,.0165-(i+1)*.0008,7),i===3?'#3a1812':'#1d1717'));o.push(at(segLoft([-.165,0,.17],[-.142,.052,.345],.0125,.0135,7),'#d8cdb4'),at(segLoft([-.1625,.006,.19],[-.1435,.049,.335],.0137,.0145,5),'#2b2730'),at(Cy(.033,.033,.006,14),vet?GD:GDk,-.1645,.002,.178,PI/2-.25),at(segLoft([-.19,-.035,.02],[-.19,-.12,.05],.006,.006,4),vet?GD:'#7d1710'));return o})(),
  at(segLoft([-.15,.02,.12],[-.215,-.05,-.27],.0125,.011,7),'#5a1c14'),at(segLoft([-.15,.02,.12],[-.135,.045,.21],.011,.012,6),'#2b2730'),
  /* 背中：ひもの十字と、旗をさす筒 */
  at(segLoft([-.12,.42,-.115],[.12,.1,-.152],.0105,.0105,5),lc),at(segLoft([.12,.42,-.115],[-.12,.1,-.152],.0105,.0105,5),lc),at(Bx(.05,.12,.03),'#1d1717',0,.3,-.168)])};
const gTrim=mkTrim(0),gTrimV=mkTrim(1);
/* ----- 顔：なめらかな一枚の形をけずって、ほね・目のくぼみ・鼻・口を作る ----- */
const SK='#bf8c66',SKd='#a0714f';
const ip17=(h,T)=>{const H=[-1,-.86,-.62,-.36,-.1,.16,.42,.7,.9,1];let i=0;while(i<8&&h>H[i+1])i++;let k=clamp((h-H[i])/(H[i+1]-H[i]),0,1);k=k*k*(3-2*k)*.45+k*.55;return mix(T[i],T[i+1],k)};
const g17=(x,y,a,b,s,t)=>Math.exp(-(((x-a)/s)**2)-((y-b)/t)**2);
function headGeo({jaw=1,nose=1,gaunt=0,beard=0,age=0,skin='#bd8761',hair=1,seed=1}={}){
  const W=[.016,.04,.057,.067,.0745,.0765,.0785,.071,.045,.003].map((v,i)=>i<4?v*jaw:v),F=[.05,.074,.0795,.079,.081,.0815,.0875,.077,.048,.003],B=[.02,.042,.06,.077,.09,.098,.101,.088,.054,.003];
  const D=(x,y)=>{const a=Math.abs(x),ny=clamp((.676-y)/.056,0,1);let d=y<.682&&y>.6?Math.exp(-((a/(.0085+ny*.004))**2))*(.004+ny*ny*.021)*nose*(y<.621?clamp((y-.604)/.017,0,1):1):0;
    d+=g17(a,y,.0125,.622,.007,.007)*.0085*nose-g17(a,y,.032,.656,.0155,.0105)*.0125+g17(a,y,.028,.6785,.022,.0065)*.0062+g17(a,y,.049,.633,.017,.013)*.0055-g17(a,y,.046,.596,.015,.018)*(.0035+gaunt*.0075);
    d+=g17(a,y,.006,.5915,.015,.0042)*.0075+g17(x,y,0,.5795,.016,.0052)*.0078-g17(x,y,0,.5855,.022,.0018)*.0075-g17(x,y,0,.5655,.018,.005)*.0045+g17(x,y,0,.5465,.018,.011)*.0085;
    d-=age*(g17(a,y,.034-(y-.6)*.35,.602,.0035,.016)*.0035+(y>.695&&y<.725?Math.max(0,Math.sin((y-.695)*620))*.0008:0));return d};
  const X=(x,y)=>{const h=(y-.635)/.118;return[ip17(h,W),ip17(h,F),ip17(h,B)]},sf=(x,y)=>{const[w,f]=X(x,y),c=Math.sqrt(Math.max(0,1-(x/w)**2));return f*Math.pow(c,.86)+D(x,y)*clamp(c*1.7,0,1)+.006};
  const nu=touch?28:38,nv=touch?38:42,ys=[];{const w=[];let t=0;for(let i=0;i<200;i++){const y=.518+.234*(i+.5)/200;t+=.55+2.4*Math.exp(-(((y-.618)/.052)**2));w.push(t)}let j=0;for(let i=0;i<=nv;i++){const k=i/nv*t;while(j<199&&w[j]<k)j++;ys.push(i===0?.518:i===nv?.752:.518+.234*(j+.5)/200)}}
  const p=[],c=[],ix=[],sk=col(skin),cc=new THREE.Color(),hc=col(age>.6?'#4b4640':'#17110d'),lip=col('#8d4a3c'),shd=col('#6a3f2a');
  for(const y of ys){const[w,f,b]=X(0,y);for(let i=0;i<=nu;i++){const t=i/nu*2-1,q=Math.sign(t)*Math.pow(Math.abs(t),1.32)*PI,s=Math.sin(q),k=Math.cos(q),x=w*s,a=Math.abs(x),fr=k>0,z=fr?f*Math.pow(k,.86)+D(x,y)*clamp(k*1.7,0,1):-b*Math.pow(-k,.9);p.push(x,y,z+.006);
    cc.copy(sk);const n=vn(x*260+seed*9,y*260+z*90)-.5;cc.multiplyScalar(1+n*.05);if(fr){cc.r*=1+.13*g17(a,y,.044,.628,.02,.014)+.14*g17(x,y,0,.622,.014,.012);cc.g*=1-.05*g17(a,y,.044,.628,.02,.014);
      cc.lerp(shd,clamp(.62*g17(a,y,.032,.656,.02,.0105)+.34*g17(a,y,.03,.643,.014,.004)+1.1*g17(x,y,0,.5855,.0235,.003)+.4*g17(a,y,.007,.6155,.006,.0035)+.3*g17(a,y,.036-(y-.6)*.35,.6,.005,.014)*(.4+age)+.25*g17(x,y,0,.565,.018,.005),0,.85));
      cc.lerp(lip,clamp(.75*g17(x,y,0,.5905,.019,.0032)+.75*g17(x,y,0,.5795,.015,.0042),0,.7));
      cc.lerp(hc,clamp(1.5*Math.exp(-(((y-(.6742+(a-.014)*.27-Math.max(0,a-.041)*.95))/(.0047-clamp((a-.03)/.03,0,1)*.0018))**2))*clamp((a-.013)/.006,0,1)*clamp((.06-a)/.008,0,1),0,.97));
      const st=y<.607?clamp((.607-y)/.01,0,1)*clamp((a>.022||y<.572||y>.594?1:0)+.15,0,1):0;cc.lerp(hc,st*(.02+beard*.55)*(.9+n*.3))}
    if(hair&&(Math.abs(q)>1.72&&y>.585||y>.728||Math.abs(q)>1.5&&y>.68)){cc.copy(hc).multiplyScalar(.8+n*.6)}else if(Math.abs(q)>1.4&&y<.6)cc.multiplyScalar(.75);c.push(cc.r,cc.g,cc.b)}}
  const m=nu+1;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const A=j*m+i,E=A+1,C=A+m,G=C+1;ix.push(A,E,C,E,G,C)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setAttribute('c9',new THREE.Float32BufferAttribute(c,3));g.setIndex(ix);g.computeVertexNormals();
  const N=g.attributes.normal;for(let j=0;j<=nv;j++){const a=j*m,b=a+nu;N.setXYZ(a,0,N.getY(a),-1);N.setXYZ(b,0,N.getY(b),-1)}
  const ez=sf(.031,.6555)-.0045,L=[at(g,W1),at(Cy(.05,.064,.13,12),SKd,0,.5,-.006),at(To(.07,.017,PI*2,6,16),'#e6decb',0,.478,.004,PI/2-.12)];
  for(const s of [-1,1]){L.push(at(Sp(.0122,12,8),'#e9e1d3',s*.0318,.6545,ez+.0003,0,0,0,1.32,.7,.8),at(Sp(.0066,10,8),'#2a140b',s*.0308,.655,ez+.0062,0,0,0,1,1.06,.55),at(Sp(.0034,6,5),'#050202',s*.0305,.655,ez+.0085,0,0,0,1,1,.5),at(Sp(.0013,5,4),'#ffffff',s*.0305+.0022,.6577,ez+.0101),at(segLoft([s*.0155,.6545,ez+.007],[s*.031,.6622,ez+.0098],.0022,.0036,5),'#1d0f0b'),at(segLoft([s*.031,.6622,ez+.0098],[s*.0505,.6582,ez+.0022],.0036,.0016,5),'#1d0f0b'),at(segLoft([s*.019,.6485,ez+.0072],[s*.045,.6502,ez+.0032],.0013,.0015,4),'#7a4a34'),
    at(Sp(.021,8,7),skin,s*.0775,.637,-.004,0,s*.35,s*-.12,.36,1.35,.8),at(Sp(.012,7,5),SKd,s*.0835,.638,0,0,s*.35,0,.3,1.25,.75));
    if(beard>.55)L.push(at(segLoft([s*.003,.6005,sf(0,.6)+.001],[s*.03,.5905,sf(.03,.59)+.002],.0042,.0014,5),age>.6?'#5a544c':'#1c1510'))}
  for(const s of [-1,1])L.push(at(segLoft([0,.5862,sf(0,.5862)-.0004],[s*.0215,.5848,sf(.0215,.5848)-.0008],.0021,.0011,5),'#4a1f18'));
  if(beard>.8)L.push(at(loft([[0,.56,.076,.021,.012,UP],[0,.535,.074,.018,.014,UP],[0,.508,.066,.004,.005,UP]],8),age>.6?'#5a544c':'#1c1510'));
  if(hair)L.push(at(segLoft([0,.715,-.075],[0,.735,-.118],.015,.021,6),'#15100d'));return L}
const head0=headGeo({jaw:1.03,beard:.12,skin:'#c8926a',seed:1}),head1=headGeo({jaw:1.1,gaunt:.7,beard:.95,age:.8,skin:'#b57f58',nose:1.12,seed:4}),head2=headGeo({jaw:.93,gaunt:.15,beard:.02,skin:'#d6a57c',nose:.9,seed:7});
const headAO=(x,y,z,nx,ny,nz)=>{let k=1;if(y<.56&&y>.47)k*=.72;if(ny<-.5)k*=.7;return k};
const face=[...head0,at(loft([[0,.522,.036,.052,.052,UP],[0,.552,.028,.075,.079,UP],[0,.6,.018,.087,.0935,UP],[0,.624,.016,.088,.0955,UP]],14),'#3a120d'),at(Bx(.046,.007,.012),'#080303',0,.588,.112),...[-1,1].map(s=>at(segLoft([s*.008,.611,.114],[s*.052,.6,.1],.007,.002,5),'#d8cdb8'))];
/* 面頬と兜：ひさし・吹返し・しころ・前立て */
const shiko=(c1,c2,n=4)=>[...[...Array(n)].map((_,i)=>at(new THREE.CylinderGeometry(.134+i*.023,.156+i*.024,.043,20,1,true,.72+i*.02,PI*2-1.44-i*.04),i%2?c1:c2,0,.662-i*.036,-.012,.06)),...[...Array(n)].map((_,i)=>at(new THREE.CylinderGeometry(.1565+i*.024,.1575+i*.024,.007,20,1,true,.72+i*.02,PI*2-1.44-i*.04),'#b99a55',0,.642-i*.036,-.012,.06)),
  ...[-1,1].flatMap(s=>[at(loft([[s*.112,.668,.092,.006,.034,UP],[s*.15,.692,.104,.007,.042,UP],[s*.178,.73,.088,.006,.034,UP]],8),c1),at(To(.026,.0045,PI*2,5,12),'#ffc24a',s*.153,.7,.142,0,s*.5,0,1,1.2,.6)])];
const hachi=(c='#1f1c1d')=>[at(loft([[0,.668,-.004,.1335,.147,UP],[0,.7,-.006,.139,.153,UP],[0,.75,-.008,.129,.143,UP],[0,.79,-.01,.104,.117,UP],[0,.818,-.012,.066,.075,UP],[0,.83,-.012,.022,.026,UP],[0,.831,-.012,.002,.002,UP]],22),c),...[...Array(8)].map((_,i)=>at(To(.1375,.0036,PI,4,14),'#6b5c48',0,.688,-.006,0,i/8*PI,0,1,1.02,1.08)),at(Cy(.018,.024,.016,10),'#ffc24a',0,.836,-.012),
  at(loft([[0,.672,.12,.112,.038,UP],[0,.682,.128,.118,.052,UP],[0,.694,.118,.112,.036,UP]],18),c),at(To(.125,.0042,PI*.82,5,18),'#ffc24a',0,.683,.05,PI/2,0,PI*.09,1,1.05,1)];
const gKabuto=merge([...face,...hachi(),...shiko('#6b1710','#26211f'),
  /* 前立て：三日月 */
  ...[-1,1].map(s=>at(loft([[0,.78,.155,.026,.009,UP],[s*.05,.792,.153,.025,.008,UP],[s*.112,.835,.151,.022,.006,UP],[s*.15,.9,.15,.012,.004,UP],[s*.155,.965,.15,.002,.002,UP]],8),'#ffc24a')),at(Sp(.023,10,8),'#ffd674',0,.775,.158,0,0,0,1,1,.7)]);
/* 足軽：陣笠・かんたんな兜・はちまき */
const himo=[...[-1,1].flatMap(s=>[at(segLoft([s*.088,.705,.02],[s*.071,.56,.052],.0052,.005,4),'#a3281a'),at(segLoft([s*.071,.56,.052],[0,.512,.066],.005,.006,4),'#a3281a')]),at(Sp(.0095,6,5),'#a3281a',0,.507,.068)];
const mkJin=hd=>bk(merge([...hd,...himo,
  at(loft([[0,.716,0,.238,.238,UP],[0,.724,0,.242,.242,UP],[0,.752,0,.194,.194,UP],[0,.79,0,.127,.127,UP],[0,.824,0,.064,.064,UP],[0,.842,0,.024,.024,UP],[0,.846,0,.003,.003,UP]],20),'#211d1d'),
  at(new THREE.RingGeometry(.05,.238,22,1),'#5a2a1c',0,.7165,0,PI/2),at(To(.241,.0048,PI*2,4,22),'#8a7442',0,.72,0,PI/2),
  at(new THREE.CircleGeometry(.029,16),'#e0ae48',0,.779,.1535,-.98),
  at(loft([[0,.715,-.03,.1,.085,UP],[0,.62,-.05,.118,.085,UP],[0,.535,-.068,.14,.082,UP]],14),'#4d4a48',0,0,-.028,0,0,0,.9,1,.9)]),(x,y,z,nx,ny,nz)=>headAO(x,y,z,nx,ny,nz)*(y<.715&&y>.6?mix(.8,1,clamp((.715-y)/.08,0,1)):1)*(ny<-.9&&y>.7?.5:1));
/* ずなり兜：つるりとした鉄の兜 */
const mkZu=hd=>bk(merge([...hd,...himo,at(loft([[0,.67,-.004,.127,.14,UP],[0,.705,-.006,.133,.147,UP],[0,.75,-.008,.124,.138,UP],[0,.788,-.01,.099,.112,UP],[0,.814,-.012,.06,.07,UP],[0,.825,-.012,.002,.002,UP]],20),'#34302f'),at(Bx(.036,.012,.2),'#4d4743',0,.808,.02,.42),at(loft([[0,.674,.118,.108,.036,UP],[0,.684,.127,.114,.05,UP],[0,.695,.116,.108,.034,UP]],16),'#34302f'),...[-1,1].map(s=>at(Sp(.006,6,5),'#c9a45a',s*.07,.7,.128)),
  ...[0,1,2].flatMap(i=>[at(new THREE.CylinderGeometry(.13+i*.019,.148+i*.02,.043,18,1,true,.85,PI*2-1.7),i%2?'#4a2018':'#2b2726',0,.66-i*.036,-.01,.05),at(new THREE.CylinderGeometry(.1485+i*.02,.1495+i*.02,.006,18,1,true,.85,PI*2-1.7),'#8a7442',0,.64-i*.036,-.01,.05)])]),(x,y,z,nx,ny,nz)=>headAO(x,y,z,nx,ny,nz)*(y>.7?1+.35*Math.max(0,ny):1));
/* はちまき：みだれた髪と、鉄の板のついたはちまき */
const mkHa=hd=>{const H='#17110f',L=[],rs=k=>{const x=Math.sin(k*127.1+3.7)*43758.5;return x-Math.floor(x)};
  L.push(at(loft([[0,.655,-.03,.084,.084,UP],[0,.7,-.018,.09,.102,UP],[0,.74,-.018,.079,.09,UP],[0,.768,-.022,.046,.054,UP],[0,.775,-.022,.003,.003,UP]],16),H));
  for(let i=0;i<22;i++){const a=PI+(rs(i)-.5)*3.9,h=.655+rs(i+40)*.1,r=.077-Math.max(0,h-.72)*.6,x=Math.sin(a)*r,z=Math.cos(a)*(r+.012)-.018,l=.05+rs(i+80)*.045;L.push(at(segLoft([x,h,z],[x*1.32+(rs(i+9)-.5)*.02,h-.02-rs(i+20)*.035,z*1.3-l*.35],.0135,.0008,4),i%3?H:'#241b17'))}
  for(let i=0;i<9;i++){const x=(i-4)*.0165;L.push(at(segLoft([x*.9,.75,.062],[x*1.35+(rs(i+60)-.5)*.02,.697-rs(i+70)*.022,.1-Math.abs(x)*.42],.0115,.0008,4),i%2?H:'#241b17'))}
  for(let i=0;i<9;i++){const a=i/9*PI*2;L.push(at(segLoft([0,.765,-.07],[Math.cos(a)*.045,.83+Math.sin(a)*.035,-.13-rs(i+30)*.05],.012,.0008,4),H))}
  L.push(at(To(.015,.006,PI*2,5,10),'#c0392b',0,.774,-.075,.9),at(To(.0845,.0115,PI*2,6,22),'#ece4d2',0,.7,-.003,PI/2-.08,0,0,1,1.12,1.25),at(loft([[0,.683,.0925,.034,.006,UP],[0,.7,.0965,.037,.007,UP],[0,.717,.093,.034,.006,UP]],10),'#5d5f66'));
  for(const s of [-1,1])L.push(at(segLoft([s*.008,.7,-.1],[s*.05,.62,-.19],.0125,.017,4),'#ece4d2'));return bk(merge([...hd,...L]),(x,y,z,nx,ny,nz)=>headAO(x,y,z,nx,ny,nz))};
const gJin=mkJin(head0),gJin1=mkZu(head1),gJin2=mkHa(head2);
const mt='#77706c';
/* 腕：しわのある布の袖、籠手、指のある手 */
const tube=(P,s,wr=0,sd=0)=>{const R=[],V3=q=>new THREE.Vector3(q[0],q[1],q[2]),n=P.length,g=new THREE.BufferGeometry(),p=[],ix=[],up=new THREE.Vector3(),a=new THREE.Vector3(),b=new THREE.Vector3();let pr=null;
  for(let i=0;i<n;i++){const d=V3(P[Math.min(n-1,i+1)]).sub(V3(P[Math.max(0,i-1)])).normalize();if(!pr){up.set(Math.abs(d.y)>.9?1:0,Math.abs(d.y)>.9?0:1,0);pr=a.clone().crossVectors(d,up).normalize()}else{pr=pr.clone().addScaledVector(d,-pr.dot(d)).normalize()}b.crossVectors(d,pr);for(let j=0;j<=s;j++){const q=j/s*PI*2,r=P[i][3]*(1+wr*(Math.sin(i*2.6+q*2+sd)*.5+Math.sin(i*4.1-q*3+sd*2)*.5));p.push(P[i][0]+(pr.x*Math.cos(q)+b.x*Math.sin(q))*r,P[i][1]+(pr.y*Math.cos(q)+b.y*Math.sin(q))*r,P[i][2]+(pr.z*Math.cos(q)+b.z*Math.sin(q))*r)}}
  const m=s+1;for(let i=0;i<n-1;i++)for(let j=0;j<s;j++){const A=i*m+j,E=A+1,C=A+m,G=C+1;ix.push(A,E,C,E,G,C)}g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();const N=g.attributes.normal;for(let i=0;i<n;i++){const a=i*m,b=a+s;const x=N.getX(a)+N.getX(b),y=N.getY(a)+N.getY(b),z=N.getZ(a)+N.getZ(b),l=Math.hypot(x,y,z)||1;N.setXYZ(a,x/l,y/l,z/l);N.setXYZ(b,x/l,y/l,z/l)}return g};
/* 腕：ふくらんだ袖、鉄の細板をならべた籠手、手の甲の板、にぎった手 */
const arm=(s,a,b,c)=>{const L=(p,q,k)=>[mix(p[0],q[0],k),mix(p[1],q[1],k),mix(p[2],q[2],k)],A=[a[0]-s*.07,a[1]+.006,a[2]-.004],P=[[...A,.07],[...L(A,a,.6),.079],[...L(a,b,.16),.078],[...L(a,b,.36),.074],[...L(a,b,.58),.076],[...L(a,b,.78),.081],[...L(a,b,.93),.077],[...L(b,c,.08),.074],[...L(b,c,.18),.063],[...L(b,c,.27),.047]],
    F=[[...L(b,c,.2),.049],[...L(b,c,.36),.051],[...L(b,c,.55),.045],[...L(b,c,.76),.036],[...L(b,c,.93),.03]],d=new THREE.Vector3(c[0]-b[0],c[1]-b[1],c[2]-b[2]).normalize(),f=(k,x,y)=>[c[0]+d.x*k+x,c[1]+d.y*k+y,c[2]+d.z*k];
  const up=new THREE.Vector3(0,1,0).addScaledVector(d,-d.y).normalize(),sd=new THREE.Vector3().crossVectors(d,up),O5=(k,t,r)=>{const q=L(b,c,k),x=Math.cos(t),y=Math.sin(t);return[q[0]+(up.x*x+sd.x*y)*r,q[1]+(up.y*x+sd.y*y)*r,q[2]+(up.z*x+sd.z*y)*r]};
  return[at(tube(P,10,.075,s),cl),at(tube(F,9),'#38343a'),...[-1.5,-.75,0,.75,1.5].map(t=>at(segLoft(O5(.3,t,.049),O5(.84,t,.033),.0085,.0068,4),mt)),...[.34,.58,.82].map(k=>at(tube([[...L(b,c,k-.022),mix(.057,.04,(k-.3)/.55)],[...L(b,c,k+.022),mix(.057,.04,(k-.3)/.55)]],9),k>.5&&k<.7?'#8a2418':'#a8874a')),
    at(Sp(.03,9,7),SK,...f(.012,0,0),0,0,0,.95,.84,1.2),at(Sp(.0325,8,6),mt,...f(-.002,up.x*.009,up.y*.009),0,0,0,.98,.7,1.1),...[0,1,2,3].map(i=>at(segLoft(f(.022,s*.016,.019-i*.0118),f(.032,-s*.021,.021-i*.0128),.0086,.0075,6),i%2?'#b5835e':SK)),at(segLoft(f(.004,-s*.02,.012),f(.036,-s*.022,.022),.009,.007,6),SK)]};
const gRide=merge([...[-1,1].flatMap(s=>[at(segLoft([s*.09,-.02,.02],[s*.33,-.16,.28],.105,.08),cl),at(Sp(.08),mt,s*.33,-.16,.28),at(segLoft([s*.33,-.16,.28],[s*.33,-.56,.12],.07,.045),mt),at(Bx(.09,.07,.24),'#2a211b',s*.33,-.61,.17)]),
  ...arm(1,[.24,.42,0],[.3,.18,.1],[.1,.1,.36]),at(segLoft([.22,-.02,.12],[.3,.0,-.75],.02,.014,6),'#1a1210'),at(To(.04,.012,PI*2,5,10),GD,.225,-.02,.08)]);
const gSpear=merge([...arm(-1,[0,0,0],[-.08,-.24,-.04],[-.02,-.26,.24]),at(segLoft([-.02,-.26,-1.3],[-.02,-.26,2.3],.017,.015,7),'#4a1a10'),at(new THREE.ConeGeometry(.03,.42,4),'#e9edf0',-.02,-.26,2.5,PI/2,0,0,1,1,.5),at(Cy(.03,.02,.06),GD,-.02,-.26,2.28,PI/2),at(Sp(.05),'#b01e10',-.02,-.26,2.2,0,0,0,1,1,1.8)]);
const gArmGun=merge([...arm(-1,[-.23,.4,0],[-.3,.24,.12],[-.07,.43,.18]),...arm(1,[.23,.4,0],[.22,.24,.3],[-.02,.43,.55]),at(segLoft([-.05,.41,.05],[-.05,.46,1.05],.03,.024,7),'#5a2c14'),at(segLoft([-.05,.485,.12],[-.05,.5,1.22],.016,.014,8),'#1b1b1e'),at(Sp(.012),'#ff7a20',-.05,.53,.25)]);
const gSword=merge([...arm(-1,[-.23,0,0],[-.27,-.16,.16],[-.03,-.06,.4]),...arm(1,[.23,0,0],[.25,-.18,.14],[.02,-.11,.33]),at(segLoft([0,-.13,.3],[0,-.02,.45],.017,.016,6),'#1c1414'),at(Cy(.045,.045,.01,12),GD,0,-.01,.465,.85),at(segLoft([0,0,.47],[0,.3,.82],.016,.015,4),'#dfe6ea'),at(segLoft([0,.3,.82],[0,.55,1.02],.015,.004,4),'#eef3f5')]);
const yumi=[[-.72,.1],[-.5,-.03],[-.22,-.04],[0,0],[.3,-.05],[.7,-.04],[1.02,.05],[1.22,.17]];
const gArch=merge([...arm(-1,[-.23,.4,0],[-.24,.41,.28],[-.1,.43,.56]),...arm(1,[.23,.4,0],[.34,.42,.02],[.06,.47,.14]),...yumi.slice(1).map((q,i)=>at(segLoft([-.1,.43+yumi[i][0],.58+yumi[i][1]],[-.1,.43+q[0],.58+q[1]],.015,.015,5),i%2?'#1a1210':'#5b1a10')),at(segLoft([-.1,-.29,.68],[.0,.46,.16],.003,.003,3),'#ddd'),at(segLoft([.0,.46,.16],[-.1,1.65,.75],.003,.003,3),'#ddd'),at(segLoft([.0,.46,.14],[-.11,.45,1.02],.007,.007,4),'#c9b48a')]);
const gLord=merge([at(loft([[0,.75,-.1,.13,.05,UP],[0,.5,-.2,.17,.05,UP],[0,.2,-.22,.15,.04,UP],[0,.02,-.22,.02,.01,UP]],12),'#efe9dc'),at(To(.23,.02,PI*.9,6,24),'#ffc24a',0,1.0,.13,0,0,PI+.16,1,1,.5),at(Sp(.045,10,8),'#ffc24a',0,.79,.15),
  at(loft([[0,.47,-.02,.2,.15,UP],[0,.2,-.05,.235,.19,UP],[0,-.2,-.08,.27,.23,UP],[0,-.45,-.1,.3,.25,UP]],16),'#8e1a12'),at(Bx(.05,.9,.02),'#ffc24a',.12,0,.17,.12),at(Bx(.05,.9,.02),'#ffc24a',-.12,0,.17,.12)]);
/* 足：ふくらんだ袴、ももの前のよろい、ひざ当てのついたすね当て、わらじ */
const gLU=bk(merge([at(loft([[0,.1,0,.088,.098,DN],[0,.03,0,.1,.112,DN],[0,-.05,.002,.105,.117,DN],[0,-.13,.004,.106,.118,DN],[0,-.21,.006,.104,.115,DN],[0,-.28,.01,.103,.11,DN],[0,-.34,.012,.099,.103,DN],[0,-.39,.012,.09,.094,DN],[0,-.43,.01,.07,.075,DN],[0,-.47,.004,.053,.056,DN]].map((q,i)=>[q[0]+Math.sin(i*2.3)*.005,q[1],q[2],q[3]*(1+Math.sin(i*2.9)*.05),q[4]*(1+Math.cos(i*2.4)*.05),q[5]]),16),'#4a4854'),
  ...[0,1,2,3].flatMap(i=>[at(new THREE.CylinderGeometry(.115,.12,.052,7,1,true,-.85,1.7).scale(1,1,1.06),i%2?'#4c3a34':'#3a2c2a',0,-.15-i*.05,.004),at(new THREE.CylinderGeometry(.1205,.1215,.007,7,1,true,-.85,1.7).scale(1,1,1.06),'#a8874a',0,-.174-i*.05,.004)])]),(x,y,z,nx,ny)=>[mix(1.08,.6,clamp((y+.05)/.12,0,1))*(ny<-.3?.65:1)*(Math.abs(x)<.03&&z<.05?.85:1),clamp((-.2-y)/.5,0,.22)]);
const gLL=bk(merge([at(loft([[0,.05,.004,.058,.062,DN],[0,-.04,-.012,.06,.072,DN],[0,-.13,-.016,.057,.069,DN],[0,-.23,-.008,.046,.053,DN],[0,-.33,0,.036,.041,DN],[0,-.37,.002,.036,.04,DN]],11),'#55505a'),
  at(loft([[0,.075,.03,.03,.012,DN],[0,.05,.028,.058,.05,DN],[0,.0,.024,.064,.058,DN],[0,-.03,.018,.06,.054,DN]],12),'#3d3230'),at(To(.05,.0055,PI*.9,4,12),'#c9a45a',0,.012,.03,PI/2,0,PI*.05,1.2,1.05,1),
  ...[-.8,-.4,0,.4,.8].map(a=>at(segLoft([Math.sin(a)*.06,-.045,Math.cos(a)*.066-.006],[Math.sin(a)*.044,-.315,Math.cos(a)*.047],.0115,.009,4),Math.abs(a)<.1?'#6a6260':'#4d4644')),...[-.08,-.18,-.29].map((y,i)=>at(To([.066,.06,.047][i],.0052,PI*2,4,12),i===1?'#8a2418':'#2b2622',0,y,-.004,PI/2,0,0,1,1.08,1)),
  at(loft([[0,-.35,-.048,.03,.03,DN],[0,-.392,-.014,.041,.07,DN],[0,-.42,.03,.046,.108,DN],[0,-.438,.036,.045,.112,DN]],11),'#d8cdb6'),at(Bx(.096,.016,.25),'#a8925c',0,-.443,.036),...[-1,1].map(s=>at(segLoft([s*.043,-.43,-.01],[0,-.382,.08],.0065,.0065,4),'#8d7746')),at(To(.04,.006,PI*2,4,10),'#8d7746',0,-.365,-.006,PI/2)]),(x,y,z)=>[1.05,clamp((-.16-y)/.32,0,1)*.45]);
const gPole=merge([at(Cy(.014,.016,1.75,6),'#1c1512',0,.75,0),at(Cy(.01,.01,.46,5),'#1c1512',.21,1.6,0,0,0,PI/2)]);
const gCloth=new THREE.PlaneGeometry(.42,1.12,6,12).translate(.22,1.03,0);

const mCoat=std({vertexColors:true,roughness:.6,metalness:0}),mArm=std({vertexColors:true,roughness:.5,metalness:.14,side:THREE.DoubleSide}),mFix=std({vertexColors:true,roughness:.66,metalness:.12});
/* 布の織り目、うるしの傷、毛なみ、よごれを、近くでだけ計算して描く。k=0 物, 1 鎧, 2 馬 */
const N3=`float h31(vec3 p){p=fract(p*.3183099+vec3(.1,.17,.13));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n31(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;const detM=[];
const uRm={value:new THREE.Color(.5,.5,.55)};const WETP='uniform float uWet;uniform vec3 uWs,uRm;\n',wetF=(q,a=1)=>{q.uniforms.uRm=uRm;q.uniforms.uWet=uWet;q.uniforms.uWs=uWs;q.fragmentShader=WETP+q.fragmentShader.replace('#include <lights_physical_fragment>','diffuseColor.rgb*=1.-.34*uWet;roughnessFactor=mix(roughnessFactor,.2,uWet*.8);\n#include <lights_physical_fragment>').replace('#include <opaque_fragment>','{float fz=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);vec3 rf=reflect(-normalize(vViewPosition),normal);float up=clamp((vec4(rf,0.)*viewMatrix).y*1.3+.15,0.,1.);outgoingLight+=uWs*(fz*.75+.07)*up*uWet*'+a.toFixed(2)+';\n#ifdef HIT\n{float nv=clamp(dot(normal,normalize(vViewPosition)),0.,1.),l0=dot(outgoingLight,vec3(.3,.55,.15)),a0=dot(diffuseColor.rgb,vec3(.3,.55,.15))+.02,sh=l0/a0;outgoingLight*=mix(1.,mix(.8,1.22,smoothstep(.26,.6,sh)),.8);float wy=(vec4(normal,0.)*viewMatrix).y;outgoingLight+=(uRm*(.55+.45*wy))*smoothstep(.55,.95,1.-nv)*(.22+diffuseColor.rgb*1.6);}\n#endif\n}\n#include <opaque_fragment>')};
for(const [m,k] of [[mFix,0],[mArm,1],[mCoat,2]]){m.defines={...m.defines,DET:1,HIT:1};detM.push(m);m.onBeforeCompile=q=>{q.vertexShader='varying vec3 vOp;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvOp=position;');
  q.fragmentShader='varying vec3 vOp;\n'+N3+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float dA=.5,dB=.5,dK=0.;
  #if DET>0
  {float dl=length(vViewPosition);if(dl<15.){dK=1.-smoothstep(8.,15.,dl);dA=n31(vOp*${k===2?'vec3(70.,14.,70.)':'52.'});dB=n31(vOp*9.+4.);vec3 c0=diffuseColor.rgb;float L=dot(c0,vec3(.3,.5,.2));float sk9=step(.16,c0.r)*smoothstep(1.55,1.75,c0.r/max(c0.g,.001))*smoothstep(1.35,1.55,c0.g/max(c0.b,.001))*(1.-smoothstep(2.6,3.2,c0.r/max(c0.g,.001)));dK*=1.-.85*sk9;
  ${k===1?`float an=atan(vOp.x,vOp.z);if(length(vOp.xz)>.13){float co=abs(fract(an*7.64)-.5)*2.,ro=abs(fract((vOp.y+.02)/.07)-.5)*2.;c0=mix(c0,vec3(dot(c0,vec3(.33))),.12+.1*dA);c0*=mix(1.,.78+.26*smoothstep(.05,.4,co),dK*.75);c0*=mix(1.,.5+.62*smoothstep(0.,.55,ro),dK*.75);}
  c0=mix(c0,vec3(.34,.29,.24)*(.5+L),dK*smoothstep(.74,.95,dA*.55+dB*.55)*.5);`:k===0?`float we=.5+.5*sin(vOp.y*820.)*sin((vOp.x+vOp.z)*700.);c0*=mix(1.,.9+.16*we,dK*step(.02,L)*smoothstep(6.,2.,dl));`:''}
  c0*=mix(1.,.7+.36*dB+.3*dA,dK*.85);c0=mix(c0,vec3(.17,.125,.08),dK*.3*smoothstep(.58,.85,dB));diffuseColor.rgb=c0;}}
  #endif`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+dK*((dA-.5)*.34+(dB-.42)*.3),.16,1.);');wetF(q)}}
const cloth=(map,own)=>{const m=std({map,side:THREE.DoubleSide,roughness:.85});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uWd=uWd;s.uniforms.uMk=own?uMk:{value:new THREE.Color(.85,.8,.7)};s.vertexShader='uniform float uT,uWd;attribute float aH;varying float vH;varying vec2 vHu;\n'+s.vertexShader.replace('#include <begin_vertex>',`vec3 transformed=position;vH=0.;vHu=uv;float gu=1.;
  #ifdef USE_INSTANCING
  vH=aH;gu=.45+1.15*smoothstep(-.1,.9,sin(uT*.95-instanceMatrix[3][0]*.075+instanceMatrix[3][2]*.02));
  float ph=instanceMatrix[3][0]*.7+instanceMatrix[3][2]*.4;
  #else
  float ph=0.;
  #endif
  float wv=sin(uT*7.+ph-position.y*5.+position.x*7.);transformed.z+=gu*wv*.09*(.7+min(uWd,2.5)*.45)*smoothstep(0.,.4,position.x)*(1.7-position.y);transformed.x+=cos(uT*5.+ph+position.y*4.)*.02;`);
  s.fragmentShader='uniform vec3 uMk;varying float vH;varying vec2 vHu;\n'+s.fragmentShader.replace('#include <color_fragment>','float hq=9.;for(int i=0;i<5;i++){if(float(i)>=vH-.5)break;vec2 hc=vec2(.2+.6*fract(sin(float(i)*12.9+vH*3.1)*43758.5),.1+.8*fract(sin(float(i)*78.2+1.7)*2357.3));hq=min(hq,length((vHu-hc)*vec2(.42,1.12))/(.032+.02*fract(float(i)*.37)));}if(hq<1.)discard;float rg=fract(sin(floor(vHu.x*9.)*37.7)*91.3)*.075+.02*sin(vHu.x*41.);if(vHu.y<rg)discard;float mk=diffuseColor.r;\n#ifdef USE_COLOR\ndiffuseColor.rgb=mix(vColor,uMk,mk);\n#endif\ndiffuseColor.rgb*=smoothstep(.7,1.9,hq)*.85+.15;diffuseColor.rgb*=.8+.2*smoothstep(0.,.55,vHu.y)-.1*sin(vHu.x*23.+vHu.y*9.)*sin(vHu.y*31.);')};return m};
const parts={};
function part(k,g,m,max,sh=true){const q=new THREE.InstancedMesh(g,m,max);q.frustumCulled=false;q.castShadow=sh;q.receiveShadow=false;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.setColorAt(0,col('#fff'));q.instanceColor.setUsage(THREE.DynamicDrawUsage);scene.add(q);parts[k]={m:q,n:0,max}}
part('hb',gHBody,mCoat,70);part('hh',gHHead,mCoat,70);part('ht',gHTail,mCoat,70);part('hu',gHU,mCoat,280);part('hl',gHL,mCoat,280);
part('sw',gSword,mFix,120);part('to',gTorso,mArm,280);part('tt',gTrim,mFix,280,false);part('tv',gTrimV,mFix,60,false);part('ka',gKabuto,mFix,90);part('ji',gJin,mFix,300);part('ji1',gJin1,mFix,300);part('ji2',gJin2,mFix,300);part('ri',gRide,mFix,70);part('sp',gSpear,mFix,170);part('ag',gArmGun,mFix,90);part('lu',gLU,mFix,560);part('ll',gLL,mFix,560);part('po',gPole,mFix,260,false);
part('ab',gArch,mFix,14);part('ho',merge([at(new THREE.SphereGeometry(.44,16,12).scale(1,1.12,.86),'#e0a83a',0,.5,-.5),...[-.6,-.2,.2,.6].map(a=>at(To(.445,.02,PI*2,5,24),'#7d1710',0,.5,-.5,0,a,0,1,1.12,1)),at(Bx(.05,.5,.05),'#2a1a12',0,.25,-.16)]),mFix,2);part('td',merge([...[-.36,-.12,.12,.36].map((x,i)=>at(Bx(.23,1.25,.05),i%2?'#8a6a44':'#745433',x)),at(Bx(.98,.07,.05),'#4d3722',0,.32,-.045),at(Bx(.98,.07,.05),'#4d3722',0,-.3,-.045)]),mFix,14);part('lo',gLord,mFix,1);
/* 現代の兵士（上半身と小銃）。'#00ff00' の所は迷彩に塗りかえる */
const gSd=(()=>{const O='#00ff00',V0='#4a4d38',K='#23262a',a=(s,p,q,t)=>[at(segLoft(p,q,.066,.055),O),at(Sp(.056),O,...q),at(segLoft(q,t,.052,.042),O),at(Sp(.045),'#2d3026',...t)];
  const g=merge([at(loft([[0,-.02,0,.16,.12,UP],[0,.2,0,.165,.125,UP],[0,.42,0,.2,.13,UP],[0,.5,0,.1,.08,UP]],14),O),at(Bx(.35,.36,.29),V0,0,.24,0),at(Bx(.3,.3,.13),V0,0,.27,-.2),...[-.11,0,.11].map(x=>at(Bx(.085,.13,.06),'#3c3f2d',x,.14,.17)),at(Bx(.34,.06,.27),'#33362a',0,.01,0),at(Sp(.095,14,10),'#b98a63',0,.66,.01),
    at(loft([[0,.68,0,.135,.155,UP],[0,.76,0,.13,.15,UP],[0,.83,0,.095,.11,UP],[0,.86,0,.02,.02,UP]],16),O),at(Bx(.17,.05,.05),K,0,.75,.13),at(Bx(.03,.12,.02),V0,.1,.62,.03),at(Bx(.03,.12,.02),V0,-.1,.62,.03),
    ...a(-1,[-.21,.42,0],[-.24,.22,.18],[-.03,.3,.48]),...a(1,[.21,.42,0],[.25,.2,.08],[.05,.26,.22]),
    at(Bx(.05,.08,.3),K,.02,.34,.26),at(Bx(.045,.055,.28),'#3a3d38',.02,.34,.54),at(segLoft([.02,.345,.68],[.02,.345,.92],.011,.011,6),K),at(Bx(.04,.09,.2),K,.02,.32,.03),at(Bx(.028,.16,.06),K,.02,.22,.32,-.15),at(Bx(.03,.045,.07),K,.02,.405,.28)]);
  const c=g.attributes.color,p=g.attributes.position,L=['#56603c','#6d6a45','#3a4329','#4b3f2b'].map(col);for(let i=0;i<c.count;i++)if(c.getY(i)>.95&&c.getX(i)<.05){const n=vn(p.getX(i)*17+40,p.getY(i)*17+p.getZ(i)*13+40),k=L[n<.36?0:n<.55?1:n<.75?2:3];c.setXYZ(i,k.r,k.g,k.b)}return g})();
part('sd',gSd,mFix,6);
part('fl',gCloth,cloth(tCloth),190,false);part('nb',gCloth.clone(),cloth(tNobu,1),110,false);
/* ----- 遠くの兵：約200枚の三角形だけの軽い体。足と武器はGPU（絵を描く部品）の中で動かす ----- */
const CR=touch?288:384,LOWN=CR+370+760,lowA=new THREE.InstancedBufferAttribute(new Float32Array(LOWN*4),4),lowB=new THREE.InstancedBufferAttribute(new Float32Array(LOWN*2),2);
const low=(()=>{const L=[],add=(g,c,p,t,...q)=>L.push([at(g,c,...q),p,t]),S6=(a,b,h)=>Cy(a,b,h,6);
  add(S6(.19,.16,.5),'#ffffff',0,1,0,.24,0);add(S6(.15,.25,.24),'#d8d8d8',0,1,0,-.1,0);add(Sp(.1,6,5),'#b98a63',0,0,0,.63,.01);add(new THREE.ConeGeometry(.27,.17,8),'#2c2622',0,0,0,.76,0);
  for(const x of [-1,1]){add(S6(.075,.06,.44),'#4a4640',x<0?1:2,0,x*.095,-.26,0);add(S6(.055,.045,.42),'#2b2724',x<0?1:2,0,x*.095,-.66,.01);add(Bx(.09,.07,.2),'#6b5030',x<0?1:2,0,x*.095,-.87,.05);add(S6(.055,.05,.4),'#e8e8e8',0,1,x*.22,.3,.15,-1)}
  add(Bx(.035,.035,3.4),'#4a1a12',3,0,-.22,.42,.95);add(Sp(.07,5,4),'#c01c10',3,0,-.22,.42,2.5);add(new THREE.ConeGeometry(.045,.4,4),'#e6ebee',3,0,-.22,.42,2.8,PI/2);
  add(Bx(.025,1.75,.025),'#17120f',4,0,0,1.15,-.2);add(Bx(.42,1.15,.012),'#ffffff',4,2,.22,1.42,-.2);add(Bx(.17,.17,.02),'#e9e2d2',4,0,.22,1.72,-.2,0,0,PI/4);
  const g=merge(L.map(l=>l[0])),P=[];for(const [[q],p,t] of L)for(let i=(q.index?q.index.count:q.attributes.position.count);i--;)P.push(p,t);g.setAttribute('aP',new THREE.Float32BufferAttribute(P,2));g.setAttribute('iA',lowA);g.setAttribute('iB',lowB);lowA.setUsage(THREE.DynamicDrawUsage);lowB.setUsage(THREE.DynamicDrawUsage);
  const m=fogX(new THREE.MeshLambertMaterial({vertexColors:true}));m.onBeforeCompile=q=>{q.uniforms.uNb=uNb;q.vertexShader='uniform vec3 uNb;attribute vec2 aP;attribute vec4 iA;attribute vec2 iB;\n'+q.vertexShader.replace('#include <color_vertex>',`vColor=color;if(aP.y>.5)vColor*=(aP.y>1.5&&iB.y>.5)?uNb:instanceColor;`)
    .replace('#include <begin_vertex>',`vec3 transformed=position;float an=0.,py=0.;if(aP.x>.5&&aP.x<2.5){an=-sin(iA.x)*(aP.x<1.5?-1.:1.)*iA.y;py=-.04;}else if(aP.x>2.5&&aP.x<3.5){transformed.z*=iA.w;an=iA.z;py=.42;}else if(aP.x>3.5){transformed=vec3(0.,.3,-.2)+(transformed-vec3(0.,.3,-.2))*iB.x;}
    if(an!=0.){float c=cos(an),s=sin(an),y=transformed.y-py,z=transformed.z;transformed.y=py+y*c-z*s;transformed.z=y*s+z*c;}`);q.uniforms.uE=uE;q.fragmentShader='uniform float uE;\n'+q.fragmentShader.replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vColor.rgb*.22*uE;')};
  const q=new THREE.InstancedMesh(g,m,LOWN);q.frustumCulled=false;q.instanceMatrix.setUsage(THREE.DynamicDrawUsage);q.setColorAt(0,col('#fff'));q.instanceColor.setUsage(THREE.DynamicDrawUsage);scene.add(q);return{m:q,n:0}})();
/* ph=足の動き, am=足の開き, wr=武器の角度, wl=武器の長さ, fg=旗の大きさ, ye=黄色い旗 */
function lowPut(M,c,ph,am,wr,wl,fg,ye){const n=low.n;if(n>=LOWN)return;low.m.setMatrixAt(n,M);low.m.setColorAt(n,c);lowA.setXYZW(n,ph,am,wr,wl);lowB.setXY(n,fg,ye);low.n++}
let HL=0;const put=(k,M,c)=>{const p=parts[k];if(p.n>=p.max)return;if(p.H)p.H.setX(p.n,HL);p.m.setMatrixAt(p.n,M);p.m.setColorAt(p.n++,c)};

/* ===== 戦場 ===== */
const FZ=-1.75; // 柵の位置
let RVO=0;const rz=x=>RVO?999:-62+4*Math.sin(x*.05);
const hill=(x,z)=>{const d=Math.hypot(x*.8,z+20);if(d<135)return 0;return Math.pow(clamp((d-135)/210,0,1),1.35)*(30+95*fbm(x/85+9,z/85+4,4))};
const gy0=(x,z)=>{const d=clamp((-z-4)/18,0,1);let h=(Math.sin(x*.11+1)*Math.cos(z*.09)*.35+Math.sin(x*.31)*Math.sin(z*.27)*.08)*d;const r=z-rz(x);h-=1.15*Math.exp(-r*r/14);return h};
const gy=(x,z)=>gy0(x,z)+hill(x,z)+(PLT?PLT(x,z):0);
{const g=new THREE.PlaneGeometry(820,700,190,170).rotateX(-PI/2).translate(0,0,-230),p=g.attributes.position,C=[],c=new THREE.Color(),a=col('#787b45'),b=col('#565a31'),m=col('#6d553a'),f=col('#33452a');
  // 近くほど細かい網にする
  for(let i=0;i<p.count;i++){let x=p.getX(i),z=p.getZ(i);const k=Math.abs(x)/410;x=Math.sign(x)*410*Math.pow(k,1.7);const q=(120-z)/700;z=120-700*(q<.17?q*.98:.1666+Math.pow((q-.17)/.83,1.6)*.8334);const hh=hill(x,z);p.setXYZ(i,x,(z>2?0:gy0(x,z))+hh,z);
    c.copy(a).lerp(b,fbm(x/9,z/9,4)*1.2);const mud=clamp(1-Math.abs(z+1)/9,0,1)+clamp(fbm(x/7+50,z/16,4)*2.6-1.35,0,.85)+Math.exp(-Math.pow(z-rz(x),2)/16)*.8;c.lerp(m,clamp(mud,0,1));c.lerp(f,clamp(hh/9,0,1));C.push(c.r,c.g,c.b);g.attributes.uv.setXY(i,x/820+.5,(z+230)/700+.5)}
  g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.computeVertexNormals();const o=new THREE.Mesh(g,(()=>{const m=std({vertexColors:true,map:tGround,bumpMap:tGB,bumpScale:2.2,roughness:.93});m.defines={...m.defines,DET:1};detM.push(m);m.onBeforeCompile=q=>{q.uniforms.uSn=uSn;q.uniforms.uTi=SEA.tint;q.uniforms.uWk=uWk;q.uniforms.uWet=uWet;q.uniforms.uWs=uWs;q.uniforms.uTr=uT;q.vertexShader='varying vec2 vTw;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvTw=(modelMatrix*vec4(position,1.)).xz;');q.fragmentShader='varying vec2 vTw;uniform sampler2D uWk;uniform float uWet,uTr;uniform vec3 uWs;float wkA=0.,wkP=0.;uniform float uSn;uniform vec3 uTi;\n'+q.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\n{float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb*=uTi;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.8,.86,.93)*(.62+l*1.15),uSn*smoothstep(.02,.14,l)*.92);} float gK=0.;{vec2 wu=(vTw+vec2(64.,184.))/vec2(128.,192.);float ed=smoothstep(64.,48.,abs(vTw.x))*smoothstep(8.,2.,vTw.y)*smoothstep(-184.,-168.,vTw.y);float nz=texture2D(map,vMapUv*.43).g,n2=texture2D(map,vMapUv*2.9+.4).g;wkA=smoothstep(.2,.62,texture2D(uWk,wu).r*ed+(nz-.6)*.75+(n2-.6)*.35);wkP=max(wkA,uWet*.55)*smoothstep(.56+uWet*.1,.4,nz*.7+n2*.3);vec3 mu=mix(vec3(.2,.14,.085),vec3(.105,.07,.042),smoothstep(.75,.4,n2));diffuseColor.rgb=mix(diffuseColor.rgb,mu*(.8+.5*nz),wkA*.88);diffuseColor.rgb*=1.-wkP*.3;}{float dl=length(vViewPosition);float ma=texture2D(map,vMapUv*.071+.3).g;diffuseColor.rgb*=.66+.62*ma;\n#if DET>0\ngK=1.-smoothstep(5.,19.,dl);if(gK>0.){float a=texture2D(map,vMapUv*6.7).g,b=texture2D(map,vMapUv.yx*2.3+.21).g;float h=a*.62+b*.38;diffuseColor.rgb*=mix(1.,.36+1.12*h,gK*.9);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.02,.74),gK*smoothstep(.56,.74,b)*(1.-uSn));}\n#endif\n}').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(.34,.12,uWet),wkP*.85);').replace('#include <opaque_fragment>','if(uWet>.01&&wkP>.05){vec3 vd=normalize(vViewPosition);float fz=pow(1.-clamp(dot(normal,vd),0.,1.),2.);vec2 ce=vTw*2.6,ci=floor(ce),cf=fract(ce)-.5;float rh=fract(sin(dot(ci,vec2(12.9,78.2)))*43758.5),rt=fract(uTr*1.4+rh),rg=abs(length(cf-(vec2(rh,fract(rh*7.3))-.5)*.4)-rt*.42);float ri=smoothstep(.05,.0,rg)*(1.-rt)*smoothstep(16.,4.,length(vViewPosition));outgoingLight=mix(outgoingLight,uWs*(.32+.5*fz)+ri*.22,wkP*uWet*(.3+.55*fz));}\n#include <opaque_fragment>').replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
#if DET>0
  if(gK>0.){float e=.0016;float h0=texture2D(bumpMap,vBumpMapUv*6.7).g,hx=texture2D(bumpMap,vBumpMapUv*6.7+vec2(e*6.,0.)).g,hy=texture2D(bumpMap,vBumpMapUv*6.7+vec2(0.,e*6.)).g;vec3 wn=vec3(h0-hx,0.,hy-h0)*2.6*gK;normal=normalize(normal+(viewMatrix*vec4(wn,0.)).xyz);}
#endif`)};return m})());o.receiveShadow=true;scene.add(o)}
{const g=new THREE.PlaneGeometry(260,9,80,1).rotateX(-PI/2),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,p.getZ(i)+rz(p.getX(i)));const w=new THREE.Mesh(g,std({color:'#4c5a55',roughness:.12,metalness:.1,envMapIntensity:1.3}));w.position.y=-.62;scene.add(w)}
function still(g,m,list,sh=true,rec=true){const q=new THREE.InstancedMesh(g,m,list.length);list.forEach(([x,y,z,rx=0,ry=0,rzz=0,sx=1,sy=sx,sz=sx,c],i)=>{O.position.set(x,y,z);O.rotation.set(rx,ry,rzz);O.scale.set(sx,sy,sz);O.updateMatrix();q.setMatrixAt(i,O.matrix);if(c)q.setColorAt(i,c)});q.castShadow=sh;q.receiveShadow=rec;q.frustumCulled=false;scene.add(q);if(list.length>400){q.n0=list.length;BIG.push(q)}return q}
/* 物陰：盾・岩・木。OB=ぶつかる円 [x,z,半径], SEG=通れない線（柵や陣幕） */
const OB=[],SEG=[[-30,-31,-10.5,-23],[10.5,-23,30,-31]];
const TREES=[[-24,-30,4],[-30,-44,5],[27,-36,4.6],[33,-52,5],[-38,-70,6],[42,-80,6],[-20,-88,4],[15,-82,4.4],[-9,-97,4],[27,-101,5.4],[-31,-108,5],[8,-121,4.6],[-17,-127,5],[34,-131,5.6],[-37,-142,5],[21,-150,4.4]];
for(const [x,z,q] of TREES)OB.push([x,z,q*.13]);
{const L=[],W=[],g=new THREE.IcosahedronGeometry(1,2),p=g.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.72+vn(X*2+9,Y*2+Z*3+20)*.55;p.setXYZ(i,X*k,Y*k*.75,Z*k)}g.computeVertexNormals();
  for(let i=0;i<30;i++){const x=(i%2?1:-1)*rr(2.5,40),z=-70-(i/30)*92+rr(-3,3),q=rr(.5,1.15);if(OB.some(o=>Math.hypot(o[0]-x,o[1]-z)<3))continue;L.push([x,gy(x,z)+q*.18,z,0,R()*6,0,q,q,q,col('#8b8678').multiplyScalar(rr(.7,1.05))]);OB.push([x,z,q*.85])}
  SEA.rock=[still(g,std({color:'#ffffff',roughness:.95,bumpMap:tGB,bumpScale:5}),L)];
  for(const z0 of [-73,-90,-109,-128,-146,-163])for(let i=0;i<8;i++){const x=-24+i*6.8+rr(-1.6,1.6)+(z0%2?2:0),z=z0+rr(-2,2);if(R()<.15||OB.some(o=>Math.hypot(o[0]-x,o[1]-z)<2.4))continue;W.push([x,gy(x,z)+.62,z,-.16,rr(-.15,.15),0]);OB.push([x,z,.62])}
  SEA.rock.push(still(merge([...[-.45,-.15,.15,.45].map((x,i)=>at(Bx(.285,1.3+(i%2)*.05,.045),i%2?'#8a6a44':'#7a5a38',x)),at(Bx(1.2,.07,.05),'#4d3722',0,.32,-.045),at(Bx(1.2,.07,.05),'#4d3722',0,-.3,-.045),at(segLoft([0,.3,-.05],[0,-.6,-.6],.03,.03,6),'#4d3722'),at(To(.16,.03,PI*2,6,20),'#17120f',0,.1,.026)]),std({vertexColors:true,roughness:.85}),W))}
/* 武田の本陣：陣幕と「大」の旗。勝頼がここにいる */
const CZ=-184,campA=scene.children.length;
{const tm=tex(512,128,(g,w,h)=>{g.fillStyle='#e9e2d2';g.fillRect(0,0,w,h);g.fillStyle='#1d1a22';g.fillRect(0,0,w,10);g.fillRect(0,h-16,w,16);const d=(x,y,r)=>{g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*1.45,y);g.lineTo(x,y+r);g.lineTo(x-r*1.45,y);g.fill()};g.fillStyle='#7d1710';for(const x of [85,256,427]){d(x,38,16);d(x,78,16);d(x-27,58,16);d(x+27,58,16)}});
  const m=std({map:tm,side:THREE.DoubleSide,roughness:.95}),pl=[];
  for(const [x0,z0,x1,z1] of [[-17,CZ-9,-5.7,CZ-11],[-5.7,CZ-11,5.7,CZ-11],[5.7,CZ-11,17,CZ-9],[-17,CZ-9,-17,CZ+8],[17,CZ-9,17,CZ+8],[-17,CZ+8,-6,CZ+11],[6,CZ+11,17,CZ+8]]){const n=16,g=new THREE.PlaneGeometry(1,2.1,n,4),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=p.getX(i)+.5,y=p.getY(i)+1.05,x=mix(x0,x1,k),z=mix(z0,z1,k),b=Math.sin(k*PI*7)*.12*(1-y/2.1)-Math.abs(Math.sin(k*PI*3))*0;p.setXYZ(i,x+b,gy(x,z)+y+.12-Math.sin((k*3%1)*PI)*.09*(y/2.1),z+b)}g.computeVertexNormals();const o=new THREE.Mesh(g,m);o.castShadow=true;scene.add(o);SEG.push([x0,z0,x1,z1]);for(const k of [0,1/3,2/3,1]){const x=mix(x0,x1,k),z=mix(z0,z1,k);pl.push([x,gy(x,z)+1.2,z])}}
  still(Cy(.04,.05,2.5,7),std({color:'#241812'}),pl);
  const flag=(txt,bg,fg,x,z,w,h)=>{const n=txt.length,t=tex(128,Math.round(128*h/w),(g,W,H)=>{g.fillStyle=bg;g.fillRect(0,0,W,H);g.fillStyle=fg;g.textAlign='center';g.textBaseline='middle';const q=Math.min(W*.8,H/n*.88);g.font=`900 ${q}px "Hiragino Mincho ProN","Yu Mincho",serif`;[...txt].forEach((c,i)=>g.fillText(c,W/2,H*(i+.5)/n))}),o=new THREE.Mesh(new THREE.PlaneGeometry(w,h),std({map:t,side:THREE.DoubleSide,roughness:.9}));o.position.set(x+w/2,gy(x,z)+5.2-h/2+.8,z);scene.add(o);const q=new THREE.Mesh(Cy(.045,.06,6.2,7),std({color:'#1c1512'}));q.position.set(x,gy(x,z)+3.1,z);scene.add(q)};
  flag('大','#efe8d8','#15110e',-3.4,CZ-8,1.5,2.4);flag('疾如風徐如林','#1d2440','#d8b04a',3,CZ-8,.95,4.4);flag('侵掠如火','#1d2440','#d8b04a',9,CZ-7,.95,4);flag('不動如山','#1d2440','#d8b04a',-10,CZ-7,.95,4);
  const br=[];for(const x of [-7.5,7.5])br.push([x,gy(x,CZ+13)+.8,CZ+13]);still(new THREE.CylinderGeometry(.34,.2,.42,10,1,true),std({color:'#1a1614',metalness:.6,side:THREE.DoubleSide}),br);still(Cy(.03,.03,1.4,5),std({color:'#1a1614'}),br.map(b=>[b[0],b[1]-.5,b[2]]));
  still(merge([at(Bx(.5,.05,.36),'#6b1710',0,.42,0),at(segLoft([-.2,.42,-.14],[.2,0,.14],.02,.02,5),'#1c1512'),at(segLoft([.2,.42,-.14],[-.2,0,.14],.02,.02,5),'#1c1512')]),std({vertexColors:true}),[[0,gy(0,CZ-3),CZ-3]])}
const campG=scene.children.slice(campA);
/* 雨 */
const rain=(()=>{const n=touch?900:1500,p=[],g=new THREE.BufferGeometry();for(let i=0;i<n;i++){const x=R()*26,y=R()*14,z=R()*26;p.push(x,y,z,0,x,y,z,1)}g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*6),3));g.setAttribute('q',new THREE.Float32BufferAttribute(p,4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT,cp:{value:cam.position}},vertexShader:'attribute vec4 q;uniform float uT;uniform vec3 cp;varying float a;void main(){vec3 b=vec3(13.,7.,13.),v=mod(q.xyz-vec3(-uT*1.6,uT*17.,0.)-cp+b,b*2.)-b;a=1.-q.w*.8;v.y+=q.w*.42;v.x-=q.w*.04;gl_Position=projectionMatrix*viewMatrix*vec4(v+cp,1.);}',fragmentShader:'varying float a;void main(){gl_FragColor=vec4(.78,.84,.9,.34*a);}'});
  const o=new THREE.LineSegments(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=7;scene.add(o);return o})();
/* 隊が進むごとに日が動く。[太陽の左右, 高さ, 時刻] */
const DAY=[[.8,.26,'明け方'],[.62,.4,'朝'],[.3,.66,'昼前'],[-.2,.62,'昼すぎ'],[-.6,.3,'夕方'],[-.72,.25,'日暮れ']];
function setSun(i){const [x,y]=DAY[i]||[-.5,.36];SUN.set(x,y,-.62).normalize();sun.position.copy(SUN).multiplyScalar(65).add(sun.target.position)}
let wx=WX[1];
function weather(w){wx=w;FOG.set(w.fog);scene.fog.color.copy(FOG);scene.fog.density=uDen.value=w.den;sun.intensity=w.sun;sun.color.set(w.sc);hemi.intensity=w.hemi*.8;uSc.value.set(w.sc).multiplyScalar(w.nt?0:clamp(w.sun*.17,0,.75)*(1-w.dk*.8));uDk.value=w.dk;uTn.value.set(...w.tn);rain.visible=w.rain>0;night(!!w.nt);if(rainG)rainG.gain.setTargetAtTime(w.rain&&!muted?.13:0,ac.currentTime,.4)}
// 草
{const g=new THREE.BufferGeometry(),P=[],C=[];for(let i=0;i<7;i++){const a=i*2.4,r=.05+i*.012,x=Math.cos(a)*r,z=Math.sin(a)*r,h=.22+(i%3)*.09,w=.014,dx=Math.cos(a)*h*.4,dz=Math.sin(a)*h*.4;P.push(x-w*Math.sin(a),0,z+w*Math.cos(a),x+w*Math.sin(a),0,z-w*Math.cos(a),x+dx,h,z+dz);C.push(.35,.35,.3,.35,.35,.3,1,1,.9)}
  g.setAttribute('position',new THREE.Float32BufferAttribute(P,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(P.map((_,i)=>i%3==1?1:0),3));
  const m=std({vertexColors:true,side:THREE.DoubleSide,roughness:.9});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.uniforms.uWk=uWk;s.vertexShader='uniform float uT;uniform sampler2D uWk;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;vec2 wp=vec2(instanceMatrix[3][0],instanceMatrix[3][2]);float wk=smoothstep(.16,.62,texture2D(uWk,(wp+vec2(64.,184.))/vec2(128.,192.)).r);transformed.y*=1.-wk*.84;transformed.xz*=1.-wk*.22;vColor.rgb=mix(vColor.rgb,vColor.rgb*vec3(.72,.56,.42)+vec3(.02,.012,.0),wk);transformed.x+=sin(uT*2.2+instanceMatrix[3][0]*.6+instanceMatrix[3][2]*.4)*.16*position.y;')};
  const L=[],a=col('#868548'),b=col('#ab9c62'),e=col('#5c6436');for(let i=0;i<(touch?8000:13000);i++){const k=R(),far=i%3==0,z=far?-70-rr(0,125):-2.6-70*k*k,x=rr(-1,1)*(far?48:9+Math.abs(z)*.95);if(Math.abs(z-rz(x))<3.4||fbm(x/7+50,z/16,4)>.66)continue;const s=rr(.7,1.5)*(1+(far?.5:k*.7));L.push([x,gy(x,z)-.02,z,0,R()*6,0,s,s*rr(.7,1.4),s,(R()<.3?b:R()<.5?a:e).clone().multiplyScalar(rr(.7,1.1))])}SEA.grass=[still(g,m,L,false),L]}
// 森と松
{const g=merge([at(loft([[0,-1,0,.12,.12,UP],[0,.5,0,.09,.09,UP]],5),'#3b2a1c'),...[[0,1,0,1],[.55,.65,.2,.7],[-.5,.75,-.2,.75],[.1,.6,-.55,.7]].map(([x,y,z,s])=>{const q=new THREE.IcosahedronGeometry(.72,1),p=q.attributes.position;for(let i=0;i<p.count;i++){const X=p.getX(i),Y=p.getY(i),Z=p.getZ(i),k=.68+vn(X*5+9,Y*5+Z*6+30)*.7;p.setXYZ(i,X*k,Y*k*.85,Z*k)}q.computeVertexNormals();return at(q,W1,x,y,z,0,0,0,s)})]);
  const L=[];for(let i=0;i<2600&&L.length<900;i++){const x=rr(-300,300),z=rr(-430,20),h=hill(x,z);if(h<1.2||(Math.abs(x)<50&&z>-218))continue;const s=rr(3.5,7);L.push([x,gy(x,z)+s*.3,z,0,R()*6,0,s,s*rr(.9,1.3),s,col('#4c6236').multiplyScalar(rr(.55,1.15))])}
  for(const [x,z,s] of TREES)L.push([x,gy(x,z)+s*.7,z,0,R()*6,0,s*.8,s,s*.8,col('#4e6638')]);SEA.far=[still(g,std({vertexColors:true,roughness:.95}),L.slice(0,-TREES.length),false,false),L.slice(0,-TREES.length)];
  const lf=[];for(let i=0;i<(touch?3000:4200);i++){const [bx,by,bz,bs]=[[0,1.1,0,.72],[.55,.7,.2,.6],[-.55,.8,-.2,.62],[.1,.65,-.6,.58],[-.25,.5,.55,.5],[.35,1.15,-.35,.5],[-.35,1.2,.3,.5],[.7,.35,-.35,.42],[-.7,.4,.35,.42]][i%9],v=new THREE.Vector3(rr(-1,1),rr(-1,1),rr(-1,1)).normalize(),q=.74*bs*rr(.72,1.12);const t=new THREE.BufferGeometry();t.setAttribute('position',new THREE.Float32BufferAttribute([-.03,0,0,.03,0,0,0,.085,0],3));t.setAttribute('normal',new THREE.Float32BufferAttribute([0,0,1,0,0,1,0,0,1],3));const o=at(t,'#fff',bx+v.x*q,by+v.y*q*.85,bz+v.z*q,R()*6,R()*6,R()*6,rr(.8,1.5));o[1].multiplyScalar(rr(.55,1.1)*(1+v.y*.3));const n=o[0].attributes.normal;for(let j=0;j<3;j++)n.setXYZ(j,v.x,v.y,v.z);lf.push(o)}
  const near=L.slice(-TREES.length);SEA.near=[still(merge([at(loft([[0,-1,0,.1,.1,UP],[.05,-.2,0,.07,.07,UP],[0,.8,0,.05,.05,UP]],7),'#5a4636'),at(segLoft([0,-.1,0],[.5,.6,.2],.04,.02),'#5a4636'),at(segLoft([0,-.2,0],[-.5,.6,-.2],.04,.02),'#5a4636'),...lf]),std({vertexColors:true,roughness:.9,side:THREE.DoubleSide}),near,false,false),near]}
// 馬防柵
const TK=-110,TZ=TK+1.75; // 武田側で遊ぶときの柵の位置
const fenceFx={},cWd=col('#a5794a');
{const posts=[],rails=[],tips=[],ropes=[],m=std({map:tWood,bumpMap:tWood,bumpScale:3,roughness:.85});
  let main=0;const run=(x0,z0,x1,z1)=>{const L=Math.hypot(x1-x0,z1-z0),n=Math.round(L/.85),a=Math.atan2(-(z1-z0),x1-x0);for(let i=0;i<=n;i++){const k=i/n,x=mix(x0,x1,k),z=mix(z0,z1,k),y=gy(x,z),h=rr(1.32,1.5),t=rr(.85,1.15);posts.push([x,y+h/2-.1,z,rr(-.04,.04),R()*6,rr(-.04,.04),t,h,t]);tips.push([x,y+h-.03,z,0,R()*6,0,t]);
      if(i<n&&i%2==0)for(const hh of [.42,.86,1.2]){const X=mix(x0,x1,(i+1)/n),Z=mix(z0,z1,(i+1)/n);rails.push([X,gy(X,Z)+hh+rr(-.03,.03),Z+.065,0,a,PI/2+rr(-.025,.025),.72,L/n*2+.35,.72])}for(const hh of [.42,.86,1.2])ropes.push([x,y+hh,z+.03,.6,a,.7,1])
      if(i%4==2)rails.push([x+Math.sin(a)*.5,y+.5,z+.55*Math.cos(a),.72,a,0,.7,1.45,.7])}};
  run(-19,FZ,19,FZ);main=posts.length;const rmain=rails.length;run(-30,-31,-10.5,-23);run(10.5,-23,30,-31);
  const mp=still(Cy(.055,.068,1,9),m,posts),mt=still(new THREE.ConeGeometry(.056,.16,9),m,tips),mr=still(Cy(.05,.05,1,8),m,rails),mo=still(merge([-1,1].map(i=>at(To(.079,.0068,PI*2,4,9),i?'#8c7242':'#a08650',0,0,i*.0125))),std({vertexColors:true,roughness:1}),ropes);
  fenceFx.all=[mp,mt,mr,mo];let mv=false;const set=(q,i,[x,y,z,a=0,b=0,c=0,sx=1,sy=sx,sz=sx])=>{if(mv&&y>-5){const z2=TK-z;y+=gy(x,z2)-gy(x,z);z=z2;a=-a;b=-b}O.position.set(x,y,z);O.rotation.set(a,b,c);O.scale.set(sx,sy,sz);O.updateMatrix();q.setMatrixAt(i,O.matrix);q.instanceMatrix.needsUpdate=true};
  const broke=new Map();
  // 武田側で遊ぶときは、柵を戦場の奥へ向きを変えて移す
  fenceFx.move=v=>{if(v===mv)return;mv=v;broke.clear();posts.forEach((p,i)=>set(mp,i,p));tips.forEach((p,i)=>set(mt,i,p));rails.forEach((p,i)=>set(mr,i,p));ropes.forEach((p,i)=>set(mo,i,p));for(const q of [mp,mt,mr,mo]){q.boundingSphere=null;q.frustumCulled=false}};
  // 攻められた場所の杭が折れて倒れる
  fenceFx.hit=(x,ratio)=>{if(broke.size>=(1-ratio)*22)return;let b=-1,bd=2.2;for(let i=0;i<main;i++){const d=Math.abs(posts[i][0]-x);if(!broke.has(i)&&d<bd){bd=d;b=i}}if(b<0)return;const p=posts[b],rl=[];rails.slice(0,rmain).forEach((q,i)=>{if(Math.abs(q[0]-p[0])<.9&&R()<.5&&rl.length<2)rl.push(i)});broke.set(b,rl);
    const h=p[7]*rr(.3,.6);set(mp,b,[p[0],h/2-.1,p[2],rr(.15,.4),p[4],rr(-.2,.2),p[6],h,p[8]]);set(mt,b,[p[0]+rr(-.5,.5),.06,p[2]+rr(.3,.8),PI/2,R()*6,0,1]);for(let k=0;k<3;k++)set(mo,b*3+k,[0,-9,0]);for(const i of rl){const q=rails[i];set(mr,i,[q[0]+rr(-.2,.2),.1+R()*.2,q[2]+rr(.1,.7),rr(-.1,.1),rr(-.5,.5),PI/2+rr(-.12,.12),q[6],q[7]*.8,q[8]])}
    for(let i=0;i<12;i++)smoke.emit(p[0]+rr(-.3,.3),rr(.4,1.3),mv?TK-p[2]:p[2],rr(-2,2),rr(1,4),rr(0,3),.07,0,rr(.5,1),cWd,1,9,.5)};
  fenceFx.fix=ratio=>{for(const [b,rl] of [...broke]){if(broke.size<=(1-ratio)*22)break;set(mp,b,posts[b]);set(mt,b,tips[b]);for(let k=0;k<3;k++)set(mo,b*3+k,ropes[b*3+k]);for(const i of rl)set(mr,i,rails[i]);broke.delete(b)}}}
// 土塁・俵・火薬桶
const baseA=scene.children.length;
still(loft([[-20,0,0,.01,.01],[-19,0,0,.1,.1]],4),std({color:'#6b5234'}),[[0,-5,0]]);
{const b=std({color:'#a88a52',roughness:1,bumpMap:tGB,bumpScale:4}),L=[];for(let i=0;i<26;i++){const x=-18+i*1.45;if(Math.abs(x)<2.4)continue;L.push([x,.2,FZ+.55,0,0,PI/2+rr(-.05,.05),1,1,1]);if(i%2)L.push([x+.7,.52,FZ+.55,0,0,PI/2,1,1,1])}still(new THREE.CapsuleGeometry(.2,.75,5,12),b,L);
  still(Cy(.27,.24,.6,16),std({map:tWood,roughness:.8}),[[-1.9,.3,.6],[2.1,.3,.9],[2.6,.3,.35]])}

const baseG=scene.children.slice(baseA);
/* 風と、たまった煙と、ぬかるみ */
let wind=.35,smk=0;
const mudAt=(x,z)=>z>-5?0:clamp(fbm(x/7+50,z/16,4)*2.6-1.35,0,.85);
const slowBy=(u,dt)=>{if((u.mT=(u.mT||0)-dt)<0){u.mT=.3+R()*.2;u.md=1-mudAt(u.x,u.z)*(wx.rain?.55:.3)-(wx.rain?.08:0)}return u.md??1};
/* ===== 煙・土・火花（粒） ===== */
function pool(max,add){const g=new THREE.BufferGeometry(),A={};for(const [k,n] of [['position',3],['aC',4],['aS',2]]){A[k]=new THREE.BufferAttribute(new Float32Array(max*n),n);A[k].setUsage(THREE.DynamicDrawUsage);g.setAttribute(k,A[k])}
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:add?THREE.AdditiveBlending:THREE.NormalBlending,uniforms:{t:{value:tPuff},h:{value:600},mz:{value:900},uDen,uE,fg:{value:FOG}},
    vertexShader:'attribute vec4 aC;attribute vec2 aS;varying vec4 c;varying float r,fo;uniform float h,uDen,mz;void main(){c=aC;r=aS.y;vec4 m=modelViewMatrix*vec4(position,1.);fo=1.-exp(-m.z*m.z*uDen*uDen);gl_Position=projectionMatrix*m;gl_PointSize=min(aS.x*h/max(.05,-m.z),mz);if(aC.a<=0.)gl_Position=vec4(9.);}',
    fragmentShader:`varying vec4 c;varying float r,fo;uniform sampler2D t;uniform vec3 fg;uniform float uE;void main(){vec2 p=gl_PointCoord-.5;float s=sin(r),k=cos(r);vec4 q=texture2D(t,mat2(k,-s,s,k)*p*1.0+.5);if(length(p)>.5)discard;
    vec3 o=c.rgb*mix(.62,1.18,q.r*(1.-gl_PointCoord.y*.45))${add?'':'*mix(.13,1.,uE)'};gl_FragColor=vec4(${add?'o*(1.-fo)':'mix(o,fg,fo*.85)'},q.a*c.a);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    }`});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.renderOrder=add?6:5;scene.add(o);const P=[];
  return{m,emit(x,y,z,vx,vy,vz,s,gr,l,c,a,g=0,drag=1){if(P.length>=max)P.shift();P.push({x,y,z,vx,vy,vz,s,gr,l,t:0,c,a,g,d:drag,r:R()*6,w:rr(-.5,.5)})},
    step(dt){let n=0;for(const p of P){p.t+=dt;if(p.t<p.l)P[n++]=p}P.length=n;for(let i=0;i<max;i++){const p=P[i];if(!p){A.aC.setW(i,0);if(i>n+60)break;continue}const k=Math.exp(-p.d*dt);p.vx*=k;p.vz*=k;p.vy=p.vy*k-p.g*dt;p.x+=(p.vx+wind)*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.s+=p.gr*dt;p.r+=p.w*dt;p.gr*=1-dt*.5;const q=p.t/p.l;A.position.setXYZ(i,p.x,p.y,p.z);A.aC.setXYZW(i,p.c.r,p.c.g,p.c.b,p.a*Math.min(1,q*14)*(1-q)*(1-q*.3));A.aS.setXY(i,p.s,p.r)}for(const k in A)A[k].needsUpdate=true}}}
const smoke=pool(touch?420:700,false),fire=pool(220,true);
const cS=col('#d9d2c5'),cD=col('#9b7f58'),cM=col('#5a4227'),cW=col('#cfd8d8'),cF=col('#ffb347').multiplyScalar(3.2),cF2=col('#ff6a1a').multiplyScalar(2.4),cBk=col('#3a332d');
function gunSmoke(p,d,n=1){for(let i=0;i<11*n;i++){const k=i/9;smoke.emit(p.x+d.x*k*.9,p.y+d.y*k*.9,p.z+d.z*k*.9,d.x*rr(1,6)+rr(-.5,.5),d.y*4+rr(.1,.7),d.z*rr(1,6)+rr(-.5,.5),rr(.25,.6),rr(.7,1.5),rr(1.3,3.2),cS,rr(.32,.55),-.12,2.2)}for(let i=0;i<4;i++)fire.emit(p.x+d.x*i*.13,p.y+d.y*i*.13,p.z+d.z*i*.13,d.x*3,d.y*3,d.z*3,.6-i*.09,2.4,.1,cF,.9);for(let i=0;i<10;i++)fire.emit(p.x,p.y,p.z,d.x*rr(5,15)+rr(-2,2),d.y*9+rr(-2,2),d.z*rr(5,15)+rr(-2,2),.045,0,rr(.12,.4),cF2,1,5)}
function dirt(x,y,z,n=8,s=1){for(let i=0;i<n;i++)smoke.emit(x+rr(-.2,.2)*s,y+.05,z+rr(-.2,.2)*s,rr(-1.6,1.6)*s,rr(1.5,5)*s,rr(-1.6,1.6)*s,rr(.12,.35)*s,.9*s,rr(.5,1.1),R()<.5?cM:cD,.75,8,.8)}
const flashL=new THREE.PointLight('#ffb060',0,40,1.6);scene.add(flashL);const boomL=new THREE.PointLight('#ff9040',0,70,1.4);scene.add(boomL);

/* ===== 火縄銃と腕 ===== */
const gun=new THREE.Group(),rig=new THREE.Group();cam.add(rig);rig.add(gun);
{const add=(g,m,x=0,y=0,z=0,rx=0,ry=0,rzz=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rzz);gun.add(o);return o};
  const steel=std({color:'#3b3a3d',metalness:.92,roughness:.34}),brass=std({color:'#8f6c34',metalness:.9,roughness:.44,bumpMap:tGB,bumpScale:.6}),st=std({map:tStock,roughness:.36,metalness:.05}),skin=std({color:'#b5815a',roughness:.65}),navy=std({color:'#262d3c',roughness:1,envMapIntensity:.4,bumpMap:tGB,bumpScale:5}),plate=std({color:'#4a433c',metalness:.55,roughness:.55}),lace2=std({color:'#5c2219',roughness:1});
  const b=Cy(.0125,.0165,1.02,8);add(b,steel,0,0,-.49,-PI/2,PI/8);add(Cy(.0185,.0165,.05,8),steel,0,0,-.985,-PI/2);add(Cy(.0075,.0075,.004,10),new THREE.MeshBasicMaterial({color:'#000'}),0,0,-1.011,-PI/2);
  add(loft([[0,-.02,.95,.006,.008],[0,-.021,.94,.015,.017],[0,-.022,.5,.018,.021],[0,-.024,.15,.021,.026],[0,-.026,.02,.024,.03],[0,-.034,-.06,.022,.03,.3],[0,-.056,-.12,.02,.027,.6],[0,-.09,-.165,.021,.027,.8],[0,-.128,-.2,.026,.03,.9],[0,-.142,-.213,.006,.008,.9]],14),st,0,0,0,0,PI);
  for(const z of [-.28,-.52,-.78])add(To(.0225,.0028,PI*2,6,16),brass,0,-.01,z);
  add(Bx(.004,.034,.15),brass,.0245,-.018,.0);add(Bx(.018,.007,.03),brass,.022,.006,-.045);add(To(.019,.0032,PI*1.05,6,14),brass,.03,.019,.0,0,PI/2,.3);add(Sp(.005),brass,.03,.018,.02);
  add(To(.02,.0025,PI,5,12),brass,0,-.052,.0,0,PI/2,PI);add(Bx(.004,.022,.004),brass,0,-.056,.002);
  add(Bx(.011,.011,.014),steel,-.0065,.019,-.02);add(Bx(.011,.011,.014),steel,.0065,.019,-.02);gun.children.slice(-2).forEach((o,i)=>o.scale.x=.55);add(Bx(.0035,.012,.008),brass,0,.0185,-.965);
  const cord=new THREE.CatmullRomCurve3([[.03,.04,-.022],[.031,.042,-.008],[.035,.012,.012],[.034,-.03,-.01],[.03,-.052,-.07],[.026,-.045,-.16]].map(p=>new THREE.Vector3(...p)));add(new THREE.TubeGeometry(cord,30,.0032,6),std({color:'#8d7a55',roughness:1}));
  gun.oz=new THREE.Group();gun.add(gun.oz);{const g=(o,z)=>{const q=new THREE.Mesh(o,steel);q.position.set(0,-.018,z);q.rotation.x=-PI/2;gun.oz.add(q);return q};g(Cy(.034,.043,.86,14),-.56);g(Cy(.046,.04,.09,14),-.98);const k=g(Cy(.026,.026,.006,16),-1.027);k.material=new THREE.MeshBasicMaterial({color:'#000'});for(const z of [-.2,-.45,-.72]){const q=new THREE.Mesh(To(.043,.005,PI*2,6,18),brass);q.position.set(0,-.018,z);gun.oz.add(q)}}
  gun.tip=add(Sp(.0062),new THREE.MeshBasicMaterial({color:new THREE.Color(6,1.6,.3)}),.029,.045,-.024);
  const hand=(x,y,z,ry,right)=>{const h=new THREE.Group();h.position.set(x,y,z);gun.add(h);const m=(g,mm,X,Y,Z,rx=0,rY=0,rZ=0)=>{const o=new THREE.Mesh(g,mm);o.position.set(X,Y,Z);o.rotation.set(rx,rY,rZ);h.add(o)};
    m(new THREE.SphereGeometry(.042,14,10).scale(.85,.62,1.1),skin,0,0,0);for(let i=0;i<4;i++){const Z=-.033+i*.021;m(new THREE.CapsuleGeometry(.0098,.028,4,8),skin,right?-.026:.03,.012,Z,0,0,right?.5:-.5);m(new THREE.CapsuleGeometry(.009,.018,4,8),skin,right?-.022:.024,.035,Z,0,0,right?-.5:.5)}
    m(new THREE.CapsuleGeometry(.0115,.036,4,8),skin,right?.028:-.03,.02,-.012,.7,0,right?-.35:.35);return h};
  const arm=(a,b)=>{add(segLoft(a,b,.05,.03,16),navy);const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),q=new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());
    for(let i=0;i<9;i++){const w=i/9*PI*2,g=new THREE.Group(),k=add(Bx(.011,A.distanceTo(B)*.56,.006),plate);k.position.copy(A).lerp(B,.62).add(new THREE.Vector3(Math.sin(w)*.0395,0,Math.cos(w)*.0395).applyQuaternion(q));k.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(.0,w,0)))}
    for(const t of [.36,.5,.64,.78,.9]){const k=add(To(mix(.05,.03,t)+.006,.0028,PI*2,5,22),lace2);k.position.copy(A).lerp(B,t);k.quaternion.copy(q).multiply(new THREE.Quaternion().setFromEuler(new THREE.Euler(PI/2,0,0)))}};
  hand(-.002,-.052,-.40,0,false);arm([-.30,-.36,.06],[-.022,-.07,-.37]);hand(.004,-.082,.085,0,true);arm([.2,-.33,.42],[.016,-.1,.12]);
}
/* 刀（近くの敵を斬るとき） */
const kD=new THREE.Vector3(0,1,-.5),kC=new THREE.Vector3(.2,-.6,-.5),kP=new THREE.Vector3(),kT=new THREE.Vector3(),kZ=new THREE.Vector3(0,0,1),kat=new THREE.Group(),sleeves=[];rig.add(kat);
kat.w={};for(const k in MEL){kat.w[k]=new THREE.Group();kat.add(kat.w[k])}kat.h2=new THREE.Group();kat.add(kat.h2);kat.to=kat.w.katana;
{const add=(g,m)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;(kat.to||kat).add(o);return o},bl=std({color:'#dfe5ea',metalness:.95,roughness:.16});
  add(loft([[0,0,.02,.0035,.016],[0,.003,.2,.0034,.0155],[0,.013,.42,.0032,.015],[0,.03,.62,.003,.013],[0,.043,.72,.0025,.009],[0,.052,.77,.0004,.001]],8),bl);add(Cy(.036,.036,.006,20),std({color:'#8a6a35',metalness:.9,roughness:.35})).rotation.x=PI/2;
  add(loft([[0,0,-.27,.012,.016],[0,0,-.01,.013,.017]],10),std({color:'#1c1a20',roughness:.8}));for(let i=0;i<8;i++){const o=add(To(.0165,.0022,PI*2,4,12),std({color:'#5b2018',roughness:.9}));o.position.z=-.03-i*.03;o.rotation.y=i%2?.4:-.4}
  {const wd=std({color:'#4a1a10',roughness:.38}),wd2=std({color:'#1f1712',roughness:.4}),gd=std({color:'#c08a35',metalness:.9,roughness:.32}),ir=std({color:'#34363a',metalness:.85,roughness:.42}),rod=(m,z0,z1,q=.0145)=>{const o=add(Cy(q,q,z1-z0,12),m);o.rotation.x=PI/2;o.position.z=(z0+z1)/2;return o},ring=(z,q=.0185,m=gd)=>{const o=add(To(q,.0036,PI*2,6,16),m);o.position.z=z};
    kat.to=kat.w.yari;rod(wd,-1,1.45);for(const z of [1.02,1.2,1.43])ring(z);add(loft([[0,0,1.44,.013,.013],[0,0,1.5,.009,.009],[0,0,1.56,.019,.009],[0,0,1.68,.015,.007],[0,0,1.86,.001,.001]],8),bl);{const o=add(new THREE.SphereGeometry(.03,12,8).scale(1,1,1.7),std({color:'#b01e10',roughness:1}));o.position.z=1.36}
    kat.to=kat.w.nagae;rod(wd,-1.1,3.3,.0155);for(const z of [2.7,3,3.28])ring(z);add(loft([[0,0,3.29,.013,.013],[0,0,3.36,.009,.009],[0,0,3.42,.018,.009],[0,0,3.56,.014,.007],[0,0,3.78,.001,.001]],8),bl);{const o=add(new THREE.SphereGeometry(.036,12,8).scale(1,1,1.8),std({color:'#b01e10',roughness:1}));o.position.z=3.16}
    kat.to=kat.w.jumonji;rod(wd,-1,1.45);for(const z of [1.02,1.2,1.43])ring(z);add(loft([[0,0,1.44,.013,.013],[0,0,1.5,.009,.009],[0,0,1.56,.02,.009],[0,0,1.7,.015,.007],[0,0,1.9,.001,.001]],8),bl);for(const k of [-1,1]){const o=add(loft([[0,0,0,.009,.018],[k*.12,0,.035,.007,.015],[k*.21,0,.1,.0008,.002]],8),bl);o.position.z=1.55}{const o=add(new THREE.SphereGeometry(.03,12,8).scale(1,1,1.7),std({color:'#1f3b6b',roughness:1}));o.position.z=1.36}
    kat.to=kat.w.naginata;rod(wd2,-.95,1.05,.0155);for(const z of [.72,.9,1.04])ring(z,.02);add(Cy(.032,.032,.008,18),gd).rotation.x=PI/2;kat.to.children.at(-1).position.z=1.07;add(loft([[0,0,1.07,.0042,.02],[0,.004,1.22,.0042,.024],[0,.018,1.38,.004,.03],[0,.05,1.52,.0034,.03],[0,.1,1.63,.0024,.018],[0,.14,1.68,.0004,.001]],8),bl);
    kat.to=kat.w.kanabo;add(loft([[0,0,-.32,.016,.016],[0,0,0,.017,.017],[0,0,.12,.027,.027],[0,0,.55,.045,.045],[0,0,.84,.049,.049],[0,0,.87,.03,.03]],8),ir);for(let k=0;k<6;k++)for(let i=0;i<8;i++){const z=.2+k*.115,a=(i+(k%2)*.5)/8*PI*2,q=.03+k*.0042,o=add(new THREE.ConeGeometry(.0085,.018,6),gd);o.position.set(Math.cos(a)*(q+.004),Math.sin(a)*(q+.004),z);o.rotation.z=a-PI/2}{const o=add(To(.022,.005,PI*2,6,16),gd);o.position.z=-.335}for(let i=0;i<8;i++){const o=add(To(.0185,.0026,PI*2,4,12),std({color:'#5b2018',roughness:.9}));o.position.z=-.28+i*.034;o.rotation.y=i%2?.4:-.4}kat.to=null;for(const o of [...kat.w.katana.children])kat.w.odachi.add(o.clone());kat.w.odachi.scale.set(1.18,1.18,1.62)}
  const sk=std({color:'#b5815a',roughness:.65}),nv=std({color:'#2a3550',roughness:1,envMapIntensity:.4});for(const z of [-.07,-.2]){kat.to=z<-.1?kat.h2:null;const h=add(new THREE.SphereGeometry(.036,12,9).scale(1,.95,1.05),sk);h.position.set(0,-.004,z);for(let i=0;i<4;i++){const f=add(new THREE.CapsuleGeometry(.0095,.03,4,8),sk);f.position.set(-.016,.02,z-.027+i*.018);f.rotation.z=1.1}}
  for(const [z,sx] of [[-.07,.3],[-.2,-.24]]){const g=new THREE.CylinderGeometry(.029,.05,1,14).translate(0,-.5,0),o=new THREE.Mesh(g,nv);o.frustumCulled=false;o.hand=new THREE.Vector3(0,-.012,z);o.sh=new THREE.Vector3(sx,-.62,-.16);rig.add(o);sleeves.push(o)}kat.to=null;kat.visible=false}
function armed(){const k=S&&!S.gen&&S.mel||'katana',m=MEL[k]||MEL.katana;for(const q in kat.w)kat.w[q].visible=q===k;kat.h2.position.z=-m.hz;sleeves[1].hand.z=-.2-m.hz;gun.scale.set(1,1,S&&S.gun==='naga'?1.32:1);gun.oz.visible=!!(S&&S.gun==='ozutsu')}
/* 現代編の小銃と機関銃 */
const rif=new THREE.Group(),rifM=new THREE.Group(),rifR=new THREE.Group();rig.add(rif);rif.scale.setScalar(.8);rif.visible=false;rif.add(rifM,rifR);
{const K=std({color:'#1d2023',roughness:.42,metalness:.55}),G=std({color:'#3d403a',roughness:.7}),add=(p,g,m,x=0,y=0,z=0,a=0,b=0,c=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(a,b,c);o.frustumCulled=false;p.add(o);return o};
  add(rif,Bx(.046,.07,.26),K,0,0,-.13);add(rif,Bx(.04,.022,.5),K,0,.044,-.27);add(rif,Bx(.044,.056,.27),G,0,0,-.4);for(let i=0;i<5;i++)for(const x of [-.0225,.0225])add(rif,Bx(.003,.014,.03),K,x,0,-.3-i*.048);
  add(rif,Bx(.036,.085,.18),G,0,-.018,.1);add(rif,Bx(.042,.11,.025),K,0,-.018,.2);add(rif,Bx(.03,.1,.042),G,0,-.078,-.03,-.3);add(rif,To(.024,.004,PI*2,6,14),K,0,-.045,-.085,0,PI/2);
  add(rif,Bx(.034,.03,.075),K,0,.066,-.13);for(const z of [-.165,-.1])add(rif,To(.0235,.0042,PI*2,8,24),K,0,.1,z);add(rif,new THREE.CylinderGeometry(.0262,.0262,.066,20,1,true),std({color:'#1d2023',roughness:.5,side:THREE.DoubleSide}),0,.1,-.132,PI/2);
  rif.dot=add(rif,new THREE.CircleGeometry(.0011,12),new THREE.MeshBasicMaterial({color:'#ff2a1a',toneMapped:false}),0,.1,-.166);
  add(rifR,Cy(.0085,.0085,.2,10),K,0,.006,-.63,PI/2);add(rifR,Cy(.0135,.0125,.055,10),K,0,.006,-.74,PI/2);add(rifR,Bx(.025,.15,.058),K,0,-.105,-.165,.16);
  add(rifM,Cy(.012,.012,.36,10),K,0,.006,-.7,PI/2);add(rifM,Cy(.018,.015,.06,10),K,0,.006,-.89,PI/2);add(rifM,Bx(.1,.12,.12),std({color:'#4a4d38',roughness:.95}),-.02,-.1,-.16);for(const x of [-1,1])add(rifM,Cy(.006,.005,.24,6),K,x*.045,-.1,-.58,.25,0,x*.4);
  const cm=std({roughness:.95,map:tex(128,128,(g,w,h)=>{for(let y=0;y<h;y+=4)for(let x=0;x<w;x+=4){const n=vn(x/19,y/13+9)*.7+R()*.3;g.fillStyle=n<.36?'#3a4329':n<.54?'#56603c':n<.72?'#6d6a45':'#4b3f2b';g.fillRect(x,y,4,4)}})}),gl=std({color:'#2b2e27',roughness:.9});
  for(const [a,b] of [[[-.26,-.42,.16],[-.012,-.05,-.4]],[[.26,-.42,.26],[.006,-.09,-.02]]]){const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b),L=A.distanceTo(B),o=add(rif,new THREE.CylinderGeometry(.036,.06,L,16),cm);o.position.copy(A).add(B).multiplyScalar(.5);o.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),B.clone().sub(A).normalize());add(rif,new THREE.SphereGeometry(.042,14,10),gl,b[0],b[1]+.004,b[2]);for(let i=0;i<4;i++)add(rif,new THREE.CapsuleGeometry(.0105,.036,4,8),gl,b[0]-.03,b[1]+.022-(b[2]>-.1?i*.02:0),b[2]-.03+(b[2]>-.1?0:i*.022),0,0,b[2]>-.1?1.3:.5)}}
/* 弓：引くと弦と右手が手前に来る */
const bowG=new THREE.Group(),bowA=[],bowS=[];rig.add(bowG);bowG.visible=false;
{const add=(g,m)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;bowG.add(o);return o},sk=std({color:'#b5815a',roughness:.65}),nv=std({color:'#2a3550',roughness:1,envMapIntensity:.4});
  add(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(yumi.map(([y,z])=>new THREE.Vector3(0,y,z))),44,.0135,8),std({color:'#2a120c',roughness:.32}));
  for(const y of [-.5,-.36,-.2,.2,.36,.52,.7,.86,1.02]){const o=add(To(.015,.0045,PI*2,5,14),std({color:'#c9b48a',roughness:.8}));let z=0;for(let i=1;i<yumi.length;i++)if(y<=yumi[i][0]){z=mix(yumi[i-1][1],yumi[i][1],(y-yumi[i-1][0])/(yumi[i][0]-yumi[i-1][0]));break}o.position.set(0,y,z);o.rotation.x=PI/2}
  const grip=add(Cy(.018,.018,.15,10),std({color:'#6b1710',roughness:.9}));grip.position.z=-.002;
  const st=std({color:'#e8e0cc',roughness:.7});for(let i=0;i<2;i++)bowS.push(add(new THREE.CylinderGeometry(.0016,.0016,1,5),st));
  const ya=bowG.ya=new THREE.Group();bowG.add(ya);const y=(g,m,z,rx=0,rz=0)=>{const o=new THREE.Mesh(g,m);o.frustumCulled=false;o.position.z=z;o.rotation.set(rx,0,rz);ya.add(o)};y(Cy(.0045,.0045,.92,7),std({color:'#b79a63',roughness:.6}),-.46,PI/2);y(new THREE.ConeGeometry(.009,.07,6),std({color:'#cfd6da',metalness:.9,roughness:.25}),-.95,-PI/2);for(const a of [0,2.1,4.2]){const g=new THREE.PlaneGeometry(.013,.11).rotateX(-PI/2).translate(.009,0,0);y(g,std({color:'#efe8da',side:THREE.DoubleSide}),-.12,0,a)}
  for(const [i,sx,sy,sz] of [[0,-.36,-.42,.62],[1,.34,-.42,.72]]){const h=add(new THREE.SphereGeometry(.036,14,10).scale(.9,1.05,1),sk);for(let k=0;k<4;k++){const f=new THREE.Mesh(new THREE.CapsuleGeometry(.0092,.034,4,8),sk);f.position.set(i?-.012:.016,.028-k*.019,i?-.026:-.02);f.rotation.z=1.4;h.add(f)}const a=new THREE.Mesh(new THREE.CylinderGeometry(.03,.052,1,14).translate(0,-.5,0),nv);a.frustumCulled=false;bowG.add(a);bowA.push({h,a,sh:new THREE.Vector3(sx,sy,sz)})}}
function poseBow(d){const n=.17+.42*d,N=V.set(.016,.035,n).clone(),pt=(o,a,b)=>{V.copy(b).sub(a);o.scale.set(1,V.length(),1);o.quaternion.setFromUnitVectors(V2.set(0,1,0),V.normalize());return o};
  const ends=[new THREE.Vector3(0,yumi[0][0]+d*.05,yumi[0][1]+d*.0),new THREE.Vector3(0,yumi[7][0]-d*.03,yumi[7][1])];ends.forEach((e,i)=>{pt(bowS[i],e,N);bowS[i].position.copy(e).add(N).multiplyScalar(.5)});
  bowG.ya.position.copy(N);bowG.ya.visible=P.nk<=.12&&S&&S.ya>0;bowA.forEach((q,i)=>{q.h.position.set(i?N.x+.01:-.004,i?N.y-.004:-.01,i?n+.02:.004);if(i&&P.nk>.12)q.h.position.add(V.set(.08,-.25,.1).multiplyScalar(Math.min(1,P.nk*3)));pt(q.a,q.sh,q.h.position);q.a.position.copy(q.h.position)})}
/* 三種類の斬り方：[始めx,y, 終わりx,y, 始めの刃の向き, 終わりの刃の向き, 光の筋の角度, 左右] */
const CUTS=[[.2,-.04,-.16,-.24,.6,.8,-.2,-.85,-.1,-.45,-.45,1],[-.16,-.2,.2,-.12,-.85,.25,-.35,.85,.3,-.4,.25,-1],[.05,.02,.02,-.26,.12,1,.15,0,-.25,-1,-1.45,1]];
const swoosh=new THREE.Mesh(new THREE.RingGeometry(.62,.8,40,1,.15,2.5),new THREE.MeshBasicMaterial({color:'#fff4dc',transparent:true,opacity:0,blending:THREE.AdditiveBlending,depthTest:false,depthWrite:false,side:THREE.DoubleSide,fog:false}));swoosh.position.set(0,-.35,-1);swoosh.frustumCulled=false;swoosh.visible=false;rig.add(swoosh);
gun.traverse(o=>{o.frustumCulled=false});

/* ===== 兵の動き ===== */
const units=[];const cols=new Map(),C$=h=>{if(!cols.has(h))cols.set(h,col(h));return cols.get(h)};
const COATS=['#6b4128','#3b2a22','#8a5a34','#2a2320','#9a8f82','#7a3f22'].map(col),cWh=col('#ffffff'),cAl=col('#22304f'),cNo=col('#d9a514');
const M0=new THREE.Matrix4(),M1=new THREE.Matrix4(),M2=new THREE.Matrix4(),M3=new THREE.Matrix4(),M4=new THREE.Matrix4(),tm=new THREE.Matrix4(),tm17=new THREE.Matrix4(),eu=new THREE.Euler();
const J=(o,p,x,y,z,a=0,b=0,c=0)=>{eu.set(a,b,c,'YXZ');tm.makeRotationFromEuler(eu);tm.setPosition(x,y,z);return p?o.multiplyMatrices(p,tm):o.copy(tm)};
const V=new THREE.Vector3(),V2=new THREE.Vector3(),SC=new THREE.Vector3();
const cRed=col('#9c1a10'),cOl=col('#c9d69a');let lC=cWh;
/* 首：相手の方を見る。倒れている時は力がぬける */
const MH=new THREE.Matrix4(),tmH=new THREE.Matrix4();
function head22(u,H){const a=u.a9;let y=0,x=0,z=0;if(u.r){const w=u.r.wk||0;y=(u.r.hy??=rr(-.7,.7))*w;z=(u.r.hz??=rr(-.3,.3))*w}else{const t=u.tg===P||u.lord?P:u.tg&&!u.tg.dead?u.tg:null;let g=0;if(t){g=Math.atan2(t.x-u.x,t.z-u.z)-u.yaw;g=Math.atan2(Math.sin(g),Math.cos(g));if(Math.abs(g)>1.5)g=0}else g=Math.sin(T*.5+u.ph*3)*.35*(1-Math.min(1,u.run||0));u.hw=(u.hw||0)+(clamp(g,-.85,.85)-(a?a.tw*.8:0)-(u.hw||0))*.14;y=u.hw;x=a?-a.ln*.55:0;x+=(u.run||0)*-.04+(u.kick>0?-.14*Math.min(1,u.kick):0);z=a?-a.rl*.5:0}
  eu.set(x,y,z,'YXZ');tmH.makeRotationFromEuler(eu);tmH.setPosition(0,.5,-.004);MH.multiplyMatrices(H,tmH);tmH.makeScale(.95,.95,.95);MH.multiply(tmH);tmH.makeTranslation(0,-.505,.004);return MH.multiply(tmH)}
function drawMan(u,H,c){ // H=腰の行列
  if(u.gsd){put('sd',H,cWh);return}
  put('to',H,c);if((H.elements[12]-cam.position.x)**2+(H.elements[14]-cam.position.z)**2<[touch?400:900,196,100][lite])put(u.lord||u.elite||u.cap||u.vt22||u.kind==='cav'||u===me?'tv':'tt',H,cWh);const HD=head22(u,H);u===me?drawMe(HD,H):put(u.so22?'hz':u.s18?'zk':u.kind==='cav'||u.lord||u.elite||u.cap||u.kab?'ka':u.j9??=['ji','ji','ji1','ji2'][R()*4|0],HD,u.v9?u.v9.h:cWh);if(u.gb)put('gb',HD,cWh);if(u.jin)put('jb',H,C$('#8b1a12'));if(u.oni)put('om',HD,cWh);if(u.horo){put('ho',H,cWh);return}if(u.elite)return;if(u.lord){if(!u.champ)put('lo',H,cWh);return}if(u.sh>0&&!u.r){J(M2,H,0,-.22,.62,-.08);put('td',M2,cWh)}
  if(u.kind!=='ally'&&(!u.sword||u.cap||u.fb22)&&(!u.nf||u.fb22)&&!(P.out&&(u.r?Math.hypot(u.r.x-P.x,u.r.z-P.z):distP(u))<3.2)){J(M2,H,0,.32,-.2,-.12+Math.sin(T*3+u.ph)*.04);if(u.cap||u.fb22)M2.scale(SC.set(1.7,1.55,1.7));put('po',M2,cWh);HL=u.hl||0;(u.kind==='mate'||!!u.pal)!==red()?put('nb',M2,cNo):put('fl',M2,u.kind==='mate'?cRed:c);HL=0}
}
function legs(H,ph,amp,kn=0){for(const s of [-1,1]){const a=Math.sin(ph)*s*amp;J(M2,H,s*.095,-.04,0,-a-kn*(s>0?1.45:.1));put('lu',M2,lC);J(M3,M2,0,-.42,0,Math.max(0,Math.cos(ph)*s)*amp*1.5+kn*(s>0?1.45:1.5));put('ll',M3,lC)}}
let cfx=0,cfz=-1,cull=false;
function drawUnit(u){
  if(u.nd)return;if(!u.bd||u.r.y-gy(u.r.x,u.r.z)<.35)blob(u);if(u.hime)return drawHime(u);if(u.tgt){const f=u.dn?Math.min(1,u.dn):1-u.up;J(M2,null,u.x,gy(u.x,u.z),u.z,-1.5*f,u.yaw);put('tg',M2,cWh);return}
  if(P.vc&&Math.hypot(u.x-cam.position.x,u.z-cam.position.z)<3.2)return;if(CM&&u!==CM.u&&u!==me&&u!==P.ride&&Math.hypot(u.x-cam.position.x,u.z-cam.position.z)<2.6)return;
  if(cull&&u!==P.ride&&(u.x-cam.position.x)*cfx+(u.z-cam.position.z)*cfz<-4)return; // 後ろの兵は描かない
  const c=tone16(u,u.c),v9=u.v9;
  if(u.kind==='cav'){
    const ph=u.gp,run=u.run;
    if(!u.noHorse){const k=1.03*(u.boss?1.1:1);J(M0,null,u.x,gy(u.x,u.z)+Math.abs(Math.sin(ph*.5+.4))*.16*run+(u.hop||0)-(u.fall||0)*.75,u.z,Math.sin(ph)*.075*run-(u.rear||0)*.62+(u.fall||0)*.35,u.yaw,(u.fall||0)*1.35*u.side);M0.scale(SC.set(k,k,k));
      put('hb',M0,u.coat);J(M1,M0,0,1.18,.5,Math.sin(ph+.9)*.13*run+.1*run+(u.rear||0)*.35);put('hh',M1,u.coat);J(M1,M0,0,1.28,-.88,.5*run+Math.sin(ph+2)*.18);put('ht',M1,u.coat);
      for(let i=0;i<4;i++){const f=i<2,s=i%2?1:-1,q=ph+(f?0:2.5)+(s>0?.55:0),sw=Math.sin(q);let a=-sw*(f?.85:.75)*run+(f?-.05:.12),b=Math.max(0,Math.cos(q))*1.35*run;if(f&&u.rear){a=mix(a,-1.35+Math.sin(T*13+s)*.35,u.rear);b=mix(b,1.25,u.rear)}if(!f&&u.rear)a+=u.rear*.55;
        J(M1,M0,s*(f?.135:.15),f?.98:1.0,f?.47:-.62,a);put('hu',M1,u.coat);J(M2,M1,0,-.47,0,b);put('hl',M2,u.coat)}}
    if(u.only&&!(CM&&u===P.ride))return;
    if(u.r){const r=u.r;J(M4,null,r.x,r.y,r.z,r.a,u.yaw,r.b)}else J(M4,M0,0,1.5,-.06,.14*run-Math.sin(ph)*.07*run+(u.rear||0)*.3);
    if(u.hy){J(M1,M4,0,0,0,0,u.tw||0);drawMan(u,M1,c);put('ri',M4,cWh);J(M2,M1,0,0,0,-.2);put('ab',M2,cWh);return}drawMan(u,M4,c);put('ri',M4,cWh);J(M2,M4,-.25,.42,0,u.r?wR(u.r,-1.2):mix(-1.0,.08,u.low||0)+(u.jab||0)*-.25,u.r?.6:.12);if(u.s18){J(M2,M4,0,.42,0,u.h8?.55:-1.55);put('sw',M2,cWh)}else{if(u.jab)M2.multiply(tm.makeTranslation(0,0,u.jab*.7));put('sp',M2,cWh)}
  }else{
    const kn=u.r?u.r.lk||0:u.kn||0;if(u.r)J(M4,null,u.r.x,u.r.y,u.r.z,u.r.a,u.yaw,u.r.b);else J(M4,null,u.x,gy(u.x,u.z)+.9+(u.ft||0)+(u.hop||0)-kn*.38+Math.abs(Math.sin(u.gp))*.05*u.run,u.z,.12*u.run-(u.kick||0)*.16+(u.lg>0?.24*u.lg:0)-(u.vic>0?.1:0),u.yaw,u.gd>0?.14:0);if(u.big)M4.multiply(tm.makeTranslation(0,u.r?0:.29,0)).scale(SC.set(1.34,1.32,1.34));
    if(!u.lord&&!u.big&&!u.tai&&!u.elite&&!u.cap&&!u.fb22&&!u.so22&&!u.gsd&&!u.horo&&!(u.sh>0)&&!CM&&u!==me&&(u.x-cam.position.x)**2+(u.z-cam.position.z)**2>lodD){const q=u.sw>0?1-u.sw:0,w=u.r?wR(u.r,-1.5):u.sw>0?swE(q,-.3,-1.6,.5):u.co&&u.co.st!=='charge'&&!u.flee?-1.34:u.vic>0?-1.4:u.gun||u.bow?-.75*(1-(u.aim??1)):-.3;
      const mine=u.kind==='mate'||u.kind==='ally'||!!u.pal;lowPut(M4,c,u.gp,.75*u.run+(kn>.2?.9:0),w,u.sur||u.umb||u.nw?.001:u.gun?.38:u.bow?.1:u.sword?.32:u.co?1.7:1,u.kind==='ally'||u.sword||u.nf?0:1,mine!==red()?1:0);return}
    lC=u.gsd?cOl:v9?v9.l:cWh;{const a=pose17(u);if(!u.r){J(tm17,null,0,-.045*a.st*(1-Math.min(1,u.run))-.05*Math.max(0,a.lu)-.012*u.run,0,0,0,0);M4.multiply(tm17)}legs17(M4,u,u.gp,u.run,kn);if(u.r){const d=dead17(u),w=u.r.wk||0;J(tm17,null,0,0,0,d.ln*w,d.tw*w,d.rl*w)}else J(tm17,null,0,0,0,a.ln,a.tw,a.rl);M4.multiply(tm17)}lC=cWh;drawMan(u,M4,c);if(u.bg&&!u.dead){put('pr',M4,cWh);return}if(u.so22)return drawSo22(u);if((u.nw||u.sur||u.umb)&&!u.gsd){put('em',M4,cWh);return}if(u.gsd||u.sur||u.umb||u.nw)return;if(u.big||u.tai)return draw8b(u);
    if(u.gun){u.r?J(M2,M4,.1,.2,.1,wR(u.r,-1.4)):J(M2,M4,0,.4,0,(1-(u.aim??1))*.75-(u.kick||0)*.25).multiply(tm.makeTranslation(0,-.4,0));put('ag',M2,cWh)}else if(u.bow){J(M2,M4,0,0,0,u.r?wR(u.r,-1.2):-(u.aim??1)*.42+(u.kick||0)*.1);put('ab',M2,cWh)}else if(u.sword){const q=u.sw>0?1-u.sw:0;J(M2,M4,0,.42,0,u.r?wR(u.r,-1.5):sm17(u,u.sw>0?swE(q,-.25,-1.8,.95):u.gd>0?-.75:u.vic>0?-1.9+Math.sin(T*9)*.15:-.25+Math.sin(T*3+u.ph)*.06-Math.abs(Math.sin(u.gp))*.12*u.run),q>.45&&u.sw>0?.3:u.gd>0?.95:0);put('sw',M2,cWh)}else{J(M2,M4,-.25,.42,0,sm17(u,u.r?wR(u.r,-1.5):u.co&&u.co.st!=='charge'&&!(u.sw>0)&&!u.flee?-1.34:u.vic>0?-1.25+Math.sin(T*9)*.12:u.gd>0?-.75:u.bt&&u.sw>0?swE(1-u.sw,-.1,-1.2,.12):(u.kind==='mate'||u.tg&&u.tg!==P&&!u.tg.dead?-.1:-.5)+(u.jab||0)*.2-Math.abs(Math.sin(u.gp))*.09*u.run),u.gd>0?.7:.1);if(u.jab)M2.multiply(tm.makeTranslation(0,0,u.jab*.6));if(u.cs)M2.scale(SC.set(1,1,.4));else if(u.co||u.bh>T)M2.scale(SC.set(1,1,1.75));put('sp',M2,cWh);J(M2,M4,.25,.42,0,-.4)}
  }
}
// 味方と本陣の旗
const allies=[],decor=[];
for(const s of [-1,1]){for(let i=0;i<10;i++)allies.push({kind:'ally',x:s*(3.1+i*1.55),z:FZ+.95+rr(-.1,.1),yaw:PI,side:1,ph:R()*6,gp:0,run:0,gun:1,aim:1,c:cAl,t:rr(1,6),kn:i%3==1?.55:0});for(let i=0;i<8;i++)allies.push({kind:'ally',x:s*(11.6+i*2.3),z:-22.3-i*.95,yaw:PI+s*.38,side:1,ph:R()*6,gp:0,run:0,gun:1,aim:1,c:cAl,t:rr(1,7),flank:1})}
for(let i=0;i<26;i++)0||decor.push({kind:i%3?'foot':'cav',x:-50+i*4+rr(-1,1),z:-152+rr(-5,5),yaw:0,side:1,ph:R()*6,gp:R()*6,run:0,coat:COATS[i%6],c:C$('#8b1a12')});
for(let i=0;i<10;i++){const s=i%2?1:-1;allies.push({kind:'ally',x:s*(3.5+(i>>1)*2.7),z:FZ+3.1+rr(-.15,.15),yaw:PI,side:1,ph:R()*6,gp:0,run:0,bow:1,aim:1,c:cAl,t:rr(1,4),kn:0})}
const nob=[];for(let i=0;i<14;i++){const s=i%2?1:-1;nob.push(i<6?[s*(4.6+i*2.4),0,1.4]:[s*(11+(i-6)*2.4),0,-25-(i-6)])}
/* いまの隊と天気。今日の合戦では日付で並びが変わる */
const W0=()=>S.nt?WAVES[[1,3,4][S.wave]||1]:S.day?{...WAVES[S.day.ord[S.wave]],...(S.day.mod==='uma'?{foot:.04}:S.day.mod==='ashi'?{foot:.85}:{})}:WAVES[S.wave];
const W=()=>S.fc||S.xm==='sana'?{...W0(),col:S.fc||'#22304f'}:W0();
const wxOf=i=>S.nt?WX[6]:X2[S.xm]?WX[X2[S.xm].wx]:S.xm==='duel'?WX[1]:S.xm?WX[5]:S.day?WX[S.day.wx[i]]:S.gen?WX[4]:S.tut?WX[1]:S.tk?WX[1]:WX[i],lv=()=>LV[S.lv??1],lastWave=()=>S.one?0:S.day||S.nt?2:WAVES.length-1;
function spawn(kind,x,z,o={}){const w=S?W():WAVES[0],u={kind,x,z,x0:x,yaw:0,side:R()<.5?-1:1,ph:R()*6,gp:R()*6,run:1,low:0,c:C$(w.col),coat:COATS[R()*6|0],hp:1,max:1,v:w.speed*rr(.92,1.08)*(S&&S.hard?1.15:1),tx:clamp(x*.32+rr(-1.5,1.5),-7.5,7.5),t:0,...o};if(kind==='foot'){u.v=rr(4,5.2);u.gun=!o.extra&&R()<.4;u.sword=!u.gun&&R()<.62;u.stop=-rr(24,38);u.aim=0;if(!o.hp)u.hp=u.max=CONFIG.footHp;u.v*=1.08}if(red()&&!o.lord)u.c=cAl;if(S&&S.nt&&kind==='foot'&&R()<.34)u.to=1;units.push(u);return u}
const alive=u=>!u.dead&&!u.extra&&!u.flee&&!u.sur;
const morale=d=>{if(S&&mode==='play')S.mor=clamp(S.mor+d,0,100)};
let lord=null,duel=null;const aidesLeft=()=>S&&S.as?units.filter(u=>u.aide&&!u.dead).length:0;
function kill(u,dx=0,dz=-1,pow=1,noHorseFall=false){if(u.dead||u.tgt||u.s18||u.bg&&!u.bk9||u.kai&&u.hp>0&&!u.kn2)return;if((u.so22||u.sn22&&!u.byP&&R()<.7)&&u.hp>0&&pow<1.35){u.hp-=1;return}if((u.big||u.tai)&&u.hp>0){if(u.big)u.hp-=.35;return}u.dead=.001;if(S)S.dk=(S.dk||0)+1;u.mx=null;if(R()<.6)litter(u.x,u.z,u.c);morale(u.boss?10:S&&!no20()?.34:.55);const y=gy(u.x,u.z)+(u.kind==='cav'?1.75:.95);u.r={in:u.z>FZ,x:u.x,y,z:u.z,vx:dx*3*pow+rr(-1.4,1.4),vy:rr(2,3.6)*pow,vz:(u.kind==='cav'?u.v*.55*u.run:0)+dz*4.5*pow,a:0,b:0,va:-rr(2,4.5)*pow,vb:rr(-2,2)};if(KS)die8(u,dx,dz);else if(u.kind==='foot'&&pow<1)fall(u.r);wzMake(u,pow);KS=null;
  if(u.kind==='cav'){u.tumble=!noHorseFall&&R()<.35;if(!u.tumble&&!u.noHorse&&u.z<-6&&R()<(MELEE()?.75:.4)){u.noHorse=true;const h=steed(u.x,u.z,u.yaw+u.side*rr(.3,1.2),u.coat,u.v*.7);if(MELEE()){h.wild=T+rr(2.5,6);h.wy=h.yaw}}if(R()<.6)sfx.neigh(clamp(u.x/12,-1,1))}smoke.emit(u.x,y+.3,u.z,0,.4,0,.5,.8,.6,cD,.4)}
const steeds=[];let lodD=1e9;
/* ----- 遠くの大乱戦：敵味方が組になって斬り合う人の海。自分が近づくと、押されて下がっていく ----- */
const crowd=[],clumps=[];let crR=0,crA=-1;
for(let i=0;i<CR/16;i++)clumps.push({x:0,z:0,ph:R()*6});
for(let i=0;i<CR;i++)crowd.push({q:clumps[i>>4],foe:i&1,k:i>>1,ph:R()*6,sw:0,t:R()*2,d:0,run:.3,off:0,fx:0,x:0,z:0,yaw:0,sp:rr(.9,1.1),wl:R()<.3?.32:1,fg:R()<.42?1:0});
for(let i=0;i<CR;i+=2){const a=R()*6.3,d=Math.sqrt(R())*8.5,o=[Math.cos(a)*d*1.25,Math.sin(a)*d,R()*6];crowd[i].o=crowd[i+1].o=o}
const crZ=()=>S&&S.tk?[-44,-90]:S&&S.as?[-40,-172]:[-46,-138];
function crowdReset(){crR=0;const [a,b]=crZ(),n=clumps.length;clumps.forEach((c,i)=>{const u=(i+.5)/n;c.z=mix(a,b,u)+rr(-4,4);c.x=(i%4-1.5)*(S&&S.as?34:19+u*14)+rr(-7,7);if(S&&S.as&&c.z<CZ+52&&Math.abs(c.x)<34)c.x=(c.x<0?-1:1)*rr(36,60)});for(const m of crowd){m.d=0;m.off=0;m.sw=0}}
const crowdOn=()=>!(S&&(S.gen||S.tut||S_('mato','yabu','siro','fune','machi','tou','yado','kiba','haya','naka')));
/* 遠くの組に自分が近づいたら、その場で本物の敵と味方に変える。だから、どの戦いにも飛びこめる。組の人形は、別の遠い場所へ回す */
const joinD=touch?25:33;const stepThf=(u,dt)=>{const back=S.fs===2,q=S.fp||[0,-20];u.t-=dt;if(back)goTo(u,mix(u.x,0,.02),-131,u.v,dt);else if(goTo(u,q[0],q[1],u.v,dt)<1.4&&!S.fs){S.fs=2;say('旗を取られるぞ！','敵の旗取りを倒せ',1900);sfx.horn()}};
function joinIn(c){if(S.zen||S.xm==='mitu')return false;if(units.filter(u=>!u.dead&&!u.d2).length>72){const q=units.filter(u=>u.extra&&!u.dead&&!u.lord&&!u.post&&!u.elite&&!u.co&&!u.gq&&!u.rn&&distP(u)>40);if(q.length<6)return false;for(const u of q.slice(0,8))u.gone=1}const l=crowd.filter(m=>m.q===c&&!(m.d>0)&&m.off<3),F=l.filter(m=>m.foe).slice(0,S.tk?2:S.lv===0?5:7),A=l.filter(m=>!m.foe),
    pool=mates.filter(m=>!m.rt&&!m.tr&&!m.helping&&!m.tmp&&!m.ox2&&!m.vip&&!m.ox3&&(m.dead?m.dead>1.5:Math.hypot(m.x-P.x,m.z-P.z)>30||((m.x-P.x)*Math.sin(P.yaw)+(m.z-P.z)*Math.cos(P.yaw)>6&&!m.tg))).sort((a,b)=>(b.dead?1:0)-(a.dead?1:0)).slice(0,A.length);
  for(const m of F){const u=spawn('foot',m.x,m.z,{extra:true,x0:m.x});Object.assign(u,{gun:false,sword:m.wl<1,dp:-99,yaw:m.yaw,ph:m.ph,gp:m.ph,run:.2,tx:clamp(m.x,-16,16),t:rr(.3,1.4)})}
  pool.forEach((p,i)=>{const m=A[i];Object.assign(p,{dead:0,r:null,x:m.x,z:m.z,yaw:m.yaw,tg:null,hitBy:null,kick:0,stg:0,vic:0,run:.2,tmp:{x:m.x,z:m.z-1,t:rr(16,24)}})});
  const [a,b]=crZ();let k=0;do{c.z=S.as?P.z-rr(48,80):rr(b,a);c.x=S.as?P.x+(R()<.5?-1:1)*rr(18,58):rr(-66,66)}while(++k<20&&(Math.hypot(c.x-P.x,c.z-P.z)<46||c.z<CZ+16));c.z=Math.max(CZ+16,c.z);c.x=clamp(c.x,-72,72);if(Math.hypot(c.x-P.x,c.z-P.z)<40)c.x=P.x+(P.x>0?-58:58);for(const m of crowd)if(m.q===c){m.d=0;m.off=rr(5,14);m.sw=0}return true}
/* 追撃戦：近くで戦っている敵が少なくなったら、一番近い組を本物に変えて、戦いを切らさない */
function nearJoin(){if(units.filter(u=>!u.dead&&!u.rn&&!u.flee&&!u.lord&&distP(u)<40).length>18||crR>0)return;const s=Math.sin(P.yaw),k=Math.cos(P.yaw),c=[...clumps].sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];c.x=clamp(P.x-s*34+k*rr(-14,14),-60,60);c.z=clamp(P.z-k*34-s*rr(-14,14),CZ+16,-10);for(const m of crowd)if(m.q===c)m.off=Math.max(m.off,2)}
function stepCrowd(dt){if(!crowdOn())return;crR=Math.max(0,crR-dt);const px=S?P.x:0,pz=S?P.z:0,near=S&&S.as?30:38,far=near+6;
  for(const c of clumps){c.x+=Math.sin(T*.13+c.ph)*dt*.5;c.z+=Math.sin(T*.17+c.ph*2)*dt*.7;const dx=c.x-px,dz=c.z-pz,d=Math.hypot(dx,dz)||1;if(S&&mode==='play'&&!(crR>0)&&S.xm!=='duel'&&!P.air&&d<joinD&&joinIn(c))continue;if(d<far&&(S&&S.xm==='duel'||!S||mode!=='play'||d<joinD)){const v=Math.min(far-d,9*dt);c.x+=dx/d*v+(dx<0?-1:1)*v*.5;c.z+=dz/d*v}if(S&&S.as&&!(crR>0)&&(c.z>pz+30||Math.abs(dx)>78)){c.z=Math.max(CZ+14,pz-rr(36,70));c.x=clamp(px+(R()<.5?-1:1)*rr(c.z<CZ+50?36:14,50),-72,72)}if(R()<dt*.7)smoke.emit(c.x+rr(-8,8),gy(c.x,c.z)+.4,c.z+rr(-7,7),0,.6,0,1.2,3,2.4,cD,.3)}
  for(const m of crowd){const o=m.o,c=m.q,s=m.foe?-1:1,w=o[2]+Math.sin(T*.35+m.k)*.7,gap=.92+Math.sin(T*1.1*m.sp+m.k*1.7)*.3;m.t-=dt;m.sw=Math.max(0,m.sw-dt*2);
    if(m.d>0){m.d+=dt;if(m.d>m.back){m.d=0;m.off=17;m.fx=rr(-3,3)}continue}
    if(crR>0){m.run=1;m.off+=(m.foe?3.8:3.4)*dt*m.sp;m.x=c.x+o[0]+Math.sin(w)*gap*s;m.z=c.z+o[1]-m.off;m.yaw=PI;m.ph+=dt*10;continue}
    if(m.off>.1){m.off=Math.max(0,m.off-dt*4.6*m.sp);m.run=1;m.ph+=dt*9.5;m.yaw=m.foe?0:PI}else{m.run=.28;m.ph+=dt*4;m.yaw=w+(m.foe?0:PI);if(m.t<0){m.t=rr(.9,2.6);m.sw=1}if(R()<dt*.02){m.d=.001;m.back=rr(4,9);m.fs=R()<.5?-1:1}}
    const k=Math.min(1,m.off/4);m.x=c.x+o[0]+Math.sin(w)*gap*s+m.fx*k;m.z=c.z+o[1]+Math.cos(w)*gap*s+s*m.off}}
function drawCrowd(){if(!crowdOn())return;const tk=red(),wf=S&&S.wl&&!S.as,F=tk?cAl:C$(S?W().col:WAVES[0].col),A=wf?F:tk?cRed:cAl;
  for(let ci=0;ci<crowd.length;ci++){if(ci>=crN)break;const m=crowd[ci];if(cull&&(m.x-cam.position.x)*cfx+(m.z-cam.position.z)*cfz<2)continue;const f=m.d>0?Math.min(1,m.d*2.2):0,f2=f*f;J(M4,null,m.x,gy(m.x,m.z)+.9-f2*.72+Math.abs(Math.sin(m.ph))*.05*m.run,m.z,f?-1.5*f2*m.fs:.1*m.run,m.yaw);
    const q=1-m.sw;lowPut(M4,m.foe?F:A,m.ph,f?.3:.75*m.run,f?-1.2:m.sw>0?(q<.45?-1.5*q/.45:mix(-1.5,.4,Math.min(1,(q-.45)/.22))):m.run>.9?-.9:-.25,m.wl,m.fg&&m.wl===1?1:0,(m.foe||wf?0:1)!==(tk?1:0)?1:0)}}
/* 遠くの敵にも弾が当たる */
function crowdShot(max){if(!crowdOn())return false;let b=null,bt=max;for(const m of crowd){if(!m.foe||m.d>0)continue;const x=m.x-org.x,y=gy(m.x,m.z)+.95-org.y,z=m.z-org.z,t=x*dir.x+y*dir.y+z*dir.z;if(t<5||t>bt)continue;if(Math.hypot(x-dir.x*t,(y-dir.y*t)*.55,z-dir.z*t)<.36+t*(touch?.0075:.003)){b=m;bt=t}}if(!b)return false;b.d=.001;b.back=rr(6,10);b.fs=1;S.score+=30;morale(.3);hmT=.2;pts('+30　遠くの敵');return true}
function steed(x,z,yaw,coat,v=0){if(steeds.length>7){const i=steeds.findIndex(h=>h!==P.ride);if(i>=0)steeds.splice(i,1)}const h={kind:'cav',only:1,x,z,yaw,coat,v,run:v?1:0,gp:R()*6,ph:R()*6,side:1,c:cWh,hp:4,rear:0};steeds.push(h);return h}
function stepSteed(h,dt){if(h.down){h.fall=Math.min(1,(h.fall||0)+dt*2);h.run*=Math.exp(-dt*3);if((h.down+=dt)>14){h.gone=1;if(S&&h!==P.ride)bury({kind:'cav',only:1,x:h.x,z:h.z,yaw:h.yaw,side:h.side,ph:h.ph,gp:h.gp,c:cWh,coat:h.coat,tumble:1,fall:1,run:0,r:{x:h.x,y:gy(h.x,h.z)+.2,z:h.z,on:1,a:PI/2,b:0,wk:1}})}return}
  if(h===P.ride){h.x=P.x+Math.sin(h.yaw)*.42;h.z=P.z+Math.cos(h.yaw)*.42;h.run=Math.min(1,Math.abs(P.rv)/7);h.gp+=dt*P.rv*1.02;return}
  h.v*=Math.exp(-dt*.9);if(h.v<.4)h.v=0;h.run=Math.min(1,h.v/6);h.x+=Math.sin(h.yaw)*h.v*dt;h.z=Math.min(FZ-2.4,h.z+Math.cos(h.yaw)*h.v*dt);h.gp+=dt*h.v*1.02;bump(h,.7)}
const horseNear=()=>P.out&&!P.vault&&!P.ride?steeds.find(h=>!h.down&&h.v<3&&distP(h)<3.4):null;
function mount(){if(mode!=='play'||P.dn||P.tsu||P.car||S_('yabu','kiba','haya'))return;if(P.ride){const h=P.ride;P.ride=null;h.v=Math.max(0,P.rv*.5);P.x+=Math.cos(P.yaw)*1.2;P.z-=Math.sin(P.yaw)*1.2;P.rv=0;sfx.thud(0);labels();return}
  const h=horseNear();if(!h)return;P.ride=h;P.rv=0;P.x=h.x;P.z=h.z;P.yaw=wrap(h.yaw+PI);h.v=0;sfx.neigh(0);feed('馬に乗った');if(!P.blade)setBlade(true);labels()}
function thrown(){const h=P.ride;if(!h)return;P.ride=null;h.down=.001;h.run=.6;P.rv=0;P.lx=Math.cos(P.yaw)*4;P.lz=-Math.sin(P.yaw)*4;shake=1.4;sfx.neigh(0);sfx.thud(0);pts('馬がやられた');labels()}
function ragdoll(r,dt,pan,age){const g=gy(r.x,r.z)+.2+(r.on?0:restY(r));if(!r.on){r.vy-=9.8*dt;r.x+=r.vx*dt;r.y+=r.vy*dt;r.z+=r.vz*dt;r.a+=r.va*dt;r.b+=r.vb*dt;if(!r.in&&r.z>FZ-.6&&r.vz>0){r.vz*=-.25;r.z=FZ-.6}if(r.in&&r.z<FZ+.5&&r.vz<0){r.vz=0;r.z=FZ+.5}if(r.y<g){r.y=g;r.on=1;landed(r);dirt(r.x,g-.2,r.z,7,.7);if(r.z>-45)sfx.thud(pan)}}else{const k=1-Math.exp(-dt*9);r.a+=((r.a<0?-PI/2:PI/2)+(r.ae||0)-r.a)*k;r.wk=(r.wk||0)+(1-(r.wk||0))*k*.6;r.b+=((r.be||0)-r.b)*k;r.vz*=1-k;r.z+=r.vz*dt*.6;}}
/* ----- 味方の槍足軽と、斬り合い ----- */
const mates=[],cSp=col('#ffd9a0').multiplyScalar(3);
for(let i=0;i<CONFIG.mates;i++){const s=i%2?1:-1,k=i>>1,front=k<8;const deep=k>=16;mates.push({kind:'mate',nf:k%2,hx:deep?s*rr(1,25):front?s*(1.7+k*1.05+(k%2)*.5):s*(7.5+(k-8)*1.9),hz:deep?-13-rr(0,21):front?-10.5-(k%3)*3.4+k*.25:-27.5-(k-8)*.9-(k%2)*2.2,x:0,z:0,yaw:PI,side:1,ph:R()*6,gp:R()*6,run:0,c:cAl,t:R()*2,sword:k%3==2,coat:cWh})}
for(const a of allies){a.hx=a.x;a.hz=a.z}
const pan3=(x)=>clamp((x-P.x)/14*Math.cos(P.yaw),-1,1),near3=(x,z)=>1/(1+Math.hypot(x-P.x,z-P.z)/11);
function pick(l,u,max){let b=null,bd=max;for(const m of l){if(m.dead||m.sur||m.tgt||m.kai||m.tai||m.s18)continue;const d=Math.hypot(m.x-u.x,m.z-u.z)+(m===u.tg?-1.2:0)+(m.tg===u?-.8:0);if(d<bd){bd=d;b=m}}return b}
/* fell：味方が倒れる */
function fall(q){const k=R();if(k<.38){q.va=rr(1.6,3);q.vy*=.35;q.vx*=.4;q.vz*=.4}else if(k<.6){q.vy=.3;q.vx*=.25;q.vz*=.25;q.va*=.7;q.vb*=2}}
function fell(a,dx,dz,pow){if(a.dead||a.helping)return;if(a.sos>T||a.frd&&R()<.6||a.sq&&a.sq.hs&&!a.vip&&mode==='play'&&R()<(a.sq.hs.k==='en'?.55:.35)){shove(a,dx,dz,.35,2.2);sfx.clang(pan3(a.x),.3);sparks(a.x,gy(a.x,a.z)+1.3,a.z,7);return}if(a.vip)return vipHit(a);if(a.n8&&n8Hit(a,dx,dz))return;a.d8=1;a.crw=null;a.mx=null;a.lmp=0;if(a.frd)a.frd=.001;if(R()<.5)litter(a.x,a.z,a.c);if(a.rt&&(a.rh=(a.rh??4)-1)>0){shove(a,dx,dz,.4,2.4);sfx.clang(pan3(a.x),.3);return}a.dead=.001;if(S&&S.tk&&S.men>0&&!a.tmp)S.men--;morale(a.kind==='ally'?-1.3:-.6);a.back=S&&S.zen?1e9:rr(7,13)*(S&&S.csm||1);if(a.kind==='mate'&&!a.rt&&S&&P.out&&!S.tk&&!S.kan&&!S.zen&&R()<.3){a.wnd=1;a.back=24}a.r={x:a.x,y:gy(a.x,a.z)+.9,z:a.z,vx:dx*3*pow+rr(-1,1),vy:rr(1.2,2.4)*pow,vz:dz*3*pow,a:0,b:0,va:-rr(2,4)*pow,vb:rr(-2,2),in:a.z>FZ};fall(a.r);a.wd=a.stg=a.gd=a.vic=a.lg=0;const n=near3(a.x,a.z);sfx.scream(pan3(a.x),.1+.4*n);smoke.emit(a.x,gy(a.x,a.z)+1.2,a.z,dx,.5,dz,.4,.9,.5,cD,.45);if(a.rt){a.rh=4;a.back=18;if(!a.umb)feed(reN(a)+'が倒れた')}if(a.kind==='ally'&&mode==='play'&&Math.abs(a.x)<9)feed('味方が倒れた')}
function sparks(x,y,z,n=8){for(let i=0;i<n;i++)fire.emit(x,y,z,rr(-3,3),rr(0,4),rr(-3,3),.05,0,rr(.12,.35),cSp,1,9)}
function ram(u,pan){if(u.run<.5||u.rear>.3)return;
  if(P.out&&!P.vault&&!P.ride&&u.hitP!==P.life&&Math.abs(P.x-u.x)<.8&&Math.abs(P.z-u.z-.8)<1.2){u.hitP=P.life;sfx.thud(0);sfx.thud(0);P.lx=(P.x>=u.x?1:-1)*6;P.lz=7;shake=1.5;hurt(S.hard?42:30);pts('馬にはねられた')}
  for(const m of mates){if(m.dead||Math.abs(m.x-u.x)>.85||Math.abs(m.z-u.z-.8)>1.3||m.hitBy===u)continue;m.hitBy=u;if(P.yari>0&&m.wall!=null){sparks(u.x,gy(u.x,u.z)+1.3,u.z+.9,16);sfx.clang(pan3(u.x),.5);sfx.neigh(pan3(u.x));if(!u.boss){kill(u,0,-.4,1.5);if(!u.noHorse)u.tumble=true;S.score+=30;if(!(P.yF>T)){P.yF=T+2;feed('槍ぶすまが馬を止めた')}return}u.hp=Math.max(1,u.hp-1)}const n=near3(m.x,m.z);sfx.thud(pan3(m.x));if(m.z>-14)shake=Math.max(shake,.45);dirt(m.x,gy(m.x,m.z),m.z,10,1);
    if(!u.boss&&!m.sword&&R()<.3){sparks(u.x,gy(u.x,u.z)+1.5,u.z+.8);sfx.clang(pan3(u.x),.2+n*.4);kill(u,0,-.4,1.2);return}fell(m,(m.x>=u.x?1:-1)*rr(.4,1.2),rr(.8,1.5),rr(1.4,2))}}
function goTo(u,x,z,sp,dt){const dx=x-u.x,dz=z-u.z,d=Math.hypot(dx,dz);if(d>.05){const k=Math.min(d,sp*dt)/d;u.x+=dx*k;u.z+=dz*k}turn(u,Math.atan2(dx,dz),dt);u.run+=(1-u.run)*Math.min(1,dt*8);u.gp+=dt*sp*2;return d}
function turn(u,a,dt){let d=a-u.yaw;d=Math.atan2(Math.sin(d),Math.cos(d));u.yaw+=d*Math.min(1,dt*9)}
function swing(u,f){if(R()<.3){const n=near3(u.x,u.z);if(n>.35)sfx.yell(pan3(u.x),n*.6,1-n)}u.sw=1;u.bt=!u.sword&&R()<.45;u.slowly=u.tg===P;later((u.sword||u.bt?230:120)*(u.slowly?1.8:1),()=>{if(!u.dead)f()})}
function anim(u,dt){u.sw=Math.max(0,(u.sw||0)-dt*(u.slowly?1.35:2.4));u.jab=u.sword||u.bt?0:u.sw>0?Math.sin((1-u.sw)*PI):0}
/* 槍隊は、波のように押したり引いたりする */
const surge=a=>S&&!a.rt&&!(a.sq&&a.sq.tg)&&!S.as&&S.st!=='back'?Math.sin(T*.42+a.hx*.08)*1.9:0;
/* 合図：hold=守れ, adv=進め, back=引け。隊ごとに持ち場が前後する */
const offZ=a=>!S||S.tk||a.rt||a.tmp||a.fr?0:S.st==='adv'?(S.as?-9:a.hz<-20?-6:-13):S.st==='back'?(S.as?11:a.hz<-20?9:Math.max(0,-4.3-a.hz)):0;
function cmd(k,raw){if(!raw&&ord8(k))return;if(k==='rot')return rotate();if(k==='nise')return fakeFlag();if(k==='drum')return drum();if(k==='conch')return conch();if(mode!=='play'||S.tk||S.tut||S.gen||P.dn)return;$('cmd').hidden=true;if(k==='yari')return yari();if(S.brk>0)return pts('味方が乱れていて動けない');if(P.yari>0)unwall();S.st=k;S.stT=16;
  if(k==='adv'){say('進め！','味方が前へ出て、逃げる敵も追う',1300);for(let i=0;i<4;i++)later(i*230,sfx.taiko);later(500,()=>sfx.cry(.24))}else if(k==='back'){say('引け！','柵のそばまで下がる',1300);sfx.horn();for(let i=0;i<3;i++)later(300+i*260,()=>sfx.clang(0,.5))}else{say('守れ！','持ち場を守る',1200);sfx.taiko()}}
function stepMate(a,dt){if(a.helping||(S&&(S.tut||S.gen)))return;if(a.vip)return mode==='play'?stepVip(a,dt):0;if(a.ox2)return;
  if(a.dead){a.dead+=dt;ragdoll(a.r,dt,pan3(a.x),a.dead);if(a.dead>a.back){buryM(a);if(a.tr){a.tr=0;a.c=red()?cRed:cAl}a.dead=0;a.r=null;a.hitBy=null;a.kick=0;if(S&&S.as&&a.kind==='mate'){a.x=clamp(a.hx+rr(-4,4),-44,44);a.z=Math.min(FZ-2,Math.max(a.hz+15,(P.out?P.z:-6)+7))}else if(a.kind==='mate'){a.x=Math.sign(a.hx)*(a.hz<-20?26:15);a.z=a.hz<-20?-26:-4}else{a.x=a.hx+rr(-1,1);a.z=a.flank?a.hz+7:7}}return}
  if(a.kind==='ally'){if(Math.hypot(a.x-a.hx,a.z-a.hz)>.08){goTo(a,a.hx,a.hz,3.6,dt);a.aim=0;a.t=Math.max(a.t,1.5)}else{a.run*=1-Math.min(1,dt*9);turn(a,a.flank?PI+Math.sign(a.hx)*.38:PI,dt)}return}
  if(P.yari>0&&a.wall!=null){anim(a,dt);a.t-=dt;if(Math.hypot(a.x-a.wx,a.z-a.wz)>.25)goTo(a,a.wx,a.wz,6,dt);else{a.run=0;turn(a,PI,dt);if(a.t<=0){a.t=rr(.6,1.1);const e=units.find(u=>!u.dead&&!u.boss&&Math.abs(u.x-a.x)<1.2&&a.z-u.z<3&&a.z-u.z>-.6);if(e)swing(a,()=>{if(!e.dead){sfx.clang(pan3(e.x),.15);if(R()<.5)kill(e,0,-.6,.7)}})}}return}
  if(dz21&&mode==='play'&&away21(a,dt))return;
  if(a.mx&&mode==='play')return mxMove(a,dt);
  if(a.bh>T){anim(a,dt);a.run*=1-Math.min(1,dt*6);return}
  anim(a,dt);a.t-=dt;a.q=(a.q||0)-dt;if(a.umb)a.t=9;if(a.q<0){a.q=.35+R()*.2;a.tg=mode==='play'?pick(units,a,a.fr?a.sq&&a.sq.lm?a.sq.lm+1:S.st==='back'?5:S.as||S.xm?12:9:7):null;if(a.tg&&Math.hypot(a.tg.x-a.hx,a.tg.z-a.hz-offZ(a))>(a.fr&&a.sq&&a.sq.lm?a.sq.lm:S.st==='back'?5:a.fr&&(S.as||S.xm)?19:P.out?15:9)*(P.chg>0||S.st==='adv'?1.5:1))a.tg=null}
  if(fightT(a,dt))return;const e=a.tg;
  if(e&&!e.dead&&(!e.flee||S.st==='adv'))fight(a,e,dt,P.chg>0||e.flee?5.8:3.8,e.boss?0:(e.elite?.08:e.cap?.08:e.kind==='cav'?.18:S&&!S.tk?.125:.25)*(S?.6+S.mor*.008:1)*(P.chg>0?1.7:1)*(umaNear(a)?1.3:1)*(a.frd?2:1)*(S&&S.fmB>T?1.7:1)*(a.sq&&a.sq.hs?1.2:1)*(S&&!no20()?1.5:1)*(a.rt?2.4*(1+.35*(a.rk||0)):S&&S.xm==='chase'?.28:1),(x,z)=>{kill(e,x,z,.6);a.q=0;if(a.n8&&S&&S.tab8!=null)tbK(a);if(a.rt)rxUp(a);if(a.rt&&R()<.4)feed(reN(a)+'が敵を倒した');sfx.scream(pan3(e.x),.06+near3(e.x,e.z)*.3)})
  else if(Math.hypot(a.x-a.hx,a.z-a.hz-surge(a)-offZ(a))>.3)goTo(a,a.hx,a.hz+surge(a)+offZ(a),a.rt?(P.ride?9.5:5.6):S&&S.as?5.3:Math.hypot(a.x-a.hx,a.z-a.hz-offZ(a))>4?(S&&S.brk>0?5.4:3.8):1.7,dt);else{a.run*=1-Math.min(1,dt*9);turn(a,PI,dt)}}
/* fight：兵士どうしの一対一。間合いをとり、回りこみ、踏みこみ、受け、かわし、よろける。
   pk は一撃で倒す割合。倒せなかった一撃は、受け・かわし・手傷のどれかになる */
const facing=(a,e)=>Math.cos(Math.atan2(a.x-e.x,a.z-e.z)-e.yaw);
function fightT(a,dt){a.gd=Math.max(0,(a.gd||0)-dt);a.vic=Math.max(0,(a.vic||0)-dt);a.lg=Math.max(0,(a.lg||0)-dt*2.6);if(a.stg>0){a.stg-=dt;a.kick=Math.min(1.6,Math.max(0,a.stg)*3.2);if(a.stg<=0)a.kick=0;a.x+=(a.sx||0)*dt*a.stg*3;a.z+=(a.sz||0)*dt*a.stg*3;a.run*=1-Math.min(1,dt*7);return true}
  if(a.vic>0){a.run*=1-Math.min(1,dt*7);return true}return false}
function shove(u,fx,fz,t,p){u.stg=t;u.sx=fx*p;u.sz=fz*p;u.sw=0}
function fight(a,e,dt,sp,pk,win){
  const dx=e.x-a.x,dz=e.z-a.z,d=Math.hypot(dx,dz)||.01,nx=dx/d,nz=dz/d,rc=e.kind==='cav'?2.1:a.sword?1.55:2.35;
  if((a.ct=(a.ct||0)-dt)<0){a.ct=rr(.6,1.7);a.cs=R()<.3?0:R()<.5?-1:1;a.bk=R()<.25}
  const want=a.lg>0?rc*.72:rc*(a.bk?1.5:1.08);
  if(d>want+1.1)goTo(a,e.x-nx*want*.8,e.z-nz*want*.8,d>5?sp:Math.min(sp,2.9),dt);
  else{const f=clamp(d-want,-1,1)*(a.lg>0?5:2.1),t=(a.lg>0?0:a.cs||0)*.85*(a.wd?.6:1);a.x+=(nx*f-nz*t)*dt;a.z+=(nz*f+nx*t)*dt;const m=Math.abs(f)+Math.abs(t);a.run+=(Math.min(.5,m*.3)-a.run)*Math.min(1,dt*8);a.gp+=dt*m*3.4*(f<0?-1:1);turn(a,Math.atan2(dx,dz),dt)}
  if(a.t<=0&&d<rc+.7&&!(a.gd>0)){a.t=rr(1.05,2.05)*(a.wd?1.25:1);a.bk=false;a.lg=1;swing(a,()=>{if(e.dead||a.stg>0)return;const q=Math.hypot(e.x-a.x,e.z-a.z),n=near3(e.x,e.z),mx=(a.x+e.x)/2,mz2=(a.z+e.z)/2,y=gy(mx,mz2)+1.3;if(q>rc+.75)return;
      if(R()<pk*(facing(a,e)<0?1.6:1)*(e.wd?1.35:1)*(e.stg>0?1.3:1)){win(nx,nz);if(R()<.4)a.vic=rr(.6,1.1);a.tg=null;return}
      const k=R();if(e.kind==='cav'){sfx.clang(pan3(mx),.06+n*.3);sparks(mx,y+.3,mz2,6);return}
      if(k<.5){e.gd=.45;e.stg=0;sfx.clang(pan3(mx),.08+n*.5);sparks(mx,y,mz2,9);shove(e,nx,nz,.16,2.4);shove(a,-nx,-nz,.2,1.6);if(R()<.3){a.t=e.t=rr(.15,.4)}}       // 受けて火花、すぐ打ち返す
      else if(k<.72){shove(e,nx*.6-nz*(R()<.5?1:-1),nz*.6+nx*(R()<.5?1:-1),.26,3.4);e.kick=0;e.t=Math.min(e.t,rr(.2,.5))}                                              // かわして切り返す
      else{e.wd=Math.min(2,(e.wd||0)+1);if(e.wd>1&&R()<.4)limp(e);shove(e,nx,nz,.62,2.6);sfx.thud(pan3(mx));smoke.emit(e.x,y,e.z,nx*.6,.3,nz*.6,.12,.7,.5,cD,.5);if(R()<.5)sfx.scream(pan3(mx),.04+n*.2)}})}} // 手傷を負ってよろける
/* ----- 備（そなえ：隊） -----
   組頭を先頭に列を組み、太鼓に合わせて進む。近くで止まって勢ぞろいし、いっせいに突っこむ。
   組頭が倒れるか、半分以上やられると、隊ごとくずれて逃げる */
const cos=[];let drT=0;
function company(cx,z,stop){const n=S.lv===0?8:S.hard?14:12,c={x:cx,z,v:2.5,st:'march',t:0,gp:0,stop,l:[],n};for(let i=0;i<n;i++){const lead=!i,row=lead?-1:(i-1)/3|0,x=lead?0:((i-1)%3-1)*1.25,q=lead?1.7:-row*1.45;const u=spawn('foot',cx+x,z+q,{extra:true,x0:cx+x});Object.assign(u,{co:c,slx:x,slz:q,gun:false,sword:lead||R()<.25,cap:lead?1:0});u.tx=clamp(cx*.6+x*1.6,-16,16);c.l.push(u)}c.lead=c.l[0];cos.push(c);return c}
function coRout(c,why){if(c.st==='rout'||c.ks)return;c.st='rout';let n=0;for(const u of c.l){u.co=null;if(rout(u)){u.feint=false;n++}}if(n>1){if(why)feed(why);morale(3);sfx.scream(pan3(c.x),.2)}}
function stepCos(dt){let m=false;for(let i=cos.length-1;i>=0;i--){const c=cos[i],l=c.l.filter(u=>!u.dead&&!u.gone&&!u.flee);if(c.st==='rout'||!l.length){cos.splice(i,1);continue}
    if(!c.ks&&c.lead.dead&&(c.lead.byP||!(S.as||S.xm)||l.length<=c.n*.55)){if(c.st!=='x'){if(c.lead.byP){S.score+=300;S.kc=(S.kc||0)+1}coRout(c,c.lead.byP?'組頭を討ち取った。隊がくずれる':'敵の隊がくずれた')}continue}if(!c.ks&&l.length<=c.n*(S.as||S.xm?.25:.4)){coRout(c,'敵の隊がくずれた');continue}
    if(c.st==='charge')continue;c.t+=dt;const f=c.lead,near=(P.out&&distP(f)<9)||mates.some(a=>!a.dead&&Math.abs(a.x-c.x)<5&&a.z-c.z<6.5&&a.z>c.z-3);
    if(c.st==='march'){m=true;c.z+=c.v*(S.as||S.xm?1.75:1)*dt*slowBy(c,dt);c.gp+=dt*c.v*2.1;if(near||c.z>=c.stop){c.st='ready';c.t=0;c.w=near?.2:S.as||S.xm?rr(.3,.8):rr(1.6,3);sfx.taiko()}}
    else if(c.st==='beat')beat(c,dt);
    else if(c.t>c.w&&!c.sd0&&R()<.65&&mates.some(a=>!a.dead&&Math.abs(a.x-c.x)<6&&a.z-c.z<11&&a.z>c.z)){c.sd0=1;c.st='beat';c.bt=S.as||S.xm?rr(2,3):rr(4,6.5);c.n0=c.n}
    else if(c.t>c.w){c.st='charge';sfx.cry(.05+near3(c.x,c.z)*.22);for(const u of c.l)u.v=rr(4.8,5.8)}}
  if(m&&(drT-=dt)<0){drT=.62;sfx.step2()}}
/* stepFoot：刀や槍の敵。味方に斬りかかり、柵も乗り越える */
function stepFoot(u,dt,pan){
  if(u.flee)return stepFlee(u,dt);
  if(u.tc&&mode==='play')return tcMove(u,dt);if(u.mx&&!u.flee&&mode==='play')return mxMove(u,dt);if(u.frt){if(u.frt>T&&mode==='play'&&!(u.stg>0))return frWalk(u,dt);u.frt=0;u.kick=0}if(u.hs&&mode==='play'&&!(u.stun>0)&&!(u.stg>0))return hsWalk(u,dt);
  if(u.thf&&!(u.stun>0)&&!(u.stg>0)&&distP(u)>1.9){anim(u,dt);return stepThf(u,dt)}
  anim(u,dt);u.t-=dt;if(u.stun>0){u.stun-=dt;u.run*=1-Math.min(1,dt*9);u.kick=1;if(u.stun<=0)u.kick=0;return}
  if(u.cl!=null&&S.wl&&!S.as){u.cl+=dt*.3*(S.lv===0?.8:1);const q=Math.min(1,u.cl);let b=LAD[0];for(const l of LAD)if(Math.abs(l-u.x)<Math.abs(b-u.x))b=l;u.x+=(b-u.x)*Math.min(1,dt*4);u.z=mix(FZ-3.3,FZ-.24,q);u.hop=q*(S.wl+.3);u.gp+=dt*7;u.run=.6;turn(u,0,dt);if(u.cl>=1){u.cl=null;u.inn=true;u.hop=0;u.z=FZ+.85;u.run=0}return}
  if(u.cl!=null){u.cl+=dt*1.15;u.z=mix(FZ-.8,FZ+.75,u.cl);u.hop=Math.sin(Math.min(1,u.cl)*PI)*1.15;u.kn=Math.sin(Math.min(1,u.cl)*PI);if(u.cl>=1){u.cl=null;u.inn=true;u.hop=u.kn=0}return}
  if(u.wp){const w=u.wp[0];if(goTo(u,w[0],w[1],u.v,dt)<.6){u.wp.shift();if(u.tell&&u.wp.length===3){say(u.tell<0?'左から回り込んできた！':'右から回り込んできた！','',1500);sfx.cry(.12);u.tell=0}if(!u.wp.length){u.wp=null;u.inn=true}}return}
  if(u.co&&u.co.st!=='charge'){const c=u.co,d=Math.hypot(c.x+u.slx-u.x,c.z+u.slz-u.z);if(d>.12)goTo(u,c.x+u.slx,c.z+u.slz,d>1.2?5:c.v*1.25,dt);else u.run*=1-Math.min(1,dt*8);turn(u,0,dt);if(c.st==='march'&&d<1.2){u.run=.72;u.gp=c.gp}return}
  u.q=(u.q||0)-dt;if(u.q<0){u.q=.35;const mine=mode==='play'&&!P.vault&&!P.dn&&!P.air&&!S.kan&&!P.dis&&!!u.inn===!P.out;if(u.inn)u.tg=mine&&Math.abs(u.x-P.x)<3?P:pick(allies.filter(a=>!a.flank),u,P.out?40:8)||(mine?P:null);else{const near=mine&&distP(u)<(S&&S.gen?46:(S&&S.as?11:7)*(P.hid?.3:1))&&(u.tg===P||units.filter(o=>!o.dead&&o.tg===P).length<CONFIG.foes+(S.hard?1:S.lv===0?-1:0)+(S.camp?2:0)+(S.xm==='chase'?-1:S.as&&!S.gen&&S.lv?1:0)+(S.gen?7:0));if(u.extra&&!u.hold&&!S.tk&&!S.gen&&!S.tut)u.dp??=R()<.65?(S.as?rr(-8,7):-rr(5,19)):-99;const thru=u.dp>-99&&u.z<(S.as?(P.out?P.z:-6)+u.dp:u.dp);u.tg=near?P:pick(mates,u,thru?1.9:u.extra||u.post?S.as||S.xm?17:14:6);if(!u.tg&&S.vipU&&!u.hold)u.tg=vipOf()||null}}
  if(fightT(u,dt))return;if(u.tg&&u.tg!==P&&!u.tg.dead&&!u.wp&&!(u.inn&&Math.hypot(u.tg.x-u.x,u.tg.z-u.z)>3)){const g=u.tg;return fight(u,g,dt,u.inn?2.7:u.v,g.kind==='ally'?.6:S&&(S.as||S.xm)&&!S.vipU?.3:.4,(x,z)=>fell(g,x,z,.7))}
  const g=u.tg;if(g&&(g===P||!g.dead)&&!(u.wp)){let gx=g.x,gz=g.z;if(g===P){if(P.out){const q=distP(u)||1,w=u.sword?1.45:1.9;gx=P.x+(u.x-P.x)/q*w;gz=P.z+(u.z-P.z)/q*w}else{gx=P.x+u.side*.42;gz=P.z-1.28}}const d=Math.hypot(gx-u.x,gz-u.z),w=g===P?.25:u.sword?1.35:1.9;
    if(d>w)goTo(u,gx,gz,u.inn?2.7:u.v,dt);else{u.run*=1-Math.min(1,dt*9);turn(u,Math.atan2(g.x-u.x,(g===P?P.z:g.z)-u.z),dt);if(u.t<=0){u.t=rr(.95,1.7);if(g===P){u.t+=.5;combo22(u)}swing(u,()=>{const n=near3(u.x,u.z);if(g===P){sfx.slash();if(distP(u)<2.3)struck(u,(u.rk22===2?1.35:u.rk22===0?.8:1)*CONFIG.footDmg*(S.hard?1.5:S.as&&S.lv&&!S.gen&&S.xm!=='chase'?1.25:1)*(u.elite?1.2:1));return}if(g.dead)return;sfx.clang(pan3(u.x),.08+n*.5);if(R()<.46)fell(g,Math.sin(u.yaw),Math.cos(u.yaw),.7);else sparks((g.x+u.x)/2,gy(u.x,u.z)+1.3,(g.z+u.z)/2)})}}return}
  const line=u.hold?u.line:S&&S.as?1e3:S&&S.wl?FZ-3.6:FZ-.8;if(u.z<line){goTo(u,u.hold?u.x:mix(u.x0,u.tx,clamp((u.z+140)/110,0,1)),Math.min(line,u.z+3),u.v,dt);if(R()<dt*1.5)smoke.emit(u.x,gy(u.x,u.z)+.1,u.z,0,.5,0,.3,.8,.8,cD,.25);if(u.z>line-.05)u.z=line}
  else if(u.post){u.run*=1-Math.min(1,dt*8);turn(u,0,dt)}
  else{u.run*=1-Math.min(1,dt*8);turn(u,0,dt);if(!u.hold&&!u.ask){u.ask=1;if(R()<.75&&units.filter(o=>!o.dead&&(o.inn||o.cl!=null)).length<(S.wl?lv3(3,5,8):S.hard?4:3)){u.cl=0;return}if(S.wl)u.ask=0}if(u.t<=0){u.t=rr(1.3,2);swing(u,()=>{sfx.wood(pan);if(!u.hold){damageFence(1,u.x);if(!P.out&&!S.wl&&Math.abs(u.x-P.x)<1.6)struck(u,7)}})}}
}
/* 左右の乱戦に来る敵（残り人数には数えない） */
function spawnExtra(z){if(S&&S.tk){if(units.filter(u=>u.extra&&!u.dead&&!u.d2).length>(P.z<TZ+25?6:9))return;const x=rr(-14,14),u=spawn('foot',x,TZ+1.4,{extra:true,x0:x});u.gun=false;u.tx=x;return}
  if(S&&S.as){if(R()<.6&&S.front>CZ+60&&cos.length<3){const x=clamp(wideX(),-34,34);company(x,S.front-rr(34,40),S.front-rr(8,13));return}const x=wideX(),u=spawn('foot',x,Math.max(CZ-6,S.front-46-rr(0,14)),{extra:true,x0:x});u.tx=x;return}
  const s=R()<.5?-1:1;if(R()<.62){const x=s*rr(.8,9);spawn('foot',x,z??-72-rr(0,14),{extra:true,x0:x*1.6}).tx=x;return}
  const x=s*rr(8,21),cav=z==null&&R()<.45,u=spawn(cav?'cav':'foot',x,z!=null?z-14:cav?-135:-88-rr(0,8),{extra:true,hold:true});u.line=-26-(Math.abs(x)-10.5)*.41;u.x0=u.tx=x}
/* 逃げる敵 */
function stepFlee(u,dt){if(!u.sck&&P.out&&u.kind==='foot'&&!u.lord&&distP(u)<10&&!S.gen){u.sck=1;if(R()<.34){u.sur=1;u.flee=u.feint=false;u.gun=false;u.sT=0;u.co=null;return}}u.fT=(u.fT||0)+dt;u.cl=null;u.hop=u.kn=u.jab=u.sw=u.kick=u.aim=0;u.rear=0;goTo(u,u.x+Math.sign(u.x||1)*3,u.z-20,u.kind==='cav'?6.2:u.lmp?1.35:3.7,dt);if(u.lmp)u.kn=.18+.22*Math.abs(Math.sin(u.gp));if(u.feint&&u.fT>3.4){u.flee=u.feint=false;u.v*=1.2;feed('逃げたふりだ！');sfx.cry(.08);return}if(u.fT>(distP(u)<40?14:9))u.gone=1}
function flank(){const s=R()<.5?-1:1,n=3+(S.wave>>1);for(let i=0;i<n;i++){const u=spawn('foot',s*(33+i%2*1.6),-70-i*1.8,{extra:true});Object.assign(u,{gun:false,sword:true,wp:[[s*(33+i%2),-35],[s*(23+i%2),-5],[s*21.5,1.4],[s*17,1.9]]})}units[units.length-1].tell=s;herald(`敵の別働隊が、${s<0?'左':'右'}から回り込んでおります`)}
function shieldTeam(){const x=rr(-7,7);for(let i=0;i<3;i++){const u=spawn('foot',x+(i-1)*1.15,-66-R(),{});Object.assign(u,{gun:false,sword:false,sh:3,v:2.3,x0:x+(i-1)*1.15,tx:x+(i-1)*1.15})}feed('盾をかまえた敵が来る')}
function champ(){later(9000,()=>{if(lord&&lord.champ&&!lord.dead&&!P.out)herald(`${lord.name}が、一騎打ちを望んでおります`)});const name=CHAMPS[S.day?(S.day.ord[S.wave]+(S.cn=(S.cn||0)+1)-1)%5:S.wave];if(S.day&&S.day.mod==='busho'&&S.cn%2)S.chT=22;lord=spawn('foot',rr(-4,4),-64,{lord:true,champ:true,boss:true,extra:true,name,hp:CONFIG.champHp*(S.hard?1.3:lv().boss),max:CONFIG.champHp*(S.hard?1.3:lv().boss),c:C$('#24222b')});Object.assign(lord,{gun:false,sword:true,t:1,wait:0})}
function allRout(){let n=0;crR=9;for(const c of cos)coRout(c);for(const u of units){if(rout(u)){u.feint=false;n++}}if(n<3)return;S.mor=Math.max(S.mor,88);if(!S.as&&!S.tk){S.st='adv';S.stT=9}say('敵は総崩れだ！','大将を失い、敵が逃げていく',2400);for(let i=0;i<4;i++)later(i*220,sfx.taiko);later(400,()=>sfx.cry(.3))}
/* ----- 伝令：母衣を背負った騎馬が、戦況を知らせに走ってくる ----- */
let msgR=null,msgCd=0;
function herald(text){if(S.xm==='duel'||S.xm==='rear'||S.tk||S.gen||S.tut||msgR||msgCd>0||mode!=='play')return false;const s=R()<.5?-1:1;msgR={kind:'cav',pal:1,horo:1,x:s*30,z:P.out?clamp(P.z+2,-60,-5):-5.2,s,st:0,t:0,text,yaw:-s*PI/2,side:1,ph:0,gp:0,run:1,low:0,c:cAl,coat:COATS[1],v:10.5,rear:0};return true}
function stepMsg(dt){msgCd=Math.max(0,msgCd-dt);const m=msgR;if(!m)return;if(m.st===1){m.run*=1-Math.min(1,dt*6);m.t+=dt;turn(m,Math.atan2(P.x-m.x,P.z-m.z),dt*.4);if(m.t>2.6)m.st=2;return}
  const out=m.st===2,tx=out?-m.s*36:P.x+m.s*(P.out?3.4:2.4),tz=out?m.z:P.out?Math.min(P.z-2.6,-4.6):-4.9;if(goTo(m,tx,tz,m.v,dt)<.7){if(out){msgR=null;msgCd=9;return}m.st=1;sfx.neigh(clamp(m.s,-1,1)*.4);say('申し上げます！',m.text,2700)}m.gp-=dt*m.v*.98;if(R()<dt*7)smoke.emit(m.x,gy(m.x,m.z)+.15,m.z,0,1,0,.4,1.4,1,cD,.3)}
function rout(u){if(u.tkg||u.dummy||u.dead||u.flee||u.inn||u.cl!=null||u.lord||u.boss||u.ks||u.big||u.tai)return false;u.flee=true;u.fT=0;u.wp=null;u.feint=!(S.as&&lord&&lord.dead)&&!u.sh&&u.kind==='foot'&&R()<.3;u.tg=null;return true}
/* 物陰と柵にぶつかる */
function bump(u,rad){if(u.z>-26||S&&S.pl||S_('siro','yabu','kiba','haya'))return;for(const o of OB){const dx=u.x-o[0],dz=u.z-o[1],m=o[2]+rad;if(Math.abs(dx)>m||Math.abs(dz)>m)continue;const d=Math.hypot(dx,dz);if(d<m){const k=(m-d)/(d||1);u.x+=(dx||.1)*k;u.z+=dz*k}}}
function wall(ox,oz){if(S.pl||S_('kiba','haya'))return;for(const [a,b,c,d] of SEG){const f=(x,z)=>(c-a)*(z-b)-(d-b)*(x-a),g=(x,z)=>(P.x-ox)*(z-oz)-(P.z-oz)*(x-ox);if(f(ox,oz)*f(P.x,P.z)<=0&&g(a,b)*g(c,d)<=0){P.x=ox;P.z=oz;P.lx=P.lz=0;return}}}
/* 敵の弾が、自分の前の盾・岩・木に当たるか */
function cover(u){const dx=u.x-P.x,dz=u.z-P.z,L=Math.hypot(dx,dz)||1;for(const o of S&&S.pl?[]:S_('siro')?takes.map(t=>[t.x,t.z,.85]):OB){const ax=o[0]-P.x,az=o[1]-P.z,t=(ax*dx+az*dz)/L;if(t>.2&&t<3.4&&Math.abs(ax*dz-az*dx)/L<o[2]+.12)return o}return null}
/* ----- 総大将 武田勝頼 ----- */
const shielded=u=>u===lord&&S.as&&aidesLeft()>0;
function wake(u){if(u.awake||shielded(u))return;u.awake=1;duel=u;if(u.aide)say(u.name,'殿には指一本ふれさせぬ',2300);$('lb').firstChild.data=u.name||'武田勝頼';if(!u.champ)S.tk?say(u.name,'いざ、勝負',2600):say('武田勝頼','われこそは総大将なり',2600);sfx.horn();sfx.taiko();$('lb').hidden=false}
function stepLord(u,dt){if(boss22(u,dt))return;
  wax14(u,dt);const d=distP(u),face=()=>Math.atan2(P.x-u.x,P.z-u.z),f2=!u.champ&&u.hp<u.max*.66,f3=!u.champ&&u.hp<u.max*.33;u.t-=dt;u.kick=Math.max(0,(u.kick||0)-dt*4);
  if(u.champ&&!u.aide&&(!u.awake||!P.out)&&!S.xm){if(u.z<-17.5)goTo(u,u.x0*.6,-17,4.2,dt);else{u.run*=1-Math.min(1,dt*8);turn(u,face(),dt*.3);if(!u.cal){u.cal=1;say(u.name,P.out?'いざ、勝負':'柵から出て、われと勝負せよ',2600);sfx.taiko()}u.wait+=dt;if(u.wait>45){u.champ=u.lord=u.boss=false;u.flee=true;lord=duel=null;$('lb').hidden=true;feed(u.name+'は去っていった');return}}u.sw=0;if(P.out&&mode==='play'&&d<11)wake(u);return}
  if(!u.awake){u.run*=1-Math.min(1,dt*8);turn(u,face(),dt*.3);if(mode==='play'&&!P.dis&&d<(u.aide?14:17)&&!(u.aide&&duel&&duel!==u&&!duel.dead))wake(u);return}
  if(mode!=='play'||P.dn){u.run*=1-Math.min(1,dt*8);u.sw=0;return}
  if(f2&&!u.p2){u.p2=1;say(u.name||'勝頼','まだ終わらぬ！　者ども、かかれ',2200);sfx.cry(.24);hata(5);u.stun=0;u.sw=0;u.t=1.2}
  if(f3&&!u.p3){u.p3=1;say(u.name||'勝頼',S.tk?'この柵、一歩も通さぬ':'武田の名にかけて、ここは退かぬ',2200);sfx.taiko();sfx.cry(.24);hata(5);u.stun=0;u.sw=0;u.t=1}
  if(u.stun>0){u.stun-=dt;u.run*=1-Math.min(1,dt*9);u.sw=0;u.kick=.8;return}
  if(u.sw>0){const b=u.sw;if(u.wind>0){u.wind-=dt;u.sw=Math.max(.58,u.sw-dt*1.8);if(R()<dt*40)fire.emit(u.x+rr(-.1,.1),gy(u.x,u.z)+2.1,u.z,0,.6,0,.09,0,.22,cF2,1)}else u.sw=Math.max(0,u.sw-dt*(f3?2:f2?1.75:1.45));
    turn(u,face(),dt*(u.sw>.62?.35:0));if(u.sw>.5&&u.sw<.75&&d>1.35){const k=(u.hv?5.5:3.2)*dt;u.x+=Math.sin(u.yaw)*k;u.z+=Math.cos(u.yaw)*k}
    if(b>.5&&u.sw<=.5){sfx.slash();if(d<2.75&&Math.abs(wrap(face()-u.yaw))<.8)struck(u,(u.hv?30:15)*(u.aide?.9:u.champ?.75*(u.hd||1):1)*(S.hard?1.35:1),u.hv)}
    if(u.sw<=0){if(u.co-->0){u.sw=.8;u.hv=0;u.wind=0}else u.t=rr(.5,1.2)*(f2?.75:1)/(u.hd||1)}return}
  if(d>2.1)goTo(u,P.x,P.z,d>7?4.7:2.7,dt);else{u.run*=1-Math.min(1,dt*6);turn(u,face(),dt*.7);if(d<1.4){u.x-=Math.sin(u.yaw)*dt*1.6;u.z-=Math.cos(u.yaw)*dt*1.6}
    if(u.t<=0){u.sw=1;u.slowly=true;u.hv=R()<(f2?.4:.28);u.wind=u.hv?.75:0;u.co=u.hv?0:R()<(f3?.85:f2?.75:.4)?(f3&&R()<.5?2:1):0;if(u.hv){sfx.clang(0,.25);pts('大ぶりが来る')}}}
}
function hitLord(u,p,w,cut){if(shielded(u)){sfx.clang(0,.4);return pts('側近がかばった')}wake(u);duel=u;
  if(cut&&!(u.stun>0)&&!(u.sw>0)&&R()<.55){sfx.clang(0,.7);sparks((u.x+P.x)/2,gy(u.x,u.z)+1.35,(u.z+P.z)/2,18);shake=Math.max(shake,.5);u.kick=1;u.pos=(u.pos||0)+mw().brk;pts('受けられた');if(u.pos>=4){u.pos=0;u.stun=1.5;pts('構えがくずれた！')}else {u.t=Math.min(u.t,.25);if(R()<.35)clash(u)}return}
  const head=p==='head';let dm=cut?(u.stun>0?6:3):w?(head?5:2.5)*w.pw*(w.d>CONFIG.bowRange?.5:1):S.gen?(head?5:2.6):head?9:5.5;if(P.tired&&cut)dm*=.5;if(cut)dm*=S.shp||1;if(cut)dm*={yari:1.3,naginata:1.2,kanabo:1.9,nagae:1.25,jumonji:1.3,odachi:1.5}[S.mel]||1;else if(!w&&!S.gen)dm*=gw().lord;if(cut&&S.role==='samurai')dm*=1.35;if(w&&w.sp)dm*=2.6;if(w&&w.k8)dm*=.4;if(w&&S.role==='yumi')dm*=1.6;
  u.hp-=dm;u.kick=1;hitmark(u.hp<=0);{const nm=u.name||'勝頼';feed(cut?nm+'を斬った':w?nm+'に矢が立った':nm+'に弾が当たった')};if(u.hp<=0)lordDead(u)}
function lordDead(u){if(u.rival)return rivalOff(u);lootGet(u.name||'武田勝頼');if(u.champ&&!u.aide&&!u.rvg&&esc14(u))return;rvgWin(u);u.hp=0;zuk(u.name||'武田勝頼');if(S.xm==='duel')later(30,()=>{S.php=Math.min(100,S.dh+45);S.cap=100});S.dh=S.php;cine8(u);if(u.champ&&S.fame>=4)ach('champ');P.tsu=null;duel=null;if(u.aide){S.score+=1500;S.kills++;S.fame++;kill(u,-Math.sin(u.yaw)*.4,-Math.cos(u.yaw)*.4,.8);slow=1.2;sfx.boom();sfx.cry(.2);S.cap=100;S.php=Math.min(100,S.php+50);S.ya=Math.min(S.maxYa,S.ya+8);$('lb').hidden=true;const n=aidesLeft();say(u.name+'を破った',n?'側近はあとひとり':'残るは武田勝頼だけだ',2400);if(!n)later(1800,()=>{if(mode==='play'&&lord&&!lord.dead)wake(lord)});return}
  if(u.champ){S.score+=1500;S.kills++;S.fame++;kill(u,-Math.sin(u.yaw)*.4,-Math.cos(u.yaw)*.4,.8);slow=1.4;sfx.boom();sfx.cry(.24);morale(12);S.cap=S.php=100;S.ya=S.maxYa;lord=null;$('lb').hidden=true;say(u.name+'を討ち取った','味方がわき立つ。体力と矢が戻った',2600);return}S.score+=5000;S.kills++;kill(u,-Math.sin(u.yaw)*.4,-Math.cos(u.yaw)*.4,.8);slow=2;sfx.boom();sfx.scream(0,.4);S.mor=100;$('lb').hidden=true;S.tk?(say(u.name+'、討ち取ったり','織田・徳川軍は総崩れだ',3600),sfx.cry(.3)):say('武田勝頼、討ち取ったり','敵は総崩れだ',3600);for(const o of units)rout(o)}
/* 旗本：本陣を守る精鋭。奥から何度も出てくる */
function elite(x,z,o={}){const u=spawn('foot',x,z,{extra:true,elite:true,hp:CONFIG.hataHp,max:CONFIG.hataHp,c:C$('#3a1420'),x0:x,...o});Object.assign(u,{gun:false,sword:o.sword??R()<.7,tx:x,v:4.6});return u}
function hata(n){if(S.tk){for(let i=0;i<n-1;i++)elite((i%2?1:-1)*rr(3,9),TZ+.6,{c:cAl});return}for(let i=0;i<n;i++)elite((i%2?1:-1)*rr(6,13),CZ-rr(4,8))}
function camp(dt){if(S.tk)return;if(P.z>CZ+30||!P.out)return;
  if(!S.camp){S.camp=1;S.hata=Math.round(CONFIG.hatamoto*lv().hata)+(S.hard?6:0);S.haT=7;S.fallen=false;S.cap=100;S.php=100;S.ya=S.maxYa;S.bombs=S.maxBomb;say('武田の本陣','旗本衆と側近を破り、勝頼を引きずり出せ',3000);sfx.horn();sfx.taiko();sfx.cry(.24);feed('味方が追いつき、傷と矢がもどった');P.wA=P.wL=0}
  if((S.haT-=dt)<0&&S.hata>0&&lord&&!lord.dead){S.haT=rr(6,8.5);const live=units.filter(u=>u.elite&&!u.dead).length;if(live<14){const n=Math.min(4,S.hata);S.hata-=n;hata(n);sfx.cry(.12);feed('旗本が出てきた')}}}
/* 矢の雨 */
const AM=touch?110:170,arrows=[],gArrow=merge([at(segLoft([0,0,-.45],[0,0,.4],.008,.008,5),'#6b4a2c'),at(new THREE.ConeGeometry(.016,.09,5),'#cfd4d8',0,0,.44,PI/2),at(Bx(.07,.004,.16),'#e8e0d0',0,0,-.36),at(Bx(.004,.07,.16),'#e8e0d0',0,0,-.36)]);
part('ar',gArrow,mFix,AM+20,false);
function arrow(x,z,y,tx,tz,own){if(arrows.length>=AM)arrows.shift();const t=rr(2.3,3),ty=gy(tx,tz);arrows.push({x,y,z,vx:(tx-x)/t,vz:(tz-z)/t,vy:(ty-y)/t+4.9*t,t:0,own})}
function arrowRain(own){if(!own)volley14();if(S&&S.as){for(let i=0;i<18;i++)later(R()*600,()=>{const z=P.out?P.z:-8;own?arrow(P.x+rr(-9,9),z+30,3,P.x+rr(-16,16),z-rr(16,42),1):arrow(P.x+rr(-12,12),z-62,2,P.x+rr(-8,8),z+rr(-9,7),0)});later(own?100:1700,()=>sfx.arrows(rr(-.5,.5)));return}
  const cx=rr(-9,9),n=own?20:24;for(let i=0;i<n;i++)later(R()*500,()=>own?arrow(cx+rr(-7,7),14,3,cx*1.8+rr(-10,10),rr(-68,-38),1):arrow(cx*2+rr(-12,12),-108,2,cx+rr(-7,7),rr(-15,-3.4),0));later(own?100:1700,()=>sfx.arrows(clamp(cx/9,-1,1)))}
function stepArrows(dt){for(const a of arrows){a.t+=dt;if(a.on)continue;a.vy-=9.8*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;const g=gy(a.x,a.z);if(a.y<=g+.25&&a.vy<0){a.y=g+.25;a.on=1;a.t=0;const h=a.own?units:mates;for(const m of h)if(!m.dead&&!m.boss&&!(m.elite&&R()<.85)&&Math.hypot(m.x-a.x,m.z-a.z)<.75&&R()<.6){a.own?kill(m,0,-.3,.5):fell(m,0,.4,.6);a.t=99;break}if(!a.own&&P.out&&Math.hypot(P.x-a.x,P.z-a.z)<.6){a.t=99;struck({x:a.x,z:a.z-2},8)}if(!a.own)hiss('bandpass',700,300,.06,.25*near3(a.x,a.z)*2,0,pan3(a.x),0,3)}}
  while(arrows.length&&arrows[0].on&&arrows[0].t>14)arrows.shift()}
/* 自分の矢：重さで落ちながら飛び、当たった所に力を伝える */
const bolts=[],bd=new THREE.Vector3();
function stepBolts(dt){for(let i=bolts.length-1;i>=0;i--){const b=bolts[i];b.vy-=9.8*dt;bd.set(b.vx,b.vy,b.vz);const L=bd.length()*dt;bd.normalize();org.set(b.x,b.y,b.z);const h=trace(bd,0,-.4,touch?.13:.07).find(q=>q.t<=L+.1);
    if(h){b.d+=Math.max(0,h.t);S.ok++;strike(h.u,h.p,bd,b);bolts.splice(i,1);continue}
    b.vx+=wind*.9*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.d+=L;const g=gy(b.x,b.z);if(b.y<g+.2){b.y=g+.2;if(arrows.length>=AM)arrows.shift();arrows.push({...b,on:1,t:0,own:1});dirt(b.x,g,b.z,3,.4);bolts.splice(i,1)}else if(b.d>220)bolts.splice(i,1)}}
function drawArrows(){for(const a of bolts){J(M2,null,a.x,a.y,a.z,-Math.atan2(a.vy,Math.hypot(a.vx,a.vz)),Math.atan2(a.vx,a.vz));a.k8==='sh'&&M2.multiply(tm.makeRotationY(a.on?0:T*30));put(a.sp?'sp':a.k8==='sh'?'sk':a.k8?'is':'ar',M2,cWh)}for(const a of arrows){if(a.t>90)continue;J(M2,null,a.x,a.y,a.z,-Math.atan2(a.vy,Math.hypot(a.vx,a.vz)),Math.atan2(a.vx,a.vz));a.k8==='sh'&&M2.multiply(tm.makeRotationY(a.on?0:T*30));put(a.sp?'sp':a.k8==='sh'?'sk':a.k8?'is':'ar',M2,cWh)}}
let exT=1,arT=5,oaT=9,dinT=0,caT=5;
function battle(dt){ // 戦場全体のにぎわい
  if(S.tut||S.shi&&S.q8&&!S.xm)return;if(S.gen)return genBattle(dt);if(S.xm)return xBattle(dt);
  S.mor+=(50-S.mor)*dt*.012;P.chg=Math.max(0,(P.chg||0)-dt);P.chgW=Math.max(0,(P.chgW||0)-dt);
  if(S.mor>(S.as?84:74)&&(S.rT=(S.rT||0)-dt)<0){S.rT=rr(1.2,2.4);const l=units.filter(u=>!u.dead&&!u.flee&&u.kind==='foot'&&!u.lord&&!u.post&&u.z>-90);if(l.length&&rout(l[R()*l.length|0])){S.mor-=3;feed('敵が逃げ出した')}}
  if(S.as&&!S.tk){camp(dt);army(dt,P.z<CZ+44?CZ+6:CZ+26);for(const u of units)if(!u.dead&&!u.lord&&u.z>Math.max(P.out?P.z:0,S.front)+34)u.gone=1}else if(!S.as&&!S.tk)guard6(dt);if(S.tk){camp(dt);S.front=Math.max(S.tk?TZ+3:CZ+4,Math.min(S.front,(P.out?P.z:-6)-3));for(const m of mates){m.hx=clamp(m.ox*1.15+P.x*.7,-40,40);m.hz=S.front-(m.nf?3:0)+m.oy;if(S.tk)m.hz=Math.max(TZ+1.1,m.hz)}
    for(const u of units)if(!u.dead&&!u.lord&&u.z>(P.out?P.z:0)+34)u.gone=1}
  if(S.as){
    if(S.lordOn&&!S.tk&&(S.next-=dt)<0&&S.front>CZ+45){S.next=rr(13,18);const x=P.x+rr(-9,9),n=S.hard?4:3;for(let i=0;i<n;i++){const u=spawn('cav',x+(i-1)*2.4,Math.max(CZ+12,S.front-72)-R()*3,{extra:true});u.tx=P.x+(i-1)*2.6+rr(-1,1)}sfx.cry(.14);feed('騎馬が来る')}
    for(const x of [-7.5,7.5])if(!S.tk&&P.z<-90&&R()<dt*22)fire.emit(x+rr(-.12,.12),gy(x,CZ+13)+1.05,CZ+13,0,1.6,0,.5,-.3,.6,R()<.5?cF:cF2,.8)}
  stepCos(dt);if(!S.as&&!S.tk&&(S.coT-=dt)<0){S.coT=rr(3.4,5.4);if(units.filter(u=>u.extra&&!u.dead&&!u.d2&&!u.flee).length<CONFIG.extras+14&&cos.length<6)company(rr(-14,14),-88,-rr(25,32))}
  if(!S.tk)common(dt);stepMsg(dt);if(S.st==='adv'&&(S.stT-=dt)<0){S.st='hold';feed('味方が持ち場に戻る')}if(S.brk>0){if((S.brk-=dt)<=0){S.st='hold';S.mor=Math.max(S.mor,40);feed('味方が立て直した')}}else if(S.mor<22&&!S.tk&&!S.as){S.brk=9;S.st='back';say('味方がくずれた！','敵の組頭をたおして立て直せ',2200);sfx.horn();msgCd=6}
  if((exT-=dt)<0){exT=S.as?rr(.3,.8):rr(.5,1.1);if(units.filter(u=>u.extra&&!u.dead&&!u.d2&&!u.flee).length<(S.as?(S.front<CZ+40?(S.lv===0?9:14):(S.lv===0?36:60)*U6):CONFIG.extras*(U6<1?.8:1.15))&&!(S.as&&lord&&lord.dead))spawnExtra()}
  if(!S.as&&!S.tk&&S.fence<CONFIG.fenceHp*.4&&!S.fw){if(herald(P.out?'柵がもちません。急ぎお戻りくだされ':'柵が破られそうです。近くの敵をお討ちくだされ'))S.fw=1}
  if((arT-=dt)<0){arT=rr(7,11);arrowRain(0)}if((oaT-=dt)<0){oaT=rr(6,10);arrowRain(1)}
  if((caT-=dt)<0){caT=rr(9,15);const x=rr(-14,14),z=S.as?S.front-rr(20,45):rr(-66,-34);sfx.far(rr(-.5,.5),.9);later(500,()=>sfx.whiz(rr(-.5,.5)));later(800,()=>{if(mode==='play')explode({x,z},1)})}
  if((dinT-=dt)<0){dinT=rr(.12,.55);const p=rr(-1,1);R()<.55?sfx.clang(p,rr(.03,.1)):R()<.35?sfx.scream(p,rr(.04,.11)):R()<.6?vo(BARK,rr(.08,.24),p,rr(.4,.85),rr(.88,1.12)):sfx.far(p,rr(.05,.16))}}
function stepUnit(u,dt){
  if(u.jo&&!u.dead)return;if(u.s18&&!u.dead)return s18(u,dt);if(u.trip){if(u.trip>T&&!u.dead)u.kn=1;else{u.trip=0;u.kn=0}}if(u.tgt)return stepTgt(u,dt);if(!u.dead&&u.sur)return stepSur(u,dt);if(!u.dead&&u.rn)return stepRun(u,dt);if(!u.dead&&u.big)return bigStep(u,dt);if(!u.dead&&u.hy)return hyStep(u,dt);if(!u.dead&&u.dummy)return stepDummy(u,dt);if(!u.dead&&u.tkg)return stepGunner(u,dt);if(!u.dead&&!u.lord&&act22(u,dt))return;
  if(!u.dead&&!u.mk){const x=u.x,z=u.z,k=slowBy(u,dt);if(k<.99){u.mk=1;stepUnit(u,dt);u.mk=0;if(!u.dead&&!u.cl){u.x=x+(u.x-x)*k;u.z=z+(u.z-z)*k}return}}
  if(!u.dead){if(u.lord){stepLord(u,dt);bump(u,.35);return}if(u.flee){stepFlee(u,dt);bump(u,.35);return}if(u.cl==null)bump(u,u.kind==='cav'?.7:.35)}
  const pan=clamp(u.x/14,-1,1);
  if(u.dead){u.dead+=dt;const r=u.r;ragdoll(r,dt,pan,u.dead);
    if(u.kind==='cav'&&!u.noHorse){if(u.tumble){u.fall=Math.min(1,(u.fall||0)+dt*2.2);u.run*=Math.exp(-dt*1.6);u.z+=u.v*u.run*dt*(1-u.fall*.7);if(u.fall>.6&&!u.dst){u.dst=1;dirt(u.x,gy(u.x,u.z),u.z,16,1.3)}if(u.z>FZ-1.5)u.z=FZ-1.5}
      else{u.rear=Math.max(0,(u.rear||0)-dt*2);u.run=Math.min(1,u.run+dt);const ty=u.side*(u.z>-26?2.3:1.5);u.yaw+=clamp(ty-u.yaw,-dt*2.4,dt*2.4);u.x+=Math.sin(u.yaw)*u.v*.85*dt;u.z=Math.min(FZ-1.4,u.z+Math.cos(u.yaw)*u.v*.85*dt)}u.gp+=dt*u.v*1.02*u.run}
    if(r.on&&!r.nf9){r.nf9=1;if(R()<.72)u.nf=1;if(R()<.42&&!u.lord&&!u.big)u.nw=1}if(u.kind==='foot'&&!r.on)u.yaw+=(r.wy??=rr(-2.2,2.2))*dt;if(u.dead>(S&&S.gen?6:17)&&!u.wz&&!(P.td&&P.td.u===u)){bury(u);u.gone=1}return}
  if(u.kind==='cav'){
    if(u.jp)return jump14(u,dt);jumpTry(u);const line=u.hold?u.line:S&&S.as?1e3:FZ-1.75-(u.boss?.3:0);ram(u,pan);if(u.dead)return;
    if(u.z<line-.01){const k=S&&S.as?1:clamp((u.z+140)/110,0,1);const tx=mix(u.x0,u.tx,k*k*(3-2*k)),px=u.x;u.x+=(tx-u.x)*Math.min(1,dt*1.5)+Math.sin(T*1.4+u.ph)*.35*dt;u.yaw=clamp((u.x-px)/(u.v*dt+1e-4),-.4,.4);u.z=Math.min(line,u.z+u.v*dt*(u.z>line-4?.62:1));u.run=1;u.gp+=dt*u.v*1.02;u.low=clamp((u.z+48)/20,0,1);
      if(R()<dt*(u.z>-60?13:6)){const wet=Math.abs(u.z-rz(u.x))<3;smoke.emit(u.x+rr(-.4,.4),gy(u.x,u.z)+.15,u.z-.7,rr(-.6,.6),wet?rr(2,4):rr(.5,1.5),rr(-1,1),wet?.4:.5,wet?1:1.7,wet?.7:rr(.8,1.7),wet?cW:cD,wet?.6:.34,wet?7:.1,1.2)}
      if(u.z>=line-.01){sfx.wood(pan);if(!u.hold)damageFence(1,u.x);shake=Math.max(shake,u.hold?0:.5);u.t=.5;dirt(u.x,gy(u.x,u.z),u.z+.9,8)}
    }else{for(const o of units)if(o!==u&&!o.dead&&Math.abs(o.z-u.z)<2&&Math.abs(o.x-u.x)<1.05)u.x+=(u.x>=o.x?1:-1)*dt*1.3;if(!u.hold)u.x=clamp(u.x,-9,9);u.yaw*=1-dt*3;u.run*=Math.exp(-dt*6);u.t-=dt;const q=u.t;u.rear=clamp(q>1.05?(1.9-q)*2.2:q*1.4-.4,0,1)*(u.t<1.9?1:0);u.jab=q<.32?Math.sin(clamp(q/.32,0,1)*PI):0;
      if(q<=0){u.t=rr(1.7,2.4);sfx.wood(pan);if(!u.hold){damageFence(u.boss?3:1,u.x);shake=Math.max(shake,.35)}if(distP(u)<(P.out?3:3.9)&&Math.abs(u.x-P.x)<2.6)struck(u,(u.boss?18:9)*(S.hard?1.4:1))}}
  }else if(!u.gun)stepFoot(u,dt,pan);
  else if(u.gq&&u.z>=u.stop){u.run*=Math.exp(-dt*8);u.kn=Math.min(1,(u.kn||0)+dt*2);u.kick=Math.max(0,(u.kick||0)-dt*4);u.aim+=clamp((u.gq.k>0?1:.1)-u.aim,-dt*2,dt*3);turn(u,Math.atan2(P.x-u.x,P.z-u.z)*.5,dt*.5);if(P.out&&distP(u)<4.5){u.gq=null;u.gun=false;u.sword=true;u.kn=0;u.v=4}}
  else{if(P.out&&distP(u)<5.5){u.gun=false;u.sword=true;u.kn=0;u.v=4;return}
    const line=u.gun?u.stop:FZ-1;
    if(u.z<line){const k=clamp((u.z+140)/110,0,1);u.x+=(mix(u.x0,u.tx*(u.gun?1.4:1),k)-u.x)*Math.min(1,dt*.8);u.z+=u.v*dt;u.run=1;u.gp+=dt*u.v*1.9;if(R()<dt*1.5)smoke.emit(u.x,gy(u.x,u.z)+.1,u.z,0,.5,0,.3,.8,.8,cD,.25);if(u.z>=line)u.t=u.gun?2.2:.6}
    else{u.run*=Math.exp(-dt*8);u.t-=dt;u.kick=Math.max(0,(u.kick||0)-dt*4);
      if(u.gun){u.kn=Math.min(1,(u.kn||0)+dt*2);const m=u.mt&&!u.mt.dead?u.mt:null,d=m?Math.atan2(m.x-u.x,m.z-u.z):Math.atan2(P.x-u.x,P.z-u.z);turn(u,d,dt*.5);u.aim=u.t<1.7?Math.min(1,u.aim+dt*2):Math.max(0,u.aim-dt*2);if(u.t<=0&&S.as&&!m&&(distP(u)>62||!P.out)){u.t=1;u.mt=pick(mates,u,40)}else if(u.t<=0&&wx.rain&&R()<.45){u.t=rr(2,3.5);if(distP(u)<40)sfx.fizz()}else if(u.t<=0){u.t=rr(4.5,6.5);u.kick=1;later(1500,()=>{u.mt=R()<.55?pick(R()<.4?allies.filter(a=>!a.flank):mates,u,40):null});V.set(u.x+Math.sin(u.yaw)*1.1,gy(u.x,u.z)+1,u.z+1.1);gunSmoke(V,V2.set(Math.sin(u.yaw),0,Math.cos(u.yaw)),.8);lamp14(V.x,V.y,V.z,170);sfx.far(pan,.8);later(90,()=>{if(mode!=='play')return;if(m){if(R()<.55)fell(m,Math.sin(u.yaw),Math.cos(u.yaw),1);u.mt=null;return}zip14(R()*2-1);{const o=P.out&&cover(u);if(o){sfx.wood(0);smoke.emit(o[0],gy(o[0],o[1])+.8,o[1],0,1,0,.3,.8,.6,cD,.6);return}}if(R()<(P.sp>.7?.12:.36)*(1-smk*.6)*(S.as?.7:1)*(P.cr?.35:1)*clamp(1.35-distP(u)/90,.4,1))bullet(u,S.hard?22:14);else dirt(P.x+rr(-1.5,1.5),P.out?gy(P.x,P.z):1,P.out?P.z-1.5:FZ,3,.4)})}}
      else{u.jab=u.t<.3?Math.sin(clamp(u.t/.3,0,1)*PI):0;if(u.t<=0){u.t=rr(1.4,2);damageFence(1);sfx.wood(pan);if(Math.abs(u.x-P.x)<2)hurt(9)}}}
  }
}
function allyShot(a,p){if(a.dead||a.run>.15)return;a.kick=1;if(!a.bow&&!S.as)smk=Math.min(1,smk+.006);p*=1-smk*.45;
  if(a.bow){a.t=rr(2.6,4.4);const l=units.filter(u=>!u.dead&&!u.flee&&u.z<-9&&u.z>-58);if(l.length){const u=l[R()*l.length|0];arrow(a.x,a.z-.7,1.6,u.x+rr(-.6,.6),Math.min(FZ-3,u.z+(u.run>.5?u.v*2.6:0)),1);sfx.arrows(clamp(a.x/12,-1,1)*.8)}return}
  if(wx.rain&&R()<.4){a.t=rr(2,4);return}a.t=rr(5,8.5);const dx=Math.sin(a.yaw),dz=Math.cos(a.yaw);V.set(a.x+dx*1.25,gy(a.x,a.z)+1.4-(a.kn||0)*.38,a.z+dz*1.25);gunSmoke(V,V2.set(dx,.02,dz),.6);lamp14(V.x,V.y,V.z,150);sfx.far(clamp(a.x/12,-1,1),a.flank?.3:.5);
  if(mode!=='play'||R()>p)return;let b=null,bd=26;for(const u of units){if(u.dead||u.boss||u.flee||u.sh>0||u.z>a.z-3)continue;const d=Math.abs(u.x-a.x)*1.4+Math.abs(u.z-a.z-dz*18)*.5;if(d<bd){bd=d;b=u}}if(b){kill(b,dx,dz*.6,.9);S.score+=20}}

/* ===== 自分 ===== */
/* out=柵の外にいる, blade=刀を持っている, guard=刀で受けている, vault=柵を越える途中 */
const P={out:false,blade:false,guard:false,vault:null,cut:0,lx:0,lz:0,vz:0,sp:0,x:0,z:0,vx:0,yaw:0,pitch:0,ads:0,wantAds:false,bow:false,drawing:false,dr:0,nk:0,ki:100,kiT:0,dn:0,ls:0,lk:0,fz:[],swap:1,kick:0,cur:0,hurtT:9};let shake=0,slow=0,flash=0,wht=0,combo=0,comboT=0,foe=false;
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),distP=u=>Math.hypot(u.x-P.x,u.z-P.z),angP=u=>wrap(Math.atan2(P.x-u.x,P.z-u.z)-P.yaw);
const stick={x:0,y:0},keys={},bombs=[];
function damageFence(n,x=0){if(mode!=='play')return;S.fence=Math.max(0,S.fence-n*(no20()?1:.58)*(S.hard?1.4:lv().fence)*(P.out?.5:1)*(S.day?.65:1)*(S.wl?.075:1));fenceFx.hit(x,S.fence/CONFIG.fenceHp);if(S.fence<=0){if(!S.day&&!S.xm&&!(S.fl>=2))return fallBack();finish(false,S.xm?'城が落ちた':'柵が破られた')}}
function hurt(d){if(mode!=='play'||P.dn||CM||P.air||S.kan||P.vc||P.inv>T||S_('yado'))return;if(P.rsh>0)d*=.35;if(!no20())d*=lv3(.6,.5,.75)*(S_('sen','osa','dai')?.62:1);vibe(d>=8?70:35);d*=(S.gen?.42:S.wl?.45:S.xm==='hata'?S.hf?.55:.75:S.xm==='hime'?.75:1)*lv().hurt*(S.role==='samurai'?.8:1)*(S.gen?1:S.arm||1);if(S.tut)d=Math.min(d,Math.max(0,S.php-40));if(d>=8&&R()<.6)vo('ugu',.6,0,0,rr(.92,1.05));if(P.ride){d*=.7;if(--P.ride.hp<=0)thrown()}if(!S.gen&&d>=8&&R()<CONFIG.wound&&!(P.wA&&P.wL)){const a=!P.wA&&(P.wL||R()<.5);a?P.wA=1:P.wL=1;feed(a?'腕に傷を負った':'足に傷を負った')}P.bd=0;S.php-=d;S.cap=Math.max(45,S.cap-d*.3);morale(-1);P.hurtT=0;shake=Math.max(shake,.8);sfx.hurt();if(S.php<=0&&stand())return;if(S.php<=0){S.php=0;if((S.fallen|0)<lv().up&&!P.vault)return godown();finish(false,'討ち死に')}}
/* 倒れる：1つの隊につき1回だけ、味方が引き起こしてくれる */
function godown(){P.tsu=null;P.bd=0;if(P.ride)thrown();S.fallen=(S.fallen|0)+1;S.nd=(S.nd||0)+1;S.php=1;P.dn=.001;P.drawing=P.guard=P.wantAds=false;P.dr=0;$('bA').className='';sfx.thud(0);sfx.ring();if(muf)muf.frequency.setTargetAtTime(420,ac.currentTime,.05);
  const l=(S.gen?squad:P.out?mates:allies).filter(a=>!a.dead);l.sort((a,b)=>distP(a)-distP(b));const h=P.help=l[0]||mates[0];if(h.dead){h.dead=0;h.r=null}h.helping=1;h.tg=null;if(distP(h)>9){h.x=P.x+rr(-4,4);h.z=P.z+7}pts('')}
function getup(dt){P.dn+=dt;const h=P.help,fx=P.x-Math.sin(P.yaw)*1.05,fz=P.z-Math.cos(P.yaw)*1.05;if(h){if(P.dn>.9){goTo(h,fx,fz,5.5,dt);if(Math.hypot(h.x-fx,h.z-fz)<.3){h.run*=.7;turn(h,Math.atan2(P.x-h.x,P.z-h.z),dt);h.kn=.6}}if(P.dn>1.4&&!P.dsaid){P.dsaid=1;say('しっかりしろ！','味方が引き起こしてくれる',1900)}}
  if(P.dn>3.6){P.dn=0;P.dsaid=0;if(h){h.helping=0;h.kn=0}P.help=null;S.cap=Math.max(S.cap,60);S.php=55;P.ki=70;P.hurtT=1;feed('味方に引き起こされた');for(const u of units)if(!u.dead&&distP(u)<4&&u.kind==='foot')u.stun=1;if(muf)muf.frequency.setTargetAtTime(20000,ac.currentTime,.5)}}
const down=()=>P.dn?Math.min(1,P.dn*2.4)*(1-clamp((P.dn-2.7)/.9,0,1)):0;
const ray=new THREE.Vector3(),org=new THREE.Vector3();
/* 弾の当たり判定：敵の頭・体・馬を球に見立てて、弾の線との距離を調べる */
function trace(dir,pad,t0=.5,ex=0){const hits=[];for(const u of units){if(u.dead)continue;const g=gy(u.x,u.z),k=u.boss?1.12:1,cav=u.kind==='cav',up=u.rear?u.rear*.55:0,bg=u.big?1.33:1,hy=cav?1.7*k+(u.hop||0)+up:.9*bg+(u.hop||0)-(u.kn||0)*.38;let bst=null;
    for(const [y,z,r,p] of [[hy+.68*bg,0,.19*bg,'head'],[hy+.25*bg,0,.34*bg,'body'],...(cav?[[1.2*k+up*.7,0,.55,'horse'],[1.75*k+up*1.3,.95*k,.3,'horse']]:[[.45,0,.3,'body']])]){V.set(u.x-org.x,g+y-org.y,u.z+z-org.z);const t=V.dot(ray.copy(dir));if(t<t0)continue;const d=Math.sqrt(Math.max(0,V.lengthSq()-t*t));if(d<r+ex+Math.max(0,pad*t)&&(!bst||(p==='head'&&d<r*1.1)||d-r<bst.m))bst={u,t,p,m:p==='head'&&d<r*1.1?-9:d-r}}
    if(bst)hits.push(bst)}return hits.sort((a,b)=>a.t-b.t)}
const dir=new THREE.Vector3(),mz=new THREE.Vector3();
const foeNear=()=>units.find(u=>!u.dead&&!u.tgt&&!u.sur&&u.kind==='foot'&&(P.out||u.z>FZ-1)&&distP(u)<2.9);
/* struck：敵の一撃を受ける。刀で受けていて、敵が正面にいれば防げる */
function struck(u,d,heavy){if(mode!=='play'||P.dn||P.tsu||S.kan||P.dis||P.tw||P.yl||S_('kiba'))return;if(P.car)carEnd(0);const just=T-P.gt<(S.mel==='tessen'&&P.blade?.5:.3);if(P.guard&&(P.blade||gunG())&&Math.abs(angP(u))<1.15&&(just||P.ki>0)){
    if(just){S.gd=(S.gd||0)+1;S.mk=(S.mk||0)+1;if(S.mk>=10)ach('mikiri');P.ki=Math.min(100,P.ki+18);u.stun=u.lord?1.9:1.6;if(u.t!=null)u.t=Math.max(u.t,1.6);u.cb22=0;if(R()<.4)dis22(u);u.sw=0;sfx.clang(0,1);sfx.clang(0,.6);shake=.8;slow=Math.max(slow,.12);P.gk=1;V.set(0,0,-.8).applyQuaternion(cam.quaternion).add(cam.position);ck14(34);clash14(1.3);pts('見切った！');ubaS(u,1);return}
    S.gd=(S.gd||0)+1;P.ki-=(heavy?55:u.lord?24:15)*(S.item==='tate'?.3:1)*(!P.blade?1.2:S.mel==='tessen'?.35:1);P.kiT=0;if(S.mel==='tessen'&&P.blade&&(S.tsn=(S.tsn||0)+1)===10)ach('tss');if(heavy)hurt(d*.45);if(P.ki<=0){P.ki=0;P.guard=false;pts('受けきれない')}else if(u.sword&&!heavy&&R()<(u.lord?.4:.22)){clash(u);if(P.tsu)return}if(u.lord){sfx.clang(0,.8);P.gk=1;shake=.6;V.set(0,0,-.8).applyQuaternion(cam.quaternion).add(cam.position);ck14(22);clash14(1);return}sfx.clang(0,.7);shake=Math.max(shake,.5);P.gk=1;V.set(0,0,-.8).applyQuaternion(cam.quaternion).add(cam.position);ck14(18);clash14(.8);if(!(u.cb22>0)){if(u.t!=null)u.t=Math.max(u.t,1.6);u.stun=.9}pts(P.blade?'受けた':'銃で受けた');ubaS(u,0);return}
  P.lx+=clamp(P.x-u.x,-1,1)*2;P.lz+=P.out?clamp(P.z-u.z,-1,1)*2:0;hurt(d)}
/* melee：刀をふる。少し先の敵には踏み込む */
function melee(){if(P.td||tkAuto())return;if(P.grb){P.grb.n++;P.sl=.6;sfx.thud(0);shake=Math.max(shake,.5);vibe(30);return}spUse();if(P.hid)P.amb=T+.7;P.loud=T;const W=mw();P.tired=P.ki<W.ki;P.ki=Math.max(0,P.ki-W.ki);P.kiT=0;if(P.tired)pts('息が切れた');if(!P.tired&&R()<.38)sfx.yell(0,.5,0);P.sl=1;P.cut=((P.cut||0)+1)%3;P.guard=false;sfx.slash();const sl8=slam8();shake=Math.max(shake,.25);
  if(P.blade||S.gen){let b=null,bd=5;for(const u of units)if(!u.dead&&!u.bg&&Math.abs(angP(u))<Math.min(.75,W.arc+.15)&&distP(u)<bd&&(P.out||u.z>FZ-3)){bd=distP(u);b=u}if(b&&P.out&&bd>W.st+.1){const k=Math.min(9,(bd-W.st)*5.5);P.lx+=(b.x-P.x)/bd*k;P.lz+=(b.z-P.z)/bd*k}}
  later(345/W.sp,()=>{let n=0;if(sl8){const L=W.r*.8,x=P.x-Math.sin(P.yaw)*L,z=P.z-Math.cos(P.yaw)*L;dirt(x,gy(x,z),z,18,1.2);sfx.thud(0);sfx.wood(0);shake=Math.max(shake,.75);vibe(40)}const near=W.n>3?units:[...units].sort((a,b)=>distP(a)-distP(b));for(const u of near){if(u.dead||u.bg&&spare21(u,W.r)||n>=(P.tired?1:W.n+(rideCut()?2:0)+(S.sen!=null?4:0)))continue;const cav=u.kind==='cav',d=distP(u);if(d>(W.r+(cav?.4:0)+(sl8?.6:0)+(rideCut()?.95:0)+(S.sen!=null?.35:0))*(P.tired?.8:1)||Math.abs(angP(u))>(P.cut===2&&S.mel==='katana'?.6:(sl8?Math.max(.4,W.arc):W.arc)+(d<1.8?.35:0)+(rideCut()?.45:0)+(S.sen!=null?.3:0))||(!P.out&&u.z<FZ-(P.blade?W.r-.6:1)))continue;V.set(0,0,-1).applyQuaternion(cam.quaternion);sparks(u.x,gy(u.x,u.z)+(cav?1.8:1.3),u.z,12);if(u.kind==='cav'&&!u.boss)u.hp=1;if(S.mel==='nagae'&&d<1.6&&R()<.55)continue;if(sl8&&!u.lord){u.stun=Math.max(u.stun||0,1.9);u.gd=0;if(u.kind==='foot'&&!u.big)u.trip=T+1.9;if(u.sh>0){u.sh=0;sfx.wood(0)}}strike(u,'cut',V2.set(V.x*.7+(P.cut===1?.5:-.5)*Math.cos(P.yaw),0,V.z*.7));n++}
    for(const l of P.out?[mates]:[allies])for(const m of l){if(dz21||m.dead||m.helping||m.vip||m.umb||distP(m)>(P.ride?2.3:2.05)*W.r/2.8||Math.abs(angP(m))>(P.cut===2&&S.mel==='katana'?.35:W.arc*.57))continue;V.set(0,0,-1).applyQuaternion(cam.quaternion);fell(m,V.x*.7,V.z*.7,.9);sfx.thud(0);morale(-5);S.score=Math.max(0,S.score-200);S.ff=(S.ff||0)+1;pts('-200');feed('味方を斬ってしまった！');shake=Math.max(shake,.4);break}
    if(!n&&S.gt&&S.gt[S.gi]&&P.z<S.gt[S.gi].z+Math.max(3.2,W.r)&&Math.abs(P.x)<4&&Math.cos(P.yaw)>.4){gateHit(W.fence*(S.shp||1));shake=Math.max(shake,.6)}
    if(!n&&S.tk&&S.fence>0&&P.z<TZ+3.4&&Math.cos(P.yaw)>.4){tkFence(W.fence,P.x);shake=Math.max(shake,.6)}
    if(n){sfx.clang(0,.45);sfx.scream(0,.35);shake=.7;slow=Math.max(slow,.07);if(rideCut()){pts('馬上から斬り下ろした！');shake=1;sfx.thud(0)}else if(n>3){pts(n+'人をなぎ倒した！');shake=1}if(sl8)pts('たたきつけた！');S.cap=Math.min(CONFIG.playerHp,S.cap+1.5*n);S.php=Math.min(S.cap,S.php+5*n)}})}
function setBlade(v){if(S&&S.xm==='duel'&&!v)return pts('刀だけの勝負だ');if(S_('kiba','haya')&&!v)return;if(v&&S_('yabu','mato'))return pts(S.xm==='yabu'?'弓だけで射る':'鉄砲だけで撃つ');if(S&&S.gen){if(v&&!(P.sl>.3)&&!P.dn&&!CM&&!P.air)melee();return}if(P.blade===v)return;P.blade=v;P.drawing=false;P.dr=0;P.guard=false;P.wantAds=false;P.swap=v?P.swap:0;hiss('bandpass',v?2500:900,v?6000:500,.22,.35,.1,0,0,5);labels()}
/* 鉄砲と弓を持ち替える */
function setBow(v){if(S&&S.gen){if(mode!=='play'||P.air)return;P.mg=P.mg?0:1;P.rel=0;P.swap=0;P.trig=false;sfx.click();labels();return}if(mode!=='play'||P.vault||P.dn)return;if(S&&S.xm==='duel')return pts('刀だけの勝負だ');if(S_('yabu','kiba','haya')||v&&S_('mato'))return;if(P.blade)setBlade(false);if(P.bow!==v){P.bow=v;P.drawing=false;P.dr=0;P.nk=.3;P.swap=0;sfx.wood(0)}labels()}
/* 矢を放つ。引いた長さで速さと威力が変わる */
function loose(){P.trig=false;if(!P.drawing)return;P.drawing=false;const pw=P.dr;P.dr=0;if(mode!=='play'||pw<.25)return;S.ya--;S.fired++;P.nk=CONFIG.bowNock;P.kick=.35;sfx.bow();cam.updateMatrixWorld(true);cam.getWorldDirection(dir);
  const v=mix(24,62,pw),d=Math.min(P.fd||25,60),sp=mix(.02,.003,pw)*(P.trem?3:1)*(P.wA?2.4:1);dir.y+=4.9*d/(v*v)+rr(-sp,sp);dir.x+=rr(-sp,sp);dir.normalize();V.set(.05,-.06,-.5).applyQuaternion(cam.quaternion).add(cam.position);
  bolts.push({x:V.x,y:V.y,z:V.z,vx:dir.x*v,vy:dir.y*v,vz:dir.z*v,pw,d:0})}
/* 弾込めの1手順：火薬、弾、棒 */
const LS=['火薬を入れる','弾を入れる','棒で突く'];
function loadStep(){if(S&&S.gen)return genReload();if(mode!=='play'||P.blade||P.bow||P.dn||!S.man||!S.guns.some(g=>g>0))return;const st=S.quick?[1,2]:[0,1,2],k=st[P.ls];P.lk=1;k===0?sfx.powder():k===1?sfx.click():(sfx.ram(),later(130,sfx.ram));
  if(++P.ls>=st.length){P.ls=0;let b=-1;S.guns.forEach((g,i)=>{if(g>0&&(b<0||g<S.guns[b]))b=i});S.guns[b]=0;pts('弾込めよし');sfx.click()}loadUi()}
function loadUi(){const on=S&&!S.gen&&S.man&&!P.blade&&!P.bow&&!P.dn&&$('aid').hidden&&S.guns.some(g=>g>0),e=$('ld2');if(e.hidden===on)e.hidden=!on;if(!on){return}const st=S.quick?[1,2]:[0,1,2],k=P.ls+'|'+st.length;if(e.dataset.k!==k){e.dataset.k=k;$('lt').textContent=(S.quick&&P.ls===0?'早合を入れる':LS[st[P.ls]]);$('ln').textContent=(touch?'下へなぞる ':'R を押す ')+(P.ls+1)+'/'+st.length}}
function yari(){if(S&&S.gen)return mortar();if(mode!=='play'||S.tk||S.tut||P.dn||P.yariW>0)return;const l=mates.filter(a=>!a.dead&&!a.helping).sort((a,b)=>a.x-b.x).slice(0,24),n=l.length;if(!n)return;P.yari=CONFIG.yari;P.yariW=CONFIG.yari+14;const cx=S.as&&P.out?P.x:0,z=S.as?(P.out?P.z:-6)-4:P.out?clamp(P.z-3,-16,-8):-9;
  l.forEach((a,i)=>{a.wall=i;a.wx=cx+(i-(n-1)/2)*.95;a.wz=z+(i%2)*1.1;a.s0??=a.sword;a.sword=false;a.tg=null});say('槍ぶすま！','槍を並べて馬を止める',1300);sfx.cry(.22);sfx.wood(0)}
function unwall(){for(const a of mates){if(a.wall==null)continue;a.wall=null;a.sword=a.s0}P.yari=0}
/* 号令：構え→放て。総攻めでは「かかれ」 */
function order(){if(S&&S.gen)return rocket();if(mode!=='play'||P.dn)return;
  if(S.as){if(P.chgW>0)return;P.chg=7;P.chgW=25;morale(8);say('かかれ！','',900);sfx.cry(.28);sfx.taiko();return}
  if(!S.hold){S.hold=true;S.holdT=0;say('構え','',800);sfx.cry(.07);hud();return}
  S.hold=false;if(S.gauge>=CONFIG.volleyKills)return volley();
  const h=Math.min(1,S.holdT/3),l=allies.filter(a=>!a.dead&&!a.bow&&a.run<.15&&a.t<=.1);if(!l.length)return pts('まだ弾込め中');say('放て！','',800);sfx.cry(.14);shake=Math.max(shake,.6);const s0=S.kills;for(const a of l)later(120+R()*230,()=>{if(mode==='play')allyShot(a,S.ally+.07+.09*h)});feed(l.length+'丁で一斉に撃つ');later(420,bank);hud()}
/* 一斉に撃つと、白い煙がたまって前が見えなくなる。風が流す */
function bank(){smk=Math.min(1,smk+.5);for(let i=0;i<24;i++)smoke.emit(rr(-13,13),rr(.6,1.8),FZ-rr(1.5,6),0,.12,-.4,rr(2,3.4),.9,rr(4,7)/(1+wind*.5),cS,.55,0,.2)}
/* 鍔迫り合い：「斬る」を連打して押し勝つ */
function clash(u){clash14(1);if(S.gen||S.tut||P.tsu||P.dn||P.ride||!P.out||mode!=='play'||T<(P.tsT||0))return;P.tsu={u,v:.5,t:0};$('ts').firstChild.data=`「${mw().v}」を連打！`;$('ts').classList.remove('now');P.guard=false;P.sl=0;pts('');sfx.clang(0,.9)}
function stepClash(dt){const c=P.tsu,u=c.u;c.t+=dt;tsuCue(c,dt);if(u.dead||mode!=='play')return P.tsu=null;u.stun=Math.max(u.stun||0,.2);u.sw=0;P.yaw=wrap(P.yaw-angP(u)*-1*Math.min(1,dt*8));P.pitch*=1-Math.min(1,dt*5);const d=distP(u)||1,k=(1.2-d)/d*Math.min(1,dt*10);u.x+=(u.x-P.x)*k;u.z+=(u.z-P.z)*k;turn(u,Math.atan2(P.x-u.x,P.z-u.z),dt);
  c.v-=dt*(u.lord&&!u.champ?.36:.26)*(S.hard?1.25:1);if(R()<dt*12){V.set(0,-.05,-.62).applyQuaternion(cam.quaternion).add(cam.position);sparks(V.x,V.y,V.z,2)}if(!calm)shake=Math.max(shake,.28);
  if(c.v>=1){P.tsu=null;S.pw=(S.pw||0)+1;if(S.pw>=3)ach('push');P.tsT=T+6;u.stun=2.2;u.pos=0;P.ki=Math.min(100,P.ki+30);sfx.clang(0,1);sfx.slash();pts('押し勝った！　今だ');shake=.8}
  else if(c.v<=0){P.tsu=null;P.tsT=T+6;u.stun=.1;P.lx=(P.x-u.x)/d*7;P.lz=(P.z-u.z)/d*7;P.ki=Math.max(0,P.ki-30);pts('押し負けた');hurt(12)}else if(c.t>6){P.tsu=null;P.tsT=T+6}}
/* 手当て：止まって布を巻く */
function heal(){if(mode!=='play'||P.dn||P.bd||!(P.wA||P.wL))return;P.bd=.001;hiss('bandpass',1800,900,.5,.25,0,0,0,2)}
function canVault(){if(S_('fune'))return !P.leap&&S.bi<BZ.length-1&&P.z<BZ[S.bi]-2.6;return !(S&&(S.tk||S.gen||S.xm))&&!P.vault&&(!P.out||P.z>FZ-3.6)}
function vault(){P.cr=0;if(S&&S.gen)return airGo();if(mode!=='play'||P.vault||P.dn||P.tsu)return;if(S_('haya'))return hop1();if(S_('kiba'))return;if(S_('fune'))return leap();if(P.ride||horseNear())return mount();if(!canVault())return pts('柵の近くで押す');P.vault={t:0,z0:P.z,z1:P.out?FZ+1.05:FZ-1.5,h:0};P.guard=false;sfx.wood(0);if(!P.out){setBlade(true);sfx.cry(.16);feed('柵を越えて斬り込む')}}
function labels(){if(S&&S.gen){$('bF').textContent=P.air?'機関砲':'撃つ';$('bA').textContent=P.air?'加速':'狙う';$('bK').innerHTML='銃剣';$('bW').innerHTML=(P.mg?'小銃':'機関銃');$('bow').hidden=true;return}const n=P.blade||P.nf;$('bF').textContent=n?mw().v:P.bow?'引く':'撃つ';$('bA').textContent=S&&S.tk&&P.ride?'伏せる':P.blade||gunG()?'受ける':'狙う';$('bA').className='';$('bK').innerHTML=P.blade?(P.bow?'弓に':'銃に')+'<br>替える':mw().t+'に<br>替える';$('bW').innerHTML=(P.bow?'銃に':'弓に')+'<br>替える';$('bow').hidden=!P.bow||P.blade;$('bJ').innerHTML=S_('haya')?'跳ぶ':S_('fune')?'飛び<br>移る':P.ride?'馬を<br>降りる':horseNear()?'馬に<br>乗る':P.out?'柵に<br>戻る':'柵を<br>越える';$('ammo').style.visibility=P.blade||P.bow?'hidden':''}
let ozN=0;
function shoot(){if(P.td||S&&mode==='play'&&!P.blade&&tkAuto())return;
  if(CM||S&&(S.kan||S_('haya','yado')))return;if(S_('kiba'))return mode==='play'?joust():0;if(S&&S.gen){P.trig=mode==='play';return}
  if(P.car){carEnd(0);return}
  if(mode==='play'&&P.tsu){P.tsu.v+=.085;P.gk=1;clash14(1);ck14(12);sfx.clang(0,.45);return}
  if(P.bd)return;
  if(mode!=='play'||P.sl>.3||P.vault||P.dn)return;if(P.blade||foeNear())return melee();if(P.bow){if(S.ya<=0)return pts('矢がない');P.drawing=true;return}if(P.swap<.8)return;if(S.guns[P.cur]>0){const n=S.guns.findIndex(g=>g<=0);sfx.click();if(n<0)pts('弾込め中');return}
  if(R()<(S.tut?0:wx.rain?CONFIG.misfireRain:CONFIG.misfire)*(S.dry?.5:1)*(S.day&&S.day.mod==='shike'?3:1)*(S.lv===0?.5:1)){sfx.click();sfx.fizz();S.guns[P.cur]=1.3;P.fz[P.cur]=1;mz.set(.03,.05,-.03);gun.localToWorld(mz);for(let i=0;i<4;i++)smoke.emit(mz.x,mz.y,mz.z,rr(-.1,.1),.4,0,.03,.12,.8,cS,.6);pts(wx.rain?'火縄が消えた！':'不発だ！');later(200,()=>{P.next=true});return}
  P.fz[P.cur]=0;S.guns[P.cur]=S.reload;S.fired++;if(!P.out)smk=Math.min(1,smk+.05);sfx.shot();P.loud=T;P.kick=gw().kick;shake=Math.max(shake,.55);flash=1;
  cam.updateMatrixWorld(true);cam.getWorldDirection(dir);org.copy(cam.position);const G=gw(),sp=G.sp*mix(.017,.0018,P.ads)*(touch?.6:1)*(P.wA?2.4:1)*(P.ride?2:1);dir.x+=rr(-sp,sp);dir.y+=rr(-sp,sp);dir.normalize();{const q=trace(dir,touch?.0085:.0035);dropT(dir,q.length?q[0].t:Math.min(120,org.y/Math.max(.004,-dir.y)))}
  mz.set(0,0,-1.03);gun.localToWorld(mz);gunSmoke(mz,dir,1.15);flashL.position.copy(mz);
  const h=S.gen||S.tut?trace(dir,touch?.0085:.0035):thruF(trace(dir,touch?.0085:.0035),dir);vibe(25);if(!S.gen)flagShot(dir);if(!S.tut)crowdShot(h.length?h[0].t:170);
  if(!h.length){const t=org.y/Math.max(.004,-dir.y);if(t<160){V.copy(org).addScaledVector(dir,t);dirt(V.x,gy(V.x,V.z),V.z,10,1)}}
  else{S.ok++;h.slice(0,1+S.pierce+G.pc).forEach(q=>strike(q.u,q.p,dir))}
  if(G.blast){const t=h.length?h[0].t:Math.min(90,org.y/Math.max(.004,-dir.y)),x=org.x+dir.x*t,z=org.z+dir.z*t;if(t>3)later(t*3,()=>{if(mode==='play'){ozN=1;explode({x,z},0,G.blast);ozN=0}});sfx.boom()}
  P.pitch+=mix(.03,.018,P.ads);P.yaw+=rr(-.006,.006);
  later(260,()=>{P.next=true});
}
function strike(u,p,d,w){if(u.hd22&&p!=='cut'&&!u.dead&&R()<.8){sfx.wood(pan3(u.x));smoke.emit(u.x,gy(u.x,u.z)+.8,u.z,0,1,0,.3,.7,.5,cWd,.7);return pts('物かげに隠れている')}if(S_('naka')&&u.rc!=null&&u.rc!==P.rc&&!nkOpen(u.rc,P.rc))return;vibe(18);if(u.tgt)return tgtHit(u,d);if(u.sur)mercy(u);sfx.hit();if(S.uw)S.uw[p==='cut'?'c':w?'b':'g']++;if(u.lord)return hitLord(u,p,w,p==='cut');const head=p==='head';if(u.sh>0&&!S.gen&&!head&&p!=='cut'&&!pierceSh(u,w)){u.sh--;sfx.wood(0);smoke.emit(u.x,gy(u.x,u.z)+1,u.z+.6,0,1,1,.2,.8,.5,cWd,.7);pts(u.sh?'盾に防がれた。頭をねらえ':'盾を割った！');return}
  const W=mw(),hv=p==='cut'&&(W.brk>2||slam8());KS={k:p==='cut'?slam8()?'slam':/yari|nagae|jumonji/.test(S.mel)?'thrust':S.mel==='kanabo'?'kana':S.mel==='tessen'?'tap':'slash':w?w.k8||(w.sp?'thrust':'bow'):'gun',head,cut:P.cut};if(u.wl8&&p==='cut'&&u.sh>0&&!hv&&Math.cos(Math.atan2(P.x-u.x,P.z-u.z)-u.yaw)>.35){u.sh--;sfx.wood(0);sfx.clang(0,.4);return pts('盾に防がれた。横へ回れ')}let dm=p==='cut'?(u.stun>0||u.sw>.6?2:1)*W.dm*(S.shp||1)*(P.amb>T?3:1):2;if(p==='cut'&&P.amb>T)pts('不意打ち！');if(p==='cut'&&spCut(u))return;if(u.boss&&!head)dm=1;if(w){dm=(head?(u.kind==='foot'&&!u.elite?2.4:1.6):u.kind==='cav'?.5:u.elite?1:2)*(w.pw>.9?1:w.pw>.55?.8:.4)*(w.d>CONFIG.bowRange?.5:1)}else if(u.elite){if(p==='cut'){if(!hv&&!(u.stun>0)&&!(u.sw>0)&&R()<.3){sfx.clang(0,.7);sparks((u.x+P.x)/2,gy(u.x,u.z)+1.35,(u.z+P.z)/2,14);pts('旗本に受けられた');u.t=Math.min(u.t,.35);return}dm=(u.stun>.6?2:1)*(hv?3:1)}else dm=head||gw().pc?3:2}if(p==='cut'&&!hv&&u.kind==='foot'&&!u.elite&&!(u.stun>0)&&!(u.sw>0)&&!S.gen&&R()<blk22(u)){sfx.clang(0,.6);sparks((u.x+P.x)/2,gy(u.x,u.z)+1.35,(u.z+P.z)/2,12);pts('受けられた');u.t=Math.min(u.t,.4);par22(u);return}if(p==='cut'&&(S.gen||S.role==='samurai'))dm*=2;if(p==='cut'&&rideCut())dm*=2;if(w&&w.sp)dm*=2.6;if(w&&w.k8){dm*=w.k8==='sh'?.55:.75;u.stun=Math.max(u.stun||0,w.k8==='sh'?.9:2);if(w.k8==='is'&&u.kind==='foot'&&!u.big&&!u.elite)u.trip=T+1.7}if(w&&S.role==='yumi')dm*=u.kind==='cav'?2:1.4;u.hp=Math.round((u.hp-dm)*100)/100;const kd=u.hp<=0;hitmark(kd);hit14(u,p,d);if(p==='cut'){u.stun=.5;if(u.hp>0&&u.kind==='foot'&&!S.gen&&S.mel!=='katana'){if(S.mel==='jumonji')u.stun=Math.max(u.stun,1.1);const q=S.mel==='naginata'?.4:.9;u.x-=Math.sin(P.yaw)*q;u.z-=Math.cos(P.yaw)*q}}
  if(!kd){if(u.boss){pts('大将 あと'+Math.ceil(u.hp));u.t=Math.max(u.t,.8)}else{if(!u.lame&&!u.elite&&!u.big&&!u.tai){u.lame=1;u.v*=.68}pts(u.big?'大男 あと'+Math.ceil(u.hp):u.elite?'旗本 あと'+Math.ceil(u.hp):u.kind==='cav'?'鎧で浅い。もう一本':'浅い')}return}
  morale(.8);if(p==='cut'&&S.ya<S.maxYa&&R()<.4)S.ya++;
  if(u.big||u.tai)won8(u);kill(u,d.x,d.z,S.gen?(head?1.9:1.6):p==='cut'?W.pow:head?1.1:1);comboT=4;combo++;scare(u);rage14(u);if(combo>2)flinch();const near=u.z>-18&&!P.out,pt=(u.boss?1000:u.kind==='foot'?80:100)+(head?50:0)+(near?50:0)+(combo>1?Math.min(combo-1,8)*20:0);S.score+=pt;S.kills++;S.gauge=Math.min(CONFIG.volleyKills,S.gauge+1);
  pts('+'+pt+(combo>1?`　${combo}${S.gen?'人連続撃破':'連続'}`:''));feed(p==='cut'?W.f:w&&w.k8&&!u.boss?(w.k8==='sh'?'手裏剣で倒した':'石で倒した'):u.big?'大男を倒した！':w&&!u.boss?(head?'矢で頭を射抜いた':'矢で射倒した'):u.boss?'大将を討ち取った':head?'兜を撃ち抜いた':u.kind==='foot'?'足軽を倒した':p==='horse'?'馬から落とした':'騎馬武者を倒した');u.byP=1;if(u.boss){if(!S.gen&&!S.xm)zuk(bossN());slow=1.4;sfx.boom();if(!S.gen)allRout()}}
function bomb(){if(S_('kiba','haya','yado','kan'))return;if(S&&S.xm==='duel')return;P.loud=T;if(P.air)return mode==='play'&&!CM?airBomb():0;if(mode!=='play'||P.dn||S.bombs<=0)return;S.bombs--;cam.getWorldDirection(dir);const m=new THREE.Mesh(Sp(.09,14,10),bombMat);m.position.copy(cam.position).addScaledVector(dir,.5);scene.add(m);bombs.push({m,v:dir.clone().multiplyScalar(17).add(V.set(0,5.5,0)),t:0});hiss('bandpass',900,500,.2,.5);hud()}
const bombMat=std({color:'#4b2c1a',roughness:.7});
function explode(p,own,rad=6.5){sfx.boom();const g=gy(p.x,p.z),d=Math.hypot(p.x-P.x,p.z-P.z)+1;shake=Math.max(shake,clamp(22/d,.35,1.6));boomL.position.set(p.x,g+1.5,p.z);boomL.intensity=2600;
  for(let i=0;i<(rad>8?22:14);i++)fire.emit(p.x,g+.6,p.z,rr(-6,6),rr(1,8),rr(-6,6),rr(1,2.4),4,rr(.15,.42),i%2?cF:cF2,1,0,3);for(let i=0;i<26;i++)fire.emit(p.x,g+.3,p.z,rr(-12,12),rr(4,16),rr(-12,12),.1,0,rr(.4,1.1),cF2,1,12,.6);
  for(let i=0;i<22;i++)smoke.emit(p.x+rr(-1,1),g+rr(.2,1.5),p.z+rr(-1,1),rr(-4,4),rr(1,5),rr(-4,4),rr(.9,2),1.7,rr(1.5,4),i%3?cBk:cD,.7,-.2,1.7);dirt(p.x,g,p.z,30,2.6);
  if(P.out&&Math.hypot(P.x-p.x,P.z-p.z)<4)hurt(24);
  let n=0;for(const u of units)if(!u.dead){const q=Math.hypot(u.x-p.x,u.z-p.z);if(q<rad){if(u.lord){if(shielded(u))continue;wake(u);u.hp-=S.gen?26:4;if(u.hp<=0)lordDead(u);continue}if(u.boss||u.elite||u.big){u.hp-=u.big?4:2;if(u.hp>0)continue}n++;u.hp=0;kill(u,(u.x-p.x)/(q+.5),(u.z-p.z)/(q+.5),1.7);if(!own){S.score+=u.boss?1000:100;S.kills++}}}if(S.gt&&S.gt[S.gi]&&Math.abs(p.z-S.gt[S.gi].z)<6.5&&Math.abs(p.x)<9)gateHit(own?6:30);if(own)return;if(S.uw)S.uw.g++;if(S.tk&&S.fence>0&&Math.abs(p.z-TZ)<6)tkFence(24,p.x);if(n&&!own){if(n>=5&&!S.gen&&!ozN)ach('bomb');if(S.gen){combo+=n;comboT=4;S.gauge=Math.min(CONFIG.volleyKills,S.gauge+n*.25);if(P.air&&(S.air=(S.air||0)+n)>=100)ach('air')}hitmark(true);feed(n+'人を吹き飛ばした');pts('+'+n*100)}}
function volley(){if(mode!=='play'||S.gauge<CONFIG.volleyKills)return;S.gauge=0;volCut();say('放て！','',900);sfx.cry(.15);
  allies.forEach((a,i)=>later(250+R()*350,()=>{if(mode==='play')allyShot(a,0)}));later(480,()=>{if(mode!=='play')return;shake=1.1;wht=.35;sfx.boom();bank();const l=units.filter(u=>!u.dead&&u.z>-85).sort((a,b)=>b.z-a.z).slice(0,9);let n=0;for(const u of l){if(u.lord){if(shielded(u))continue;wake(u);u.hp-=S.gen?26:4;if(u.hp<=0)lordDead(u);continue}if(u.boss||u.elite||u.big){u.hp-=u.big?4:2;if(u.hp>0)continue}kill(u,rr(-.3,.3),-1,1.1);n++;S.kills++;S.score+=u.boss?1000:100}if(n)feed('一斉射撃で'+n+'人')});hud()}

/* ===== 画面の表示 ===== */
/* 前と同じ文字なら書きかえない */
const seth=(e,h)=>{if(e._h===h)return;e._h=h;e.innerHTML=h};
let hmT=0,ptT=0,sayT;const feeds=[];
function hitmark(k){hmT=.28;$('hm').setAttribute('class',k?'k':'')}
function pts(s){const e=$('pts');e.textContent=s;e.className=/^(大ぶりが来る|矢だ！)/.test(s)?'dg':'';ptT=1.1}
function feed(s){if(S&&S.gen&&GLINE.has(s))return;speak(s);feeds.unshift({s,t:4});feeds.length=Math.min(2,feeds.length);$('feed').innerHTML=feeds.map(f=>`<div>${f.s}</div>`).join('')}
function say(a,b,ms=2600){speak(LINES[a]?a:b);const m=$('msg');m.textContent=a;if(b){const s=document.createElement('small');s.textContent=b;m.append(s)}m.className=a.length>5?'on lg':'on';clearTimeout(sayT);sayT=setTimeout(()=>m.className='',ms)}
let hudKey='';function hud(){if(!S)return;const left=S.left+units.filter(alive).length,k=[S.score,S.wave,left,Math.ceil(S.php),S.fence,S.bombs,S.gauge,S.hold,S.as&&Math.ceil(P.chgW||0),S.as&&Math.round(P.z/2)+'/'+S.camp+aidesLeft(),S.cap|0,S.ya,S.men,S.g2,S.xm&&xHud(),S.shi&&shiHud()].join();if(k===hudKey)return;hudKey=k;$('sc').textContent=S.score.toLocaleString();$('wv').textContent=S.shi?shiHud():S.tut?'練習':S.gen?`撃破 ${S.kills}人　${S.g2?(S.camp?(aidesLeft()?'側近 '+aidesLeft():'勝頼を討て'):'本陣へ '+Math.round(Math.hypot(P.x,P.z-CZ))+'m'):'あと'+Math.max(0,S.goal-S.kills)}`:S.xm?xHud():S.tk?S.fence>0?`兵${S.men}　柵${Math.max(0,Math.round(P.z-TZ))}m`:'大久保を討て':S.as?`総攻め　${S.camp?(aidesLeft()?'側近 あと'+aidesLeft()+'人':'勝頼を討て'):'本陣まで'+Math.max(0,Math.round(Math.hypot(P.x,P.z-CZ)))+'m'}`:`${S.one?'':S.wave+1+'番隊　'}残り${left}　${wx.t}`;$('yn').textContent=S.ya;$('pb').style.setProperty('--cap',S.cap+'%');$('pb').firstChild.style.width=S.php/CONFIG.playerHp*100+'%';$('fb').firstChild.style.width=S.fence/(S.tk?S.fmax:CONFIG.fenceHp)*100+'%';
  $('bG').innerHTML=(S.gen?'手榴弾':'焙烙')+'<br>'+S.bombs;$('bG').disabled=!S.bombs;const r=S.gauge>=CONFIG.volleyKills;if(S.gen){$('bV').innerHTML='無反<br>動砲'+(r?'':'<br>'+Math.floor(S.gauge)+'/10');$('bV').className=r?'go':'';$('bV').disabled=!r}else if(S.as){const c=Math.ceil(P.chgW||0);$('bV').innerHTML='かかれ'+(c?'<br>'+c:'');$('bV').className=c?'':'go';$('bV').disabled=c>0}else{$('bV').innerHTML=S.hold?(r?'総撃ち':'放て'):'構え<br>'+(r?'◎':S.gauge+'/'+CONFIG.volleyKills);$('bV').className=S.hold||r?'go':'';$('bV').disabled=false}}
function show(id){$('cmd').hidden=true;for(const i of ['title','dress','tenka','castle','guide','jin','ban','rep','ichi','modes','tale','forge','zukan','sets','how','hlp','up','paused','end','achs','tabi','loot'])$(i).hidden=i!==id;$('hud').hidden=!!id;if(id&&document.pointerLockElement)document.exitPointerLock()}

/* ===== 進行 ===== */
/* 支度の画面で選んだものから、新しい戦を始める */
const SET=Object.assign({lv:best?1:0,role:'teppo',mel:'katana',gun:'hinawa',item:'none'},store.get('set',{}));if(!MEL[SET.mel])SET.mel='katana';if(!GUN[SET.gun])SET.gun='hinawa';
const mw=()=>S&&!S.gen&&MEL[S.mel]||MEL.katana,gw=()=>S&&GUN[S.gun]||GUN.hinawa;let kind='main';
function start(k=kind,o={}){opN=0;const xm=k==='chase'||k==='rear'||k==='duel'||X2[k]?k:'',as=k==='boss'||k==='tk'||k==='gen'||!!xm,day=k==='day'?today():null,role=o.role?o.role:k==='shi'?'teppo':k==='gen'?'':xm==='duel'?'':k==='tk'||xm==='chase'?'kiba':day?day.role:k==='tut'?'':SET.role,l=day||k==='tut'?1:SET.lv,tp=role==='teppo',fix=k==='tut'||k==='gen',mel=fix?'katana':day?day.mel:SET.mel,gn=fix||k==='shi'?'hinawa':day?day.gun:SET.gun;
  S={kind:k,mel,gun:gn,wave:as?5:0,lv:l,role,day,tk:k==='tk',gen:k==='gen',tut:k==='tut'?1:0,men:l===0?170:130,mor:50,cap:100,ya:0,maxYa:CONFIG.arrows+(role==='yumi'?16:0),man:k==='tut'?true:man,quick:as,dry:as,score:0,php:CONFIG.playerHp,fence:CONFIG.fenceHp,guns:Array(CONFIG.guns+(tp?1:0)).fill(0),reload:CONFIG.reload*(as?.75:1)*(tp?.8:1)*GUN[gn].rel,pierce:0,maxBomb:CONFIG.bombs+(as?2:0),bombs:0,ally:.1,gauge:0,kills:0,ok:0,fired:0,hard:l===2,xm,nt:k==='night'||k==='yado'?1:0,fl:0,item:k==='gen'||k==='tut'||k==='tk'?'none':day?'none':SET.item,...o};if(k==='shi'){S.shi=1;S.ph=o.ph||0;S.maxBomb=0}if(xm)S.fame=0;forgeIn();castIn();shot=null;$('fw').hidden=false}
/* 日付から、その日だけの合戦を決める。同じ日なら誰が遊んでも同じ */
function today(){const t=new Date(),d=t.getFullYear()*1e4+(t.getMonth()+1)*100+t.getDate();let q=d*2654435761>>>0;const n=m=>{q^=q<<13;q>>>=0;q^=q>>>17;q^=q<<5;q>>>=0;return q%m};for(let i=0;i<5;i++)n(9);const a=n(2),b=a+1+n(2),c=b+1+n(4-b),wx=[0,1,2,3,4,5];for(let i=5;i>0;i--){const j=n(i+1);[wx[i],wx[j]]=[wx[j],wx[i]]}
  return{d,ord:[a,b,c],wx:wx.slice(0,3),mod:MODS[n(MODS.length)].id,role:Object.keys(ROLES)[n(4)],mel:Object.keys(MEL)[n(4)],gun:Object.keys(GUN)[n(3)]}}
function open(k){kind=k;$('jnb').hidden=!jinOk(k);const day=k==='day'?today():null,tk=k==='tk';$('kt').textContent=MO[k].t;
  $('kd').innerHTML=day?`${String(day.d).slice(4,6)*1}月${String(day.d).slice(6)*1}日だけの合戦です。三つの隊から柵を守ります。<br><b>${MODS.find(m=>m.id===day.mod).t}</b>：${MODS.find(m=>m.id===day.mod).d}<br><b>役目</b>：${ROLES[day.role].t}<br><b>武器</b>：${MEL[day.mel].t}と${GUN[day.gun].t}<br><b>天気</b>：${day.wx.map(i=>WX[i].t).join('、')}${(b=>b.d===day.d?`<br>今日の最高 ${b.s.toLocaleString()}点`:'')(store.get('day',{}))}`
    :tk?'騎馬で駆けて、織田・徳川軍の馬防柵を打ち破ります。<br><b>「構え」の声</b>が聞こえたら、「伏せる」を押し続けるか、盾や岩の後ろへ。柵は刀と焙烙玉で壊せます。':k==='gen'?'現代の日本の兵士が、小銃を持ったまま1575年の長篠に飛ばされました。押し寄せる武田の大軍を倒し、本陣の武田勝頼を倒してください。':MO[k].h||'';
  $('kd').hidden=!$('kd').innerHTML;setUi();hl();mode='how';show('how')}
/* 支度：1行に1つ。左右の矢印か、まん中を押して選ぶ */
const boxId=()=>kind==='set'?'sets2':kind==='dress'?'dress2':'sup';
const ROWS=()=>{if(kind==='set')return SETROWS();if(kind==='dress')return DROWS();const day=kind==='day',tk=kind==='tk'||kind==='chase',gen=kind==='gen',yb=kind==='yabu',mt=kind==='mato',du=kind==='duel';return[...(X2[kind]&&X2[kind].xr?X2[kind].xr():[]),
  !day&&{k:'lv',h:'難しさ',o:LV.map((l,i)=>[i,l.t,['傷が浅く、3回まで助け起こされる','標準の強さ','敵が強く、攻撃も重い'][i]]),v:SET.lv,set:v=>SET.lv=v},
  !day&&!tk&&!gen&&!du&&!yb&&!mt&&{k:'role',h:'役目',o:Object.entries(ROLES).map(([k,q])=>[k,q.t,q.d]),v:SET.role,set:v=>SET.role=v},
  !day&&!gen&&!yb&&!mt&&{k:'mel',h:'近くの武器',o:Object.entries(MEL).map(([k,q])=>[k,q.t,q.d]),v:SET.mel,set:v=>SET.mel=v},
  !day&&!gen&&!du&&!yb&&{k:'gun',h:'鉄砲',o:Object.entries(GUN).map(([k,q])=>[k,q.t,q.d]),v:SET.gun,set:v=>SET.gun=v},
  !gen&&!tk&&!yb&&!mt&&{k:'item',h:'そなえ',o:Object.entries(ITEMS).map(([k,q])=>[k,q.t,q.d]),v:SET.item,set:v=>SET.item=v},
  !gen&&!day&&{k:'sea',h:'季節',o:Object.entries(SEAS).map(([k,q])=>[k,q[0],q[1]]),v:SET.sea||'natsu',set:v=>{SET.sea=v;season(v==='auto'?'natsu':v)}},
  !gen&&!du&&!yb&&{k:'man',h:'弾込め',o:[[true,'自分でする','火薬、弾、棒の順に指で込める'],[false,'控えにまかせる','待つだけで弾が込まる']],v:man,set:v=>{man=v;try{localStorage.setItem('nagashino-load',man?'1':'0')}catch(e){}}}].filter(Boolean).filter(q=>kind!=='shi'||['lv','mel','item','man'].includes(q.k)).filter(q=>!X2[kind]||!X2[kind].rows||X2[kind].rows.includes(q.k)||/^t[_f]/.test(q.k))};
function setUi(){const box=$(boxId());box.innerHTML=ROWS().map(q=>{const i=Math.max(0,q.o.findIndex(o=>o[0]===q.v)),o=q.o[i];return`<div class="sr" role="group" aria-label="${q.h}"><button data-k="${q.k}" data-d="-1" aria-label="${q.h}を前へ">‹</button><button class="sv" data-k="${q.k}" data-d="1"><small>${q.h}</small><b>${o[1]}</b><span>${o[2]}</span><i>${q.o.map((_,j)=>`<u${j===i?' class="on"':''}></u>`).join('')}</i></button><button data-k="${q.k}" data-d="1" aria-label="${q.h}を次へ">›</button></div>`}).join('')}
function supTap(b){const q=ROWS().find(r=>r.k===b.dataset.k),n=q.o.length,i=q.o.findIndex(o=>o[0]===q.v);q.set(q.o[(i+ +b.dataset.d+n)%n][0]);store.set('set',SET);const l=[...$(boxId()).querySelectorAll('button')].indexOf(b);setUi();$(boxId()).querySelectorAll('button')[l].focus({preventScroll:true})}
/* ----- 実績 ----- */
const got=new Set(store.get('ach',[]));
function ach(id){const a=ACH.find(q=>q[0]===id);if(got.has(id)||!S||!a)return;got.add(id);store.set('ach',[...got]);feed('実績「'+a[1]+'」');sfx.taiko()}
function showAch(){$('al').innerHTML=ACH.map(([k,t,d])=>`<li class="${got.has(k)?'on':''}"><b>${got.has(k)?'':'まだ：'}${t}</b><span>${d}</span></li>`).join('');$('an').textContent=`${ACH.filter(a=>got.has(a[0])).length} / ${ACH.length}`;show('achs')}
function waveAch(){if(S.day||S.tk)return;if(!S.wave){ach('w1');const l=new Set(store.get('roles',[]));l.add(S.role);store.set('roles',[...l]);if(l.size>=4)ach('roles')}if(S.wave===2&&S.uw&&!S.uw.g&&!S.uw.c&&S.uw.b)ach('bow');if(S.wave===4&&!S.ff&&S.kind==='main')ach('noff')}
/* ----- 練習 ----- */
let tipK='';
function dummy(x,z,atk){const u=spawn('foot',x,z,{extra:true,hp:atk?9:CONFIG.footHp,x0:x});Object.assign(u,{gun:false,sword:true,dummy:1,atk,run:0,t:1.6,yaw:0});return u}
function stepDummy(u,dt){anim(u,dt);u.t-=dt;u.kick=Math.max(0,(u.kick||0)-dt*3);if(u.stun>0){u.stun-=dt;return}if(!u.atk)return;if(distP(u)>1.7)goTo(u,P.x,P.z,2.4,dt);else{u.run=0;turn(u,Math.atan2(P.x-u.x,P.z-u.z),dt);if(u.t<=0){u.t=2.8;u.tg=P;swing(u,()=>{sfx.slash();if(distP(u)<2.8)struck(u,6)})}}}
const TUT=[null,
  {t:'敵を撃つ',d:()=>touch?'画面をなぞって、敵を真ん中に合わせる。「撃つ」を押す':'マウスで敵を真ん中に合わせて、左クリック',hi:'bF',on(){dummy(0,-16)},ok:()=>S.kills>0},
  {t:'弾を込める',d:()=>touch?'出てきた札を、下へ3回なぞる':'Rキーを3回押す',hi:'ld2',on(){later(500,()=>{S.guns=S.guns.map(()=>S.reload*9);P.next=true})},ok:()=>S.st>1.2&&S.guns.some(g=>g<=0)},
  {t:'柵を越える',d:()=>touch?'左の「柵を越える」を押す':'スペースキーを押す',hi:'bJ',on(){},ok:()=>P.out&&!P.vault},
  {t:'刀で斬る',d:()=>touch?'左下の丸を上に動かして近づき、「斬る」を2回押す':'Wキーで近づいて、左クリックを2回',hi:'bF',on(){S.k0=S.kills;P.yaw=0;dummy(P.x,P.z-6)},ok:()=>S.kills>S.k0},
  {t:'刀で受ける',d:()=>touch?'敵が刀を振り上げたら「受ける」を押し続ける。2回防ごう':'敵が刀を振り上げたら右クリックを押し続ける。2回防ごう',hi:'bA',on(){S.gd=0;dummy(P.x+Math.sin(P.yaw)*-3,P.z-Math.cos(P.yaw)*3,true)},ok:()=>S.gd>=2},
];
function tutFlow(dt){S.php=Math.max(S.php,40);S.st=(S.st||0)+dt;const q=TUT[S.tut];if(!q)return;if(!S.on){S.on=1;S.st=0;q.on();tip(`<b>${S.tut} / ${TUT.length-1}　${q.t}</b>${q.d()}`,q.hi)}
  if(S.on===1&&S.st>.4&&q.ok()){S.on=2;pts('よし！');sfx.taiko();tip('');for(const u of units)if(u.atk)u.atk=0;later(1300,()=>{for(const u of units)if(u.dummy&&!u.dead)u.gone=1;S.tut++;S.on=0;if(!TUT[S.tut]){ach('tut');store.set('tut',1);say('練習は終わり','あとは戦場で覚えよう',2600);later(2600,()=>{home();modes()})}})}}
function tip(h,hi){$('tip').innerHTML=h;$('tip').hidden=!h;for(const e of document.querySelectorAll('.hi'))e.classList.remove('hi');if(hi)$(hi).classList.add('hi')}
/* ----- 武田側で遊ぶ ----- */
const riders=[];
function field(tk){fenceFx.move(tk);for(const o of [...baseG,...campG])o.visible=!tk;SEG[0]=tk?[-30,TK+31,-10.5,TK+23]:[-30,-31,-10.5,-23];SEG[1]=tk?[10.5,TK+23,30,TK+31]:[10.5,-23,30,-31];for(const m of mates)m.c=tk?cRed:cAl;for(const a of allies)a.c=tk?cRed:cAl;riders.length=0}
function beginTk(){S.vt=5;S.vk=0;S.rd=1;S.fence=CONFIG.tkFence*(S.lv===0?.7:S.hard?1.2:1);S.fmax=S.fence;P.out=true;P.x=0;P.z=-14;S.front=-22;
  const g=(x,z,yaw=0)=>Object.assign(spawn('foot',x,z,{post:1,x0:x}),{gun:true,sword:false,tkg:1,run:0,aim:0,yaw,t:0});for(let i=0;i<16;i++)g((i-7.5)*2.25,TZ-1.1);for(const s of [-1,1])for(let i=0;i<5;i++)g(s*(12+i*3.6),TK+22.4+i*1.5,-s*.35);
  for(let i=0;i<9;i++){const z=TK+16+(i%2)*3;Object.assign(spawn('foot',(i-4)*2.6,z,{post:1,hold:true,line:z,x0:(i-4)*2.6}),{gun:false,run:0})}
  for(const m of mates){m.x=m.ox;m.z=-20-rr(0,10)}for(let i=0;i<5;i++)rider((i-2)*3+(i%2?1:-1),-8-R()*3);say('武田軍、進め','馬防柵を打ち破れ',2600)}
function stepGunner(u,dt){u.kick=Math.max(0,(u.kick||0)-dt*3);u.kn=.5;const a=S.vk>0?1:0;u.aim+=clamp(a-u.aim,-dt*2,dt*4)}
function rider(x,z){riders.push({kind:'cav',pal:1,x,z,yaw:PI,side:R()<.5?-1:1,ph:R()*6,gp:R()*6,run:1,low:1,c:cRed,coat:COATS[R()*6|0],v:rr(9.5,12),t:1,rear:0,jab:0})}
function riderDie(u,p=1){if(u.dead)return;u.dead=.001;if(S.men>0)S.men--;u.tumble=R()<.55;u.r={x:u.x,y:gy(u.x,u.z)+1.75,z:u.z,vx:rr(-2,2),vy:rr(2,3.6)*p,vz:rr(0,4),a:0,b:0,va:-rr(2,4),vb:rr(-2,2)};sfx.neigh(pan3(u.x));sfx.scream(pan3(u.x),.1+.3*near3(u.x,u.z));u.v*=-1}
function stepRider(u,dt){if(u.dead){stepUnit(u,dt);return}
  if(S.fence<=0||mode!=='play'){u.run*=Math.exp(-dt*3);u.rear=0;return}
  if(u.z>TZ+1.8){u.z-=u.v*slowBy(u,dt)*dt;u.gp+=dt*u.v*1.02;u.x+=Math.sin(T+u.ph)*.4*dt;const o=Math.abs(u.x)>9.5&&u.z<TK+34?-Math.sign(u.x)*4:0;u.x+=o*dt;if(R()<dt*7)smoke.emit(u.x,gy(u.x,u.z)+.15,u.z+.7,0,1,0,.5,1.7,1.2,cD,.34,.1,1.2);
    for(const e of units)if(!e.dead&&!e.tkg&&!e.lord&&Math.abs(e.x-u.x)<.9&&Math.abs(e.z-u.z+.8)<1.2){if(R()<.7){sfx.thud(pan3(e.x));kill(e,rr(-1,1),-1.2,1.5)}else{riderDie(u);return}}}
  else{u.run*=Math.exp(-dt*6);u.t-=dt;const q=u.t;u.rear=clamp(q>1.05?(1.9-q)*2.2:q*1.4-.4,0,1);u.jab=q<.32?Math.sin(clamp(q/.32,0,1)*PI):0;if(q<=0){u.t=rr(1.7,2.4);sfx.wood(pan3(u.x));tkFence(.9,u.x,1)}}}
function tkFence(n,x,quiet){if(S.fence<=0)return;S.fence=Math.max(0,S.fence-n);fenceFx.hit(x,S.fence/S.fmax);if(!quiet){sfx.wood(0);pts('柵を打つ')}
  if(S.fence<=0){for(let i=0;i<22;i++)fenceFx.hit(rr(-9,9),0);sfx.boom();sfx.cry(.3);shake=1.4;morale(20);S.score+=3000;S.cap=100;S.php=100;S.bombs=S.maxBomb;for(const u of units)if(u.tkg&&R()<.5)kill(u,0,-1,1);else if(u.tkg){u.tkg=0;u.post=0;u.gun=false;u.sword=true;u.extra=true;u.v=4.5}
    const hp=150*(S.hard?1.35:lv().boss);lord=spawn('foot',0,TZ-3,{lord:true,boss:true,name:'大久保忠世',hp,max:hp,post:1,c:C$('#1d2a44')});Object.assign(lord,{gun:false,sword:true,run:0,t:2.5});say('柵を破った！','徳川の猛将、大久保忠世が出てくる',2600);later(2700,()=>{if(mode==='play'&&lord&&!lord.dead)wake(lord)})}}
function tkFlow(dt){if(S.men<=0&&S.fence>0)return finish(false,'武田軍は力尽きた');if(S.fence<=0)return;
  if((S.rd-=dt)<0){S.rd=rr(8,11);const cx=clamp(P.x+rr(-7,7),-9,9),n=S.men>20?5:3;for(let i=0;i<n;i++)rider(cx+(i-(n-1)/2)*2.3,Math.min(-6,Math.max(P.z,TZ+32)+24+R()*4));sfx.cry(.16)}
  let n=0;for(const m of mates)if(!m.dead&&m.z<TZ+2.6)n++;if(n)tkFence(dt*.1*n,rr(-9,9),1);
  const G=units.filter(u=>u.tkg&&!u.dead);if(S.vk>0){if((S.vk-=dt)<=0){S.vk=0;S.vt=rr(6.5,9)*(S.hard?.8:1);tkVolley(G)}}else if((S.vt-=dt)<0){S.vk=1.9;say('構え',P.ride?'伏せるか、物陰へ':'物陰へ',1700);sfx.cry(.05)}}
function tkVolley(G){if(!G.length)return;sfx.boom();vo('hanate',.8,0,.4);smk=Math.min(1,smk+.3);G.forEach(u=>later(R()*220,()=>{if(u.dead)return;u.kick=1;V.set(u.x,gy(u.x,u.z)+1.1,u.z+1.1);gunSmoke(V,V2.set(0,0,1),.8);if(R()<.4)sfx.far(pan3(u.x),.8)}));
  later(200,()=>{if(mode!=='play')return;const k=clamp(G.length/18,.2,1),d=P.z-TZ;for(const m of mates)if(!m.dead&&m.z<TZ+75&&R()<.15*k)fell(m,0,1,1);for(const u of riders)if(!u.dead&&u.z<TZ+80&&R()<.3*k)riderDie(u);
    if(d>78)return;const o=cover({x:P.x*.7,z:TZ-1});if(o){sfx.wood(0);sfx.whiz(rr(-.6,.6));smoke.emit(o[0],gy(o[0],o[1])+.8,o[1],0,1,0,.3,.8,.6,cD,.6);pts('物陰で防いだ');return}for(let i=0;i<3;i++)sfx.whiz(rr(-1,1));if(P.guard){if(R()<.15*k)hurt(16);else pts('弾が頭の上を抜けた')}else if(R()<.85*k)hurt(34)})}
/* ----- 現代編：現代の兵士が長篠に飛ばされ、武田の大軍と戦う ----- */
const squad=[];
function beginGen(){steeds.length=0;squad.length=0;for(const m of mates){m.x=0;m.z=400;m.tg=null}for(let i=0;i<3;i++)squad.push({kind:'ally',gsd:1,x:(i-1)*3,z:-3,yaw:PI,side:1,ph:R()*6,gp:0,run:0,c:cAl,t:R(),n:0,ox:[-2.6,2.8,-5][i],oz:[1.2,1.8,3][i]});
  S.hd=2.5;S.airW=0;S.air=0;S.mag=[GG[0].mag,GG[1].mag];S.goal=Math.round(GENGOAL*lv().n);S.g2=0;S.ch=0;S.bombs=S.maxBomb=6;S.gauge=CONFIG.volleyKills;P.out=true;P.x=0;P.z=-5;P.mg=0;P.rel=0;P.ft=0;P.trig=false;labels();S.front=-30;for(let i=0;i<4;i++)horde(-34-i*9);
  say('ここは……長篠？','無線はつながらない。武田の大軍が来る',3000);later(3100,()=>say('撃ち方、始め','押し続けると連射',1700))}
function horde(z){const inC=P.z<CZ+45,g=R(),a=rr(-.8,.8),D=rr(46,62),cx=P.air?rr(-34,34):z!=null?rr(-14,14):inC&&R()<.5?(R()<.5?-1:1)*30+P.x*.3:clamp(P.x+Math.sin(a)*D,-42,42),cz=z??(P.air?rr(-168,-38):Math.max(CZ-10,P.z-Math.cos(a)*D));
  const put1=(k,x,zz,o)=>{const u=spawn(k,x,zz,{extra:true,x0:x,...o});u.tx=clamp(P.x+rr(-9,9),-42,42);return u};
  if(g<.24&&!inC){for(let i=0;i<6;i++)put1('cav',cx+(i-2.5)*2.3,cz-12-Math.abs(i-2.5)*2,{v:rr(10,13)});return}
  if(g<.38){for(let i=0;i<5;i++){const u=put1('foot',cx+(i-2)*2.2,cz,{post:1});Object.assign(u,{gun:true,sword:false,stop:P.air?cz+rr(8,16):Math.min(cz+rr(8,16),P.z-14),tx:cx/1.4,t:rr(2,4)})}return}
  const n=S.lv===0?9:12;for(let i=0;i<n;i++){const u=put1('foot',cx+(i%4-1.5)*1.7+rr(-.5,.5),cz-(i>>2)*1.9+rr(-.4,.4));u.v=rr(4.4,5.8)}}
function genBattle(dt){S.mor+=(50-S.mor)*dt*.02;S.front=P.z-30;const live=units.filter(u=>!u.dead&&!u.post).length;
  for(const u of units)if(!u.dead&&!u.lord&&(P.air?u.z>4||u.z<CZ-30:u.z>P.z+26||Math.abs(u.x-P.x)>75||u.z<P.z-105&&!u.elite))u.gone=1;
  if((S.hd-=dt)<0&&live<(touch?56:72)*(S.g2&&!P.air?.6:1)&&!(lord&&lord.dead)){S.hd=P.air?rr(.5,1):rr(1.3,2.4);horde()}
  if(S.mor>66&&(S.rT=(S.rT||0)-dt)<0){S.rT=rr(.5,1.1);const l=units.filter(u=>!u.dead&&!u.flee&&u.kind==='foot'&&!u.lord&&!u.elite&&distP(u)<38);for(let i=0;i<3&&l.length;i++)rout(l[R()*l.length|0]);S.mor-=4;if((S.sh=(S.sh||0)-1)<0){S.sh=6;feed(R()<.5?'化け物だ！　逃げろ！':'鉄砲が止まらぬ！')}}
  const st=S.kills/S.goal;if(S.ch<2&&!S.g2&&st>(S.ch?.72:.36)){S.ch++;say('騎馬隊の突撃が来る','',1700);sfx.horn();sfx.taiko();for(let i=0;i<18;i++){const x=clamp(P.x+(i-8.5)*2.1,-42,42);spawn('cav',x,P.z-74-Math.abs(i-8.5)*1.4-R()*3,{extra:true,x0:x,v:rr(11.5,13.5)}).tx=x*.6+P.x*.4}}
  if(!S.g2&&st>=1){S.g2=1;say('敵の本陣を発見','金の印へ進み、武田勝頼を倒せ',3000);sfx.horn();const keep={post:1,hold:true,extra:true,hp:6,max:6};for(let i=0;i<14;i++){const z=CZ+6+(i%3)*3.4;elite((i-6.5)*1.9,z,{...keep,line:z,run:0})}
    AIDES.forEach((name,i)=>{const hp=100*lv().boss*(S.hard?1.3:1);Object.assign(spawn('foot',i?4.5:-4.5,CZ+3.5,{lord:true,champ:true,aide:true,boss:true,name,hp,max:hp,post:1,c:C$(i?'#1f3b34':'#24222b')}),{gun:false,sword:true,run:0,t:1})});const hp=300*lv().boss*(S.hard?1.3:1);lord=spawn('foot',0,CZ-1.5,{lord:true,boss:true,hp,max:hp,post:1});Object.assign(lord,{gun:false,sword:true,run:0,t:1})}
  if(S.g2)camp(dt);if(S.kills>=500)ach('musou');
  if((dinT-=dt)<0){dinT=rr(.2,.7);const p=rr(-1,1);R()<.5?vo(BARK,rr(.1,.3),p,rr(.3,.8),rr(.88,1.12)):sfx.cry(rr(.02,.06))}
  for(const a of squad)stepSquad(a,dt)}
function stepSquad(a,dt){if(a.helping)return;const c=Math.cos(P.yaw),q=Math.sin(P.yaw),hx=P.x+a.ox*c+a.oz*q,hz=Math.min(FZ-1.3,P.z-a.ox*q+a.oz*c),d=Math.hypot(a.x-hx,a.z-hz);if(d>28){a.x=hx;a.z=hz}a.kick=Math.max(0,(a.kick||0)-dt*8);if((a.q=(a.q||0)-dt)<0){a.q=.4;a.tg=pick(units.filter(u=>!u.flee&&!u.lord),a,42)}
  if(d>1.6)goTo(a,hx,hz,Math.min(6,2+d),dt);else a.run*=1-Math.min(1,dt*8);const e=a.tg;if(!e||e.dead)return;if(d<4)turn(a,Math.atan2(e.x-a.x,e.z-a.z),dt);a.t-=dt;if(a.t>0)return;a.n=(a.n||0)+1;a.t=a.n%6?.1:rr(.7,1.4);a.kick=.5;const dx=e.x-a.x,dz=e.z-a.z,l=Math.hypot(dx,dz)||1,x=a.x+dx/l,z=a.z+dz/l,y=gy(a.x,a.z)+1.25;fire.emit(x,y,z,0,0,0,.34,0,.05,cF2,1);if(R()<.4)fire.emit(x,y,z,dx/l*80,-.4,dz/l*80,.05,0,.3,cSp,1);if(R()<.35)sfx.far(pan3(a.x),.16);
  if(R()<.13&&!e.elite){kill(e,dx/l,dz/l,.8);S.kills++;S.score+=30}}
/* 連射：1発ずつ当たりを調べる */
function genGun(dt){const w=GG[P.mg|0],i=P.mg|0;P.ki=100;P.ft=Math.max((P.ft||0)-dt,-dt);if(P.rel>0){if((P.rel-=dt)<=0){P.rel=0;S.mag[i]=w.mag;sfx.click()}return}if(S.mag[i]<=0)return genReload();if(!P.trig||P.sl>.1||P.swap<.8||P.dn||CM||mode!=='play')return;
  let k=0;while(P.ft<=0&&S.mag[i]>0&&k++<3){P.ft+=1/w.rate;S.mag[i]--;S.fired++;cam.updateMatrixWorld(true);cam.getWorldDirection(dir);org.copy(cam.position);const sp=w.sp*mix(1,.25,P.ads)*(touch?.7:1);dir.x+=rr(-sp,sp);dir.y+=rr(-sp,sp)*.8;dir.normalize();const h=trace(dir,touch?.018:.008);
    mz.set(0,.006,P.mg?-.93:-.78);rif.localToWorld(mz);fire.emit(mz.x,mz.y,mz.z,0,0,0,.3,.2,.055,cF2,1);fire.emit(mz.x+dir.x*.25,mz.y+dir.y*.25,mz.z+dir.z*.25,dir.x*5,dir.y*5,dir.z*5,.16,.6,.06,cF,1);fire.emit(mz.x+dir.x*2,mz.y+dir.y*2,mz.z+dir.z*2,dir.x*110,dir.y*110,dir.z*110,.07,0,.45,cSp,1);if(R()<.5)smoke.emit(mz.x,mz.y,mz.z,dir.x*2,.3,dir.z*2,.04,.4,.5,cS,.16);V.set(.05,.02,-.1);rif.localToWorld(V);fire.emit(V.x,V.y,V.z,Math.cos(P.yaw)*rr(1.4,2.4),rr(1.2,2),-Math.sin(P.yaw)*2,.012,0,.5,cSp,.8,9.8);
    if(h.length){S.ok++;const k0=S.kills,l=h.slice(0,w.pc);l.forEach(q=>strike(q.u,q.p,dir));const m=S.kills-k0,e=l[0].u;if(m){sfx.punch();if(m>2){slow=Math.max(slow,.05);pts(m+'人まとめて撃破')}}
      // 当たった敵のまわりもよろける
      for(const u of units)if(!u.dead&&u.kind==='foot'&&!u.lord&&Math.hypot(u.x-e.x,u.z-e.z)<1.7)shove(u,dir.x,dir.z,.4,2.6);
      smoke.emit(e.x,gy(e.x,e.z)+1.1,e.z,dir.x*3,.8,dir.z*3,.25,1.3,.5,cD,.55)}else{const t=org.y/Math.max(.004,-dir.y);if(t<110){V.copy(org).addScaledVector(dir,t);dirt(V.x,gy(V.x,V.z),V.z,8,1.1)}}
    P.kick=Math.min(1.25,P.kick+.95);P.pitch=Math.min(.6,P.pitch+rr(.003,.0065)*(1-P.ads*.4));P.yaw+=rr(-.003,.003);flash=1;flashL.position.copy(mz);if(!calm)shake=Math.max(shake,.42)}
  if(k)sfx.rifle(P.mg)}
function genReload(){if(P.air)return;const w=GG[P.mg|0];if(P.rel>0||S.mag[P.mg|0]>=w.mag)return;P.rel=w.rel;sfx.click();hiss('bandpass',1500,700,.25,.4,0,0,0,3);if(R()<.4)vo('reload',.5,0,0)}
/* 無反動砲：まっすぐ飛んで大爆発 */
function rocket(){if(P.air)return mode==='play'&&!CM?airMissile():0;if(mode!=='play'||P.dn||CM||S.gauge<CONFIG.volleyKills)return;S.gauge=0;cam.updateMatrixWorld(true);cam.getWorldDirection(dir);const m=new THREE.Mesh(Cy(.05,.05,.4,10),bombMat);m.position.copy(cam.position).addScaledVector(dir,1);m.quaternion.setFromUnitVectors(V.set(0,1,0),dir);scene.add(m);bombs.push({m,v:dir.clone().multiplyScalar(62),t:0,g:1.2,r:10.5,rk:1});sfx.launch();P.kick=1.6;shake=1;for(let i=0;i<14;i++)smoke.emit(cam.position.x-dir.x*rr(0,3),cam.position.y-.2,cam.position.z-dir.z*rr(0,3),-dir.x*rr(2,7),rr(0,1),-dir.z*rr(2,7),.4,2,rr(.8,1.6),cS,.5,0,1);hud()}
/* 砲撃要請：前のほうに砲弾の雨 */
function mortar(){if(P.air||mode!=='play'||P.dn||P.yariW>0)return;P.yariW=24;say('砲撃を要請','',1500);const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw),cx=P.x+fx*30,cz=P.z+fz*30;for(let i=0;i<13;i++){const x=cx+rr(-15,15),z=cz+rr(-13,13);later(1500+i*210,()=>sfx.whiz(pan3(x)));later(1900+i*210,()=>{if(mode==='play'&&Math.hypot(x-P.x,z-P.z)>7)explode({x,z},0,8)})}}
const GLINE=new Set(['味方が倒れた','足軽を倒した','騎馬武者を倒した','馬から落とした','兜を撃ち抜いた','刀で斬り伏せた','勝頼に弾が当たった','跡部勝資に弾が当たった','小山田信茂に弾が当たった']);
/* ----- 飛行機：攻撃機を操縦して空から戦う ----- */
const jet=new THREE.Group();scene.add(jet);jet.visible=false;
{const B=std({color:'#4d6076',roughness:.45,metalness:.25}),D=std({color:'#2f3d50',roughness:.5,metalness:.2}),K=std({color:'#15181c',roughness:.4,metalness:.6}),add=(g,m,x=0,y=0,z=0,a=0,b=0,c=0)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(a,b,c);o.castShadow=true;o.frustumCulled=false;jet.add(o);return o};
  add(loft([[0,-.05,-6.4,.02,.02],[0,-.03,-5.8,.17,.17],[0,0,-4.8,.36,.36],[0,.04,-3.4,.52,.56],[0,.04,-1.5,.62,.66],[0,.02,1.5,.66,.62],[0,.04,3.8,.58,.55],[0,.05,5,.46,.46]],22),B);
  add(loft([[0,.42,-4.1,.02,.02],[0,.5,-3.7,.26,.2],[0,.62,-2.9,.34,.34],[0,.6,-2,.32,.32],[0,.5,-1,.2,.16],[0,.45,-.5,.02,.02]],18),new THREE.MeshStandardMaterial({color:'#1b2a33',roughness:.08,metalness:.7,envMap:std({}).envMap}));
  for(const x of [-1,1]){add(Bx(.42,.55,2.6),D,x*.72,-.12,-.7);add(Bx(.34,.44,.05),K,x*.72,-.12,-2.01)}
  const fin=(P0,t,m,x,y,z,a,b,c)=>{const q=new THREE.Shape();P0.forEach(([u,v],i)=>i?q.lineTo(u,v):q.moveTo(u,v));const g=new THREE.ExtrudeGeometry(q,{depth:t,bevelEnabled:false});g.translate(0,0,-t/2);return add(g,m,x,y,z,a,b,c)};
  for(const x of [-1,1]){fin([[0,-2.4],[x*4.3,.7],[x*4.3,1.6],[0,2.3]],.1,B,x*.5,0,0,PI/2);fin([[0,-.9],[x*2,.5],[x*2,1.05],[0,1]],.08,D,x*.4,.05,4.1,PI/2);add(Cy(.055,.055,2,8),K,x*4.85,0,1.1,PI/2);add(new THREE.CircleGeometry(.5,24),std({color:'#c8231d',roughness:.6}),x*3,.066,.55,-PI/2);for(const q of [1.5,2.5]){add(new THREE.CapsuleGeometry(.13,1,6,10),D,x*q,-.3,.4,PI/2);add(Bx(.05,.2,.6),K,x*q,-.12,.4)}}
  fin([[1.4,0],[3.6,2.3],[4.5,2.3],[4.6,0]],.09,B,0,.45,0,0,-PI/2);for(const x of [-1,1])add(new THREE.CircleGeometry(.24,20),std({color:'#c8231d',roughness:.6}),x*.655,.14,2.2,0,x*PI/2);
  add(Cy(.42,.47,.5,18),K,0,.05,5.2,PI/2);jet.fl=add(new THREE.ConeGeometry(.34,2.6,14,1,true),new THREE.MeshBasicMaterial({color:'#ffb060',transparent:true,opacity:.7,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide}),0,.05,6.7,PI/2);jet.fl.castShadow=false}
const aF=new THREE.Vector3(),aT=new THREE.Vector3(),aP=new THREE.Vector3();
function airGo(){if(mode!=='play'||P.dn||CM)return;if(P.air)return airOut();if(S.airW>0)return pts('燃料を入れている。あと'+Math.ceil(S.airW)+'秒');
  P.trig=P.wantAds=false;P.sl=0;P.rel=0;P.air={x:P.x+Math.sin(P.yaw)*18,z:P.z+Math.cos(P.yaw)*18,y:gy(P.x,P.z)+17,yaw:P.yaw,pitch:.05,roll:0,vr:0,v:AIR.v,fuel:AIR.fuel*(S.lv===0?1.35:1),gt:0,bt:0,mt:0,cp:null};wht=.8;sfx.launch();document.body.classList.add('air');$('bA').className='';say('発進！','なぞって向きを変え、空から攻撃',1900);for(let i=0;i<3;i++)horde(-45-i*38);later(2300,()=>{if(P.air)feed('鉄の鳥だ！　逃げろ！')});labels()}
function airOut(){const a=P.air;if(!a)return;P.air=null;jet.visible=false;P.trig=P.wantAds=false;document.body.classList.remove('air');$('bA').className='';S.airW=AIR.wait;P.x=clamp(a.x,-38,38);P.z=clamp(a.z,S.g2?CZ+22:CZ+50,FZ-3);bump(P,.6);P.yaw=a.yaw;P.pitch=0;P.wvx=P.vz=P.vx=P.lx=P.lz=0;P.swap=0;wht=.8;shake=1;sfx.thud(0);dirt(P.x,gy(P.x,P.z),P.z,16,1.4);for(const q of squad){q.x=P.x+q.ox;q.z=Math.min(FZ-1.3,P.z+q.oz)}for(const u of units)if(!u.dead&&u.kind==='foot'&&distP(u)<9)u.stun=1.2;if(jetG)jetG.gain.setTargetAtTime(0,ac.currentTime,.25);feed('地上に降りた');labels()}
/* 半径r の中の敵をまとめて倒す */
function airHit(x,z,r,dm){let n=0;for(const u of units){if(u.dead||Math.hypot(u.x-x,u.z-z)>r+(u.kind==='cav'?.5:0))continue;if(u.lord){if(shielded(u))continue;wake(u);duel=u;u.hp-=dm;hitmark(false);if(u.hp<=0)lordDead(u);continue}if(u.elite&&(u.hp-=3)>0)continue;kill(u,(u.x-x)*.5+aF.x*.6,(u.z-z)*.5+aF.z*.6,1.2);n++}
  if(n){S.kills+=n;S.air=(S.air||0)+n;combo+=n;comboT=4;S.score+=n*60*Math.min(3,1+combo*.02|0);morale(n*.4);hitmark(true);pts(combo+'人連続撃破');if(S.air>=100)ach('air')}}
function airRay(){const a=P.air;aP.set(a.x,a.y,a.z);let t=8;for(;t<130;t+=2.5)if(a.y+aF.y*t<gy(a.x+aF.x*t,a.z+aF.z*t)+.6)break;aT.copy(aP).addScaledVector(aF,t);return t}
function stepAir(dt){const a=P.air,b=P.wantAds;
  let sx=clamp((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x,-1,1),sy=clamp((keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)+stick.y,-1,1),yr=-sx*1.5;
  if(Math.abs(a.x)>72||a.z>28||a.z<-222)a.back=1;if(a.back){const w=wrap(Math.atan2(a.x,a.z+95)-a.yaw);yr=clamp(w*3,-1.7,1.7);if(Math.abs(w)<.25&&Math.abs(a.x)<66&&a.z<20&&a.z>-212)a.back=0;else if(ptT<=0)pts('戦場へ引き返す')}
  a.yaw=wrap(a.yaw+yr*dt);a.pitch=clamp(a.pitch+sy*.95*dt,-.8,.55);if(!sy&&lookIdle>1.2)a.pitch*=1-dt*.35;
  const turnR=wrap(a.yaw-(a.py??a.yaw))/Math.max(dt,.001);a.py=a.yaw;a.roll+=(clamp(turnR*.62,-1.15,1.15)-a.roll)*Math.min(1,dt*4.5);a.v+=((b?AIR.boost:AIR.v)-a.v)*Math.min(1,dt*1.6);
  const cp=Math.cos(a.pitch);aF.set(-Math.sin(a.yaw)*cp,Math.sin(a.pitch),-Math.cos(a.yaw)*cp);a.x+=aF.x*a.v*dt;a.y+=aF.y*a.v*dt;a.z+=aF.z*a.v*dt;
  // 地面と山にはぶつからないように、自動で機首を上げる
  const g=Math.max(gy(a.x,a.z),gy(a.x+aF.x*22,a.z+aF.z*22))+7.5;if(a.y<g+9&&a.pitch<0)a.pitch+=dt*1.5*(1-(a.y-g)/9);if(a.y<g){a.y+=(g-a.y)*Math.min(1,dt*7);a.pitch=Math.max(a.pitch,.02)}if(a.y>62){a.y=62;a.pitch=Math.min(a.pitch,0)}
  a.fuel-=dt;a.bt=Math.max(0,a.bt-dt);a.mt=Math.max(0,a.mt-dt);a.gt-=dt;lookIdle+=dt;P.kick=0;P.vx=0;P.sp=0;P.hurtT+=dt;S.php=Math.min(S.cap,S.php+dt*12);if(comboT>0&&(comboT-=dt)<=0)combo=0;P.yariW=Math.max(0,(P.yariW||0)-dt);
  airRay();
  if(P.trig&&a.gt<=0&&!CM){a.gt=.13;aT.x+=rr(-1.1,1.1);aT.z+=rr(-1.1,1.1);
    // 狙いの近くにいる敵へ、弾を少し寄せる
    let q=null,qd=5.5;for(const u of units)if(!u.dead){const d=Math.hypot(u.x-aT.x,u.z-aT.z);if(d<qd){qd=d;q=u}}if(q){aT.x=mix(aT.x,q.x,.75);aT.z=mix(aT.z,q.z,.75)}aT.y=gy(aT.x,aT.z);
    V.set(a.x+aF.x*5,a.y-.3,a.z+aF.z*5);V2.copy(aT).sub(V);const L=V2.length();V2.multiplyScalar(260/L);fire.emit(V.x,V.y,V.z,V2.x,V2.y,V2.z,.16,0,L/260,cF2,1);fire.emit(V.x,V.y,V.z,aF.x*a.v,aF.y*a.v,aF.z*a.v,.5,0,.05,cF2,1);sfx.rifle(1);const x=aT.x,z=aT.z;later(L/260*1000,()=>{if(mode!=='play')return;dirt(x,gy(x,z),z,12,1.8);fire.emit(x,gy(x,z)+.4,z,0,2,0,.8,2,.14,cF,1);shake=Math.max(shake,calm?0:.3);for(let i=0;i<5;i++)fire.emit(x,gy(x,z)+.3,z,rr(-5,5),rr(3,9),rr(-5,5),.09,0,rr(.25,.5),cF2,1,12);airHit(x,z,2.9,4)});if(!calm)shake=Math.max(shake,.22)}
  if(Math.abs(a.roll)>.45||b)for(const x of [-1,1])smoke.emit(a.x+Math.cos(a.yaw)*x*4.6*Math.cos(a.roll),a.y+x*-Math.sin(a.roll)*-4.6,a.z-Math.sin(a.yaw)*x*4.6*Math.cos(a.roll),0,0,0,.1,.3,.7,cS,.35);
  if(jetG)jetG.gain.setTargetAtTime(muted?0:b?.5:.3,ac.currentTime,.12);if(a.fuel<=0){pts('燃料切れ。地上に降りる');airOut()}else if(a.fuel<8&&!a.lo){a.lo=1;pts('燃料が残りわずか')}}
/* 爆弾：続けて5発落とす */
function airBomb(){const a=P.air;if(a.bt>0)return;a.bt=AIR.bomb;for(let i=0;i<5;i++)later(i*130,()=>{const q=P.air;if(!q||mode!=='play')return;const m=new THREE.Mesh(new THREE.CapsuleGeometry(.17,.8,6,10),bombMat);m.position.set(q.x+(i%2?1.4:-1.4)*Math.cos(q.yaw),q.y-.6,q.z-(i%2?1.4:-1.4)*Math.sin(q.yaw));m.quaternion.setFromUnitVectors(V.set(0,1,0),aF);scene.add(m);bombs.push({m,v:aF.clone().multiplyScalar(q.v*.8),t:0,g:30,r:7.5,rk:2});sfx.click()});hud()}
/* ミサイル：敵が集まっている所を追いかける */
function airMissile(){const a=P.air;if(a.mt>0)return;a.mt=AIR.missile;const l=units.filter(u=>{if(u.dead)return false;const x=u.x-a.x,z=u.z-a.z,d=Math.hypot(x,z);return d<130&&d>14&&(x*aF.x+z*aF.z)/d>.55});if(!l.length){a.mt=.6;return pts('前に敵がいない')}
  for(let i=0;i<3;i++){let b=null,bs=-1;for(let k=0;k<14;k++){const u=l[R()*l.length|0];if(u.mk2===T)continue;let c=u.lord&&!shielded(u)?9:0;for(const o of l)if(Math.hypot(o.x-u.x,o.z-u.z)<7)c++;if(c>bs){bs=c;b=u}}if(!b)break;for(const o of l)if(Math.hypot(o.x-b.x,o.z-b.z)<8)o.mk2=T;
    later(i*170,()=>{const q=P.air;if(!q||mode!=='play')return;const m=new THREE.Mesh(Cy(.09,.09,1.3,8),bombMat);m.position.set(q.x,q.y-.7,q.z);scene.add(m);bombs.push({m,v:aF.clone().multiplyScalar(q.v+30),t:0,g:0,r:9,rk:1,hm:b});sfx.launch()})}hud()}
function airCam(asp){const a=P.air,d=asp<1?17:12.5,h=asp<1?4.6:3.5;jet.visible=true;jet.position.set(a.x,a.y,a.z);jet.rotation.set(a.pitch,a.yaw,a.roll,'YXZ');jet.fl.scale.set(1,(P.wantAds?1.5:.8)+R()*.3,1);
  a.cy=a.cy==null?a.yaw:a.cy+wrap(a.yaw-a.cy)*.16;a.cp=a.cp==null?a.pitch:a.cp+(a.pitch-a.cp)*.16;const c=Math.cos(a.cp);cam.position.set(a.x+Math.sin(a.cy)*c*d,a.y-Math.sin(a.cp)*d+h,a.z+Math.cos(a.cy)*c*d);cam.position.y=Math.max(cam.position.y,gy(cam.position.x,cam.position.z)+3);
  airRay();const k=calm?0:shake*shake*.12;cam.up.set(0,1,0);cam.lookAt(aT.x+rr(-k,k),aT.y+rr(-k,k)+1.2,aT.z);cam.rotateZ(a.roll*.16);cam.fov=(asp<1?72:60)+(a.v-AIR.v)*.35;rig.visible=false}
function airHud(){const a=P.air,t=seth;if(a){t($('bG'),'爆弾'+(a.bt>0?'<br>'+Math.ceil(a.bt):''));$('bG').disabled=a.bt>0;t($('bV'),'ミサ<br>イル'+(a.mt>0?'<br>'+Math.ceil(a.mt):''));$('bV').disabled=a.mt>0;$('bV').className=a.mt>0?'':'go'}
  const w=S.airW||0;t($('bJ'),a?'降りる':w>0?'飛行機<br>'+Math.ceil(w):'飛行機<br>に乗る');$('bJ').disabled=!a&&w>0}
/* ----- 名場面：討ち取った瞬間を横からゆっくり見せる ----- */
let CM=null,shot=null;const me={kind:'ally',sword:true,x:0,z:0,yaw:0,side:1,ph:0,gp:0,run:0,c:cAl,kn:0};
function cine8(u){if(u.dead)return;P.tsu=null;const a=Math.atan2(u.x-P.x,u.z-P.z);if(P.ride)P.ride.c=red()?cRed:cAl;CM={u,t:0,rd:!!P.ride,near:distP(u)<7,a:a+PI/2*(R()<.5?1:-1),x:u.x,z:u.z};document.body.classList.add('cine')}
function stepCine(dt){const c=CM;c.t+=dt*(slow>0?3.33:1);if(c.t>2.3||mode!=='play'){CM=null;document.body.classList.remove('cine')}}
function cineCam(asp){const c=CM,u=c.u,m=c.near?.5:0,vx=u.r?u.r.x:c.x,vz=u.r?u.r.z:c.z,x=mix(vx,P.x,m),z=mix(vz,P.z,m),y=gy(x,z),q=c.a+(calm?0:(c.t-1)*.22),d=(asp<1?(c.near?8.2:5.6):4.2)+(c.rd&&c.near?2.4:0)-c.t*.25;cam.position.set(x+Math.sin(q)*d,0,z+Math.cos(q)*d);cam.position.y=Math.max(gy(cam.position.x,cam.position.z)+.5,y+(c.rd?1.7:1.15));cam.lookAt(x,y+(c.rd&&c.near?1.45:.95),z);cam.fov=46;rig.visible=false}
function grab(){try{const w=1080,h=860,k=document.createElement('canvas');k.width=w;k.height=h;const W0=cv.width,H0=cv.height,q=Math.max(w/W0,h/H0);k.getContext('2d').drawImage(cv,(w-W0*q)/2,(h-H0*q)/2,W0*q,H0*q);shot=k}catch(e){}}
/* ----- 結果カード ----- */
let cardU='';
const rank=()=>RANKS.filter(q=>S.score>=q[0]).pop()[1];
function hl(){
  if(kind==='gen'){$('hl').innerHTML=(touch?[['撃つ','押し続けると連射。指を動かすと狙いも動く'],['狙う','照準器をのぞく'],['銃剣','近くの敵をまとめて突く'],['機関銃に替える','弾が多く、3人まで貫く。替えると小銃'],['下の弾の表示','押すと弾倉を交換'],['手榴弾','投げて爆発させる'],['無反動砲','10人倒すと撃てる。大爆発'],['砲撃要請','前のほうに砲弾の雨が降る'],['飛行機に乗る','なぞると向きが変わる。左の丸の上で上昇、下で降下'],['空の武器','機関砲、爆弾、ミサイル。燃料が切れると地上に戻る']]:[['左クリック','押し続けると連射'],['右クリック','照準器をのぞく'],['F','銃剣'],['1・2','小銃と機関銃を替える'],['R','弾倉を交換'],['G','手榴弾'],['Q','無反動砲。10人倒すと撃てる'],['C','砲撃要請'],['スペース','飛行機に乗る、降りる。マウスで向き、右クリックで加速'],['空の武器','左クリック 機関砲、G 爆弾、Q ミサイル']]).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('');return}
  $('hl').innerHTML=(touch?[['左の丸','歩く。前後左右に動ける'],['画面をなぞる','まわりを見る、狙いを合わせる'],['撃つ・狙う','鉄砲を撃つ、銃をのぞく'],['弾込め','出てきた札を下へなぞる。火薬、弾、棒の順'],['弓','「引く」を押し続けて、指を離すと放つ。早いが遠くには弱い'],['柵を越える','外へ飛び出して刀を抜く。柵の近くで押すと戻れる'],['斬る','刀をふる。少し遠い敵には踏み込む'],['受ける','押している間、正面を防ぐ。当たる直前に押すと「見切り」'],['構え・放て','味方の鉄砲隊をためて、一度に撃たせる'],['合図','味方に「進め・守れ・引け・槍ぶすま」を伝える。槍ぶすまは馬の突撃を止める'],['組頭','大きな旗と兜の敵。倒すと、その隊が逃げ出す'],['大きな敵','金棒をふり上げたら下がる。ふり下ろしたあとがねらい目'],['太鼓の敵','近くの敵を強くする。先に倒す'],['盾の隊','前からは防がれる。横へ回るか、槍のたたきつけで破る'],['弓を放て','「合図」の道具の中にある。見ている地面に、味方の弓隊が矢を降らせる'],['古強者（ふるつわもの）','戦いなれた敵。鎧に金の飾りがある。受けて斬り返し、続けて斬ってくる。剣を振った後のすきをねらう'],['二人組と三人の槍','二人組は、横から斬る敵を先に倒す。三人の槍は、そろって突く前に横へよける'],['なぎなたの僧兵','白いずきんの敵。横に大きくなぎ払う。振り終わった時に近づいて斬る'],['鉄砲の名手','遠くで火縄が光ったら、左右に走るか、しゃがむ'],['本気の武将','体力が半分になると本気になる。跳び斬り、回り斬り、三段斬りの後にすきができる'],['命乞いをする敵','斬ることも、見のがすこともできる。はなれるか「受ける」を押すと、にげていく'],['とどめ','息のある敵（だいだい色の印）に近づいて斬る。ほうっておくと起き上がることがある'],['大斉射','「合図」の道具の中にある。鉄砲隊がならんだら「放て！」を押す'],['総突撃','「かかれ」を長く押すほど大きくなる。最大で、後ろの百人が走りだす'],['蹴り','止まって「足ばらい」を押す。後ろの敵にぶつけられる'],['槍をひろう','倒れた槍の足軽のそばで押す。6回まで突ける'],['盾で押す','手盾で「受ける」を押しながら前へ進む'],['騎馬隊の先頭','馬の上で「大突撃」を押すと、味方の騎馬が続く'],['足をつかまれたら','「斬る」を3回押してふりほどく'],['馬に乗る','柵の外で馬に近づくと、左のボタンが変わる'],['しゃがむ','弾に当たりにくい。柵の外で敵から離れてしゃがむと、草に隠れられる。隠れて斬ると不意打ち'],['盾','「そなえ」で選ぶと、「受ける」で弾や矢も防げる'],['交代撃ち','「合図」の中にある。三つの列が、かわるがわる撃ち続ける'],['体術','走りながら押すと体当たり、止まって押すと足ばらい'],['つばぜり合い','連打して押し勝つか、「今だ！」が出た瞬間に「受ける」で引き斬り'],['傷ついた味方','緑のしるしの味方に近づくと、手当てするか運べる'],['うその旗','「合図」の中にある。1つの戦で1回だけ、敵をひるませる'],['遠い敵','弾は落ちる。少し上をねらう。木や盾はつらぬくことがある'],['降参した敵','ひざをついた敵にふれると捕らえられる。小判がふえる'],['自軍を動かす','「合図」を押すと、時がゆっくりになる。隊を選んで命令する。「あそこへ」は、見ている地面へ向かう'],['陣形','鶴翼は魚鱗に、魚鱗は横陣に、横陣は鶴翼に強い（ゲームのための決まりです）。円陣は守りが固い'],['助太刀','頭の上に黄色いしるしのある味方が囲まれている。敵を倒して助けると、しばらく一緒に戦う'],['変装','倒れた敵の近くで「敵の鎧を着る」。旗本や大将に近づくと、怪しまれる'],['大突撃','馬に乗っているときの緑のボタン。敵の列を吹き飛ばす'],['矢','「矢だ！」と出たら、斬るか受けると打ち落とせる'],['槍を奪う','槍の敵の攻撃を、当たる直前に「受ける」。奪った槍は投げられる'],['法螺貝の敵','赤いしるしの敵。倒すまで援軍を呼び続ける'],['馬印','自分の後ろの大きな目印。近くの味方が強くなる'],['太鼓とほら貝','「合図」の中にある。太鼓は同じ速さで6回たたくと、味方がふるい立つ'],['手当て','傷を負うと出る。止まったまま待つと治る'],['押し合い','刀がかみ合ったら「斬る（突く、叩く）」を連打する'],['焙烙','火薬の玉を投げる']]:[['マウス','まわりを見る'],['W・A・S・D','歩く'],['左クリック','撃つ、斬る。弓は押し続けて離す'],['右クリック','銃をのぞく、刀で受ける'],['スペース','柵を越える、柵に戻る'],['1・2・3','鉄砲、弓、刀（Fで刀と交代）'],['R','弾込め。火薬、弾、棒で3回押す'],['Q','構え、もう一度で放て'],['4・5・6・C','味方への合図。進め、守れ、引け、槍ぶすま'],['組頭','大きな旗と兜の敵。倒すと、その隊が逃げ出す'],['X','しゃがむ。柵の外で敵から離れると、草に隠れられる'],['7・8・9','太鼓（同じ速さで6回）、ほら貝、交代撃ち'],['E','体術（走りながら体当たり、止まって足ばらい）'],['Z・V','傷ついた味方を手当てする、運ぶ'],['Z（倒れた敵の近く）','敵の鎧を着る。旗本や大将に近づくと、怪しまれる'],['馬の上で E','大突撃。敵の列を吹き飛ばす'],['T','奪った槍を投げる（槍の敵の攻撃を、直前に受けると奪える）'],['矢','「矢だ！」と出たら、斬るか受けると打ち落とせる'],['法螺貝の敵','赤いしるしの敵。倒すまで援軍を呼び続ける'],['0','うその旗'],['つばぜり合い','連打して押し勝つか、「今だ！」で右クリックの引き斬り'],['遠い敵','弾は落ちる。少し上をねらう。木や盾はつらぬくことがある'],['降参した敵','ひざをついた敵にふれると捕らえられる。小判がふえる'],['H','傷の手当て'],['スペース','馬のそばで押すと乗る、降りる'],['G','焙烙玉']]).map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}
const cBkH=col('#1d1816');let man=true;try{man=localStorage.getItem('nagashino-load')!=='0'}catch(e){}
let ck=null;
function beginWave(){bwCore();if(S.shi)shiIn();openGo()}
function bwCore(){if(!S.tut){ck=JSON.stringify(S);if(S.kind==='main'||S.kind==='boss')store.set('save',ck)}CM=null;document.body.classList.remove('cine');document.body.classList.toggle('tut',!!S.tut);document.body.classList.toggle('tk',!!S.tk);document.body.classList.toggle('gen',!!S.gen);document.body.classList.toggle('duel',S.xm==='duel');document.body.classList.toggle('xm',!!S.xm);feeds.length=0;$('feed').innerHTML='';ptT=0;$('msg').className='';tip('');field(red());show(null);mode='play';S22=null;S.as=!S.day&&!S.tut&&S.wave===5&&!S_('ro','sana','mato');S.vipU=0;P.cr=0;P.hid=0;gts.length=0;jinIn();retIn();ret4();umaIn();reset4();reset5();reset7();reset8();reset11();reset14();reset18();reset21();P.td=null;S.sqI=0;S.wvT=null;S.sf=null;for(const m of mates){m.sq=null;m.fr=0}back6();{S.ut??={g:0,c:0,b:0};if(S.uw)for(const k in S.uw)S.ut[k]+=S.uw[k];S.uw={g:0,c:0,b:0}}todo=[];P.next=false;P.down=0;if(bdS===S&&S.wave)for(const u of units)u.dead&&u.r&&bury(u);else clear15();bdS=S;units.length=0;arrows.length=0;arT=3.6;oaT=2.6;cos.length=0;msgR=null;msgCd=0;S.st='hold';S.brk=0;S.fw=0;S.coT=7;drT=0;caT=4;exT=.2;S.front=-9;for(const a of mates){a.ox??=a.hx;a.oz??=a.hz;a.oy??=rr(-11,6);a.hx=a.ox;a.hz=a.oz}for(const a of [...mates,...allies]){a.helping=0;a.tmp=null;a.ox2=a.ox3=0;a.bh=0;a.kn=a.kind==='mate'?0:a.kn;a.dead=0;a.r=null;a.x=a.hx;a.z=a.hz;a.tg=null;a.run=0;a.hitBy=null}if(!S.as&&!S.tut&&!S.xm){for(let i=0;i<30;i++)spawnExtra(i<18?-rr(13,26):-rr(26,46));company(-9,-50,-28);company(8,-58,-26);company(0,-72,-30)}S.left=Math.round(W().n*lv().n);S.next=2.6;S.boss=false;S.bombs=S.maxBomb;if(S.wave&&!S.tk)S.fence=Math.min(CONFIG.fenceHp,S.fence+25);fenceFx.fix(S.fence/CONFIG.fenceHp);S.php=CONFIG.playerHp;S.guns=S.guns.map(()=>0);P.cur=0;P.swap=0;P.yaw=P.pitch=0;P.x=P.z=P.lx=P.lz=P.vz=P.wvx=0;P.out=P.blade=P.guard=false;P.vault=null;P.sl=0;P.life=(P.life||0)+1;combo=0;$('ammo').innerHTML=S.guns.map(()=>'<i><b></b></i>').join('');labels();begin2();crowdReset();if(!S.tut&&!S.tk&&!S.gen&&!S.xm&&!S.shi)say(W().name,S.nt?'夜にまぎれて来る。松明を狙え':S.day?wxOf(S.wave).t:DAY[S.wave][2]+'　'+W().sub);sfx.horn();if(!S.tut){later(1300,()=>{sfx.taiko();vo('kachi',.7,0,.15)||sfx.cry(.2)});if(!S.tk&&!S.gen)later(4600,()=>sfx.cry(.1))}hud();lock()}
function begin2(){armed();weather(wxOf(S.wave));setSun(S.nt?2:X2[S.xm]?X2[S.xm].sun:S.xm==='rear'?5:S.xm==='chase'?4:S.day||S.gen||S.tk||S.tut||S.xm?9:S.wave);unwall();smk=0;wind=S.day&&S.day.mod==='kaze'?3.2:[.2,.9,.6,1.5,.4,.8][S.day?S.day.wx[S.wave]:S.wave]??.3;S.btT=rr(28,50);S.gtT=S.wave?rr(18,30):60;S.sdh=14;drumS=0;lostUi();scene2();S.fame??=0;S.cn=0;S.chT=S.as||S.tut?0:S.day&&S.day.mod==='busho'?6:rr(12,18);steeds.length=0;P.ride=P.tsu=null;P.air=null;jet.visible=false;document.body.classList.remove('air');if(jetG)jetG.gain.value=0;P.rv=P.bd=P.wA=P.wL=P.yariW=P.tsT=0;for(const [x,z] of S.as?[[4.5,-6.5],[-5.5,-7],[8,-8]]:[[7,-6]])steed(x,z,PI+rr(-.4,.4),COATS[R()*6|0]);S.hold=false;S.holdT=0;S.fallen=false;S.cap=100;S.ya=S.maxYa;S.mor=clamp(S.mor,40,70);P.drawing=false;P.dr=P.nk=P.dn=P.chg=P.chgW=P.ls=P.lk=0;P.ki=100;P.fz=[];P.help=null;P.gt=-9;bolts.length=0;lord=null;S.lordOn=false;S.camp=0;duel=null;$('lb').firstChild.data='武田勝頼';if(muf)muf.frequency.value=20000;cv.style.filter='';$('lb').hidden=true;$('fw').hidden=S.as&&!S.tk;$('fw').firstChild.textContent=S.tk?'敵の柵':S.day?'馬防柵':['一の柵','二の柵','三の柵'][S.fl|0];P.bow=S.role==='yumi';if(S.role==='samurai'){P.out=true;P.z=-4.4;setBlade(true)}if(S.role==='kiba'){P.out=true;P.x=0;P.z=S.tk?-14:-5;P.ride=steed(0,P.z,PI,cBkH,0);P.ride.hp=S.tk?9:8;setBlade(true)}labels();if(S.tk)return beginTk();if(S.gen)return beginGen();if(S.xm)return beginX();
  if(!S.as)return;S.lordOn=true;S.next=9;const post=(x,z,gun,sword)=>Object.assign(spawn('foot',x,z,{post:1,hold:true,line:z,x0:x}),{gun,sword,stop:z,tx:x,run:0,t:rr(1,5)});
  for(const [z,g,f] of [[-70,5,6],[-110,5,7],[-148,4,7]]){for(let i=0;i<g;i++)post((i-(g-1)/2)*7.5+rr(-2,2),z-rr(3,7),true,false);for(let i=0;i<f;i++)post((i-(f-1)/2)*4.6+rr(-1.4,1.4),z+rr(-2,2),false,R()<.6)}
  const keep={post:1,hold:true,extra:false};for(let i=0;i<11;i++){const z=CZ+15+(i%2)*1.7;elite((i-5)*2,z,{...keep,line:z,sword:i%2===0,run:0})}
  for(let i=0;i<9;i++){const z=CZ+3+(i%3)*2;elite((i%2?1:-1)*(4+(i>>1)*3.4),z,{...keep,line:z,run:0})}for(let i=0;i<4;i++)post((i%2?1:-1)*(9+(i>>1)*3.5),CZ+13,true,false);
  AIDES.forEach((name,i)=>{const hp=CONFIG.aideHp*(S.hard?1.3:lv().boss);Object.assign(spawn('foot',i?4.5:-4.5,CZ+3.5,{lord:true,champ:true,aide:true,boss:true,name,hp,max:hp,post:1,c:C$(i?'#1f3b34':'#24222b')}),{gun:false,sword:true,run:0,t:1})});
  for(const m of mates){m.x=m.ox;m.z=-6-rr(0,9)}for(let i=0;i<8;i++)Object.assign(spawnExtra()||units[units.length-1],{z:-30-rr(0,16)});
  lord=spawn('foot',0,CZ-1.5,{lord:true,boss:true,hp:CONFIG.lordHp*(S.hard?1.35:lv().boss),max:CONFIG.lordHp*(S.hard?1.35:lv().boss),post:1});Object.assign(lord,{gun:false,sword:true,run:0,t:1})}
function lock(){if(touch)return;try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(e){}}
function finish(win,t){if(mode!=='play')return;mode='end';P.vc=null;S.nn='';if(win)n8Win();recAdd(win);if(S.iy!=null&&win)icWin();if(jetG)jetG.gain.setTargetAtTime(0,ac.currentTime,.6);slow=win?0:2;tip('');const nb=S.score>best&&(S.kind==='main'||S.kind==='boss'||S.kind==='tk')&&S.sy==null;S.nb=nb;if(S.xm==='endl')store.set('endl',Math.max(store.get('endl',0),S.kills));if(S.lt)S.nn+=S.lt;if(S.tn!=null)tenkaEnd(win);if(S.tab8!=null)tabiEnd(win);earn(win);ring.length=0;if(win){if(S.nt&&!S.one&&!S.xm)ach('night');if(S.xm&&S.sy==null)ach(S.shi?'shi':S.xm);if((S.kind==='main'||S.kind==='boss')&&!S.one)ach('win');if(S.hard&&(S.kind==='main'||S.kind==='boss'))ach('hard');if(S.sy!=null)storyWin();if(S.tk)ach('takeda');if(S.gen){ach('gen');later(1600,()=>vo('r_win',.9,0,0))}if(S.day){const l=new Set(store.get('days',[]));l.add(S.day.d);store.set('days',[...l]);if(l.size>=3)ach('day')}}if(win||S.kind!=='main')0;if(win)store.del('save');if(S.day){const b=store.get('day',{});if(b.d!==S.day.d||S.score>b.s)store.set('day',{d:S.day.d,s:S.score})}if(nb){best=S.score;try{localStorage.setItem('nagashino-best-3d',best)}catch(e){}}
  setTimeout(()=>{if(mode!=='end')return;render();if(!shot)grab();show('end');$('cw').hidden=true;card(win,t);$('re').hidden=win||!ck||!!S.day;$('gnx').hidden=!(win&&S.sy==null&&S.tn==null&&S.tab8==null&&S.iy==null&&(S.kind==='main'||S.kind==='boss'));$('nx').hidden=!(win&&S.sy!=null)&&S.tn==null&&S.iy==null&&S.tab8==null;$('nx').tb=S.tab8!=null;$('nx').iy=S.iy!=null;$('nx').textContent=S.iy!=null?'長篠の一日へもどる':S.tab8!=null?'旅の地図へ':S.tn!=null?'天下の地図へ':'物語のつづきへ';$('nx').tn=S.tn!=null;if(S.tn!=null||S.tab8!=null)$('re').hidden=true;$('eg').textContent=S.eg||'';$('re').textContent=S.shi?'この場面からやり直す':S.gen?'もう一度戦う':S.tk?'もう一度攻める':S.xm||S.nt||S.one?'もう一度挑む':S.as?'総攻めからやり直す':(S.wave+1)+'番隊からやり直す';cv.style.filter='';if(muf)muf.frequency.value=20000;$('et').textContent=win?S.xm&&X2[S.xm]&&X2[S.xm].tw||'勝ちどき！':t;$('big').textContent=S.score.toLocaleString()+'点';$('es').textContent=`評価は「${rank()}」。${S.fame?`名のある武将を${S.fame}人討ち取りました。`:''}${S.ff?`味方を${S.ff}人斬ってしまいました。`:''}${win?S.gen?'現代の装備で、武田の大軍を破りました。':S.tk?'柵を破り、大久保忠世を討ち取りました。':S.sy!=null?'':S.shi?shiEnd():S.xm?{chase:'逃げる武田軍に追いつき、馬場信春を倒しました。',rear:'勝頼を無事に逃がしきりました。',duel:S.tn!=null?'三人の武将に勝ちぬきました。':'8人の武将に勝ちぬきました。'}[S.xm]||X2[S.xm].w:S.nt?'夜襲から柵を守りぬきました。':S.day?'三つの隊から柵を守りぬきました。':'総大将の武田勝頼を討ち取りました。':''}${S.nn||''}倒した敵 ${S.kills}、命中率 ${S.fired?Math.round(S.ok/S.fired*100):0}%。${S.day?'今日の最高は'+store.get('day',{s:0}).s.toLocaleString()+'点。':nb?'最高記録です。':S.xm||S.nt||S.gen?'':'最高記録は'+best.toLocaleString()+'点。'}`},win?1200:1500);win?(vo('kachi',1,0,.05)||sfx.cry(.3),later(0,()=>{}),sfx.horn()):sfx.boom()}
function choose(){mode='up';$('ut').textContent=S.wave===4&&!S.day?'五つの隊を退けました。次は柵を越えて、武田の本陣へ攻め込みます。':`次の天気は「${wxOf(S.wave+1).t}」。ひとつ選ぶと次の隊が来ます。`;const l=UPS.filter(u=>!u.ok||u.ok()).sort(()=>R()-.5).slice(0,3);$('picks').innerHTML=l.map(u=>`<button data-u="${u.id}">${u.t}<span>${u.d}</span></button>`).join('');show('up')}
function flow(dt){if(S.shi)return shiFlow(dt);if(S.tut)return tutFlow(dt);if(S.xm)return xFlow(dt);if(S.tk)tkFlow(dt);if(S.as){if(lord&&lord.dead>3)finish(true);return}if(S.chT>0&&(S.chT-=dt)<=0)champ();const w=W();S.next-=dt;const live=units.filter(alive).length;
  if(S.left>0&&(S.next<=0||(live===0&&S.next<w.gap-2.5&&S.left<w.n))&&live<34){if(S.wave&&R()<.28)flank();if(S.wave&&S.left>4&&R()<.25){S.left-=3;shieldTeam()}const n=Math.min(S.left,Math.max(2,Math.round(w.squad*rr(.75,1.25))));const cx=rr(-17,17);for(let i=0;i<n;i++){const o=(i%2?1:-1)*Math.ceil(i/2);if(R()<w.foot)spawn('foot',cx+o*2+rr(-.5,.5),-92-rr(0,8));else spawn('cav',cx+o*2.3+rr(-.4,.4),-138-Math.abs(o)*2.2-rr(0,2))}S.left-=n;S.next=w.gap*(S.hard?.82:1);if(R()<.5)sfx.cry(.1)}
  else if(!S.left&&!S.boss&&live<4){S.boss=true;const hp=4+S.wave;spawn('cav',rr(-6,6),-138,{boss:true,hp,max:hp});for(let i=0;i<2+S.wave;i++)spawn('cav',(i%2?1:-1)*(3+i*1.6),-143);say('大将が来た','金の兜を倒せば、敵は総崩れになる',2200);sfx.cry(.24);sfx.taiko()}
  else if(!S.left&&S.boss&&!live){S.clear=(S.clear||0)+dt;if(S.clear>1.6){S.clear=0;S.score+=Math.round(S.fence)*10;waveAch();S.wave>=lastWave()?finish(true):choose()}}}

function updatePlayer(dt){
  if(S.kan)return kanStep(dt);
  if(S.gen){S.airW=Math.max(0,(S.airW||0)-dt);if(P.air)return stepAir(dt)}
  // 前後左右の入力を、いま向いている方向に合わせて動かす
  let ax=clamp((keys.d||keys.arrowright?1:0)-(keys.a||keys.arrowleft?1:0)+stick.x,-1,1),af=clamp((keys.w||keys.arrowup?1:0)-(keys.s||keys.arrowdown?1:0)+stick.y,-1,1);const am=Math.max(1,Math.hypot(ax,af)),sp=(S&&S.gen?5.4:P.blade?CONFIG.run:CONFIG.walk)*(1-P.ads*.5)*(P.guard?S&&S.item==='tate'&&P.blade?.8:.45:1)*(P.cr&&!P.ride?.5:1)*(S&&S.item==='none'?1.05:1)*(P.bow&&!P.blade?(P.drawing?.8:1.3):1)*(P.out&&Math.abs(P.z-rz(P.x))<3?.62:1)*(P.wL?.65:1)*slowBy(P,dt)*(mode==='play'&&!P.dn&&!P.tsu&&!P.td?1:0);ax/=am;af/=am;if(af<0)af*=.7;
  const cy=Math.cos(P.yaw),sy=Math.sin(P.yaw),wx=(ax*cy-af*sy)*sp,wz=(-ax*sy-af*cy)*sp,mk=Math.min(1,dt*9);P.wvx=(P.wvx||0)+(wx-(P.wvx||0))*mk;P.vz+=(wz-P.vz)*mk;P.vx=ax*sp;if(P.ride){const h=P.ride,g=(mode==='play'&&!P.dn?af:0)*CONFIG.horse*(S.role==='kiba'?1.15:1)*(af<0?.3:1)*slowBy(P,dt)*(Math.abs(P.z-rz(P.x))<3?.6:1);P.rv+=clamp(g-P.rv,-dt*(g<P.rv?10:6),dt*6);turn(h,P.yaw+PI,dt*.32);if(S_('yabu','kiba','haya')){h.yaw=PI;P.rv=S.yw>0?0:S.xm==='haya'?S.hv:9.5}P.wvx=Math.sin(h.yaw)*P.rv;P.vz=Math.cos(h.yaw)*P.rv;P.vx=0;
    if(P.rv>5)for(const u of units){if(u.dead||u.lord||u.kind!=='foot'||distP(u)>1.35)continue;if(u.elite){if(u.hitH>T)continue;u.hitH=T+1.5;u.hp-=1.5;u.stun=1;P.rv*=.35;h.hp--;sfx.thud(0);shake=1;pts('旗本が馬を止めた');if(h.hp<=0){thrown();break}if(u.hp>0)continue}kill(u,Math.sin(h.yaw)*1.2,Math.cos(h.yaw)*1.2,1.4);S.score+=80;S.kills++;S.gauge=Math.min(CONFIG.volleyKills,S.gauge+1);sfx.thud(0);shake=Math.max(shake,.6);P.rv*=.9;pts('馬ではねた');S.rk=(S.rk||0)+1;if(S.rk>=15)ach('ride')}
    if(Math.abs(P.rv)>1&&(P.hf=(P.hf||0)+Math.abs(P.rv)*dt)>1.5){P.hf=0;sfx.thud(rr(-.3,.3));smoke.emit(P.x,gy(P.x,P.z)+.2,P.z,0,.6,0,.4,1.2,.9,cD,.3)}}
  P.sp=Math.hypot(P.wvx,P.vz);if(P.tsu)stepClash(dt);crouchT(dt);
  if(P.bd){if(P.sp>.9||P.drawing||P.guard||P.vault){P.bd=0;pts('手当てが途切れた')}else if((P.bd+=dt/2.2)>=1){P.bd=0;P.wA=P.wL=0;S.cap=Math.min(100,S.cap+20);pts('手当てした');sfx.click()}}
  if((P.wA||P.wL)&&mode==='play')S.cap=Math.max(45,S.cap-dt*.8);
  if(P.yari>0&&(P.yari-=dt)<=0)unwall();P.yariW=Math.max(0,(P.yariW||0)-dt);P.lx*=Math.exp(-dt*6);P.lz*=Math.exp(-dt*6);
  if(P.vault){const v=P.vault;v.t=Math.min(1,v.t+dt/.8);const e=v.t*v.t*(3-2*v.t);P.z=mix(v.z0,v.z1,e);v.h=Math.sin(v.t*PI)*.8;if(v.t>=1){P.out=!P.out;P.vault=null;shake=Math.max(shake,.5);sfx.thud(0);if(P.out)dirt(P.x,0,P.z,8,.7);else setBlade(false);labels()}}
  else{const ox=P.x,oz=P.z;P.x+=(P.wvx+P.lx)*dt;P.z+=(P.vz+P.lz)*dt;if(P.out){const far=S.tk?TZ+.9:S.xm==='rear'?-72:X2[S.xm]&&X2[S.xm].far?X2[S.xm].far():S.as?CZ-14:S.tut?-12:-66;if(P.z<far){P.z=far;if(!S.as&&!S.tut&&ptT<0)pts('深追いするな')}P.z=Math.min(P.z,S.tk?-8:S.xm==='rear'?-16:FZ-.8);P.x=clamp(P.x,-44,44);if(P.car){P.x-=(P.x-ox)*.4;P.z-=(P.z-oz)*.4}if(S.xm==='duel')ringIn();bump(P,P.ride?.75:.35);wall(ox,oz)}else{const w=S.wl?14:S.xm==='mato'?4:2.1;P.x=clamp(P.x,-w,w);P.z=clamp(P.z,FZ+(S.wl?.65:.8),2.2)}
    if(P.sp>1&&!P.ride&&(P.st=(P.st||0)+P.sp*dt)>1.75){P.st=0;if(P.out&&Math.abs(P.z-rz(P.x))<3){hiss('bandpass',900,400,.2,.4);for(let i=0;i<5;i++)smoke.emit(P.x+rr(-.3,.3),gy(P.x,P.z)+.4,P.z+rr(-.3,.3),rr(-1,1),rr(1,2.4),rr(-1,1),.07,.2,.5,cW,.7,7)}hiss('lowpass',420,120,.1,.22);if(P.blade)smoke.emit(P.x,gy(P.x,P.z)+.1,P.z,0,.4,0,.2,.6,.6,cD,.25)}}
  if(P.out)for(const l of [units,mates])for(const u of l){if(u.dead)continue;if(u.helping)continue;const d=distP(u),m=u.kind==='cav'?1.25:u.kind==='mate'?1.35:1.05;if(d<m){const k=(m-d)/(d||1)*.6;if(d<.05)u.x+=.2;u.x+=(u.x-P.x)*k;u.z+=(u.z-P.z)*k}}
  P.gk=Math.max(0,(P.gk||0)-dt*4);{const jb=$('bJ'),hn=!!(P.ride||horseNear()),ok=hn||canVault();if(jb.disabled===ok)jb.disabled=!ok;if(hn!==P.hn){P.hn=hn;labels()}}
  P.sl=Math.max(0,(P.sl||0)-dt*mw().sp*(P.tired?.6:1));if(P.dn)getup(dt);
  if(P.guard&&!P.wg)P.gt=T;P.wg=P.guard;P.kiT+=dt;if(P.kiT>.4&&!P.guard)P.ki=Math.min(100,P.ki+dt*30);P.nk=Math.max(0,P.nk-dt);P.lk=Math.max(0,P.lk-dt*3);
  if(P.drawing&&P.nk<=0&&P.swap>.8){if(!P.dr)sfx.draw();P.dr=Math.min(1,P.dr+dt/CONFIG.bowDraw*(S.role==='yumi'?1.5:1));P.trem=P.dr>=1&&(P.dT=(P.dT||0)+dt)>2.6;if(P.trem&&!calm)shake=Math.max(shake,.22)}else P.dT=0;
  if(S.hold){S.holdT+=dt}{const n=!S.gen&&!!foeNear();if(S.gen)genGun(dt);if(n!==P.nf){P.nf=n;labels();if(n&&!P.blade)pts('近い！ '+(touch?'「'+mw().v+'」':'クリック')+'で'+mw().t)}}
  P.ads+=((P.wantAds&&P.swap>=.95&&!P.nf&&!P.sl&&!P.blade?1:0)-P.ads)*Math.min(1,dt*11);P.kick*=Math.exp(-dt*7);P.hurtT+=dt;if(P.hurtT>3&&mode==='play')S.php=Math.min(S.cap,S.php+dt*26);
  if(comboT>0&&(comboT-=dt)<=0)combo=0;
  S.guns=S.guns.map((g,i)=>{const n=Math.max(0,g-dt*(S.man&&!P.fz[i]?.4:1));if(g>0&&n===0){P.fz[i]=0;sfx.click()}return n});
  if(P.next){P.down=(P.down||0)+dt/(CONFIG.swap*.5);if(P.down>=1){const n=S.guns.findIndex(g=>g<=0);if(n>=0){P.cur=n;P.next=false;P.down=0;P.swap=0}else P.down=1}}else P.swap=Math.min(1,P.swap+dt/(CONFIG.swap*.5));
  // 指での狙いを少し助ける
  org.copy(cam.position);cam.getWorldDirection(dir);const h=trace(dir,touch?.0085:.004);foe=h.length>0&&h[0].t<1.6/uDen.value;P.fd=foe?h[0].t:0;
  if(touch&&mode==='play'&&lookIdle<.35){let b=null,ba=P.blade?.5:.075;for(const u of units){if(u.dead||u.flee||(P.blade&&distP(u)>6))continue;const y=gy(u.x,u.z)+(u.kind==='cav'?1.95:1.1)-cam.position.y,dx=u.x-cam.position.x,dz=cam.position.z-u.z,yw=wrap(Math.atan2(-dx,dz)-P.yaw),pt=Math.atan2(y,Math.hypot(dx,dz))-P.pitch,a=Math.hypot(yw,pt);if(a<ba){ba=a;b=[yw,pt]}}if(b){P.yaw+=b[0]*dt*2.2;P.pitch+=b[1]*dt*(P.blade?.8:2.2)}}
  lookIdle+=dt;
}
let lookIdle=9,cine=0;
function look(dx,dy){if(P.air){const k=CONFIG.look*(touch?.95:.6);P.air.yaw=wrap(P.air.yaw-dx*k);P.air.pitch=clamp(P.air.pitch-dy*k,-.8,.55);lookIdle=0;return}
  const k=CONFIG.look*(touch?1:.55)*mix(1,.5,P.ads)*(foe&&touch?.6:1);P.yaw=wrap(P.yaw-dx*k);P.pitch=clamp(P.pitch-dy*k,-.8,.6);lookIdle=0}
function camera(dt){
  if(CM)stepCine(dt);
  const asp=cam.aspect,b=T*1.6;shake*=Math.exp(-dt*4.5);const k=calm?0:shake*shake*.05;
  if(DR&&mode==='title')dressCam(asp);else if(mode==='title'||mode==='how'){cam.position.set(Math.sin(T*.13)*2.2-1,1.05+gy(-1,-34),-34);cam.rotation.set(.055,Math.sin(T*.1)*.13+.1,0,'YXZ');cam.fov=asp<1?62:46;rig.visible=false}
  else{rig.visible=true;const mv=Math.min(1.7,P.sp/2.6);cam.position.set(P.x,1.68+(P.ft||0)+gy(P.x,P.z)+(P.vault?P.vault.h:0)+(P.lh||0)+(P.ride?.52+Math.abs(Math.sin(P.ride.gp*.5+.4))*.1*P.ride.run:0)-down()*1.2-(P.ride&&P.guard?.5:0)-(P.crk||0)*.72+Math.sin(T*9)*.022*mv+Math.sin(b)*.006-(mode==='end'&&S.php<=0?Math.min(1.1,(cine+=dt)*1.4):cine=0),P.z);
    cam.rotation.set((P.pitch+(P.wA?Math.sin(T*2.3)*.006:0))*(1-down())+down()*.42-(P.vault?Math.sin(P.vault.t*PI)*.28:0)+rr(-k,k),P.yaw+rr(-k,k),-P.vx*.008+rr(-k,k)*.6+(mode==='end'&&S.php<=0?cine*.5:0)+down()*.5,'YXZ');cam.fov=mix(asp<1?74:62,P.bow?(asp<1?58:47):gw().fov?gw().fov+(asp<1?8:0):asp<1?46:36,P.ads);rig.visible=(!P.dn||P.dn>3.1)&&!S.y;if(OP)opCam(asp);else if(CM)cineCam(asp);else if(P.air)airCam(asp);else if(S.kan)camK();else if(P.vc)vcCam(asp);
    const a=P.ads,s=clamp(asp,.45,1.3),dn=Math.max(P.next?(P.down||0):0,1-P.swap),e=dn*dn*(3-2*dn);
    gun.position.set(mix(.055+.075*s,0,a)+Math.sin(b*.5)*.002*(1-a),mix(-.115,-.0285-(gun.oz.visible?.012:0),a)+Math.sin(b)*.0025*(1-a*.7)-Math.abs(Math.sin(T*9))*.006*mv-e*.34,mix(-.33,-.36,a)+P.kick*.1);
    gun.rotation.set(mix(.035,0,a)+P.kick*.2*(1-a*.5)-e*.55+Math.sin(P.lk*PI)*.34,mix(.06,0,a)+e*.35,mix(-.05,0,a)-P.vx*.012+e*.4);{const g=P.gun9=(P.gun9||0)+((P.guard&&!P.blade&&gunG()?1:0)-(P.gun9||0))*Math.min(1,dt*16);if(g>.01){gun.position.set(mix(gun.position.x,.3,g),mix(gun.position.y,-.1-(P.gk||0)*.05,g),mix(gun.position.z,-.52,g));gun.rotation.set(mix(gun.rotation.x,.12,g),mix(gun.rotation.y,1.28,g),mix(gun.rotation.z,.1,g))}}
    const q=P.sl||0;kat.visible=q>0||P.blade;{const G=!!(S&&S.gen);if(G)kat.visible=false;rif.visible=G;if(G){const j=Math.sin((P.sl||0)*PI),l=P.rel>0?Math.sin(clamp(P.rel/GG[P.mg|0].rel,0,1)*PI):0;rifM.visible=!!P.mg;rifR.visible=!P.mg;rif.position.set(mix(.05+.07*s,0,a)+Math.sin(b*.5)*.002*(1-a),mix(-.125,-.08,a)+Math.sin(b)*.0025*(1-a*.7)-Math.abs(Math.sin(T*9))*.007*mv-e*.3-l*.06,mix(-.2,-.17,a)+P.kick*.05-j*.34);rif.rotation.set(P.kick*.05-e*.4+l*.35-j*.05,mix(.05,0,a),mix(-.03,0,a)-P.vx*.01+l*.45)}}
    gun.visible=!kat.visible&&!P.bow&&!rif.visible;bowG.visible=!kat.visible&&P.bow&&!rif.visible;if(bowG.visible){const D=P.dr*P.dr*(3-2*P.dr);bowG.position.set(mix(.13*s+.03,.045,a)-D*.03+Math.sin(b*.5)*.003,mix(-.17,-.1,a)+D*.035+Math.sin(b)*.003-Math.abs(Math.sin(T*9))*.007*mv-e*.5,-.62+P.kick*.05);bowG.rotation.set(0,0,mix(-.42,-.3,D));poseBow(D)}swoosh.visible=false;
    if(kat.visible){const t=1-q,w=clamp((t-.1)/.3,0,1),v=w*w*(3-2*w),m=Math.sin(v*PI);
      const W=mw(),pole=S&&(S.mel==='yari'||S.mel==='naginata'||S.mel==='nagae'||S.mel==='jumonji')&&!S.gen;if(q>.28&&slam8()){kP.set(.1,mix(-.02,-.3,v),-.4);kT.set(-.05,mix(1.15,-.1,v),-1)}else if(q>.28&&(S.mel==='yari'||S.mel==='nagae'||S.mel==='jumonji')){const g=t<.16?-t/.16*.12:-.12+Math.sin(clamp((t-.16)/.56,0,1)*PI)*.78;kP.set(.09,-.19,-.42-g);kT.set(-.07,.13,-1)}
      else if(q>.28){const c=CUTS[rideCut()&&S.mel!=='naginata'?2:S&&S.mel==='naginata'?(P.cut||0)%2:S&&S.mel==='kanabo'?(P.cut===1?0:2):P.cut||0];kP.set(mix(c[0],c[2],v),mix(c[1],c[3],v),-.58-m*.08);kT.set(mix(c[4],c[7],v),mix(c[5],c[8],v),mix(c[6],c[9],v)-m*.6);if(v>.08&&v<1){swoosh.visible=false;swoosh.rotation.z=c[10];swoosh.scale.set(c[11],1,1);swoosh.material.opacity=m*.34}}
      else if(P.td){const k=cam19();kP.set(.2-k*.05,-.2-k*.02,-.34-k*.52);kT.set(-.17,.12+k*.03,-1)}
      else if(P.tsu){kP.set(.03,-.2+(P.gk||0)*.04,-.5+(.5-P.tsu.v)*.16);kT.set(-.35,.9,-.05)}
      else if(P.guard){kP.set(.16,-.12-(P.gk||0)*.06,-.5);kT.set(-.93,.36,-.12)}
      else if(pole){kP.set(.17+Math.sin(T*4.6)*.01*mv,-.25+Math.abs(Math.sin(T*9))*.012*mv+Math.sin(b)*.004,-.46);S.mel!=='naginata'?kT.set(-.1,S.mel==='nagae'?.3:.2,-1):kT.set(-.3,.5,-.85)}
      else{kP.set(.17+Math.sin(T*4.6)*.01*mv,-.27+Math.abs(Math.sin(T*9))*.012*mv+Math.sin(b)*.004,-.52);kT.set(-.28,.78,-.56)}
      const f=1-Math.exp(-dt*(q>.28||P.td?34:13));kC.lerp(kP,f);kD.lerp(kT,f);kat.position.copy(kC);kat.quaternion.setFromUnitVectors(kZ,V.copy(kD).normalize())}
    for(const o of sleeves){o.visible=kat.visible;if(!o.visible)continue;o.position.copy(o.hand).applyQuaternion(kat.quaternion).add(kat.position);V.copy(o.position).sub(o.sh);o.scale.set(1,V.length(),1);o.quaternion.setFromUnitVectors(V2.set(0,1,0),V.normalize())}}
  if(mode!=='title'&&mode!=='how')cam14(dt);{const a=Math.tan(cam.fov*PI/360),b=Math.tan(fov22()*PI/360);rig.position.z=-(a/b-1)*.42}cam.updateProjectionMatrix();const f=ren.domElement.height/(2*Math.tan(cam.fov*PI/360));smoke.m.uniforms.h.value=fire.m.uniforms.h.value=f;sky.position.copy(cam.position);sky.position.y=0;
  {const z=P.out&&S&&mode!=='title'?Math.round((cam.position.z-16)/4)*4:-18,x=P.out&&S?Math.round(cam.position.x/4)*4:0;if(sun.target.position.z!==z||sun.target.position.x!==x){sun.target.position.set(x,gy(x,z),z);sun.position.copy(SUN).multiplyScalar(65).add(sun.target.position)}}
  {const k=down(),q=k>.02?`blur(${(k*4.5).toFixed(1)}px)`:'';if(mode==='play'&&cv.style.filter!==q)cv.style.filter=q}
}

function update(dt){
  T+=dt;uT.value=T;if(mode!=='open'){const now=[];todo=todo.filter(q=>(q.t-=dt)>0||(now.push(q),false));now.forEach(q=>q.f())}
  if(mode==='title'||mode==='how'){while(units.length<16)spawn('cav',rr(-9,6),units.length<10&&T<1?rr(-125,-42):-150-rr(0,30));for(const u of units){u.z+=u.v*dt;u.gp+=dt*u.v*1.02;u.low=.35;if(u.x>-3.4&&u.x<1.6)u.x+=(u.x<-1?-1:1)*dt*(u.z>-70?2:0);if(R()<dt*9)smoke.emit(u.x+rr(-.4,.4),gy(u.x,u.z)+.15,u.z-.7,rr(-.6,.6),rr(.5,1.5),0,.5,1.7,rr(.8,1.7),cD,.36,.1,1.2);if(u.z>-31)u.gone=1}}
  else if(mode==='open'){stepCrowd(dt);opStep(dt)}else{stepCrowd(dt);for(const u of units)stepUnit(u,dt);if(mode==='play'){flow(dt);battle(dt)}for(const m of mates)stepMate(m,dt);for(const m of mates)if(!m.dead)bump(m,.35);for(const h of steeds)stepSteed(h,dt);if(S&&S.tk){for(const u of riders)stepRider(u,dt);for(let i=riders.length-1;i>=0;i--)if(riders[i].gone||riders[i].z>30)riders.splice(i,1)}for(let i=steeds.length-1;i>=0;i--)if(steeds[i].gone)steeds.splice(i,1);if(showAl())for(const a of allies)stepMate(a,dt);stepArrows(dt);if(S)stepBolts(dt);if(mode==='play'||mode==='end')updatePlayer(dt)}
  for(let i=units.length-1;i>=0;i--)if(units[i].gone)units.splice(i,1);step15(dt);step16(dt);wet17(dt);step18(dt);step19(dt);step20();step21(dt);step22(dt);
  for(const a of allies){if(a.dead||a.run>.15)continue;a.kick=Math.max(0,(a.kick||0)-dt*3);a.t-=dt;if(S&&S.hold&&!a.bow){a.t=Math.max(0,a.t);a.aim=Math.min(1,a.aim+dt*3);continue}a.aim=a.t<2.2||a.kick>0?Math.min(1,a.aim+dt*3):Math.max(0,a.aim-dt*1.5);if(a.t<=0){if(mode==='play'&&!S.tut&&showAl()&&!(P.rot>0&&a.r3!=null)&&units.some(u=>!u.dead&&u.z>-90&&u.z<a.z-3))allyShot(a,S.ally+(P.out?.15:0));else a.t=rr(.4,2)}}
  for(let i=bombs.length-1;i>=0;i--){const b=bombs[i];b.t+=dt;b.v.y-=(b.g??9.8)*dt;if(b.hm){if(b.hm.dead){const n=units.filter(u=>!u.dead&&Math.hypot(u.x-b.m.position.x,u.z-b.m.position.z)<50);b.hm=n[R()*n.length|0]}if(b.hm){V.set(b.hm.x,gy(b.hm.x,b.hm.z)+1,b.hm.z).sub(b.m.position).normalize().multiplyScalar(72);b.v.lerp(V,Math.min(1,dt*(2.5+b.t*5)));b.m.quaternion.setFromUnitVectors(V2.set(0,1,0),V.copy(b.v).normalize())}}
    if(b.rk===1){for(let i=0;i<3;i++)smoke.emit(b.m.position.x,b.m.position.y,b.m.position.z,rr(-.4,.4),rr(0,.6),rr(-.4,.4),.2,1.2,rr(.5,1),cS,.5)}b.m.position.addScaledVector(b.v,dt);if(!b.rk)b.m.rotation.x+=dt*9;const p=b.m.position;fire.emit(p.x,p.y+.09,p.z,0,1,0,.12,0,.2,cF,1);smoke.emit(p.x,p.y,p.z,0,.3,0,.12,.4,.6,cS,.4);if(p.y<gy(p.x,p.z)+.12||b.t>4||b.rk&&units.some(u=>!u.dead&&Math.hypot(u.x-p.x,u.z-p.z)<1.3&&p.y<gy(u.x,u.z)+2.4)){explode(p,0,b.r);scene.remove(b.m);bombs.splice(i,1)}}
  // 遠くの煙と火縄の煙
  if((amb-=dt)<0){amb=.35;const x=[-46,38,-14][R()*3|0];smoke.emit(x,gy(x,-120)+1,-120,rr(-.3,.3),rr(1.5,2.6),0,3,1.5,rr(7,10),cBk,.4,-.05,.1);smoke.emit(rr(-24,24),.5,rr(-60,-16),.3,.05,0,rr(5,9),.4,7,cS,.075,0,.1);if(R()<.3&&mode!=='title')fire.emit(x,gy(x,-120)+1,-120,0,1,0,3,1,.8,cF2,.7)}
  if(rig.visible&&gun.visible&&P.swap>.6&&R()<dt*14){V.set(.03,.05,-.03);gun.localToWorld(V);smoke.emit(V.x,V.y,V.z,0,.16,0,.012,.05,.9,cS,.35,0,.2)}
  smk*=Math.exp(-dt*(.07+wind*.09));scene.fog.density=uDen.value=wx.den+(S&&!S.as&&!P.vc?smk*.024*clamp(1+(P.z+4)/14,0,1):0);
  step2x(dt);nightT(dt);step3x(dt);step4x(dt);step5x(dt);step6(dt);step7(dt);step8(dt);step11(dt);step13(dt);if(ring.length)stepRing(dt);smoke.step(dt);fire.step(dt);
  flash=Math.max(0,flash-dt*13);flashL.intensity=flash*110;step14(dt);boomL.intensity*=Math.exp(-dt*7);
  if(rumble){let s=0;for(const u of units)if(u.kind==='cav'&&!u.noHorse&&u.run>.3)s+=1/(1+Math.pow(Math.abs(u.z-cam.position.z)/28,2));rumble.gain.setTargetAtTime(muted||mode==='paused'||mode==='up'?0:Math.min(2.4,s*.5),ac.currentTime,.15);if(mode==='play'&&!calm)shake=Math.max(shake,Math.min(.3,s*.045))}
}
function render(){
  cull=!CM&&!P.vc&&(mode==='play'||mode==='photo')||mode==='paused'||mode==='up';{const w=P.air?P.air.yaw:P.yaw;cfx=-Math.sin(w);cfz=-Math.cos(w)}
  for(const k in parts)parts[k].n=0;low.n=0;lodD=((touch?[21,12,8][lite]:30)*Math.max(1,50/cam.fov))**2;drawCrowd();units.forEach(drawUnit);if(mode!=='title'&&mode!=='how'){if(P.z>-80&&showAl())allies.forEach(drawUnit);if(!S.tut&&!S.gen)mates.forEach(drawUnit);ring.forEach(drawUnit);if(S.gen)squad.forEach(drawUnit);me.gsd=!!S.gen;riders.forEach(drawUnit);if(msgR)drawUnit(msgR);if(CM&&CM.near&&!P.ride){me.x=P.x;me.z=P.z;me.yaw=P.yaw+PI;me.sw=Math.max(.05,.62-CM.t*.12);me.gp=1.1;me.run=.5;drawUnit(me)}steeds.forEach(drawUnit);drawArrows()}draw2x();draw3x();draw4x();draw5x();draw7();draw8();draw10();draw13();draw14();draw15();draw16();draw18();draw19();draw21();draw22();if(!S||!S.as&&!S.xm)decor.forEach(drawUnit);
  if(!S||!S.pl)for(let [ni,[x,y,z]] of nob.entries()){if(red()&&S.xm!=='sana')z=TK-z-(z?0:5);else if(S&&(S.wl||S_('siro','mato','yabu'))&&z<0)continue;J(M2,null,x,gy(x,z)+.6,z,0,z>0?PI:.0);M2.scale(SC.set(1.7,1.7,1.7));put('po',M2,cWh);HL=NBH[ni];put('nb',M2,cNo);HL=0}
  if(!red()&&!(S&&S.pl))for(let i=0;i<20;i++){const x=-57+i*6;{const z=-203-(i%3)*5;J(M2,null,x,gy(x,z)+1.4,z)};M2.scale(SC.set(2.5,2.5,2.5));put('po',M2,cWh);put('fl',M2,C$('#9c1a10'))}
  ol22();for(const k in parts){const p=parts[k];p.m.count=p.n;if(p.H)p.H.needsUpdate=true;p.m.instanceMatrix.needsUpdate=true;p.m.instanceColor.needsUpdate=true}
  low.m.count=low.n;low.m.instanceMatrix.needsUpdate=low.m.instanceColor.needsUpdate=lowA.needsUpdate=lowB.needsUpdate=true;
  nearG();drawAll();
  if(CM&&!CM.s&&CM.t>.75){CM.s=1;grab()}
}
function ui(dt){lay13();hmT-=dt;ptT-=dt;$('hm').style.opacity=clamp(hmT*6,0,1);$('pts').style.opacity=clamp(ptT*3,0,1);wht*=Math.exp(-dt*6);$('wht').style.opacity=clamp(wht+flash*.05,0,1);$('hurt').style.opacity=S&&mode!=='title'&&mode!=='how'?clamp((1-S.php/CONFIG.playerHp)*.9+Math.max(0,.35-P.hurtT),0,1):0;
  if(mode!=='play')return;hud();loadUi();$('kb').firstChild.style.width=P.ki+'%';$('mb').firstChild.style.width=S.mor+'%';if(duel){$('lb').hidden=false;const nm=duel.name||'武田勝頼';if($('lb').nm!==nm){$('lb').nm=nm;$('lb').firstChild.data=nm}$('lh').style.width=Math.max(0,duel.hp/duel.max*100)+'%'};radar();
  {const b=$('bH'),w=!!(P.wA||P.wL);if(b.hidden===w)b.hidden=!w;if(w){const t=P.bd?'巻く<br>'+Math.round(P.bd*100)+'%':'手当て<br>'+(P.wA&&P.wL?'腕と足':P.wA?'腕':'足');seth(b,t)}
   const y=$('bY'),c=Math.ceil(P.yariW||0),t=S.gen?(c?'砲撃<br>'+c:'砲撃<br>要請'):'合図<br>'+(P.yari>0?'槍ぶすま':S.brk>0?'乱れ':lab8());const yb=document.querySelector('#cmd [data-c=yari]');{const q=c&&!(P.yari>0)?'槍ぶすま '+c:'槍ぶすま';seth(yb,q);yb.disabled=c>0}seth(y,t);y.disabled=S.gen?c>0:false;y.className=P.yari>0||S.st==='adv'&&!S.gen?'go':'';
   const q=$('ts');if(q.hidden===!!P.tsu)q.hidden=!P.tsu;if(P.tsu)$('tv').style.width=clamp(P.tsu.v,0,1)*100+'%'}
  {const t=P.fd&&!P.blade&&!P.air?Math.round(P.fd)+'m'+(P.bow&&P.fd>CONFIG.bowRange?' 遠い':!P.bow&&!S.gen&&P.fd>55?' 少し上へ':''):'';seth($('rg'),t)}
  if(S.gen){airHud();const w=GG[P.mg|0],t=P.air?'燃料　あと'+Math.ceil(P.air.fuel)+'秒':P.rel>0?w.t+'　交換中':w.t+'　'+S.mag[P.mg|0]+' / '+w.mag;seth($('gm'),t)}
  let ch=0;for(const f of feeds){f.t-=dt;if(f.t<=0)ch=1}if(ch){feeds.splice(0,9,...feeds.filter(f=>f.t>0));$('feed').innerHTML=feeds.map(f=>`<div>${f.s}</div>`).join('')}
  const x=$('x'),g=9+(P.bow&&!P.blade?(1-P.dr)*12:0)+P.kick*26+Math.abs(P.vx)*4;x.style.opacity=P.ads>.5||P.swap<.5||P.blade?0:.9;x.className=foe?'foe':'';const c=x.children;c[0].style.top=-g-10+'px';c[1].style.top=g+'px';c[2].style.left=-g-10+'px';c[3].style.left=g+'px';
  [...$('ammo').children].forEach((e,i)=>{const v=S.guns[i];e.className=v<=0?'r':'';e.firstChild.style.width=(1-v/S.reload)*100+'%'})}
/* 見取り図：上が自分の向き。赤=敵, 青=味方, 金=本陣 */
let rT=0;const rc=$('rd').getContext('2d');
function radar(){if(rT++%5)return;const A=P.air||P,c=rc,k=80/(P.air?100:46),cy=Math.cos(A.yaw),sy=Math.sin(A.yaw),q=(x,z)=>{const dx=x-A.x,dz=z-A.z;return[84+(dx*cy-dz*sy)*k,84+(dx*sy+dz*cy)*k]};c.clearRect(0,0,168,168);c.save();c.beginPath();c.arc(84,84,80,0,7);c.fillStyle='rgba(15,10,6,.55)';c.fill();c.clip();
  c.strokeStyle='#d99a3d';c.lineWidth=3;for(const [a,b,d,e] of [red()&&S.xm!=='sana'?[-19,TZ,19,TZ]:[-19,FZ,19,FZ],...SEG]){c.beginPath();c.moveTo(...q(a,b));c.lineTo(...q(d,e));c.stroke()}c.strokeStyle='rgba(130,170,190,.7)';c.lineWidth=7;c.beginPath();for(let x=-60;x<=60;x+=20)c.lineTo(...q(x,rz(x)));c.stroke();
  const dot=(l,f,r)=>{c.fillStyle=f;for(const u of l){if(u.dead)continue;const [x,y]=q(u.x,u.z);c.beginPath();c.arc(x,y,u.boss?r*1.9:r,0,7);c.fill()}};dot(mates,'#7fb0ff',3.2);if(S.gen)dot(squad,'#7fb0ff',3.6);dot(riders,'#7fb0ff',4);dot(steeds.filter(h=>h!==P.ride&&!h.down),'#ffffff',3.2);dot(mates.filter(m=>m.rt),'#6ff0c0',4.5);dot(S.nt?units.filter(u=>u.to||distP(u)<16):units,'#ff5a3c',4);dot(units.filter(u=>u.cap&&!u.flee),'#ffc24a',5);c.restore();c.fillStyle='#fff';c.beginPath();c.moveTo(84,75);c.lineTo(91,92);c.lineTo(77,92);c.fill();
  if(S.as&&lord&&!lord.dead){let [x,y]=q(lord.x,lord.z);const d=Math.hypot(x-84,y-84),m=Math.min(1,74/(d||1));x=84+(x-84)*m;y=84+(y-84)*m;c.fillStyle='#ffc24a';c.beginPath();c.moveTo(x,y-9);c.lineTo(x+8,y);c.lineTo(x,y+9);c.lineTo(x-8,y);c.fill()}}
function shadowOn(v){if(ren.shadowMap.enabled===v)return;ren.shadowMap.enabled=v;sun.castShadow=v;scene.traverse(o=>{if(o.material)[].concat(o.material).forEach(m=>m.needsUpdate=true)})}
function quality(){lite6(ql==='low'?2:ql==='auto'?(ANDR?1:lite):0);size()}
let vW=0,vH=0;
const vw22=()=>ren.domElement.clientWidth||innerWidth,vh22=()=>ren.domElement.clientHeight||innerHeight;
/* 横に広い画面では、左右の見える幅を88度までにする。広すぎると、はしの人が横に太って見える */
const HM22=Math.tan(44*PI/180),fov22=()=>{const m=Math.atan(HM22/cam.aspect)*360/PI;if(cam.fov>m)cam.fov=m;return cam.fov};
function size(){vW=vw22();vH=vh22();ren.setPixelRatio(pr);ren.setSize(vW,vH,false);cam.aspect=vW/vH;fov22();cam.updateProjectionMatrix();if(FX)FX.fit()}
let last=0,ft=0,fc=0;
function frame(now){requestAnimationFrame(frame);if(vw22()!==vW||vh22()!==vH)size();const raw=Math.min(.25,(now-last)/1000||0);last=now;let dt=Math.min(.05,raw);
  auto6(raw);
  if(mode==='lay')return;if(mode==='photo'){phoStep(dt);render();ui(dt);return}if(mode==='paused'||mode==='up'){render();return}
  if(slow>0){slow-=dt;dt*=.3}else if(mode==='play'&&!$('cmd').hidden)dt*=.35;update(dt);camera(dt);render();ui(dt)}

/* ===== 操作 ===== */
const touches=new Map();let lockT=0; // 固定した直後のマウスの飛びは無視する
const lookOn=(el,down)=>{el.addEventListener('pointerdown',e=>{e.preventDefault();try{el.setPointerCapture(e.pointerId)}catch(_){}touches.set(e.pointerId,[e.clientX,e.clientY]);down&&down(e)});
  el.addEventListener('pointermove',e=>{if(mode!=='play'&&mode!=='photo')return;if(document.pointerLockElement===cv){if(el===cv&&performance.now()-lockT>120&&Math.abs(e.movementX)<200&&Math.abs(e.movementY)<200)look(e.movementX,e.movementY);return}const p=touches.get(e.pointerId);if(!p)return;look(e.clientX-p[0],e.clientY-p[1]);p[0]=e.clientX;p[1]=e.clientY});
  for(const n of ['pointerup','pointercancel'])el.addEventListener(n,e=>touches.delete(e.pointerId))};
lookOn(cv,e=>{if(e.pointerType==='touch'){if(!touch){touch=true;document.body.classList.add('touch')}return}if(mode!=='play')return;if(e.button===2){if(P.tsu)return tsuPull();P.blade||gunG()?P.guard=true:P.wantAds=true;return}if(!document.pointerLockElement&&!cv.tried){cv.tried=1;lock();return}shoot()});
addEventListener('pointerup',e=>{if(e.button===2)P.wantAds=P.guard=false;else if(e.target===cv&&e.pointerType!=='touch')loose()});addEventListener('contextmenu',e=>e.preventDefault());
lookOn($('bF'),()=>shoot());$('bF').addEventListener('pointerup',loose);$('bF').addEventListener('pointercancel',()=>{P.drawing=false;P.dr=0});
{const e=$('ld2');let y=null;e.addEventListener('pointerdown',v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(_){}y=v.clientY});e.addEventListener('pointermove',v=>{if(y!=null&&v.clientY-y>26){y=null;loadStep()}});for(const k of ['pointerup','pointercancel'])e.addEventListener(k,()=>y=null)}
$('bY').addEventListener('pointerdown',e=>{e.preventDefault();if(S&&S.gen)return yari();$('cmd').hidden=!$('cmd').hidden});for(const b of document.querySelectorAll('#cmd button[data-c]'))b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();cmd(b.dataset.c)});$('bH').addEventListener('pointerdown',e=>{e.preventDefault();heal()});
$('gm').addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();genReload()});addEventListener('pointercancel',()=>{P.trig=false});addEventListener('blur',()=>{P.trig=false});
$('bW').addEventListener('pointerdown',e=>{e.preventDefault();setBow(!P.bow)});
for(const k of ['pointerup','pointercancel'])$('bA').addEventListener(k,()=>{if(P.guard){P.guard=false;$('bA').className=''}});
$('bJ').addEventListener('pointerdown',e=>{e.preventDefault();vault()});$('bK').addEventListener('pointerdown',e=>{e.preventDefault();if(mode==='play'&&!P.vault&&!P.dn)setBlade(!P.blade)});
$('bA').addEventListener('pointerdown',e=>{e.preventDefault();if(P.dn)return;if(P.tsu)return tsuPull();if(P.blade||gunG()){P.guard=true;$('bA').className='on';return}P.wantAds=!P.wantAds;$('bA').className=P.wantAds?'on':''});
$('bG').addEventListener('pointerdown',e=>{e.preventDefault();bomb()});$('bV').addEventListener('pointerdown',e=>{e.preventDefault();chgDn()});for(const k of ['pointerup','pointercancel','pointerleave'])$('bV').addEventListener(k,()=>chgUp());
{const s=$('stick'),n=s.firstChild,mv=e=>{const r=s.getBoundingClientRect();let x=(e.clientX-r.left-r.width/2)/40,y=(e.clientY-r.top-r.height/2)/40;const l=Math.max(1,Math.hypot(x,y));x/=l;y/=l;stick.x=Math.abs(x)<.15?0:x;stick.y=Math.abs(y)<.15?0:-y;n.style.transform=`translate(${x*32}px,${y*32}px)`};let on=null;
  s.addEventListener('pointerdown',e=>{e.preventDefault();on=e.pointerId;try{s.setPointerCapture(on)}catch(_){}mv(e)});s.addEventListener('pointermove',e=>{if(e.pointerId===on)mv(e)});for(const k of ['pointerup','pointercancel'])s.addEventListener(k,e=>{if(e.pointerId===on){on=null;stick.x=stick.y=0;n.style.transform=''}})}
addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;const k=e.key.toLowerCase();keys[k]=1;if(k==='escape'&&mode==='photo')return phoOut();if(k==='escape'||k==='p')return pause();if(mode!=='play'||e.repeat)return;if(k==='g')bomb();if(k==='q')chgDn();if(k==='r')loadStep();if(k==='c')yari();if(k==='4')cmd('adv');if(k==='5')cmd('hold');if(k==='6')cmd('back');if(k==='h')heal();if(k==='x'||k==='control')crouch();if(k==='9')rotate();if(k==='7')drum();if(k==='8')conch();if(k==='1')setBow(false);if(k==='2')setBow(true);if(k==='3'&&!P.vault&&!P.dn)setBlade(true);if(k===' '){e.preventDefault();vault()}if(k==='f'&&!P.vault&&!P.dn)setBlade(!P.blade);if(k==='shift'&&!P.blade)P.wantAds=!P.wantAds});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=0;if(e.key.toLowerCase()==='q')chgUp()});
document.addEventListener('pointerlockchange',()=>{if(!document.pointerLockElement&&mode==='play'&&!touch&&cv.locked)pause();cv.locked=!!document.pointerLockElement;lockT=performance.now()});
function pause(){if(mode==='play'){mode='paused';show('paused');if(jetG)jetG.gain.setTargetAtTime(0,ac.currentTime,.05);if(rumble)rumble.gain.setTargetAtTime(0,ac.currentTime,.05)}else if(mode==='paused')resume()}
function resume(){initAudio();$('ok').blur();mode='play';show(null);lock()}
function home(){rkEl.hidden=true;rkT9=0;tw13=null;$('msg').style.top='';document.body.classList.remove('shi','rkon');DR=false;ring.length=0;gts.length=0;lostUi(1);armed();crowdReset();setSun(9);P.air=null;jet.visible=false;document.body.classList.remove('air');if(jetG)jetG.gain.value=0;const sv=store.get('save');$('cont').hidden=!sv;if(sv)try{const q=JSON.parse(sv);$('cont').textContent='続きから（'+(q.wave===5?'総攻め':(q.wave+1)+'番隊')+'）'}catch(e){$('cont').hidden=true}CM=null;document.body.classList.remove('cine','tut');tip('');field(false);S=null;scene2();P.ride=P.tsu=null;P.wA=P.wL=P.bd=0;steeds.length=0;smk=0;unwall();P.out=false;P.dn=0;document.body.classList.remove('gen','tk','duel','xm');weather(WX[1]);units.length=0;clear15();mode='title';carUi();P.wantAds=false;$('bA').className='';$('best').hidden=!best;$('best').textContent=`最高記録 ${best.toLocaleString()}点`;show('title')}
const tap=(id,f)=>$(id).onclick=()=>{initAudio();f()};
tap('go',()=>modes());tap('achb',showAch);tap('gnx',()=>{home();open('gen')});tap('tutb',()=>{start('tut');beginWave()});tap('forb',forge);tap('zukb',zukan);tap('setb',sets);tap('nx',()=>{const t=$('nx').tn,q=$('nx').iy,z=$('nx').tb;home();z?tabi():q?ichi():t?tenka():tale()});uiX();ui18();
tap('cont',()=>{try{S=JSON.parse(store.get('save'));shot=null;beginWave()}catch(e){store.del('save');home()}});tap('ok',()=>{$('ok').blur();start(kind);beginWave()});
tap('re',()=>{S=JSON.parse(ck);S.fence=Math.max(S.fence,CONFIG.fenceHp*.55);shot=null;beginWave()});for(const e of document.querySelectorAll('.bk'))e.onclick=home;$('hbk').onclick=()=>modes();$('quit2').onclick=()=>modes();
$('sup').onclick=e=>{const b=e.target.closest('button');if(b)supTap(b)};tap('hlb',()=>show('hlp'));tap('hlx',()=>show('how'));
$('sv').onclick=async()=>{const b=await (await fetch(cardU)).blob(),f=new File([b],'nagashino.jpg',{type:'image/jpeg'});try{if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:'長篠の戦い'});return}}catch(e){if(e.name==='AbortError')return}const a=document.createElement('a');a.href=cardU;a.download='nagashino.jpg';a.click()};
$('again').onclick=home;
for(const e of document.querySelectorAll('.cof'))if(/^https:\/\//.test(COFFEE)){e.href=COFFEE;e.hidden=false}$('quit').onclick=home;$('res').onclick=resume;$('pau').onclick=pause;
$('picks').onclick=e=>{const b=e.target.closest('button');if(!b||mode!=='up')return;UPS.find(u=>u.id===b.dataset.u).f();S.wave++;beginWave()};
$('snd').onclick=()=>{muted=!muted;if(rainG)rainG.gain.value=wx.rain&&!muted?.13:0;$('wave').setAttribute('d',muted?'M17 9.5l5 5M22 9.5l-5 5':'M16.5 9a4 4 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11')};
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});addEventListener('resize',size);addEventListener('orientationchange',()=>{for(const t of [60,250,600,1200])setTimeout(size,t)});

/* ===================================================================
   追加の遊び：夜戦・追撃戦・殿・勝ち抜き戦・物語、出世と家来、鍛冶場、図鑑、設定
   =================================================================== */
function bossN(){return W().name}
function red(){return !!(S&&(S.tk||S.xm==='rear'||S.xm==='sana'))}   // 自分が武田側か
/* 戦の一覧。g=分類, b=一字の印, m=かかる時間のめやす, h=支度の画面に出す説明 */
const MO={
  main:{g:'def',b:'柵',t:'出陣',d:'五つの隊から三重の柵を守り、最後は敵の本陣へ',m:'約8分',h:'三重の柵を守りぬき、最後は武田の本陣へ攻め込みます。柵が破られても、二回までは次の柵へ下がれます。'},
  night:{g:'def',b:'夜',t:'夜戦',d:'松明の明かりだけを頼りに、三つの隊を防ぐ',m:'約4分',h:'夜にまぎれて敵が来ます。松明を持った敵が目印です。持っていない敵は、近くに来るまで見えません。'},
  rear:{g:'mis',b:'殿',t:'殿（しんがり）',d:'武田軍の最後尾に残り、勝頼が逃げる時をかせぐ',m:'約3分',h:'武田軍の一人として、織田・徳川軍の追っ手を食い止めます。勝頼が逃げきるまで耐えれば勝ち。抜けられすぎると負けです。'},
  day:{g:'def',b:'今',t:'今日の合戦',d:'毎日変わる特別ルールで、三つの隊を防ぐ',m:'約4分'},
  ro:{g:'def',b:'籠',t:'長篠城の籠城',d:'城の壁の上から、はしごを登る敵を落とす',m:'約3分',h:'武田軍に囲まれた長篠城に立てこもります。壁の上から、はしごを登る敵を落としてください。援軍が着くまで耐えれば勝ちです。'},
  sana:{g:'def',b:'真',t:'真田丸',d:'大坂の陣。引きつけて撃ち、最後は打って出る',m:'約3分',h:'1614年、大坂冬の陣。赤い鎧の真田軍の一人として、出丸（城の外に出っぱった陣地）を守ります。敵をたくさん追い返したら、門を開けて打って出ます。'},
  naka:{g:'atk',b:'間',t:'天守の中',d:'城の部屋を一つずつ取り、城主の間へ',m:'約3分',h:'城の建物の中で戦います。ふすまに近づくと開き、中の敵が出てきます。部屋の敵を全部倒すと、その部屋を取れます。薬や小判が見つかることもあります。7つ取ると、奥の城主の間が開きます。'},
  siro:{g:'atk',b:'城',t:'攻城戦',d:'橋をかけ、丸太で門を突き、井楼から飛びこむ',m:'約3分',h:'城を攻め落とします。はじめに、右の板を3枚運んで堀に橋をかけます。一つ目の門は丸太で突き、二つ目の門は井楼（車のついた高い見張り台）に登って飛びこえます。竹束（弾よけの竹のたば）や丸太は、体を当てると押せます。最後に城代と戦います。'},
  hata:{g:'mis',b:'旗',t:'旗取り合戦',d:'敵の旗をうばい、自分の陣へ持ち帰る',m:'約4分',h:'1、光の柱を目ざして走り、敵の旗のそばで「旗を抜く」を押します。2、抜いた旗を持って、自分の旗まで走ります。着くと1本です。先に3本取れば勝ちです。敵も自分の旗を取りに来るので、取った敵を斬って取り返します。'},
  cart:{g:'mis',b:'荷',t:'兵糧の荷車',d:'米を積んだ荷車を、敵から守って運ぶ',m:'約2分',h:'荷車は、近くに自分がいて、まわりに敵がいないときだけ進みます。敵を追い払いながら、北の陣まで届けてください。'},
  goei:{g:'mis',b:'護',t:'若殿の護衛',d:'大将の若殿を守り、敵の中を抜ける',m:'約2分',h:'取り残された若殿を守って、味方の陣まで帰ります。若殿が倒れたら負けです。自分が離れすぎると、若殿は止まってしまいます。'},
  endl:{g:'try',b:'限',t:'無限の乱戦',d:'力尽きるまで戦い、倒した数を競う',m:'何分でも',h:'終わりのない乱戦です。倒すほど段が上がり、敵が増えます。2段ごとに武将が現れます。'},
  yabu:{g:'try',b:'射',t:'流鏑馬',d:'走る馬の上から、弓で的を射る',m:'約1分',h:'馬はひとりでに走ります。左に見える的を、弓で射てください。3本走って、的に当てた数で決まります。「引く」を押し続けて、指を離すと放ちます。'},
  mato:{g:'try',b:'的',t:'鉄砲の的当て',d:'70秒で、いくつの的を撃ち抜けるか',m:'約1分',h:'火縄銃で的をねらいます。真ん中に近いほど高い点です。弾込めの速さも勝負です。'},
  nohe:{g:'',b:'野',t:'野戦',d:'広い野原で、敵の大将を討ち取る',m:'約2分'},
  fune:{g:'atk',b:'船',t:'船いくさ',d:'敵の船へ飛び移り、4そうを奪う',m:'約2分',h:'海の上の戦いです。船の先まで進んで「飛び移る」を押すと、となりの船へ跳びます。船の敵を全部倒すと、次の船へ進めます。最後の船で、水軍の頭と戦います。'},
  machi:{g:'atk',b:'町',t:'城下町の戦い',d:'家にはさまれた道で、四つの辻を取る',m:'約2分',h:'城のまわりの町で戦います。辻（道が十字にまじわる所）に近づくと、路地から敵が出てきます。四つの辻を取ったら、門の前の大将を倒してください。'},
  haya:{g:'mis',b:'伝',t:'伝令の早駆け',d:'馬で障害物をよけて、書状を届ける',m:'約1分',h:'馬はひとりでに走ります。左の丸を左右に動かして、壁をよけてください。低い柵は「跳ぶ」で跳びこえます。時間のうちに四つの道を走りきれば成功です。'},
  hime:{g:'mis',b:'姫',t:'篠姫を助けろ',d:'敵の陣屋から助け出し、いっしょに帰る',m:'約3分',h:'篠姫が、敵の陣の奥に捕まっています。北の陣屋まで進み、見張りの旗本を倒して助けてください。帰り道は、敵が追ってきます。篠姫も薙刀で戦います。'},
  kiba:{g:'try',b:'駆',t:'馬上の一騎打ち',d:'馬ですれちがう一瞬に、槍で突く',m:'約2分',h:'敵と馬で向かい合って走ります。相手の頭の上のしるしが緑に光ったら「突く」。あぶないときは「受ける」を押し続けると受け流せます。三回突かれると負けです。'},
  tou:{g:'try',b:'塔',t:'百段の塔',d:'一段ごとに敵を倒して、100段目を目ざす',m:'10段で約1分半',h:'部屋の敵を全部倒すと、次の段へ登ります。10段ごとに強い武者がいます。10段登るたびに、次はその続きから始められます。家来は連れて行けません。'},
  ban:{g:'free',b:'盤',t:'陣取り盤',d:'将棋のように駒を動かし、相手の大将を取る',m:'約5分',h:''},
  tsuku:{g:'free',b:'作',t:'自分で作る戦',d:'敵の数、天気、大将などを好きに決める',m:'自由',h:'下の欄で、戦の中身を決めてください。決めた内容は、次に遊ぶときも残ります。'},
  kan:{g:'free',b:'観',t:'合戦を見る',d:'空を飛んで、敵と味方の戦いを見物する',m:'何分でも',h:'自分は戦いません。左の丸で動き、画面をなぞって向きを変えます。援軍を呼ぶボタンで、戦を大きくできます。一時停止のボタンから写真もとれます。'},
  yado:{g:'free',b:'宿',t:'夜の陣地',d:'戦の前の夜。味方と話し、飯をたく',m:'約2分',h:'戦のない、静かな夜です。火のまわりの味方に近づくと話せます。かまで飯をたいて食べると、次の戦で傷が浅くなります。奥の寝床で眠ると朝になります。'},
  boss:{g:'atk',b:'将',t:'総大将戦',d:'柵を越えて本陣へ。武田勝頼を討ち取る',m:'約3分',h:'柵を越えて、武田の本陣へ攻め込みます。'},
  chase:{g:'atk',b:'追',t:'追撃戦',d:'馬で駆け、逃げる武田軍を追う',m:'約2分',h:'馬に乗って、逃げる武田軍を追います。はねるか斬って数を減らすと、最後に猛将の馬場信春が立ちはだかります。逃がしすぎると負けです。'},
  tk:{g:'atk',b:'武',t:'武田軍で攻める',d:'武田の騎馬武者になって、馬防柵を破る',m:'約3分'},
  duel:{g:'try',b:'抜',t:'勝ち抜き戦',d:'武田の武将8人と、刀だけで一騎打ち',m:'約3分',h:'兵が見守る中で、武将8人と一人ずつ戦います。飛び道具は使えません。勝つたびに体力が少し戻ります。'},
  gen:{g:'try',b:'現',t:'現代編',d:'現代の装備で、大軍を相手に無双する',m:'約4分'},
  tut:{g:'try',b:'練',t:'練習',d:'撃つ、込める、斬る、受けるを順に覚える',m:'約1分'},
};
MO.dai={g:'atk',b:'決',t:'大決戦',d:'三つの戦が、休みなく続く。最後は三人の猛将',m:'約4分',h:'朝もやの野原から始まり、騎馬隊と鬼の面の隊、最後は三人の武将と、休みなしで戦います。次の戦へ進むと、傷と矢がもどります。倒すたびに、体力も少しもどります。'};MO.mitu={g:'def',b:'三',t:'三つの戦場',d:'左・中・右の戦場を、走って助けに回る',m:'約3分',h:'三つの場所で、同時に戦いが起きます。上の数字が0になった場所は、くずれます。<b>赤い旗</b>の所へ急ぎましょう。自分がそばにいると、数字が増えます。二つくずれると負けです。馬に乗ると速く動けます。'};MO.sen={g:'try',b:'千',t:'千人の大乱戦',d:'一振りで何人もなぎ倒し、千人の敵を破る',m:'約4分',h:'敵の千人が、すき間なく押しよせます。敵は弱く、一振りで何人も倒せます。倒すたびに、体力が少しもどります。ときどき、強い武将が入ってきます。'};MO.zen={g:'try',b:'滅',t:'全滅するまで',d:'新手は来ない。最後の一人まで戦う',m:'約3分',h:'敵も味方も、新しい兵は来ません。倒れた味方は、もどってきません。のこり十人になると、敵が必死になります。'};
MO.oke={g:'atk',b:'桶',t:'桶狭間',d:'大雨にまぎれて近づき、今川義元を討つ',m:'約3分',h:'1560年。織田信長の少ない兵が、今川義元の大軍を破った戦いです。雨のあいだは敵が気づきにくいので、<b>近くまで進みます</b>。雨がやんだら、いっせいにかかります。信長の家来が書いた記録にも、はげしい雨がふったとあります。'};MO.kawa={g:'atk',b:'川',t:'川中島',d:'霧が晴れると上杉の大軍。謙信の太刀を受けろ',m:'約4分',h:'1561年。武田信玄と上杉謙信の、いちばん大きな戦いです。武田の軍で戦います。謙信が馬で斬りこんできたら、そちらを向いて<b>「受ける」</b>を押し続けます。馬の謙信が信玄に斬りかかった話は有名ですが、本当かどうかは分かっていません。'};MO.seki={g:'atk',b:'関',t:'関ヶ原',d:'小早川の軍を動かし、石田三成の本陣へ',m:'約5分',h:'1600年。徳川家康の東軍と、石田三成の西軍の戦いです。東軍で戦います。途中で、右の方にいる小早川の軍に、鉄砲を撃って問いかけます。この「問い鉄砲」は、あとから作られた話だという研究もあります。'};MO.osa={g:'atk',b:'坂',t:'大坂夏の陣',d:'幸村の赤い隊と、家康の本陣へ三度の突撃',m:'約5分',h:'1615年。真田幸村（信繁）が、徳川家康の本陣へ突っこんだ戦いです。敵を減らして前へ進むと、一度の突撃が終わります。三度くり返すと本陣です。家康と斬り合う場面は、このゲームの作り話です。'};
MO.shi={g:'story',b:'史',t:'史実の長篠',d:'柵づくりから武田軍の総くずれまで、史料の順番のとおりに通して戦う',m:'約8分',h:'<b>途中で画面が切りかわらない、ひと続きの戦</b>です。織田・徳川軍の鉄砲足軽として、「信長公記」という昔の記録の順番で戦います。左に、その時に何があったかが出ます。<br>勝頼は必ずにげのび、歴史は変わりません。縄をしばる仕事や、馬場信春との一騎打ちなど、自分がする事は作り話です。鉄砲の数や、三列で交代して撃ったかどうかは、研究者の間でも意見が分かれています。'};
const TABS=[['story','長編'],['def','守る'],['atk','攻める'],['mis','任務'],['try','腕試し'],['free','自由']];
const ITEMS={none:{t:'身軽',d:'何も持たず、少し速く走れる'},tate:{t:'手盾',d:'「受ける」で弾や矢も防ぐ。「盾でなぐる」で敵を押し飛ばす'},shuri:{t:'手裏剣',d:'15枚。すばやく続けて投げる。敵の動きが止まる'},ishi:{t:'投石ひも',d:'石をふり回して投げる。遠くまで飛び、当たると敵が倒れこむ'}};
/* 出世：手柄がたまると位が上がり、連れて行ける家来が増える */
const CAR=[[0,'足軽'],[200,'足軽小頭'],[700,'足軽大将'],[1600,'侍大将'],[3200,'家老'],[6000,'大名']];
const RETS=['弥七','又吉','権太','与助','源蔵'];
const car=Object.assign({m:0,g:0},store.get('car',{})),carLv=()=>{let i=0;CAR.forEach((c,j)=>{if(car.m>=c[0])i=j});return i};
function carUi(){const i=carLv(),n=CAR[i+1];$('car').innerHTML=`<b>${CAR[i][1]}</b><span>手柄 ${car.m}${n?` / ${n[0]}`:''}</span><span>家来 ${i}人</span><span>小判 ${car.g}</span><i style="width:${n?(car.m-CAR[i][0])/(n[0]-CAR[i][0])*100:100}%"></i>`}
function earn(win){S.eg='';if(S.tut||S.kan)return;const a=carLv(),m=Math.round((S.score/(S.gen?300:120)+(win?60:0))*[.7,1,1.4][S.lv??1]*(1+.06*(CS.ten||0))),ng=S.y||S.day?0:income(),g=Math.round(m*.6)+(S.cp||0)*12+ng;car.m+=m;car.g+=g;store.set('car',car);const b=carLv();S.eg=`手柄 +${m}　小判 +${g}`+(ng?`　うち年貢 ${ng}`:'')+(S.tm?`　${S.tm}`:'')+(b>a?`　「${CAR[b][1]}」に出世した！　家来が${b}人に`:'');if(b>a)setTimeout(()=>vo('appare',1),1700)}
/* 鍛冶場：小判で強くする */
const FO=[['cut','切れ味','近くの武器の威力が上がる',5],['load','手早い弾込め','弾込めが速くなる',5],['arm','鎧','受ける傷が減る',5],['bow','矢づくり','持てる矢が4本ずつ増える',5],['bomb','火薬づくり','焙烙玉が1つずつ増える',2]];
const fo=store.get('forge',{}),foC=k=>60*((fo[k]||0)+1);
function forgeIn(){S.shp=S.arm=1;if(S.day||S.gen||S.tut)return;S.shp=1+.12*(fo.cut||0);S.arm=1-.06*(fo.arm||0);S.reload*=Math.pow(.93,fo.load||0);S.maxYa+=4*(fo.bow||0);S.maxBomb+=fo.bomb||0;lootIn()}
function forge(){$('fg').textContent=`小判 ${car.g}`;$('fl').innerHTML=FO.map(([k,t,d,n])=>{const l=fo[k]||0,mx=l>=n;return`<li><div><b>${t}</b><span>${d}</span><i>${Array.from({length:n},(_,j)=>`<u${j<l?' class="on"':''}></u>`).join('')}</i></div><button data-k="${k}" ${mx||car.g<foC(k)?'disabled':''}>${mx?'極めた':foC(k)+'枚'}</button></li>`}).join('');show('forge')}
/* 武将図鑑：討ち取った相手の、史実の説明が読める */
const ZK=[
  ['山県昌景','武田四天王のひとり。赤い鎧でそろえた「赤備え」を率いました。長篠の戦いで討ち死にしました。'],
  ['武田信廉','信玄の弟。絵がうまく、父や母の肖像画を残しました。信玄によく似ていて、影武者をつとめたと伝わります。'],
  ['小幡一党','上野国（今の群馬県）の武士たち。赤い鎧の騎馬隊で知られ、『信長公記』では三番目に攻めかかりました。'],
  ['武田信豊','信玄のおい。『信長公記』では、黒い鎧でそろえた隊として出てきます。'],
  ['馬場信春','武田四天王のひとり。負けが決まったあと、殿（しんがり）として勝頼を逃がし、討ち死にしました。'],
  ['土屋昌続','信玄に近くで仕えた武将。長篠で柵に取りつき、鉄砲に撃たれて倒れたと伝わります。'],
  ['真田信綱','真田昌幸の兄で、真田家の当主。長篠で弟の昌輝とともに討ち死にしました。'],
  ['真田昌輝','信綱の弟。兄とともに長篠で討ち死にし、真田家は三男の昌幸が継ぎました。'],
  ['原昌胤','陣を張る場所を決める役目をつとめた武将。長篠で討ち死にしました。'],
  ['内藤昌秀','武田四天王のひとり。昌豊の名でも知られます。長篠で討ち死にしました。'],
  ['跡部勝資','勝頼を近くで支えた重臣。1582年、武田家が滅びるときまで仕えました。'],
  ['小山田信茂','甲斐の郡内（今の山梨県東部）の領主。1582年、最後に勝頼を裏切ったと伝わります。'],
  ['武田勝頼','信玄の子で、武田家の当主。長篠では生きのびましたが、1582年に織田・徳川軍に攻められ、武田家は滅びました。'],
  ['大久保忠世','徳川家康の家臣。長篠での活躍を、織田信長にほめられたと伝わります。のちに小田原城の城主になりました。'],
  ['鬼頭三郎太','戦場で何度も出会う好敵手。このゲームのために作った武将で、実際にはいません。'],
  ['今川義元','駿河・遠江・三河を治めた大名。「海道一の弓取り」と呼ばれましたが、1560年の桶狭間の戦いで討たれました。'],
  ['上杉謙信','越後（今の新潟県）の大名。戦の強さから「越後の龍」と呼ばれ、武田信玄と川中島で何度も戦いました。'],
  ['島左近','石田三成の重臣。「三成に過ぎたるもの」とうたわれるほどの武将でした。関ヶ原の戦いで討ち死にしたと伝わります。'],
  ['石田三成','豊臣秀吉に仕えた武将。関ヶ原で西軍を率いて敗れ、1600年に京都で処刑されました。'],
  ['井伊直政','徳川四天王のひとり。武田の赤備えを受けつぎ、「井伊の赤鬼」と呼ばれました。'],
  ['本多忠朝','本多忠勝の次男。1615年、大坂夏の陣で討ち死にしました。'],
  ['徳川家康','江戸幕府を開いた将軍。大坂夏の陣では、真田隊に本陣まで攻めこまれましたが、逃げのびました。'],
  ['斎藤利三','明智光秀の重臣。山崎の戦いのあと捕らえられました。娘の福は、のちの春日局です。'],
  ['本多忠勝','徳川四天王のひとり。名槍「蜻蛉切」で知られ、一生に一度も傷を負わなかったと伝わります。'],
];
const zk=new Set(store.get('zukan',[]));
function zuk(n){if(zk.has(n)||!ZK.some(z=>z[0]===n))return;zk.add(n);store.set('zukan',[...zk]);feed('図鑑に加わった：'+n);if(zk.size>=ZK.length)ach('zuk')}
function zukan(){$('zn').textContent=`${zk.size} / ${ZK.length}　討ち取った武将の説明が読めます。`;$('zl').innerHTML=ZK.map(([n,d])=>zk.has(n)?`<li class="on"><b>${n}</b><span>${d}</span></li>`:'<li><b>？？？</b><span>まだ討ち取っていない</span></li>').join('');show('zukan')}
/* 設定 */
const SETROWS=()=>[
  {k:'bgm',h:'音楽',o:[[1,'あり','太鼓、三味線、笛。ピンチになると曲が速くなる'],[0,'なし','合戦の音だけにする']],v:muOn,set:v=>{muOn=v;store.set('bgm',v)}},
  {k:'vib',h:'振動',o:[[1,'あり','撃つ、斬る、傷を受けるときに震える（iPhoneは震えません）'],[0,'なし','震えない']],v:vib,set:v=>{vib=v;store.set('vib',v);vibe(60)}},
  {k:'op',h:'開戦の場面',o:[[1,'あり','敵の武将が名乗り、両軍が声を上げる。触るととばせる'],[0,'なし','すぐに戦いを始める']],v:opOn,set:v=>{opOn=v;store.set('op',v)}},
  {k:'en',h:'一斉撃ちの演出',o:[[1,'あり','総撃ちのとき、横から見た場面になる'],[0,'なし','いつもの見え方のまま']],v:enS,set:v=>{enS=v;store.set('en',v)}},
  {k:'bo',h:'ボタンの濃さ',o:[[1,'ふつう','はっきり見える'],[.62,'うすい','後ろの戦場が見えやすい'],[.36,'とてもうすい','場所を覚えた人に']],v:btO,set:v=>{btO=v;store.set('bo',v);$('touch').style.opacity=v}},
  {k:'q',h:'画質',o:[['auto','自動','重いときだけ、自動で軽くする'],['low','軽い','影を消し、遠くの兵を減らす。カクカクする人に'],['mid','ふつう','影あり。遠くの兵は少なめ'],['high','きれい','全部のせ。新しい機種に']],v:ql,set:v=>{ql=v;store.set('q',v);quality()}},
  {k:'la',h:'ことば / Language',o:[['ja','日本語','声は日本語のままです'],['en','English','Voices stay in Japanese']],v:lang,set:v=>{lang=v;store.set('lang',v);langIn()}}];
function sets(){kind='set';setUi();show('sets')}
/* ----- 戦えらび ----- */
let tab=store.get('tab2','story');if(!TABS.some(t=>t[0]===tab))tab='def';
function modes(){if(S||mode!=='title')home();$('tabs').innerHTML=TABS.map(([k,t])=>`<button role="tab" data-t="${k}" aria-selected="${tab===k}">${t}</button>`).join('');
  if(tab==='story'){const c=Math.min(STORY.length,store.get('story',0));$('ml').innerHTML=`<button class="mc" data-k="tabi"><b class="bd">旅</b><span><strong>天下への旅</strong><small>桶狭間から大坂まで、同じ仲間と有名な戦をめぐる</small><em>${TV8?`${path8()[TV8.i]?path8()[TV8.i].y+'年　'+path8()[TV8.i].n:'旅の終わり'}　仲間${TV8.sq.length}人`:'新しい旅'}</em></span></button><button class="mc" data-k="shi"><b class="bd">史</b><span><strong>史実の長篠</strong><small>${MO.shi.d}</small><em>新しい戦　${MO.shi.m}</em></span></button><button class="mc" data-k="story"><b class="bd">物</b><span><strong>ある足軽の一日</strong><small>名もない足軽になって、長篠の戦いを最初から最後まで戦う。全5章</small><em>${c>=STORY.length?'読み終えた':c?`第${c+1}章から`:'第1章から'}　1章 約2分</em></span></button><button class="mc" data-k="tenka"><b class="bd">天</b><span><strong>天下統一</strong><small>尾張の国から始めて、15の国を一つずつ手に入れる</small><em>${TK2.y}年　${TK2.own.length} / ${Object.keys(KUNI).length}か国</em></span></button><button class="mc" data-k="ichi"><b class="bd">日</b><span><strong>長篠の一日</strong><small>本当にあった順番で、朝から夕方までをたどる</small><em>戦った場面 ${IC.filter((q,i)=>q.k&&icD.includes(i)).length}/${IC.filter(q=>q.k).length}</em></span></button>`}
  else $('ml').innerHTML=Object.entries(MO).filter(([,m])=>m.g===tab).map(([k,m])=>{const no=k==='gen'&&!got.has('win');return`<button class="mc" data-k="${k}" ${no?'disabled':''}><b class="bd">${m.b}</b><span><strong>${m.t}</strong><small>${no?'総大将戦か出陣に勝つと開く':m.d}</small><em>${m.m}</em></span></button>`}).join('');show('modes')}
/* ----- 物語 ----- */
const STORY=[
  {t:'夜明け前',k:'night',o:{one:1,role:'teppo'},x:'天正三年五月、三河国。太吉は、村から集められた足軽だった。\n手わたされた火縄銃は、思ったよりずっと重い。\n「眠るなよ。武田は夜でも来る」\n組頭がそう言ったとき、闇の向こうで、松明がひとつ揺れた。'},
  {t:'赤い騎馬',k:'main',o:{one:1,role:'teppo'},x:'夜が明けた。となりで震えていた弥七が、霧の先を指さす。\n赤い鎧の騎馬隊が、地面を鳴らして近づいてくる。\n「あれが山県の赤備えか」\n太吉は火縄に息を吹きかけた。柵の内側で、三千の銃口が上がる。'},
  {t:'名のある敵',k:'duel',o:{duels:1},x:'煙の中から、一人の武将が柵の前に進み出た。\n「われは土屋昌続。わしと戦う者はおらぬか」\n誰も動かない。気づくと、太吉は刀をにぎって柵を越えていた。\n兵たちの輪が、二人をとり囲む。'},
  {t:'総攻め',k:'boss',o:{role:'teppo'},x:'昼すぎ、敵の足が止まった。\n「今だ、押し出せ！」\n柵の門が開き、味方が野原へあふれ出す。\n目ざすは丘の向こう、「大」の旗がひるがえる武田の本陣だ。'},
  {t:'追い風',k:'chase',o:{role:'kiba'},x:'武田軍がくずれた。\n太吉は、主を失った馬の背に飛び乗る。\nだが、逃げる敵の最後に、ただ一人こちらを向いて立つ老将がいた。\n馬場信春。味方を逃がすため、死に場所をここに決めた男だった。'},
];
const TEND='日が沈み、野原は静かになった。\n老将は最後まで一歩も退かず、武田勝頼は遠く甲斐へ逃げのびた。\n弥七が水筒を差し出す。「生きてるな、太吉」\n太吉はうなずいて、朝よりも重くなった銃を肩にかついだ。\n村へ帰ろう。田植えが、まだ終わっていない。';
function tale(){const c=store.get('story',0),e=c>=STORY.length,q=STORY[c];$('tt').textContent=e?'終章　帰り道':`第${c+1}章　${q.t}`;$('tx').innerHTML=(e?TEND:q.x).split('\n').map(l=>`<p>${l}</p>`).join('');$('tg').textContent=e?'はじめから読む':'この章を始める';$('t0').hidden=!c||e;$('tn').textContent=e?'太吉と弥七は、この物語のために作った人物です。':'難しさは、支度で選んだ「'+LV[SET.lv].t+'」です。';show('tale')}
function storyWin(){const n=S.sy+1;if(n>store.get('story',0))store.set('story',n);if(n>=STORY.length)ach('story')}
/* ----- 家来：自分についてきて戦う ----- */
const ROF=[[-2.3,.6],[2.3,.6],[-3.7,-.6],[3.7,-.6],[.8,3],[-1.2,3.2],[1.7,3.6]];
function retIn(){const no=S.shi||S_('ro','sana','mato','yabu','kiba','haya','kan','yado','tou');for(let i=mates.length-1;i>=0;i--)if(mates[i].rt)mates.splice(i,1);if(S.gen||S.tut||S.day||S.xm==='duel'||no)return;const n=carLv();if(RV.w>=5)mates.push({kind:'mate',rt:1,name:RVN,k:5,nf:1,cap:1,ox:-1,oz:-4.8,oy:0,hx:0,hz:0,x:-1,z:-5,yaw:PI,side:1,ph:0,gp:0,run:0,c:C$('#6b1f2a'),t:R(),sword:true,rh:7});for(let i=0;i<n;i++)mates.push({kind:'mate',rt:1,name:RETS[i],k:i,nf:1,ox:ROF[i][0],oz:-4.8,oy:0,hx:0,hz:0,x:ROF[i][0],z:-5,yaw:PI,side:1,ph:R()*6,gp:0,run:0,c:C$('#1f7a62'),t:R(),sword:i%2===1,rh:4+(CS.dojo||0)})}
function retStep(){for(const m of mates)if(m.tmp){m.tmp.t-=dt0;if(m.tmp.t<0||m.dead||(S.as&&m.tmp.z>P.z+16)){m.tmp=null;m.hx=m.ox;m.hz=m.oz}else{m.hx=m.tmp.x;m.hz=m.tmp.z}}const c=Math.cos(P.yaw),s=Math.sin(P.yaw);for(const a of mates)if(a.rt){const [x,z]=ROF[a.k];if(P.out){a.hx=P.x+x*c+z*s;a.hz=P.z-x*s+z*c;if(Math.hypot(a.x-P.x,a.z-P.z)>55&&!a.dead){a.x=P.x+z*s*2;a.z=P.z+z*c*2+3}}else{a.hx=x*1.4;a.hz=-4.8}if(!P.out||a.hz>FZ-1)a.hz=Math.min(a.hz,FZ-1)}}
/* ----- 毎こま共通：家来、鉄砲隊、寝返り、太鼓 ----- */
const gts=[];
let dt0=.02;
function common(dt){dt0=dt;retStep();umaStep();if(S.tk)return;rivalT(dt);P.drW=Math.max(0,(P.drW||0)-dt);P.cnW=Math.max(0,(P.cnW||0)-dt);stepGt(dt);
  if((S.wave>=1||S.nt)&&S.xm!=='chase'&&S.xm!=='rear'&&!S_('cart','goei','yabu','mato')&&(S.gtT-=dt)<0){S.gtT=rr(38,52);if(!(S.as&&S.front<CZ+60)&&!(lord&&lord.dead))gunTeam()}
  if(!S.btd&&!S.day&&!S.one&&(S.xm?S_('rear','nohe','endl'):S.wave>=2)&&(S.btT-=dt)<0){S.btd=1;S.mor>58&&cos.length?turnFoe():turnMate()}}
/* 敵の鉄砲隊：横にならび、号令でいっせいに撃つ。構えたら、しゃがむか盾で防ぐ */
function gunTeam(){const n=S.lv===0?5:S.hard?8:7,cx=S.as?clamp(P.x+rr(-9,9),-30,30):rr(-9,9),st=S.as?(P.out?P.z:-6)-rr(25,31):-rr(33,39),g={l:[],k:0,t:1.6,said:0};for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*1.15,u=spawn('foot',x,st-(S.as?30:52),{extra:true,x0:x});Object.assign(u,{gun:true,sword:false,gq:g,stop:st+(i%2)*.5,tx:x/1.4,aim:0,to:0});g.l.push(u)}gts.push(g);if(!herald('敵の鉄砲隊が前へ出ております。頭を低く'))feed('敵の鉄砲隊が来る')}
function stepGt(dt){for(let i=gts.length-1;i>=0;i--){const g=gts[i],l=g.l.filter(u=>!u.dead&&!u.gone&&!u.flee&&u.gq);if(!l.length){gts.splice(i,1);continue}
    if(g.k>0){if((g.k-=dt)<=0){g.k=0;g.t=rr(6.5,8.5);gtFire(l)}}else if(l.every(u=>u.z>=u.stop-.2)&&(g.t-=dt)<0){g.k=2;feed('敵の鉄砲隊が構えた！');pts(touch?'「しゃがむ」か盾で防げ':'X でしゃがむか、盾で防げ')}}}
function gtFire(l){sfx.boom();const n=l.length;l.forEach(u=>later(R()*240,()=>{if(u.dead||mode!=='play')return;u.kick=1;V.set(u.x,gy(u.x,u.z)+1,u.z+1.1);gunSmoke(V,V2.set(0,0,1),.8);sfx.far(pan3(u.x),.8);if(R()<.42){const m=pick(R()<.35&&!red()&&!S.as?allies.filter(a=>!a.flank):mates.filter(a=>!a.rt),u,44);if(m)fell(m,0,1,1)}}));
  later(260,()=>{if(mode!=='play'||P.dn)return;const u=l[0],o=P.out&&cover(u);if(o){sfx.wood(0);return pts('物陰が弾を防いだ')}if(P.guard&&S.item==='tate'&&P.blade)return bullet(u,18);sfx.whiz(R()*2-1);if(R()<(1-Math.pow(.87,n))*(P.cr?.12:1)*(P.out?1:.55)*(P.sp>2.5?.6:1)*(1-smk*.5))hurt(S.hard?30:20);else if(P.cr)pts('弾が頭の上をぬけた')})}
/* 弾を受ける：盾を構えて、敵の方を向いていれば防げる */
function bullet(u,d){if(S.mel==='tessen'&&P.guard&&P.blade&&Math.abs(angP(u))<1.15&&(T-P.gt<.5||R()<.5)){sfx.clang(0,.9);P.gk=1;V.set(0,0,-.8).applyQuaternion(cam.quaternion).add(cam.position);sparks(V.x,V.y,V.z,18);return pts('鉄扇で弾をはらった！')}if(S.item==='tate'&&P.guard&&P.blade&&Math.abs(angP(u))<1.15){if(S.sdh>0){S.sdh-=.6;S.sdh<=0&&(S.sdh=0);sfx.wood(0);shake=Math.max(shake,.5);P.gk=1;pts(S.sdh?'盾で弾を防いだ':'盾が割れた！');if(!S.sdh)S.item='broken';return}}hurt(d)}
/* 寝返り（史実にはない、ゲームの作り話） */
const cTr=()=>C$('#6a2f8f');
function turnMate(){const l=mates.filter(m=>!m.dead&&!m.rt&&!m.helping),c=l[R()*l.length|0];if(!c)return;l.sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z));const q=l.slice(0,S.lv===0?6:10);for(const m of q)m.c=cTr();feed('紫に変わった味方が、あやしい');
  later(4500,()=>{if(mode!=='play')return;let n=0;for(const m of q){if(m.dead||m.helping){m.c=red()?cRed:cAl;continue}const u=spawn('foot',m.x,m.z,{extra:true,x0:m.x});Object.assign(u,{gun:false,sword:m.sword,c:cTr(),yaw:m.yaw,dp:-99,to:0});m.dead=.001;m.back=14;m.tr=1;m.r={in:0,on:1,x:m.x,y:-6,z:m.z,vx:0,vy:0,vz:0,a:-PI/2,b:0,va:0,vb:0};n++}if(n){say('寝返りだ！','紫の兵は、もう敵だ',2300);sfx.cry(.22);morale(-8)}})}
function turnFoe(){const c=cos.find(c=>c.st!=='rout'&&c.l.length>4);if(!c)return turnMate();const d=mates.filter(m=>!m.rt).sort((a,b)=>(b.dead?1:0)-(a.dead?1:0));let i=0;c.st='rout';for(const u of c.l){if(u.dead)continue;u.gone=1;const m=d[i++];if(!m)break;Object.assign(m,{dead:0,r:null,x:u.x,z:u.z,yaw:0,tg:null,c:cTr(),tr:1})}say('敵の一隊が寝返った！','紫の兵が、味方に加わる',2300);sfx.cry(.24);morale(12)}
/* ----- 太鼓とほら貝を自分で鳴らす ----- */
let drumS=0,drumT=-9,drumI=.5;
function drum(){if(mode!=='play'||S.tk||S.gen||S.tut||P.dn)return;tone('sine',125,46,.42,.95,.7);hiss('lowpass',850,100,.09,.5,.4);const g=T-drumT;drumT=T;if(g>.2&&g<1.4&&(drumS<2||Math.abs(g-drumI)<drumI*.3)){drumS++;drumI=drumS<=2?g:mix(drumI,g,.4)}else drumS=1;if(P.drW>0)return pts('ドン');
  if(drumS>=6){drumS=0;P.drW=30;P.chg=8;morale(15);$('cmd').hidden=true;say('味方がふるい立つ！','太鼓の音で、8秒のあいだ強くなる',1800);later(200,()=>sfx.cry(.28))}else pts('ドン　'+drumS+' / 6')}
function conch(){if(mode!=='play'||S.tk||S.gen||S.tut||P.dn)return;if(P.cnW>0)return pts('息をととのえている　'+Math.ceil(P.cnW));P.cnW=40;$('cmd').hidden=true;sfx.horn();later(900,()=>sfx.cry(.2));morale(7);if(S.brk>0){S.brk=0;S.st='hold'}let n=0;for(const m of mates)if(m.dead&&!m.tr&&!m.rt&&n<14){m.back=Math.min(m.back,m.dead+rr(.2,2));n++}const c=[...cos].sort((a,b)=>Math.hypot(a.x-P.x,a.z-P.z)-Math.hypot(b.x-P.x,b.z-P.z))[0];if(c&&R()<.45)coRout(c,'ほら貝におびえて、敵の隊がくずれた');say('ほら貝が鳴りひびく','倒れた味方の代わりが駆けつける',1700)}
/* ----- しゃがむ・草に隠れる・盾 ----- */
const tate=new THREE.Group();rig.add(tate);tate.visible=false;tate.scale.setScalar(.72);
{const m=std({vertexColors:true,roughness:.85}),o=new THREE.Mesh(merge([...[-.2,-.067,.067,.2].map((x,i)=>at(Bx(.128,.8,.022),i%2?'#8a6a44':'#75552f',x)),at(Bx(.54,.045,.03),'#3f2c1a',0,.27,-.012),at(Bx(.54,.045,.03),'#3f2c1a',0,-.27,-.012),at(Bx(.05,.3,.04),'#2a1c12',0,0,.03)]),m);o.frustumCulled=false;tate.add(o)}
function crouch(){if(S_('kiba','haya','yado','kan'))return;if(mode!=='play'||S.gen||S.tut||P.ride||P.vault||P.dn)return;P.cr=P.cr?0:1;$('bC').innerHTML=P.cr?'立つ':'しゃ<br>がむ'}
function crouchT(dt){if(P.ride||P.dn)P.cr=0;P.crk=(P.crk||0)+((P.cr?1:0)-(P.crk||0))*Math.min(1,dt*10);const h=!!(P.cr&&P.out&&T-(P.loud??-9)>2.5&&P.sp<2.7&&!units.some(u=>!u.dead&&!u.flee&&distP(u)<4));if(h!==!!P.hid){P.hid=h;if(mode==='play')pts(h?'草に隠れた':'見つかった')}
  {const b=$('bC'),t=P.cr?'立つ':'しゃ<br>がむ';if(b._h!==t)seth(b,t);b.disabled=!!P.ride;b.className=P.hid?'on':''}
  tate.visible=S.item==='tate'&&P.blade&&!S.gen;if(tate.visible){const g=P.guard?1:0,k=Math.min(1,dt*12);tate.p=(tate.p||0)+(g-(tate.p||0))*k;tate.bs=Math.max(0,(tate.bs||0)-dt*3);const q=Math.max(tate.p,Math.min(1,tate.bs*2)),bq=Math.sin(tate.bs*PI)*.42;tate.position.set(mix(-.42,-.1,q),mix(-.5,-.37,q)-(P.gk||0)*.04,mix(-.55,-.62,q)+(P.gk||0)*.05-bq);tate.rotation.set(mix(-.2,0,q),mix(.7,.05,q),mix(.12,0,q))}}
/* ----- 三重の柵：破られたら、次の柵まで下がって戦う ----- */
const lost=[],spare=[];
{const m=std({map:tWood,roughness:.85});for(const [z,brk,to] of [[-13,1,lost],[-24,1,lost],[9,0,spare],[16,0,spare]]){const L=[];for(let i=0;i<34;i++){const x=-19+i*1.15,y=gy(x,z);if(brk){if(R()<.35)continue;const h=rr(.35,.95);L.push([x,y+h/2-.1,z+rr(-.3,.3),rr(-.5,.5),R()*6,rr(-.4,.4),1,h,1]);if(R()<.3)L.push([x+.5,y+.09,z+rr(-.6,.6),PI/2,rr(-.5,1.5),0,.8,1.6,.8])}else{L.push([x,y+.65,z,0,R()*6,0,1,1.45,1]);if(i%3===1)for(const h of [.42,.86,1.2])L.push([x,y+h,z+.06,0,0,PI/2,.72,3.6,.72])}}const o=still(Cy(.055,.066,1,7),m,L,false);o.visible=false;to.push(o)}}
function lostUi(off){const v=!off&&S&&!S.as&&!S.tut&&!S.tk&&!S.day,f=S?S.fl|0:0;lost.forEach((o,i)=>o.visible=!!v&&f>i);spare.forEach((o,i)=>o.visible=!!v&&f<=i);$('blk').style.opacity=0}
function fallBack(){S.fl=(S.fl|0)+1;const n=['','二の柵','三の柵'][S.fl];S.fence=CONFIG.fenceHp;S.holdFall=T;$('blk').style.opacity=1;setTimeout(()=>$('blk').style.opacity=0,650);sfx.boom();sfx.horn();P.tsu=null;if(P.ride)mount();P.out=false;P.vault=null;P.cr=0;P.lx=P.lz=0;P.x=0;P.z=.3;P.yaw=P.pitch=0;P.guard=false;if(P.blade)setBlade(false);
  for(const u of units){if(u.dead){if(u.z>-20)u.gone=1;continue}if(u.lord)continue;u.inn=false;u.cl=null;u.wp=null;u.hop=u.kn=0;u.tg=null;if(u.z>-46)u.z-=24}for(const m of mates){if(m.rt||m.helping)continue;m.dead=0;m.r=null;m.x=m.hx+rr(-1,1);m.z=Math.min(-4.5,m.hz+6);m.tg=null}for(const a of allies)if(a.dead){a.dead=0;a.r=null;a.x=a.hx;a.z=a.hz}
  arrows.length=0;S.mor=Math.max(48,S.mor);S.st='hold';S.brk=0;S.fw=0;fenceFx.fix(1);$('fw').firstChild.textContent=n;lostUi();$('blk').style.opacity=1;say(n+'へ下がれ！',S.fl===2?'ここが最後の柵だ':'柵はあと一つ残っている',2600);feed('柵が破られた');labels()}
/* ----- 夜 ----- */
let ntOn=false;const nL=[],bzP=[[-5.4,-4.6],[5.4,-4.6]];let bz=null;
function night(v){if(v===ntOn)return;ntOn=v;uE.value=v?0:1;if(!bz){bz=still(merge([at(new THREE.CylinderGeometry(.3,.17,.34,10,1,true),'#1a1614',0,1.1,0),...[0,2.1,4.2].map(a=>at(segLoft([Math.sin(a)*.2,1,Math.cos(a)*.2],[Math.sin(a)*.42,0,Math.cos(a)*.42],.02,.02,5),'#1a1614'))]),std({vertexColors:true,side:THREE.DoubleSide}),bzP.map(([x,z])=>[x,gy(x,z),z]),false);for(let i=0;i<4;i++){const l=new THREE.PointLight('#ff9a48',0,i<1?26:15,1.5);l.visible=false;scene.add(l);nL.push(l)}}
  bz.visible=v;for(const l of nL)l.visible=v;scene.traverse(o=>{if(o.material)for(const m of [].concat(o.material))if(m.envMapIntensity!=null){m.userData.e0??=m.envMapIntensity;m.envMapIntensity=m.userData.e0*(v?.07:1)}})}
function nightT(dt){if(!ntOn)return;const f=.85+Math.sin(T*11)*.08+Math.sin(T*17)*.07;for(const [x,z] of bzP)if(R()<dt*24)fire.emit(x+rr(-.12,.12),gy(x,z)+1.25,z,0,1.6,0,.42,-.25,.55,R()<.5?cF:cF2,.8);nL[0].position.set(0,2.6,-4.6);nL[0].intensity=34*f;
  const l=units.filter(u=>u.to&&!u.dead&&u.kind==='foot');for(const u of l)if(R()<dt*(distP(u)<50?22:9))fire.emit(u.x+Math.cos(u.yaw)*-.34,gy(u.x,u.z)+1.95,u.z+.25,0,1.2,0,.34,-.14,.42,R()<.5?cF:cF2,.95);l.sort((a,b)=>distP(a)-distP(b));for(let i=1;i<4;i++){const u=l[i-1];if(u&&distP(u)<60){nL[i].position.set(u.x,gy(u.x,u.z)+2.1,u.z+.5);nL[i].intensity=22*f}else nL[i].intensity=0}}
/* ----- 追撃戦・殿・勝ち抜き戦 ----- */
const DUEL=['土屋昌続','原昌胤','真田昌輝','真田信綱','内藤昌秀','山県昌景','馬場信春','武田勝頼'],RC=[0,-42],ring=[];
const lv3=(a,b,c)=>S.lv===0?a:S.hard?c:b;
function put1(x,z){P.out=true;P.x=x;P.z=z;if(P.ride){P.ride.x=x;P.ride.z=z}}
function beginX(){if(X2[S.xm]){S.mor=60;S.xt=0;S.xb=0;S.ev=0;S.hits=0;S.next=9;if(S_('mato','yabu'))S.bombs=0;return X2[S.xm].begin()}S.mor=60;S.esc=0;S.xt=0;S.xb=0;S.rnT=.2;S.ev=0;S.fence=CONFIG.fenceHp;const k=S.xm;
  if(k==='chase'){S.goal=lv3(32,48,65);S.lim=lv3(52,45,32);put1(0,-24);for(const m of mates){m.x=m.ox;m.z=-14-rr(0,8)}say('逃がすな！','逃げる武田軍を馬で追え',2600)}
  if(k==='rear'){S.len=120;S.lim=lv3(30,20,14);put1(0,-31);S.front=-42;for(const m of mates)if(!m.rt){m.x=m.ox*1.1;m.z=-36+m.oy}if(!P.bow&&!P.blade&&S.role!=='teppo')setBlade(true);say('ここで食い止めろ','勝頼様が逃げきるまで、抜かせるな',2800);for(let i=0;i<14;i++)spawnExtra()}
  if(k==='duel'){S.di=0;S.dw=1.6;S.duels=S.duels||DUEL.length;S.bombs=0;put1(0,-37);P.bow=false;P.blade=false;P.blade=true;labels();for(const m of mates){m.hx=m.x=0;m.hz=m.z=400}steeds.length=0;ring.length=0;for(let i=0;i<34;i++){const a=i/34*PI*2,d=11.6+(i%2)*1.1,x=RC[0]+Math.sin(a)*d,z=RC[1]+Math.cos(a)*d;ring.push({kind:'ally',x,z,yaw:a+PI,side:1,ph:R()*6,gp:0,run:0,c:Math.cos(a)>0?cAl:cRed,t:rr(0,4),kn:0,vic:0,sword:i%3===0})}say('勝ち抜き戦',S.duels>1?'武将8人に、刀で勝ちぬけ':'一対一の勝負だ',2300)}}
function stepRing(dt){for(const a of ring){a.t-=dt;if(a.t<0){a.t=rr(1.5,5);a.vic=rr(.5,1.3)}a.vic=Math.max(0,a.vic-dt);a.hop=a.vic>0?Math.abs(Math.sin(T*7+a.ph))*.12:0}}
function ringIn(){for(const q of [P,lord]){if(!q||q.dead)continue;const x=q.x-RC[0],z=q.z-RC[1],d=Math.hypot(x,z);if(d>10){q.x=RC[0]+x/d*10;q.z=RC[1]+z/d*10}}}
function xChamp(name,x,z,hp,hd){lord=spawn('foot',x,z,{lord:true,champ:true,boss:true,extra:true,name,hp,max:hp,c:C$(name==='本多忠勝'?'#1b1d24':'#24222b')});Object.assign(lord,{gun:false,sword:true,t:1.6,wait:0,awake:1,hd,to:0});duel=lord;$('lb').hidden=false;sfx.horn();sfx.taiko();return lord}
/* 逃げていく敵 */
function runner(){const cav=R()<.22,x=clamp(P.x+rr(-24,24),-40,40),z=Math.min(-6,P.z+(Math.cos(P.yaw)<0?-1:1)*rr(24,44)),u=spawn(cav?'cav':'foot',x,Math.max(z,-115),{extra:true,x0:x});Object.assign(u,{rn:1,gun:false,sword:R()<.4,yaw:PI,run:1,hp:cav?1:CONFIG.footHp,max:CONFIG.footHp,v:cav?rr(5,6.2):rr(2.7,3.7),tx:x})}
function stepRun(u,dt){anim(u,dt);if(u.stun>0){u.stun-=dt;u.run*=1-Math.min(1,dt*6);return}if(fightT(u,dt))return;const x=u.x+Math.sin(T*.8+u.ph)*2.2;u.t-=dt;goTo(u,x,u.z-8,u.v,dt);bump(u,.4);if(u.kind==='cav'){u.gp-=dt*u.v*.98;u.rear=0;u.low=0}if(R()<dt*3)smoke.emit(u.x,gy(u.x,u.z)+.15,u.z,0,.8,0,.4,1.3,.9,cD,.3);
  if(!u.sn&&u.kind==='foot'&&distP(u)<4){u.sn=1;if(R()<.35){u.rn=0;u.dp=-99;u.hp=CONFIG.footHp;u.tg=P;return}}if(u.kind==='foot'&&(u.ck=(u.ck||rr(0,1))-dt)<0){u.ck=1;if(R()<.22&&pick(mates,u,4)){u.rn=0;u.dp=-99;return}}if(u.z<-172){u.gone=1;S.esc++}}
function xHud(){const k=S.xm;if(X2[k])return X2[k].hud();if(k==='chase')return S.xb?'馬場信春を討て':`追撃　あと${Math.max(0,S.goal-S.kills)}人　逃げた敵 ${S.esc}/${S.lim}`;if(k==='rear')return`殿　勝頼まであと ${(Math.max(0,1-S.xt/S.len)*3).toFixed(1)}km　抜けた敵 ${S.esc}/${S.lim}`;return`${Math.min(S.duels,S.di+1)}人目 / ${S.duels}人`}
function xFlow(dt){const k=S.xm;S.xt+=dt;if(X2[k])return X2[k].flow(dt);
  if(k==='chase'){if(!S.xb){if((S.rnT-=dt)<0){S.rnT=rr(.2,.5);if(units.filter(u=>u.rn&&!u.dead).length<42)runner();if((S.fgT=(S.fgT??1)-1)<0){S.fgT=6;nearJoin()}}if(S.esc>=S.lim)return finish(false,'敵を逃がしすぎた');if(S.kills>=S.goal){S.xb=1;const s=Math.sin(P.yaw),c=Math.cos(P.yaw);xChamp('馬場信春',clamp(P.x-s*17,-36,36),clamp(P.z-c*17,-160,-14),46*lv3(.6,1,1.3),1.12);say('馬場信春','ここから先は、一歩も通さぬ',2800)}}else if(!lord){S.xw=(S.xw||0)+dt;if(S.xw>3)finish(true)}}
  else if(k==='rear'){for(const u of units)if(!u.dead&&!u.lord&&u.z>-9){u.gone=1;S.esc++;if(S.esc%5===0)feed('敵が抜けていった')}if(S.esc>=S.lim)return finish(false,'追っ手に突破された');const t=S.xt,E=[[16,()=>gunTeam()],[34,()=>xCav(5)],[52,()=>{xChamp('本多忠勝',P.x+rr(-6,6),P.z-24,40*lv3(.6,1,1.3),1.1);say('本多忠勝','徳川の本多忠勝、参る',2600)}],[78,()=>gunTeam()],[90,()=>xCav(7)],[104,()=>say('あと少しだ','勝頼様の旗が、山の向こうへ消えていく',2400)]];if(S.ev<E.length&&t>E[S.ev][0])E[S.ev++][1]();if(t>=S.len){S.score+=2500;finish(true)}}
  else{if(lord&&!lord.dead)return;if((S.dw-=dt)<0){if(S.dl){S.dl=0;S.di++;if(S.di>=S.duels)return finish(true);S.dw=1.2;return}const i=S.di;S.dl=1;S.dw=2.6;const nm=S.tn!=null?S.fn.replace('大将',['先手','副将','大将'][i]):DUEL[i];xChamp(nm,RC[0],RC[1]-7,(24+i*10)*lv3(.6,1,1.25),lv3(.85,1,1.1)+i*.09);say(nm,i===7?'わしが武田勝頼だ。来い':'いざ、勝負',2100)}}}
function xCav(n){const x=P.x+rr(-6,6);for(let i=0;i<n;i++){const u=spawn('cav',x+(i-(n-1)/2)*2.2,P.z-66-R()*4,{extra:true});u.tx=P.x+(i-(n-1)/2)*2.2}sfx.cry(.16);feed('騎馬が来る')}
function xBattle(dt){if(X2[S.xm]){S.mor+=(50-S.mor)*dt*.012;P.chg=Math.max(0,(P.chg||0)-dt);P.chgW=Math.max(0,(P.chgW||0)-dt);return X2[S.xm].battle(dt)}S.mor+=(50-S.mor)*dt*.012;P.chg=Math.max(0,(P.chg||0)-dt);P.chgW=Math.max(0,(P.chgW||0)-dt);const k=S.xm;
  if(k!=='duel'){if(k==='chase')army(dt,CZ+30);else{if(!S.sqI){S.sqI=1;sqSet(1);for(const q of SQ){q.bx=(q.i-3)*9.5;q.bz=-40}}S.front=-42;for(const q of SQ)sqGo(q,q.bx,q.bz+Math.sin(T*.2+q.i*2)*3,20,-64,-12,dt,S.st==='back')}common(dt);stepCos(dt);if(S.st==='adv'&&(S.stT-=dt)<0)S.st='hold';
    if(k==='rear'){if((exT-=dt)<0){exT=rr(.35,.85);if(units.filter(u=>u.extra&&!u.dead&&!u.d2).length<lv3(30,48,58))spawnExtra()}if((arT-=dt)<0){arT=rr(8,12);arrowRain(0)}if((oaT-=dt)<0){oaT=rr(9,13);arrowRain(1)}}stepMsg(dt)}
  if((dinT-=dt)<0){dinT=rr(.12,.55);const p=rr(-1,1);k==='duel'?R()<.3&&vo(BARK,rr(.1,.3),p,rr(.2,.5),rr(.9,1.1)):R()<.55?sfx.clang(p,rr(.03,.1)):R()<.5?sfx.scream(p,rr(.04,.11)):vo(BARK,rr(.08,.24),p,rr(.4,.85),rr(.88,1.12))}}
/* ----- 結果の画像 ----- */
function nick(){const u=S.ut||{g:0,c:0,b:0},w=S.uw||{g:0,c:0,b:0},g=u.g+w.g,c=u.c+w.c,b=u.b+w.b;return (S.ff||0)>=4?'味方泣かせ':S.xm==='duel'&&S.di>=8?'無敗の剣':(S.fame||0)>=6?'武将狩り':(S.mk||0)>=8?'見切りの達人':(S.rk||0)>=15?'人馬一体':S.kills>=300?'一騎当千':b>g&&b>c?'弓の名手':c>g*1.5?'斬り込み隊長':g>c?'鉄砲名人':(S.kc||0)>=3?'組頭くずし':'勇ましき足軽'}
async function card(win,t){try{await Promise.race([document.fonts.load('60px "Yuji Syuku"','長篠'),new Promise(q=>setTimeout(q,900))])}catch(e){}if(!S)return;const k=document.createElement('canvas'),w=k.width=1080,h=k.height=1350,g=k.getContext('2d'),F='"Yuji Syuku","Hiragino Mincho ProN","Yu Mincho",serif',N='"Zen Kaku Gothic New","Hiragino Sans",sans-serif',G='#e2b550';
  g.fillStyle='#15110e';g.fillRect(0,0,w,h);if(shot)g.drawImage(shot,0,0);let l=g.createLinearGradient(0,330,0,820);l.addColorStop(0,'rgba(21,17,14,0)');l.addColorStop(1,'#15110e');g.fillStyle=l;g.fillRect(0,330,w,540);l=g.createLinearGradient(0,0,0,260);l.addColorStop(0,'rgba(21,17,14,.85)');l.addColorStop(1,'rgba(21,17,14,0)');g.fillStyle=l;g.fillRect(0,0,w,260);
  const tx=(q,x,y,z,f,c='#f4ead6',a='left',m)=>{g.font=(f===N?'900 ':'')+z+'px '+f;g.fillStyle=c;g.textAlign=a;g.fillText(L(q),x,y,m)};
  // 金のふちと、四すみの飾り
  g.strokeStyle=G;g.lineWidth=5;g.strokeRect(24,24,w-48,h-48);g.lineWidth=1.5;g.strokeRect(36,36,w-72,h-72);g.fillStyle=G;for(const [x,y] of [[24,24],[w-24,24],[24,h-24],[w-24,h-24]]){g.save();g.translate(x,y);g.rotate(PI/4);g.fillRect(-15,-15,30,30);g.restore()}
  tx('長篠の戦い',160,132,70,F,'#f4ead6','left',470);{const q=HATA[DS.hata][1],m=MC[DS.mc][1];g.fillStyle=q;g.fillRect(70,68,76,84);drawMon(g,108,110,28,m,q)}const mo=S.sy!=null?'物語 '+(S.sy+1)+'章':MO[S.kind]?MO[S.kind].t:'';tx(mo,w-72,112,36,N,G,'right',420);tx(LV[S.lv??1].t,w-72,156,28,N,'#f4ead6','right');
  tx(win?S.xm&&X2[S.xm]&&X2[S.xm].tw||'勝ちどき！':t,w/2,640,win?92:76,F,'#f4ead6','center',900);
  // 称号の帯
  g.fillStyle=win?'#a81f12':'#4a3a30';g.beginPath();g.moveTo(120,684);g.lineTo(w-120,684);g.lineTo(w-84,752);g.lineTo(w-120,820);g.lineTo(120,820);g.lineTo(84,752);g.fill();g.strokeStyle=G;g.lineWidth=3;g.stroke();tx('称号',w/2,722,24,N,'#ffe2a0','center');tx(nick(),w/2,794,68,F,'#fff6e0','center',760);
  tx(S.score.toLocaleString()+'点',w/2,934,96,N,G,'center',900);tx('評価　'+rank(),w/2,984,32,N,'#f4ead6','center',900);
  const z=[['倒した敵',S.kills+'人'],['武将',(S.fame||0)+(win&&(S.kind==='main'||S.kind==='boss'||S.kind==='tk')?1:0)+'人'],['見切り',(S.mk||0)+'回'],['組頭',(S.kc||0)+'人'],['命中率',(S.fired?Math.round(S.ok/S.fired*100):0)+'%'],['いまの位',CAR[carLv()][1]]];z.forEach(([a,b],i)=>{const x=72+(i%3)*316,y=1020+(i/3|0)*118;g.fillStyle='rgba(244,234,214,.09)';g.fillRect(x,y,304,104);tx(a,x+152,y+36,24,N,'#c9b89a','center',290);tx(b,x+152,y+84,42,N,'#f4ead6','center',280)});
  tx('織田・徳川軍と武田軍の一人称3D合戦',72,1296,26,N,'#c9b89a','left',640);
  // 朱印
  if(win){g.save();g.translate(w-150,560);g.rotate(-.14);g.strokeStyle=g.fillStyle='#d5341f';g.lineWidth=8;g.strokeRect(-62,-62,124,124);g.font='76px '+F;g.textAlign='center';g.textBaseline='middle';g.fillText(S.nb?'誉':'勝',0,4);g.restore()}
  if(S.nb)tx('最高記録',w-72,1296,28,N,G,'right');
  cardU=k.toDataURL('image/jpeg',.9);$('card').src=cardU;$('cw').hidden=false;const own=self===top;$('sv').hidden=!own;$('ch').textContent=own?'':touch?'画像を長押しすると保存できます':'画像を右クリックすると保存できます'}
/* ----- 英語：画面に出た日本語を、en.js の辞書で置きかえる ----- */
let lang=store.get('lang',null);if(lang!=='ja'&&lang!=='en')lang=/^ja/i.test(navigator.language||'ja')?'ja':'en';
const JP=/[\u3040-\u30ff\u3400-\u9fff]/,EN=window.EN||{t:{},r:[]},ER=EN.r.map(([a,b])=>[new RegExp('^'+a+'$'),b]),EH=(EN.h||[]).map(([a,b])=>[new RegExp('^'+a+'$'),b]);
function L(s){if(lang!=='en'||!JP.test(s))return s;const k=s.trim();if(EN.t[k]!=null)return s.replace(k,EN.t[k]);for(const [re,b] of ER){const m=re.exec(k);if(m)return b.replace(/\$(\d)/g,(_,i)=>L(m[i]||''))}
  const p=k.split(/(?<=[。！？　])/).filter(Boolean);if(p.length>1){const q=p.map(x=>{const y=x.replace(/　$/,'');return JP.test(y)?L(y):y});return q.join(' ')}return k}
const jaT=new Map();let obs=null;
function trNode(n){if(n.nodeType===3){const v=n.data;if(!JP.test(v))return;const e=L(v);if(e!==v){jaT.set(n,v);n.data=e}return}if(n.nodeType!==1||n.tagName==='SCRIPT'||n.tagName==='STYLE'||n.classList&&n.classList.contains('bd'))return;for(const a of ['aria-label','alt'])if(n.hasAttribute(a)&&JP.test(n.getAttribute(a)))n.setAttribute(a,L(n.getAttribute(a)));const h=n.innerHTML;if(n.childElementCount&&JP.test(h)&&h.length<60){let e=EN.t[h];if(e==null)for(const [re,b] of EH){const m=re.exec(h);if(m){e=b.replace('$1',m[1]);break}}if(e!=null){jaT.set(n,h);n.innerHTML=e;return}}n.childNodes.forEach(trNode)}
function langIn(){document.documentElement.lang=lang;document.body.classList.toggle('en',lang==='en');if(lang==='en'){if(!obs)obs=new MutationObserver(l=>{const q=new Set();for(const m of l){if(m.type==='characterData')q.add(m.target);else q.add(m.target)}for(const n of q)if(n.isConnected)trNode(n);obs.takeRecords()});trNode(document.body);obs.observe(document.body,{subtree:true,childList:true,characterData:true})}
  else if(obs){obs.disconnect();obs=null;for(const [n,v] of jaT)if(n.isConnected){if(n.nodeType===3)n.data=v;else n.innerHTML=v}jaT.clear();hudKey='';if(kind!=='dress')setUi();carUi()}}
/* ----- 新しいボタン ----- */
function uiX(){const on=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){initAudio();f(b)}};
  on('tabs',b=>{tab=b.dataset.t;store.set('tab2',tab);modes()});on('ml',b=>{const k=b.dataset.k;if(k==='tenka')tenka();else if(k==='tabi')tabi();else if(k==='ban')ban();else if(k==='ichi')ichi();else if(k==='story')tale();else if(k==='tut'){start('tut');beginWave()}else open(k)});
  on('fl',b=>{const k=b.dataset.k,c=foC(k);if(car.g<c)return;car.g-=c;fo[k]=(fo[k]||0)+1;store.set('car',car);store.set('forge',fo);sfx.clang(0,.9);setTimeout(()=>sfx.clang(0,.7),220);forge()});
  on('sets2',supTap);
  $('tg').onclick=()=>{initAudio();let c=store.get('story',0);if(c>=STORY.length){store.set('story',0);return tale()}const q=STORY[c];kind=q.k;start(q.k,{...q.o,sy:c});beginWave()};$('t0').onclick=()=>{store.set('story',0);tale()};$('tb').onclick=()=>{tab='story';modes()};
  $('bC').addEventListener('pointerdown',e=>{e.preventDefault();crouch()})}

/* ===================================================================
   もっと戦国らしく：長槍、交代撃ち、降参、好敵手、家紋と着せかえ、季節、音楽、10の新しい戦、天下統一
   =================================================================== */
const S_=(...k)=>!!S&&k.includes(S.xm);
/* 自分の軍の兵（鉄砲隊）を見せるか */
function showAl(){return !S||S.xm==='sana'||(!red()&&!S.gen&&!S_('mato','yabu',...SOLO))}
/* ----- 身じたく：家紋・旗・鎧・兜・陣羽織・馬印 ----- */
const poly=(g,n,r,x,y,a=0,q=1)=>{g.beginPath();for(let i=0;i<n*(q<1?2:1);i++){const k=q<1&&i%2?r*q:r,t=a+i*PI*2/(n*(q<1?2:1));g.lineTo(x+Math.sin(t)*k,y-Math.cos(t)*k)}g.closePath()};
const circ=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7)};
/* 家紋の形。中心(0,0)、半径およそ1で描く。hole は地の色で抜く */
const MON={
  ei:{t:'永楽銭',d:'お金の形。信長の旗と同じ',f(g,h){circ(g,0,0,1);g.fill();h();circ(g,0,0,.74);g.fill();h(1);g.fillRect(-.3,-.3,.6,.6);h();g.fillRect(-.16,-.16,.32,.32);h(1);for(const [x,y] of [[0,.52],[0,-.52],[.52,0],[-.52,0]])g.fillRect(x-.1,y-.1,.2,.2)}},
  uroko:{t:'三つ鱗',d:'三つの三角。魚のうろこ',f(g){for(const [x,y] of [[0,-.42],[-.5,.44],[.5,.44]]){poly(g,3,.55,x,y);g.fill()}}},
  me:{t:'四つ目',d:'四つの四角い目',f(g,h){for(const [x,y] of [[0,-.6],[0,.6],[.6,0],[-.6,0]]){h(1);poly(g,4,.52,x,y);g.fill();h();poly(g,4,.2,x,y);g.fill()}h(1)}},
  juji:{t:'丸に十字',d:'丸の中に十の字',f(g,h){circ(g,0,0,1);g.fill();h();circ(g,0,0,.78);g.fill();h(1);g.fillRect(-.16,-.8,.32,1.6);g.fillRect(-.8,-.16,1.6,.32)}},
  hiki:{t:'丸に二つ引',d:'丸の中に二本の線',f(g,h){circ(g,0,0,1);g.fill();h();circ(g,0,0,.8);g.fill();h(1);g.fillRect(-.76,-.4,1.52,.28);g.fillRect(-.76,.12,1.52,.28)}},
  hoshi:{t:'一文字三星',d:'一の字と三つの星',f(g){g.fillRect(-.85,-.95,1.7,.26);for(const [x,y] of [[0,-.26],[-.44,.5],[.44,.5]]){circ(g,x,y,.38);g.fill()}}},
  kikyo:{t:'桔梗',d:'五枚の花びらの花',f(g,h){for(let i=0;i<5;i++){g.save();g.rotate(i*PI*.4);g.beginPath();g.moveTo(0,-1);g.quadraticCurveTo(.5,-.72,.5,-.36);g.lineTo(0,0);g.lineTo(-.5,-.36);g.quadraticCurveTo(-.5,-.72,0,-1);g.fill();g.restore()}h();circ(g,0,0,.2);g.fill();h(1);circ(g,0,0,.11);g.fill()}},
  ume:{t:'梅鉢',d:'梅の花を丸で表した形',f(g){for(let i=0;i<5;i++){circ(g,Math.sin(i*PI*.4)*.62,-Math.cos(i*PI*.4)*.62,.34);g.fill()}circ(g,0,0,.22);g.fill()}},
  igeta:{t:'井桁',d:'井戸のわくの形',f(g){for(const s of [-.36,.36]){g.fillRect(-.95,s-.13,1.9,.26);g.fillRect(s-.13,-.95,.26,1.9)}}},
  tsuki:{t:'月に星',d:'三日月と一つの星',f(g,h){circ(g,0,0,1);g.fill();h();circ(g,.28,-.18,.78);g.fill();h(1);circ(g,.34,-.2,.3);g.fill()}},
  tomoe:{t:'三つ巴',d:'三つのうずまき',f(g){for(let i=0;i<3;i++){g.save();g.rotate(i*PI*2/3);circ(g,0,-.5,.34);g.fill();g.beginPath();g.moveTo(.3,-.62);g.quadraticCurveTo(1.05,-.35,.88,.42);g.quadraticCurveTo(.62,-.12,.1,-.2);g.fill();g.restore()}}},
  kiri:{t:'稲妻',d:'空を走るかみなり',f(g){g.beginPath();for(const [x,y] of [[.35,-1],[-.55,.12],[-.02,.12],[-.35,1],[.55,-.2],[.04,-.2]])g.lineTo(x,y);g.fill()}},
};
const HATA={ki:['黄','#d9a514'],aka:['赤','#a81f12'],ao:['紺','#22304f'],mido:['緑','#2f5f3c'],mura:['紫','#5a2a72'],kuro:['黒','#221f20'],shiro:['白','#e9e2d2'],mizu:['水色','#5f9fbe']},MC={shiro:['白','#efe9dc'],kuro:['黒','#1b1716'],kin:['金','#f0c04a'],aka:['赤','#c22d1c']};
const YORO={ao:['紺','#22304f'],kuro:['黒','#1c1a1c'],aka:['赤','#8b1a12'],kin:['金','#a87a24'],shiro:['白','#b9b4a8'],mido:['緑','#24523a'],mura:['紫','#4a2560']},JIN={no:['着ない',null],aka:['赤','#a81f12'],kuro:['黒','#1b181a'],kin:['金','#c99a35'],shiro:['白','#e6dfd0'],ao:['青','#27508a'],mura:['紫','#5a2a72']};
const KAB={ji:['陣笠','足軽のかさ'],ka:['鍬形','金の角が二本'],tsu:['三日月','大きな三日月の飾り'],tsuno:['大角','水牛のような大きな角'],usa:['うさぎの耳','すばやさの願い。変わり兜の人気者'],eb:['長烏帽子','高くのびた形'],hi:['日輪','朝日の丸い飾り']};
const UMA={no:['なし','旗持ちをつけない'],ogi:['金の扇','大きく開いた金色の扇'],hyo:['ひょうたん','金のひょうたんを高くかかげる'],kasa:['大傘','赤い大きな傘'],fuki:['吹き流し','風になびく五色の布'],cho:['三つ提灯','ちょうちんを三つつなげた形']};
const MEN0={no:1,kuro:1,shu:1,kin:1,oni:1};const DS=Object.assign({mon:'ei',hata:'ki',mc:'shiro',yoro:'ao',kab:'ka',jin:'no',uma:'ogi',men:'no'},store.get('dress',{}));for(const [k,o] of [['mon',MON],['hata',HATA],['mc',MC],['yoro',YORO],['kab',KAB],['jin',JIN],['uma',UMA],['men',MEN0]])if(!o[DS[k]])DS[k]=Object.keys(o)[0];
function enemyCloth(k){const g=tCloth.image.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,160);g.fillStyle='#fff';if(k)for(let i=0;i<6;i++){const x=20+(i%2)*24,y=24+(i>>1)*22;circ(g,x,y,10);g.fill();g.fillStyle='#000';g.fillRect(x-3,y-3,6,6);g.fillStyle='#fff'}else{const d=(x,y,r)=>{g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*1.45,y);g.lineTo(x,y+r);g.lineTo(x-r*1.45,y);g.fill()};d(32,30,9);d(32,52,9);d(17,41,9);d(47,41,9)}tCloth.needsUpdate=true}
let DV=DS;function drawMon(g,x,y,r,fg,bg){g.save();g.translate(x,y);g.scale(r,r);g.fillStyle=fg;MON[DV.mon].f(g,on=>{g.fillStyle=on?fg:bg});g.restore()}
{/* 兜の形。どれも頭の位置は同じ */
  const base=()=>[...face,at(new THREE.SphereGeometry(.137,16,10,0,PI*2,0,PI/2),'#26221f',0,.68,0,0,0,0,1,1.08,1.1),...[0,1,2,3].map(i=>at(new THREE.CylinderGeometry(.14+i*.022,.165+i*.022,.045,16,1,true,.75,PI*2-1.5),i%2?'#6b1710':'#2a2422',0,.67-i*.04,0)),at(Bx(.2,.012,.09),'#26221f',0,.69,.15,.25)],G='#ffc24a';
  const K={ji:gJin,ka:gKabuto,
    tsu:merge([...base(),at(To(.24,.02,PI*1.12,6,28),G,0,.94,.14,0,0,PI-.19,1,.86,.5),at(Sp(.03),G,0,.75,.15)]),
    tsuno:merge([...base(),...[-1,1].flatMap(s=>[at(segLoft([s*.1,.76,.05],[s*.26,.88,.05],.045,.036),'#e9e2d2'),at(segLoft([s*.26,.88,.05],[s*.31,1.05,.05],.036,.022),'#e9e2d2'),at(segLoft([s*.31,1.05,.05],[s*.25,1.2,.05],.022,.004),'#e9e2d2')])]),
    usa:merge([...base(),...[-1,1].flatMap(s=>[at(loft([[s*.07,.78,0,.03,.02,UP],[s*.1,.9,-.01,.055,.025,UP],[s*.13,1.06,-.02,.05,.022,UP],[s*.14,1.2,-.03,.006,.004,UP]],10),'#efe9dc'),at(loft([[s*.085,.84,.016,.012,.012,UP],[s*.1,.92,.016,.03,.014,UP],[s*.13,1.06,.004,.026,.012,UP],[s*.135,1.13,-.01,.002,.002,UP]],8),'#c96a5a')])]),
    eb:merge([...face,at(loft([[0,.67,0,.14,.15,UP],[0,.8,-.02,.125,.14,UP],[0,.98,-.07,.1,.13,UP],[0,1.16,-.13,.07,.12,UP],[0,1.26,-.17,.01,.06,UP]],14),'#26221f'),at(To(.142,.012,PI*2,6,20),G,0,.7,0,PI/2,0,0,1,1.06,1),...[0,1,2].map(i=>at(new THREE.CylinderGeometry(.14+i*.022,.165+i*.022,.045,16,1,true,.75,PI*2-1.5),i%2?'#6b1710':'#2a2422',0,.65-i*.04,0))]),
    hi:merge([...base(),at(Cy(.17,.17,.014,28),G,0,.96,.14,PI/2),at(Cy(.1,.1,.02,24),'#c8231d',0,.96,.145,PI/2)])};
  for(const k in K)part('k_'+k,K[k],mFix,2);
  part('jb',merge([at(loft([[0,.49,-.02,.215,.165,UP],[0,.3,-.04,.235,.19,UP],[0,0,-.06,.25,.21,UP],[0,-.34,-.09,.29,.25,UP]],18),W1),...[-1,1].map(s=>at(Bx(.05,.8,.02),'#ffd98a',s*.085,.08,.17,.08)),at(To(.12,.014,PI*2,5,18),'#ffd98a',0,.49,-.01,PI/2)]),mFix,8);
  const po=y=>at(segLoft([0,-.7,0],[0,y,0],.026,.02),'#1c1512');
  part('u_ogi',merge([po(2.3),...[...Array(9)].map((_,i)=>{const a=(i-4)*.3;return at(new THREE.PlaneGeometry(.3,.95).translate(0,.52,0),i%2?'#f0c04a':'#c98f22',0,2.25,(i%2)*.012,0,0,-a)}),at(Sp(.06),'#8b1a12',0,2.25,0)]),std({vertexColors:true,side:THREE.DoubleSide,roughness:.35,metalness:.5}),2);
  part('u_hyo',merge([po(2.2),at(loft([[0,2.2,0,.02,.02,UP],[0,2.28,0,.24,.24,UP],[0,2.5,0,.31,.31,UP],[0,2.72,0,.16,.16,UP],[0,2.84,0,.2,.2,UP],[0,3,0,.13,.13,UP],[0,3.08,0,.04,.04,UP],[0,3.2,0,.035,.035,UP]],18),'#f0c04a'),at(To(.14,.03,PI*2,6,18),'#a81f12',0,2.72,0,PI/2)]),std({vertexColors:true,roughness:.3,metalness:.55}),2);
  part('u_kasa',merge([po(2.9),at(new THREE.ConeGeometry(1.05,.42,20,1,true),'#a81f12',0,2.85,0),at(new THREE.CylinderGeometry(1.05,1.05,.22,20,1,true),'#c8472f',0,2.54,0),at(Sp(.07),'#f0c04a',0,3.1,0)]),std({vertexColors:true,side:THREE.DoubleSide,roughness:.8}),2);
  part('u_cho',merge([po(3.1),at(segLoft([0,3.05,0],[.5,3.05,0],.018,.018),'#1c1512'),...[0,1,2].flatMap(i=>[at(Sp(.21,14,10),i===1?'#f0c04a':'#efe6d2',.45,2.78-i*.42,0,0,0,0,1,.92,1),at(Cy(.1,.1,.05),'#1c1512',.45,2.98-i*.42,0)])]),std({vertexColors:true,roughness:.6}),2);
  part('u_fuki',merge([po(3),at(To(.22,.02,PI*2,6,18),'#1c1512',.24,2.9,0,PI/2)]),std({vertexColors:true}),2);
  part('tg',merge([at(Cy(.5,.5,.05,28),'#efe9dc',0,1.35,0,PI/2),...[[.44,.3,'#1b1716'],[.24,.12,'#1b1716']].map(([a,b,c])=>at(new THREE.RingGeometry(b,a,28),c,0,1.35,.032)),at(new THREE.CircleGeometry(.12,20),'#c8231d',0,1.35,.034),at(Bx(.07,1,.05),'#5a4028',-.3,.42,-.04,0,0,.1),at(Bx(.07,1,.05),'#5a4028',.3,.42,-.04,0,0,-.1)]),mFix,30);
  part('so',merge([at(loft([[0,-.88,0,.27,.24,UP],[0,-.3,0,.22,.19,UP],[0,.15,0,.19,.15,UP],[0,.42,0,.18,.13,UP],[0,.5,0,.07,.06,UP]],16),'#1d1b1e'),at(loft([[0,-.8,.03,.2,.215,UP],[0,-.3,.02,.15,.18,UP],[0,.3,.02,.09,.14,UP]],14),'#e6dfd0'),at(Sp(.105,14,10),'#b98a63',0,.62,.01,0,0,0,.95,1.12,1),at(Cy(.05,.06,.12,8),'#8d6646',0,.52,0),...[-1,1].flatMap(s=>[at(segLoft([s*.19,.38,0],[s*.2,.16,.2],.075,.08),'#1d1b1e'),at(segLoft([s*.2,.16,.2],[s*.03,.3,.27],.07,.04),'#1d1b1e'),at(Sp(.035),'#b98a63',s*.018,.34,.27,0,0,0,.6,1.5,1)]),at(To(.07,.01,PI*2,5,16),'#7d1710',0,.26,.29)]),mFix,3);
}
/* 自分の旗：家紋を選ぶと、味方の旗の絵と色が変わる */
const tBig=tex(256,640,(g,w,h)=>{g.fillStyle='#d9a514';g.fillRect(0,0,w,h)}),tBigE=tex(256,640,(g,w,h)=>{g.fillStyle='#8b1a12';g.fillRect(0,0,w,h);g.fillStyle='#e9e2d2';const d=(x,y,r)=>{g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r*1.45,y);g.lineTo(x,y+r);g.lineTo(x-r*1.45,y);g.fill()};for(const y of [150,330,510]){d(128,y-34,30);d(128,y+34,30);d(82,y,30);d(174,y,30)}});
const bigF=[];
{const mk=(t,x,z,own)=>{const y=gy(x,z),g=new THREE.Group(),f=new THREE.Mesh(gCloth,cloth(t)),p=new THREE.Mesh(Cy(.05,.075,7,8),std({color:'#1c1512'})),b=new THREE.Mesh(Cy(.03,.03,1.7,6),std({color:'#1c1512'}));p.position.y=3.5;b.position.set(.8,6.55,0);b.rotation.z=PI/2;f.scale.set(3.7,4,3.7);f.position.y=.12;f.castShadow=true;f.frustumCulled=false;g.add(f,p,b);g.position.set(x,y,z);g.own=own;scene.add(g);bigF.push(g)};
  for(const [x,z] of [[-7.5,2.8],[6.5,2.8],[-16,-23],[15,-23]])mk(tBig,x,z,1);for(const [x,z] of [[-24,-76],[21,-84],[-30,-122],[27,-128],[-13,-152],[12,-155]])mk(tBigE,x,z,0)}
const mSleeve=[];rig.traverse(o=>{if(o.material&&o.material.color&&o.material.color.getHexString()==='2a3550'&&!mSleeve.includes(o.material))mSleeve.push(o.material)});
function dress(od){DV=od?S_('sana')?{...DS,mon:'hiki',hata:'shiro',mc:'kuro'}:{...DS,mon:'ei',hata:'ki',mc:'shiro'}:DS;const hc=HATA[DV.hata][1],mc=MC[DV.mc][1];cNo.set(hc);uMk.value.set(mc);uNb.value.set(hc);
  {const g=tNobu.image.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,160);for(const y of [32,80,128]){drawMon(g,32,y,20,'#fff','#000')}tNobu.needsUpdate=true}
  {const g=tBig.image.getContext('2d');g.fillStyle=hc;g.fillRect(0,0,256,640);g.fillStyle=mc;g.fillRect(0,0,256,26);g.fillRect(0,614,256,26);for(const y of [140,320,500])drawMon(g,128,y,70,mc,hc);tBig.needsUpdate=true}
  enemyCloth(S_('sana'));const yc=S_('sana','osa')?'#8b1a12':YORO[DS.yoro][1];me.c=C$(yc);const s=col(yc).lerp(col('#6a6a70'),.12);for(const m of mSleeve)m.color.copy(s);if(!od)store.set('dress',DS)}
let DR=false;
const DROWS=()=>[['mon','家紋',MON,o=>[o.t,o.d]],['hata','旗の色',HATA,o=>[o[0],'味方の旗の地の色']],['mc','紋の色',MC,o=>[o[0],'家紋の色']],['kab','兜',KAB,o=>o],['yoro','鎧の色',YORO,o=>[o[0],'自分の鎧とそでの色']],['jin','陣羽織',JIN,o=>[o[0],'鎧の上に着る上着']],['men','面頬',MEN,o=>o],['uma','馬印',UMA,o=>o]].map(([k,h,O,f])=>({k,h,o:Object.keys(O).map(q=>[q,...f(O[q])]),v:DS[k],set:v=>{DS[k]=v;dress()}}));
function dressUi(){if(S||mode!=='title')home();kind='dress';DR=true;setUi();show('dress')}
/* 身じたくの画面で、自分の姿を見せる */
function dressCam(asp){const y=gy(DX,DZ);cam.position.set(DX+(asp>1?1.4:0),y+(asp>1?1.25:.62),DZ+(asp>1?4.1:5.6));cam.rotation.set(asp>1?-.02:-.02,0,0,'YXZ');cam.fov=asp>1?34:44;rig.visible=false}
const DX=-1,DZ=-14;
function drawMeP(){me.gsd=false;me.x=DX;me.z=DZ;me.yaw=Math.sin(T*.45)*.75;me.gp=0;me.run=0;me.sw=0;me.gd=0;drawUnit(me);uma3(DX-1.5,DZ-5,.2)}
function drawMe(HD,H){put('k_'+DS.kab,HD,cWh);const j=JIN[DS.jin][1];if(j)put('jb',H,C$(j));if(DS.men!=='no')put('n_'+DS.men,HD,cWh)}
const FK=['#c8231d','#efe9dc','#f0c04a','#27508a','#2f6b3c'].map(col);
function uma3(x,z,yaw,y=gy(x,z)){if(DS.uma==='no')return;J(M2,null,x,y+.75,z,Math.sin(T*1.7)*.02,yaw,Math.sin(T*1.3)*.025);put('u_'+DS.uma,M2,cWh);if(DS.uma==='fuki')for(let i=0;i<5;i++){J(M3,M2,.03+Math.cos(i*1.26)*.12,1.35,Math.sin(i*1.26)*.12);M3.scale(SC.set(1.05,1.5,1));put('fl',M3,FK[i])}}
/* ----- 季節 ----- */
const SEAS={natsu:['史実の季節','戦のあった本当の季節にする'],sakura:['桜','春。花びらが舞う'],momiji:['紅葉','秋。赤い葉が舞う'],yuki:['雪','冬。雪がふり、野原が白くなる'],auto:['おまかせ','戦のたびに変わる']};
const petal=(()=>{const n=touch?420:800,p=[],g=new THREE.BufferGeometry();for(let i=0;i<n;i++)p.push(R()*30,R()*13,R()*30,R());g.setAttribute('position',new THREE.Float32BufferAttribute(new Float32Array(n*3),3));g.setAttribute('q',new THREE.Float32BufferAttribute(p,4));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT,uE,cp:{value:cam.position},h:{value:600},c1:{value:col('#ffd3de')},c2:{value:col('#ff9fb8')},v:{value:1},sz:{value:.08},rd:{value:0},wd:{value:0}},vertexShader:'attribute vec4 q;uniform float uT,h,v,sz,wd;uniform vec3 cp;varying float k,r;void main(){k=q.w;vec3 b=vec3(15.,6.5,15.),s=vec3(sin(uT*1.3+q.w*40.)*.6+wd*uT*.0+uT*(.5+wd*.7),-uT*v*(.7+q.w*.6),cos(uT*1.1+q.w*30.)*.5),w=mod(q.xyz+s-cp+b,b*2.)-b;r=uT*(1.+q.w*2.)+q.w*9.;vec4 m=viewMatrix*vec4(w+cp,1.);gl_Position=projectionMatrix*m;gl_PointSize=clamp(sz*(.7+q.w*.7)*h/-m.z,1.5,26.);}',
    fragmentShader:'varying float k,r;uniform vec3 c1,c2;uniform float rd,uE;void main(){vec2 p=gl_PointCoord-.5;float s=sin(r),c=cos(r);p=mat2(c,-s,s,c)*p;p.y*=mix(1.9+sin(r*1.7)*.8,1.,rd);if(length(p)>.46)discard;gl_FragColor=vec4(mix(c1,c2,k)*mix(.35,1.,uE),mix(.92,.8,rd));}'});
  const o=new THREE.Points(g,m);o.frustumCulled=false;o.visible=false;o.renderOrder=8;scene.add(o);o.u=m.uniforms;return o})();
let sea='natsu',seaN='';
function season(k){SEA.k=k==='auto'?'natsu':k;if(k==='auto')k=['natsu','sakura','momiji','yuki'][R()*4|0];sea=k;if(k!==seaN){seaN=k;const c=new THREE.Color(),h=i=>(Math.sin(i*127.1)*43758.5453)%1,H=i=>Math.abs(h(i));
    const set=(q,l,f)=>{l.forEach((e,i)=>{c.copy(e[9]);f(c,i,H(i+1));q.setColorAt(i,c)});q.instanceColor.needsUpdate=true};
    set(SEA.near[0],SEA.near[1],(c,i,a)=>{if(k==='sakura')c.set('#ffc4d4').multiplyScalar(1.25);if(k==='momiji')c.set(a<.4?'#d8431c':a<.75?'#e08a1e':'#c9291a').multiplyScalar(1.05);if(k==='yuki')c.set('#dfe7ee')});
    set(SEA.far[0],SEA.far[1],(c,i,a)=>{const v=.75+a*.5;if(k==='sakura')a<.4?c.set('#e79fb4').multiplyScalar(v):c.lerp(col('#7f9a4a'),.45);if(k==='momiji')c.set(a<.35?'#a8391a':a<.65?'#b8741c':a<.85?'#8f8a2c':'#4c6236').multiplyScalar(v*.85);if(k==='yuki')c.lerp(col('#dfe6ee'),.45+a*.4)});
    set(SEA.grass[0],SEA.grass[1],(c,i,a)=>{if(k==='sakura')c.lerp(col('#8fbf4a'),.35);if(k==='momiji')c.lerp(col('#c98f3a'),.55);if(k==='yuki')c.lerp(col('#e6ebf0'),.75)});
    uSn.value=k==='yuki'?1:0;SEA.tint.value.set(k==='momiji'?'#ffe0b8':k==='sakura'?'#f2ffd8':'#ffffff')}
  const u=petal.u;petal.visible=k!=='natsu'&&!(S&&S.gen);if(k==='sakura'){u.c1.value.set('#ffdfe8');u.c2.value.set('#ff9fbb');u.v.value=.8;u.sz.value=.075;u.rd.value=0}if(k==='momiji'){u.c1.value.set('#e8541e');u.c2.value.set('#ffb02e');u.v.value=.95;u.sz.value=.1;u.rd.value=0}if(k==='yuki'){u.c1.value.set('#ffffff');u.c2.value.set('#dfe8f2');u.v.value=1.5;u.sz.value=.05;u.rd.value=1;rain.visible=false}}
const seaOf=()=>S.sea||(S.day||S.gen||S.tut||S.sy!=null||S.iy!=null?'natsu':(SET.sea||'natsu')==='natsu'&&S.xm==='sana'?'yuki':SET.sea||'natsu');
/* ----- 村・見物の村人・陣僧・折れた矢 ----- */
const VIL=[[52,-56],[59,-66],[51,-72],[61,-80],[-53,-64],[-60,-74],[-52,-82]],vilA=scene.children.length;
{const th='#8a7444',L=[at(Bx(4,1.9,3),'#b7a68a',0,.95,0),at(Bx(.9,1.5,.06),'#3a2a1c',-.6,.75,1.51),at(Bx(1.1,.6,.06),'#3a2a1c',1,1.1,1.51),...[-2,0,2].flatMap(x=>[at(Bx(.14,2,.14),'#4a3524',x,1,1.48),at(Bx(.14,2,.14),'#4a3524',x,1,-1.48)])];for(const s of [-1,1])L.push(at(Bx(4.9,.26,2.6),th,0,2.72,s*.98,s*.78));L.push(at(Bx(5,.24,.4),'#6b5630',0,3.62,0),at(new THREE.CylinderGeometry(.01,1.5,1.7,3,1),'#b7a68a',2,2.7,0,0,0,0,.06,1,.98),at(new THREE.CylinderGeometry(.01,1.5,1.7,3,1),'#b7a68a',-2,2.7,0,0,0,0,.06,1,.98));
  still(merge(L),std({vertexColors:true,roughness:.95}),VIL.map(([x,z],i)=>[x,gy(x,z)-.05,z,0,(x>0?-1:1)*(1.1+i*.23),0,1.15]))}
const villG=scene.children.slice(vilA),civ=[],monks=[];let vFire=0;
for(let i=0;i<14;i++){const s=i%2?1:-1;civ.push({x:s*rr(47,54),z:-18-(i>>1)*3.4+rr(-1,1),c:C$(['#7a6a52','#5b6a78','#8a5a4a','#6a7a58','#93866c'][i%5]),ph:R()*6,s:rr(.8,1.02),j:0,yaw:-s*PI/2})}
for(let i=0;i<2;i++)monks.push({x:i?9:-9,z:-13,yaw:0,st:0,t:rr(1,3),tx:0,tz:-12,k:0});
const monkOn=()=>S&&!S.gen&&!S.tut&&!S.pl&&!S_('mato','yabu','duel','siro','ro','sana','kiba','haya');
function stepCiv(dt){for(const c of civ){c.j=Math.max(0,c.j-dt*2.2);if(R()<dt*(S&&S.mor>60?.5:.12))c.j=1}
  if(vFire&&!S_('siro','mato','yabu','duel'))VIL.forEach(([x,z],i)=>{if(i%3===2)return;const n=Math.hypot(x-cam.position.x,z-cam.position.z)<130?1:.3,y=gy(x,z);if(R()<dt*9*n)fire.emit(x+rr(-1.8,1.8),y+rr(2.4,3.8),z+rr(-1,1),0,rr(1.6,3),0,rr(1.1,2),-.5,rr(.5,.9),R()<.5?cF:cF2,.85);if(R()<dt*2.2*n)smoke.emit(x+rr(-1,1),y+4,z,0,rr(2,3.4),0,2,2,5.5,cBk,.55,-.12,.3)});
  if(!monkOn())return;for(const m of monks){m.t-=dt;const d=Math.hypot(m.tx-m.x,m.tz-m.z);if(m.st===0){if(d>.4){const k=Math.min(d,1.25*dt)/d;m.x+=(m.tx-m.x)*k;m.z+=(m.tz-m.z)*k;m.yaw+=wrap(Math.atan2(m.tx-m.x,m.tz-m.z)-m.yaw)*Math.min(1,dt*4);m.k=Math.max(0,m.k-dt*2)}else{m.st=1;m.t=rr(5,8)}}
    else{m.k=Math.min(1,m.k+dt*1.5);if(m.t<0){m.st=0;const l=[...mates,...units].filter(u=>u.dead>2&&u.dead<12&&Math.hypot(u.x-m.x,u.z-m.z)<30&&u.z<-6),u=l[R()*l.length|0];m.tx=u?u.x+.9:clamp((P.out?P.x:0)+rr(-12,12),-38,38);m.tz=u?u.z:clamp((P.out?P.z:-6)-rr(-6,8),CZ+30,-6)}}
    if(P.out&&mode==='play'&&!P.dn&&Math.hypot(m.x-P.x,m.z-P.z)<2.6&&(S.cap<99||P.wA||P.wL)&&!(P.mkT>T)){P.mkT=T+18;P.wA=P.wL=0;S.cap=Math.min(100,S.cap+30);S.php=Math.min(S.cap,S.php+25);feed('陣僧が傷を手当てしてくれた');tone2(880,2.6,.12,0);tone2(1318,2.2,.05,0)}}}
function drawCiv(){if(S&&S.pl)return;if(!S_('siro','mato','duel')&&!(S&&S.gen))for(const c of civ){const y=gy(c.x,c.z)+.78*c.s+Math.sin(c.j*PI)*.18;J(M4,null,c.x,y,c.z,.04,c.yaw+Math.sin(T*.5+c.ph)*.3);M4.scale(SC.set(c.s,c.s,c.s));lowPut(M4,c.c,0,0,-1.5,.001,0,0)}
  if(monkOn())for(const m of monks){J(M4,null,m.x,gy(m.x,m.z)+.88-m.k*.34,m.z,m.k*.16,m.yaw);put('so',M4,cWh)}}
/* 戦場に残る、折れた槍・矢・旗 */
const LIT=touch?110:190,litA=[merge([at(segLoft([0,.04,-1.1],[.1,.05,.5],.017,.015,5),'#4a1a10'),at(segLoft([.16,.03,.56],[.62,.05,1.5],.015,.012,5),'#4a1a10'),at(new THREE.ConeGeometry(.03,.3,4),'#cfd6da',.7,.05,1.66,PI/2,.43,0,1,1,.5)]),merge([0,1,2,3].flatMap(i=>[at(segLoft([i*.16-.2,0,(i%2)*.2],[i*.16-.36+i*.08,.72,-.22+(i%3)*.12],.008,.007,4),'#6b4a2c'),at(Bx(.05,.12,.004),'#e8e0d0',i*.16-.345+i*.075,.68,-.2+(i%3)*.12)])),merge([at(new THREE.ConeGeometry(.3,.19,12),'#2c2622',0,.1,0,.35)]),merge([at(Bx(.035,.012,.72),'#c9d0d4',0,.03,.3),at(Cy(.017,.017,.24,6),'#1c1512',0,.03,-.18,PI/2),at(Cy(.05,.05,.012,10),'#c99a35',0,.03,-.06,PI/2)])].map(g=>{const q=new THREE.InstancedMesh(g,std({vertexColors:true,roughness:.8}),LIT);q.count=0;q.frustumCulled=false;q.receiveShadow=true;scene.add(q);return{q,i:0}});
const litF=(()=>{const g=gCloth.clone(),q=new THREE.InstancedMesh(g,cloth(tCloth),LIT);q.setColorAt(0,cWh);q.count=0;q.frustumCulled=false;scene.add(q);return{q,i:0}})();
function litter(x,z,c){if(z>FZ-2.5||S&&(S.wl||S.pl||S_('kiba','haya')))return;const k=R(),L=k<.28?litA[0]:k<.44?litA[1]:k<.64?litA[2]:k<.8?litA[3]:litF,n=L.i++%LIT,y=gy(x,z)+.02;if(L===litF){J(M2,null,x,y+.05,z,-PI/2+rr(-.1,.1),R()*6,0);M2.multiply(tm.makeTranslation(-.2,-1,0));L.q.setColorAt(n,c||cRed);L.q.instanceColor.needsUpdate=true}else J(M2,null,x+rr(-.6,.6),y,z+rr(-.6,.6),0,R()*6,0);L.q.setMatrixAt(n,M2);L.q.instanceMatrix.needsUpdate=true;L.q.count=Math.min(LIT,L.i)}
function litReset(){for(const L of [...litA,litF]){L.i=0;L.q.count=0}for(let i=0;i<26;i++)litter(rr(-30,30),rr(-70,-8),i%2?cRed:cAl)}
/* ----- 和楽器の音楽：太鼓、三味線、笛をその場で作って鳴らす ----- */
let muOn=store.get('bgm',1),muG=null,muB=null,muT=0,muI=0,muS=0,muTen=0;const KSn=[];
const MSC=[146.83,155.56,196,220,233.08,293.66,311.13,392,440,466.16,587.33]; // 都節（みやこぶし）の音階
function pluck(f){const sr=22050,n=sr*1.5|0,b=ac.createBuffer(1,n,sr),d=b.getChannelData(0),N=Math.round(sr/f),q=new Float32Array(N).map(()=>R()*2-1);for(let i=0;i<n;i++){const j=i%N,k=(j+1)%N;d[i]=q[j]*(1-i/n);q[j]=(q[j]*.52+q[k]*.48)*.9965}return b}
function muInit(){muG=ac.createGain();muG.gain.value=0;muG.connect(out);const w=ac.createGain();w.gain.value=.5;muG.connect(w).connect(verb)}
function muPlay(i,t,v,det=1){const f8=mf8(i),b=KS8[f8]||(KS8[f8]=pluck(f8)),s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=det;g.gain.value=v;s.connect(g).connect(muG);s.start(t)}
function muDrum(t,v,hi){const o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(hi?260:105,t);o.frequency.exponentialRampToValueAtTime(hi?170:44,t+.22);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+(hi?.12:.5));o.connect(g).connect(muG);o.start(t);o.stop(t+.55);const s=ac.createBufferSource(),f=ac.createBiquadFilter(),h=ac.createGain();s.buffer=noise;f.type=hi?'bandpass':'lowpass';f.frequency.value=hi?1900:500;h.gain.setValueAtTime(v*.5,t);h.gain.exponentialRampToValueAtTime(.001,t+.07);s.connect(f).connect(h).connect(muG);s.start(t,R(),.1)}
function muFlute(f,t,l,v){const o=ac.createOscillator(),o2=ac.createOscillator(),g=ac.createGain(),lf=ac.createOscillator(),lg=ac.createGain();o.type='triangle';o2.type='sine';o.frequency.setValueAtTime(f*.94,t);o.frequency.exponentialRampToValueAtTime(f,t+.09);o2.frequency.value=f*2;lf.frequency.value=5.4;lg.gain.setValueAtTime(0,t);lg.gain.linearRampToValueAtTime(f*.012,t+l*.6);lf.connect(lg).connect(o.frequency);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(v,t+.07);g.gain.setValueAtTime(v,t+l*.75);g.gain.linearRampToValueAtTime(.001,t+l);const h=ac.createGain();h.gain.value=.16;o.connect(g);o2.connect(h).connect(g);g.connect(muG);for(const q of [o,o2,lf]){q.start(t);q.stop(t+l+.05)}}
const RIFF=[[0,0,3,2,3,0,5,3],[5,4,3,2,3,2,0,0],[3,3,5,6,5,3,2,3],[7,6,5,3,5,3,2,0]],TUNE=[[5,2],[6,1],[5,1],[3,2],[2,2],[3,1],[5,1],[6,2],[7,3],[6,1],[5,4]];
/* 0=静か（最初の画面） 1=戦の前 2=合戦 3=総大将や大ピンチ */
function muLevel(){if(mode==='title'||mode==='how')return 0;if(mode!=='play')return mode==='end'?0:1;if(S.tut||S_('mato'))return 1;if(duel&&!duel.dead||S.php<32||!S.as&&S.fence<CONFIG.fenceHp*.25||S.camp)return 3;return 2}
function music(){if(!ac||!noise)return;if(!muG)muInit();const on=muOn&&!muted&&!(S&&S.gen)&&!document.hidden,l=muLevel();muG.gain.setTargetAtTime(on?[.32,.3,.26,.34][l]:0,ac.currentTime,.5);if(!on||ac.state!=='running'){muT=0;return}
  if(muT<ac.currentTime)muT=ac.currentTime+.05;const st=l===2?mix(.225,.152,hot14):l===3?mix(.175,.142,hot14):[.36,.26][l];
  while(muT<ac.currentTime+.3){const i=muI++,b=i%16,m8=mu18(),r=RF8[m8][(i>>4)%4],H8=heavy8();
    if(l===0){if(b%4===0||(b===6&&R()<.6))muPlay([0,3,5,2,4,6,3,1][(i>>2)%8],muT,.5);if(b===0)muPlay(0,muT+.02,.35,.5)}
    else{if(b===0||b===6||b===10||(l===3&&(b===3||b===13)))muDrum(muT,l===1?.5:H8?1.05:.85);if(l>1&&hot14>.55&&b%2)muDrum(muT,.3+hot14*.3,b%4===1);if(l>1&&(b%4===2||l===3&&b%2))muDrum(muT,.22,1);if(l===1?b%4===0:(b%2===0||l===3&&R()<.5))muPlay(r[(b>>1)%8],muT,l===1?.35:.5,b%4===2&&R()<.3?1.06:1);if(b===0)muPlay(0,muT,.4,.5)}
    if((l===3||l===2&&(i>>6)%2||l===0&&(i>>5)%2)&&--muS<=0){const [n,q]=TN8[m8][muTen++%TN8[m8].length];muS=q*(l===0?3:2);muFlute(mf8(n)*(H8?1:2),muT,muS*st*.95,l===3?.17:.11)}
    muT+=st}}
setInterval(music,110);
/* ----- 戦い方：槍の叩き合い・交代撃ち・降参・好敵手 ----- */
/* 叩き合い：近づいた敵の隊と味方が、長い槍を振りおろし合う。自分も入って倒すと押し勝ちやすい */
function beat(c,dt){c.bt-=dt;const l=c.l.filter(u=>!u.dead&&!u.flee),A=mates.filter(a=>!a.dead&&!a.rt&&Math.abs(a.x-c.x)<5.5&&Math.abs(a.z-c.z-3)<8);for(const [q,s] of [[l,0],[A,PI]])for(const u of q){u.t2=(u.t2||R()*.6)-dt;if(s){turn(u,PI,dt);u.bh=T+.35}if(u.t2<0){u.t2=rr(.7,1.2);u.sw=1;u.bt=1;u.slowly=true;later(330,()=>{if(u.dead||mode!=='play')return;const n=near3(u.x,u.z);if(R()<.6)sfx.wood(pan3(u.x));if(n>.2)sparks(u.x+Math.sin(u.yaw)*2,gy(u.x,u.z)+1.5,u.z+Math.cos(u.yaw)*2,3);if(R()<.13){s?(l.length&&(q2=>q2&&!q2.dead&&kill(q2,0,-.5,.6))(l[R()*l.length|0])):(A.length&&fell(A[R()*A.length|0],0,.5,.6))}})}}
  if(!c.sd){c.sd=1;if(Math.hypot(c.x-P.x,c.z-P.z)<26)feed('槍の叩き合いだ！');sfx.cry(.12)}if(c.bt<=0){if(l.length<c.n*.62&&c.n0-l.length>=3)coRout(c,'叩き合いに押し勝った');else{c.st='charge';sfx.cry(.2);for(const u of c.l){u.v=rr(4.8,5.8);u.bt=0}}}}
/* 交代撃ち：三つの列が、撃っては後ろへ下がり、次の列が前へ出る */
function rotate(){if(mode!=='play'||S.as||S.gen||S.tut||P.dn)return pts('柵の中でだけ使える');if(P.rotW>0)return pts('支度中　'+Math.ceil(P.rotW));$('cmd').hidden=true;P.rot=17;P.rotW=45;P.rk=0;P.rot2=0;S.hold=false;allies.filter(a=>!a.flank&&!a.bow).sort((a,b)=>a.x-b.x).forEach((a,i)=>{a.r3=i%3;a.z0??=a.hz});say('交代で放て！','三つの列が、かわるがわる撃つ',2200);sfx.taiko();vo('kamae',.8)}
function rotStep(dt){P.rotW=Math.max(0,(P.rotW||0)-dt);if(!(P.rot>0))return;P.rot-=dt;const l=allies.filter(a=>a.r3!=null);if(P.rot<=0||S.as){P.rot=0;for(const a of l){a.hz=a.z0;a.r3=null}return}
  if((P.rot2-=dt)<0){P.rot2=1.75;const k=P.rk++%3;for(const a of l){const q=(a.r3-k+3)%3;a.hz=a.z0+q*.95;a.kn=0;a.t=9;if(!q)later(1050+R()*180,()=>{if(mode==='play'&&!a.dead&&P.rot>0){a.aim=1;a.run=0;allyShot(a,S.ally+.24);a.t=9}})}later(1000,()=>{if(P.rot>0){vo('hanate',.5,0,.2);shake=Math.max(shake,.4)}})}for(const a of l)if(Math.abs(a.z-a.hz)<.1)a.aim=Math.min(1,a.aim+dt*3)}
/* 降参：逃げる敵のうち何人かは、近づくとひざをつく。ふれると捕らえる */
function stepSur(u,dt){if(u.bg)return stepBeg(u,dt);u.sT=(u.sT||0)+dt;u.run*=1-Math.min(1,dt*8);u.kn=Math.min(1,(u.kn||0)+dt*3);u.sw=u.jab=u.aim=0;turn(u,Math.atan2(P.x-u.x,P.z-u.z),dt*.4);if(mode==='play'&&P.out&&!P.dn&&distP(u)<1.75){u.gone=1;S.cp=(S.cp||0)+1;S.score+=150;pts('+150　捕らえた');if(S.cp===1)feed('降参した敵を捕らえた。小判がもらえる');sfx.click();ach('cap')}else if(u.sT>16)u.gone=1}
function mercy(u){if(u.bg)return begKill(u);S.score=Math.max(0,S.score-150);morale(-4);pts('-150');feed('降参した敵を斬ってしまった')}
/* 好敵手：負けても強くなって、また現れる。五度勝つと家来になる（ゲームのために作った武将） */
const RV=Object.assign({w:0,l:0},store.get('rival',{})),RVN='鬼頭三郎太',RVS=['おぬし、名は何と申す','前のようには、いかぬぞ','また会ったな。待っておった','今日こそ決着をつけよう','これが最後の勝負だ'];
function rivalT(dt){if(S.rvd||RV.w>=5||S.lv==null||S.day||S.one||S.nt||S.tn!=null&&S.xm!=='nohe'||!(S.kind==='main'&&S.wave>0&&!S.as||S_('nohe','endl')))return;S.rvT=(S.rvT??rr(20,34))-dt;if(S.rvT>0||lord)return;S.rvd=1;const hp=(17+RV.w*6)*(S.hard?1.3:lv().boss),z=S.as?Math.max(CZ+12,P.z-24):-64;xChamp(RVN,S.as?clamp(P.x+rr(-6,6),-34,34):rr(-4,4),z,hp,.9+RV.w*.07);lord.rival=1;lord.c=C$('#6b1f2a');if(!S.as){lord.awake=0;duel=null;$('lb').hidden=true}say(RVN,RVS[RV.w],2600)}
function rivalOff(u){RV.w++;store.set('rival',RV);u.hp=1;u.lord=u.boss=u.champ=false;u.rival=0;u.flee=true;u.fT=0;u.feint=false;u.sck=1;lord=duel=null;P.tsu=null;$('lb').hidden=true;S.score+=2000;S.fame++;S.cap=S.php=100;S.ya=S.maxYa;morale(10);slow=1;sfx.clang(0,1);sfx.cry(.22);zuk(RVN);if(RV.w>=5){say('まいった。家来にしてくれ',RVN+'が、次の戦から味方になる',3200);ach('rival')}else say('見事だ。また会おう',`${RVN}に勝った（${RV.w}度目）`,2800)}
/* ----- 竹束：押して進む、弾よけの竹のたば ----- */
const takes=[];part('tk',merge([...[-2,-1,0,1,2,3].flatMap(i=>[at(Cy(.13,.13,1.7,9),i%2?'#7f9a4a':'#93a858',(i-.5)*.25,.62,0),at(Cy(.1,.1,1.55,8),'#6f8a40',(i-.5)*.25+.12,.58,.17)]),...[.2,.95].map(y=>at(Bx(1.65,.06,.4),'#5a4028',0,y,.08)),at(segLoft([-.5,1.1,-.1],[-.5,-.05,-.75],.03,.03),'#5a4028'),at(segLoft([.5,1.1,-.1],[.5,-.05,-.75],.03,.03),'#5a4028')]),mFix,8);
function takeStep(dt){for(const t of takes){if(t.a){const g=S.front-1.5;t.z+=clamp(Math.max(g,t.z0)-t.z,-1.1*dt,0)}const dx=t.x-P.x,dz=t.z-P.z;if(P.out&&!P.ride&&Math.abs(dx)<1&&dz<.2&&dz>-1.25){t.z=Math.max(t.min??-170,P.z-1.25);if(P.z<t.z+1.25)P.z=t.z+1.25;t.x+=(P.x-t.x)*Math.min(1,dt*1.6);if(P.sp>.6&&R()<dt*5)smoke.emit(t.x,gy(t.x,t.z)+.1,t.z,0,.4,0,.3,.7,.7,cD,.3);if(!P.tkS){P.tkS=1;feed('竹束を押している。弾を防ぐ')}}}}
/* ----- 新しい戦の部品 ----- */
const groups={};function group(k,f){const a=scene.children.length;f();groups[k]=scene.children.slice(a);groups[k].forEach(o=>o.visible=false)}
const uPl={value:1};
/* 建物を古く見せる：木目と色あせ、しっくいのしみとはがれ、かわらの列、石のこけ */
function old17(m,gr){m.defines={...m.defines,GRD:gr?1:0};m.onBeforeCompile=q=>{q.uniforms.uPl=uPl;q.vertexShader='varying vec3 vO7,vN7;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO7=position;vN7=normal;');
  q.fragmentShader='uniform float uPl;varying vec3 vO7,vN7;\n'+N3+q.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float r7=0.;{float dl=length(vViewPosition),k7=1.-smoothstep(28.,70.,dl);if(k7>0.){vec3 c=diffuseColor.rgb,p=vO7,a=abs(vN7);float L=dot(c,vec3(.33)),st=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b)),h=a.x>a.z?p.z:p.x,b1=n31(p*.9),b2=n31(p*vec3(4.,1.1,4.)),b3=n31(p*13.);
  #if GRD>0
  c*=.62+.5*b1+.25*n31(p*3.1);c=mix(c,vec3(.13,.09,.055),smoothstep(.5,.8,n31(p*vec3(1.7,1.,.35)+7.))*.5);c*=.88+.24*b3;
  #else
  if(L>.42&&st<.3){float dr=n31(vec3(h*7.,p.y*.55,3.));c*=mix(1.,.62+.45*b1,.75);c=mix(c,vec3(.23,.19,.14),smoothstep(.5,.85,dr)*(.14+.28*uPl));float pe=smoothstep(.66,.7,n31(p*vec3(1.3,1.6,1.3)+11.)*.75+b3*.25)*uPl;c=mix(c,vec3(.27,.17,.09)*(.7+.6*b3),pe);c*=1.-.35*smoothstep(.012,.0,abs(n31(p*2.3+5.)-.5))*(1.-pe)*uPl;}
  else if(L<.09&&c.b>=c.r*.92&&a.y>.25){float sl=a.x>a.z?p.x:p.z,cn=a.x>a.z?p.z:p.x,cu=abs(fract(cn/.3)-.5)*2.,ro=fract(sl/.34);c=mix(vec3(.075,.08,.088),vec3(.15,.15,.15),b2*.6);c*=.45+.8*smoothstep(0.,.75,cu);c*=.55+.5*smoothstep(0.,.22,ro);c=mix(c,vec3(.07,.09,.035),smoothstep(.6,.8,b1)*.6);r7=-.35;}
  else if(st<.035&&L>.1){c*=.55+.5*b2+.35*b3;c=mix(c,vec3(.07,.1,.035),smoothstep(.55,.8,b1)*.45*(.4+a.y));}
  else if(st>.012&&L<.42){vec3 wp=a.y>.6?p.yxz:p;float al=n31(vec3((a.x>a.z?p.z:p.x)*26.,p.y*1.6,p.x*2.+p.z*2.)),be=abs(fract((a.x>a.z?p.z:p.x)/.27+.13)-.5);c*=.5+.42*al+.36*b1;c=mix(c,vec3(dot(c,vec3(.4,.4,.2)))*vec3(1.06,1.,.92),.3+.3*b2);c*=1.-.45*smoothstep(.035,.0,be)*step(a.y,.6);}
  #endif
  diffuseColor.rgb=mix(diffuseColor.rgb,c,k7);r7*=k7;}}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=clamp(roughnessFactor+r7,.2,1.);');wetF(q,.8)};return m}
const vis=(k,v)=>groups[k].forEach(o=>o.visible=v),mVC=(o={})=>old17(std({vertexColors:true,roughness:.9,...o}),!!o.bumpMap),mesh=(L,x,y,z,m=mVC())=>{const o=new THREE.Mesh(merge(L),m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o};
const LAD=[-13,-8,-3.4,2.6,7.4,12.4];
const roofT=(w,d,y,c='#3a3c42')=>[at(Bx(w,.12,d*.62),c,0,y+.16,d*.24,.5),at(Bx(w,.12,d*.62),c,0,y+.16,-d*.24,-.5),at(Bx(w+.1,.18,.2),'#2c2e33',0,y+.34+d*.03,0)];
const stone=(w,h,d,x,y,z)=>{const L=[];const n=Math.round(w/1.1),m=Math.round(h/.55);for(let j=0;j<m;j++)for(let i=0;i<n;i++)L.push(at(Bx(w/n*rr(.9,.99),h/m*.95,d+rr(-.08,.12)),['#7f7a70','#8b867a','#716c63','#958f82'][R()*4|0],x+(i+.5+(j%2)*.25)*w/n-w/2,y+(j+.5)*h/m,z+rr(-.04,.05)));return L};
group('ro',()=>{ // 長篠城の壁：石垣、白い塀、やぐら、はしご
  mesh([...stone(46,3,.9,0,0,0),at(Bx(46,3,14),'#7a6a50',0,1.5,7.2)],0,0,FZ-.1);
  const L=[];for(let i=0;i<20;i++){const x=-21.5+i*2.27;L.push(at(Bx(1.62,.86,.2),'#e4ddcc',x,3.43,0),at(Bx(1.7,.1,.42),'#3a3c42',x,3.9,0));}L.push(at(Bx(46,.5,.18),'#e4ddcc',0,3.2,0),at(Bx(46,.08,.24),'#4a3524',0,3.03,0));mesh(L,0,0,FZ-.12);
  for(const x of [-19,19])mesh([at(Bx(4.4,2.5,3.6),'#e4ddcc',0,4.3,0),at(Bx(4.5,.5,3.7),'#3a2c20',0,3.2,0),...[-1.2,0,1.2].map(q=>at(Bx(.5,.6,.1),'#1c1512',q,4.6,-1.82)),...roofT(5.6,5,5.5)],x,0,FZ+1.6);
  const q=[];for(const x of LAD)q.push([x,0,0]);const g=merge([...[-.24,.24].map(x=>at(segLoft([x,-.2,-2.9],[x,3.9,-.2],.04,.035),'#6b4a2c')),...[...Array(9)].map((_,i)=>at(Cy(.022,.022,.5,6),'#6b4a2c',0,.25+i*.42,-2.6+i*.277,0,0,PI/2))]);still(g,mVC(),q.map(([x])=>[x,0,FZ-.2]))});
group('sana',()=>{ // 真田丸：高い土塁、赤い柵、空堀
  const L=[at(Bx(48,2,15),'#6b5638',0,1,7.9)];for(let i=0;i<24;i++)L.push(at(Bx(2.2,2.6,1),['#6b5638','#745e3e','#61502f'][i%3],-23.6+i*2.05,.65,-.05,.42));mesh(L,0,0,FZ+.05,mVC({bumpMap:tGB,bumpScale:3}));
  const p=[];for(let i=0;i<56;i++){const x=-21+i*.76;p.push([x,2+.42,FZ,0,R()*6,0,1,rr(.92,1.08),1])}still(merge([at(Cy(.06,.075,1.05,8),'#8e2a18'),at(new THREE.ConeGeometry(.06,.16,8),'#8e2a18',0,.6,0)]),mVC(),p);mesh([at(Bx(43,.07,.07),'#8e2a18',0,2.55,-.07),at(Bx(43,.07,.07),'#8e2a18',0,2.85,-.07)],0,0,FZ);
  mesh([at(Bx(70,.05,4.6),'#3a2f22',0,.04,0),...[...Array(40)].map((_,i)=>at(segLoft([-34+i*1.75,0,.8],[-34.3+i*1.75,.75,-1],.045,.012),'#5a4028'))],0,0,-13.2);
  for(const x of [-15,15])mesh([...[[-1.2,-1],[1.2,-1],[-1.2,1],[1.2,1]].map(([a,b])=>at(Cy(.09,.11,4.4,8),'#5a4028',a,2.2,b)),at(Bx(3,.14,2.6),'#6b4a2c',0,3.1,0),at(Bx(3,.75,.07),'#75552f',0,3.6,-1.25),...roofT(3.6,3.4,4.5,'#6b5630')],x,2,FZ+3.8)
  for(const x of LAD)mesh([...[-.24,.24].map(q=>at(segLoft([q,-.2,-2.9],[q,2.9,-.2],.04,.035),'#6b4a2c')),...[...Array(7)].map((_,i)=>at(Cy(.022,.022,.5,6),'#6b4a2c',0,.25+i*.4,-2.6+i*.36,0,0,PI/2))],x,0,FZ-.2)});
const GZ=[-66,-118],gateM=[],KEEP=-186;
group('siro',()=>{for(const z of GZ){const L=[];for(const s of [-1,1]){L.push(...stone(46,2.4,1.5,s*26.2,0,0),at(Bx(46,1.5,.4),'#e4ddcc',s*26.2,3.1,.1),at(Bx(46.4,.14,.95),'#3a3c42',s*26.2,3.92,.1));for(let i=0;i<14;i++)L.push(at(Bx(.3,.42,.06),'#1c1512',s*(5+i*3.1),3.15,.32));L.push(at(Bx(.55,4.6,1),'#4a3524',s*3.05,2.3,0))}
    L.push(at(Bx(7.6,1.9,2.6),'#e4ddcc',0,5.3,0),at(Bx(7.8,.4,2.8),'#4a3524',0,4.3,0),...[-2.4,-.8,.8,2.4].map(x=>at(Bx(.7,.7,.08),'#1c1512',x,5.4,1.32)),...roofT(9,4,6.2));mesh(L,0,Math.min(gy0(-20,z),gy0(20,z),gy0(0,z))-.35,z);
    const g=new THREE.Group();g.position.set(0,gy0(0,z)-.1,z+.1);for(const s of [-1,1]){const o=new THREE.Mesh(merge([at(Bx(2.72,3.9,.22),'#5a3d22',s*-1.36,1.95,0),...[.6,1.7,2.8].map(y=>at(Bx(2.72,.22,.3),'#26201c',s*-1.36,y,0)),...[0,1,2,3,4,5].map(i=>at(Sp(.07,8,6),'#8a8278',s*(-.35-(i%3)*.95),i<3?1.15:2.25,.15))]),mVC());o.position.x=s*2.74;o.castShadow=true;g.add(o)}scene.add(g);gateM.push(g)}
  // 天守
  const L=[...stone(17,4,15,0,0,0)];let y=4;for(const [w,d,h] of [[14,12,3],[11,9.4,2.8],[8,7,2.7]]){L.push(at(Bx(w,h,d),'#e9e3d4',0,y+h/2,0),at(Bx(w+.1,h*.36,d+.1),'#26201c',0,y+h*.2,0));for(let i=0;i<Math.floor(w/2);i++)L.push(at(Bx(.7,.8,.1),'#1c1512',-w/2+1+i*2,y+h*.66,d/2+.03));const q=new THREE.CylinderGeometry(w*.42,w*.82,1.5,4,1,false,PI/4);L.push(at(q,'#34373d',0,y+h+.6,0,0,0,0,1,1,d/w),at(new THREE.CylinderGeometry(.01,2.1,1.5,3,1),'#3d4047',0,y+h+.75,d/2+.2,0,0,0,1,1,.4));y+=h+.9}L.push(...roofT(7,6.6,y-.3,'#34373d'),...[-3.2,3.2].map(x=>at(new THREE.ConeGeometry(.28,1.1,6),'#e2b550',x,y+.9,0,0,0,x<0?-.4:.4)));mesh(L,0,gy0(0,KEEP)-.5,KEEP-6)});
const cartG=new THREE.Group();{const o=new THREE.Mesh(merge([at(Bx(1.7,.12,2.7),'#75552f',0,.95,0),...[-1,1].flatMap(s=>[at(To(.62,.07,PI*2,6,22),'#4a3524',s*.98,.62,-.2,0,PI/2),at(Cy(.12,.12,.2,10),'#2a211b',s*.98,.62,-.2,0,0,PI/2),...[0,1,2,3].map(i=>at(Bx(.05,1.2,.05),'#5a4028',s*.98,.62,-.2,i*PI/4)),at(segLoft([s*.55,.95,1.3],[s*.5,.9,3.2],.05,.04),'#5a4028')]),...[[-.45,1.24,.8],[.45,1.24,.8],[-.45,1.24,-.1],[.45,1.24,-.1],[-.45,1.24,-.95],[.45,1.24,-.95],[0,1.72,.4],[0,1.72,-.5]].map(([x,y,z])=>at(new THREE.CapsuleGeometry(.24,.6,5,12),'#b99a5e',x,y,z,0,0,PI/2)),at(Bx(.03,1.9,.03),'#1c1512',.7,2,-1.2)]),mVC());o.castShadow=true;cartG.add(o);scene.add(cartG);cartG.visible=false}
const poles=[0,1].map(i=>{const g=new THREE.Group(),f=new THREE.Mesh(gCloth,cloth(i?tBigE:tBig)),p=new THREE.Mesh(Cy(.05,.07,4.6,8),std({color:'#1c1512'}));p.position.y=2.3;f.scale.set(2.6,2.5,2.6);f.position.y=.3;f.frustumCulled=false;g.add(f,p);g.f=f;g.visible=false;scene.add(g);return g});
/* 戦に合わせて、場所の部品を出し入れする */
function scene2(){document.body.classList.toggle('solo',!!S_('yabu','mato'));const k=S&&S.xm,wl=k==='ro'?3:k==='sana'?2:0;$('fw').firstElementChild.textContent=wl?'城の守り':S&&S.fl?['','二の柵','三の柵'][S.fl]:'一の柵';vis('ro',k==='ro');vis('sana',k==='sana');vis('siro',k==='siro');vis('siro2',k==='siro');cartG.visible=k==='cart';for(const g of poles)g.visible=k==='hata';takes.length=0;P.tkS=0;P.rot=0;P.rotW=0;for(const a of allies){if(a.z0!=null)a.hz=a.z0;a.r3=null}
  PLT=wl?(x,z)=>z>FZ-.2&&z<13?wl:0:k==='siro'?(x,z)=>z<MZ[1]&&z>MZ[0]&&Math.abs(x)>1.9?-.8:GZ.some(g=>Math.abs(z-g+.45)<.75)&&Math.abs(x)>3.2?2.2:0:null;if(S)S.wl=wl;
  for(const o of fenceFx.all)o.visible=!wl&&k!=='siro';if(wl)for(const o of baseG)o.visible=false;for(const o of campG)if(['sana','siro','hata','cart','goei','nohe','endl','yabu','mato','duel'].includes(k))o.visible=false;
  dress(red());for(const o of SEA.rock)o.visible=!S_('siro','yabu');for(const a of allies)if(a.flank){a.f0??=a.hz;if(wl)a.z=a.hz=400;else if(a.hz>300){a.hz=a.z=a.f0}}
  for(const o of villG)o.visible=k!=='siro';for(const g of bigF)g.visible=g.own?!red()&&!wl&&k!=='siro':!red()&&k!=='siro'&&k!=='mato';vFire=S&&!S.gen&&!S.tut&&(S.wave>=2||S.nt||k)?1:0;litReset();season(S?seaOf():SET.sea==='auto'?'natsu':SET.sea||'natsu');monks.forEach((m,i)=>{m.x=i?11:-11;m.z=(P.out?P.z:0)-9;m.st=1;m.t=rr(1,4)});if(S&&S.fc&&!red())for(const m of mates)m.c=cAl;scene3()}
const away=m=>{m.hx=m.x=0;m.hz=m.z=400;m.ox2=1;m.tg=null};
function keepM(n){mates.forEach((m,i)=>{if(!m.rt&&!m.vip&&i>=n)away(m)})}
/* 広い野原での戦い。cap=敵の数, cav=騎馬が来る間隔 */
function openB(dt,cap,cav,z0=-9){cap=Math.round(cap*1.15*U6);army(dt,CZ+30,z0);for(const u of units)if(!u.dead&&!u.lord&&!u.hold&&u.z>P.z+36)u.gone=1;
  common(dt);stepCos(dt);stepMsg(dt);if(S.st==='adv'&&(S.stT-=dt)<0)S.st='hold';if((exT-=dt)<0){exT=rr(.35,.85);if(units.filter(u=>u.extra&&!u.dead&&!u.d2&&!u.flee).length<cap)spawnExtra()}if(cav&&(S.cvT=(S.cvT??cav)-dt)<0){S.cvT=cav*rr(.8,1.2);xCav(S.lv===0?3:5)}if((arT-=dt)<0){arT=rr(9,13);arrowRain(0)}if((oaT-=dt)<0){oaT=rr(9,13);arrowRain(1)}}
function din(dt,k=1){if((dinT-=dt)<0){dinT=rr(.12,.55)/k;const p=rr(-1,1);R()<.55?sfx.clang(p,rr(.03,.1)):R()<.5?sfx.scream(p,rr(.04,.11)):vo(BARK,rr(.08,.24),p,rr(.4,.85),rr(.88,1.12))}}
/* 城を守る戦い（籠城・真田丸）で、敵が押し寄せる */
function wallB(dt){S.mor+=(50-S.mor)*dt*.012;common(dt);stepMsg(dt);const n=units.filter(u=>!u.dead).length,cap=lv3(20,30,38)+(S.xt>60?6:0);if((S.wT=(S.wT||0)-dt)<0&&n<cap){S.wT=lv3(4.4,3.2,2.6);const cx=rr(-13,13),k=lv3(5,7,8);for(let i=0;i<k;i++){const x=cx+(i%4-1.5)*1.5,u=spawn('foot',x,-74-(i>>2)*2-R()*3,{x0:x*1.5});Object.assign(u,{gun:false,sword:R()<.5,dp:-99,v:rr(3.6,4.8),tx:clamp(x*.95,-15,15)});if(i<2&&R()<.35)Object.assign(u,{sh:3,sword:false,v:2.6})}if(R()<.4)sfx.cry(.1)}
  if((arT-=dt)<0){arT=rr(7,11);arrowRain(0)}if((oaT-=dt)<0){oaT=rr(8,12);arrowRain(1)}din(dt)}
/* 守る相手（荷車・若殿） */
function vip(o){const v=Object.assign({kind:'mate',vip:1,x:0,z:0,hx:0,hz:0,ox:0,oz:0,oy:0,yaw:PI,side:1,ph:0,gp:0,run:0,c:cAl,t:0,hp:100,max:100},o);mates.push(v);S.vh=100;S.vipU=1;return v}
const vipOf=()=>mates.find(m=>m.vip);
function vipHit(a){if(mode!=='play')return;a.hp-=lv3(3,5,6.5);S.vh=a.hp;a.t0=T;sfx.wood(pan3(a.x));shake=Math.max(shake,.25);if(!(S.vw>T)){S.vw=T+9;feed(a.cart?'荷車が襲われている！':a.hime?'篠姫が襲われている！':'若殿が襲われている！')}if(a.hp<=0){a.hp=0;finish(false,a.cart?'荷車が壊された':a.hime?'篠姫が連れ去られた':'若殿が倒れた')}}
function stepVip(a,dt){anim(a,dt);const tot=Math.abs(a.z1-a.z0),near=units.filter(u=>!u.dead&&!u.flee&&!u.sur&&Math.hypot(u.x-a.x,u.z-a.z)<4.2).length,far=distP(a)>20;a.go=!near&&!far&&mode==='play';if(far&&mode==='play'&&!(S.vf>T)){S.vf=T+8;pts(a.cart?'荷車から離れすぎ':a.hime?'篠姫から離れすぎ':'若殿から離れすぎ')}
  a.pz??=a.z0;if(a.go){a.pz+=Math.sign(a.z1-a.z0)*a.sp*dt;a.gp+=dt*a.sp*2}const x=Math.sin(a.pz*.045)*6*clamp(Math.min(Math.abs(a.pz-a.z0),Math.abs(a.pz-a.z1))/16,0,1);a.yaw=(a.z1<a.z0?PI:0)+Math.cos(a.pz*.045)*.24*(a.z1<a.z0?1:-1);a.x=x;a.z=a.pz;a.hx=x;a.hz=a.pz;a.dead=0;a.stg=0;a.run+=((a.go?.6:0)-a.run)*Math.min(1,dt*6);S.vp=Math.abs(a.pz-a.z0)/tot;
  if(a.cart){cartG.position.set(x,gy(x,a.pz)-.02+(a.go?Math.abs(Math.sin(a.gp*3))*.02:0),a.pz);cartG.rotation.y=a.yaw}else if(near&&(a.t-=dt)<0){a.t=rr(1.4,2.2);const e=pick(units,a,3);if(e&&!e.lord){turn(a,Math.atan2(e.x-a.x,e.z-a.z),1);swing(a,()=>{if(!e.dead){sfx.clang(pan3(a.x),.3);if(R()<.45)kill(e,0,-.5,.7)}})}}}
function ambush(){const a=vipOf(),n=Math.round(lv3(6,9,11)*(S.xm==='hime'?.7:1)),s=R()<.5?-1:1;for(let i=0;i<n;i++){const k=R()<.6?s:-s,u=spawn('foot',clamp(a.x+k*rr(22,30),-46,46),a.z+rr(-14,9),{extra:true});Object.assign(u,{gun:false,dp:-99,v:rr(4.2,5.3),tg:a})}sfx.cry(.2);feed(s<0?'左から敵だ！':'右から敵だ！');if(S.lv&&R()<.5){for(let i=0;i<4;i++){const u=spawn('cav',a.x+(i-1.5)*2.4,Math.max(CZ+8,a.z-72)-R()*4,{extra:true});u.tx=a.x+(i-1.5)*2}}}
function vipFlow(){const a=vipOf();if(!a)return;S.am??=.04;if(S.vp>S.am){S.am+=lv3(.17,.145,.12);if(S.vp<.93)ambush()}if(S.vp>.55&&!S.vc){S.vc=1;const n=S.kind==='cart'?'原昌胤':'真田昌輝';xChamp(n,a.x+rr(-5,5),clamp(a.z+(a.z1<a.z0?-24:-22),CZ+10,-12),26*lv3(.6,1,1.25),1);say(n,S.kind==='cart'?'その荷、いただく':'その首、もらい受ける',2400)}if(S.vp>=1){S.score+=2500+Math.round(a.hp)*20;finish(true)}}
/* 門：斬る、焙烙玉、味方の体当たりで壊す */
function gateHit(n,q){const g=S.gt[S.gi];if(!g||g.hp<=0)return;g.hp-=n;const m=gateM[S.gi];m.rotation.x=rr(-.012,.012);if(!q){sfx.wood(0);sfx.thud(0);pts('城門を打つ');for(let i=0;i<5;i++)smoke.emit(rr(-2,2),gy(0,g.z)+rr(.5,3),g.z+.5,rr(-1,1),rr(0,2),rr(1,3),.06,0,rr(.4,.8),cWd,1,9,.5)}
  if(g.hp<=0){m.children.forEach((o,i)=>{o.rotation.y=(i?1:-1)*2});m.rotation.x=0;sfx.boom();sfx.cry(.3);shake=1.3;morale(15);S.score+=1500;S.bombs=S.maxBomb;S.cap=100;S.php=Math.min(100,S.php+40);for(const u of units)if(!u.dead&&u.wg===S.gi){R()<.35?kill(u,0,-1,1):(u.post=0,u.hold=false,rout(u))}S.gi++;for(const t of takes)t.min=(GZ[S.gi]??-166)+2;say('城門を破った！',S.gi<2?'次の門へ進め':'残るは天守だけだ',2600);dirt(0,gy(0,g.z),g.z,30,2.4);if(S.gi===2)later(2400,()=>{if(mode==='play'){xChamp('城代　大槻玄蕃',0,KEEP+17,64*lv3(.6,1,1.3),1.08);say('城代　大槻玄蕃','この天守、落とせると思うな',2600)}})}}
function wallMen(i){const z=GZ[i],n=lv3(5,8,10);for(let k=0;k<n;k++){const x=(k%2?1:-1)*(5+(k>>1)*4.4+rr(-1,1)),u=spawn('foot',x,z-.45,{post:1,hold:true,line:z-.45,x0:x});Object.assign(u,{gun:true,sword:false,stop:z-.45,tx:x/1.4,run:0,t:rr(1.5,5),wg:i})}}
/* 的 */
function target(x,z,o={}){const u=spawn('foot',x,z,{extra:true,hp:1,max:1,...o});Object.assign(u,{tgt:1,gun:false,sword:true,run:0,yaw:o.yaw||0,to:0,up:0,vx:o.vx||0,bx:x,lf:o.lf||99});return u}
function stepTgt(u,dt){if(u.dn){u.dn+=dt*3;if(u.dn>4)u.gone=1;return}u.up=Math.min(1,u.up+dt*3);u.lf-=dt;if(u.vx){u.x+=u.vx*dt;if(Math.abs(u.x-u.bx)>5)u.vx*=-1}if(u.lf<0)u.dn=.01}
const tgV=new THREE.Vector3();
function tgtHit(u,d){if(u.dn)return;u.dn=.01;u.dead=0;tgV.set(u.x,gy(u.x,u.z)+1.35,u.z).sub(org);const t=tgV.dot(d),r=Math.sqrt(Math.max(0,tgV.lengthSq()-t*t)),p=r<.13?100:r<.3?70:40;S.hits=(S.hits||0)+1;S.kills++;S.pt=(S.pt||0)+p;S.score+=p*10;hitmark(p===100);sfx.wood(0);sfx.clang(0,p===100?.7:.3);pts(p===100?'ど真ん中！　+100':'命中　+'+p);smoke.emit(u.x,gy(u.x,u.z)+1.35,u.z,0,1,0,.2,.8,.5,cWd,.7);for(const a of ring)a.vic=rr(.6,1.2);if(p===100)sfx.cry(.12)}
/* ----- 新しい戦：h=支度の説明は MO、hud=左上の文字、w=勝ったときの文 ----- */
const NOB=['山県昌景','馬場信春','内藤昌秀','真田信綱','原昌胤','土屋昌続'];
function noheUp(){const g=S.goal;if(S.xm==='nohe'){if(!S.xb&&S.kills>=g){S.xb=1;const n=S.fn||NOB[R()*NOB.length|0];lord=null;xChamp(n,clamp(P.x+rr(-6,6),-34,34),Math.max(CZ+14,P.z-24),34*lv3(.6,1,1.3),1.05);say(n,'わしが相手だ',2500)}else if(S.xb&&!lord){S.xw=(S.xw||0)+1/60;}}}
const X2={
  ro:{sun:0,wx:0,w:'援軍が着くまで、城を守りぬきました。',begin(){P.out=false;P.z=0;keepM(0);S.len=lv3(100,125,140);S.fence=CONFIG.fenceHp;S.mor=55;say('長篠城を守れ','援軍が来るまで、壁を登る敵を落とせ',3000);S.gtT=22},
    hud:()=>`籠城　援軍まであと ${Math.max(0,Math.ceil(S.len-S.xt))}秒`,battle:wallB,flow(){const t=S.xt;if(t>S.len*.45&&!S.ev){S.ev=1;say('鳥居強右衛門','援軍は、すぐそこまで来ているぞ',3000);morale(25);sfx.cry(.3);S.fence=Math.min(CONFIG.fenceHp,S.fence+25)}if(t>S.len*.75&&S.ev<2){S.ev=2;feed('最後の総攻めが来る');sfx.horn();S.wT=0}if(t>=S.len){sfx.horn();allRout();S.score+=2500+Math.round(S.fence)*10;finish(true)}}},
  sana:{sun:3,wx:3,w:'真田丸を守りぬき、徳川軍を追い返しました。',begin(){P.out=false;P.z=0;keepM(0);S.fence=CONFIG.fenceHp;S.goal=lv3(55,85,105);S.k0=0;S.mor=55;say('真田丸','堀に引きつけて、いっせいに撃て',3000);S.gtT=26},
    hud:()=>S.s2?`打って出ろ　あと${Math.max(0,S.g2k-S.kills)}人`:`真田丸　追い返した敵 ${Math.min(S.goal,S.dn||0)}/${S.goal}`,battle(dt){if(S.s2){openB(dt,lv3(24,38,46),14,-12)}else wallB(dt);if(S.s2)din(dt)},flow(dt){if(!S.s2){S.dn=S.dk||0;if(S.dn>=S.goal){S.s2=1;S.g2k=S.kills+lv3(12,20,26);S.as=true;$('fw').hidden=true;$('blk').style.opacity=1;setTimeout(()=>$('blk').style.opacity=0,500);P.out=true;P.x=0;P.z=-7;P.yaw=P.pitch=0;P.vault=null;setBlade(true);mates.forEach(m=>{if(!m.rt){m.x=m.ox;m.z=-8-rr(0,7);m.hx=m.ox;m.hz=-12;m.dead=0;m.r=null}});for(const u of units)if(!u.dead){u.cl=null;u.inn=false;u.hop=0;if(u.z>-18)u.z-=16}S.php=S.cap=100;$('bJ').hidden=false;say('打って出ろ！','柵を開け、逃げる敵を追え',2600);sfx.horn();sfx.taiko();sfx.cry(.34);labels()}}else if(S.kills>=S.g2k){S.score+=3000;allRout();finish(true)}}},
  cart:{sun:1,wx:1,w:'荷車を、味方の陣まで届けました。',begin(){keepM(16);put1(3,-17);const v=vip({cart:1,z0:-22,z1:-158,sp:1.95,nd:1});v.z=v.pz=-22;mates.slice(0,16).forEach((m,i)=>{m.ox3=(i%2?1:-1)*(2.6+(i>>2)*1.3);m.oz3=((i>>1)%4-1.5)*2.8;m.x=m.ox3;m.z=-20+m.oz3});if(!P.blade)setBlade(true);say('荷車を守れ','兵糧を、北の陣まで届ける',2800)},
    hud:()=>`荷車 ${Math.ceil(S.vh)}%　のこり${Math.round((1-(S.vp||0))*136)}m`,battle:vipB,flow:vipFlow},
  goei:{sun:4,wx:4,w:'若殿を、無事に味方の陣まで送り届けました。',begin(){keepM(16);put1(2,-146);S.front=-150;const v=vip({z0:-152,z1:-14,sp:2,cap:1,sword:false,yaw:0});v.z=v.pz=-152;mates.slice(0,16).forEach((m,i)=>{m.ox3=(i%2?1:-1)*(2.4+(i>>2)*1.3);m.oz3=((i>>1)%4-1.5)*2.8;m.x=m.ox3;m.z=-150+m.oz3});if(!P.blade)setBlade(true);P.yaw=PI;say('若殿を守れ','味方の陣まで、敵の中を抜ける',2800)},
    hud:()=>`若殿 ${Math.ceil(S.vh)}%　のこり${Math.round((1-(S.vp||0))*138)}m`,battle:vipB,flow:vipFlow},
  hata:{sun:2,wx:1,w:'敵の旗を3本うばいました。',begin(){S.hf=0;S.my=0;S.en=0;S.fs=0;S.thT=lv3(20,13,9);put1(0,-26);if(!P.blade)setBlade(true);keepM(34);for(let i=0,q=lv3(3,4,6);i<q;i++){const x=(i-(q-1)/2)*3,z=-124+(i%2)*2;elite(x,z,{post:1,hold:true,line:z,extra:false,run:0,hp:1})}say('旗を奪え','光の柱が目じるし。敵の旗を抜き、持ち帰って1本。3本で勝ち',4200)},
    hud:()=>`旗　味方 ${S.my} - ${S.en} 敵`,battle(dt){openB(dt,lv3(16,24,32),0,-30);din(dt)},
    flow(dt){const A=[0,-20],B=[0,-128],th=units.find(u=>u.thf&&!u.dead);const set=(g,x,z,o)=>{g.position.set(x,gy(x,z)+(o||0),z)};set(poles[0],S.fs===2&&th?th.x:S.fp?S.fp[0]:A[0],S.fs===2&&th?th.z:S.fp?S.fp[1]:A[1],S.fs===2&&th?.7:0);poles[1].visible=!S.hf;set(poles[1],...B);
      flStep(dt);if(S.hf&&P.dn){S.hf=0;feed('旗を落とした。もう一度取りに行け')}
      if(S.hf&&Math.hypot(P.x-A[0],P.z-A[1])<3.2){if(S.fs)pts('先に自分の旗を取り返せ');else{S.hf=0;S.my++;S.score+=1500;S.cap=100;S.php=Math.min(100,S.php+50);say(`旗を奪った！　${S.my}本目`,'',1800);sfx.taiko();sfx.cry(.3);if(S.my>=3)return finish(true)}}
      if(S.fs===2&&(!th)){S.fs=1;S.fp=S.lp;feed('自分の旗が落ちた。拾って戻せ')}if(S.fs===1&&S.fp&&Math.hypot(P.x-S.fp[0],P.z-S.fp[1])<2.4){S.fs=0;S.fp=null;pts('旗を取り返した');S.score+=400}if(th&&S.fs===2){S.lp=[th.x,th.z];if(th.z<-124){th.gone=1;S.fs=0;S.fp=null;S.en++;say('旗を取られた',`敵 ${S.en}本目`,2000);sfx.horn();if(S.en>=3)return finish(false,'旗をうばわれた')}}
      if(!th&&!S.fs&&(S.thT-=dt)<0){S.thT=lv3(26,18,13);const u=spawn('foot',rr(-26,26),-96,{extra:true,hp:3,max:3});Object.assign(u,{gun:false,sword:true,thf:1,cap:1,v:lv3(3.6,4.1,4.5)});feed('敵の旗取りが来る')}}},
  yabu:{sun:2,wx:1,w:'みごとな流鏑馬でした。',begin(){keepM(0);S.rn=0;S.pt=0;S.goal=lv3(5,7,9);S.gd2=15;S.ya=S.maxYa=99;S.role='yumi';runY();ring.length=0;for(let i=0;i<34;i++){const z=-24-i*3.9;ring.push({kind:'ally',x:i%2?8.5:9.6,z,yaw:-PI/2,side:1,ph:R()*6,gp:0,run:0,c:i%3?cAl:C$('#7a6a52'),t:rr(0,4),kn:0,vic:0,sword:i%3===0})}say('流鏑馬','馬を走らせ、左の的を弓で射る',2800)},
    hud:()=>`流鏑馬 ${Math.min(3,S.rn+1)}本目　的中 ${S.hits||0}/${S.goal}`,battle(){},flow(dt){if(S.yw>0){S.yw-=dt;P.rv=0;if(S.yw<=0){sfx.neigh(0);sfx.taiko()}return}if(P.z<-168){S.rn++;if(S.rn>=3){const ok=(S.hits||0)>=S.goal;S.score+=(S.hits||0)*200;return finish(ok,'的中がたりない')}$('blk').style.opacity=1;setTimeout(()=>$('blk').style.opacity=0,450);runY();say(S.rn+1+'本目','',1400)}}},
  mato:{sun:1,wx:1,w:'鉄砲の腕前を見せました。',begin(){keepM(0);S.len=70;S.pt=0;S.goal=lv3(450,700,950);S.tT=.5;P.out=false;P.z=0;S.role='teppo';setBow(false);setBlade(false);P.bow=false;P.blade=false;labels();for(const u of steeds)u.gone=1;$('fw').hidden=true;say('的当て',`70秒で${S.goal}点を目ざせ`,2600)},
    hud:()=>`的当て　${S.pt||0}/${S.goal}点　あと${Math.max(0,Math.ceil(S.len-S.xt))}秒`,battle(){},flow(dt){if((S.tT-=dt)<0&&units.length<9){S.tT=rr(.5,1.1);const z=-rr(12,S.xt>30?62:42),mv=R()<.4;target(rr(-.42,.42)*Math.abs(z)*.8,z,{vx:mv?(R()<.5?-1:1)*rr(1.2,2.8):0,lf:rr(9,15)})}if(S.xt>=S.len)finish((S.pt||0)>=S.goal,'点がたりない')}},
  endl:{sun:5,wx:4,w:'',begin(){put1(0,-14);if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);S.nx=20;S.lvU=1;for(let i=0;i<14;i++)spawnExtra();say('無限の乱戦','力尽きるまで戦え',2600)},
    hud:()=>`無限　${S.kills}人　段${S.lvU}　最高${store.get('endl',0)}人`,battle(dt){openB(dt,Math.min(lv3(40,58,66),lv3(18,26,32)+S.lvU*3),Math.max(9,24-S.lvU));din(dt)},flow(){if(S.kills>=S.nx){S.lvU++;S.nx+=18+S.lvU*3;S.score+=500;S.cap=Math.min(100,S.cap+25);S.php=Math.min(S.cap,S.php+30);S.ya=S.maxYa;S.bombs=Math.min(S.maxBomb,S.bombs+1);sfx.taiko();if(S.lvU%2===0&&!lord){const n=DUEL[(S.lvU/2-1)%8];xChamp(n,clamp(P.x+rr(-6,6),-34,34),Math.max(CZ+14,P.z-22),(18+S.lvU*3)*lv3(.6,1,1.25),.9+S.lvU*.03);say(`${S.lvU}段目`,n+'が現れた',2200)}else say(`${S.lvU}段目`,'敵がさらに増える',1900)}if(S.kills>=100)ach('endl')}},
  nohe:{sun:3,wx:3,w:'敵の大将を討ち取り、野戦に勝ちました。',begin(){put1(0,-14);if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);S.goal=Math.round(lv3(18,28,36)*(1+(S.tp||0)*.6));for(let i=0;i<14;i++)spawnExtra();say(S.pn||'野戦','敵を減らして、大将を引きずり出せ',2800)},
    hud:()=>S.xb?'敵の大将を討て':`野戦　あと${Math.max(0,S.goal-S.kills)}人`,battle(dt){openB(dt,lv3(26,42,50),17);din(dt)},flow(dt){if(!S.xb){if(S.kills>=S.goal&&!lord){S.xb=1;const n=S.fn||NOB[R()*NOB.length|0];xChamp(n,clamp(P.x+rr(-6,6),-34,34),Math.max(CZ+14,P.z-22),34*lv3(.6,1,1.3),1.05);say(n,'わしが相手だ',2500)}}else if(!lord){S.xw=(S.xw||0)+dt;if(S.xw>2.8)finish(true)}}},
  siro:{sun:1,wx:3,w:'城門を破り、天守を落としました。',begin(){put1(0,-24);if(S.role==='samurai'||S.role==='kiba'||S.role==='')setBlade(true);S.gi=0;S.gt=GZ.map((z,i)=>({z,hp:lv3(170,270,340)*(1+i*.25),max:lv3(170,270,340)*(1+i*.25)}));gateM.forEach(m=>{m.rotation.x=0;m.children.forEach(o=>o.rotation.y=0)});for(let i=0;i<2;i++)wallMen(i);takes.length=0;for(const x of [-2.4,2.4])takes.push({x,z:-28,z0:-28,min:GZ[0]+2});for(const x of [-11,9,-20,18])takes.push({x,z:-34,z0:GZ[0]+7,min:GZ[0]+2,a:1});for(let i=0;i<8;i++){const u=spawn('foot',rr(-14,14),-54-R()*6,{extra:true});u.gun=false}S.bombs=S.maxBomb=S.maxBomb+2;say('城を落とせ','堀に橋をかけ、丸太で門を破れ',3000);siroIn()},
    hud:()=>S.br<3?`攻城　堀の橋 ${S.br}/3`:S.gi<2?`攻城　${S.gi+1}の門 ${Math.max(0,Math.ceil(S.gt[S.gi].hp/S.gt[S.gi].max*100))}%`:lord?'城代を討て':'攻城　天守へ',
    battle(dt){const g=GZ[S.gi]??KEEP+12;S.sf=Math.max(g+2.2,Math.min((S.sf??-22)-dt*1.1,P.z-4));S.front=clamp(S.sf,g+2.2,-22);for(const m of mates)if(!m.rt&&m.hz<300){m.hx=clamp(m.ox*(S.gi<2?.8:.9)+Math.sin(T*.2+m.ph)*2,-24,24);m.hz=Math.max(g+1.3,S.front-(m.nf?3:0)+Math.min(8,m.oy+4));m.fr=1}common(dt);stepMsg(dt);din(dt);for(const u of units)if(!u.dead&&!u.lord&&u.z>P.z+34)u.gone=1;
      let n=0;if(S.gi<2)for(const m of mates)if(!m.dead&&m.z<g+3.6&&Math.abs(m.x)<9)n++;if(n)gateHit(dt*.16*n,1);if((exT-=dt)<0){exT=rr(.6,1.2);if(units.filter(u=>u.extra&&!u.dead&&!u.d2).length<lv3(12,20,26)){const x=(R()<.5?-1:1)*rr(5,20),u=spawn('foot',x,S.gi<2?g+1.6:KEEP+9,{extra:true,x0:x});Object.assign(u,{gun:false,tx:x*.4})}}if((arT-=dt)<0){arT=rr(7,10);arrowRain(0)}if((oaT-=dt)<0){oaT=rr(8,12);arrowRain(1)}},
    flow(dt){if(S.gi>=2&&S.gi<3&&lord)S.gi=3;if(S.gi===3&&!lord){S.xw=(S.xw||0)+dt;if(S.xw>2.8)finish(true)}},far:()=>P.yl||P.tw?-150:S.br<3?MZ[1]+.75:S.gi<2?GZ[S.gi]+1.15:KEEP+5},
};
function vipB(dt){const a=vipOf();if(!a)return;S.front=a.z-4;mates.forEach((m,i)=>{if(m.rt||m.vip||m.hz>300)return;m.hx=a.x+(m.ox3||0);m.hz=a.z+(m.oz3||0)});common(dt);stepMsg(dt);stepCos(dt);for(const u of units)if(!u.dead&&!u.lord&&Math.abs(u.z-P.z)>60&&u.kind==='foot')u.gone=1;for(const u of units)if(u.kind==='cav'&&!u.dead&&u.z>a.z+20)u.gone=1;if((exT-=dt)<0){exT=rr(1.6,3);if(units.filter(u=>!u.dead&&!u.d2).length<lv3(7,11,14)){const s=R()<.5?-1:1,u=spawn('foot',clamp(a.x+s*rr(24,30),-46,46),a.z+rr(-18,6),{extra:true});Object.assign(u,{gun:false,dp:-99,tg:a})}}if((arT-=dt)<0){arT=rr(10,15);arrowRain(0)}din(dt,.7)}
function runY(){for(const u of units)u.gone=1;P.out=true;if(!P.ride){P.ride=steed(2,-18,PI,cBkH,0)}P.ride.hp=99;P.blade=false;P.bow=true;P.x=2;P.z=-18;P.ride.x=2;P.ride.z=-18;P.ride.yaw=PI;P.yaw=.75;P.pitch=0;P.rv=0;P.nk=0;labels();S.yw=S.rn?1.6:3;for(let i=0;i<5;i++){const z=-46-i*25;target(-4.6-(i%2)*1.2-S.rn*.9,z,{yaw:PI/2})}}
/* ----- 天下統一：国を一つずつ取っていく ----- */
const KUNI={owari:['尾張',61,60],mikawa:['三河',77,66],mino:['美濃',62,44],ise:['伊勢',57,76],omi:['近江',45,52],echizen:['越前',47,31],yamashiro:['山城',30,42],settsu:['摂津',32,64],harima:['播磨',15,56],aki:['安芸',9,72],satsuma:['薩摩',10,88],kai:['甲斐',79,46],sagami:['相模',92,59],echigo:['越後',73,25],mutsu:['陸奥',90,9]};
const KL={owari:['mikawa','mino','ise'],mino:['omi','echizen','kai'],mikawa:['kai','sagami'],ise:['omi'],omi:['yamashiro','echizen'],yamashiro:['settsu'],settsu:['harima'],harima:['aki'],aki:['satsuma'],kai:['sagami','echigo'],echizen:['echigo'],echigo:['mutsu'],sagami:['mutsu']};
const KB={mikawa:['nohe','今川の軍'],mino:['siro','斎藤の軍'],ise:['cart','北畠の軍'],omi:['hata','六角の軍'],echizen:['night','朝倉の軍',{one:1}],yamashiro:['duel','三好の軍',{duels:3}],settsu:['nohe','荒木の軍'],harima:['goei','別所の軍'],aki:['siro','毛利の軍'],satsuma:['nohe','島津の軍'],kai:['chase','武田の軍'],sagami:['siro','北条の軍'],echigo:['nohe','上杉の軍'],mutsu:['nohe','伊達の軍']};
const KC={mikawa:'#2d6a78',mino:'#4a6a2a',ise:'#7a5a2a',omi:'#6a3a5a',echizen:'#8a4a1a',yamashiro:'#3a3a42',settsu:'#7a2a4a',harima:'#5a5a2a',aki:'#8a6a1a',satsuma:'#4a2a1a',kai:'#8b1a12',sagami:'#2a5a5a',echigo:'#55555f',mutsu:'#6a5a10'};
let TK2=Object.assign({own:['owari'],y:1560,atk:null},store.get('tenka',{})),tnSel=null;
const kNext=k=>[...(KL[k]||[]),...Object.keys(KL).filter(q=>KL[q].includes(k))];
function tenka(){if(S||mode!=='title')home();const N=Object.keys(KUNI).length,own=new Set(TK2.own),win=own.size>=N,can=k=>!own.has(k)&&kNext(k).some(q=>own.has(q));if(tnSel&&!can(tnSel)&&tnSel!==TK2.atk)tnSel=null;
  let L='';for(const a in KL)for(const b of KL[a])L+=`<line x1="${KUNI[a][1]}" y1="${KUNI[a][2]}" x2="${KUNI[b][1]}" y2="${KUNI[b][2]}"${own.has(a)&&own.has(b)?' class="o"':''}/>`;
  $('map').innerHTML=`<svg viewBox="0 0 100 95" preserveAspectRatio="none" aria-hidden="true">${L}</svg>`+Object.entries(KUNI).map(([k,[t,x,y]])=>`<button data-k="${k}" style="left:${x}%;top:${y/.95}%" class="${own.has(k)?'own':can(k)?'can':''}${tnSel===k?' sel':''}${TK2.atk===k?' atk':''}" ${can(k)||TK2.atk===k?'':'disabled'}>${t}</button>`).join('');
  $('ty').textContent=win?`${TK2.y}年　天下統一！`:`${TK2.y}年　${own.size} / ${N}か国`;const b=$('tnb'),b2=$('tns');b2.hidden=!TK2.atk;
  if(win){$('td').textContent='すべての国を治めました。戦の世が終わります。';b.textContent='はじめからやり直す';b.disabled=false}
  else if(TK2.atk){$('td').textContent=`${KUNI[TK2.atk][0]}に敵が攻めてきた！　城に立てこもって守る`;b.textContent='守りに行く';b.disabled=false}
  else if(tnSel){const q=KB[tnSel];$('td').textContent=`${KUNI[tnSel][0]}　${q[1]}　${MO[q[0]].t}（${MO[q[0]].d}）`;b.textContent='攻めこむ';b.disabled=false}
  else{$('td').textContent='光っている国を選ぶと攻めこめます。勝つとその国が手に入ります。';b.textContent='国を選ぶ';b.disabled=true}show('tenka')}
function tenkaGo(){const N=Object.keys(KUNI).length;if(TK2.own.length>=N){TK2={own:['owari'],y:1560,atk:null};store.set('tenka',TK2);return tenka()}const k=TK2.atk||tnSel;if(!k)return;const q=TK2.atk?['ro','敵の軍']:KB[k];kind=q[0];start(q[0],{...(q[2]||{}),tn:k,tp:TK2.own.length/N,fc:KC[k]||'#8b1a12',pn:KUNI[k][0]+'の戦い',fn:q[1]+'の大将'});beginWave()}
function tenkaEnd(win){const k=S.tn;TK2.y+=1;if(TK2.atk){if(!win)TK2.own=TK2.own.filter(q=>q!==k);TK2.atk=null;S.tm=win?KUNI[k][0]+'を守りぬいた':KUNI[k][0]+'をうばわれた'}else if(win){TK2.own=[...new Set([...TK2.own,k])];S.tm=KUNI[k][0]+'を手に入れた';if(TK2.own.length>=4&&TK2.own.length<Object.keys(KUNI).length&&R()<.3){const l=TK2.own.filter(q=>q!=='owari'&&q!==k&&kNext(q).some(z=>!TK2.own.includes(z)));TK2.atk=l[R()*l.length|0]||null}}else S.tm='';tnSel=null;store.set('tenka',TK2);if(TK2.own.length>=Object.keys(KUNI).length)ach('tenka')}
/* ----- 毎こまの共通処理と、画面のつなぎ ----- */
function step2x(dt){uWd.value=wind;petal.u.h.value=smoke.m.uniforms.h.value;stepCiv(dt);if(petal.visible)petal.u.wd.value=wind;if(!S||mode!=='play')return;rotStep(dt);if(takes.length)takeStep(dt)}
function draw2x(){drawCiv();for(const t of takes){J(M2,null,t.x,gy(t.x,t.z)+.1,t.z,0,PI);put('tk',M2,cWh)}if(S&&mode!=='title'&&mode!=='how'&&umaOn())uma3(uB.x+Math.cos(uB.yaw)*.3,uB.z,uB.yaw);if(DR&&mode==='title')drawMeP()}
const uB={x:0,z:4,yaw:PI};const umaOn=()=>!S.gen&&!S.tut&&!red()&&!S_('duel','mato','yabu','tou','yado','kiba','haya','kan','naka')&&!uB.dead;
const isUma=m=>m.umb;
/* 馬印の旗持ち：自分についてくる。近くの味方は強くなる。倒されると士気が下がる */
function umaIn(){uB.dead=0;for(let i=mates.length-1;i>=0;i--)if(mates[i].vip||mates[i].umb)mates.splice(i,1);if(DS.uma!=='no'&&!S.gen&&!S.tut&&!red()&&!S_('duel','mato','yabu','ro','sana','tou','yado','kiba','haya','kan','naka'))mates.push({kind:'mate',rt:1,umb:1,name:'馬印の旗持ち',k:6,nf:1,ox:1.4,oz:-4.4,oy:0,hx:0,hz:0,x:1.4,z:-4.4,yaw:PI,side:1,ph:0,gp:0,run:0,c:C$(YORO[DS.yoro][1]),t:9,sword:true,rh:5})}
function umaStep(){const m=mates.find(isUma);if(m){if(P.out){m.hx=P.x+Math.sin(P.yaw)*3+Math.cos(P.yaw)*1.5;m.hz=P.z+Math.cos(P.yaw)*3-Math.sin(P.yaw)*1.5}else{m.x=m.hx=3.4;m.z=m.hz=3.2;m.yaw=PI;m.dead=0;m.r=null}uB.x=m.x;uB.z=m.z;uB.yaw=m.yaw;uB.dead=!!m.dead;if(m.dead&&!m.ud){m.ud=1;morale(-9);feed('馬印が倒れた！')}if(!m.dead)m.ud=0}else{uB.x=1.6;uB.z=3.4;uB.yaw=PI;uB.dead=0}}
const umaNear=a=>DS.uma!=='no'&&!uB.dead&&!red()&&Math.hypot(a.x-uB.x,a.z-uB.z)<13;
function ui2x(){const on=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){initAudio();f(b)}};on('dress2',supTap);on('map',b=>{tnSel=b.dataset.k;tenka()});tap('drb',dressUi);$('tnb').onclick=()=>{initAudio();tenkaGo()};$('tns').onclick=()=>{TK2.own=TK2.own.filter(q=>q!==TK2.atk);TK2.atk=null;TK2.y++;store.set('tenka',TK2);tenka()};$('tnx').onclick=()=>{tab='story';modes()};dress()}

/* ===================================================================
   戦のくらしと育成：船、城下町、伝令、篠姫、馬上の一騎打ち、百段の塔、観戦、自作の戦、
   夜の陣地、布陣、うその旗、体術、手当て、城と領地、家来の名前、写真、ボタンの配置、振動、古戦場案内
   =================================================================== */
const mvG=(e,x,y,z,a=0)=>[e[0].rotateY(a).translate(x,y,z),e[1]];
const PLM=['fune','machi','tou','yado'],SOLO=['fune','machi','tou','yado','kiba','haya'],LVY=1;
const isPl=k=>PLM.includes(k),key2=(a,b)=>(keys[a]||keys[b]?1:0),flat=(x,z,y)=>y-gy0(x,z)-hill(x,z);
/* ----- 振動（iPhoneのブラウザは、しくみの上で震えない） ----- */
let vib=store.get('vib',1);function vibe(ms){if(vib&&touch&&navigator.vibrate)try{navigator.vibrate(ms)}catch(e){}}
/* ----- 弾：遠いほど落ち、木や盾はつらぬき、岩では止まる ----- */
function dropT(d,t){const v=S.gun==='naga'?300:230;d.y-=4.9*Math.min(t,140)/(v*v);d.normalize()}
function obst(d){let b=null;if(S.pl||!P.out&&S.wl)return b;const f=Math.hypot(d.x,d.z)||1,l=S_('siro')?takes.map(t=>[t.x,t.z,.75]):OB;l.forEach((o,i)=>{const ax=o[0]-org.x,az=o[1]-org.z,t=(ax*d.x+az*d.z)/f;if(t<1.5||b&&t>b.t)return;const q=Math.abs(ax*d.z-az*d.x)/f;if(q>o[2]*.92)return;const y=org.y+d.y*t/f-gy(o[0],o[1]),k=S_('siro')?'take':i<TREES.length?'ki':o[2]===.62?'ita':'iwa';if(y<0||y>(k==='ki'?3:k==='iwa'?o[2]*.95:1.4))return;b={t:t/f,k,x:o[0],y:org.y+d.y*t/f,z:o[1]}});return b}
/* 当たった相手のうち、物陰の向こうにいて弾が届かなかった人を外す */
function thruF(h,d){if(S_('naka'))return h.filter(q=>q.u.rc===P.rc||nkOpen(q.u.rc,P.rc));const o=obst(d);if(!o||o.k==='take')return h;const far=h.filter(q=>q.t>o.t);if(!far.length)return h;const w=o.k!=='iwa',ok=w&&R()<(gw().pc?.9:.6);if(w){sfx.wood(pan3(o.x));smoke.emit(o.x,o.y,o.z+.3,0,1,1,.1,.6,.5,cWd,.9,6)}else{sfx.clang(pan3(o.x),.25);sparks(o.x,o.y,o.z+.4,10)}if(ok){pts('木をつらぬいた！');return h}pts(w?'木に止められた':'岩に当たった');return h.filter(q=>q.t<=o.t)}
function pierceSh(u,w){if(w||!(distP(u)<17||gw().pc)||R()>(gw().pc?.85:.45))return false;sfx.wood(0);smoke.emit(u.x,gy(u.x,u.z)+1,u.z+.5,0,1,1,.15,.7,.5,cWd,.8);pts('近くから盾をつらぬいた！');return true}
/* ----- つばぜり合い：合図の一瞬に「受ける」で、引いて斬る ----- */
function tsuCue(c,dt){c.q??=rr(.7,1.5);const on=c.t>c.q&&c.t<c.q+(S.lv===0?.95:S.hard?.55:.75);if(on!==!!c.on){c.on=on;$('ts').firstChild.data=on?`今だ！「${touch?'受ける':'右クリック'}」`:`「${mw().v}」を連打！`;$('ts').classList.toggle('now',on);if(on)sfx.wood(0)}if(c.t>c.q+1)c.q=c.t+rr(.7,1.4)}
function tsuPull(){const c=P.tsu;if(!c)return;const u=c.u;if(!c.on){c.v-=.16;pts('まだ早い');sfx.clang(0,.4);return}P.tsu=null;$('ts').classList.remove('now');P.tsT=T+6;S.hb=(S.hb||0)+1;S.score+=120;ach('hiki');u.stun=2.4;P.lx=Math.sin(P.yaw)*3;P.lz=Math.cos(P.yaw)*3;P.sl=1;P.cut=((P.cut||0)+1)%3;sfx.slash();later(110,()=>{if(u.dead||mode!=='play')return;dir.set(-Math.sin(P.yaw),0,-Math.cos(P.yaw));strike(u,'cut',dir);pts('引き斬り！')})}
/* ----- 体術：走りながらは体当たり、止まっていれば足ばらい ----- */
function taiju(){if(P.ride&&mode==='play'&&!P.dn&&S&&!S.gen&&!S.tut)return rush();if(mode!=='play'||!P.out||P.ride||P.dn||P.tsu||P.vault||P.leap||S.gen||S.kan||S.tut||P.car||P.tjW>0||S_('kiba','haya','yado'))return;if(P.ki<14)return pts('息が切れた');const bs=S.item==='tate'&&P.blade,run=bs||P.sp>1.7;P.tjW=bs?.75:.95;if(bs){tate.bs=1;sfx.wood(0)}P.ki-=14;P.kiT=0;P.loud=T;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);if(run){P.lx=fx*(P.sp>1.7?8:3.5);P.lz=fz*(P.sp>1.7?8:3.5);shake=Math.max(shake,.45);sfx.yell&&sfx.yell(0,.4,0)}else{P.kick=.3;hiss('bandpass',500,1600,.2,.3,.05,0,0,3)}
  later(run?150:90,()=>{if(mode!=='play')return;const l=units.filter(u=>!u.dead&&!u.tgt&&!u.sur&&u.kind==='foot'&&distP(u)<(run?2.7:2.3)&&Math.abs(angP(u))<(run?.85:.95)).sort((a,b)=>distP(a)-distP(b)).slice(0,run?3:1);if(!l.length)return pts('空ぶり');vibe(30);for(const u of l){S.tj=(S.tj||0)+1;if(S.tj>=20)ach('tai');sfx.thud(0);smoke.emit(u.x,gy(u.x,u.z)+(run?1:.2),u.z,fx,.6,fz,.3,1,.6,cD,.5);if(u.lord){wake(u);u.stun=Math.max(u.stun||0,run?.7:.5);u.x+=fx*.8;u.z+=fz*.8;pts('大将がよろけた');continue}if(run){shove(u,fx,fz,.55,4.4);u.stun=1.5;if(u.sh>0){u.sh=0;pts('盾をはじき飛ばした')}else pts(bs?'盾でなぐった！':'体当たり！');if(bs){u.stun=2.1;sfx.clang(0,.4)}if(R()<.4)u.trip=T+1.8}else if(R()<.5||units.some(e=>e!==u&&!e.dead&&e.kind==='foot'&&Math.hypot(e.x-u.x-fx*1.6,e.z-u.z-fz*1.6)<1.7))kick14(u,fx,fz);else{u.stun=2.3;u.trip=T+2.3;pts('足をはらった！　今だ')}}})}
/* ----- 傷ついた味方：手当てするか、かついで安全な所へ運ぶ ----- */
part('wm',new THREE.OctahedronGeometry(.16,0),new THREE.MeshBasicMaterial({color:'#ffffff'}),14,false);const cHelp=col('#7dffb0');
const aidOf=()=>P.out&&!P.ride&&!P.dn&&!P.car&&!S.kan?mates.filter(a=>a.wnd&&a.dead>1.1&&Math.hypot(a.r.x-P.x,a.r.z-P.z)<2.3).sort((a,b)=>Math.hypot(a.r.x-P.x,a.r.z-P.z)-Math.hypot(b.r.x-P.x,b.r.z-P.z))[0]:null;
function aidGo(){if(P.car)return carEnd(0);const x=P.aid?null:actOf();if(x)return x.f();const a=aidOf();if(!a||mode!=='play')return;P.aid={a,t:0};hiss('bandpass',1800,900,.5,.25,0,0,0,2)}
function carGo(){if(P.car||mode!=='play')return;const x=actOf();if(x)return x.f2&&x.f2();const a=aidOf();if(!a)return;P.car=a;P.carT=0;P.aid=null;sfx.thud(0);if(!P.carS){P.carS=1;feed('味方をかついだ。敵から離れろ')}}
function carEnd(ok){const a=P.car;P.car=null;if(!a)return;a.r.x=P.x-Math.sin(P.yaw)*.9;a.r.z=P.z-Math.cos(P.yaw)*.9;a.r.y=gy(a.r.x,a.r.z)+.3;if(ok){a.wnd=0;a.back=0;S.score+=300;S.hp1=(S.hp1||0)+1;S.php=Math.min(S.cap,S.php+15);morale(7);pts('安全な所へ運んだ　+300');feed('「この恩は忘れぬ」');ach('hako');for(const m of mates.filter(m=>m.dead&&!m.wnd&&!m.rt).slice(0,4))m.back=m.dead+rr(.2,1.4)}else pts('下ろした')}
function aidStep(dt){P.tjW=Math.max(0,(P.tjW||0)-dt);for(const a of mates)if(a.wnd&&!a.dead)a.wnd=0;
  if(P.aid){const {a}=P.aid;a.dead=Math.min(a.dead,3);if(P.sp>1||P.sl>0||P.dn||!a.wnd){P.aid=null;pts('手当てが途切れた')}else if((P.aid.t+=dt/2)>=1){P.aid=null;a.wnd=0;a.dead=0;a.x=a.r.x;a.z=a.r.z;a.r=null;a.hitBy=null;a.kick=0;a.wd=0;a.vic=1;S.score+=150;S.hp1=(S.hp1||0)+1;morale(4);pts('手当てした　+150');sfx.click();if(S.hp1>=5)ach('aid')}}
  if(P.car){const a=P.car;a.dead=Math.min(a.dead,3);if(!a.r)a.r={x:P.x,y:0,z:P.z,vx:0,vy:0,vz:0,a:0,b:0,va:0,vb:0,on:1};a.r.x=P.x+Math.sin(P.yaw)*.75;a.r.z=P.z+Math.cos(P.yaw)*.75;a.r.y=gy(P.x,P.z)+1.2;a.r.a=-1.4;a.r.b=0;a.r.vx=a.r.vy=a.r.vz=a.r.va=a.r.vb=0;a.r.on=1;if(P.dn||P.sl>0||P.ride)carEnd(0);else{const n=units.some(u=>!u.dead&&!u.flee&&!u.sur&&distP(u)<12);P.carT=n?0:P.carT+dt;if(P.carT>1.4)carEnd(1)}}
  const e=$('aid'),x=mode==='play'&&!P.car&&!P.aid&&!P.tsu?actOf():null,a=!x&&mode==='play'&&!P.car&&!P.aid&&!P.tsu?aidOf():null,k=x?'x'+x.t:P.car?'c':P.aid?'t'+Math.round(P.aid.t*20):a?'a':'';if(e.k!==k){e.k=k;e.hidden=!k;$('ai1').hidden=k[0]==='t';$('ai2').hidden=k!=='a'&&!(x&&x.t2);$('ai2').textContent=x&&x.t2||'運ぶ';$('ai1').textContent=x?x.t:P.car?'下ろす':'手当てする';$('aip').hidden=k[0]!=='t';if(P.aid)$('aip').firstChild.style.width=P.aid.t*100+'%'}}
/* ----- うその旗：遠くの丘に旗を立てて、大軍に見せる ----- */
function fakeFlag(){if(mode!=='play'||S.gen||S.tut||S.tk||S.pl||P.dn||S_('yabu','mato','kiba','haya','kan','duel'))return pts('この戦では使えない');if(S.fk!=null)return pts('うその旗は、一つの戦で1回だけ');$('cmd').hidden=true;S.fk=38;S.fkT=3;say('うその旗を立てろ！','丘に旗を並べて、大軍に見せる',2200);sfx.horn();for(let i=0;i<4;i++)later(500+i*240,sfx.taiko);later(1500,()=>sfx.cry(.3));morale(14);ach('nise')}
function fakeStep(dt){if(!(S.fk>0))return;S.fk-=dt;if(S.mor<72)S.mor+=dt*1.1;if((S.fkT-=dt)<0){S.fkT=rr(6,9);const c=cos.find(c=>c.st!=='rout');if(c)coRout(c,'敵が大軍と見て、逃げだした');else{let n=0;for(const u of units){if(n>3)break;if(u.kind==='foot'&&!u.elite&&!u.hold&&distP(u)>6&&rout(u)){u.feint=false;n++}}if(n)feed('敵が大軍と見て、ひるんだ')}}if(S.fk<=0)feed('うその旗が見やぶられた')}
function drawFake(){if(!S||!(S.fk>0))return;const k=Math.min(1,(38-S.fk)/1.5);for(let i=0;i<34;i++){const s=i%2?1:-1,x=s*(38+(i>>1)*1.7%16+(i%3)),z=(P.out?P.z:-6)-14-(i>>1)*3.1+(i%5);J(M2,null,x,gy(x,z)-1.4+k*1.9,z,Math.sin(T*2+i)*.05);M2.scale(SC.set(1.5,1.5,1.5));put('po',M2,cWh);put('nb',M2,cNo)}}
/* ----- 布陣：三つの隊を置く場所を決める ----- */
let JI=store.get('jin',null);const JD=[[0,1],[1,1],[2,1]],JN=['一番隊','二番隊','三番隊'];let jSel=0;const jinOk=k=>['main','boss','nohe','endl','rear','siro','tsuku','hime'].includes(k);
function jinIn(){for(const [i,m] of mates.entries()){if(m.rt||m.vip||m.umb)continue;m.ox0??=m.ox;m.oy0??=m.oy;if(!JI||S.gen||S.tut||S.tk||S.day||!jinOk(S.kind)){m.ox=m.ox0;m.oy=m.oy0;continue}const [l,d]=JI[i%3];m.ox=(l-1)*16+m.ox0*.3;m.oy=m.oy0*.7+(d-1)*4.5}}
function jinUi(){const g=JI||JD;$('jg').innerHTML=[0,1,2].map(d=>[0,1,2].map(l=>`<button data-l="${l}" data-d="${d}" aria-label="${['左','中央','右'][l]}の${['前','中','後ろ'][d]}">${g.map((q,i)=>q[0]===l&&q[1]===d?`<b class="s${i}${jSel===i?' on':''}">${JN[i]}</b>`:'').join('')}</button>`).join('')).join('');$('js').innerHTML=JN.map((n,i)=>`<button data-i="${i}" class="s${i}" aria-pressed="${jSel===i}">${n}</button>`).join('');$('jp').textContent=JI?`${JN[jSel]}を置く場所を押してください。`:'いまは、いつもの並びです。隊を選んで、置く場所を押してください。'}
function jin(){jinUi();show('jin')}
/* ----- 城と領地 ----- */
const CS=store.get('castle',{}),LU=store.get('lands',[]),BL=[['ten','天守','もらえる手柄が増える',5,'6%ずつ'],['hei','兵舎','倒れた味方の代わりが早く来る',4,'10%ずつ'],['uma','馬屋','馬が丈夫になる',3,'1ずつ'],['tep','鉄砲蔵','味方の鉄砲がよく当たる',4,'少しずつ'],['dojo','道場','家来が倒れにくくなる',4,'1ずつ'],['kura','米蔵','領地から入る小判が増える',5,'20%ずつ']],LNM=['川べりの里','丘の上の里','杉の里','谷あいの里','渡しの里','街道の里','浜の里','峠の里'],LUS={ta:['田','戦のたびに小判が8枚入る'],maki:['牧','馬が丈夫になる'],yama:['山','城の工事が6%安くなる'],mura:['村','味方の代わりが少し早く来る']};
const landN=()=>Math.min(8,1+carLv()+Math.floor((TK2.own.length-1)/3)),luse=i=>LUS[LU[i]]?LU[i]:'ta',lct=k=>Array.from({length:landN()},(_,i)=>luse(i)).filter(q=>q===k).length,blC=k=>Math.round(80*((CS[k]||0)+1)*(1-Math.min(.4,.06*lct('yama')))/5)*5,income=()=>Math.round(lct('ta')*8*(1+.2*(CS.kura||0)));
function castIn(){S.csm=1;if(S.day||S.gen||S.tut)return;S.ally+=.018*(CS.tep||0);S.csm=1/(1+.1*(CS.hei||0)+.05*lct('mura'));if(FD.n){S.arm*=.85;S.fed=1}}
function castSvg(){const t=CS.ten||0,e=k=>CS[k]||0,n=landN();let s='',y=112;const W='#e9e3d4',K='#34373d',D='#26201c';s+=`<rect width="320" height="170" fill="#8fb0bd"/><circle cx="262" cy="34" r="15" fill="#f6dc9a"/><path d="M0 98 60 52 112 90 170 44 236 92 290 60 320 82V170H0Z" fill="#6f8a78"/><path d="M0 128Q160 98 320 128V170H0Z" fill="#7f9a52"/>`;for(let i=0;i<n;i++){const u=luse(i),x=6+i*39.5;s+=u==='ta'?`<path d="M${x} 150h34l4 14h-42z" fill="#c9b04a"/><path d="M${x+2} 154h34M${x} 159h37" stroke="#8f7a2a"/>`:u==='maki'?`<path d="M${x} 150h34l4 14h-42z" fill="#8fb35a"/><path d="M${x} 150h34M${x-2} 157h38" stroke="#5a4028" stroke-width="1.6"/>`:u==='yama'?`<path d="M${x-2} 164l10-18 8 9 7-13 14 22z" fill="#3f6340"/>`:`<path d="M${x+4} 164v-9l8-7 8 7v9zM${x+20} 164v-7l6-5 6 5v7z" fill="#8a7444"/>`}
  s+=`<path d="M108 136 118 112H202L212 136Z" fill="#847e73"/><path d="M114 122h92M111 129h98" stroke="#6a655c"/>`;for(let i=0;i<=Math.min(4,t);i++){const w=70-i*12,h=15-i,x=160-w/2;y-=h;s+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${W}"/><rect x="${x}" y="${y+h*.55}" width="${w}" height="${h*.45}" fill="${D}"/><path d="M${x-7} ${y+1}Q160 ${y-3} ${x+w+7} ${y+1}L${x+w-2} ${y-6}H${x+2}Z" fill="${K}"/>`;y-=5}if(t>4)s+=`<path d="M142 ${y}q4-10 9-1M178 ${y}q-4-10-9-1" stroke="#f0c04a" stroke-width="3" fill="none"/>`;
  const hs=(x,yy,w,c,l)=>l?`<rect x="${x}" y="${yy-7-l}" width="${w+l*3}" height="${7+l}" fill="${c}"/><path d="M${x-4} ${yy-7-l}l6-${6+l}h${w+l*3-4}l6 ${6+l}z" fill="${K}"/>`:'';s+=hs(48,136,24,W,e('hei'))+hs(14,142,20,'#8a6a44',e('uma'))+hs(228,136,24,'#d8d0bd',e('tep'))+hs(266,141,20,'#8a6a44',e('dojo'))+hs(286,128,16,W,e('kura'));return`<svg viewBox="0 0 320 170" role="img" aria-label="自分の城と領地の絵">${s}</svg>`}
let cTab='shiro';const CTB=[['shiro','城'],['land','領地'],['ke','家来']],RDN=store.get('rnames',[]),RD0=RETS.slice(),NMS=['虎之助','半蔵','小太郎','新八','平助','五郎','甚八','喜八','佐吉','竹千代','茂助','勘太'];
const cleanN=s=>String(s||'').replace(/[<>&"'`\\$]/g,'').trim().slice(0,8);function rnIn(){for(let i=0;i<RETS.length;i++)RETS[i]=cleanN(RDN[i])||RD0[i]}
function castle(){$('ctb').innerHTML=CTB.map(([k,t])=>`<button role="tab" data-t="${k}" aria-selected="${cTab===k}">${t}</button>`).join('');$('cpic').innerHTML=castSvg();const n=landN();$('cg').textContent=`小判 ${car.g}　領地 ${n}か所　年貢 ${income()}枚`;
  $('cl').innerHTML=cTab==='shiro'?BL.map(([k,t,d,m,u])=>{const l=CS[k]||0,x=l>=m;return`<li><div><b>${t}</b><span>${d}（${u}）</span><i>${Array.from({length:m},(_,j)=>`<u${j<l?' class="on"':''}></u>`).join('')}</i></div><button data-b="${k}" ${x||car.g<blC(k)?'disabled':''}>${x?'完成':blC(k)+'枚'}</button></li>`}).join(''):cTab==='land'?Array.from({length:8},(_,i)=>i<n?`<li><div><b>${LNM[i]}</b><span>${LUS[luse(i)][1]}</span></div><button data-n="${i}" aria-label="${LNM[i]}の使い道を変える">${LUS[luse(i)][0]}</button></li>`:'').join(''):RETS.map((r,i)=>`<li${i<carLv()?'':' class="no"'}><div><label for="rn${i}">${i+1}人目${i<carLv()?'':'（出世すると来る）'}</label><input id="rn${i}" class="bd" maxlength="8" data-r="${i}" autocomplete="off" spellcheck="false"><span>${rkT(i)}</span></div><button data-q="${i}">おまかせ</button></li>`).join('')+(store.get('hime')?`<li><div><b>篠姫</b><span>${hmOn?'いっしょに戦い、傷も手当てしてくれる':'いまは陣で休んでいる'}</span></div><button data-h="1">${hmOn?'いっしょ':'休む'}</button></li>`:'<li class="no"><div><b>？？？</b><span>「篠姫を助けろ」に勝つと、仲間になる</span></div></li>');
  if(cTab==='ke')RETS.forEach((r,i)=>$('rn'+i).value=r);$('cn').textContent=cTab==='shiro'?'小判は、戦が終わるともらえます。城が大きくなると、絵も変わります。':cTab==='land'?'出世するか、「天下統一」で国を取ると、領地が増えます。右のボタンで使い道を変えられます。':'名前は8文字までです。戦の中のお知らせにも出ます。';show('castle')}
/* ----- 古戦場と史料の案内 ----- */
const GUD=[['長篠城址史跡保存館','長篠城の跡に建つ資料館です。武具や、出土した鉄砲の玉などを見られます。','愛知県新城市長篠字市場22番地1','https://aichinow.pref.aichi.jp/spots/detail/1986/','愛知県の観光サイトで見る'],['設楽原歴史資料館','決戦のあった場所に建つ資料館です。たくさんの火縄銃を展示しています。','愛知県新城市竹広字信玄原552','https://aichinow.pref.aichi.jp/spots/detail/312/','愛知県の観光サイトで見る'],['馬防柵（復元）','設楽原を流れる連吾川のそばに、馬防柵が復元されています。このゲームの柵と、くらべてみてください。','愛知県新城市（設楽原歴史資料館の近く）'],['長篠合戦図屏風','戦のようすを描いた屏風（びょうぶ）です。いくつもの種類が残っていて、犬山城白帝文庫のものがよく知られています。描かれたのは戦のあとの時代です。','','https://www.nippon.com/ja/japan-topics/c12005/','nippon.com の記事で見る'],['信長公記（しんちょうこうき）','信長の家来だった太田牛一が書いた記録です。このゲームの五つの隊の順番は、この本をもとにしています。'],['まだ分かっていないこと','鉄砲が本当に三千丁あったのか、三つの列で交代して撃ったのかは、今も研究者の間で意見が分かれています。武田の騎馬隊の戦い方も同じです。']];
function guide2(){$('gl').innerHTML=GUD.map(([t,d,a,u,l])=>`<li><div><b>${t}</b><span>${d}</span>${a?`<small>${a}</small>`:''}${u?`<a href="${u}" target="_blank" rel="noopener noreferrer">${l}</a>`:''}</div></li>`).join('');show('guide')}
/* ----- 写真：戦を止めて、好きな所から撮る ----- */
const K={x:0,y:3,z:0,fov:50};let phB=null,phF=0;const PHF=[['そのまま',''],['墨絵','grayscale(1) contrast(1.35) brightness(1.08)'],['古い写真','sepia(.75) contrast(1.05)'],['あざやか','saturate(1.55) contrast(1.08)']];
function phoIn(){if(!S||S.kan&&0)return;phB={yaw:P.yaw,pitch:P.pitch,rig:rig.visible,f:cv.style.filter};if(S.kan)0;else{K.x=P.x+Math.sin(P.yaw)*2.8+Math.cos(P.yaw)*1.1;K.z=P.z+Math.cos(P.yaw)*2.8-Math.sin(P.yaw)*1.1;K.y=gy(P.x,P.z)+2.1}K.fov=55;phF=0;mode='photo';document.body.classList.add('photo');show(null);phoUi();$('phr').hidden=true}
function phoOut(){P.yaw=phB.yaw;P.pitch=phB.pitch;cv.style.filter=phB.f;document.body.classList.remove('photo');mode='paused';show('paused')}
function phoUi(){$('ph1').textContent='色：'+PHF[phF][0];cv.style.filter=PHF[phF][1]}
function flyK(dt,sp){const ax=clamp(key2('d','arrowright')-key2('a','arrowleft')+stick.x,-1,1),af=clamp(key2('w','arrowup')-key2('s','arrowdown')+stick.y,-1,1),c=Math.cos(P.yaw),s=Math.sin(P.yaw),v=sp*dt;K.x+=(ax*c-af*s)*v;K.z+=(-ax*s-af*c)*v;K.y+=(af*Math.sin(P.pitch)+(K.up||0)+key2('e','')-key2('q',''))*v*.8;K.x=clamp(K.x,-70,70);K.z=clamp(K.z,-205,14);K.y=clamp(K.y,gy(K.x,K.z)+.35,gy(K.x,K.z)+45)}
function camK(){cam.position.set(K.x,K.y,K.z);cam.rotation.set(P.pitch,P.yaw,0,'YXZ');cam.fov=K.fov;cam.updateProjectionMatrix();rig.visible=false;const f=ren.domElement.height/(2*Math.tan(cam.fov*PI/360));smoke.m.uniforms.h.value=fire.m.uniforms.h.value=petal.u.h.value=f;sky.position.copy(cam.position);sky.position.y=0}
function phoStep(dt){flyK(dt,6);camK()}
function phoShot(){render();const w=Math.min(1600,cv.width),h=Math.round(cv.height*w/cv.width),k=document.createElement('canvas');k.width=w;k.height=h;const g=k.getContext('2d');g.drawImage(cv,0,0,w,h);if(phF){const q=g.getImageData(0,0,w,h),d=q.data;for(let i=0;i<d.length;i+=4){const r=d[i],G=d[i+1],b=d[i+2],l=r*.3+G*.59+b*.11;if(phF===1)d[i]=d[i+1]=d[i+2]=(l-128)*1.35+138;else if(phF===2){d[i]=l*.75*1.1+r*.25+16;d[i+1]=l*.75*.95+G*.25+4;d[i+2]=l*.75*.74+b*.25}else{d[i]=l+(r-l)*1.55;d[i+1]=l+(G-l)*1.55;d[i+2]=l+(b-l)*1.55}}g.putImageData(q,0,0)}const z=Math.max(16,w*.028);g.font=`${z}px "Yuji Syuku","Hiragino Mincho ProN",serif`;g.textAlign='right';g.fillStyle='rgba(255,246,224,.9)';g.shadowColor='#000';g.shadowBlur=5;g.fillText(L('長篠の戦い'),w-z*.7,h-z*.7);phU=k.toDataURL('image/jpeg',.92);$('phi').src=phU;$('phr').hidden=false;const own=self===top;$('phs').hidden=!own;$('phn').textContent=own?'':touch?'画像を長押しすると保存できます':'画像を右クリックすると保存できます';sfx.click();wht=.8;ach0('shashin')}
let phU='';function ach0(id){const a=ACH.find(q=>q[0]===id);if(!a||got.has(id))return;got.add(id);store.set('ach',[...got])}
/* ----- ボタンの場所と大きさ ----- */
const LY=store.get('lay2',{}),LYB=['stick','bJ','bK','bW','bC','bT','bY','bV','bG','bQ','bA','bF'],lyK=()=>innerWidth>innerHeight?'l':'p';let lyS='bF',lyT=false;
function layIn(){const o=LY[lyK()]||{};for(const id of LYB){const q=o[id];$(id).style.transform=q?`translate(${q[0]}px,${q[1]}px) scale(${q[2]})`:''}}
function layUi(){for(const id of LYB)$(id).classList.toggle('ls',id===lyS);$('lyn').textContent=lyS==='stick'?'移動の丸':$(lyS).textContent.trim()}
function lay(){if(S||mode!=='title')home();lyT=document.body.classList.contains('touch');mode='lay';document.body.classList.add('touch','lay');show(null);for(const id of LYB)$(id).disabled=false;$('bT').hidden=false;$('bQ').hidden=false;lyS='bF';layUi()}
function layOut(){mode='title';document.body.classList.remove('lay');if(!lyT)document.body.classList.remove('touch');home();sets()}
function laySet(id,f){const k=lyK(),o=LY[k]=LY[k]||{},q=o[id]||[0,0,1];f(q);q[2]=clamp(q[2],.7,1.6);const e=$(id);e.style.transform=`translate(${q[0]}px,${q[1]}px) scale(${q[2]})`;const r=e.getBoundingClientRect();if(r.left<0)q[0]-=r.left;if(r.right>innerWidth)q[0]-=r.right-innerWidth;if(r.top<0)q[1]-=r.top;if(r.bottom>innerHeight)q[1]-=r.bottom-innerHeight;q[0]=Math.round(q[0]);q[1]=Math.round(q[1]);o[id]=q;store.set('lay2',LY);layIn()}
{let d=null;const t=$('touch');t.addEventListener('pointerdown',e=>{if(mode!=='lay')return;e.preventDefault();e.stopPropagation();const b=e.target.closest('button,#stick');if(!b)return;lyS=b.id;layUi();d=[e.pointerId,e.clientX,e.clientY];try{t.setPointerCapture(e.pointerId)}catch(_){}},true);t.addEventListener('pointermove',e=>{if(mode!=='lay'||!d||d[0]!==e.pointerId)return;e.stopPropagation();const x=e.clientX-d[1],y=e.clientY-d[2];d[1]=e.clientX;d[2]=e.clientY;laySet(lyS,q=>{q[0]+=x;q[1]+=y})},true);for(const k of ['pointerup','pointercancel'])t.addEventListener(k,()=>d=null,true);addEventListener('resize',layIn)}
/* ===== 新しい戦の部品 ===== */
const mB=(L,m)=>{const o=new THREE.Mesh(merge(L),m||mVC());o.castShadow=o.receiveShadow=true;o.frustumCulled=false;scene.add(o);return o};
/* 船 */
const BZ=[-14,-28,-42,-56,-70],BX=[[-13,-24],[14,-36],[-15,-48],[13,-60],[-14,-76],[15,-16]];let seaM=null,plank=null;
group('fune',()=>{const w='#7a5a38',d='#4d3722',L=[at(Bx(4.9,.16,10.6),w,0,-.08,0)];for(let i=0;i<12;i++)L.push(at(Bx(4.9,.02,.05),d,0,.012,-4.8+i*.87));for(const s of [-1,1]){L.push(at(Bx(.16,1.5,10.4),d,s*2.35,-.75,0,0,0,s*.24),at(Bx(.09,.62,9),w,s*2.46,.42,0),at(Bx(.13,.08,9.2),d,s*2.46,.76,0));for(let i=0;i<5;i++)L.push(at(Bx(.12,.8,.12),d,s*2.46,.38,-4+i*2),at(segLoft([s*2.5,.1,-3.4+i*1.6],[s*5,-1.2,-3+i*1.6],.05,.04,5),d))}for(const s of [-1,1])L.push(at(Bx(4.4,1.4,.16),d,0,-.72,s*5.2,s*-.3),at(Bx(1.1,.5,.14),'#8b1a12',0,-.35,s*5.36,s*-.3));
  const g=merge(L);still(g,mVC(),BZ.map(z=>[0,LVY+1.35,z]));const S1=[at(segLoft([0,0,.6],[0,6.4,.6],.1,.07),d),at(Bx(3.6,.09,.09),d,0,6,.6),at(new THREE.PlaneGeometry(3.4,4.4,8,1).translate(0,3.7,.52),'#e6dcc4'),at(new THREE.PlaneGeometry(3.4,.5).translate(0,3.7,.54),'#7d1710')];still(merge([...L,...S1]),mVC({side:THREE.DoubleSide}),BX.map(([x,z],i)=>[x,LVY+1.35,z,0,(i%2?-1:1)*.12]));
  const p=still(merge([at(Bx(.5,.07,4.6),'#8a6a44',-.75),at(Bx(.5,.07,4.6),'#75552f',.75)]),mVC(),BZ.slice(1).map(z=>[0,LVY+1.38,z+7]));p.count=0;plank=p;
  const tS=tGB.clone();tS.wrapS=tS.wrapT=THREE.RepeatWrapping;tS.repeat.set(60,60);tS.needsUpdate=true;seaM=new THREE.Mesh(new THREE.PlaneGeometry(520,420).rotateX(-PI/2),std({color:'#1c5163',roughness:.22,metalness:.15,bumpMap:tS,bumpScale:4}));seaM.position.set(0,LVY,-70);seaM.receiveShadow=true;scene.add(seaM);seaM.t=tS});
const onB=(x,z)=>Math.abs(x)<3.4&&z<-8&&z>-76||BX.some(([a,b])=>Math.abs(x-a)<2.6&&Math.abs(z-b)<5.4);
/* 城下町 */
const HB=[];for(let k=0;k<6;k++)for(const s of [-1,1]){const a=s<0?-13.6:5.4,z=-20-k*20;HB.push([a,a+8.2,z-14,z])}const CRZ=k=>-37-k*20;
const boxOut=q=>{for(const [a,b,c,d] of HB){if(q.x<=a-.35||q.x>=b+.35||q.z<=c-.35||q.z>=d+.35)continue;const e=[q.x-a+.35,b+.35-q.x,q.z-c+.35,d+.35-q.z],i=e.indexOf(Math.min(...e));if(i===0)q.x=a-.35;else if(i===1)q.x=b+.35;else if(i===2)q.z=c-.35;else q.z=d+.35}q.x=clamp(q.x,-18.6,18.6)};
group('machi',()=>{const slab=mB([at(Bx(46,1.6,176),'#8a7656',0,LVY-.8,-80),at(Bx(10.2,.03,150),'#9a8664',0,LVY+.01,-86)],mVC({bumpMap:tGB,bumpScale:2}));slab.castShadow=false;
  const H=(c,n)=>merge([at(Bx(8,3.1,6.6),'#cbbd9f',0,1.55,0),at(Bx(8.1,1.2,6.7),'#4a3626',0,.6,0),...[-2.2,-.9,.4,1.7].flatMap(z=>[0,1,2,3].map(i=>at(Bx(.06,1.3,.05),'#2e2118',4.06,1.75,z+i*.22))),at(Bx(.05,1,2.2),c,4.2,2.2,-1.9),at(Bx(1.3,.09,6.9),'#5b4630',4.4,2.75,0,0,0,-.2),at(Bx(4.9,.2,7.4),n,2.05,3.85,0,0,0,-.38),at(Bx(4.9,.2,7.4),n,-2.05,3.85,0,0,0,.38),at(Bx(.4,.26,7.5),'#26282d',0,4.75,0),at(Bx(.5,.5,.5),'#7a5a38',4.6,.25,2.6),at(Cy(.24,.2,.6,10),'#6b4a2c',4.6,.3,1.9)]);
  const G=[H('#27508a','#3f4248'),H('#8b1a12','#4a4036'),H('#c99a35','#3f4248')],P0=[[],[],[]];HB.forEach(([a,b,c,d],i)=>{for(const z of [c+3.5,c+10.5])P0[(i+(z>c+5?1:0))%3].push([(a+b)/2,LVY,z,0,a<0?0:PI])});G.forEach((g,i)=>still(g,mVC(),P0[i]));
  const L=[];for(const s of [-1,1])for(let i=0;i<40;i++)L.push(at(Bx(.12,2.4+(i%2)*.1,3.4),i%2?'#5b4630':'#6b543a',s*19.2,LVY+1.2,-12-i*3.5));for(const s of [-1,1])L.push(at(Bx(14,3.6,.8),'#ded6c4',s*12,LVY+1.8,-152),at(Bx(14.4,.3,1.6),'#3a3c42',s*12,LVY+3.7,-152),at(Bx(.6,5,.7),'#4a3524',s*4.6,LVY+2.5,-152));L.push(at(Bx(9.8,1.6,2.4),'#ded6c4',0,LVY+5.4,-152),at(Bx(8.6,4.2,.25),'#5a3d22',0,LVY+2.1,-152.1),...roofT(11,4,LVY+6.2).map(g=>mvG(g,0,0,-152)));mB(L)});
/* 塔の部屋 */
const TC=[0,-44],TH=10.6;group('tou',()=>{const L=[],y=LVY;for(let i=0;i<22;i++)L.push(at(Bx(.98,.1,22),i%2?'#7d5c38':'#6e5030',-10.5+i,y-.05,TC[1]));for(let i=0;i<4;i++){const a=i*PI/2,c=Math.cos(a),s=Math.sin(a),q=g=>mvG(g,TC[0],y,TC[1],a);L.push(q(at(Bx(22,1.3,.2),'#4a3524',0,.65,-11)),q(at(Bx(22,3.4,.12),'#d9cfb6',0,3,-11.05)),q(at(Bx(22,.24,.34),'#2e2118',0,1.36,-11)),q(at(Bx(22,.3,.4),'#2e2118',0,4.75,-11)));for(let k=0;k<6;k++)L.push(q(at(Bx(.36,5,.36),'#2e2118',-10.8+k*4.32,2.5,-10.9)));for(let k=0;k<5;k++)L.push(q(at(Bx(1.7,1.1,.05),'#ffe2a0',-8.6+k*4.32,3,-10.97)),...[0,1,2,3,4].map(j=>q(at(Bx(.05,1.2,.05),'#2e2118',-9.3+k*4.32+j*.35,3,-10.93))))}for(let i=0;i<6;i++)L.push(at(Bx(22,.34,.34),'#3a2a1c',0,y+5,TC[1]-9+i*3.6));L.push(at(Bx(22.4,.1,22.4),'#2a1f16',0,y+5.35,TC[1]));const o=mB(L);o.castShadow=false});
/* 夜の陣地 */
const YF=[[0,-22],[-9,-30],[9,-31]],YK=[4.6,-25],YS=[-1,-37.6];group('yado',()=>{const L=[];for(const [x,z] of YF)for(let i=0;i<5;i++){const a=i/5*PI*2;L.push(at(segLoft([x+Math.cos(a)*.5,LVY+.06,z+Math.sin(a)*.5],[x-Math.cos(a)*.1,LVY+.4,z-Math.sin(a)*.1],.06,.05,6),'#3a2616'))}const g=mB([at(Bx(70,1.4,60),'#5d5a36',0,LVY-.7,-32)],mVC({bumpMap:tGB,bumpScale:4}));g.castShadow=false;
  for(const [x,z,r] of [[-13,-20,.5],[13,-21,-.5],[-15,-34,.9],[15,-37,-.9],[-1,-41,0]]){const c=Math.cos(r),s=Math.sin(r),q=h=>mvG(h,x,LVY,z,r);L.push(q(at(Bx(4.6,.08,3),'#d8cfb8',0,1.65,-1.05,-.72)),q(at(Bx(4.6,.08,3),'#cbc1a8',0,1.65,1.05,.72)),q(at(Bx(4.8,.1,.1),'#3a2616',0,2.62,0)),...[-2.2,2.2].map(k=>q(at(Cy(.05,.05,2.6,6),'#3a2616',k,1.3,0))),q(at(Bx(4,.12,2.4),'#a3905c',0,.08,0)))}
  L.push(at(Cy(.62,.7,.6,14),'#6a5f50',YK[0],LVY+.3,YK[1]),at(Cy(.5,.4,.42,14),'#26221f',YK[0],LVY+.72,YK[1]),at(Cy(.56,.56,.07,14),'#6b4a2c',YK[0],LVY+.96,YK[1]),at(Bx(.5,.07,.08),'#4d3722',YK[0],LVY+1.03,YK[1]));for(let i=0;i<7;i++)L.push(at(new THREE.CapsuleGeometry(.24,.6,5,12),'#b99a5e',YK[0]+2.1+(i%3)*.52,LVY+.25+(i/3|0)*.42,YK[1]-1.2,PI/2));for(let i=0;i<9;i++)L.push(at(Bx(.05,2.2,.05),'#1c1512',-6+i*.3,LVY+1.05,-27.5,.24+(i%2)*.05));for(let i=0;i<14;i++){const a=i/13*PI*1.7-PI*.35;L.push(at(new THREE.PlaneGeometry(4.9,1.9),i%4===1?'#8b1a12':'#e2dac6',Math.cos(a)*22,LVY+1.05,-30-Math.sin(a)*18,0,-a+PI/2))}mB(L,mVC({side:THREE.DoubleSide}))});
/* 篠姫のいる陣屋 */
const HZ=-148;group('hime',()=>{const y=gy0(0,HZ),L=[at(Bx(5,.24,4),'#6b4a2c',0,y+.3,HZ-1.6),...roofT(6.4,5,y+2.6,'#6b5630').map(g=>mvG(g,0,0,HZ-1.6))];for(const x of [-2.3,2.3])for(const z of [-3.4,.2])L.push(at(Cy(.09,.09,2.6,8),'#4a3524',x,y+1.5,HZ+z));for(let i=0;i<14;i++)L.push(at(Bx(.09,2.2,.09),'#4a3524',-2.3+i*.354,y+1.45,HZ-3.4));for(const s of [-1,1])for(let i=0;i<9;i++)L.push(at(Bx(.09,2.2,.09),'#4a3524',s*2.3,y+1.45,HZ-3.2+i*.36));mB(L)});
/* 篠姫の姿：打掛と長い髪 */
part('hm',merge([at(loft([[0,-.88,-.02,.33,.31,UP],[0,-.55,0,.27,.25,UP],[0,-.1,0,.2,.17,UP],[0,.2,0,.19,.145,UP],[0,.42,0,.17,.12,UP],[0,.5,0,.06,.055,UP]],18),'#c2405a'),at(loft([[0,-.8,.05,.2,.3,UP],[0,-.3,.03,.13,.19,UP],[0,.4,.02,.06,.125,UP]],12),'#f3e6d0'),at(Bx(.33,.13,.31),'#e2b550',0,-.02,.01),at(Sp(.1,16,12),'#ecc7a8',0,.63,.01,0,0,0,.94,1.12,1),at(Cy(.045,.055,.12,8),'#dcb494',0,.52,0),at(loft([[0,.79,-.01,.03,.03,UP],[0,.74,-.02,.1,.1,UP],[0,.66,-.035,.118,.1,UP],[0,.5,-.09,.1,.07,UP],[0,.1,-.17,.1,.05,UP],[0,-.4,-.21,.08,.04,UP],[0,-.55,-.2,.03,.02,UP]],14),'#17120f'),at(Bx(.13,.05,.06),'#e2b550',0,.44,-.13),...[-1,1].flatMap(s=>[at(loft([[s*.16,.4,0,.07,.07,UP],[s*.24,.2,.08,.08,.12,UP],[s*.26,.02,.16,.05,.17,UP]],8),'#c2405a'),at(Sp(.035),'#ecc7a8',s*.2,.14,.24),at(Bx(.022,.016,.01),'#17120f',s*.035,.645,.105)]),at(Bx(.025,.01,.01),'#b0303a',0,.588,.108)]),mFix,3);
function drawHime(u){if(u.r){J(M4,null,u.r.x,gy(u.r.x,u.r.z)+.55,u.r.z,.5,u.yaw);put('hm',M4,cWh);return}J(M4,null,u.x,gy(u.x,u.z)+.9-(u.kn||0)*.3+Math.abs(Math.sin(u.gp))*.03*u.run,u.z,.05*u.run,u.yaw);put('hm',M4,cWh);if(u.sword||u.sw>0){const q=u.sw>0?1-u.sw:0;J(M2,M4,-.2,.25,.1,u.sw>0?-1.1+q*1.5:-1.2,.1);put('sp',M2,cWh)}}
/* 伝令の道の障害物 */
part('b_lo',merge([at(Bx(12.6,.14,.14),'#6b4a2c',0,.72,0),at(Bx(12.6,.12,.12),'#6b4a2c',0,.36,0),...[-6,-3,0,3,6].map(x=>at(Cy(.07,.09,1,8),'#4d3722',x,.45,0))]),mFix,10);
part('b_hi',merge([...[...Array(9)].map((_,i)=>at(Bx(.4,1.9+(i%2)*.14,.1),i%2?'#8a6a44':'#75552f',-1.6+i*.4,.95,0)),at(Bx(3.7,.1,.14),'#3f2c1a',0,.5,-.08),at(Bx(3.7,.1,.14),'#3f2c1a',0,1.4,-.08),at(segLoft([-1.2,1.4,-.1],[-1.2,0,-.9],.05,.05),'#3f2c1a'),at(segLoft([1.2,1.4,-.1],[1.2,0,-.9],.05,.05),'#3f2c1a')]),mFix,40);
/* 場所の入れ替え。scene2 のあとに呼ぶ */
function scene3(){const k=S&&S.xm,pl=!!isPl(k);if(S)S.pl=pl?1:0;RVO=pl?1:0;for(const g of ['fune','machi','tou','yado','hime','naka'])vis(g,k===g);
  SEA.near[0].visible=SEA.far[0].visible=k!=='tou'&&k!=='naka';SEA.grass[0].visible=!pl;if(pl){SEA.near[0].visible=false;for(const o of [...fenceFx.all,...baseG,...campG,...villG,...SEA.rock,...bigF])o.visible=false;vFire=0;
    PLT=k==='fune'?(x,z)=>flat(x,z,onB(x,z)?LVY+1.35:LVY-.8):(x,z)=>Math.abs(x)<36&&z>-170?flat(x,z,LVY):0}
  else if(S_('kiba','haya','kan')){for(const o of [...campG,...SEA.rock])if(k!=='kan')o.visible=false;if(k!=='kan')SEA.near[0].visible=false}
  if(S_('kan'))document.body.classList.add('kan');else document.body.classList.remove('kan');document.body.classList.toggle('yado',k==='yado');document.body.classList.toggle('joust',S_('kiba','haya'));document.body.classList.toggle('haya',S_('haya'));$('kap').hidden=k!=='kan';$('tk1').hidden=$('ms').hidden=$('bN').hidden=true;P.leap=null;P.car=P.aid=null;P.carS=0;P.lh=0;P.tjW=0;if(plank)plank.count=0;if(k==='tou'||k==='yado')for(const g of nob)0}
function com2(dt){dt0=dt;retStep();umaStep();for(const u of units)if(!u.dead&&!u.lord&&u.kind==='foot'&&u.post&&!u.gun){u.line=u.z;if(!u.tg&&!(u.stun>0)&&!(u.stg>0)&&u.wk&&!u.sur){const a=u.ph+T*.12,r=3.6+(u.ph%1.6),x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;if(Math.hypot(x-u.x,z-u.z)>.5)goTo(u,x,z,2.6,dt);turn(u,Math.atan2(P.x-u.x,P.z-u.z),dt)}}}
const foeP=(x,z,o={})=>Object.assign(spawn('foot',x,z,{extra:true,x0:x}),{gun:false,sword:R()<.6,post:1,hold:true,line:z,dp:-99,run:0,wk:1,v:rr(3.4,4.4)},o);
const live2=f=>units.filter(u=>!u.dead&&!u.flee&&!u.sur&&(!f||f(u))).length;
function black(){$('blk').style.opacity=1;setTimeout(()=>$('blk').style.opacity=0,420)}
/* 船：次の船へ飛び移る */
function leap(){if(P.leap||mode!=='play'||P.dn||P.tsu)return;if(live2(u=>u.bo===S.bi))return pts('まだ敵がいる');if(S.bi>=BZ.length-1)return;if(P.z>BZ[S.bi]-2.6)return pts('船の先まで進んで押す');P.leap={t:0,z0:P.z,z1:BZ[S.bi+1]+3.4};P.guard=false;sfx.wood(0);sfx.cry(.12)}
const JO=[['小幡信貞',2],['土屋昌続',3],['山県昌景',3]];
/* 馬上の一騎打ち */
function joNew(){const [n,hp]=S.tn!=null?[S.fn,3]:JO[S.ji],u=spawn('cav',-1.35,-128,{jo:1,lord:0,extra:true,name:n,hp:99,max:99,c:C$(['#8b1a12','#24222b','#a31c12'][S.ji%3])});u.tk=u.jh=hp;u.boss=true;u.nh=1;S.ju=u;joReady();say(n,['いざ、参る','馬上の腕、見せてもらおう','これが赤備えの突撃だ'][S.ji%3],2300)}
function joReady(){const u=S.ju;P.out=true;P.x=1.35;P.z=-18;if(!P.ride)P.ride=steed(1.35,-18,PI,cBkH,0);P.ride.hp=99;P.ride.x=1.35;P.ride.z=-18;P.ride.yaw=PI;P.yaw=0;P.pitch=0;P.rv=0;u.x=-1.35;u.z=-128;u.yaw=0;u.run=0;u.jab=0;S.yw=2.1;S.jp=0;S.je=0;S.jd=0;S.jq=0}
function joust(){if(S.yw>0||S.jp||!S.ju||S.ju.dead)return;S.jp=1;P.sl=1;P.cut=0;P.guard=false;sfx.slash();const u=S.ju,g=P.z-u.z,w=S.lv===0?1.45:S.hard?.8:1;S.jq=Math.abs(g-7)<1.5*w?2:Math.abs(g-7)<3.7*w?1:0;S.jt=g}
function joStep(dt){const u=S.ju;if(!u)return;if(u.dead){if((S.jn-=dt)<0){S.ji++;u.gone=1;S.ju=null;if(S.ji>=S.jm)return finish(true);S.php=S.cap=100;S.jl=3;black();joNew()}return}
  if(S.yw>0){S.yw-=dt;if(S.yw<=0){sfx.neigh(0);sfx.taiko();sfx.cry(.2)}return}
  u.v=9.5;u.run=1;u.z+=9.5*dt;u.gp+=dt*9.4;const g=P.z-u.z;if(g>1){const a=Math.atan2(-(u.x-P.x),P.z-u.z);P.yaw+=wrap(a-P.yaw)*Math.min(1,dt*(touch?3:1.4))}if(R()<dt*20)smoke.emit(u.x,gy(u.x,u.z)+.15,u.z-.7,rr(-.6,.6),rr(.5,1.5),0,.5,1.7,1.2,cD,.4,.1,1.2);u.jab=g<13&&g>2?1:0;if(g<16&&!S.js&&S.lv!==2){S.js=1}if(S.lv===0&&g<9.5&&!S.jp&&!S.jh2){S.jh2=1;pts('今！')}
  if(g<4&&!S.je){S.je=1;S.jh2=0;const q=S.jp?S.jq:0,gd=P.guard;if(q){const n=q===2?2:1;u.jh-=n;S.jw=(S.jw||0)+1;S.score+=q===2?700:300;hitmark(u.jh<=0);sfx.hit();sfx.clang(0,1);sparks(0,gy(0,P.z)+2.2,P.z-2,24);shake=1;vibe(60);pts(q===2?'会心の一突き！':'当たった');if(u.jh<=0){S.jn=2.6;kill(u,-.4,1.4,1.5);S.kills++;S.fame++;slow=1.1;sfx.cry(.34);zuk(u.name);say(u.name+'を破った','',2000);for(const a of ring)a.vic=2;return}}
    if(q!==2){if(gd&&!S.jp){pts('受け流した');sfx.clang(0,.8);S.score+=100;shake=.6}else if(R()<(S.lv===0?.7:S.hard?1:.88)){S.jl--;vibe(90);sfx.clang(0,.7);shake=1.4;S.php=Math.max(5,S.jl*33);P.hurtT=0;pts('突かれた！');if(S.jl<=0){thrown();return finish(false,'馬から落とされた')}}else pts(S.jp?'空を突いた':'かわした')}}
  if(P.z<-126||g<-46){black();S.jr=(S.jr||0)+1;joReady()}}
/* 伝令の早駆け */
function hayaLeg(){S.obs=[];units.length=0;clear15();P.out=true;for(let i=0;i<9;i++){const z=-36-i*14.5-R()*2,k=R();if(k<.36)S.obs.push({z,lo:1});else{const gp=[-4,0,4][R()*3|0];for(const x of [-4,0,4])if(x!==gp)S.obs.push({z,x:x*1.08})}}P.x=0;P.z=-14;if(!P.ride)P.ride=steed(0,-14,PI,cBkH,0);P.ride.hp=99;P.ride.x=0;P.ride.z=-14;P.ride.yaw=PI;P.ride.hop=0;P.hj=0;P.yaw=0;P.pitch=-.05;S.yw=S.leg?.6:2.2;S.hv=11;for(let i=0;i<lv3(2,4,5);i++){const s=i%2?1:-1,z=-48-i*26;foeP(s*11,z,{gun:true,sword:false,post:1,stop:z,t:rr(1,2),x0:s*11,tx:s*11/1.4,ha:1})}}
function hop1(){if(mode!=='play'||P.hj>0||S.yw>0)return;P.hj=.001;sfx.neigh(0)}
function hayaStep(dt){if(S.yw>0){S.yw-=dt;P.rv=0;return}const ax=clamp(key2('d','arrowright')-key2('a','arrowleft')+stick.x,-1,1);S.hv+=(11-S.hv)*dt*.8;P.x=clamp(P.x+ax*7.5*dt,-6.2,6.2);P.ride.x=P.x;if(P.hj>0){P.hj+=dt/.95;if(P.hj>=1){P.hj=0;sfx.thud(0);shake=Math.max(shake,.4)}}P.ride.hop=P.hj>0?Math.sin(P.hj*PI)*1.35:0;P.lh=P.ride.hop;
  for(const o of S.obs){if(o.d||P.z>o.z+.5)continue;o.d=1;const hit=o.lo?P.ride.hop<.5:Math.abs(P.x-o.x)<2.3;if(hit){S.hv=3.4;S.bad=(S.bad||0)+1;S.php=Math.max(1,S.php-lv3(12,18,24));P.hurtT=0;shake=1.3;vibe(80);sfx.wood(0);sfx.thud(0);for(let i=0;i<8;i++)smoke.emit(P.x+rr(-1.5,1.5),gy(P.x,o.z)+rr(.4,1.6),o.z,rr(-3,3),rr(1,4),rr(-4,0),.1,.2,.9,cWd,1,8);pts('ぶつかった！');if(S.php<=1)return finish(false,'馬が動けなくなった')}else{S.score+=150;pts(o.lo?'跳びこえた　+150':'ぬけた　+150')}}
  if(P.z<-172){S.leg++;S.score+=800;if(S.leg>=4){S.score+=Math.round(S.tl)*60;return finish(true)}black();hayaLeg();say(`${S.leg+1}つ目の道`,'',1300)}if((S.tl-=dt)<=0)finish(false,'間に合わなかった')}
/* 百段の塔 */
const TB=()=>store.get('tou',0);let TF=1;const TBN=['一の門番','朱塗りの武者','影の槍使い','大男の金剛','双子の兄','鉄仮面','白髪の剣客','風切りの武者','塔の守り','黒鉄の武者'];
function touFl(){const f=S.fl2;units.length=0;clear15();lord=duel=null;$('lb').hidden=true;P.x=0;P.z=TC[1]+7;P.yaw=0;P.pitch=0;P.lx=P.lz=0;S.cap=100;S.php=Math.min(100,S.php+(f%10===1?100:14));S.bombs=Math.min(S.bombs,3);S.ya=Math.max(S.ya,6);S.tw=0;const by=TC[1]-5,hp=u=>{u.hp=u.max=CONFIG.footHp*(1+f*.022)};
  if(f%10===0){const n=TBN[f/10-1];for(let i=0;i<Math.floor(f/30);i++)hp(foeP((i%2?1:-1)*(3+i),by+1));xChamp(n,0,by-2,(15+f*.42)*lv3(.6,1,1.25),.82+f*.004);lord.c=C$(['#7a4a2a','#8b1a12','#2a2438','#4a3a1a','#1f3b34','#3a3a42','#8a8278','#27508a','#5a2a72','#17151a'][f/10-1]);say(`${f}段目`,n+'が待ちかまえる',2000)}
  else{const n=Math.min(9,2+Math.floor(f*.075)+(f%5===4?1:0)),e=Math.floor(f/16);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*1.9,z=by-(i%2)*2;if(i<e){const u=elite(x,z,{post:1,hold:true,line:z,run:0});u&&(u.wk=1)}else hp(foeP(x,z))}say(`${f}段目`,'',900)}sfx.taiko()}
/* 夜の陣地 */
const FD=store.get('fed',{}),YN=[['若い足軽',-1.5,-21.4,['「眠れないのか。おれもだ」','「おれの村は、もう田植えのころだ。早く帰りたいな」']],['組頭',1.7,-21.6,['「火縄は、ぬらすなよ。明日の命は、その一本だ」','「撃つときは、馬の足音を十数えてからだ。近いほど当たる」']],['槍足軽',-10.8,-29,['「長い槍は突くより、上から叩くんだ。みんな知らない」','「となりとそろえて叩く。それだけで敵は下を向く」']],['鉄砲足軽',-7.4,-31.6,['「今日は、早合（一回分の火薬と弾を入れた筒）を二十も作った」','「遠い敵は、少し上をねらえ。弾は落ちるからな」']],['年よりの足軽',8,-29.2,['「わしは三方ヶ原で逃げた。だから、いま生きている」','「逃げるのは恥ではない。生きて帰るのが、いちばんの手柄だ」']],['馬の世話役',11,-31.8,['「馬はかしこいぞ。乗る人がこわがると、すぐに分かる」','「明日も、こいつを無事に連れて帰りたい」']]];
function talkNear(){return ring.find(a=>a.nm&&Math.hypot(a.x-P.x,a.z-P.z)<2.7)}
function talk(){if(mode!=='play'||!S_('yado'))return;const y=S.y;if(y.ck)return;if(y.tk){y.tk.i++;if(y.tk.i>=y.tk.a.ln.length){y.tk.a.sp=1;y.n=ring.filter(a=>a.sp).length;y.tk=null;return}sfx.click();return}const a=talkNear();if(a){y.tk={a,i:0};sfx.click();return}if(Math.hypot(P.x-YK[0],P.z-YK[1])<2.8&&!y.ate)return cookIn();if(Math.hypot(P.x-YS[0],P.z-YS[1])<3.4)return sleep2()}
function sleep2(){FD.n=S.y.ate||0;store.set('fed',FD);S.score+=S.y.n*100+(S.y.ate||0)*300;black();finish(true)}
/* 飯をたく：火の強さを、ちょうどよい所に合わせ続ける */
const CK=[['はじめは弱い火で','弱火',.18,.42],['泡が出た。強い火に','強火',.62,.88],['ふたを取らずに、弱い火で蒸らす','とろ火',.08,.3]];
function cookIn(){S.y.ck={t:0,h:.3,p:0,ok:0,all:0,on:0};$('ms').hidden=false;feed('長く押すと火が強くなる。離すと弱くなる')}
function cookStep(dt){const c=S.y.ck,q=CK[c.p];c.t+=dt;c.h=clamp(c.h+(c.on||keys[' ']?.52:-.4)*dt,0,1);const ok=c.h>q[2]&&c.h<q[3];if(c.t>1.1){c.all+=dt;if(ok)c.ok+=dt}$('mt').textContent=q[0];$('mz').style.left=q[2]*100+'%';$('mz').style.width=(q[3]-q[2])*100+'%';$('mh').style.left=c.h*100+'%';$('mh').className=ok?'ok':'';if(R()<dt*(6+c.h*40))fire.emit(YK[0]+rr(-.4,.4),LVY+.1,YK[1]+.55,0,.8+c.h,0,.25+c.h*.3,-.1,.4,cF,.8);if(c.p>0&&R()<dt*8)smoke.emit(YK[0],LVY+1.1,YK[1],rr(-.1,.1),1,0,.1,.5,1.4,cS,.4);
  if(c.t>5){c.t=0;if(++c.p>=CK.length){const r=c.ok/Math.max(.1,c.all);S.y.ck=null;$('ms').hidden=true;const g=r>.72?3:r>.45?2:1;S.y.ate=g;say(['','少しこげた飯','よくたけた飯','ふっくらした飯！'][g],g>1?'腹いっぱい食べた。次の戦で傷が浅くなる':'腹は満ちた。次の戦で傷が浅くなる',2600);sfx.taiko();if(g===3)ach('meshi')}}}
/* 自作の戦 */
const TS=Object.assign({n:1,al:60,wx:1,ty:'mix',bo:'no',go:50},store.get('tsuku',{}));
const TSR=()=>{const r=(k,h,o)=>({k:'t_'+k,h,o,v:TS[k],set:v=>{TS[k]=v;store.set('tsuku',TS)}});return[r('n','敵の数',[[0,'少ない','ゆっくり戦える'],[1,'ふつう','にぎやかな乱戦'],[2,'多い','まわりが敵だらけ'],[3,'大軍','スマホによっては重くなる']]),r('ty','敵の種類',[['mix','いろいろ','足軽、騎馬、鉄砲がまじる'],['ashi','足軽だけ','刀と槍の兵だけが来る'],['uma','騎馬が多い','馬が次々に突っこむ'],['tep','鉄砲が多い','鉄砲隊が何度も来る'],['hata','旗本が多い','強い旗本がまじる']]),r('al','味方の数',[[0,'なし','自分と家来だけで戦う'],[20,'少ない','20人の味方'],[60,'多い','60人の味方']]),r('go','勝ちの条件',[[20,'20人倒す','短い戦'],[50,'50人倒す','ふつうの長さ'],[100,'100人倒す','長い戦']]),r('bo','最後の大将',[['no','なし','人数を倒せば勝ち'],...['山県昌景','馬場信春','内藤昌秀','土屋昌続','本多忠勝','武田勝頼'].map(n=>[n,n,'最後に現れる'])]),r('wx','天気',[[1,'晴れ','遠くまで見える'],[0,'朝霧','近づくまで敵が見えない'],[2,'雨','鉄砲が不発になりやすい'],[4,'夕焼け','赤い空の下で戦う'],[6,'夜','暗い中で戦う']])]};
function spawnE2(){const s=TS.ty;if(s==='hata'&&R()<.3){const x=clamp(P.x+rr(-14,14),-36,36),z=Math.max(CZ+4,S.front-44);elite(x,z,{extra:true});return}if(s==='uma'&&R()<.35){const x=clamp(P.x+rr(-16,16),-36,36);spawn('cav',x,Math.max(CZ+4,S.front-58),{extra:true}).tx=x;return}spawnExtra()}
/* 観戦 */
const kanCap={a:1,f:1};let kanA=0;function kanStep(dt){if(kanA){const t=T*.07;K.x=Math.sin(t)*34;K.z=-58+Math.cos(t)*26;K.y=gy(K.x,K.z)+7+Math.sin(t*1.7)*4;const y=Math.atan2(-(0-K.x),K.z+58);P.yaw=y;P.pitch=-.2}else flyK(dt,13)}
function kanAdd(f){if(!S||mode!=='play')return;if(f){for(let i=0;i<3;i++)company(rr(-26,26),S.front-50,S.front-18);feed('敵の援軍が来た')}else{let n=0;for(const m of mates)if(m.dead&&n<30){m.back=0;n++}morale(10);feed('味方の援軍が来た')}sfx.horn();sfx.cry(.2)}
/* ----- まとめ ----- */
Object.assign(X2,{
  fune:{sun:1,wx:1,w:'敵の船をすべて奪いました。',begin(){steeds.length=0;ring.length=0;put1(0,BZ[0]-1.4);S.bi=0;S.bombs=Math.min(S.bombs,3);if(!P.blade)setBlade(true);keepM(9);mates.forEach((m,i)=>{if(m.rt||i>=9)return;m.ox3=((i%3)-1)*1.5;m.oz3=1.6+(i/3|0)*1.3;m.x=m.ox3;m.z=BZ[0]+m.oz3-.4});const n=lv3([4,5,6],[6,8,9],[8,9,11]);for(let b=1;b<BZ.length;b++){const q=b===4?lv3(3,6,8):n[b-1];for(let i=0;i<q;i++)foeP(((i%3)-1)*1.5,BZ[b]+1-(i/3|0)*1.7,{bo:b,wk:0});if(b<4)foeP(rr(-1,1),BZ[b]-4.2,{bo:b,gun:true,sword:false,t:rr(2,5),stop:BZ[b]-4.2,wk:0})}
      BX.forEach(([x,z],b)=>{for(let i=0;i<5;i++)ring.push({kind:'ally',x:x+((i%2)*2-1)*1.2,z:z+(i-2)*1.7,yaw:x<0?PI/2:-PI/2,side:1,ph:R()*6,gp:0,run:0,c:b%2?C$(S.fc||'#8b1a12'):cAl,t:rr(0,4),kn:0,vic:0,sword:i%2===0})});say('船いくさ','となりの船へ、次々に飛び移れ',2800)},
    hud:()=>`船いくさ　${Math.min(4,S.bi+(live2(u=>u.bo===S.bi)?0:1))}そう目 / 4`,far:()=>-99,
    battle(dt){com2(dt);mates.forEach((m,i)=>{if(!m.ox3&&!m.oz3||m.rt)return;m.hx=m.ox3;m.hz=live2(u=>u.bo===S.bi)?BZ[S.bi]+m.oz3-2.4:Math.min(P.z+m.oz3+.4,BZ[0]+4.6)});din(dt,.5);if(R()<dt*.5){const [x,z]=BX[R()*BX.length|0];sfx.far(pan3(x),.5);smoke.emit(x,LVY+2.4,z,0,.4,0,.5,1.6,2,cS,.6)}},
    flow(dt){seaM.t.offset.set(Math.sin(T*.12)*.06+T*.006,T*.011);const b=S.bi,n=live2(u=>u.bo===b);if(P.leap){const l=P.leap;l.t=Math.min(1,l.t+dt/.85);P.z=mix(l.z0,l.z1,l.t);P.lh=Math.sin(l.t*PI)*1.25;if(l.t>=1){P.leap=null;P.lh=0;S.bi++;plank.count=S.bi;for(const u of units)if(u.bo===S.bi)u.wk=1;sfx.thud(0);shake=1;vibe(40);S.php=Math.min(S.cap,S.php+20);if(S.bi===4){const nm=S.fn||'水軍の頭　波切庄左衛門';xChamp(nm,0,BZ[4]-3,62*lv3(.55,1,1.25),1);lord.bo=4;say(nm,'わしの船に、よくも乗りこんだな',2500)}else pts(`${S.bi}そう目に乗りこんだ`)}}
      else{const z=BZ[b];P.x=clamp(P.x,-2.1,2.1);P.z=clamp(P.z,z-4.8,b?BZ[0]+4.6:z+4.6);if(!n&&b<4&&S.nb0!==b){S.nb0=b;if(b){say('船を奪った！','先まで進んで「飛び移る」',1900);S.score+=600;sfx.cry(.24)}}if(b===4&&!lord&&!n){S.xw=(S.xw||0)+dt;if(S.xw>2.4)finish(true)}}
      for(const l of [units,mates])for(const u of l){if(u.dead){if(u.r&&!u.spl&&Math.abs(u.r.x)>2.7&&u.r.y<LVY+.6){u.spl=1;hiss('bandpass',900,300,.4,.5,.2,pan3(u.x));for(let i=0;i<14;i++)smoke.emit(u.r.x+rr(-.5,.5),LVY+.2,u.r.z+rr(-.5,.5),rr(-1.4,1.4),rr(2,5),rr(-1.4,1.4),.1,.3,.8,cW,.8,8)}continue}u.spl=0;if(u.hz>300||u.ox2)continue;u.x=clamp(u.x,-2.1,2.1);if(u.bo){if(!u.wk||u.gun)u.z=clamp(u.z,BZ[u.bo]-4.9,BZ[u.bo]+4.9);else u.z=clamp(u.z,BZ[u.bo]-4.9,BZ[0]+4)}else u.z=clamp(u.z,BZ[b]-4.9,BZ[0]+4.9)}}},
  machi:{sun:4,wx:4,w:'城下町の辻をすべて取り、敵の守りを破りました。',begin(){steeds.length=0;put1(0,-15);S.mk2=0;S.on=0;if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);keepM(14);mates.forEach((m,i)=>{if(m.rt||i>=14)return;m.ox3=((i%5)-2)*1.7;m.oz3=2+(i/5|0)*1.8;m.x=m.ox3;m.z=-12+m.oz3*.3});S.tp=Array.from({length:12},(_,i)=>({x:rr(-4,4),z:-40-i*8,v:rr(3,4.4),c:C$(['#7a6a52','#5b6a78','#8a5a4a','#6a7a58'][i%4]),gp:R()*6,s:rr(.82,1)}));say('城下町の戦い','四つの辻を取って、門へ進め',2800)},
    hud:()=>S.mk2<4?`城下町　辻 ${S.mk2}/4${S.on?`　残り${live2()}`:''}`:'門の前の大将を討て',far:()=>S.mk2<4?CRZ(S.mk2)-(S.on?17:3):-149,
    battle(dt){com2(dt);mates.forEach(m=>{if(m.rt||!m.oz3)return;m.hx=clamp(P.x+m.ox3,-4.6,4.6);m.hz=P.z+m.oz3-3});if((arT-=dt)<0){arT=rr(9,14);arrowRain(0)}din(dt,.8);for(const [a,b,c,d] of HB)if(((a*7+c)|0)%3===0&&R()<dt*5&&Math.abs(c-P.z)<70){fire.emit(rr(a,b),LVY+rr(3,4.6),rr(c,d),0,rr(1.4,2.6),0,rr(.8,1.6),-.4,rr(.5,.9),cF,.85);if(R()<.3)smoke.emit(rr(a,b),LVY+4.6,rr(c,d),0,2.4,0,1.4,1.8,5,cBk,.5,-.1,.3)}},
    flow(dt){for(const t of S.tp){t.z+=t.v*dt;t.gp+=dt*t.v*2}S.tp=S.tp.filter(t=>t.z<6);const k=S.mk2;if(k<4){const z=CRZ(k);if(!S.on&&P.z<z+12){S.on=1;const n=lv3(6,12,15)+k*2;for(let i=0;i<n;i++){const s=i%3;s===2?foeP(rr(-3,3),z-9-R()*5):foeP(s?rr(14.6,17.8):rr(-17.8,-14.6),z+rr(-1.6,1.6),{al:1})}for(let i=0;i<lv3(1,2,3);i++)foeP((i-1)*2.6,z-14,{gun:true,sword:false,t:rr(2,4),stop:z-14});feed('路地から敵が出てきた！');sfx.cry(.24)}else if(S.on&&!live2()){S.on=0;S.mk2++;S.score+=800;S.php=Math.min(100,S.php+40);S.cap=100;S.ya=S.maxYa;say(`辻を取った　${S.mk2}/4`,S.mk2<4?'次の辻へ進め':'大きな門の前へ',1900);sfx.taiko();sfx.cry(.28);if(S.mk2===4){const nm=S.fn||'町の守り　赤沢兵部';later(1500,()=>{if(mode==='play'){xChamp(nm,0,-142,64*lv3(.55,1,1.25),1.05);say(nm,'この門は通さぬ',2300);S.lb=1}})}}}else if(S.lb&&!lord){S.xw=(S.xw||0)+dt;if(S.xw>2.6)finish(true)}
      for(const u of units)if(!u.dead){if(u.al){const s=Math.sign(u.x);if(goTo(u,s*3.4,u.z+(CRZ(S.mk2)-u.z)*.02,4.6,dt)<.6||distP(u)<4)u.al=0}boxOut(u)}for(const m of mates)if(!m.dead&&m.hz<300)boxOut(m);boxOut(P);for(const u of units)if(u.r&&u.dead)boxOut(u.r)}},
  haya:{sun:0,wx:3,w:'大事な書状を、無事に届けました。',begin(){keepM(0);S.leg=0;S.tl=lv3(92,78,68);S.role='kiba';setBlade(true);hayaLeg();say('伝令の早駆け','左右によけ、低い柵は「跳ぶ」',2800)},hud:()=>`伝令　${Math.min(4,S.leg+1)}/4　あと${Math.max(0,Math.ceil(S.tl))}秒`,battle(){},far:()=>-190,flow:hayaStep},
  hime:{sun:4,wx:4,w:'篠姫を助け出し、味方の陣まで送り届けました。',begin(){keepM(34);put1(0,-14);S.hq=0;if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);for(let i=0,q=lv3(3,5,8);i<q;i++){const x=(i-(q-1)/2)*2.4,z=HZ+5+(i%2)*2;elite(x,z,{post:1,hold:true,line:z,extra:false,run:0,gh:1,hp:2})}ring.length=0;ring.push({kind:'ally',hime:1,x:0,z:HZ-1.6,yaw:0,side:1,ph:0,gp:0,run:0,c:cAl,t:1e9,kn:.4,vic:0});say('篠姫を助けろ','敵の陣屋に捕まっている。北へ進め',3000)},
    hud:()=>S.hq?`篠姫 ${Math.ceil(S.vh)}%　のこり${Math.round((1-(S.vp||0))*134)}m`:`篠姫まで ${Math.max(0,Math.round(Math.hypot(P.x,P.z-HZ)))}m`,battle(dt){if(S.hq)return vipB(dt);openB(dt,lv3(11,17,26),0);din(dt)},
    flow(dt){if(S.hq)return vipFlow(dt);if(Math.hypot(P.x,P.z-(HZ+.6))<3&&!P.dn){if(units.some(u=>u.gh&&!u.dead))return ptT<0&&pts('先に見張りを倒せ');S.hq=1;S.score+=1500;S.cap=S.php=100;ring.length=0;S.xt=0;S.vc=0;S.am=.06;const v=vip({hime:1,z0:HZ,z1:-14,sp:2.5,sword:true,yaw:0,nm:'篠姫'});v.z=v.pz=HZ;mates.filter(m=>!m.rt&&!m.vip).forEach((m,i)=>{if(i>=16)return away(m);m.ox3=(i%2?1:-1)*(2.4+(i>>2)*1.3);m.oz3=((i>>1)%4-1.5)*2.8});for(const u of units)if(!u.lord)rout(u);store.set('hime',1);say('篠姫','ありがとう。薙刀なら、わたしも使えます',3000);sfx.cry(.3);sfx.taiko()}}},
  kiba:{sun:2,wx:1,w:'馬上の一騎打ちに勝ちぬきました。',begin(){keepM(0);S.mel='yari';armed();S.jm=S.tn!=null?1:3;S.ji=0;S.jl=3;S.bombs=0;setBlade(true);ring.length=0;for(let i=0;i<40;i++){const s=i%2?1:-1;ring.push({kind:'ally',x:s*(7.5+(i%3)*.9),z:-40-i*2.1,yaw:-s*PI/2,side:1,ph:R()*6,gp:0,run:0,c:s>0?cAl:C$('#8b1a12'),t:rr(0,4),kn:0,vic:0,sword:i%3===0})}joNew()},hud:()=>`一騎打ち　${Math.min(S.jm,S.ji+1)}/${S.jm}　自分 ${'●'.repeat(Math.max(0,S.jl))}　相手 ${'●'.repeat(Math.max(0,S.ju?S.ju.jh:0))}`,battle(){},far:()=>-190,flow:joStep},
  tou:{sun:4,wx:1,w:'百段の塔を登りきりました！',begin(){steeds.length=0;keepM(0);put1(0,TC[1]+7);S.fl2=TF;S.t0=TF;S.bombs=2;S.maxBomb=2;if(!P.blade&&S.role!=='teppo'&&S.role!=='yumi')setBlade(true);touFl();say(TF>1?`${TF}段目から`:'百段の塔','敵を倒して、上へ登れ',2400)},hud:()=>`塔　${S.fl2}段目 / 100　最高${TB()}段`,far:()=>TC[1]-10.4,battle(dt){com2(dt)},
    flow(dt){for(const q of [P,...units]){if(q.dead)continue;q.x=clamp(q.x,-10.2,10.2);q.z=clamp(q.z,TC[1]-10.2,TC[1]+10.2)}for(const u of units)if(u.r){u.r.x=clamp(u.r.x,-10.3,10.3);u.r.z=clamp(u.r.z,TC[1]-10.3,TC[1]+10.3)}if(live2(u=>!u.lord)||lord&&!lord.dead)return;if(lord)return;if((S.tw+=dt)<1.15)return;const f=S.fl2;if(f>TB())store.set('tou',f);S.score+=100+f*12;if(f%10===0){car.g+=20+f;store.set('car',car);feed(`${f}段目を越えた。小判${20+f}枚`)}if(f>=100)return finish(true);S.fl2++;black();touFl()}},
  kan:{sun:3,wx:1,w:'合戦を最後まで見物しました。',begin(){S.kan=1;S.pl=0;steeds.length=0;P.ride=null;P.out=true;P.x=0;P.z=-52;kanCap.a=kanCap.f=1;kanA=0;K.x=16;K.z=-34;K.y=gy(16,-34)+6;K.fov=innerWidth<innerHeight?68:55;P.yaw=.55;P.pitch=-.18;$('aid').hidden=true;for(let i=0;i<26;i++)spawnExtra();say('合戦を見る','左の丸で動き、画面をなぞって向きを変える',2800)},hud:()=>`観戦　${Math.floor(S.xt/60)}分${String(Math.floor(S.xt%60)).padStart(2,'0')}秒`,battle(dt){S.front=clamp(-52+(S.mor-50)*-.5,-80,-26);for(const m of mates){m.hx=clamp(m.ox*1.2,-40,40);m.hz=S.front-(m.nf?3:0)+m.oy}dt0=dt;stepCos(dt);if((exT-=dt)<0){exT=rr(.3,.7);if(units.filter(u=>u.extra&&!u.dead&&!u.d2).length<54)spawnExtra()}if((S.cvT=(S.cvT??14)-dt)<0){S.cvT=rr(16,24);xCav(6)}if((arT-=dt)<0){arT=rr(7,11);arrowRain(0)}if((oaT-=dt)<0){oaT=rr(7,11);arrowRain(1)}din(dt,1.3);for(const u of units)if(!u.dead&&u.z>S.front+34)u.gone=1},flow(){}},
  tsuku:{sun:3,get wx(){return TS.wx},w:'自分で作った戦に勝ちました。',begin(){put1(0,-14);if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);keepM(TS.al);for(let i=0;i<14;i++)spawnE2();say('自分で作った戦',`${TS.go}人倒せ`,2600)},hud:()=>S.xb?'最後の大将を討て':`自作の戦　あと${Math.max(0,TS.go-S.kills)}人`,
    battle(dt){const c=[16,34,52,66][TS.n];S.gtT=TS.ty==='tep'?Math.min(S.gtT,14):TS.ty==='mix'?S.gtT:60;const o=spawnExtra;army(dt,CZ+30);for(const u of units)if(!u.dead&&!u.lord&&!u.hold&&u.z>P.z+36)u.gone=1;common(dt);stepCos(dt);stepMsg(dt);if(S.st==='adv'&&(S.stT-=dt)<0)S.st='hold';if((exT-=dt)<0){exT=rr(.3,.75);if(units.filter(u=>u.extra&&!u.dead&&!u.d2).length<c)spawnE2()}if((TS.ty==='uma'||TS.ty==='mix')&&(S.cvT=(S.cvT??12)-dt)<0){S.cvT=TS.ty==='uma'?rr(8,11):rr(18,24);xCav(TS.ty==='uma'?6:4)}if((arT-=dt)<0){arT=rr(9,13);arrowRain(0)}if((oaT-=dt)<0){oaT=rr(9,13);arrowRain(1)}din(dt)},
    flow(dt){if(!S.xb){if(S.kills>=TS.go){if(TS.bo==='no'){allRout();return finish(true)}if(!lord){S.xb=1;xChamp(TS.bo,clamp(P.x+rr(-6,6),-34,34),Math.max(CZ+14,P.z-22),38*lv3(.6,1,1.3),1.05);say(TS.bo,'わしが相手だ',2400)}}}else if(!lord){S.xw=(S.xw||0)+dt;if(S.xw>2.6)finish(true)}}},
  yado:{sun:2,wx:6,w:'よく食べ、よく休みました。',tw:'夜が明けた',rows:[],begin(){steeds.length=0;keepM(0);put1(0,-14.2);S.y={n:0,ate:0};setBlade(false);setBow(false);ring.length=0;for(const [nm,x,z,ln] of YN)ring.push({kind:'ally',nm,ln,x,z,yaw:Math.atan2((YF.reduce((a,b)=>Math.hypot(a[0]-x,a[1]-z)<Math.hypot(b[0]-x,b[1]-z)?a:b))[0]-x,(YF.reduce((a,b)=>Math.hypot(a[0]-x,a[1]-z)<Math.hypot(b[0]-x,b[1]-z)?a:b))[1]-z),side:1,ph:R()*6,gp:0,run:0,c:cAl,t:1e9,kn:1,vic:0,sword:true,umb:1});RETS.slice(0,carLv()).forEach((nm,i)=>ring.push({kind:'ally',nm,ln:['「明日も、あなたのとなりで戦います」',['「うまい飯があれば、どこまでもついていきます」','「家来になって、よかったです」','「次は、もっと手柄を立てます」'][i%3]],x:-3.6+i*1.1,z:-24.6-(i%2)*.6,yaw:0,side:1,ph:R()*6,gp:0,run:0,c:C$('#1f7a62'),t:1e9,kn:1,vic:0,sword:true,umb:1}));if(store.get('hime'))ring.push({kind:'ally',hime:1,nm:'篠姫',ln:['「あのときは、ありがとうございました」','「けがをした人の手当てを、手伝っているのです」'],x:3.4,z:-33.6,yaw:.3,side:1,ph:0,gp:0,run:0,c:cAl,t:1e9,kn:0,vic:0});for(let i=0;i<9;i++){const a=i/9*6.3;ring.push({kind:'ally',x:Math.cos(a)*17,z:-31+Math.sin(a)*12,yaw:R()*6,side:1,ph:R()*6,gp:0,run:0,c:cAl,t:1e9,kn:0,vic:0,gun:i%2,aim:0,sword:!(i%2)})}say('夜の陣地','話す、飯をたく、眠る。どれも自由',3000)},
    hud:()=>`夜の陣地　話した ${S.y.n}人　飯 ${S.y.ate?'食べた':'まだ'}`,battle(){},far:()=>-46,flow(dt){P.x=clamp(P.x,-17,17);P.z=clamp(P.z,-45,-13);for(const a of ring){const d=Math.hypot(P.x-a.x,P.z-a.z);if(d<.8){P.x+=(P.x-a.x)/(d||1)*(.8-d);P.z+=(P.z-a.z)/(d||1)*(.8-d)}}for(const [x,z] of [...YF,YK]){const d=Math.hypot(P.x-x,P.z-z);if(d<1.1){P.x+=(P.x-x)/(d||1)*(1.1-d);P.z+=(P.z-z)/(d||1)*(1.1-d)}}
      for(const [x,z] of YF){if(R()<dt*26)fire.emit(x+rr(-.25,.25),LVY+.25,z+rr(-.25,.25),0,1.7,0,.5,-.2,.6,R()<.5?cF:cF2,.85);if(R()<dt*2)smoke.emit(x,LVY+1.2,z,0,1.2,0,.4,.8,3,cS,.2)}if(S.y.ck)cookStep(dt);
      const y=S.y,a=talkNear(),b=$('bN'),t=y.ck?'':y.tk?'次へ':a?a.nm+'と話す':Math.hypot(P.x-YK[0],P.z-YK[1])<2.8&&!y.ate?'飯をたく':Math.hypot(P.x-YS[0],P.z-YS[1])<3.4?'眠って朝を待つ':'';if(b.t!==t){b.t=t;b.hidden=!t;b.textContent=t}const e=$('tk1'),v=y.tk?y.tk.a.nm+'|'+y.tk.i:'';if(e.v!==v){e.v=v;e.hidden=!v;if(v){e.firstElementChild.textContent=y.tk.a.nm;e.lastElementChild.textContent=y.tk.a.ln[y.tk.i]}}if(y.tk&&!(a===y.tk.a))y.tk=null;if(y.tk)turn(y.tk.a,Math.atan2(P.x-y.tk.a.x,P.z-y.tk.a.z),dt*.4)}},
});
X2.fune.rows=X2.machi.rows=['lv','role','mel','gun','item','man'];X2.haya.rows=X2.kiba.rows=['lv','sea'];X2.tou.rows=['lv','role','mel','gun','item','man'];X2.kan.rows=['sea'];X2.tou.xr=()=>{const b=TB(),o=[[1,'1段目','はじめから登る']];for(let i=11;i<=Math.min(91,b+1);i+=10)o.push([i,i+'段目','ここまで登った続きから']);if(!o.some(q=>q[0]===TF))TF=1;return[{k:'tf',h:'始める段',o,v:TF,set:v=>TF=v}]};X2.tsuku.xr=TSR;
KB.aki=['fune','毛利の軍'];KB.sagami=['machi','北条の軍'];KB.satsuma=['hata','島津の軍'];
/* ----- 毎こま ----- */
function step3x(dt){if(!S)return;if(S_('yado')&&ntOn){nL[0].position.set(0,LVY+1.9,-22);nL[0].intensity=30*(.85+Math.sin(T*11)*.08);if(nL[1]){nL[1].position.set(YK[0]+1,LVY+1.7,-28);nL[1].intensity=22}}if(P.ride&&!P.ride.cs){P.ride.cs=1;if(!S.day&&!S.gen&&!S.tut&&P.ride.hp<50)P.ride.hp+=(CS.uma||0)+lct('maki')}if(mode!=='play'||S.gen||S.tut)return;aidStep(dt);fakeStep(dt);if(P.car){P.wvx*=.97;P.vz*=.97}
  const b=$('bT'),on=P.out&&!S.kan&&!P.tsu&&!S_('yado','kiba','haya','mato','yabu')&&(!!P.ride||units.some(u=>!u.dead&&!u.flee&&!u.sur&&u.kind==='foot'&&distP(u)<6));if(b.hidden===on)b.hidden=!on;if(on)seth(b,P.ride?(P.rshW>0?'大突撃<br>'+Math.ceil(P.rshW):'大<br>突撃'):P.sp>1.7?'体<br>当たり':'足<br>ばらい');if(S.fed===1&&S.xt!==0){S.fed=2;FD.n=0;store.set('fed',FD);feed('よく食べた。きょうは傷が浅い')}}
function draw3x(){if(mode==='photo'&&!S.kan&&!P.air&&!S.gen){me.gsd=false;me.x=P.x;me.z=P.z;me.yaw=phB.yaw+PI;me.gp=0;me.run=0;me.sw=0;me.gd=0;me.hop=P.ride?.85:0;drawUnit(me);me.hop=0}if(!S||mode==='title'||mode==='how')return;drawFake();for(const a of mates)if(a.wnd&&a.r&&a!==P.car&&a.dead>.8){J(M2,null,a.r.x,a.r.y+1+Math.sin(T*3)*.08,a.r.z,0,T*2);put('wm',M2,cHelp)}if(S.obs&&S_('haya'))for(const o of S.obs){J(M2,null,o.lo?0:o.x,gy(o.lo?0:o.x,o.z),o.z);put(o.lo?'b_lo':'b_hi',M2,cWh)}if(S.tp&&S_('machi'))for(const t of S.tp){J(M4,null,t.x,gy(t.x,t.z)+.78*t.s,t.z,.16,0);M4.scale(SC.set(t.s,t.s,t.s));lowPut(M4,t.c,t.gp,.8,-1.2,.001,0,0)}if(S_('kiba')&&S.ju&&!S.ju.dead&&S.yw<=0&&S.lv!==2){const g=P.z-S.ju.z;if(g>4&&g<11.5){J(M2,null,S.ju.x,gy(0,S.ju.z)+3.5,S.ju.z,0,T*5);put('wm',M2,Math.abs(g-7)<2.2?cHelp:cWh)}}}
/* ----- ボタンのつなぎ ----- */
function ui3x(){const on=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){initAudio();f(b)}},pd=(id,f)=>$(id).addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();f()});
  tap('csb',()=>{cTab='shiro';castle()});tap('gdb',guide2);on('ctb',b=>{cTab=b.dataset.t;castle()});on('cl',b=>{const d=b.dataset;if(d.b){const c=blC(d.b);if(car.g<c)return;car.g-=c;CS[d.b]=(CS[d.b]||0)+1;store.set('car',car);store.set('castle',CS);sfx.wood(0);setTimeout(()=>sfx.taiko(),200);if(BL.every(q=>(CS[q[0]]||0)>=q[3]))ach0('shiro');castle()}else if(d.n!=null){const k=Object.keys(LUS);LU[d.n]=k[(k.indexOf(luse(+d.n))+1)%k.length];store.set('lands',LU);sfx.click();castle()}else if(d.h){hmOn=hmOn?0:1;store.set('himeOn',hmOn);sfx.click();castle()}else if(d.q!=null){const l=NMS.filter(n=>!RETS.includes(n));RDN[d.q]=l[R()*l.length|0];store.set('rnames',RDN);rnIn();$('rn'+d.q).value=RETS[d.q]}});
  $('cl').addEventListener('input',e=>{const i=e.target.dataset.r;if(i==null)return;RDN[i]=e.target.value;store.set('rnames',RDN);rnIn()});$('cl').addEventListener('change',e=>{const i=e.target.dataset.r;if(i!=null)e.target.value=RETS[i]});
  tap('jnb',jin);tap('jb1',()=>{show('how')});tap('jb0',()=>{JI=null;store.del('jin');jinUi()});on('js',b=>{jSel=+b.dataset.i;jinUi()});on('jg',b=>{JI=(JI||JD).map(q=>[...q]);JI[jSel]=[+b.dataset.l,+b.dataset.d];store.set('jin',JI);sfx.click();jSel=(jSel+1)%3;jinUi()});
  tap('phb',phoIn);tap('ph0',phoShot);tap('ph1',()=>{phF=(phF+1)%PHF.length;phoUi()});tap('ph2',phoOut);tap('phx',()=>$('phr').hidden=true);for(const [id,v] of [['phu',1],['phd',-1],['kau',1],['kad',-1]]){pd(id,()=>K.up=v);for(const q of ['pointerup','pointercancel','pointerleave'])$(id).addEventListener(q,()=>K.up=0)}$('phz').oninput=e=>K.fov=95-e.target.value;$('phs').onclick=async()=>{const a=document.createElement('a');a.href=phU;a.download='nagashino-photo.jpg';a.click()};
  tap('kaf',()=>kanAdd(0));tap('kae',()=>kanAdd(1));tap('kac',()=>{kanA=kanA?0:1;$('kac').textContent=kanA?'自分で動かす':'自動カメラ'});tap('kaq',()=>finish(true));
  tap('lyb',lay);tap('lyp',()=>laySet(lyS,q=>q[2]+=.1));tap('lym',()=>laySet(lyS,q=>q[2]-=.1));tap('ly0',()=>{delete LY[lyK()];store.set('lay2',LY);layIn()});tap('lyx',layOut);
  pd('bT',taiju);pd('ai1',()=>P.car?carEnd(0):aidGo());pd('ai2',carGo);pd('bN',talk);pd('mb2',()=>{if(S&&S.y&&S.y.ck)S.y.ck.on=1});for(const q of ['pointerup','pointercancel','pointerleave'])$('mb2').addEventListener(q,()=>{if(S&&S.y&&S.y.ck)S.y.ck.on=0});
  addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(mode!=='play'||e.repeat||e.target.tagName==='INPUT')return;if(k==='e'){S_('yado')?talk():taiju()}if(k==='z')P.car?carEnd(0):aidGo();if(k==='v')carGo();if(k==='0')fakeFlag()});rnIn();layIn()}

/* ===================================================================
   手ごたえと仲間：大突撃、一斉撃ちの演出、矢の打ち落とし、槍を奪う、踏みとどまる、ひるむ敵、
   敵の作戦、法螺貝の敵、篠姫の仲間入り、家来の進化、陣取り盤、成績表
   =================================================================== */
const OPEN4=()=>S&&!S.gen&&!S.tut&&!S.tk&&!S.day&&(S.kind==='main'||S.kind==='boss'||S.kind==='night'||S_('nohe','endl','tsuku','rear','sen','dai','seki','osa')||S.xm==='hime'&&!S.hq);
/* ----- 馬の大突撃 ----- */
function rush(){if(S_('yabu','kiba','haya')||P.rsh>0)return;if(P.rshW>0)return pts('馬が息を整えている　'+Math.ceil(P.rshW));P.rsh=4.6;P.rshW=24;ahGo();P.rshN=0;P.rv=15;P.loud=T;say('大突撃！','騎馬隊の先頭に立て',1100);sfx.neigh(0);sfx.cry(.26);vibe(80)}
function rushStep(dt){P.rshW=Math.max(0,(P.rshW||0)-dt);if(!(P.rsh>0))return;if(!P.ride){P.rsh=0;return}P.rsh-=dt;P.rv=Math.max(P.rv,14.5);const h=P.ride,s=Math.sin(h.yaw),c=Math.cos(h.yaw);if(!calm)shake=Math.max(shake,.42);if(R()<dt*40)smoke.emit(P.x+rr(-1,1),gy(P.x,P.z)+.2,P.z,-s*3,rr(1,3),-c*3,.6,2.2,1.1,cD,.4);
  for(const u of units){if(u.dead||u.sur||u.tgt||u.rsh>T)continue;const dx=u.x-P.x,dz=u.z-P.z,d=Math.hypot(dx,dz);if(d>2.7||dx*s+dz*c<-.6)continue;u.rsh=T+1.2;const sd=dx*c-dz*s>0?1:-1;if(u.lord){wake(u);u.hp-=2.5;u.stun=1.6;u.x+=c*sd*1.4;u.z-=s*sd*1.4;sfx.clang(0,1);P.rv=8;P.rsh=Math.min(P.rsh,.3);pts('大将に馬をぶつけた');if(u.hp<=0)lordDead(u);continue}if(u.elite||u.boss){u.hp-=3;u.stun=1.6;if(u.hp>0){sfx.thud(0);continue}}
    u.byP=1;u.hp=0;kill(u,s*1.6+c*sd*1.5,c*1.6-s*sd*1.5,2);if(u.r)u.r.vy+=rr(1.5,3.5);P.rshN++;S.kills++;S.score+=100;S.rk=(S.rk||0)+1;S.gauge=Math.min(CONFIG.volleyKills,S.gauge+1);sfx.thud(rr(-.4,.4));shake=Math.max(shake,.8);vibe(25)}
  if(P.rsh<=0){if(P.rshN>=2){say(`${P.rshN}人を吹き飛ばした！`,'',1500);morale(P.rshN)}if(P.rshN>=8)ach('rush');P.rsh=0}}
/* ----- 一斉撃ちを横から見る ----- */
let enS=store.get('en',1);function volCut(){if(!enS||calm||S.gen||P.out||CM||!showAl()||P.dn)return;P.vc={t:0,s:R()<.5?-1:1};document.body.classList.add('cine')}
function vcStep(dt){const v=P.vc;if(!v)return;const o=v.t;v.t+=dt*(slow>0?3.3:1);if(o<.42&&v.t>=.42)slow=Math.max(slow,.5);if(v.t>2.4||mode!=='play'){P.vc=null;if(!CM)document.body.classList.remove('cine')}}
function vcCam(asp){const v=P.vc,k=v.t/2.4,s=v.s,by=gy(0,FZ+.9);cam.position.set(s*mix(11.5,7.5,k),by+mix(2.3,1.75,k),FZ-mix(3.4,2.6,k));cam.lookAt(-s*3,by+1.05,FZ+.5);cam.fov=asp<1?58:42;rig.visible=false}
/* ----- 矢を刀で打ち落とす ----- */
const aimA=[];function aimShot(){const l=units.filter(u=>!u.dead&&!u.flee&&!u.lord&&!u.sur&&u.kind==='foot'&&distP(u)>13&&distP(u)<42&&Math.abs(angP(u))<.6),u=l[R()*l.length|0];if(!u)return false;const t=1.25,y=gy(u.x,u.z)+1.5,ty=gy(P.x,P.z)+1.35;aimA.push({x:u.x,y,z:u.z,vx:(P.x-u.x)/t,vz:(P.z-u.z)/t,vy:(ty-y)/t+4.9*t,t:0});sfx.bow();pts('矢だ！　斬り落とせ');return true}
function cutA(a){sfx.clang(0,.8);sparks(a.x,a.y,a.z,16);smoke.emit(a.x,a.y,a.z,rr(-1,1),1.5,rr(-1,1),.05,.2,.6,cWd,.8,8);vibe(30);S.score+=120;S.ac=(S.ac||0)+1;if(S.ac>=5)ach('yadome');pts('矢を打ち落とした！　+120')}
function aimStep(dt){if(OPEN4()&&!P.dis&&P.out&&!P.dn&&!P.ride&&!P.tsu&&!P.car){S.amT=(S.amT??rr(9,14))-dt;if(S.amT<0)S.amT=aimShot()?rr(S.hard?8:11,17):2}const cut=P.blade&&(P.sl>.2||P.guard&&T-P.gt<.5);
  for(let i=aimA.length-1;i>=0;i--){const a=aimA[i];a.t+=dt;a.vy-=9.8*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;const d=Math.hypot(a.x-P.x,a.z-P.z),h=a.y-gy(P.x,P.z);if(cut&&d<2.7&&h<2.8){cutA(a);aimA.splice(i,1);continue}if(d<.55&&h<2){aimA.splice(i,1);if(P.guard&&P.blade&&S.item==='tate'){sfx.wood(0);pts('盾で矢を防いだ')}else{hurt(13);pts('矢が当たった')}continue}if(a.y<gy(a.x,a.z)+.1||a.t>3)aimA.splice(i,1)}
  if(cut&&P.out)for(const a of arrows)if(!a.own&&!a.on&&Math.hypot(a.x-P.x,a.z-P.z)<1.7&&a.y<gy(P.x,P.z)+3){a.on=1;a.t=99;cutA(a)}}
/* ----- 敵の槍をつかんで奪い、投げる ----- */
function ubaS(u,just){if(S.gen||S.tut||S.pl&&0||u.lord||u.sword||u.gun||u.nw||u.kind!=='foot'||u.sh>0||(P.spr||0)>=2||R()>(just?.8:.16))return;P.spr=(P.spr||0)+1;u.nw=1;u.co=null;u.stun=1.5;later(1500,()=>{if(!u.dead&&!u.lord&&mode==='play')rout(u)});sfx.wood(0);sfx.clang(0,.6);S.score+=100;pts('槍をつかんで奪った！');ach('ubau');if(!P.sprS){P.sprS=1;feed('奪った槍は「槍を投げる」で投げられる')}}
function throwS(){if(!(P.spr>0)&&thOn())return throw8();if(!(P.spr>0)||mode!=='play'||P.dn||P.tsu||P.car||CM||P.vault)return;P.spr--;P.loud=T;sfx.yell&&sfx.yell(0,.5,0);sfx.slash();P.kick=.4;cam.updateMatrixWorld(true);cam.getWorldDirection(dir);const v=30,d=Math.min(P.fd||14,34);dir.y+=4.9*d/(v*v);dir.normalize();V.set(.2,.02,-.6).applyQuaternion(cam.quaternion).add(cam.position);bolts.push({x:V.x,y:V.y,z:V.z,vx:dir.x*v,vy:dir.y*v,vz:dir.z*v,pw:1,d:0,sp:1})}
/* ----- 一つの戦で一度だけ、踏みとどまる ----- */
function stand(){if(S.stn||S.tut||S.gen||S.day||S_('kiba','haya','mato','yabu'))return false;S.stn=1;S.cap=Math.max(S.cap,60);S.php=38;P.inv=T+1.8;P.bd=0;slow=Math.max(slow,.7);wht=.5;shake=1;vibe(150);sfx.taiko();sfx.yell&&sfx.yell(0,.8,0);say('まだだ！','一度だけ、踏みとどまった',1900);for(const u of units)if(!u.dead&&!u.lord&&u.kind==='foot'&&distP(u)<4.5){const d=distP(u)||1;shove(u,(u.x-P.x)/d,(u.z-P.z)/d,.6,4);u.stun=1.3}return true}
/* ----- 敵がひるんで武器を捨てる ----- */
function scare(u){if(S.gen||S.tut||S.tk||!P.out)return;const big=u.boss||u.cap||u.elite;if(!big&&combo%4)return;let n=0;for(const e of units){if(n>=(big?5:3))break;if(e.dead||e===u||e.lord||e.elite||e.ks||e.big||e.tai||e.boss||e.flee||e.sur||e.kind!=='foot'||e.jo||e.tkg||e.dummy||e.bo&&!e.wk||distP(e)>8.5||R()>(big?.6:.42))continue;n++;e.nw=1;e.gun=e.bow=false;e.co=null;e.tc=null;litter(e.x,e.z,e.c);sfx.wood(pan3(e.x));if(R()<.5){e.sck=1;e.sur=1;e.sT=0;e.tg=null}else{e.post=0;e.hold=false;if(S.pl){e.sck=1;e.sur=1;e.sT=0;e.tg=null}else if(rout(e))e.feint=false}}if(n){feed('敵がひるんで武器を捨てた');morale(n);S.sc=(S.sc||0)+n;if(S.sc>=10)ach('hirumu')}}
/* ----- 敵の作戦：囲む・待つ・引く・回りこむ ----- */
function tacStep(dt){if(!OPEN4()||P.dis||lord&&!lord.dead&&S.kind==='boss'&&S.camp)return;S.tcT=(S.tcT??rr(17,25))-dt;if(S.tcT>0)return;S.tcT=lv3(34,26,20)*rr(.85,1.2);const l=units.filter(u=>!u.dead&&u.kind==='foot'&&!u.flee&&!u.sur&&!u.lord&&!u.co&&!u.post&&!u.inn&&u.cl==null&&!u.wp&&!u.nw&&!u.tc&&!u.kai&&!u.sh&&distP(u)<46);
  if(!P.out){if(R()<.5||l.length<5){flank();return feed('敵の作戦：回りこみ')}return tacWait(l)}if(l.length<4){S.tcT=6;return}const k=P.ride?'m':S.mor<42?R()<.75?'k':'m':S.mor>64?R()<.6?'h':'m':['k','m','h','k'][R()*4|0];
  if(k==='k'){const q=l.sort((a,b)=>distP(a)-distP(b)).slice(0,lv3(5,8,11)),a0=R()*6.3;q.forEach((u,i)=>{u.tc={k:'k',a:a0+i/q.length*PI*2,t:T+6.5}});say('敵が囲みに来る！','輪ができる前に、すき間から抜けろ',2100);sfx.horn()}else if(k==='m')tacWait(l);else{let n=0;for(const u of l){if(n>=9)break;if(distP(u)<30&&rout(u)){u.feint=true;n++}}if(n){feed('敵が急に引いていく。わなかもしれない');sfx.horn()}}}
function tacWait(l){const q=l.filter(u=>P.out?distP(u)>5:u.z<-14).slice(0,14);if(q.length<4)return;for(const u of q)u.tc={k:'m',t:T+4.6};feed('敵が足を止めた。力をためている');later(4600,()=>{if(mode!=='play'||!q.some(u=>!u.dead&&!u.flee))return;say('いっせいに来るぞ！','',1300);sfx.cry(.26);sfx.taiko();for(const u of q)if(!u.dead&&!u.elite)u.v=Math.min(6.4,u.v*1.22)})}
function tcMove(u,dt){const c=u.tc;anim(u,dt);u.t-=dt;if(T>c.t||u.stun>0||u.stg>0||P.dn){u.tc=null;if(c.k==='k'){u.tg=P;u.q=1.2}return}if(c.k==='m'){u.run*=1-Math.min(1,dt*8);turn(u,Math.atan2(P.x-u.x,P.z-u.z),dt);if(distP(u)<3.4)u.tc=null;return}const x=P.x+Math.sin(c.a)*6.2,z=P.z+Math.cos(c.a)*6.2,d=Math.hypot(x-u.x,z-u.z);if(d>.6)goTo(u,x,Math.min(z,FZ-1.4),d>5?5.6:4,dt);else{u.run*=1-Math.min(1,dt*8);turn(u,Math.atan2(P.x-u.x,P.z-u.z),dt);if(T>c.t-2.2&&R()<dt*.8)u.tc=null}}
/* ----- 法螺貝を吹く敵：倒すまで援軍を呼び続ける ----- */
part('kg',merge([at(loft([[0,0,-.02,.012,.012],[0,0,.08,.03,.03],[.01,.01,.17,.07,.06],[.02,.03,.25,.1,.075],[.03,.05,.31,.05,.04]],10),'#efe2c8'),at(To(.05,.01,PI*2,5,12),'#c23a24',.01,.01,.14)]),mFix,3);
function kaiStep(dt){if(!OPEN4())return;const k=units.find(u=>u.kai&&!u.dead);if(!k){const d=units.find(u=>u.kai&&u.dead&&!u.kd);if(d){d.kd=1;S.score+=400;morale(6);feed('法螺貝を止めた！　+400');ach('kai');S.kaT=rr(45,70)}S.kaT=(S.kaT??rr(26,40))-dt;if(S.kaT<0&&!(S.camp||lord&&!lord.dead)){S.kaT=rr(45,70);const x=clamp(P.x+rr(-14,14),-32,32),z=P.out?Math.max(CZ+20,P.z-rr(25,33)):-rr(40,50);if(P.out&&P.z<CZ+48)return;const u=spawn('foot',x,z,{extra:true,x0:x,hp:3,max:3});Object.assign(u,{kai:1,kt:7.5,kn2:0,gun:false,sword:true,cap:1,post:1,hold:true,line:z,tx:x,run:0,dp:-99});feed('法螺貝を持つ敵がいる。先に倒せ')}return}
  if(k.gone)return;if(P.out&&distP(k)>58||k.z>P.z+20&&P.out){k.gone=1;return}if((k.kt-=dt)<0){if(k.kn2>=3){k.kt=99;k.hold=false;k.post=0;return}k.kn2++;k.kt=14;k.bl=T+1.6;sfx.horn();if(P.out)company(clamp(k.x+rr(-9,9),-34,34),k.z-22,k.z+6);else for(let i=0;i<lv3(3,5,7);i++)spawnExtra();say('敵の援軍が来る！','赤いしるしの、法螺貝の敵を倒せ',2100)}}
/* ----- 篠姫を仲間にする・家来の進化 ----- */
let hmOn=store.get('himeOn',1);const RX=store.get('rx',[]),RKN=['足軽','組頭','侍','武将'],RKC=['#1f7a62','#1f7a62','#27508a','#a87a24'],RKV=[8,30,80],rxR=i=>RKV.filter(n=>(RX[i]||0)>=n).length;ROF.push([3.3,2.2]);
function rkSet(a){const k=a.rk=rxR(a.ri);a.c=C$(RKC[k]);a.kab=k>=1;a.jin=k>=2;a.cap=k>=3?1:0;a.sword=k>=2?true:a.sword;if(k)a.rh=4+(CS.dojo||0)+k*2}
function ret4(){for(const a of mates)if(a.rt&&!a.umb&&!a.vip&&!a.hime&&a.name!==RVN){a.ri=a.k;rkSet(a)}if(hmOn&&store.get('hime')&&!S.shi&&!S_('hime','cart','goei','ro','sana','mato','yabu','kiba','haya','kan','yado','tou','duel')&&!S.gen&&!S.tut&&!S.day)mates.push({kind:'mate',rt:1,hime:1,name:'篠姫',k:7,nf:1,ox:3.3,oz:-4.8,oy:0,hx:0,hz:0,x:3.3,z:-5,yaw:PI,side:1,ph:0,gp:0,run:0,c:cAl,t:R(),sword:true,rh:8})}
function rxUp(a){if(a.ri==null)return;const o=rxR(a.ri);RX[a.ri]=(RX[a.ri]||0)+1;store.set('rx',RX);if(rxR(a.ri)>o){rkSet(a);say(`${a.name}が${RKN[a.rk]}になった！`,'前より強く、倒れにくくなった',2300);sfx.taiko();if(a.rk>=3)ach('busho')}}
const reN=a=>a.hime||a.name===RVN?a.name:'家来の'+a.name;
function himeStep(dt){const h=mates.find(a=>a.hime);if(!h||h.dead||mode!=='play'||P.dn)return;S.hmT=(S.hmT||0)-dt;if(S.hmT<0&&S.php<55&&distP(h)<11){S.hmT=24;S.cap=Math.min(100,S.cap+20);S.php=Math.min(S.cap,S.php+32);P.wA=P.wL=0;h.vic=.8;feed('篠姫が手当てしてくれた');tone2(880,2.2,.09,0);tone2(1174,1.8,.05,0)}}
/* ----- 毎こま ----- */
function step4x(dt){if(!S||mode!=='play')return;vcStep(dt);if(S.gen||S.tut)return;S.tt=(S.tt||0)+dt;rushStep(dt);aimStep(dt);tacStep(dt);kaiStep(dt);himeStep(dt);const b=$('bQ'),on=(P.spr>0||thOn())&&!P.tsu&&!P.car&&!S_('kiba','haya','yabu','mato','kan','yado');if(b.hidden===on)b.hidden=!on;if(on)seth(b,P.spr>0?'槍を<br>投げる'+(P.spr>1?' '+P.spr:''):S.item==='shuri'?'手裏剣<br>'+S.thN:'石を<br>投げる')}
function draw4x(){if(!S||mode==='title'||mode==='how')return;for(const a of aimA){J(M2,null,a.x,a.y,a.z,-Math.atan2(a.vy,Math.hypot(a.vx,a.vz)),Math.atan2(a.vx,a.vz));M2.scale(SC.set(1.5,1.5,1.3));put('ar',M2,cWh);J(M2,null,a.x,a.y,a.z,0,T*6);M2.scale(SC.set(.55,.55,.55));put('wm',M2,cF)}const k=units.find(u=>u.kai&&!u.dead);if(k){J(M2,null,k.x,gy(k.x,k.z)+3.1+Math.sin(T*3)*.1,k.z,0,T*2);M2.scale(SC.set(1.7,1.7,1.7));put('wm',M2,C$('#ff3a20'));J(M4,null,k.x,gy(k.x,k.z)+.9,k.z,0,k.yaw);J(M2,M4,-.03,k.bl>T?.6:.3,.16,k.bl>T?-.35:.3);put('kg',M2,cWh)}if(P.vc){me.gsd=false;me.x=P.x;me.z=P.z;me.yaw=PI;me.gp=me.run=me.sw=me.gd=0;drawUnit(me)}}
function reset4(){aimA.length=0;P.rsh=P.rshW=P.spr=P.sprS=0;P.vc=null;P.inv=0;$('bQ').hidden=true}
/* ===== 陣取り盤：将棋のように、駒を一つずつ動かす ===== */
const BW=6,BH=8,PN={s:['将','大将','まわりの8マスへ1つ動く。取られると負け'],u:['馬','騎馬','縦と横に3マスまで走る。森と川に入ると止まる。槍を正面からは取れない'],y:['槍','槍隊','前・横・後ろ・ななめ前へ1つ動く。正面から来る騎馬に強い'],g:['銃','鉄砲隊','1つ動くか、まっすぐ3マスまで撃つ。撃つと次の番は弾込め。森の中には当たらない']},PV={s:900,u:5.2,y:3,g:5};
let BA=store.get('ban',null),bSel=-1,bLv=store.get('banLv',1),bBusy=0,bHist=[],bMsg='';
function banNew(){const b=Array(BW*BH).fill(null),r7=['g','u','y','s','u','g'],r6=['y','y','g','y','y','y'];for(let x=0;x<BW;x++){b[7*BW+x]={o:0,t:r7[x],l:0};b[6*BW+x]={o:0,t:r6[x],l:0};b[BW-1-x]={o:1,t:r7[x],l:0};b[BW+BW-1-x]={o:1,t:r6[x],l:0}}const g=Array(BW*BH).fill(0),L=[];for(let y=2;y<4;y++)for(let x=0;x<BW;x++)L.push(y*BW+x);L.sort(()=>R()-.5);const M=i=>BW*BH-1-i;for(const i of L.slice(0,3)){g[i]=g[M(i)]=1}for(const i of L.slice(3,5)){g[i]=g[M(i)]=2}BA={b,g,n:0,w:null,last:null};bSel=-1;bHist=[];bMsg='自分の駒（白）を押してください。';banSave()}
const banSave=()=>store.set('ban',BA);
function banMv(b,g,o){const M=[],f=o?1:-1;for(let i=0;i<b.length;i++){const p=b[i];if(!p||p.o!==o)continue;const x=i%BW,y=i/BW|0,go=(dx,dy,cap=1)=>{const X=x+dx,Y=y+dy;if(X<0||Y<0||X>=BW||Y>=BH)return 0;const j=Y*BW+X,q=b[j];if(q){if(q.o!==o&&cap)M.push([i,j,0]);return 0}M.push([i,j,0]);return 1};
    if(p.t==='s')for(let a=-1;a<2;a++)for(let c=-1;c<2;c++){if(a||c)go(a,c)}
    else if(p.t==='y'){go(0,f);go(-1,0);go(1,0);go(0,-f);go(-1,f);go(1,f)}
    else if(p.t==='u'){for(const [a,c] of [[0,1],[0,-1],[1,0],[-1,0]])for(let k=1;k<4;k++){const X=x+a*k,Y=y+c*k;if(X<0||Y<0||X>=BW||Y>=BH)break;const j=Y*BW+X,q=b[j];if(q){if(q.o!==o&&!(q.t==='y'&&c&&c===-(q.o?1:-1)))M.push([i,j,0]);break}M.push([i,j,0]);if(g[j])break}}
    else{for(const [a,c] of [[0,1],[0,-1],[1,0],[-1,0]]){go(a,c,0);if(!p.l)for(let k=1;k<4;k++){const X=x+a*k,Y=y+c*k;if(X<0||Y<0||X>=BW||Y>=BH)break;const j=Y*BW+X,q=b[j];if(q){if(q.o!==o&&g[j]!==1)M.push([i,j,1]);break}}}}}return M}
function banDo(b,m,o){const c=b.slice();for(let i=0;i<c.length;i++)if(c[i]&&c[i].o===o&&c[i].l)c[i]={...c[i],l:0};if(m[2]){c[m[1]]=null;c[m[0]]={...c[m[0]],l:1}}else{c[m[1]]=c[m[0]];c[m[0]]=null}return c}
function banEv(b,o){let v=0;for(let i=0;i<b.length;i++){const p=b[i];if(!p)continue;const y=i/BW|0,a=p.o?y:BH-1-y,x=i%BW,q=PV[p.t]+(p.t==='s'?-a*.25:a*.07+(2.5-Math.abs(x-2.5))*.03)-(p.l?.35:0);v+=p.o===o?q:-q}return v}
function banS(b,g,o,d,A,B){const ks=b.some(p=>p&&p.t==='s'&&p.o===o);if(!ks)return-800-d;if(!d)return banEv(b,o);const M=banMv(b,g,o);if(!M.length)return-400;M.sort((a,c)=>(b[c[1]]?PV[b[c[1]].t]:0)-(b[a[1]]?PV[b[a[1]].t]:0));for(const m of M){const v=-banS(banDo(b,m,o),g,1-o,d-1,-B,-A);if(v>=B)return v;if(v>A)A=v}return A}
function banAI(b,g,o,lv){const M=banMv(b,g,o);let best=null,bv=-1e9;const d=[0,2,4][lv]??2;for(const m of M.sort(()=>R()-.5)){const v=-banS(banDo(b,m,o),g,1-o,d,-1e9,lv===0?1e9:-bv)+(lv===0?R()*2.6:0);if(v>bv){bv=v;best=m}}return best}
function banAct(m,o){const t=BA.b[m[0]],q=BA.b[m[1]];BA.b=banDo(BA.b,m,o);BA.last=m;BA.n++;if(m[2]){sfx.shot&&sfx.far(0,.8);vibe(30)}else if(q){sfx.clang(0,.6);vibe(25)}else sfx.wood(0);if(q&&q.t==='s'){BA.w=o;banEnd()}else if(!banMv(BA.b,BA.g,1-o).length||BA.n>=160){const v=banEv(BA.b,0);BA.w=v>0?0:1;banEnd()}banSave();return[t,q]}
function banEnd(){if(BA.w===0){const c=[15,30,60][bLv];car.g+=c;store.set('car',car);const w=store.get('banW',[0,0,0]);w[bLv]++;store.set('banW',w);bMsg=`勝ち！　小判を${c}枚もらった`;sfx.taiko();setTimeout(()=>sfx.cry(.3),200);ach0('ban');if(bLv===2)ach0('ban2')}else{bMsg='負け。大将をもう少し守ってみよう';sfx.horn()}}
function banTap(i){if(bBusy||BA.w!=null)return;const p=BA.b[i],M=bSel>=0?banMv(BA.b,BA.g,0).filter(m=>m[0]===bSel&&m[1]===i):[];if(M.length){bHist.push(JSON.stringify(BA));if(bHist.length>30)bHist.shift();const m=M.find(m=>m[2])||M[0];banAct(m,0);bSel=-1;if(BA.w==null){bBusy=1;bMsg='相手が考えています';banUi();setTimeout(()=>{const a=banAI(BA.b,BA.g,1,bLv);bBusy=0;if(a){const [t,q]=banAct(a,1);if(BA.w==null)bMsg=q?`相手の${PN[t.t][1]}に、${PN[q.t][1]}を取られた`:'あなたの番です'}if(!$('ban').hidden)banUi()},420)}return banUi()}
  if(p){bSel=p.o===0?(bSel===i?-1:i):-1;bMsg=`${p.o?'相手の':''}${PN[p.t][1]}：${PN[p.t][2]}${p.l?'（弾込め中）':''}`;sfx.click()}else{bSel=-1;bMsg=BA.g[i]===1?'森：騎馬は止まる。中にいると鉄砲が当たらない':BA.g[i]===2?'川：騎馬は止まる':'あなたの番です'}banUi()}
function banUi(){const mv=bSel>=0?banMv(BA.b,BA.g,0).filter(m=>m[0]===bSel):[];$('bg2').innerHTML=BA.b.map((p,i)=>{const m=mv.find(m=>m[1]===i&&m[2])||mv.find(m=>m[1]===i),l=BA.last;return`<button data-i="${i}" class="${['','mori','kawa'][BA.g[i]]}${m?m[2]?' ute':BA.b[i]?' toru':' ido':''}${l&&(l[0]===i||l[1]===i)?' ls':''}${bSel===i?' sel':''}" aria-label="${(i/BW|0)+1}段${i%BW+1}列 ${p?(p.o?'相手の':'自分の')+PN[p.t][1]:['野原','森','川'][BA.g[i]]}">${p?`<b class="bd o${p.o}${p.l?' l':''}">${PN[p.t][0]}</b>`:''}</button>`}).join('');$('bms').textContent=bMsg;$('blv').textContent='相手：'+['弱い','ふつう','強い'][bLv];$('bun').disabled=!bHist.length||!!bBusy||BA.w===0;const w=store.get('banW',[0,0,0]);$('bwn').textContent=`勝った数　弱い ${w[0]}　ふつう ${w[1]}　強い ${w[2]}`}
function ban(){if(S||mode!=='title')home();if(!BA||!BA.b||BA.b.length!==BW*BH)banNew();bSel=-1;bBusy=0;if(!bMsg)bMsg=BA.w!=null?'「新しく始める」を押してください。':'自分の駒（白）を押してください。';banUi();show('ban')}
/* ===== 成績表：友だちに見せる画像 ===== */
const RC2=Object.assign({b:0,w:0,k:0,f:0,t:0,wp:{},md:{},s:0,d:''},store.get('rec',{}));let rName=cleanN(store.get('rname',''));
function recAdd(win){if(S.kan||S.tut||S.y||S.rcd)return;S.rcd=1;RC2.b++;if(win)RC2.w++;RC2.k+=S.kills||0;RC2.f+=S.fame||0;RC2.t+=S.tt||0;if(!S.gen){RC2.wp[S.mel]=(RC2.wp[S.mel]||0)+1}RC2.md[S.kind]=(RC2.md[S.kind]||0)+1;RC2.s=Math.max(RC2.s,S.score||0);if(!RC2.d){const d=new Date();RC2.d=`${d.getFullYear()}年${d.getMonth()+1}月${d.getDate()}日`}store.set('rec',RC2)}
const topK=o=>Object.entries(o).sort((a,b)=>b[1]-a[1])[0]?.[0],recP=()=>Math.round(car.m*.5+RC2.k*2+RC2.w*40+RC2.f*15+TB()*30+store.get('endl',0)*5+(TK2.own.length-1)*120+got.size*50);
function recL(){const h=Math.floor(RC2.t/3600),m=Math.floor(RC2.t/60)%60;return[['戦った数',RC2.b+'回'],['勝った数',RC2.w+'回'],['勝つ割合',(RC2.b?Math.round(RC2.w/RC2.b*100):0)+'%'],['倒した敵',RC2.k.toLocaleString()+'人'],['討った武将',RC2.f+'人'],['遊んだ時間',h?`${h}時間${m}分`:m+'分'],['百段の塔',TB()+'段'],['無限の乱戦',store.get('endl',0)+'人'],['取った国',TK2.own.length+'か国'],['実績',got.size+' / '+ACH.length],['得意な武器',RC2.b&&MEL[topK(RC2.wp)]?MEL[topK(RC2.wp)].t:'まだない'],['よく遊ぶ戦',MO[topK(RC2.md)]?MO[topK(RC2.md)].t:'まだない']]}
let reU='',repTm=0;async function rep(){$('rn9').value=rName;$('rps').textContent=RC2.b?`${RC2.d}からの記録です。`:'まだ記録がありません。戦をひとつ終えると、数が入ります。';show('rep');await repDraw()}
async function repDraw(){try{await Promise.race([document.fonts.load('60px "Yuji Syuku"','成績表'),new Promise(q=>setTimeout(q,900))])}catch(e){}const k=document.createElement('canvas'),w=k.width=1080,h=k.height=1350,g=k.getContext('2d'),F='"Yuji Syuku","Hiragino Mincho ProN","Yu Mincho",serif',N='"Zen Kaku Gothic New","Hiragino Sans",sans-serif',hc=HATA[DS.hata][1],mc=MC[DS.mc][1],tx=(q,x,y,z,f,c,a='left',m)=>{g.font=(f===N?'900 ':'')+z+'px '+f;g.fillStyle=c;g.textAlign=a;g.fillText(L(String(q)),x,y,m)};
  g.fillStyle='#efe4cb';g.fillRect(0,0,w,h);g.fillStyle=hc;g.fillRect(0,0,w,330);g.save();g.beginPath();g.rect(0,0,w,330);g.clip();g.globalAlpha=.16;for(const [x,y,r] of [[930,60,190],[650,330,150]])drawMon(g,x,y,r,mc,hc);g.globalAlpha=1;g.restore();drawMon(g,160,165,96,mc,hc);tx('長篠の戦い　成績表',300,96,46,F,mc,'left',720);tx(rName||'名無しの足軽',300,192,88,F,mc,'left',720);tx(CAR[carLv()][1],300,262,50,F,mc,'left',420);
  g.fillStyle='#1c1512';g.fillRect(0,330,w,150);tx('総合点',72,425,42,N,'#efe4cb');tx(recP().toLocaleString()+'点',w-72,446,104,N,'#ffc24a','right',760);
  recL().forEach(([a,b],i)=>{const x=56+(i%3)*328,y=512+(i/3|0)*186;g.fillStyle='#fff8ea';g.fillRect(x,y,312,170);g.fillStyle='#a81f12';g.fillRect(x,y,312,7);tx(a,x+156,y+56,30,N,'#7a5a3a','center',290);tx(b,x+156,y+124,56,N,'#1c1512','center',290)});
  tx('織田・徳川軍と武田軍の一人称3D合戦',w/2,1304,30,N,'#7a5a3a','center',900);reU=k.toDataURL('image/jpeg',.92);$('rpi').src=reU;const own=self===top;$('rpv').hidden=!own;$('rph').textContent=own?'':touch?'画像を長押しすると保存できます':'画像を右クリックすると保存できます'}
function repTxt(){return L('長篠の戦い　成績表')+'\n'+(rName?rName+'\n':'')+L('総合点')+' '+recP().toLocaleString()+'\n'+recL().map(([a,b])=>L(a)+' '+L(b)).join('\n')}
function ui4x(){const on=(id,f)=>$(id).onclick=e=>{const b=e.target.closest('button');if(b&&!b.disabled){initAudio();f(b)}};on('bg2',b=>banTap(+b.dataset.i));tap('bnw',()=>{banNew();banUi()});tap('blv',()=>{bLv=(bLv+1)%3;store.set('banLv',bLv);banUi()});tap('bun',()=>{if(!bHist.length||bBusy)return;BA=JSON.parse(bHist.pop());bSel=-1;bMsg='一手もどしました。あなたの番です';banSave();banUi()});
  tap('repb',rep);$('rn9').addEventListener('input',e=>{rName=cleanN(e.target.value);store.set('rname',rName);clearTimeout(repTm);repTm=setTimeout(repDraw,600)});$('rn9').addEventListener('change',e=>{e.target.value=rName;repDraw()});tap('rpc',()=>{const t=repTxt(),ok=()=>{$('rpc').textContent='コピーしました';setTimeout(()=>$('rpc').textContent='成績を文字でコピー',1800)},ng=()=>{$('rpt').hidden=false;$('rpt').value=t;$('rpt').select()};try{navigator.clipboard.writeText(t).then(ok,ng)}catch(e){ng()}});$('rpv').onclick=()=>{const a=document.createElement('a');a.href=reU;a.download='nagashino-seiseki.jpg';a.click()};
  $('bQ').addEventListener('pointerdown',e=>{e.preventDefault();throwS()});addEventListener('keydown',e=>{if(e.target.tagName==='INPUT'||mode!=='play'||e.repeat)return;if(e.key.toLowerCase()==='t')throwS()})}
const rkT=i=>{const k=rxR(i),n=RX[i]||0;return`${RKN[k]}　倒した数 ${n}人${k<3?`　次の位まで ${RKV[k]-n}人`:''}`};
/* ===================================================================
   城攻めの道具（堀の橋・丸太・井楼）、天守の中、敵の鎧で変装、面頬、長篠の一日
   =================================================================== */
/* ----- その場で押せる行動ボタン。手当てのボタンと同じ所に出る ----- */
function actOf(){const a18=mode==='play'&&!P.dn&&act18();if(a18)return a18;if(!S||mode!=='play'||P.dn||P.ride||P.tsu||P.sl>.2&&!sg14||P.kap||P.grb)return null;return sg14&&sg14.st===1?{t:'放て！',f:seiFire}:S.shi&&!S.ph?shiAct():flNear()?{t:'旗を抜く',f:flTake}:S_('siro')?siroAct():((d,s)=>d&&s&&!d.t2?{...d,t2:s.t,f2:s.f}:d||s)(disAct(),spAct())}
/* ===== 攻城戦：板を運んで堀に橋をかけ、丸太で門を突き、井楼から城へ飛びこむ ===== */
const MZ=[-50,-45.6],PLX=[7.5,-33];let moatW=null;
group('siro2',()=>{const L=[];for(const z of [MZ[0]-.35,MZ[1]+.35])for(let i=0;i<60;i++)L.push(at(Bx(1.7,.5,.9),['#6b5638','#745e3e','#61502f'][i%3],-49+i*1.66,.02,z,rr(-.1,.1),rr(-.05,.05)));mesh(L,0,0,0);
  moatW=new THREE.Mesh(new THREE.PlaneGeometry(100,4.4).rotateX(-PI/2),std({color:'#1d4654',roughness:.2,metalness:.15,bumpMap:tGB,bumpScale:2}));moatW.position.set(0,.02,(MZ[0]+MZ[1])/2);moatW.receiveShadow=true;scene.add(moatW);
  mesh([0,1,2,3,4,5].map(i=>at(Bx(1.15,.09,5.4),i%2?'#9a7850':'#86663f',PLX[0]+rr(-.12,.12),.1+i*.1,PLX[1],0,rr(-.06,.06))),0,gy0(...PLX),0)});
part('ita',merge([at(Bx(1.15,.09,5.6),'#9a7850'),at(Bx(1.18,.03,.1),'#5a4028',0,.05,-2),at(Bx(1.18,.03,.1),'#5a4028',0,.05,2)]),mFix,6);
part('ram',merge([...[-1,1].flatMap(s=>[at(Bx(.18,.18,4.2),'#5a4028',s*.95,.62,0),...[-1.4,1.4].flatMap(z=>[at(Cy(.42,.42,.14,14),'#3a2616',s*1.08,.42,z,0,0,PI/2),at(Bx(.14,1.9,.14),'#5a4028',s*.9,1.5,z)]),at(Bx(1.35,.09,4.4),'#7a6038',s*.5,2.62,0,0,0,-s*.62)]),at(Bx(.14,.14,4.5),'#4a3524',0,3,0),...[-1.4,1.4].map(z=>at(Bx(1.9,.12,.12),'#5a4028',0,2.35,z))]),mFix,2);
part('ramL',merge([at(Cy(.27,.3,4.6,12),'#6b4a2c',0,0,0,PI/2),at(Cy(.33,.33,.5,12),'#2a2522',0,0,-2.2,PI/2),at(Sp(.32,12,8),'#2a2522',0,0,-2.45),...[-1.4,0,1.4].map(z=>at(To(.3,.03,PI*2,5,14),'#c9b27a',0,0,z)),...[-1.4,1.4].flatMap(z=>[at(Cy(.018,.018,1,5),'#c9b27a',.12,.6,z),at(Cy(.018,.018,1,5),'#c9b27a',-.12,.6,z)])]),mFix,2);
part('yag',merge([...[[-1,-1],[1,-1],[-1,1],[1,1]].flatMap(([a,b])=>[at(segLoft([a*1.5,.5,b*1.5],[a*1.15,5,b*1.15],.11,.09),'#5a4028'),at(Cy(.45,.45,.16,14),'#3a2616',a*1.62,.45,b*1.2,0,0,PI/2)]),...[1.7,3.2].flatMap(y=>[at(Bx(2.9,.1,.1),'#6b4a2c',0,y,1.32),at(Bx(2.9,.1,.1),'#6b4a2c',0,y,-1.32),at(Bx(.1,.1,2.9),'#6b4a2c',1.32,y,0),at(Bx(.1,.1,2.9),'#6b4a2c',-1.32,y,0)]),at(segLoft([-1.35,.7,1.38],[1.2,3.1,1.3],.05,.05),'#6b4a2c'),at(segLoft([1.35,.7,-1.38],[-1.2,3.1,-1.3],.05,.05),'#6b4a2c'),at(Bx(3.1,.14,3.1),'#7a6038',0,5.02,0),at(Bx(3.1,.62,.08),'#86663f',0,5.4,-1.5),at(Bx(.08,.6,3),'#86663f',1.5,5.4,0),at(Bx(.08,.6,3),'#86663f',-1.5,5.4,0),...[-.24,.24].map(x=>at(segLoft([x,.1,2],[x,5.1,1.5],.04,.035),'#8a6a44')),...[...Array(11)].map((_,i)=>at(Cy(.022,.022,.5,6),'#8a6a44',0,.45+i*.43,1.97-i*.043,0,0,PI/2))]),mFix,2);
const yMen=[-.8,.8].map((x,i)=>({kind:'ally',x,z:0,yaw:PI,side:1,ph:i*3,gp:0,run:0,c:cAl,t:0,gun:true,aim:.8,kn:0,vic:0,dx:x}));
function siroIn(){S.br=0;S.brT=15;S.ram={x:-4.6,z:-37,s:0,t:0};S.yg=null;P.pk=0;P.tw=0;P.yl=null;feed('まず、板をかついで堀に橋をかけよう')}
const pushT=(o,r,min,sp,dt)=>{const dx=o.x-P.x,dz=o.z-P.z;let me2=0;if(P.out&&!P.tw&&!P.pk&&Math.abs(dx)<r&&dz<.3&&dz>-(o.d+.35)){me2=P.sp>.3?1:0;const w=clamp(P.z-o.d-.3,min,o.z);o.z=Math.max(o.z-3*dt,w);if(P.z<o.z+o.d+.3)P.z=o.z+o.d+.3}const n=mates.filter(m=>!m.dead&&m.hz<300&&Math.hypot(m.x-o.x,m.z-o.z)<7).length;if(o.z>min&&n>1)o.z=Math.max(min,o.z-Math.min(1.1,n*.2)*sp*dt);if(me2&&R()<dt*6)smoke.emit(o.x,gy(o.x,o.z)+.1,o.z+o.d,0,.4,0,.3,.7,.7,cD,.3);return n};
function brAdd(me){S.br++;sfx.wood(0);sfx.thud(0);shake=Math.max(shake,.4);if(me){S.score+=300;pts(`板をかけた　${S.br}/3`)}else feed(`味方が板をかけた　${S.br}/3`);if(S.br>=3){say('橋がかかった！','丸太を押して、城門へ進め',2300);sfx.taiko();sfx.cry(.26);S.score+=600;P.pk=0;ach('hashi')}else S.brT=15}
function ramHit(me){const r=S.ram;if(r.t>0||S.gi!==0)return;r.t=me?1.05:2.3;r.s=1;later(230,()=>{if(mode!=='play'||S.gi!==0)return;sfx.boom&&sfx.thud(0);sfx.wood(0);sfx.wood(.2);shake=Math.max(shake,me?.95:.3);if(me){vibe(50);pts('そうれ！')}for(let i=0;i<10;i++)smoke.emit(rr(-1,1),gy(0,GZ[0])+rr(1,2.4),GZ[0]+.4,rr(-1.5,1.5),rr(0,2),rr(1,3),.06,0,rr(.4,.8),cWd,1,9,.5);if(me)S.rmN=(S.rmN||0)+1;gateHit(me?36:11,1);if(S.gi>0&&S.rmN>=3)ach('maruta')})}
function siroAct(){const g=S.gi;if(P.tw)return S.yg&&S.yg.r?{t:'城へ飛びこむ',f:yLeap,t2:'下りる',f2:()=>{P.tw=0;P.z=S.yg.z+2.4;sfx.wood(0)}}:null;if(S.br<3){if(P.pk)return P.z<MZ[1]+3.4&&Math.abs(P.x)<4?{t:'橋をかける',f:()=>{P.pk=0;brAdd(1)}}:{t:'板を下ろす',f:()=>{P.pk=0;sfx.wood(0)}};if(Math.hypot(P.x-PLX[0],P.z-PLX[1])<3.4)return{t:'板をかつぐ',f:()=>{P.pk=1;sfx.wood(0);feed('板を堀まで運べ')}};return null}
  if(g===0&&S.ram&&Math.abs(P.x-S.ram.x)<2.6&&Math.abs(P.z-S.ram.z)<3.6&&S.ram.z<GZ[0]+3.9)return{t:'丸太をつく',f:()=>ramHit(1)};if(g===1&&S.yg&&S.yg.r&&Math.hypot(P.x-S.yg.x,P.z-S.yg.z-1.8)<2.7)return{t:'井楼に登る',f:()=>{P.tw=1;P.x=S.yg.x;P.z=S.yg.z+.3;P.yaw=.4;sfx.wood(0);feed('上から城壁の兵をねらえる')}};return null}
function yLeap(){P.yl={t:0,x0:P.x,z0:P.z};P.tw=0;P.guard=false;sfx.wood(0);sfx.cry(.2);vibe(40)}
function siroStep(dt){const g=S.gi;if(moatW)moatW.material.bumpScale=2+Math.sin(T)*.3;
  if(S.br<3){for(const t of takes)t.z=Math.max(t.z,MZ[1]+1.1);if((S.brT-=dt)<0&&mates.filter(m=>!m.dead&&m.z<-30).length>4)brAdd(0);S.front=Math.max(S.front,MZ[1]+3);for(const m of mates)if(!m.rt&&m.hz<300&&!m.dead)m.hz=Math.max(m.hz,MZ[1]+1.6+(m.nf?2:0))}
  else if(!P.tw&&!P.yl&&P.z<MZ[1]+.3&&P.z>MZ[0]-.3)P.x=clamp(P.x,-1.55,1.55);
  const r=S.ram;if(r){r.t=Math.max(0,r.t-dt);r.s=Math.max(0,r.s-dt*1.6);r.d=2.2;if(g===0){const mn=S.br<3?MZ[1]+3:GZ[0]+3.3;pushT(r,1.7,mn,1.5,dt);if(S.br>=3&&r.z<-41)r.x+=(0-r.x)*Math.min(1,dt*1.4);if(r.z<GZ[0]+3.6&&!r.t&&mates.filter(m=>!m.dead&&Math.hypot(m.x-r.x,m.z-r.z)<6).length>1)ramHit(0)}}
  if(g===1&&!S.yg){S.yg={x:6.6,z:-79,d:1.9,r:0,t:3};later(2700,()=>mode==='play'&&say('井楼を押せ','高い見張り台を、次の城壁まで近づけろ',2500))}
  const y=S.yg;if(y&&g===1){pushT(y,1.9,GZ[1]+7.5,1.5,dt);if(!y.r&&y.z<=GZ[1]+7.7){y.r=1;say('井楼がとどいた！','登って撃つか、城へ飛びこめ',2300);sfx.taiko();S.score+=500}if(y.z<GZ[1]+18&&(y.t-=dt)<0){y.t=rr(2,3);const u=units.find(u=>!u.dead&&u.wg===1);if(u){sfx.far(pan3(y.x),.9);V.set(y.x,gy(y.x,y.z)+6.1,y.z-1.4);gunSmoke(V,V2.set(0,0,-1),.7);if(R()<.55)kill(u,0,-1,1)}}}
  if(P.tw){P.x=clamp(P.x,y.x-1.05,y.x+1.05);P.z=clamp(P.z,y.z-1.05,y.z+1.05);P.lh+=(5.1-P.lh)*Math.min(1,dt*5)}
  else if(P.yl){const l=P.yl;l.t=Math.min(1,l.t+dt/1.15);P.x=mix(l.x0,2.4,l.t);P.z=mix(l.z0,GZ[1]-3.2,l.t);P.lh=mix(5.1,0,l.t)+Math.sin(l.t*PI)*1.5;if(l.t>=1){P.yl=null;P.lh=0;shake=1.2;sfx.thud(0);vibe(70);S.php=Math.min(S.cap,S.php+15);for(const u of units)if(!u.dead&&!u.lord&&distP(u)<5)u.stun=1.4;say('城の中だ！','内側から門を開けろ',1400);later(700,()=>{if(mode==='play'&&S.gi===1){ach('seirou');gateHit(9e3,1)}})}}
  else if(P.lh>0)P.lh=Math.max(0,P.lh-dt*9);if(P.pk){P.wvx*=.97;P.vz*=.97}}
function drawSiro(){const z=(MZ[0]+MZ[1])/2,y=gy0(0,MZ[1])+.08;for(let i=0;i<S.br;i++){J(M2,null,[0,-1.2,1.2][i],y,z);put('ita',M2,cWh)}if(P.pk){J(M2,null,P.x+Math.cos(P.yaw)*.8-Math.sin(P.yaw)*.9,gy(P.x,P.z)+1.18,P.z-Math.sin(P.yaw)*.8-Math.cos(P.yaw)*.9,-P.pitch*.2,P.yaw);put('ita',M2,cWh)}
  const r=S.ram;if(r){const g=gy(r.x,r.z);J(M2,null,r.x,g,r.z);put('ram',M2,cWh);J(M3,M2,0,1.32,-Math.sin(r.s*PI)*1.5);put('ramL',M3,cWh)}const w=S.yg;if(w){const g=gy(w.x,w.z);J(M2,null,w.x,g,w.z);put('yag',M2,cWh);if(!P.tw)for(const u of yMen){u.x=w.x+u.dx;u.z=w.z-.4;u.hop=5.1;drawUnit(u)}}}
/* ===== 天守の中：部屋を一つずつ取り、城主の間へ ===== */
PLM.push('naka');SOLO.push('naka');const NX=[-11,0,11],NZ=[-26,-37,-48,-59],NH=5.5,NG=1.15,NNM=['控えの間','広間','槍の間','鉄砲の間','台所','茶の間','書院','蔵','鷹の間','虎の間','城主の間','松の間'];
const nkC=c=>[NX[c%3],NZ[c/3|0]],ND=[];for(let r=0;r<4;r++)for(let c=0;c<3;c++){const i=r*3+c;if(c<2)ND.push({a:i,b:i+1,x:NX[c]+NH,z:NZ[r],v:1});if(r<3)ND.push({a:i,b:i+3,x:NX[c],z:NZ[r]-NH,v:0})}
group('naka',()=>{const y=LVY,L=[],H=3.7,W='#e6dfcd',B='#3a2a1c';for(let c=0;c<12;c++){const [x,z]=nkC(c),g=c===10;for(let i=0;i<6;i++)for(let j=0;j<3;j++)L.push(at(Bx(1.8,.05,3.6),(i+j)%2?'#a9a063':'#b3aa6c',x-4.55+i*1.82,y-.02,z-3.65+j*3.65));for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]])L.push(at(Bx(.3,H,.3),B,x+a*5.35,y+H/2,z+b*5.35));for(const [a,b] of [[-4.6,-4.6],[4.6,4.6]])L.push(at(Bx(.42,.75,.42),'#ffe6b0',x+a,y+.5,z+b),at(Bx(.5,.06,.5),B,x+a,y+.9,z+b),at(Bx(.5,.1,.5),B,x+a,y+.08,z+b));if(g)L.push(at(Bx(7,.3,2.6),'#7a5a34',x,y+.13,z-4.2),at(Bx(3.4,1.9,.08),'#e2b550',x,y+1.4,z-5.35),at(new THREE.CircleGeometry(.55,24),'#c22d1c',x,y+1.55,z-5.3));L.push(at(Bx(.16,.2,11),B,x-2.4,y+H,z),at(Bx(.16,.2,11),B,x+2.4,y+H,z))}
  const has=(x,z,v)=>ND.some(d=>d.v===v&&Math.abs(d.x-x)<.1&&Math.abs(d.z-z)<.1),wl=(x,z,v,gold)=>{const c=gold?'#caa04a':W,d=has(x,z,v),S0=(len,off,h,yy,cc)=>v?at(Bx(.16,h,len),cc,x,yy,z+off):at(Bx(len,h,.16),cc,x+off,yy,z);if(d){const s=NH-NG;for(const k of [-1,1])L.push(S0(s,k*(NG+s/2),H,y+H/2,c),S0(s,k*(NG+s/2),.12,y+.9,B));L.push(S0(NG*2,0,H-2.3,y+2.3+(H-2.3)/2,c),S0(NG*2+.2,0,.16,y+2.3,B))}else L.push(S0(11,0,H,y+H/2,c),S0(11,0,.12,y+.9,B),S0(11,0,.12,y+2.3,B))};
  for(let r=0;r<4;r++)for(let i=0;i<4;i++)wl(-16.5+i*11,NZ[r],1,r===3&&(i===1||i===2));for(let c=0;c<3;c++)for(let i=0;i<5;i++)wl(NX[c],-20.5-i*11,0,c===1&&i>2);L.push(at(Bx(33.4,.12,44.4),'#4a3828',0,y+H+.15,-42.5));const o=mB(L);o.castShadow=false});
part('fs',merge([at(Bx(1.12,2.24,.05),'#efe8d6',0,1.12,0),at(Bx(1.12,.07,.07),'#2a2017',0,.04,0),at(Bx(1.12,.07,.07),'#2a2017',0,2.2,0),at(Bx(.06,2.24,.07),'#2a2017',-.53,1.12,0),at(Bx(.06,2.24,.07),'#2a2017',.53,1.12,0),...[-1,1].flatMap(s=>[at(new THREE.CircleGeometry(.055,14).rotateY(s<0?PI:0),'#2a2017',.38,1.05,s*.032),at(Bx(1,.34,.004),'#8fa6a0',0,.62,s*.03),at(Bx(.62,.2,.004),'#5f7f6a',-.1,.86,s*.031)])]),mFix,40);
const nkDr=(a,b)=>S.dr.find(d=>d.a===a&&d.b===b||d.a===b&&d.b===a),nkOpen=(a,b)=>{const d=nkDr(a,b);return!!d&&d.o>.6};
function nkCell(x,z){let b=0,m=1e9;for(let c=0;c<12;c++){const [a,d]=nkC(c),q=Math.max(Math.abs(x-a),Math.abs(z-d));if(q<m){m=q;b=c}}return b}
function nkIn(q){if(q.rc==null)q.rc=nkCell(q.x,q.z);const [cx,cz]=nkC(q.rc),h=NH-.42;for(const d of S.dr){if(d.o<.6||d.a!==q.rc&&d.b!==q.rc)continue;const ot=d.a===q.rc?d.b:d.a;if(d.v){const s=d.x>cx?1:-1,e=(q.x-cx)*s;if(e>h&&Math.abs(q.z-d.z)<NG+.1){q.z=clamp(q.z,d.z-NG+.32,d.z+NG-.32);if(e>NH)q.rc=ot;return}}else{const s=d.z>cz?1:-1,e=(q.z-cz)*s;if(e>h&&Math.abs(q.x-d.x)<NG+.1){q.x=clamp(q.x,d.x-NG+.32,d.x+NG-.32);if(e>NH)q.rc=ot;return}}}q.x=clamp(q.x,cx-h,cx+h);q.z=clamp(q.z,cz-h,cz+h)}
/* 部屋がちがう兵を、開いたふすまへ歩かせる */
function nkGo(u,v,dt){if(u.rc===P.rc)return false;const d=nkDr(u.rc,P.rc);if(!d||d.o<.6)return true;const [cx,cz]=nkC(P.rc),x=d.v?d.x+Math.sign(cx-d.x)*1.2:d.x,z=d.v?d.z:d.z+Math.sign(cz-d.z)*1.2,al=d.v?Math.abs(u.z-d.z)>.7:Math.abs(u.x-d.x)>.7,[ux,uz]=nkC(u.rc);al?goTo(u,d.v?d.x-Math.sign(cx-d.x)*1:d.x,d.v?d.z:d.z-Math.sign(cz-d.z)*1,v,dt):goTo(u,x,z,v,dt);return true}
function nkRoom(c){S.rm[c]=1;const [x,z]=nkC(c),r=c/3|0;if(c===10){const n=S.fn||'城主　久瀬大膳';xChamp(n,x,z-3,58*lv3(.55,1,1.25),1.03);lord.rc=c;for(let i=0;i<lv3(1,2,3);i++){const u=elite(x+(i%2?3:-3),z-1.5+i,{post:1,hold:true,line:z,run:0});if(u){u.wk=1;u.rc=c}}say(n,'よくぞここまで来た。相手をしてやろう',2500);S.nb=1;return}
  const n=lv3(2,3,4)+(r>1?1:0),t=c%4;for(let i=0;i<n;i++){const a=i/n*6.3,X=x+Math.cos(a)*2.6,Z=z+Math.sin(a)*2.4;if(t===3&&i===0){const u=elite(X,Z,{post:1,hold:true,line:Z,run:0});if(u){u.wk=1;u.rc=c}}else{const u=foeP(X,Z,{sword:t===1?false:t===2?true:R()<.6});u.rc=c}}sfx.cry(.14)}
Object.assign(X2,{naka:{sun:4,wx:1,w:'部屋をすべて取り、城主を討ち取りました。',rows:['lv','role','mel','gun','item','man'],begin(){steeds.length=0;ring.length=0;S.dr=ND.map(d=>({...d,o:0,op:0}));S.rm=Array(12).fill(0);S.rm[1]=2;S.nr=0;S.nb=0;S.xw=0;put1(0,NZ[0]+3.4);P.rc=1;P.yaw=0;if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);S.bombs=Math.min(3,S.bombs);keepM(4);mates.forEach((m,i)=>{m.rc=1;if(m.rt||i<4){m.x=rr(-3,3);m.z=NZ[0]+rr(1,4);if(!m.rt){m.ox3=((i%2)*2-1)*(1.3+(i>>1)*.6);m.oz3=1.6+(i>>1)}}});say('天守の中','ふすまに近づくと開く。部屋を7つ取れ',2800)},
  hud:()=>S.nb?'城主を討て':S.nr<7?`天守の中　部屋 ${S.nr}/7　${NNM[P.rc??1]}`:'城主の間のふすまが開く',far:()=>-99,
  battle(dt){for(const u of units){if(u.dead)continue;if(u.rc==null)u.rc=nkCell(u.x,u.z);if(u.rc!==P.rc&&!u.lord){u.tg=null;u.q=.3;u.line=u.z;if(!(u.stun>0))nkGo(u,3.4,dt);u.wk=0}else u.wk=1}com2(dt);for(const m of mates){if(m.hz>300&&!m.rt||m.dead)continue;if(m.rc==null)m.rc=nkCell(m.x,m.z);if(!m.rt){m.hx=P.x+Math.cos(P.yaw)*(m.ox3||0)+Math.sin(P.yaw)*(m.oz3||0);m.hz=P.z-Math.sin(P.yaw)*(m.ox3||0)+Math.cos(P.yaw)*(m.oz3||0)}if(m.rc!==P.rc){const d=nkDr(m.rc,P.rc);if(!d||Math.hypot(m.x-P.x,m.z-P.z)>14){m.x=P.x+rr(-1,1);m.z=P.z+rr(-1,1);m.rc=P.rc}else{const [cx,cz]=nkC(P.rc);m.hx=d.v?d.x+Math.sign(cx-d.x)*1.4:d.x;m.hz=d.v?d.z:d.z+Math.sign(cz-d.z)*1.4;m.tg=null;m.q=.2}}}din(dt,.35)},
  flow(dt){for(const d of S.dr){const near=Math.hypot(P.x-d.x,P.z-d.z)<2.3,mine=d.a===P.rc||d.b===P.rc,lk=(d.a===10||d.b===10)&&S.nr<7;if(!d.op&&near&&mine){if(S.rm[P.rc]===1){if(!(S.lkT>T)){S.lkT=T+3;pts('先にこの部屋の敵を倒せ')}}else if(lk){if(!(S.lkT>T)){S.lkT=T+4;pts(`城主の間は、部屋を7つ取ると開く　${S.nr}/7`)}}else{d.op=1;hiss('bandpass',700,1900,.35,.4,.1,0,0,2);sfx.wood(0);const o=d.a===P.rc?d.b:d.a;if(!S.rm[o])nkRoom(o)}}if(d.op)d.o=Math.min(1,d.o+dt*2.6)}
    for(let c=0;c<12;c++)if(S.rm[c]===1&&c!==10&&!units.some(u=>!u.dead&&!u.sur&&!u.flee&&(u.rc0??u.rc)===c)){S.rm[c]=2;S.nr++;S.score+=600;sfx.taiko();const k=c%4;if(k===0){S.cap=100;S.php=Math.min(100,S.php+45);pts('薬があった。体力がもどった')}else if(k===1){S.ya=S.maxYa;S.bombs=Math.min(4,S.bombs+2);pts('焙烙玉と矢があった')}else if(k===2){car.g+=15;store.set('car',car);pts('小判が15枚あった')}else{S.php=Math.min(S.cap,S.php+20);pts('この部屋を取った')}if(S.nr===7)say('城主の間が開く','奥のまん中の部屋へ進め',2300)}
    for(const l of [units,mates])for(const u of l){if(u.dead){if(u.r){const q=u.r;q.rc=u.rc;if(q.rc!=null){const [cx,cz]=nkC(q.rc);q.x=clamp(q.x,cx-5.1,cx+5.1);q.z=clamp(q.z,cz-5.1,cz+5.1)}}continue}if(u.hz>300&&!u.rt)continue;u.rc0??=u.rc;nkIn(u)}nkIn(P);if(S.nb&&!lord){S.xw+=dt;if(S.xw>2.4)finish(true)}}}});
KB.mutsu=['naka','伊達の軍'];
function drawNaka(){for(const d of S.dr)for(const s of [-1,1]){const k=s*(.56+d.o*1.04);J(M2,null,d.v?d.x+s*.03:d.x+k,LVY,d.v?d.z+k:d.z+s*.03,0,d.v?PI/2:0);put('fs',M2,cWh)}}
/* ===== 敵の鎧を着て、まぎれこむ ===== */
const disOk=()=>OPEN4()||S.xm==='hime'&&!S.hq;
function disAct(){if(P.dis)return{t:'敵の鎧をぬぐ',f:()=>disEnd(0)};if(!disOk()||!P.out||P.car||P.disW>T||P.aid)return null;const u=units.find(u=>u.dead>.9&&u.r&&u.kind==='foot'&&!u.lord&&!u.dq&&Math.hypot(u.r.x-P.x,u.r.z-P.z)<2);if(!u||units.some(e=>!e.dead&&!e.flee&&!e.sur&&distP(e)<3.4))return null;return{t:'敵の鎧を着る',f:()=>{u.dq=1;P.dis=1;P.su=0;P.disT=T+.3;P.loud=0;black();hiss('bandpass',900,2200,.6,.25,0,0,0,1);for(const m of mSleeve)m.color.set('#8b1a12');for(const e of units)if(e.tg===P)e.tg=null;say('敵にまぎれた','斬るか撃つまで、敵は気づかない',2300);ach('hensou')}}}
function disEnd(k){if(!P.dis)return;P.dis=0;P.disW=T+16;dress(red());$('dis').hidden=true;if(k===1){P.amb=T+1;S.score+=200;pts('不意打ち！');for(const u of units)if(!u.dead&&!u.lord&&distP(u)<6)u.stun=Math.max(u.stun||0,.8)}if(k===2){say('ばれた！','まわりの敵がいっせいに気づいた',1700);sfx.horn();sfx.cry(.2);for(const u of units)if(!u.dead&&u.kind==='foot'&&!u.lord&&distP(u)<14){u.tg=P;u.q=1}if(lord&&!lord.dead&&distP(lord)<20)wake(lord)}}
function disStep(dt){if(!P.dis)return;if(P.loud>P.disT||P.sl>.5||P.drawing)return disEnd(1);if(P.ride||P.dn)return disEnd(0);let a=0;for(const u of units){if(u.dead||u.flee||u.sur)continue;const d=distP(u);if((u.elite||u.lord||u.cap||u.gh)&&d<6.5)a=Math.max(a,(7-d)*.055);else if(d<1.7)a=Math.max(a,.07)}if(a&&P.sp>3.3)a*=1.9;P.su=clamp(P.su+(a||-.06)*dt,0,1);if(P.su>=1)return disEnd(2);const e=$('dis');e.hidden=false;e.querySelector('i').style.width=P.su*100+'%'}
/* ===== 面頬：顔を守る鎧 ===== */
const MEN={no:['つけない','顔を出したまま戦う'],kuro:['黒の面頬','口とほほを守る、黒い鉄の面'],shu:['朱の面頬','白いひげのついた、赤い面'],kin:['金の面頬','金色にかがやく面'],oni:['鬼の面頬','牙をむいた、鬼の顔の面']};
{const f=c=>[at(new THREE.SphereGeometry(.121,20,10,.3,PI-.6,PI*.53,PI*.36),c,0,.632,.004,0,0,0,1,1.12,1.06),at(new THREE.ConeGeometry(.024,.075,4),c,0,.632,.128,-.25,PI/4),...[-1,1].map(s=>at(segLoft([s*.05,.62,.115],[s*.1,.6,.06],.012,.008,5),c)),at(Bx(.075,.012,.012),'#1a1110',0,.578,.122),at(new THREE.CylinderGeometry(.1,.135,.09,16,1,true,-1.2,2.4),c,0,.5,.02)],hi=(y,c,l=1)=>[-1,1].map(s=>at(segLoft([s*.012,y,.128],[s*.075*l,y-.022,.108],.012,.002,5),c));
  const mk=(k,L,m)=>part('n_'+k,merge(L),m||mFix,2);mk('kuro',[...f('#2a2628'),...hi(.6,'#c9c2b4',.8)]);mk('shu',[...f('#a02418'),...hi(.6,'#f2ede0',1.25),at(new THREE.ConeGeometry(.03,.12,8),'#f2ede0',0,.505,.115,PI-.2)]);mk('kin',[...f('#d9a63a'),...hi(.6,'#3a2a14')],std({vertexColors:true,roughness:.3,metalness:.55,side:THREE.DoubleSide}));mk('oni',[...f('#7d1710'),...[-1,1].flatMap(s=>[at(new THREE.ConeGeometry(.011,.05,6),'#fff6e0',s*.032,.6,.126),at(new THREE.ConeGeometry(.009,.036,6),'#fff6e0',s*.018,.566,.126,PI),at(segLoft([s*.022,.7,.118],[s*.085,.735,.09],.016,.006,5),'#1a1110')]),at(Bx(.1,.02,.01),'#1a1110',0,.583,.12)])}
/* ===== 長篠の一日：本当にあった順番でたどる ===== */
const IC=[
  {h:'5月18日',p:'設楽原',t:'柵をきずく',x:'織田信長と徳川家康の軍が、長篠城の西にある設楽原に着きました。連吾川の西側に、馬の突撃を防ぐ柵を作ります。くぼ地に陣を置き、兵の多さを敵から見えにくくしたといわれます。',q:'柵がどれくらいの長さだったのかは、はっきり分かっていません。'},
  {h:'21日　夜明け',p:'鳶ヶ巣山',t:'砦への奇襲',x:'家康の家臣、酒井忠次の隊が、夜の山道を通って武田軍の後ろへ回りました。長篠城を見下ろす鳶ヶ巣山の砦を襲い、守っていた武田信実（勝頼のおじ。河窪信実とも）を討ちます。城を囲む武田軍は、逃げ道をおびやかされました。',q:'奇襲を考えたのが忠次だったかどうかは、書物によってちがいます。',k:'nohe',o:{role:'samurai',tp:-.7,pn:'鳶ヶ巣山の奇襲',fn:'武田信実'}},
  {h:'21日　朝6時ごろ',p:'連吾川の柵',t:'山県隊が来る',x:'武田軍が川をわたって攻めはじめます。はじめに来たのは、山県昌景の隊だと伝えられています。柵の内側では、足軽たちが火縄銃をかまえて待っていました。',q:'鉄砲の数は三千とも千ともいわれ、どちらが正しいか決まっていません。',k:'main',o:{one:1,role:'teppo'}},
  {h:'21日　午前',p:'連吾川の柵',t:'次々に攻める隊',x:'『信長公記』には、武田の隊が太鼓を鳴らし、入れかわり攻めてきたと書かれています。柵の前で多くの兵が倒れ、そのたびに次の隊が進みました。',q:'三つの列で交代して撃つ「三段撃ち」は、本当にあったのか疑われています。',k:'main',o:{one:1,wave:3,role:'yumi'}},
  {h:'21日　昼すぎ',p:'設楽原',t:'武田軍がくずれる',x:'戦いは昼の2時ごろまで続いたと記されています。多くの武将を失った武田軍は、北へ向かって退きはじめました。織田と徳川の兵が、柵を出て追いかけます。',q:'両軍の死者の数は、書物によって大きくちがいます。',k:'chase',o:{role:'kiba'}},
  {h:'21日　午後',p:'寒狭川の近く',t:'馬場信春の最後',x:'武田の老将、馬場信春は、勝頼を逃がすために後ろに残りました。勝頼が遠ざかるのを見とどけてから、討ち死にしたと伝えられます。『信長公記』は、その働きを比べるものがないとほめています。',q:'ここだけは、武田軍の側に立って戦います。',k:'rear',o:{role:'samurai'}},
  {h:'戦のあと',p:'三河と甲斐',t:'残ったもの',x:'長篠城は守りぬかれました。城を守った奥平信昌は、のちに家康の娘を妻にむかえます。武田家は多くの家臣を失い、七年後の1582年にほろびました。設楽原には、いまも戦った人たちの墓が残っています。',q:'倒れた人の多くは、名前も残っていない足軽や農民でした。'}];
let icD=store.get('ichi',[]);
function ichi(){if(S||mode!=='title')home();const n=IC.filter(q=>q.k).length,d=IC.filter((q,i)=>q.k&&icD.includes(i)).length;$('ics').textContent=`天正3年（1575年）5月。本当にあった順番で、長篠の戦いをたどります。戦った場面 ${d}/${n}`;$('icl').innerHTML=IC.map((q,i)=>`<li class="${icD.includes(i)?'dn':''}"><em>${q.h}</em><b>${q.t}</b><small>${q.p}</small><p>${q.x}</p><p class="q">${q.q}</p>${q.k?`<button data-i="${i}">${icD.includes(i)?'もう一度戦う':'この場面を戦う'}</button>`:''}</li>`).join('');show('ichi')}
function icWin(){if(!icD.includes(S.iy)){icD.push(S.iy);store.set('ichi',icD)}if(IC.every((q,i)=>!q.k||icD.includes(i)))ach('ichi')}
/* ----- つなぎ ----- */
function step5x(dt){if(!S||mode!=='play'||S.gen||S.tut)return;if(S_('siro'))siroStep(dt);disStep(dt)}
function draw5x(){if(!S||mode==='title'||mode==='how')return;if(S_('siro')&&S.ram)drawSiro();if(S_('naka')&&S.dr)drawNaka()}
function reset5(){P.dis=0;P.su=0;P.disW=0;P.pk=0;P.tw=0;P.yl=null;P.rc=null;for(const m of mates){m.rc=null;m.rc0=null}$('dis').hidden=true}
function ui5x(){$('icl').onclick=e=>{const b=e.target.closest('button');if(!b)return;initAudio();const i=+b.dataset.i,q=IC[i];kind=q.k;start(q.k,{...q.o,iy:i});beginWave()}}

/* ===================================================================
   自分で考えて戦う味方の隊、押し引きする前線、アンドロイドと重い端末への対応
   =================================================================== */
/* ----- 味方を7つの隊に分ける。隊ごとに近くの敵の集まりを探し、突っこみ、また集まる。
   3番の隊だけは自分の近くを守る。ほかの隊は、自分がどこにいても勝手に戦う ----- */
const SQN=7,SQ=[];let sqF=null;
const sqMem=()=>mates.filter(m=>!m.rt&&!m.vip&&!m.umb&&!m.ox3&&m.hz<300);
function sqSet(ax){const l=sqMem();SQ.length=0;for(let i=0;i<SQN;i++)SQ.push({i,x:0,z:0,gx:0,gz:0,t:R()*.6,yT:0,n:0,tg:null,l:[]});l.sort((a,b)=>a.x-b.x);l.forEach((m,k)=>{const q=SQ[ax?Math.min(SQN-1,k*SQN/l.length|0):k%SQN];q.l.push(m);m.sq=q;m.sqx=((q.l.length-1)%4-1.5)*1.75+rr(-.4,.4);m.sqz=((q.l.length-1)>>2)*1.7+rr(-.4,.4)});for(const q of SQ){const n=q.l.length||1;q.x=q.l.reduce((s,m)=>s+m.x,0)/n;q.z=q.l.reduce((s,m)=>s+m.z,0)/n;q.gx=q.x;q.gz=q.z}}
/* 隊のねらい：近い敵を選ぶ。もう他の隊が向かっている敵と、遠い敵はあと回し */
function sqPick(q,cx,cz,r,zmin,zmax){let b=null,bs=r;for(const u of units){if(u.dead||u.flee||u.sur||u.tgt||u.kai||u.lord&&!u.champ||u.z<zmin||u.z>zmax||u.gone)continue;let d=Math.hypot(u.x-q.x,u.z-q.z);if(d>r||Math.hypot(u.x-cx,u.z-cz)>r+6)continue;if(u.co)d-=3;if(u===q.tg)d-=3;for(const o of SQ)if(o!==q&&o.tg&&!o.tg.dead&&Math.hypot(o.tg.x-u.x,o.tg.z-u.z)<5)d+=8;if(d<bs){bs=d;b=u}}return b}
function sqGo(q,lx,lz,r,zmin,zmax,dt,hold){if(!q.in8&&sqOrd(q,dt,zmin,zmax))return;q.t-=dt;q.yT-=dt;if(q.tg&&(q.tg.dead||q.tg.flee||q.tg.gone))q.t=0;if(q.t<=0){q.t=rr(.6,1.1);const o=q.tg;q.tg=mode==='play'&&!hold?sqPick(q,lx,lz,r,zmin,zmax):null;if(q.tg&&q.tg!==o&&q.yT<0&&Math.hypot(q.tg.x-q.x,q.tg.z-q.z)<15){q.yT=rr(9,15);const n=near3(q.x,q.z);if(!vo(['crowd1','crowd2'],.12+n*.5,pan3(q.x),1-n*.8,rr(.94,1.08)))sfx.yell(pan3(q.x),.3+n*.5,1-n);if(n>.3&&!(S.sqW>T)){S.sqW=T+16;feed('味方の隊が突っこんだ！')}}}
  const g=q.tg,x=g?g.x:lx,z=g?g.z+1.2:lz,dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d>.2){const v=Math.min(d,(g?d<14?6:5.2:4.4)*dt);q.x+=dx/d*v;q.z+=dz/d*v}
  for(const m of q.l){if(m.tmp||m.helping||m.rt)continue;m.hx=clamp(q.x+m.sqx*(g?1.25:1.05),-44,44);m.hz=Math.min(FZ-1.6,q.z+m.sqz*(g?.8:1));m.fr=1}}
/* 野原の戦い：前線は、自分ではなく、両軍の押し合いで動く */
function army(dt,zmin,zmax=-9){const pz=P.out?P.z:-6;if(!S.sqI){S.sqI=1;S.front=clamp(pz-6,zmin,zmax);sqSet(0);if(!S.kan&&!S.tn8){if(HOSTM()&&hostIn(1))hsOn(SQ.slice(),'yoko','adv',1);else clashIn()}}
  let a=0,b=0;for(const q of SQ)if(q.tg)a++;for(const u of units)if(!u.dead&&!u.flee&&!u.sur&&Math.abs(u.z-S.front)<14)b++;
  const v=S.st==='adv'?2.2:S.st==='back'?-2.6:(S.mor-46)*.035+(b<8?1.1:b>22?-.7:.2)+Math.sin(T*.19)*.9;S.front=clamp(S.front-v*dt,Math.max(zmin,pz-(P.ride?28:17)),Math.max(zmin,Math.min(zmax,pz+2)));S.frv=v;
  const lo=S.front-(S.st==='adv'?34:24);for(const q of SQ){const g=q.i===3,k=q.i-3,lx=g?P.x+Math.sin(T*.4)*2:clamp(k*8.8+Math.sin(T*.09+q.i*2.1)*5+P.x*.3,-42,42),lz=g?pz-5:S.front+Math.sin(T*.15+q.i*1.7)*4.5;sqGo(q,lx,lz,g?15:27,g?pz-22:lo,pz+30,dt,S.st==='back')}}
/* 柵を守る戦い：隊は持ち場を中心に、近づく敵へ打って出て、また戻る */
function guard6(dt){if(!S.sqI){S.sqI=1;sqSet(1);for(const q of SQ){q.bx=q.x;q.bz=q.z;for(const m of q.l){m.sqx=(m.ox-q.x);m.sqz=(m.oz-q.z)}}}
  const r=S.st==='adv'?24:S.st==='back'?0:15;for(const q of SQ)sqGo(q,q.bx,q.bz+(S.st==='adv'?-8:S.st==='back'?Math.max(0,-8-q.bz):0),r,q.bz-r,-3,dt,!r);for(const q of SQ)if(!q.hs&&!q.od)for(const m of q.l)if(!m.tmp)m.hx=q.x+m.sqx*(q.tg?.55:1),m.hz=clamp(q.z+m.sqz*(q.tg?.5:1),-50,-4)}
/* 開戦：にらみ合いで終わらないよう、はじめから両軍がぶつかる */
function clashIn(){const n=lv3(10,16,20),z=S.front-rr(17,20);for(let i=0;i<n;i++){const x=(i-(n-1)/2)*3.4+rr(-1,1),u=spawn('foot',clamp(P.x*.5+x,-42,42),Math.max(CZ+20,z-(i%3)*1.6),{extra:true,x0:x});if(u)Object.assign(u,{gun:false,sword:R()<.4,dp:-99,v:rr(4.4,5.6),tx:x})}later(500,()=>sfx.cry(.3))}
/* 敵の出どころを横に広げる。半分は自分の前、残りは野原のどこか */
const wideX=()=>R()<.6?clamp(P.x+rr(-15,15),-38,38):rr(-38,38);
/* 押し合いの波：ときどき敵の一隊が大声で押し返し、味方も押し返す */
function waveStep(dt){if(S.zen||S.xm==='mitu')return;if(!S.sqI||S.kan&&TS.n<1)return;S.wvT=(S.wvT??rr(20,28))-dt;if(S.wvT>0)return;const l=units.filter(u=>!u.dead).length;if(l>78*U6||S.front<CZ+44||lord&&lord.dead){S.wvT=8;return}S.wvT=lv3(40,30,24)*rr(.85,1.2);if(!S.kan&&R()<.7&&hostIn())return;const c=P.x+rr(-10,10);for(const k of S.lv?[-1,1]:[0]){const q=company(clamp(c+k*9,-36,36),S.front-rr(36,40),S.front-6);q.v=3.4}say('敵が押し返してくる！','',1500);sfx.horn();sfx.cry(.3);for(let i=0;i<4;i++)later(i*240,sfx.taiko);S.mor=Math.max(38,S.mor-6);
  later(9000,()=>{if(mode==='play'&&S.sqI){let n=0;for(const m of mates)if(m.dead&&n<16&&!m.rt){m.back=0;n++}if(n>5){feed('味方の新手が駆けつけた');sfx.cry(.24);S.mor=Math.min(75,S.mor+8)}}})}
/* 自分のまわりの斬り合いの数で、音と揺れを足す */
let fvT=0;function feelStep(dt){if((fvT-=dt)>0||!S||mode!=='play'||!P.out)return;let n=0,b=null;for(const m of mates)if(!m.dead&&m.tg&&!m.tg.dead&&Math.hypot(m.tg.x-m.x,m.tg.z-m.z)<2.8&&distP(m)<16){n++;if(!b||R()<.3)b=m}fvT=n?rr(.5,1.1)/Math.min(4,1+n*.35):.6;if(!b)return;const p=pan3(b.x),q=near3(b.x,b.z),y=gy(b.x,b.z),x=(b.x+b.tg.x)/2,z=(b.z+b.tg.z)/2;R()<.5?sfx.clang(p,.1+q*.4):R()<.6?sfx.yell(p,.2+q*.5,1-q):vo(BARK,.2+q*.4,p,1-q*.8,rr(.88,1.12));if(R()<.6)sparks(x,y+1.3,z,7);if(R()<.7)smoke.emit(x,y+.15,z,rr(-.4,.4),.5,rr(-.4,.4),.4,1.1,1.1,cD,.34)}
function step6(dt){if(!S||mode!=='play'||S.gen||S.tut)return;feelStep(dt);waveStep(dt)}
/* ===== 重い端末とアンドロイド ===== */
const ANDR=/Android/i.test(navigator.userAgent);
function lite6(v){lite=v;{const g=SEA.near[0].geometry;g.setDrawRange(0,v?g.attributes.position.count-(touch?1500:2100)*3:Infinity)}U6=[1,.75,.5][v];for(const q of BIG)q.count=Math.round(q.n0*[1,.6,.32][v]);crN=Math.min(ql==='low'?96:ql==='mid'?192:999,[999,192,96][v]);skyMat.defines={OCT:[5,3,2][v]};skyMat.needsUpdate=true;pr=Math.min(prOf(),[9,1.15,.8][v]);shadowOn(ql!=='low'&&v<1);smoke.m.uniforms.mz.value=[900,340,200][v]}
function auto6(raw){if(ql!=='auto'||document.hidden)return;ft+=raw;fc++;if(ft<2.2&&fc<60||fc<4)return;const a=ft/fc;fc=ft=0;fpsN=1/a;if(a>.034){const slow3=a>.06;if(lite<2&&(slow3||pr<=1)){lite6(slow3&&lite===0?1:2);size()}else if(pr>.6){pr=Math.max(.6,pr*.82);size()}}else if(lite===1&&a<.0185&&!up6&&T<25){up6=1;lite6(0);size()}}
let up6=ANDR?0:1;
function gpuName(){try{const g=ren.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER)).slice(0,70)}catch(e){return'?'}}
function devInfo(){const a=(navigator.userAgent.match(/Android [\d.]+|iPhone OS [\d_]+|Windows NT [\d.]+|Mac OS X [\d_.]+/)||['?'])[0],c=(navigator.userAgent.match(/(?:SamsungBrowser|Firefox|Chrome|Version)\/[\d]+/)||['?'])[0];return`${a} / ${c} / ${/; wv\)/.test(navigator.userAgent)?'WebView / ':''}${gpuName()} / WebGL${ren.capabilities.isWebGL2?2:1} / ${innerWidth}×${innerHeight}×${devicePixelRatio} / ${Math.round(fpsN)||'-'}こま / 軽さ${lite} / 誤り${window.ER6?ER6.length+' '+(ER6[0]||''):0}`}
function ui6(){const b=$('dvb');if(b)b.onclick=()=>{$('dvi').hidden=!$('dvi').hidden;$('dvi').textContent=devInfo()};
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();if(mode==='play')pause();store.set('q','low');window.bad6&&bad6('画面を描く力が足りなくなりました。「かるい」画質に変えたので、読み直してください。',1)});
  addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=true;document.body.classList.add('touch')}},true);
  /* アンドロイドの「戻る」で、いきなりページを閉じず、一時停止にする */
  if(ANDR)addEventListener('popstate',()=>{if(mode==='play')pause()})}
let bk6=0;function back6(){if(ANDR&&!bk6){bk6=1;try{history.pushState({g:1},'')}catch(e){}}}

/* ===================================================================
   乱戦：入りまじり、四方から、もみ合い、助太刀、傷ついた兵、主のいない馬、声の重なり
   =================================================================== */
const MELEE=()=>S&&S.sqI&&mode==='play'&&!S.tk&&(S.as||S.xm)&&S.xm!=='rear';
/* ----- 走りぬける：相手の列の向こうまで抜けてから、そこで斬り合いを始める ----- */
function mxMove(u,dt){const m=u.mx;anim(u,dt);u.t-=dt;if(T>m.t||u.stun>0||u.stg>0||u.dead){u.mx=null;u.q=0;return}let x=m.x,z=m.z;if(m.b){if(P.dn||P.dis||P.ride||!P.out){u.mx=null;return}const a=P.yaw+m.a;x=P.x-Math.sin(a)*m.r;z=Math.min(FZ-1.5,P.z-Math.cos(a)*m.r)}
  /* 後ろへ回る敵は、自分を中心に弧をえがいて走る */
  if(m.b){const c=Math.atan2(-(u.x-P.x),-(u.z-P.z)),d=wrap(P.yaw+m.a-c);if(Math.abs(d)>.55){const s=c+Math.sign(d)*.5,r=Math.max(m.r,Math.min(11,distP(u)));x=P.x-Math.sin(s)*r;z=Math.min(FZ-1.5,P.z-Math.cos(s)*r)}}
  const d=Math.hypot(x-u.x,z-u.z);if(d<(m.b?1.1:.8)){u.mx=null;u.t=Math.max(u.t,.45);if(m.b){u.tg=P;u.q=2.2}else u.q=0;return}goTo(u,x,z,m.v||(m.b?6:5.4),dt);if(m.lp)u.kn=.18+.22*Math.abs(Math.sin(u.gp));if(R()<dt*2)smoke.emit(u.x,gy(u.x,u.z)+.1,u.z,0,.4,0,.3,.7,.7,cD,.25)}
const mxOk=u=>!u.dead&&u.kind!=='cav'&&!u.mx&&!u.lord&&!u.flee&&!u.sur&&!u.gun&&!u.post&&!u.hold&&!u.kai&&!u.big&&!u.tai&&!u.wl8&&!u.tc&&!u.sos&&!u.elite&&!(u.stun>0)&&!(u.stg>0)&&!u.gone&&!u.rn&&!u.thf&&(!u.co||u.co.st==='charge')&&!u.hs&&!(u.frt>T);
let mxT=0,bkT=9;
function mixStep(dt){if((mxT-=dt)>0)return;mxT=.4;let n=0;for(const u of units)if(u.mx&&!u.mx.b)n++;
  for(const u of units){if(n>=9*U6)break;if(!mxOk(u)||u.tg===P||R()>.12)continue;const m=mates.find(m=>!m.dead&&Math.abs(m.x-u.x)<3&&m.z>u.z&&m.z-u.z<7);if(!m)continue;u.mx={x:clamp(m.x+(R()<.5?-1:1)*rr(1.4,3),-42,42),z:Math.min(FZ-1.6,m.z+rr(3,9)),t:T+rr(2,3.6)};n++}
  let k=0;for(const a of mates)if(a.mx)k++;for(const a of mates){if(k>=8*U6)break;if(!a.fr||a.rt||a.tmp||a.sq&&(a.sq.hs||a.sq.lm)||!mxOk(a)||!a.tg||a.tg===P||R()>.12)continue;const e=a.tg;if(e.dead||a.z-e.z>7||a.z<e.z||e.z<S.front-20)continue;a.mx={x:clamp(e.x+(R()<.5?-1:1)*rr(1.4,3),-42,42),z:Math.max(CZ+16,e.z-rr(3,8)),t:T+rr(2,3.4)};k++}}
/* ----- 横や後ろから斬りかかる敵 ----- */
function backStep(dt){if((bkT-=dt)>0)return;bkT=lv3(15,10,7)*rr(.8,1.25)*(S.xm==='hime'?1.8:1);if(!P.out||P.dn||P.dis||P.ride||P.tsu||lord&&!lord.dead&&distP(lord)<12||S.xm==='naka')return;const l=units.filter(u=>mxOk(u)&&distP(u)<24&&distP(u)>3).sort((a,b)=>distP(a)-distP(b)).slice(0,S.xm==='hime'?1:lv3(1,2,3));if(!l.length){bkT=3;return}
  const s=R()<.5?-1:1;l.forEach((u,i)=>{u.mx={b:1,a:s*(i?-1:1)*rr(1.7,2.7),r:3.4,t:T+6}});later(900,()=>{if(mode!=='play')return;feed(l.length>1?'敵が左右から回りこむ':s>0?'左の後ろに敵！':'右の後ろに敵！');sfx.yell(s>0?-.8:.8,.7,.1)})}
/* ----- もみ合い：兵とぶつかり、押し流される ----- */
let joT=0;function jostle(dt){const L=[...units,...mates].filter(u=>!u.dead&&u.kind!=='cav'&&!u.lord&&!u.vip&&!u.umb&&u.nd!==1&&Math.abs(u.x-P.x)<24&&Math.abs(u.z-P.z)<24);
  for(let i=0;i<L.length;i++){const a=L[i];for(let j=i+1;j<L.length;j++){const b=L[j],x=b.x-a.x;if(x>.55||x<-.55)continue;const z=b.z-a.z,d=x*x+z*z;if(d>.3||d<1e-6)continue;const q=Math.sqrt(d),k=(.55-q)*.5/q*Math.min(1,dt*9);a.x-=x*k;a.z-=z*k;b.x+=x*k;b.z+=z*k}}
  if(!P.out||P.vault||P.ride||P.dn||P.tsu||P.leap||P.kap||P.car)return;let n=0;joT-=dt;for(const u of L){const x=P.x-u.x,z=P.z-u.z,d=Math.hypot(x,z);if(d<1.9)n++;if(d>.8||d<.01)continue;const k=.8-d;u.x-=x/d*k*.5;u.z-=z/d*k*.5;P.lx+=x/d*k*26*dt;P.lz+=z/d*k*26*dt;if(joT<0&&(u.run>.45||P.sp>1.6)){joT=rr(.7,1.2);P.lx+=x/d*1.7;P.lz+=z/d*1.7;if(!calm)shake=Math.max(shake,.38);sfx.thud(0);vibe(15);if(R()<.4)sfx.yell(pan3(u.x),.3,.4)}}
  P.jos=n;if(n>3){P.wvx*=1-Math.min(.5,dt*2.2);P.vz*=1-Math.min(.5,dt*2.2);P.lx+=Math.sin(T*2.3)*dt*5;P.lz+=Math.cos(T*1.7)*dt*4}}
/* ----- 助太刀：囲まれた味方を助けると、しばらく一緒に戦ってくれる ----- */
part('sos',merge([at(new THREE.ConeGeometry(.13,.26,4),'#ffc24a',0,0,0,PI)]),new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),6,false);
let soT=14;const FRC=C$('#2f8a5a');
function sosStep(dt){const v=S.sosM;if(v){for(const u of S.sosF)if(!u.dead&&!u.flee&&!u.gone){u.tg=v;u.q=1}const f=S.sosF.filter(u=>!u.dead&&!u.flee&&!u.sur&&!u.gone);if(v.dead){S.sosM=null;return}
    if(!f.length||T>v.sos){const ok=S.sosF.some(u=>u.byP)&&!f.length;v.sos=0;S.sosM=null;if(ok){frJoin(v);S.score+=250;S.cap=Math.min(100,S.cap+6);S.php=Math.min(S.cap,S.php+12);morale(3);S.sq6=(S.sq6||0)+1;if(S.sq6>=3)ach('suke')}else if(f.length&&T>v.sos-1)fell(v,0,1,.8)}return}
  for(const m of mates)if(m.frd&&(m.frd-=dt)<0){m.frd=0;m.tmp=null;m.c=red()?cRed:cAl}else if(m.frd){const a=P.yaw+[2.2,-2.2,2.9][m.fk%3];m.tmp={x:P.x-Math.sin(a)*2.3,z:Math.min(FZ-1.6,P.z-Math.cos(a)*2.3),t:9}}
  if((soT-=dt)>0)return;soT=rr(16,26);if(!P.out||P.dis||P.dn)return;const c=mates.filter(m=>!m.dead&&!m.rt&&!m.vip&&!m.frd&&!m.tmp&&!m.mx&&!m.helping&&!m.ox3&&m.hz<300&&distP(m)>4&&distP(m)<17&&Math.abs(angP(m))<1).sort((a,b)=>distP(a)-distP(b))[0];if(!c){soT=4;return}
  const f=units.filter(u=>mxOk(u)&&u.tg!==P&&Math.hypot(u.x-c.x,u.z-c.z)<16).sort((a,b)=>Math.hypot(a.x-c.x,a.z-c.z)-Math.hypot(b.x-c.x,b.z-c.z)).slice(0,lv3(2,3,3));if(f.length<2){soT=4;return}S.sosM=c;S.sosF=f;for(const u of f){u.byP=0;u.tg=c;u.q=1}c.sos=T+15;c.stg=0;feed('味方が囲まれた！　助けろ');sfx.yell(pan3(c.x),.8,.1)}
function frJoin(m){const l=mates.filter(a=>a.frd);if(l.length>2){l.sort((a,b)=>a.frd-b.frd);l[0].frd=.001}m.frd=50;m.fk=l.length;m.c=FRC;feed('助かった！　共に戦おう');vo('kakare',.7,pan3(m.x))}
/* ----- 傷ついた兵：足を引きずって下がる者、地面をはう者 ----- */
function limp(e){if(!MELEE()||e.rt||e.vip||e.lord||e.elite||e.sos||e.frd||e.post||e.kind==='cav'||e.mx)return;if(S.zen)return;const n=[...units,...mates].filter(u=>u.lmp&&!u.dead).length;if(n>=7)return;e.lmp=1;e.tg=null;if(e.kind==='mate'){e.mx={x:e.x+rr(-3,3),z:Math.min(FZ-2,e.z+9),t:T+7,v:1.35,lp:1};later(7200,()=>{e.lmp=0;e.wd=0;e.kn=0})}else{e.flee=true;e.fT=0;e.feint=false;e.sck=1;e.wp=null;e.co=null}}
function crawl(u,dt){const r=u.r;if(!r||!r.on)return;if(u.crw==null){u.crw=MELEE()&&!u.lord&&u.kind!=='cav'&&R()<.2&&Math.hypot(r.x-P.x,r.z-P.z)<26?rr(4,7):0;if(u.crw){u.cra=u.kind==='mate'?rr(-.5,.5):PI+rr(-.5,.5);if(R()<.6)vo(PAIN,.12+near3(r.x,r.z)*.35,pan3(r.x),.4)}}if(!(u.crw>0)||u.wnd)return;u.crw-=dt;const p=Math.max(0,Math.sin(u.crw*4.2)),v=p*.75*dt;r.x+=Math.sin(u.cra)*v;r.z+=Math.cos(u.cra)*v;u.yaw+=wrap(u.cra+(r.a>0?0:PI)-u.yaw)*Math.min(1,dt*2.5);r.b=Math.sin(u.crw*2.1)*.13;r.y=gy(r.x,r.z)+.2+p*.05}
/* ----- 主のいない馬 ----- */
let wdT=12;function wildGo(x,z,yaw){const h=steed(x,z,yaw,COATS[R()*COATS.length|0],8.5);h.wild=T+rr(6,9);h.wy=yaw;return h}
function wildStep(dt){if((wdT-=dt)<0){wdT=rr(20,34);if(P.out&&!S.pl){const s=R()<.5?-1:1,f=rr(3,11),x=clamp(P.x+s*30,-44,44),z=clamp(P.z-f-rr(3,10),CZ+18,FZ-5);wildGo(x,z,Math.atan2(P.x-s*20-x,rr(-9,3)));sfx.neigh(s*.7)}}
  for(const h of steeds){if(!(h.wild>T)||h===P.ride||h.down)continue;h.v=8.5;h.yaw=h.wy+Math.sin(T*1.3+h.ph)*.35;if(Math.abs(h.x)>45||h.z<CZ+10){h.gone=1;continue}if(R()<dt*8)smoke.emit(h.x,gy(h.x,h.z)+.15,h.z,0,1,0,.4,1.4,1,cD,.3);
    for(const l of [units,mates])for(const u of l){if(u.dead||u.kind==='cav'||u.lord||u.vip||u.hby===h||Math.hypot(u.x-h.x,u.z-h.z)>1.05)continue;u.hby=h;const a=h.yaw+(R()<.5?1:-1)*1.2;shove(u,Math.sin(a),Math.cos(a),.75,5);u.mx=null;sfx.thud(pan3(u.x))}
    if(P.out&&!P.ride&&!P.dn&&h.hbp!==P.life&&distP(h)<1.1){h.hbp=P.life;const a=h.yaw+1.3;P.lx+=Math.sin(a)*6;P.lz+=Math.cos(a)*6;shake=1.1;sfx.thud(0);hurt(9);pts('はぐれ馬にぶつかった')}}}
/* ----- 声の重なり：まわりの人数と斬り合いの数で、どよめきが大きくなる ----- */
let roT=0;function roar(dt){if((roT-=dt)>0)return;roT=1.9;let n=0,f=0;for(const l of [units,mates])for(const u of l)if(!u.dead&&distP(u)<18){n++;if(u.tg&&!u.tg.dead)f++}if(f<5)return;const v=clamp((n*.4+f)/42,.08,.75);vo(['crowd1','crowd2'],v,rr(-.5,.5),1-v,rr(.92,1.1));if(f>12){later(rr(200,900),()=>vo(BARK,v*.8,rr(-.9,.9),.3,rr(.85,1.15)));later(rr(500,1500),()=>vo(R()<.5?PAIN:WAR,v*.7,rr(-.9,.9),.4,rr(.88,1.12)))}}
function step7(dt){if(!S||mode!=='play'||S.gen||S.tut)return;if(MELEE()&&!S.kan){backStep(dt);sosStep(dt);jostle(dt)}if(MELEE()){mixStep(dt);wildStep(dt);roar(dt)}for(const l of [units,mates])for(const u of l)if(u.dead>1)crawl(u,dt)}
function draw7(){const m=S&&S.sosM;if(m&&!m.dead&&mode!=='title'){J(M2,null,m.x,gy(m.x,m.z)+2.35+Math.sin(T*5)*.08,m.z,0,T*2);M2.scale(SC.setScalar(1+distP(m)*.05));put('sos',M2,cWh)}}
function reset7(){mxT=0;bkT=rr(8,12);soT=rr(12,18);wdT=rr(9,16);roT=1;P.jos=0;S.sosM=null;S.sosF=null;S.sq6=0;for(const m of mates){if(m.frd)m.c=red()?cRed:cAl;m.frd=0;m.sos=0;m.mx=null;m.lmp=0;m.crw=null;m.kn=0}}

/* ===================================================================
   開戦の名乗り、陣形で激突、敵がひるむ、自軍の統制
   =================================================================== */
const FMN={kaku:'鶴翼',gyo:'魚鱗',yoko:'横陣',en:'円陣'},BEAT={kaku:'gyo',gyo:'yoko',yoko:'kaku'},FMW={kaku:'つばさを広げて包みこむ',gyo:'三角の先で突き破る',yoko:'横にならんで受け止める',en:'丸くなって守りを固める'};
const HS=[];let EHS=null;const HOSTM=()=>(S.as||S_('nohe','endl','tsuku','hata'))&&!S.zen&&S.xm!=='mitu';
/* 陣形の中の、一人ひとりの立つ場所。前は -z */
function slots8(k,n){const l=[];if(k==='gyo')for(let r=0;l.length<n;r++)for(let i=0;i<2*r+1&&l.length<n;i++)l.push([(i-r)*1.35,r*1.5-4.5]);
  else if(k==='en'){let r=3,c=0;while(l.length<n){const m=Math.max(6,Math.round(6.28*r/1.45));for(let i=0;i<m&&l.length<n;i++){const a=(i+c*.5)/m*6.283;l.push([Math.sin(a)*r,Math.cos(a)*r])}r+=1.7;c++}}
  else{const w=Math.ceil(n/3);for(let i=0;i<n;i++){const u=(i/3|0)-(w-1)/2;l.push([u*1.35,(i%3)*1.5-(k==='kaku'?Math.abs(u)*.95-3:0)])}}return l.sort((a,b)=>a[0]-b[0])}
/* ----- 自軍：隊を選んで、陣形を組ませ、動かす ----- */
const GRP={all:[0,1,2,3,4,5,6],l:[0,1],c:[2,3,4],r:[5,6]},GRN={all:'全軍',l:'左の隊',c:'中の隊',r:'右の隊'};let cg='all';
const gq=()=>SQ.filter(q=>GRP[cg].includes(q.i)),z8=z=>S.as||S.xm?clamp(z,P.z<CZ+44?CZ+6:CZ+26,FZ-3):clamp(z,-52,-4);
function hsOff(h){const i=HS.indexOf(h);if(i>=0)HS.splice(i,1);for(const q of SQ)if(q.hs===h){q.hs=null;q.lm=0;q.tg=null;q.t=0;const l=q.l.filter(m=>!m.dead);if(l.length){q.x=l.reduce((s,m)=>s+m.x,0)/l.length;q.z=l.reduce((s,m)=>s+m.z,0)/l.length}}}
function hsOn(qs,k,st,snap){for(const q of qs){if(q.hs)hsOff(q.hs);q.od=null}const l=qs.flatMap(q=>q.l).filter(m=>!m.rt&&!m.frd).sort((a,b)=>a.x-b.x),v=l.filter(m=>!m.dead),n=v.length||1,h={k,st,l,t:0,g:cg,x:clamp(v.reduce((s,m)=>s+m.x,0)/n,-30,30),z:z8(v.reduce((s,m)=>s+m.z,0)/n)};const p=slots8(k,l.length);l.forEach((m,i)=>{m.s8=p[i];if(snap){m.x=h.x+p[i][0];m.z=h.z+p[i][1]}});for(const q of qs)q.hs=h;HS.push(h);return h}
function hsMove8(h,x,z,v,dt){const dx=x-h.x,dz=z-h.z,d=Math.hypot(dx,dz);if(d>.1){const k=Math.min(d,v*dt)/d;h.x+=dx*k;h.z+=dz*k}return d}
function ahStep(dt){for(const h of [...HS]){h.t+=dt;if(h.st==='adv'){h.z=z8(h.z-2.9*dt);let n=0;for(const u of units)if(!u.dead&&!u.flee&&!u.hs&&Math.abs(u.x-h.x)<14&&u.z>h.z-9&&u.z<h.z+3)n++;if(n>4&&h.t>1.2&&!EHS){impact(h.x,h.z-4,.6);S.fmB=T+7;feed('陣形のまま、敵にぶつかった！');hsOff(h);S.st='hold';continue}if(h.t>14){h.st='hold';h.t=0}}
    else if(h.st==='go'){if(hsMove8(h,h.tx,h.tz,3.3,dt)<.5)h.st='hold'}else if(h.st==='fol')hsMove8(h,P.x,z8(P.z-(h.k==='en'?0:4.5)),P.ride?7:4.4,dt);else if(h.st==='back'&&hsMove8(h,P.x,z8((P.out?P.z:-6)+5),4.2,dt)<.5)h.st='hold';
    for(const m of h.l){if(m.tmp||m.helping||m.rt||!m.s8)continue;m.hx=clamp(h.x+m.s8[0],-44,44);m.hz=Math.min(FZ-1.6,h.z+m.s8[1]);m.fr=1;m.sq.lm=h.st==='hold'||h.k==='en'?4.5:3}for(const q of SQ)if(q.hs===h){q.x=h.x;q.z=h.z}}}
/* 陣形を組んでいない隊への命令。命令がなければ、隊は自分で考えて動く */
function sqOrd(q,dt,zmin,zmax){if(q.hs)return true;const o=q.od;q.lm=0;if(!o||q.in8)return false;if(o.t<T){q.od=null;return false}let x=o.x,z=o.z,r=9;if(o.k==='adv'){x=q.x;z=z8(q.z-11);r=32}else if(o.k==='hold')q.lm=8;else if(o.k==='go'){const d=Math.hypot(q.x-x,q.z-z);r=d>5?0:11;q.lm=d>5?4:10}else if(o.k==='fol'){x=P.x+o.dx;z=z8(P.z-3+Math.abs(o.dx)*.3);q.lm=8}else{x=P.x+o.dx;z=z8((P.out?P.z:-6)+6);r=0;q.lm=3}q.in8=1;sqGo(q,clamp(x,-42,42),z,r||1,-999,99,dt,!r);q.in8=0;return true}
function aim8(){const cp=Math.cos(P.pitch),sp=Math.sin(P.pitch),y0=gy(P.x,P.z)+1.68+(P.lh||0);let t=4;for(;t<42;t+=.6)if(y0+sp*t<gy(P.x-Math.sin(P.yaw)*cp*t,P.z-Math.cos(P.yaw)*cp*t))break;return[clamp(P.x-Math.sin(P.yaw)*cp*t,-40,40),z8(P.z-Math.cos(P.yaw)*cp*t)]}
const ORN={adv:'進め！',hold:'守れ！',back:'引け！',go:'あそこへ行け！',fol:'ついて来い！',auto:'思うように戦え！'};
/* 命令の入口。隊のある戦では、選んだ隊だけに伝わる */
function ord8(k){if(k==='ya')return yaAt();if(k==='sei')return sei14();const f=k.startsWith('f_')?k.slice(2):null;if(!f&&!ORN[k])return false;if(mode!=='play'||!S||S.tk||S.tut||S.gen||P.dn)return true;if(!S.sqI){if(k==='adv'||k==='hold'||k==='back')return false;$('cmd').hidden=true;pts('この戦では、進め・守れ・引けだけ使える');return true}
  if(S.brk>0){pts('味方が乱れていて動けない');return true}const qs=gq();$('cmd').hidden=true;if(P.yari>0)unwall();const vf=()=>{sfx.taiko();later(260,()=>sfx.cry(.14));if(!vo('kakare',.7))sfx.yell(0,.6,0)};
  if(f){S.st='hold';if(f==='no'){for(const q of qs)if(q.hs)hsOff(q.hs);feed(GRN[cg]+'、陣形をとけ')}else{hsOn(qs,f,'hold');S.fmT=T;say(FMN[f]+'の陣',FMW[f],1900);vf()}return true}
  const hs=[...new Set(qs.map(q=>q.hs).filter(Boolean))],free=qs.filter(q=>!q.hs);feed(GRN[cg]+'、'+ORN[k]);
  if(k==='auto'){hs.forEach(hsOff);for(const q of qs)q.od=null;S.st='hold';vf();return true}const g=k==='go'?aim8():null;if(g)S.go8={x:g[0],z:g[1],t:T+9};
  for(const h of hs){h.st=k;h.t=0;if(g){h.tx=g[0];h.tz=g[1]}}if(cg==='all'&&!hs.length&&(k==='adv'||k==='back')){for(const q of SQ)q.od=null;cmd(k,1);return true}if(cg==='all'&&k==='hold')S.st='hold';
  free.forEach((q,i)=>{const dx=(i-(free.length-1)/2)*5.5;q.od={k,x:g?clamp(g[0]+dx,-42,42):q.x,z:g?g[1]:z8(q.z),dx,t:T+(k==='adv'?16:k==='back'?14:1e9)};q.t=0;q.tg=null});if(!(cg==='all'&&!hs.length))vf();return true}
function lab8(){if(S.sqI&&!S.tk){const q=SQ[0],h=HS.find(h=>h.g==='all')||HS[0];if(h)return FMN[h.k];const o=SQ.find(q=>q.od);if(o&&S.st==='hold')return{adv:'進め',hold:'守れ',back:'引け',go:'行け',fol:'つづけ'}[o.od.k];if(S.st==='hold')return'自由'}return{hold:'守れ',adv:'進め',back:'引け'}[S.st]||'守れ'}
/* ----- 敵：大きな陣形を組んで、太鼓に合わせて進んでくる ----- */
function hostIn(first){if(S.zen||S.xm==='mitu'||EHS||!HOSTM()||S.xm==='hata'&&first)return false;const n=Math.round((first?lv3(16,26,32):lv3(16,28,36))*U6),k=first?'yoko':['gyo','kaku','yoko'][R()*3|0],x=clamp(first?P.x*.5:P.x+rr(-9,9),-18,18),z=Math.max(CZ+22,S.front-(first?31:43)),e={k,x,z,l:[],st:'march',t:0,b:0,first};slots8(k,n).forEach((p,i)=>{const u=spawn('foot',x+p[0],z-p[1],{extra:true,x0:x+p[0]});if(!u)return;Object.assign(u,{gun:false,sword:R()<.35,dp:-99,hs:e,s8:[p[0],-p[1]],tx:x+p[0],v:2.5,run:0});e.l.push(u)});if(e.l.length<6){for(const u of e.l)u.hs=null;return false}EHS=e;
  if(!first){const w=Object.keys(BEAT).find(q=>BEAT[q]===k);say(`敵は${FMN[k]}の陣！`,`合図の「陣形」で${FMN[w]}を選べば勝てる`,3600);sfx.horn()}return true}
function ehStep(dt){const e=EHS;if(!e)return;const l=e.l.filter(u=>!u.dead&&!u.gone&&!u.flee&&u.hs===e);if(l.length<4){for(const u of l)u.hs=null;EHS=null;return}e.t+=dt;const near=mates.filter(m=>!m.dead&&Math.abs(m.x-e.x)<13&&m.z-e.z<9&&m.z>e.z-6).length;e.z+=(e.t<1&&!e.first?0:2.7)*dt;if((e.b-=dt)<0){e.b=.62;sfx.thud(pan3(e.x));if((e.n8=(e.n8||0)+1)%2)sfx.taiko();for(let i=0;i<4;i++)smoke.emit(e.x+rr(-8,8),gy(e.x,e.z)+.1,e.z+rr(-3,3),0,.4,0,.4,1.2,1,cD,.25)}
  const h=HS.filter(h=>Math.abs(h.x-e.x)<20).sort((a,b)=>Math.abs(a.z-e.z)-Math.abs(b.z-e.z))[0];if(h&&h.z-e.z<14)return clash8(e,h);if(near>4||P.out&&distP(e)<8||e.z>-9||e.t>26)clash8(e,null)}
function hsWalk(u,dt){const e=u.hs;anim(u,dt);u.t-=dt;u.tg=null;goTo(u,e.x+u.s8[0],e.z+u.s8[1],3.9,dt);if(e!==EHS||P.out&&distP(u)<2.6){u.hs=null;u.v=rr(4.6,5.6)}}
function impact(x,z,k){sfx.cry(.32*k+.06);sfx.thud(0);shake=Math.max(shake,near3(x,z)*1.5*k);vibe(50);for(let i=0;i<12;i++)later(i*70+rr(0,60),()=>{const a=x+rr(-9,9),b=z+rr(-2,2);sfx.clang(pan3(a),.12+near3(a,b)*.5);sparks(a,gy(a,b)+1.3,b,6);smoke.emit(a,gy(a,b)+.2,b,rr(-.6,.6),.8,rr(-.6,.6),.7,1.8,1.6,cD,.4)});for(let i=0;i<3;i++)later(i*200,sfx.taiko)}
function clash8(e,h){EHS=null;const L=e.l.filter(u=>!u.dead&&!u.flee);for(const u of L){u.hs=null;u.v=rr(4.8,5.8);u.q=0}const x=h?(h.x+e.x)/2:e.x,z=h?(h.z+e.z)/2:e.z+3;impact(x,z,1);if(!h||e.first){say('両軍が激突！','',1500);if(h)hsOff(h);return}
  const w=BEAT[h.k]===e.k?1:BEAT[e.k]===h.k?-1:0;if(w>0){for(const u of L)if(R()<.75){shove(u,rr(-.4,.4),-1,.7,4);u.stun=rr(.8,1.8)}S.fmB=T+11;morale(9);S.score+=600;say('陣形が勝った！',`${FMN[h.k]}が、敵の${FMN[e.k]}を破った`,2400);ach('jinkei')}
  else if(w<0){for(const m of h.l)if(!m.dead&&R()<.6)shove(m,rr(-.4,.4),1,.7,4);morale(-7);say('陣形が破られた！',`${FMN[h.k]}は、${FMN[e.k]}に弱い`,2400)}else{say('陣形が激突！',h.k==='en'?'円陣は、くずれにくい':'押し合いだ。ひるむな',1900);S.fmB=T+4}
  if(!(h.k==='en'&&h.st!=='adv'))hsOff(h)}
/* ----- 敵がひるむ：続けて倒すと、まわりの足軽がおびえて後ずさりする ----- */
function flinch(){if(!P.out||S.gen||S.tk||S.tut||S.pl&&S.xm!=='naka'||S.flT>T)return;const l=units.filter(u=>!u.dead&&u.kind!=='cav'&&!u.lord&&!u.elite&&!u.boss&&!u.flee&&!u.sur&&!u.hs&&!u.gun&&!u.tgt&&!u.kai&&!u.ks&&!u.big&&!u.tai&&!u.tc&&!u.thf&&(u.rc==null||u.rc===P.rc)&&distP(u)<8.5);if(l.length<2)return;S.flT=T+5;let n=0;for(const u of l){u.frt=T+rr(1.7,2.7)+Math.min(1,combo*.1);u.mx=null;u.tg=null;u.sw=0;if(combo>5&&n<2&&R()<.4&&rout(u)){u.feint=false;n++}}feed(n?'敵がおびえて逃げだした！':'敵がひるんだ！');vo(PAIN,.4,pan3(l[0].x),.2);sfx.yell(pan3(l[0].x),.35,.3);morale(1.5)}
function frWalk(u,dt){anim(u,dt);u.t=Math.max(u.t,.5);u.sw=u.jab=0;const x=u.x-P.x,z=u.z-P.z,d=Math.hypot(x,z)||1;if(d<9.5){u.x=clamp(u.x+x/d*1.55*dt,-44,44);u.z=Math.min(FZ-1.5,u.z+z/d*1.55*dt);u.run+=(.35-u.run)*Math.min(1,dt*6);u.gp-=dt*3.4}else u.run*=1-Math.min(1,dt*7);turn(u,Math.atan2(-x,-z),dt);u.kick=.2+Math.sin(T*22+u.ph)*.1}
/* ----- 開戦の名乗り。触るととばせる。設定で「なし」にもできる ----- */
let OP=null,opN=0,opOn=store.get('op',1);
const OPL=['我と思わん者は、前へ出よ！','この首、取れるものなら取ってみよ！','いざ、尋常に勝負いたせ！','われらの槍、受けてみよ！'];
function openGo(){if(opN++||!opOn||!S||S.tut||S.gen||S.tk||S.day||S.sy!=null||S.iy!=null||!(S.kind==='main'&&!S.as||S.kind==='boss'||S_('nohe','endl','tsuku','sen','zen','dai')))return;const as=S.as||S.xm;if(as)army(0,CZ+30);const m=$('msg'),a=m.firstChild,b=m.querySelector('small'),ez=EHS?EHS.z+7:-34,ex=EHS?EHS.x:0,ms=(HS[0]?HS[0].l:mates).filter(m=>!m.dead&&m.hz<300),n=ms.length||1;
  OP={t:0,k:0,back:[a?a.data||a.textContent:'',b?b.textContent:''],ms,mx:ms.reduce((s,m)=>s+m.x,0)/n,mz:Math.min(...ms.map(m=>m.z)),u:{kind:'foot',x:ex,z:ez,yaw:0,side:1,ph:0,gp:0,run:0,c:C$('#24222b'),t:0,sword:true,gun:false,boss:true,lord:true,kn:0,sw:0,kick:0,aim:0,hd:1.06,nd:0}};mode='open';document.body.classList.add('cine');$('opk').hidden=false;for(const u of units)if(!u.nd&&!(u.hs&&Math.hypot(u.x-ex,u.z-ez)>3.2)&&Math.hypot(u.x-ex,u.z-ez-1)<13)u.nd=u.op8=1;const nm=S.kind==='main'&&!S.as?W().name:null;OP.nm=nm?'武田の将　'+nm:'武田の侍大将';say(OP.nm,OPL[R()*OPL.length|0],2500);sfx.horn();sfx.taiko()}
function opStep(dt){const o=OP;if(!o){mode='play';return}o.t+=dt;const u=o.u,t=o.t;u.run=t<.9?.5:Math.max(0,u.run-dt*3);if(t<.9){u.z+=dt*1.3;u.gp+=dt*3}u.sw=t>1.1&&t<1.6?1-(t-1.1)*1.3:0;const at=(k,s,f)=>{if(o.k===k&&t>s){o.k++;f()}};
  at(0,1.1,()=>{sfx.yell(0,1,0);sfx.taiko()});at(1,2.5,()=>{say('えい、えい……','',1300);sfx.taiko();sfx.yell(-.3,.6,.2)});at(2,3.7,()=>{say('おう！！','',900);o.h=t;sfx.cry(.36);sfx.taiko();sfx.thud(0)});at(3,4.6,()=>{say('おう！！','',800);o.h=t;sfx.cry(.4);sfx.taiko();sfx.thud(0)});
  const q=o.h?Math.max(0,Math.sin(Math.min(1,(t-o.h)/.45)*PI)):0;for(const m of o.ms){m.hop=q*(.16+(m.ph%1)*.12);m.kick=-q*.6}if(t>5.5)opEnd()}
function opCam(asp){const o=OP,t=o.t;let x,y,z,X,Y,Z;if(t<2.5){const u=o.u;x=u.x+1.5-t*.2;z=u.z+(asp<1?4.3:3.5)-t*.15;y=gy(x,z)+1.15;X=u.x-.25;Y=gy(u.x,u.z)+1.42;Z=u.z;cam.fov=asp<1?56:42}else{const s=t-2.5;x=o.mx-6+s*1.1;z=o.mz-6.2;y=gy(x,z)+2.1;X=o.mx+1.5;Y=gy(o.mx,o.mz)+1.05;Z=o.mz+3;cam.fov=asp<1?64:50;if(o.h&&t-o.h<.3)y+=rr(-.03,.03)}cam.position.set(x,y,z);cam.lookAt(X,Y,Z);rig.visible=false}
function opEnd(){const o=OP;OP=null;if(!o)return;for(const m of o.ms){m.hop=0;m.kick=0}for(const u of units)if(u.op8)u.nd=u.op8=0;document.body.classList.remove('cine');$('opk').hidden=true;$('msg').className='';if(mode==='open')mode='play';if(o.back[0])say(o.back[0],o.back[1],2600);if(S&&EHS){sfx.horn();for(let i=0;i<4;i++)later(i*260,sfx.taiko)}}
/* ----- つなぎ ----- */
part('g8',merge([at(Cy(.05,.05,2.6,6),'#5a4028',0,1.3,0),at(Bx(.9,.6,.03),'#ffc24a',.47,2.25,0),at(To(.9,.07,PI*2,6,28),'#ffc24a',0,.12,0,PI/2)]),new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),2,false);
function step8(dt){if(!S||mode!=='play'||S.gen||S.tut)return;if(!S.sqI){if(HS.length)HS.length=0;return}ahStep(dt);ehStep(dt)}
function draw8(){if(!S||mode==='title')return;if(OP&&OP.t<2.5)drawUnit(OP.u);let g=null;const c=$('cmd');if(mode==='play'&&!c.hidden&&c.dataset.t==='mono')g=aim9();else if(mode==='play'&&S.sqI&&!c.hidden&&c.dataset.t==='go')g=aim8();else if(S.go8&&S.go8.t>T)g=[S.go8.x,S.go8.z];if(g){J(M2,null,g[0],gy(g[0],g[1]),g[1],0,P.yaw);put('g8',M2,cWh)}}
function reset8(){HS.length=0;EHS=null;OP=null;cg='all';S.fmB=0;S.flT=0;S.go8=null;for(const m of mates)m.s8=null;$('opk').hidden=true;cmdT('go');cmdG('all')}
function cmdT(t){$('cmd').dataset.t=t;for(const b of document.querySelectorAll('#cmd [data-ct]'))b.classList.toggle('on',b.dataset.ct===t)}function cmdG(g){cg=g;for(const b of document.querySelectorAll('#cmd [data-cg]'))b.classList.toggle('on',b.dataset.cg===g)}
function ui8(){$('cmd').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b||b.dataset.c)return;e.preventDefault();e.stopPropagation();if(b.dataset.ct){sfx.click();cmdT(b.dataset.ct)}else if(b.dataset.cg){sfx.click();cmdG(b.dataset.cg)}},true);
  const sk=()=>{if(mode==='open'&&OP&&OP.t>.35){opEnd();return true}};addEventListener('pointerdown',e=>{if(sk()){e.preventDefault();e.stopPropagation()}},true);addEventListener('keydown',e=>{if(sk()){e.preventDefault();e.stopImmediatePropagation()}},true)}

/* ===== スマホの画面が勝手に拡大されるのを止める（2回たたく、2本指でつまむ、入力欄） ===== */
function ui9(){const no=e=>{if(e.cancelable)e.preventDefault()},o={passive:false};
  /* iPhoneは「拡大禁止」の設定を無視するので、拡大の動きそのものを止める */
  for(const k of ['gesturestart','gesturechange','gestureend'])document.addEventListener(k,no,o);
  document.addEventListener('dblclick',no,o);
  document.addEventListener('touchmove',e=>{if(e.touches.length>1||mode==='play'||mode==='open')no(e)},o);
  let lt=0;document.addEventListener('touchend',e=>{const t=e.timeStamp,q=t-lt<380;lt=t;const s=e.target,b=s.closest&&s.closest('button,a,input,select,label');if(mode==='play'||mode==='open'){if(s===cv||s.closest&&s.closest('#touch,#stick,#cmd,#aid')||!b)no(e)}else if(q&&!b)no(e)},o);
  /* それでも拡大されたら、もとの大きさへもどす */
  const v=window.visualViewport,m=document.querySelector('meta[name=viewport]');if(v&&m&&touch){const c=m.content;let w=0;const fix=()=>{if(v.scale<1.02||performance.now()<w)return;w=performance.now()+700;if(document.activeElement&&document.activeElement.tagName==='INPUT'&&mode!=='play')return;m.content=c.replace(/,?(maximum|minimum)-scale=[\d.]+/g,'')+',minimum-scale=1,maximum-scale=1.0001';setTimeout(()=>{m.content=c;scrollTo(0,0)},60)};v.addEventListener('resize',fix);v.addEventListener('scroll',fix)}}

/* ===== 旗取り合戦：今なにをするかを、光の柱・矢印・距離・ボタンで教える ===== */
const FA=[0,-20],FB=[0,-128];const flB=new THREE.Group();{const m=o=>new THREE.MeshBasicMaterial({color:'#ffc24a',transparent:true,opacity:o,depthWrite:false,fog:false,side:THREE.DoubleSide}),a=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,26,16,1,true),m(.3)),b=new THREE.Mesh(new THREE.RingGeometry(2.7,3.1,40).rotateX(-PI/2),m(.8));a.position.y=13;b.position.y=.16;flB.add(a,b);for(const q of flB.children)q.frustumCulled=false;flB.visible=false;scene.add(flB)}
/* 今の行き先と、することの文 */
function flGoal(){const th=units.find(u=>u.thf&&!u.dead);if(S.fs===2&&th)return[th.x,th.z,'自分の旗を取り返せ'];if(S.fs===1&&S.fp)return[S.fp[0],S.fp[1],'落ちた旗を拾え'];if(S.hf)return[...FA,'自分の旗へ持ち帰れ'];return[...FB,'敵の旗を抜け']}
function flTake(){if(!S||S.hf||mode!=='play'||P.dn)return;S.hf=1;S.flP=0;say('敵の旗を取った！','光の柱まで走り、自分の旗へ持ち帰れ',2600);sfx.wood(0);sfx.cry(.24);vibe(50);for(let i=0;i<lv3(4,6,8);i++){const u=spawn('foot',P.x+rr(-9,9),P.z-rr(9,16),{extra:true});if(u)Object.assign(u,{gun:false,tg:P,dp:-99,v:rr(4.6,5.4)})}}
const flNear=()=>S_('hata')&&!S.hf&&!P.dn&&Math.hypot(P.x-FB[0],P.z-FB[1])<3.1;
/* そばにいるだけでも、1秒半で抜ける。ボタンならすぐ抜ける */
function flStep(dt){if(flNear()){S.flP=(S.flP||0)+dt/1.5;if(S.flP>=1)flTake()}else S.flP=0}
function draw10(){const on=S&&S_('hata')&&(mode==='play'||mode==='paused'),e=$('hg');flB.visible=!!on;if(!on){if(!e.hidden)e.hidden=true;for(const p of poles)p.scale.setScalar(1);return}
  const g=flGoal(),d=Math.hypot(g[0]-P.x,g[1]-P.z);flB.position.set(g[0],gy(g[0],g[1]),g[1]);flB.children[0].material.opacity=.24+.1*Math.sin(T*4)+(d<6?-.12:Math.min(.3,d/260));flB.children[0].scale.x=flB.children[0].scale.z=1+d/40;e.hidden=false;const a=Math.atan2(g[0]-P.x,-(g[1]-P.z))+P.yaw,t=g[2]+'|'+Math.round(d);e.children[0].style.transform=`rotate(${a}rad)`;if(e.v!==t){e.v=t;e.children[1].textContent=g[2];e.children[2].textContent=Math.round(d)+'m'}
  /* 持っている旗は、左の手もとに見える */
  const q=poles[1];q.visible=true;if(S.hf&&!CM){const s=Math.sin(P.yaw),c=Math.cos(P.yaw),f=1.5,l=-Math.tan(cam.fov*PI/360)*cam.aspect*f*(cam.aspect<1?.62:.74);q.scale.setScalar(cam.aspect<1?.2:.24);q.rotation.y=P.yaw;q.position.set(P.x-s*f+c*l,gy(P.x,P.z)+(P.lh||0)+(cam.aspect<1?.84:.72)+Math.abs(Math.sin(T*7))*Math.min(.05,(P.sp||0)*.012),P.z-c*f-s*l)}else{q.scale.setScalar(1);q.rotation.y=0}}

/* ===================================================================
   リアルな絵：光のにじみ、色の仕上げ、足もとの草、足もとの影
   =================================================================== */
var FX=null;
/* 足もとの影：地面から浮いて見えないように、うすい影をしく */
part('bl',new THREE.PlaneGeometry(1,1).rotateX(-PI/2),(()=>{const k=document.createElement('canvas');k.width=k.height=64;const g=k.getContext('2d'),q=g.createRadialGradient(32,32,2,32,32,31);q.addColorStop(0,'rgba(0,0,0,.72)');q.addColorStop(.45,'rgba(0,0,0,.4)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);return new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(k),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6})})(),240,false);
parts.bl.m.renderOrder=1;const cBl=C$('#0a0806');
function blob(u){if(u.hop>.5||u.tgt||mode==='title'&&u.z<-60)return;const x=u.r?u.r.x:u.x,z=u.r?u.r.z:u.z,d=(x-cam.position.x)**2+(z-cam.position.z)**2;if(d>1500)return;if(cull&&(x-cam.position.x)*cfx+(z-cam.position.z)*cfz<-2)return;const c=u.kind==='cav'&&!u.noHorse;J(M3,null,x,gy(x,z)+.035,z,0,u.yaw||0);M3.scale(SC.set(c?1.5:u.r?1.5:1.05,1,c?2.9:u.r?1.5:1.05));put('bl',M3,cBl)}
/* 足もとの草：自分のまわり13mに、細い草をまわしながら植える */
const NGW=19;const NGR=(()=>{const n=touch?1500:2600,P0=[],C0=[],N0=[];for(let i=0;i<8;i++){const a=i*2.4+.3,q=.02+i*.013,x=Math.cos(a)*q,z=Math.sin(a)*q,h=.12+(i*37%8)*.021,w=.0065+(i%3)*.002,b=.35+(i%4)*.22,X=t=>x+Math.cos(a)*h*b*t*t,Z=t=>z+Math.sin(a)*h*b*t*t,sx=-Math.sin(a)*w,sz=Math.cos(a)*w,q3=(t,k)=>[X(t)+sx*k,h*t,Z(t)+sz*k],A=[q3(0,-1),q3(0,1),q3(.55,-.8),q3(.55,.8),q3(1,0)],s0=[.3,.3,.82,.82,1.25];for(const f of [[0,1,2],[1,3,2],[2,3,4]])for(const j of f){P0.push(...A[j]);C0.push(s0[j],s0[j],s0[j]*.86);N0.push(Math.cos(a)*.25,1,Math.sin(a)*.25)}}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));g.setAttribute('color',new THREE.Float32BufferAttribute(C0,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(N0,3));const m=new THREE.InstancedMesh(g,SEA.grass[0].material,n);m.frustumCulled=false;m.receiveShadow=true;m.castShadow=false;m.instanceMatrix.setUsage(THREE.DynamicDrawUsage);const b=[];for(let i=0;i<n;i++){b.push([R()*NGW,R()*NGW,1e9,1e9,rr(.75,1.5),R()*6]);m.setColorAt(i,col('#fff'))}scene.add(m);return{m,b,k:''}})();
const NGRC=['#7f8446','#9d9857','#697238','#59622f','#a99b60'].map(col);
function nearG(){const g=NGR,on=lite===0&&ql!=='low'&&SEA.grass[0].visible&&!(P.air)&&mode!=='how';g.m.visible=on;if(!on)return;const cx=cam.position.x+(cull?cfx*6:0),cz=cam.position.z+(cull?cfz*6:0),fr=g.k!==(SEA.k||'natsu');let ch=false;if(fr){g.k=SEA.k||'natsu';const c=new THREE.Color(),k=g.k;g.b.forEach((q,i)=>{c.copy(NGRC[i%5]).multiplyScalar(.7+(i*7%10)*.05);if(k==='sakura')c.lerp(col('#8fbf4a'),.35);if(k==='momiji')c.lerp(col('#c98f3a'),.55);if(k==='yuki')c.lerp(col('#e6ebf0'),.75);g.m.setColorAt(i,c);q[2]=1e9});g.m.instanceColor.needsUpdate=true}
  for(let i=0;i<g.b.length;i++){const q=g.b[i],x=cx+(((q[0]-cx)%NGW)+NGW)%NGW-NGW/2,z=cz+(((q[1]-cz)%NGW)+NGW)%NGW-NGW/2;if(Math.abs(x-q[2])<.01&&Math.abs(z-q[3])<.01)continue;q[2]=x;q[3]=z;const hide=z>-2.15&&z<2.6&&Math.abs(x)<22||Math.abs(z-rz(x))<3.3||PLT&&Math.abs(PLT(x,z))>.02,d=fbm(x/7+50,z/16,4),s=hide?0:q[4]*(d>.62?.5:1)*(1+vn(x*.4+9,z*.4+3)*.7);O.position.set(x,gy(x,z)-.015,z);O.rotation.set(0,q[5],0);O.scale.set(s*1.15,s,s*1.15);O.updateMatrix();g.m.setMatrixAt(i,O.matrix);ch=true}if(ch)g.m.instanceMatrix.needsUpdate=true}
/* 画面の仕上げ：明るい所のにじみ、明暗と色の調子、ふちの暗さ、細かい粒 */
function mkFX(){if(!ren.capabilities.isWebGL2)return null;const g=ren.getContext();if(!g.getExtension('EXT_color_buffer_float')&&!g.getExtension('EXT_color_buffer_half_float'))return null;
  const o={type:THREE.HalfFloatType,depthBuffer:false,generateMipmaps:false},A=new THREE.WebGLRenderTarget(4,4,{...o,depthBuffer:true,samples:touch?2:4}),B=[0,1].map(()=>new THREE.WebGLRenderTarget(4,4,o)),q=new THREE.Mesh(new THREE.PlaneGeometry(2,2)),sc=new THREE.Scene(),cm=new THREE.OrthographicCamera(-1,1,1,-1,0,1);q.frustumCulled=false;sc.add(q);
  const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',M=(f,u)=>new THREE.ShaderMaterial({vertexShader:vs,fragmentShader:'varying vec2 v;\n'+f,uniforms:u,depthTest:false,depthWrite:false,fog:false,toneMapped:false});
  const br=M('uniform sampler2D t;uniform vec2 p;void main(){vec3 s=vec3(0.);for(int i=0;i<4;i++){vec2 o=vec2(i==0||i==2?-1.:1.,i<2?-1.:1.);vec3 c=min(texture2D(t,v+o*p).rgb,vec3(9.));float l=max(c.r,max(c.g,c.b));s+=c*smoothstep(1.05,2.4,l);}gl_FragColor=vec4(s*.25,1.);}',{t:{value:null},p:{value:new THREE.Vector2()}});
  const bl=M('uniform sampler2D t;uniform vec2 p;void main(){vec3 s=texture2D(t,v).rgb*.2;s+=(texture2D(t,v+p*1.4).rgb+texture2D(t,v-p*1.4).rgb)*.2;s+=(texture2D(t,v+p*3.3).rgb+texture2D(t,v-p*3.3).rgb)*.13;s+=(texture2D(t,v+p*5.4).rgb+texture2D(t,v-p*5.4).rgb)*.07;gl_FragColor=vec4(s,1.);}',{t:{value:null},p:{value:new THREE.Vector2()}});
  const fi=M(`uniform sampler2D t,b;uniform float tm,nt;uniform vec2 p;
  void main(){vec3 c=texture2D(t,v).rgb;vec3 e=(texture2D(t,v+vec2(p.x,0.)).rgb+texture2D(t,v-vec2(p.x,0.)).rgb+texture2D(t,v+vec2(0.,p.y)).rgb+texture2D(t,v-vec2(0.,p.y)).rgb)*.25;c=max(vec3(0.),c+clamp((c-e)*.42,-.12,.12));c+=texture2D(b,v).rgb*.85;gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  c=clamp(gl_FragColor.rgb,0.,1.);float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*c*(3.-2.*c),.5*(1.-nt*.6));c=mix(vec3(dot(c,vec3(.3,.59,.11))),c,.84);c*=mix(vec3(.95,.985,1.05),vec3(1.045,1.,.93),smoothstep(.12,.72,l));vec2 w=v-.5;c*=1.-dot(w,w)*.3;c+=(fract(sin(dot(gl_FragCoord.xy+tm*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.022;gl_FragColor=vec4(c,1.);}`,{t:{value:A.texture},b:{value:B[0].texture},tm:{value:0},nt:{value:0},p:{value:new THREE.Vector2()}});fi.toneMapped=true;
  const V2x=new THREE.Vector2(),pass=(m,to)=>{q.material=m;ren.setRenderTarget(to);ren.render(sc,cm)};
  return{fit(){ren.getDrawingBufferSize(V2x);const w=Math.max(2,V2x.x|0),h=Math.max(2,V2x.y|0);A.setSize(w,h);for(const b of B)b.setSize(Math.max(2,w>>2),Math.max(2,h>>2));fi.uniforms.p.value.set(1/w,1/h);br.uniforms.p.value.set(1/w,1/h);this.w=w>>2;this.h=h>>2},
    draw(){const sh=ren.shadowMap.autoUpdate;ren.setRenderTarget(A);ren.render(scene,cam);ren.shadowMap.autoUpdate=false;br.uniforms.t.value=A.texture;pass(br,B[0]);bl.uniforms.t.value=B[0].texture;bl.uniforms.p.value.set(1/this.w,0);pass(bl,B[1]);bl.uniforms.t.value=B[1].texture;bl.uniforms.p.value.set(0,1/this.h);pass(bl,B[0]);bl.uniforms.t.value=B[0].texture;bl.uniforms.p.value.set(2.2/this.w,0);pass(bl,B[1]);bl.uniforms.t.value=B[1].texture;bl.uniforms.p.value.set(0,2.2/this.h);pass(bl,B[0]);fi.uniforms.tm.value=T%7;fi.uniforms.nt.value=wx&&wx.nt?1:0;pass(fi,null);ren.shadowMap.autoUpdate=sh},free(){A.dispose();for(const b of B)b.dispose()}}}
let fxBad=0;function fxSet(){const on=lite===0&&(ql==='auto'||ql==='high')&&!fxBad;if(on&&!FX){try{FX=mkFX();if(FX)FX.fit();else fxBad=1}catch(e){fxBad=1;FX=null}}else if(!on&&FX){FX.free();FX=null;ren.setRenderTarget(null)}for(const m of detM){const d=lite===0&&ql!=='low'?1:0;if(m.defines.DET!==d){m.defines.DET=d;m.needsUpdate=true}}}
function drawAll(){fxSet();if(FX)try{FX.draw();return}catch(e){fxBad=1;FX=null;ren.setRenderTarget(null);window.ER6&&ER6.push('fx '+e.message)}ren.render(scene,cam)}

/* ===================================================================
   武器・敵・味方の追加：槍のたたきつけ、銃で受ける、鉄扇、手裏剣、投石ひも、手盾、
   盾の列、大男、太鼓役、逃げ射ちの騎馬、決死の隊、弓隊へのねらい、名のつく兵、倒れ方
   =================================================================== */
var KS=null;
function slam8(){return !!(S&&!S.gen&&P.cut===2&&(S.mel==='yari'||S.mel==='nagae'||S.mel==='jumonji'))}
function gunG(){return !!(S&&P.nf&&!P.blade&&!P.bow&&!S.gen&&!S.tut)}
/* ----- 鉄扇の形 ----- */
{const g=kat.w.tessen,m=std({color:'#2b2a2e',metalness:.8,roughness:.42,side:THREE.DoubleSide}),gd=std({color:'#a57a2e',metalness:.85,roughness:.4}),pa=std({color:'#8e1c12',roughness:.75,side:THREE.DoubleSide}),add=(q,mm)=>{const o=new THREE.Mesh(q,mm);o.frustumCulled=false;g.add(o);return o};
  for(let i=0;i<9;i++){const a=(i-4)*.17,o=add(Bx(.012,.004,.33).translate(0,0,.17),i%8?m:gd);o.rotation.y=a;o.position.y=i*.0012}
  {const f=[],v=(a,r)=>[Math.sin(a)*r,.007+((a*20|0)%2)*.004,Math.cos(a)*r];for(let i=0;i<16;i++){const a=-.7+i*.0875,b=a+.0875,p=[v(a,.13),v(a,.325),v(b,.13),v(b,.325)];f.push(...p[0],...p[1],...p[2],...p[1],...p[3],...p[2])}const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(f,3));q.computeVertexNormals();add(q,pa)}
  {const o=add(new THREE.CircleGeometry(.05,20).rotateX(-PI/2),std({color:'#e0b040',metalness:.5,roughness:.4,side:THREE.DoubleSide}));o.position.set(0,.013,.235)}
  const h=add(Cy(.014,.016,.16,8),gd);h.rotation.x=PI/2;h.position.z=-.06}
/* ----- 投げる物 ----- */
part('sk',merge([...[0,1].map(i=>at(Bx(.2,.012,.034),'#3a3c42',0,0,0,0,i*PI/2)),at(Cy(.03,.03,.014,10),'#24252a')]),mFix,40,false);part('is',new THREE.DodecahedronGeometry(.06,0),std({color:'#8a857a',roughness:1}),40,false);
const thOn=()=>!!(S&&!S.gen&&!S.tut&&!S.tk&&(S.item==='ishi'||S.item==='shuri'&&S.thN>0)&&!P.car);
function throw8(){if(mode!=='play'||P.dn||P.tsu||CM||P.vault||P.thW>T)return;const k=S.item==='shuri';if(k){S.thN--;P.thW=T+.24;hiss('bandpass',3200,5200,.12,.28,0,0,0,6)}else{P.thW=T+1.15;for(let i=0;i<2;i++)later(i*150,()=>hiss('bandpass',500,1300,.16,.25,0,0,0,3))}P.loud=T;P.kick=.25;
  later(k?0:330,()=>{if(mode!=='play'||P.dn)return;cam.updateMatrixWorld(true);cam.getWorldDirection(dir);const v=k?36:42,d=Math.min(P.fd||(k?15:28),k?30:60);dir.y+=4.9*d/(v*v);dir.normalize();V.set(.16,-.02,-.5).applyQuaternion(cam.quaternion).add(cam.position);bolts.push({x:V.x,y:V.y,z:V.z,vx:dir.x*v,vy:dir.y*v,vz:dir.z*v,pw:1,d:0,k8:k?'sh':'is'});if(!k){hiss('bandpass',900,400,.1,.4);shake=Math.max(shake,.2)}})}
/* ----- 倒され方：武器と、当たった向きで変わる ----- */
function die8(u,dx,dz){const r=u.r,k=KS,f=dx*Math.sin(u.yaw)+dz*Math.cos(u.yaw),s=f>.2?1:-1,cv=u.kind==='cav';r.lk=0;r.be=0;
  if(k.k==='gun'){if(k.head){r.vy=.5;r.vx*=.25;r.vz*=.3;r.va=s*rr(.8,1.8);r.lk=rr(.5,.95);r.be=rr(-.5,.5)}else{r.vy=rr(1.4,2.6);r.vx*=1.15;r.vz*=1.15;r.va=s*rr(4,6.5);r.be=rr(-.35,.35)}}
  else if(k.k==='thrust'){r.vy=.7;r.vx=dx*3.4;r.vz=dz*3.4;r.va=-s*rr(1.4,2.6);r.lk=rr(.3,.7)}
  else if(k.k==='slash'){const q=k.cut===1?-1:1;if(k.cut===2){r.vy=.4;r.vx*=.3;r.vz*=.3;r.va=rr(2,3);r.lk=rr(.5,.9)}else{r.vb=q*rr(4,6.5);r.be=q*rr(.9,1.35);r.vy=rr(1.2,2);r.va=s*rr(.8,1.8)}}
  else if(k.k==='slam'){r.vy=.1;r.vx=r.vz=0;r.va=rr(5,7);r.lk=rr(0,.5)}
  else if(k.k==='kana'){r.vy=rr(4,5.6);r.vx*=1.5;r.vz*=1.5;r.va=s*rr(7,10);r.vb=rr(-6,6);r.be=rr(-1.2,1.2)}
  else if(k.k==='is'){r.vy=.5;r.vx*=.4;r.vz*=.4;r.va=s*rr(1.5,2.6);r.be=rr(-1.1,1.1)}
  else{r.vy=.35;r.vx*=.3;r.vz*=.3;r.va=(R()<.5?s:-s)*rr(1.1,2);r.lk=rr(.4,.9);r.be=rr(-.8,.8)}
  if(cv){r.lk=0;r.vy=Math.max(r.vy,1.2)}}
/* ----- 敵の種類 ----- */
const gKn=(()=>{const L=[...arm(-1,[-.23,0,0],[-.27,-.16,.16],[-.03,-.06,.4]),...arm(1,[.23,0,0],[.25,-.18,.14],[.02,-.11,.33]),at(segLoft([0,-.16,.28],[0,.3,.68],.02,.024,8),'#2a1712'),at(segLoft([0,.28,.66],[0,.92,1.24],.042,.062,8),'#35363b'),at(Sp(.062,8,6),'#35363b',0,.92,1.24)];for(let i=0;i<5;i++)for(let j=0;j<6;j++){const k=i/4,a=j/6*PI*2+(i%2)*.5,w=.045+k*.016,y=mix(.36,.86,k),z=mix(.73,1.19,k);L.push(at(new THREE.ConeGeometry(.011,.03,4),'#8c8d92',Math.cos(a)*w,y+Math.sin(a)*w*.72,z-Math.sin(a)*w*.72))}return merge(L)})();
part('kn',gKn,mFix,6);
part('tk8',merge([at(loft([[0,0,-.3,.27,.27],[0,0,-.27,.3,.3],[0,0,0,.36,.36],[0,0,.27,.3,.3],[0,0,.3,.27,.27]],16),'#7a2a16'),at(new THREE.CircleGeometry(.285,20),'#e6d9b8',0,0,.302),at(new THREE.CircleGeometry(.285,20),'#e6d9b8',0,0,-.302,0,PI),at(new THREE.CircleGeometry(.1,16),'#1b1512',0,0,.306),at(new THREE.CircleGeometry(.1,16),'#1b1512',0,0,-.306,0,PI),...[-.29,.29].map(z=>at(To(.3,.018,PI*2,5,20),'#1c1613',0,0,z)),...[[-1,-1],[1,-1],[-1,1],[1,1]].map(([a,b])=>at(segLoft([a*.4,-.72,b*.24],[a*.22,-.2,b*.2],.028,.028,5),'#3c2a1c')),at(Bx(.9,.05,.05),'#3c2a1c',0,-.42,.22),at(Bx(.9,.05,.05),'#3c2a1c',0,-.42,-.22)]),mFix,4);
part('bt8',merge([at(segLoft([0,0,0],[.02,-.2,.12],.062,.056,8),cl),at(segLoft([.02,-.2,.12],[-.02,-.08,.36],.05,.038,8),'#57524d'),at(Sp(.036),SK,-.02,-.08,.36),at(segLoft([-.02,-.12,.34],[-.02,.12,.68],.013,.013,6),'#d8c08a'),at(Sp(.032),'#f0e6cc',-.02,.13,.69)]),mFix,8);
function draw8b(u){if(u.big){const q=u.wn>0?1-u.wn/1.05:0,a=u.r?-1.4:u.wn>0?-1.95*Math.min(1,q*1.5):u.rc8>0?mix(-1.95,.95,clamp((1.3-u.rc8)/.13,0,1)):-.35+Math.sin(T*2+u.ph)*.05;J(M2,M4,0,.42,0,a,0);put('kn',M2,cWh);return}
  if(u.r)return;for(const s of [-1,1]){J(M2,M4,s*.23,.4,0,-.35+Math.max(0,Math.sin(T*8+(s>0?PI:0)))*-.95,-s*.22);put('bt8',M2,cWh)}J(M2,null,u.x+Math.sin(u.yaw)*.86,gy(u.x,u.z)+.86,u.z+Math.cos(u.yaw)*.86,-.35,u.yaw);put('tk8',M2,cWh)}
function won8(u){if(u.big){S.score+=500;ach('oo');morale(6)}if(u.tai){S.score+=400;ach('tak');morale(6);feed('太鼓の敵を倒した！　敵の力が弱まった');let n=0;for(const e of units)if(n<5&&!e.dead&&e.bu>T&&R()<.5&&rout(e)){e.feint=false;n++}for(const e of units)e.bu=0}}
/* 金棒の大男：ゆっくり近づき、大きくふり上げて、まとめてなぎはらう */
function bigIn(x,z){const u=spawn('foot',x,z,{extra:true,x0:x,hp:lv3(8,12,16),max:16});Object.assign(u,{big:1,gun:false,sword:true,v:2.7,tx:x,dp:-99,c:C$('#3b2722'),wn:0,rc8:0});say('金棒の大男だ','ふり上げたら下がれ',1900);sfx.yell(pan3(x),.8,0);return u}
function bigStep(u,dt){u.stg=0;if(u.trip)u.trip=0;if(u.stun>0){u.stun-=dt*1.6;u.kick=.5;u.run*=1-Math.min(1,dt*6);if(u.wn>0&&u.stun>.8){u.wn=0;u.rc8=.6}return}u.kick=0;if(mode!=='play')return;
  if(u.rc8>0){u.rc8-=dt;u.run*=1-Math.min(1,dt*7);if(u.rc8<1.17&&!u.ht8){u.ht8=1;const x=u.x+Math.sin(u.yaw)*1.9,z=u.z+Math.cos(u.yaw)*1.9,n=near3(x,z);sfx.thud(pan3(x));if(n>.3)sfx.wood(pan3(x));shake=Math.max(shake,n*.9);dirt(x,gy(x,z),z,22,1.7);for(const m of [...mates,...(u.inn?allies:[])])if(!m.dead&&!m.helping&&Math.hypot(m.x-x,m.z-z)<2.1)fell(m,(m.x-u.x)*.6,(m.z-u.z)*.6,1.8);if(mode==='play'&&Math.hypot(P.x-x,P.z-z)<1.9&&(P.out||u.z>FZ-2.5))struck(u,28*(S.hard?1.3:1),true);else if(!P.out&&u.z>FZ-3)damageFence(5,u.x)}return}
  if(u.wn>0){u.wn-=dt;const g=u.tg;if(g)turn(u,Math.atan2(g.x-u.x,g.z-u.z),dt*.3);u.run*=1-Math.min(1,dt*7);if(u.wn<=0){u.rc8=1.3;u.ht8=0;sfx.yell(pan3(u.x),.7*near3(u.x,u.z),0);hiss('bandpass',300,900,.3,.5*near3(u.x,u.z),0,pan3(u.x),0,2)}return}
  u.q=(u.q||0)-dt;if(u.q<0){u.q=.4;u.tg=P.out&&!P.dn&&distP(u)<13?P:pick(mates,u,16)||(P.out?P:null)}const g=u.tg;if(g&&(g===P||!g.dead)){const d=Math.hypot(g.x-u.x,g.z-u.z);if(d>2.35)goTo(u,g.x,g.z,u.v,dt);else{u.wn=1.05;if(g===P){pts('大ぶりが来る');vo(BARK,.6,pan3(u.x),.1,.72)}}}
  else if(u.z<FZ-2.1)goTo(u,mix(u.x0,u.x0*.5,clamp((u.z+90)/80,0,1)),Math.min(FZ-1.9,u.z+3),u.v,dt);else{turn(u,0,dt);u.tg=null;u.wn=1.05}
  if(u.z>FZ-1.9&&!u.inn)u.z=FZ-1.9;bump(u,.6)}
/* 太鼓役：近くの敵が速く、強くなる */
function taiIn(x,z){const u=spawn('foot',x,z,{extra:true,x0:x,hp:2,max:2});Object.assign(u,{tai:1,gun:false,sword:true,post:1,hold:true,line:z,tx:x,run:0,dp:-99});feed('太鼓の敵がいる。近くの敵が強くなる');return u}
function taiStep(dt){let on=null;for(const u of units){if(!u.tai||u.dead)continue;on=u;turn(u,Math.atan2(P.x-u.x,P.z-u.z)*.6,dt*.4);u.stg=0;if(P.out&&u.z>P.z+24){u.gone=1;continue}if((u.bT=(u.bT||0)-dt)<0){u.bT=.78;const n=near3(u.x,u.z);tone('sine',105,42,.4,.2+n*.75,.6);for(const e of units)if(e!==u&&!e.dead&&!e.flee&&Math.hypot(e.x-u.x,e.z-u.z)<17)e.bu=T+1}}
  for(const e of units){if(e.dead)continue;if(e.bu>T){if(!e.bv){e.bv=e.v;e.v*=1.3}if(e.t>0)e.t-=dt*.55}else if(e.bv){e.v=e.bv;e.bv=0}}return on}
/* 逃げながら矢を射る騎馬 */
function hyIn(n){const s=R()<.5?-1:1;for(let i=0;i<n;i++){const x=clamp(P.x+s*rr(18,30),-42,42),u=spawn('cav',x,Math.max(CZ+8,P.z-rr(34,46)),{extra:true,x0:x});Object.assign(u,{hy:1,st8:0,sd8:s,v:9,hold:true,line:1e3,at8:rr(.4,1.2),tw:0})}feed('騎馬の弓隊だ。逃げながら射てくる')}
function hyStep(u,dt){const d=distP(u);u.rear=0;u.low=.15;if(!P.out||mode!=='play'){goTo(u,u.x+u.sd8*6,u.z-6,u.v,dt);u.gp-=dt*u.v*.98;return}if(d>80){u.gone=1;return}
  const ax=(u.x-P.x)/(d||1),az=(u.z-P.z)/(d||1);if(u.st8===0){goTo(u,P.x+ax*9-az*u.sd8*9,P.z+az*9+ax*u.sd8*9,u.v,dt);if(d<17){u.st8=1;u.at8=.3}}else{let x=u.x+ax*7-az*u.sd8*4,z=u.z+az*7+ax*u.sd8*4;if(Math.abs(x)>42){x=u.x*.9;z=u.z-7}goTo(u,x,Math.min(z,FZ-3),u.v,dt);if(d>33)u.st8=0}
  u.gp-=dt*u.v*.98;bump(u,.7);u.tw=wrap(Math.atan2(P.x-u.x,P.z-u.z)-u.yaw);u.tw=clamp(u.tw,-2.7,2.7);if(d<32&&(u.at8-=dt)<0){u.at8=lv3(2.6,1.9,1.5)*rr(.85,1.2);const t=2.6,e=lv3(2.2,1.5,1.1);arrow(u.x,u.z,2.3,P.x+P.wvx*t*.8+rr(-e,e),P.z+P.vz*t*.8+rr(-e,e),0);hiss('bandpass',1500,500,.12,.4*near3(u.x,u.z),0,pan3(u.x),0,3)}
  if(R()<dt*8)smoke.emit(u.x,gy(u.x,u.z)+.15,u.z,0,.8,0,.4,1.4,1,cD,.3)}
/* 盾をならべて進む隊：前からは防がれる */
function wallIn(x,z,stop){const c=company(x,z,stop);c.v=1.9;c.wl=1;const l=c.l,n=Math.min(6,l.length-1);l.forEach((u,i)=>{if(!i){u.slx=0;u.slz=-3;return}const f=i<=n;u.slx=f?(i-(n+1)/2)*.92:((i-n-1)-(l.length-n-2)/2)*1.05;u.slz=f?0:-1.45;u.x=x+u.slx;u.z=z+u.slz;if(f){u.sh=4;u.wl8=1;u.sword=true;u.v=3}});feed('盾をならべた隊が来る。横へ回れ');return c}
/* 決死の隊：白い鎧。最後の一人まで下がらない */
function kesIn(x,z,stop){const c=company(x,z,stop);c.ks=1;for(const u of c.l){u.ks=1;u.c=C$('#d9d0bd');u.hp=u.max=u.cap?5:3}feed('白い鎧は決死の隊。最後の一人まで下がらない');sfx.taiko();return c}
/* 出てくる順番 */
function ev8(dt){if(!OPEN4()||S.xm==='rear'||P.dis||lord&&!lord.dead&&S.camp)return;if(S.as&&P.z<CZ+48&&P.out)return;if((S.e8T=(S.e8T??rr(13,20))-dt)>0)return;S.e8T=lv3(34,27,21)*rr(.85,1.2);const open=P.out&&(S.as||S.xm),L=open?['big','tai','hy','wall','kes','oni']:['big','tai','wall'],k=L.filter(k=>k!==S.e8L&&!(k==='tai'&&units.some(u=>u.tai&&!u.dead))&&!(k==='big'&&units.some(u=>u.big&&!u.dead)))[R()*(L.length-1)|0]||'wall';S.e8L=k;
  const x=open?clamp(P.x+rr(-13,13),-34,34):rr(-9,9),z=open?Math.max(CZ+14,P.z-rr(27,33)):-rr(52,60);if(!open&&!S.wave&&k!=='wall'&&S.kind==='main'){S.e8T=12;return}
  if(k==='big')bigIn(x,z);else if(k==='tai')taiIn(x,open?z:-rr(44,50));else if(k==='hy')hyIn(lv3(1,2,3));else if(k==='wall')wallIn(x,z-(open?4:0),open?Math.min(P.z-7,z+20):-20);else if(k==='oni')oniIn(x,z-4,Math.min(P.z-7,z+20));else kesIn(x,z-4,Math.min(P.z-7,z+20))}
/* ----- 弓隊に、ねらう場所を教える ----- */
function aim9(){const cp=Math.cos(P.pitch),sp=Math.sin(P.pitch),y0=gy(P.x,P.z)+1.68+(P.lh||0);let t=8;for(;t<74;t+=.8)if(y0+sp*t<gy(P.x-Math.sin(P.yaw)*cp*t,P.z-Math.cos(P.yaw)*cp*t))break;return[clamp(P.x-Math.sin(P.yaw)*cp*t,-44,44),P.z-Math.cos(P.yaw)*cp*t]}
function yaAt(){if(mode!=='play'||!S||S.tut||S.gen||S.tk||P.dn)return true;if(P.yaW>T){pts('弓隊は矢をつがえている　あと'+Math.ceil(P.yaW-T));return true}const g=aim9(),n=lv3(34,30,26);P.yaW=T+15;$('cmd').hidden=true;S.go8={x:g[0],z:g[1],t:T+4};feed('弓隊、あそこをねらえ！');sfx.yell(0,.6,0);for(let i=0;i<n;i++)later(300+R()*700,()=>{if(mode==='play')arrow(P.x+rr(-9,9),P.z+rr(9,15),3,g[0]+rr(-4.2,4.2),g[1]+rr(-4.2,4.2),1)});later(420,()=>sfx.arrows(0));later(900,()=>sfx.arrows(.3));return true}
/* ----- 最後まで残った兵に、名がつく ----- */
const NN8=['源太','小六','平助','三吉','長兵衛','佐吉','新八','彦七','孫六','喜助','久蔵','仁平','藤吉','勘太','六助','伝蔵','清七','市松','半蔵次','五郎太'];let N8=store.get('n8',[]);if(!Array.isArray(N8))N8=[];
const n8On=()=>S&&!S.gen&&!S.tut&&!S.day&&!red()&&!S_('mato','yabu','kiba','haya','kan','yado','tou','duel','ro','naka','fune');
function n8In(){let j=0;for(const m of mates){if(m.rt||m.vip||m.umb)continue;m.d8=0;if(m.n8||m.k8b){m.n8=null;m.kab=m.jin=false;m.k8b=0}}if(!n8On()||S.tab8!=null)return;for(const q of N8){const m=mates.find(m=>!m.rt&&!m.vip&&!m.umb&&!m.n8&&(j++,j>2));if(!m)break;m.n8=q.n;m.nh=3+Math.min(3,q.w|0);m.kab=true;m.jin=(q.w|0)>=3;m.k8b=1}if(N8.length)later(9000,()=>{if(mode==='play'&&mates.some(m=>m.n8))feed('名のある兵が'+mates.filter(m=>m.n8).length+'人、いっしょに戦う')})}
function n8Hit(a,dx,dz){if(S.tab8!=null)return tbHit(a,dx,dz);if(--a.nh>0){shove(a,dx,dz,.4,2.4);sfx.clang(pan3(a.x),.3);return true}N8=N8.filter(q=>q.n!==a.n8);store.set('n8',N8);feed(a.n8+'が討たれた');a.n8=null;return false}
function n8Win(){if(S.tab8!=null||!n8On()||!S.sqI)return;for(const q of N8)if(mates.some(m=>m.n8===q.n&&!m.dead))q.w=(q.w|0)+1;const l=mates.filter(m=>!m.rt&&!m.vip&&!m.umb&&!m.n8&&!m.dead&&!m.d8).sort(()=>R()-.5),fr=NN8.filter(n=>!N8.some(q=>q.n===n)),a=[];while(a.length<2&&N8.length<6&&l.length&&fr.length){l.pop();const n=fr.splice(R()*fr.length|0,1)[0];N8.push({n,w:0});a.push(n)}store.set('n8',N8);if(N8.length>=5)ach('nok');if(a.length)S.nn=`最後まで生き残った兵に、「${a.join('」「')}」の名がつきました。次の戦も、いっしょに戦います。`}
/* ----- 毎こま ----- */
function step11(dt){if(!S||mode!=='play'||S.gen||S.tut)return;if(P.guard&&!P.blade&&!gunG()){P.guard=false;$('bA').className=''}taiStep(dt);ev8(dt);if(S.item==='tate'&&P.blade&&!P.ride){const b=$('bT');if(!b.hidden)seth(b,'盾で<br>なぐる')}}
function reset11(){S.thN=15;S.e8T=rr(13,20);S.tsn=0;P.yaW=P.thW=0;KS=null;n8In()}

/* ===================================================================
   史実の長篠：柵づくりから総崩れまで、史料の順番のとおりに通して戦う
   =================================================================== */
const rkEl=$('rk');let rkT9=0;
function rk(h,t,src='信長公記より',sec=11){rkEl.innerHTML=`<b>${h}</b>${src?`<small>${src}</small>`:''}<p>${t}</p>`;rkEl.hidden=false;rkT9=sec;document.body.classList.add('rkon')}
/* 空と日ざしを、少しずつ変える */
let tw13=null,sp13=[.8,.26];const mC=(a,b,k)=>'#'+col(a).clone().lerp(col(b),k).getHexString();
function sky13(sx,w,sec=0){if(!sec){sp13=sx;setS13(sx);weather(w);tw13=null;return}tw13={a:wx,b:w,s:sp13,e:sx,t:0,d:sec}}
function setS13([x,y]){SUN.set(x,y,-.62).normalize();sun.position.copy(SUN).multiplyScalar(65).add(sun.target.position)}
function skyT13(dt){const q=tw13;if(!q)return;q.t+=dt;const k=Math.min(1,q.t/q.d),a=q.a,b=q.b,m=(p)=>mix(a[p],b[p],k);sp13=[mix(q.s[0],q.e[0],k),mix(q.s[1],q.e[1],k)];setS13(sp13);if(k>=1){weather(b);tw13=null;return}weather({...b,fog:mC(a.fog,b.fog,k),sc:mC(a.sc,b.sc,k),den:m('den'),sun:m('sun'),hemi:m('hemi'),dk:m('dk'),tn:a.tn.map((v,i)=>mix(v,b.tn[i],k)),nt:0,rain:0})}
function fade13(f){$('blk').style.opacity=1;setTimeout(()=>$('blk').style.opacity=0,700);f()}
const RP=[-1.55,0,1.55];
const quiet=()=>{S.q8=1;S.mor=Math.max(S.mor,50)};
function clear13(){for(const u of units)if(!u.dead)u.gone=1;for(let i=units.length-1;i>=0;i--)if(units[i].gone)units.splice(i,1);cos.length=0;gts.length=0;arrows.length=0}
function heal13(){S.cap=100;S.php=100;S.ya=S.maxYa;S.fence=Math.min(CONFIG.fenceHp,S.fence+35);fenceFx.fix(S.fence/CONFIG.fenceHp);P.wA=P.wL=0;S.fallen=0;S.stn=0}
/* 五つの隊 */
const WV=[
  {n:'一番　山県昌景',c:'卯の刻すぎ',s:'推し太鼓を打って、かかってくる',x:'山県昌景が太鼓を打って攻めたが、鉄砲にさんざん撃たれて引いた。',tai:1,foot:.4,r:.55},
  {n:'二番　武田信廉',c:'辰の刻すぎ',s:'こちらが引けば進み、進めば引く',x:'信廉は勝頼のおじ。引けば進み、進めば引いたが、半分より多くが撃たれた。',foot:.55,feint:1,r:.5},
  {n:'三番　小幡の赤武者',c:'巳の刻',s:'赤い鎧。馬のあつかいがうまい',x:'赤い武具の小幡一党が馬で来た。味方は身をかくし、鉄砲で待った。',foot:.12,r:.5},
  {n:'四番　武田信豊の黒武者',c:'午の刻',s:'黒い武具でそろえた隊',x:'信豊の一党は、黒い武具でそろえて攻めてきた。',foot:.3,r:.5},
  {n:'五番　馬場信春',c:'午の刻すぎ',s:'推し太鼓。最後の大きな攻め',x:'馬場信春も太鼓を打って攻めたが、鉄砲に多くが倒された。',tai:1,foot:.3,r:.5}];
function wvIn(i){const w=WV[i];S.wave=i;S.q8=0;S.left=Math.round(WAVES[i].n*lv3(1.05,1.4,1.65)+4);S.n13=S.left;S.next=1.2;S.wd=0;S.k13=0;S.st='hold';heal13();P.chg=0;say(w.n,w.s,3000);rk(w.c,w.x);sfx.horn();for(let k=0;k<3;k++)later(300+k*420,sfx.taiko);later(1500,()=>sfx.cry(.2));for(let k=0;k<8;k++)spawnExtra(-rr(40,60));company(-9,-66,-28);company(9,-72,-26);if(w.tai)later(4000,()=>{if(mode==='play'&&S.wave===i)taiIn(rr(-7,7),-48)});if(i===3||i===4)later(9000,()=>{if(mode==='play'&&S.wave===i&&!S.wd)wallIn(rr(-8,8),-74,-19)})}
function wvStep(dt){const w=WV[S.wave],W1=WAVES[S.wave];if(S.wd){S.wd+=dt;return S.wd>8.5}
  S.next-=dt;const live=units.filter(alive);if(S.left>0&&live.length<26&&(S.next<0||live.length<2&&S.pt>6)){const n=Math.min(S.left,Math.max(2,Math.round(W1.squad*rr(.8,1.25)))),cx=rr(-16,16);for(let i=0;i<n;i++){const o=(i%2?1:-1)*Math.ceil(i/2);R()<w.foot?spawn('foot',cx+o*2+rr(-.5,.5),-92-rr(0,8)):spawn('cav',cx+o*2.3+rr(-.4,.4),-132-Math.abs(o)*2.2)}S.left-=n;S.next=W1.gap*lv3(1.1,.95,.8);if(R()<.5)sfx.cry(.1)}
  if(w.feint&&(S.fT=(S.fT??9)-dt)<0){S.fT=rr(10,14);let n=0;for(const u of units)if(n<8&&!u.dead&&u.kind==='foot'&&!u.co&&!u.inn&&u.z>-45&&distP(u)>7&&rout(u)){u.feint=true;u.sck=1;n++}if(n>2)feed('敵が引いていく。さそいかもしれない')}
  if(S.left<=0&&live.length<=Math.max(3,S.n13*.2)||S.pt>105){S.wd=.01;S.q8=1;let n=0;for(const c of cos)coRout(c);for(const u of units)if(!u.dead){u.tai=0;u.co=null;u.hold=false;u.post=0;u.cl=null;if(u.inn){u.inn=false;u.z=FZ-1.2}if(rout(u)){u.feint=false;u.sck=1;n++}else if(u.kind==='foot')u.gone=1}S.score+=1200;morale(12);say('隊が引いていく',['山県の隊が、くずれて下がる','信廉の隊が、半分より多くを失って下がる','赤武者が、馬の向きを変えて下がる','黒武者が、煙の向こうへ下がる','馬場の隊が下がる。次の新手は、もういない'][S.wave],2600);sfx.horn()}return false}
const PH=[
  {k:'柵づくり',h:()=>`縄をしばる ${S.tie||0}/3`,in(){clear13();quiet();sky13([-.6,.32],WX[3]);S.tie=0;S.tb=[0,0,0];rk('十九日　設楽','信長は約三万の兵を、敵から見えない低い所に置き、馬をふせぐ柵を作らせた。','信長公記より',14);later(900,()=>feed('左右に動いて、ゆるんだ縄をしばろう'))},st(){return S.tie>=3&&S.pt>3}},
  {k:'二十日の夜',h:()=>'二十日　戌の刻',in(){clear13();quiet();sky13([-.62,.5],WX[6]);rk('二十日　夜八時ごろ','酒井忠次の約四千人が、南の山道へ。ねらいは、長篠城を見下ろす鳶ヶ巣山。','信長公記より',12);sfx.far&&0},st(dt){S.mr=(S.mr||0)+dt;for(let i=0;i<26;i++)if(R()<dt*9){const x=26+i*2.1-S.mr*1.6,z=-58-i*1.1;fire.emit(x,gy(x,z)+1.7,z,0,.5,0,.3,.1,.32,cF2,.9)}return S.pt>12.5}},
  {k:'夜明け',h:()=>'二十一日　夜明け',in(){clear13();quiet();sky13([.8,.2],WX[0]);rk('二十一日　日の出','勝頼は約一万五千で川をこえ、十三か所に分かれて西を向いた。');for(let i=0;i<4;i++){const c=company(-24+i*16,-86-(i%2)*8,-58);c.v=2.2;c.w=99}later(6000,()=>{for(let k=0;k<4;k++)later(k*700,sfx.taiko)});later(9000,()=>{say('構えて待て','「命令するまで撃つな」と声が飛ぶ',2600)})},st(){for(const c of cos)if(c.st!=='march')c.t=0;return S.pt>15}},
  ...[0,1,2,3,4].flatMap(i=>[...(i===1?[{k:'鳶ヶ巣山',h:()=>'山に煙が上がる',in(){quiet();sky13([.55,.42],WX[1],10);heal13();rk('朝八時ごろ','酒井忠次の隊が山に上がり、鉄砲を撃ちこんだ。城を囲む武田の小屋も焼いた。','信長公記より',12);for(let k=0;k<12;k++)later(600+k*330+R()*200,()=>sfx.far(.6,.7));later(3500,()=>herald('鳶ヶ巣山の砦が落ちました。長篠城は救われましたぞ'))},st(){smk13();return S.pt>13}}]:[]),...(i===2?[{k:'さそい出す',h:()=>S.lu?'柵へもどれ':'敵をさそえ',in(){S.q8=0;S.lu=0;heal13();sky13([.36,.6],WX[1],12);rk('足軽を出す','信長は大部隊を出さず、足軽だけを柵の外へ出した。「柵を越える」で外へ出よう。','信長公記より',12);S.st='adv';S.stT=20;const c=company(rr(-6,6),-52,-34);c.w=99;S.lc=c},st(){if(P.out&&P.z<-13)S.lu=1;if(S.lu&&!S.l2){S.l2=1;say('敵がさそいに乗った','柵の中へもどれ',2000);for(const c of cos){c.st='charge';for(const u of c.l)u.v=rr(4.6,5.4)}S.st='back';S.stT=14;S.score+=800}if(S.lu&&!P.out&&!P.vault){S.l2=0;S.score+=800;return true}if(S.pt>42&&!P.out||S.pt>60){feed('ほかの足軽が、敵をさそい出した');return true}return false}}]:[]),
    {k:WV[i].n,h:()=>S.wd?'敵が下がった':`${WV[i].n.slice(0,2)}　のこり${S.left+units.filter(alive).length}`,in(){if(i===0)sky13([.7,.32],WX[1],25);if(i===3)sky13([.05,.7],WX[1],20);if(i===4)sky13([-.12,.68],WX[3],25);wvIn(i)},st:wvStep}]),
  {k:'総くずれ',h:()=>`追え　${Math.min(S.g13,S.kills-S.k0)}/${S.g13}`,as:1,in(){if(!S.out13){S.out13=1;fade13(()=>{clear13();P.out=true;P.x=0;P.z=-7;P.yaw=P.pitch=0;P.vault=null;P.tsu=null;P.bow=false;setBlade(true);mates.forEach(m=>{m.x=m.ox;m.z=-8-rr(0,9);m.hx=m.ox;m.hz=-12;m.dead=0;m.r=null;m.tg=null;m.wall=null})})}else clear13();S.q8=0;S.front=-22;S.k0=S.kills;S.g13=lv3(18,26,32);heal13();sky13([-.3,.6],WX[1],6);say('総くずれだ！','柵を出て、追いかけろ',2800);sfx.horn();sfx.taiko();later(300,()=>sfx.cry(.34));rk('昼の二時ごろ','武田軍は勝頼の旗のもとへ集まったが、かなわないと見て、鳳来寺の方へくずれた。');for(let i=0;i<16;i++)runner();$('fw').hidden=true;labels();document.body.classList.add('xm')},st(dt){if((S.rnT=(S.rnT||0)-dt)<0){S.rnT=rr(.25,.6);if(units.filter(u=>u.rn&&!u.dead).length<34)runner()}return S.kills-S.k0>=S.g13&&S.pt>14||S.pt>110}},
  {k:'馬場信春の殿',h:()=>lord&&!lord.dead?'馬場信春を討て':'馬場信春、討ち死に',as:1,in(){S.q8=0;heal13();for(const u of units)if(u.rn&&distP(u)>16)u.gone=1;const z=Math.max(CZ+22,P.z-21);kesIn(clamp(P.x-6,-30,30),z-2,z+10);kesIn(clamp(P.x+7,-30,30),z-5,z+8);xChamp('馬場信春',clamp(P.x,-30,30),z-1,40*lv3(.6,1,1.3),1.1);say('馬場信春','殿が落ちのびるまで、ここは通さぬ',2800);rk('退き口','馬場信春の働きは「比類なし」（くらべる者がない）と書かれている。','信長公記より',12)},st(dt){if(lord&&!lord.dead)return false;S.xw=(S.xw||0)+dt;return S.xw>4}},
  {k:'戦の終わり',h:()=>'二十一日　夕方',as:1,in(){quiet();S.st='hold';for(const u of units)if(!u.dead)rout(u)||(u.gone=1);sky13([-.66,.24],WX[4],9);say('戦が終わった','勝頼は、わずかな供とのがれた',3600);rk('その後','勝頼のじまんの馬は、置き去りにされて信長のものになった。信長は二十五日に岐阜へ帰った。','信長公記より',13);for(const m of mates)m.vic=rr(.8,3)},st(){if(R()<.03)for(const m of mates)if(!m.dead&&R()<.1)m.vic=1;return S.pt>12.5}}];
function smk13(){if(R()<.5)smoke.emit(74+rr(-5,5),30,-170,rr(-.4,.4),rr(2.2,3.6),0,4,1.8,rr(6,9),cBk,.5,-.05,.1);if(R()<.2)fire.emit(74+rr(-5,5),29,-168,0,1.5,0,3,1,.6,cF2,.7)}
function ck13(){try{const o={};for(const k in S){const v=S[k],t=typeof v;if(t==='number'||t==='string'||t==='boolean'||Array.isArray(v)&&v.every(q=>typeof q!=='object'))o[k]=v}o.uw={g:0,c:0,b:0};o.ut={...S.ut};ck=JSON.stringify(o);store.set('shiP',S.ph)}catch(e){}}
function shiIn(){S.chT=0;S.btd=1;S.rvd=1;S.maxBomb=S.bombs=0;caT=1e9;S.out13=S.xm?S.out13:0;document.body.classList.add('shi');if(S.xm){S.out13=1;P.out=true;P.x=0;P.z=S.z13||-7;P.blade=false;setBlade(true)}go13(S.ph||0)}
function go13(i){S.ph=i;S.pt=0;S.xw=0;const p=PH[i];if(p.as&&!S.xm){S.xm='shi2';S.wave=5;S.as=true;S.sqI=0;S.xt=0;S.tie=3}if(p.as)S.z13=P.z;ck13();p.in();hud()}
function shiFlow(dt){S.pt+=dt;S.xt=(S.xt||0)+dt;const p=PH[S.ph];if(S.xm&&S.ph<PH.length-1)for(const u of units)if(u.rn&&!u.dead&&u.z<P.z-70)u.gone=1;if(p.st(dt)){if(S.ph>=PH.length-1){store.del('shiP');S.score+=5000;return finish(true)}const n=S.ph+1;if(n<3)fade13(()=>go13(n));else go13(n)}}
const shiHud=()=>PH[S.ph|0].h();
const shiEnd=()=>`史実のとおり、武田勝頼は鳳来寺の方へのがれました。武田軍は、山県昌景、馬場信春、真田信綱、土屋昌続ら、多くの将を失いました。`;
/* 柵の縄をしばる */
function shiAct(){if(S.ph)return null;const i=RP.findIndex((x,i)=>!S.tb[i]&&Math.abs(P.x-x)<.6);if(i<0)return null;return{t:'縄をしばる',f(){if(S.tb[i]||P.tiT>T)return;P.tiT=T+.6;S.tb[i]=1;S.tie++;S.score+=100;sfx.wood(0);later(180,()=>sfx.wood(.1));vibe(25);pts(`しばった　${S.tie}/3`);if(S.tie===3){sfx.taiko();S.pt=0;say('柵ができた','あとは、敵を待つだけだ',2200)}}}}
X2.shi2={sun:3,wx:1,w:'',tw:'長篠の戦い、終わる',hud:shiHud,begin(){},flow(){},battle(dt){if(S.q8){army(dt,CZ+30);return}army(dt,CZ+30);common(dt);stepCos(dt);stepMsg(dt);if(S.st==='adv'&&(S.stT-=dt)<0)S.st='hold';if((exT-=dt)<0){exT=rr(.5,1.1);if(units.filter(u=>u.extra&&!u.rn&&!u.dead&&!u.flee).length<lv3(8,14,18)*U6)spawnExtra()}if((oaT-=dt)<0){oaT=rr(10,14);arrowRain(1)}din(dt)}};
part('rp',merge([at(To(.085,.014,PI*2,5,14),'#d6bd84',0,0,0,.5),at(To(.085,.014,PI*2,5,14),'#d6bd84',0,.03,0,-.4),at(segLoft([.06,0,.06],[.12,-.25,.1],.012,.009,5),'#d6bd84'),at(segLoft([-.05,0,.06],[-.1,-.2,.1],.012,.009,5),'#d6bd84')]),mFix,4);
function draw13(){if(!S||!S.shi||S.ph||mode==='title')return;RP.forEach((x,i)=>{if(S.tb&&S.tb[i])return;J(M2,null,x,gy(x,FZ)+1.2+Math.sin(T*4+i)*.03,FZ+.06);M2.scale(SC.set(1.5,1.5,1.5));put('rp',M2,cWh)})}
function step13(dt){if(rkT9>0){if((mode==='play'||mode==='end')&&!rkEl.v13)rkT9-=dt;if(rkT9<=0||mode==='title'){rkEl.hidden=true;document.body.classList.remove('rkon')}}if(!S||!S.shi)return;skyT13(dt)}
/* 声の文字が出ている間は、左の説明をかくす */
function lay13(){if(rkEl.hidden)return;const b=e=>e.hidden?0:e.offsetTop+e.offsetHeight,y=Math.max(b($('tl'))+($('hg').hidden?0:26),b($('lb')))+6+'px',v=$('msg').classList.contains('on')?'hidden':'';if(rkEl.t13!==y){rkEl.t13=y;rkEl.style.top=y}if(rkEl.v13!==v){rkEl.v13=v;rkEl.style.visibility=v}}

/* ===================================================================
   戦いの迫力：手ごたえ、撃つ光、馬、大軍、こわい敵、音、武将の気分、新しい四つの戦
   =================================================================== */
const FLD14=()=>!!(S&&!S.gen&&!S.tut&&!S.tk&&!S.pl&&(S.as||S.xm)&&!S_('duel','mato','yabu','kiba','haya','kan','yado','tou','naka','fune','machi','ro','sana','siro'));
/* ----- 刃の通った跡が光る ----- */
const TR=[],trN=14,trP=new Float32Array(trN*2*3),trC=new Float32Array(trN*2*3),trG=new THREE.BufferGeometry();
trG.setAttribute('position',new THREE.BufferAttribute(trP,3).setUsage(THREE.DynamicDrawUsage));trG.setAttribute('color',new THREE.BufferAttribute(trC,3).setUsage(THREE.DynamicDrawUsage));{const ix=[];for(let i=0;i<trN-1;i++)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);trG.setIndex(ix)}
const trM=new THREE.Mesh(trG,new THREE.MeshBasicMaterial({vertexColors:true,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false,toneMapped:false}));trM.frustumCulled=false;trM.visible=false;rig.add(trM);
const tipZ={};function tipOf(k){if(tipZ[k]!=null)return tipZ[k];const g=kat.w[k],b=new THREE.Box3(),q=new THREE.Box3();g.updateMatrixWorld(true);const iv=new THREE.Matrix4().copy(g.matrixWorld).invert();g.traverse(o=>{if(!o.geometry)return;o.geometry.computeBoundingBox();q.copy(o.geometry.boundingBox).applyMatrix4(tm.multiplyMatrices(iv,o.matrixWorld));b.union(q)});return tipZ[k]=b.max.z}
const cTr1=col('#fff1cf'),cTr2=col('#ff9a5a');
function trail14(dt){for(const q of TR)q.a-=dt*6.5;while(TR.length&&TR[0].a<=0)TR.shift();const on=kat.visible&&P.sl>.12&&P.sl<.93&&S&&!S.gen;
  if(on){const L=tipOf(MEL[S.mel]?S.mel:'katana'),a=new THREE.Vector3(0,0,L).applyQuaternion(kat.quaternion).add(kat.position),b=new THREE.Vector3(0,0,L*(L>1.2?.8:.42)).applyQuaternion(kat.quaternion).add(kat.position),l=TR[TR.length-1];if(!l||l.p.distanceTo(a)>.03)TR.push({p:a,b,a:1});if(TR.length>trN)TR.shift()}
  const n=TR.length;trM.visible=n>1;if(n<2)return;const c=P.ride||slam8()?cTr2:cTr1,k0=S.mel==='kanabo'?.22:.55;for(let i=0;i<trN;i++){const q=TR[Math.min(i,n-1)],k=i<n?Math.max(0,q.a)*k0*(i/n):0;trP.set([q.p.x,q.p.y,q.p.z,q.b.x,q.b.y,q.b.z],i*6);trC.set([c.r*k,c.g*k,c.b*k,c.r*k*.12,c.g*k*.1,c.b*k*.08],i*6)}trG.attributes.position.needsUpdate=trG.attributes.color.needsUpdate=true}
/* ----- ちぎれて飛ぶ物：鎧の板、斬られた槍の先、木くず ----- */
part('q1',merge([at(new THREE.CylinderGeometry(.1,.11,.075,4,1,true,-.5,1),W1,0,0,-.1),at(new THREE.CylinderGeometry(.1035,.1035,.012,4,1,true,-.5,1),lace,0,-.018,-.1)]),mArm,46,false);
part('q2',merge([at(segLoft([0,0,-.75],[0,0,.35],.017,.017,6),'#4a1a12'),at(new THREE.ConeGeometry(.032,.34,4),'#dfe5e8',0,0,.5,PI/2)]),mFix,8,false);
part('q3',merge([at(Bx(.03,.02,.22),'#8a6238')]),mFix,24,false);
const DB=[];function bits(k,x,y,z,dx,dz,n,c,s=1){n=Math.max(1,Math.round(n*U6));for(let i=0;i<n;i++){if(DB.length>60)DB.shift();DB.push({k,x:x+rr(-.12,.12),y:y+rr(-.12,.12),z:z+rr(-.12,.12),vx:dx*rr(1,3.4)*s+rr(-1.3,1.3),vy:rr(1.6,4)*s,vz:dz*rr(1,3.4)*s+rr(-1.3,1.3),a:R()*6,b:R()*6,w:rr(-13,13),v:rr(-9,9),t:0,c:c||cWh})}}
function stepBits(dt){for(let i=DB.length-1;i>=0;i--){const b=DB[i];b.t+=dt;if(b.t>9){DB.splice(i,1);continue}if(b.on)continue;b.vy-=9.8*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;b.z+=b.vz*dt;b.a+=b.w*dt;b.b+=b.v*dt;const g=gy(b.x,b.z)+.04;if(b.y<g){b.y=g;if(b.vy<-1.6){b.vy*=-.3;b.vx*=.5;b.vz*=.5;b.w*=.4;b.v*=.4;if(b.k==='q2')sfx.wood(pan3(b.x))}else{b.on=1;b.a=b.k==='q1'?PI/2:0}}}}
/* ----- 鎧がちぎれる・槍の柄を斬る ----- */
const CUTB={katana:1,naginata:1,odachi:1};
function hit14(u,p,d){if(S.gen||u.tgt)return;const y=gy(u.x,u.z)+(u.kind==='cav'?1.95:1.25)+(u.hop||0),dead=u.hp<=0;if(p==='horse')return;bits('q1',u.x,y,u.z,d.x,d.z,dead?p==='cut'?5:4:2,u.c,p==='cut'?1:1.3);if(p==='cut')for(let i=0;i<(dead?6:3);i++)fire.emit(u.x,y,u.z,d.x*3+rr(-2,2),rr(1,4),d.z*3+rr(-2,2),.045,0,rr(.12,.32),cSp,1,8)}
function spCut(u){if(!CUTB[S.mel]||S.gen||S.tut||u.kind!=='foot'||u.sword||u.gun||u.bow||u.nw||u.cs||u.lord||u.boss||u.big||u.tai||u.kai||u.sh>0||u.stun>0||!P.blade||R()>.32)return false;u.cs=1;u.stun=1.5;u.sw=0;u.co=null;u.hs=null;V.set(-Math.sin(P.yaw)*1.1,0,-Math.cos(P.yaw)*1.1);bits('q2',P.x+V.x,gy(P.x,P.z)+1.5,P.z+V.z,-Math.sin(P.yaw)*.4,-Math.cos(P.yaw)*.4,1,cWh,1.5);bits('q3',P.x+V.x,gy(P.x,P.z)+1.45,P.z+V.z,0,0,4);sfx.wood(0);hiss('highpass',3200,1500,.08,.5);S.score+=80;pts('槍の柄を斬り落とした！');later(1500,()=>{if(!u.dead&&mode==='play'){u.cs=0;R()<.55?u.sword=true:rout(u)||(u.sword=true)}});return true}
/* ----- 刀と刀の火花が、二人の顔を照らす ----- */
const ck14=n=>{V.set(rr(-.04,.04),-.02,-.6).applyQuaternion(cam.quaternion).add(cam.position);for(let i=0;i<n;i++)fire.emit(V.x,V.y,V.z,rr(-3,3),rr(.3,3.6),rr(-3,3),.013,0,rr(.16,.5),cSp,1,9)};let clK=0;const clash14=v=>{clK=Math.max(clK,v)};
function light14(dt){clK=Math.max(0,clK-dt*5);if(P.tsu){clK=Math.max(clK,.5+R()*.5);if(R()<dt*26){V.set(rr(-.05,.05),-.02,-.58).applyQuaternion(cam.quaternion).add(cam.position);ck14(1)}}if(clK>.02&&flash<.05){V.set(0,0,-.75).applyQuaternion(cam.quaternion).add(cam.position);flashL.position.copy(V);flashL.intensity=clK*3.2}
  /* 撃った瞬間、まわりがぱっと明るくなる */
  const e=1.05+(calm?.12:.5)*Math.min(1.2,flash+wh14);wh14=Math.max(0,wh14-dt*7);if(Math.abs(ren.toneMappingExposure-e)>.003)ren.toneMappingExposure=e}
let wh14=0;function lamp14(x,y,z,k){if(boomL.intensity>500)return;boomL.position.set(x,y,z);boomL.intensity=Math.max(boomL.intensity,k);if(lx14<T-.12){lx14=T;const n=near3(x,z);wh14=Math.min(.6,wh14+n*.16)}}let lx14=0;
/* ----- 弾が耳のそばを通る ----- */
function zip14(p){const s=Math.sign(p)||1;if(R()<.7){hiss('bandpass',6200,1500,.16,.62,.12,s*.95,0,7);hiss('highpass',4200,2200,.035,.55,0,s*.8,.012);hiss('bandpass',2600,700,.2,.24,.2,-s*.5,.07,5)}else sfx.whiz(p);shake=Math.max(shake,.2);vibe(12);if(R()<.35)nbHit()}
/* ----- 旗に穴があく ----- */
const NBH=new Uint8Array(64);function nbHit(){const i=R()*nob.length|0;NBH[i]=Math.min(5,NBH[i]+1)}
{for(const k of ['fl','nb']){const p=parts[k],n=p.max;p.H=new THREE.InstancedBufferAttribute(new Float32Array(n),1).setUsage(THREE.DynamicDrawUsage);p.m.geometry.setAttribute('aH',p.H)}}
function flagShot(d){let b=null,bt=70;for(const l of [units,mates])for(const u of l){if(u.dead||u.kind==='ally'||u.sword&&!u.cap||u.nf)continue;const x=u.x-Math.sin(u.yaw)*.25-org.x,y=gy(u.x,u.z)+(u.kind==='cav'?3:2.35)-org.y,z=u.z-Math.cos(u.yaw)*.25-org.z,t=x*d.x+y*d.y+z*d.z;if(t<2||t>bt)continue;if(Math.hypot(x-d.x*t,(y-d.y*t)*.55,z-d.z*t)<.42){b=u;bt=t}}if(!b)return;b.hl=Math.min(5,(b.hl||0)+1);hiss('bandpass',1700,500,.09,.3,0,pan3(b.x),.03,2);if(!P.hlS){P.hlS=1;feed('旗に穴があいた')}}
/* ----- 馬の上から斬り下ろす ----- */
const rideCut=()=>!!(P.ride&&P.blade&&Math.abs(P.rv)>3.2);
/* ----- 落ちている槍をひろって突く ----- */
function spNear(){if(!FLD14()||P.ride||!P.out||P.hsp>0||S.mel==='yari'||S.mel==='nagae'||S.mel==='jumonji'||P.dis)return null;return units.find(u=>u.dead>.7&&u.dead<15&&u.r&&u.r.on&&!u.spT&&u.kind==='foot'&&!u.sword&&!u.gun&&!u.bow&&!u.nw&&!u.cs&&!u.big&&!u.tai&&Math.hypot(u.r.x-P.x,u.r.z-P.z)<1.9)}
function spAct(){const u=spNear();return u?{t:'槍をひろう',f(){const u=spNear();if(!u)return;u.spT=1;u.nw=1;P.mel0=S.mel;S.mel='yari';P.hsp=6;armed();if(!P.blade)setBlade(true);P.sl=0;sfx.wood(0);hiss('bandpass',500,1500,.2,.3);labels();pts('槍をひろった　あと6回');P.kick=.3}}:null}
function spUse(){if(!(P.hsp>0))return;P.hsp--;if(P.hsp>0)return;later(560,()=>{if(!P.mel0)return;V.set(-Math.sin(P.yaw)*1.3,0,-Math.cos(P.yaw)*1.3);bits('q2',P.x+V.x,gy(P.x,P.z)+1.4,P.z+V.z,V.x,V.z,1,cWh,1.2);bits('q3',P.x+V.x,gy(P.x,P.z)+1.4,P.z+V.z,V.x,V.z,5);sfx.wood(0);spEnd();pts('槍が折れた')})}
function spEnd(){if(P.mel0){if(S)S.mel=P.mel0;P.mel0=null;P.hsp=0;armed();labels()}}
/* ----- 蹴り：後ろの敵にぶつける ----- */
const leg14=new THREE.Group();rig.add(leg14);leg14.visible=false;{const o=new THREE.Mesh(merge([at(segLoft([0,-.62,.12],[0,-.2,-.34],.12,.105,10),'#3a3a46'),at(segLoft([0,-.24,-.3],[0,-.05,-.78],.062,.046,10),'#77706a'),at(loft([[0,.075,-.8,.028,.04],[0,.03,-.82,.042,.05],[0,-.03,-.84,.044,.046],[0,-.06,-.84,.02,.02]],10),'#cbbfa8'),at(Bx(.085,.2,.018),'#a8925c',0,.02,-.875,.06)]),mFix);o.frustumCulled=false;leg14.add(o)}
function kick14(u,fx,fz){P.kk=1;const b=units.filter(e=>e!==u&&!e.dead&&!e.sur&&!e.lord&&e.kind==='foot'&&!e.big&&Math.hypot(e.x-u.x-fx*1.6,e.z-u.z-fz*1.6)<1.8).sort((a,c)=>Math.hypot(a.x-u.x,a.z-u.z)-Math.hypot(c.x-u.x,c.z-u.z)).slice(0,2);shove(u,fx,fz,.5,b.length?6.5:5);u.stun=2;u.trip=T+(b.length?2.2:1.2);sfx.thud(0);shake=Math.max(shake,.55);if(!b.length)return pts('蹴り飛ばした！');
  b.forEach((e,i)=>later(170+i*60,()=>{if(e.dead)return;shove(e,fx+rr(-.4,.4),fz,.6,4);e.stun=2;e.trip=T+2;sfx.thud(pan3(e.x));smoke.emit(e.x,gy(e.x,e.z)+.4,e.z,fx,.6,fz,.3,1,.7,cD,.5)}));S.score+=60*b.length;pts('蹴って、後ろの敵にぶつけた！')}
/* ----- 盾で押しこむ ----- */
function push14(dt){if(S.item!=='tate'||!P.blade||!P.guard||P.ki<4||P.dn||P.tsu||!P.out)return;const f=Math.max(stick.y,keys.w||keys.arrowup?1:0);if(f<.4)return;const fx=-Math.sin(P.yaw),fz=-Math.cos(P.yaw);let n=0;for(const u of units){if(u.dead||u.sur||u.kind!=='foot'||u.big)continue;const x=u.x-P.x,z=u.z-P.z,d=Math.hypot(x,z);if(d>1.75||(x*fx+z*fz)/(d||1)<.45)continue;const k=u.lord||u.elite?1.1:2.9;u.x+=fx*k*dt;u.z+=fz*k*dt;u.stun=Math.max(u.stun||0,.22);u.sw=0;u.mx=null;n++;for(const e of units)if(e!==u&&!e.dead&&e.kind==='foot'&&!e.lord&&Math.hypot(e.x-u.x,e.z-u.z)<.8){e.x+=fx*2.4*dt;e.z+=fz*2.4*dt;e.stun=Math.max(e.stun||0,.15)}}
  if(!n)return;P.ki=Math.max(0,P.ki-dt*15);P.kiT=0;P.gk=.35+Math.sin(T*17)*.12;if(!calm)shake=Math.max(shake,.2);if((P.puT=(P.puT||0)-dt)<0){P.puT=.42;sfx.wood(0);sfx.thud(0);dirt(P.x+fx*1.2,gy(P.x,P.z),P.z+fz*1.2,5,.6);if(!P.puS){P.puS=1;pts('盾で押しこんでいる！')}}}
/* ----- 矢が盾にささる ----- */
const tAr=[];{for(let i=0;i<9;i++){const o=new THREE.Mesh(gArrow,mFix);o.frustumCulled=false;o.position.set(rr(-.23,.23),rr(-.32,.32),-.36);o.rotation.set(rr(-.2,.35),rr(-.25,.25),0);o.visible=false;tate.add(o);tAr.push(o)}}
function volley14(){later(2500,()=>{if(mode!=='play'||!S||S.gen)return;const me=S.item==='tate'&&P.guard&&P.blade,n=me?9:6;for(let i=0;i<n;i++)later(i*rr(45,85),()=>{if(me){hiss('bandpass',760,260,.1,.95,.12,rr(-.35,.35),0,4);tone('triangle',150,80,.09,.4);const o=tAr.find(o=>!o.visible);if(o)o.visible=true;P.gk=.5;shake=Math.max(shake,.28);vibe(14)}else hiss('bandpass',620,240,.1,.22,.25,rr(-.8,.8),0,4)});if(me)pts('盾で矢の雨を受けた！')})}
/* ----- 大斉射：百人がいっせいに撃つ ----- */
const G14=[];let sg14=null;
function sei14(){if(mode!=='play'||!S||S.gen||S.tut||S.tk||P.dn)return true;const c=$('cmd');if(!(FLD14()||!S.as&&!S.xm)||P.ride||red()){c.hidden=true;pts('ここでは大斉射はできない');return true}if(P.seW>T){pts('鉄砲隊は弾込め中　あと'+Math.ceil(P.seW-T));return true}c.hidden=true;P.seW=T+45;const f=P.out?P.yaw:0,cx=P.x,cz=P.out?P.z:FZ+1.3,sn=Math.sin(f),cs=Math.cos(f);G14.length=0;const n=Math.round(30*U6)+6;
  for(let i=0;i<n;i++){const s=i%2?1:-1,k=(i>>1),o=s*(1.9+k*1.02),b=P.out?.3:.2+(i>>1)%2*1;const x=cx+cs*o+sn*b,z=cz-sn*o+cs*b;if(Math.abs(x)>46)continue;G14.push({kind:'ally',nf:1,x:x+sn*8,z:z+cs*8,gx:x,gz:z,yaw:f+PI,side:1,ph:R()*6,gp:R()*6,run:1,gun:1,aim:0,kn:0,kick:0,c:cAl})}
  sg14={t:0,st:0,f,cx,cz};say('鉄砲隊、前へ！','百人が、横にならぶ',1500);sfx.taiko();sfx.horn();if(!vo('kamae',.0))0;return true}
function seiFire(){const q=sg14;if(!q||q.st!==1)return;q.st=2;q.t=0;say('放て！','',1000);sfx.cry(.3);slow=Math.max(slow,.35);const sn=Math.sin(q.f),cs=Math.cos(q.f);let n=0;
  later(150,()=>{if(mode!=='play')return;wh14=.95;wht=.3;shake=1.7;vibe(160);sfx.boom();for(let i=0;i<9;i++)later(i*26,()=>{sfx.far(rr(-1,1),1.1);if(i<4)sfx.shot()});for(const g of G14){g.kick=1;V.set(g.x-sn*1.2,gy(g.x,g.z)+1.4,g.z-cs*1.2);gunSmoke(V,V2.set(-sn,.02,-cs),.35)}
    /* 見えない列のぶんの火と煙 */
    for(let i=0;i<26*U6;i++){const o=rr(-42,42),x=q.cx+cs*o-sn*1.6,z=q.cz-sn*o-cs*1.6,y=gy(x,z)+1.4;fire.emit(x,y,z,-sn*3,0,-cs*3,.7,2.4,.11,cF,.9);smoke.emit(x,y,z,-sn*rr(2,5),.4,-cs*rr(2,5),1,1.8,rr(2.5,4.5),cS,.5,-.1,1.8)}boomL.position.set(q.cx-sn*9,gy(q.cx,q.cz)+5,q.cz-cs*9);boomL.intensity=600;
    const l=units.filter(u=>!u.dead&&!u.sur&&(P.out||u.z<FZ-2)).map(u=>{const x=u.x-q.cx,z=u.z-q.cz;return[u,-(x*sn+z*cs),Math.abs(x*cs-z*sn)]}).filter(a=>a[1]>1&&a[1]<72&&a[2]<34).sort((a,b)=>a[1]-b[1]).slice(0,lv3(24,20,17));
    for(const [u] of l){if(u.lord){if(shielded(u))continue;wake(u);u.hp-=4;u.stun=1.3;if(u.hp<=0)lordDead(u);continue}if(u.boss||u.elite||u.big){u.hp-=u.big?5:3;if(u.hp>0){u.stun=1;continue}}u.hp=0;u.byP=1;KS={k:'gun',head:R()<.25,cut:0};kill(u,-sn,-cs,1.25);n++;S.kills++;S.score+=60}let m=0;for(const c of crowd)if(c.foe&&!(c.d>0)&&crowdOn()&&R()<.4){c.d=.001;c.back=rr(7,12);c.fs=1;m++}
    S.dk=(S.dk||0)+m;morale(12);if(n>=15)ach('sei');later(500,()=>{if(mode==='play'){feed(`大斉射で${n+m}人を倒した`);scareAll(9)}});for(let i=0;i<20;i++)later(i*30,()=>{const o=rr(-14,14),d=rr(8,40),x=q.cx+cs*o-sn*d,z=q.cz-sn*o-cs*d;dirt(x,gy(x,z),z,4,1)})})}
function scareAll(k){let n=0;for(const u of units)if(n<k&&!u.dead&&u.kind==='foot'&&distP(u)<34&&R()<.5&&!u.co&&!u.hs&&rout(u)){u.feint=false;n++}return n}
function seiStep(dt){const q=sg14;if(!q)return;q.t+=dt;for(const g of G14){const d=Math.hypot(g.gx-g.x,g.gz-g.z);if(q.st<3&&d>.12){goTo(g,g.gx,g.gz,6.4,dt)}else if(q.st===3)goTo(g,g.gx+Math.sin(q.f)*22,g.gz+Math.cos(q.f)*22,4.6,dt);else{g.run*=1-Math.min(1,dt*9);turn(g,q.f+PI,dt);g.kn+=((Math.round(g.ph)%2?.55:0)-g.kn)*Math.min(1,dt*5)}g.aim+=((q.st===1||q.st===2&&q.t<1.2?1:0)-g.aim)*Math.min(1,dt*6);g.kick=Math.max(0,g.kick-dt*3)}
  if(q.st===0&&q.t>1.55){q.st=1;q.t=0;say('構え！','「放て」を押して、いっせいに撃て',5200);sfx.click();for(let i=0;i<8;i++)later(i*40,sfx.click)}else if(q.st===1&&q.t>5.4)seiFire();else if(q.st===2&&q.t>2.3){q.st=3;q.t=0;for(const g of G14)g.kn=0}else if(q.st===3&&q.t>4){sg14=null;G14.length=0}}
/* ----- 地面のゆれ：騎馬が近づくと小石がはねる ----- */
const PB=[...Array(30)].map(()=>[rr(-3.4,3.4),rr(-3.4,3.4),R()*6,rr(.18,.42),1e9,1e9]);part('pb',new THREE.DodecahedronGeometry(.075,0),std({color:'#857a68',roughness:1}),32,false);let gq14=0,gqS=0;
function quake14(dt){let a=0;for(const u of units)if(u.kind==='cav'&&!u.dead&&u.run>.4)a+=1/(1+(distP(u)/17)**2);for(const u of AH)a+=1/(1+(distP(u)/17)**2);if(EHS)a+=.5*near3(EHS.x,EHS.z);a=clamp(a*.42,0,1.25);gq14+=(a-gq14)*Math.min(1,dt*(a>gq14?1.6:2.6));if(gq14>.16&&!calm)shake=Math.max(shake,Math.min(.46,gq14*.42));if(gq14>.4&&(gqS-=dt)<0){gqS=.16;vibe(12);hiss('lowpass',95,46,.22,.5*gq14,.1)}}
/* ----- 柵を飛びこえる馬 ----- */
function jump14(u,dt){const j=u.jp;j.t+=dt/.95;const k=j.t;if(k<1){u.z=mix(j.z0,FZ+4.6,k);u.hop=Math.sin(k*PI)*2.15;u.rear=k<.35?k*1.6:Math.max(0,.55-(k-.35)*1.6);u.run=1;u.gp+=dt*8;if(!j.h&&k>.45){j.h=1;sfx.neigh(pan3(u.x))}}
  else{if(!j.l){j.l=1;u.hop=u.rear=0;shake=Math.max(shake,.9*near3(u.x,u.z)+.2);sfx.thud(pan3(u.x));dirt(u.x,0,u.z,18,1.3);for(const m of allies)if(!m.dead&&!m.helping&&Math.hypot(m.x-u.x,m.z-u.z)<1.8)fell(m,(m.x-u.x)*.7,.8,1.6);if(!P.out&&Math.hypot(P.x-u.x,P.z-u.z)<1.3){hurt(S.hard?26:18);P.lx=(P.x>u.x?1:-1)*3;pts('馬に飛びこまれた！')}}u.z+=u.v*dt;u.gp+=dt*u.v;u.run=1;if(u.z>22)u.gone=1}
  if(R()<dt*12)smoke.emit(u.x,gy(u.x,u.z)+(u.hop||0)*.5+.2,u.z,0,.8,-1,.4,1.2,.9,cD,.35)}
function jumpTry(u){if(u.jp!=null||u.boss||u.jN||S.wl||S.as||S.xm||u.hold||P.out||u.z<FZ-9||u.z>FZ-5.5)return;u.jN=1;if(R()>lv3(.07,.12,.17)||units.some(o=>o.jp&&!o.dead))return;u.jp={t:0,z0:u.z};u.x=clamp(u.x,-8,8);say('馬が柵をこえる！','',1200);sfx.cry(.12)}
/* ----- 味方の騎馬隊：大突撃で、いっしょに走る。馬どうしもぶつかる ----- */
const AH=[];
function ahGo(){if(!FLD14())return;AH.length=0;const n=Math.round(lv3(12,10,9)*Math.max(.6,U6)),h=P.ride,s=Math.sin(h.yaw),c=Math.cos(h.yaw);for(let i=0;i<n;i++){const k=(i>>1)+1,sd=i%2?1:-1,ox=sd*(k*1.7+.9)+rr(-.2,.2),oz=5.4-k*1.9;AH.push({kind:'cav',pal:1,x:P.x+c*ox+s*(oz-9),z:P.z-s*ox+c*(oz-9),ox,oz,yaw:h.yaw,side:1,ph:R()*6,gp:R()*6,run:1,low:.9,c:cAl,coat:COATS[R()*6|0],t:0,dead:0,v:16})}feed('味方の騎馬隊が続く！');later(250,()=>sfx.cry(.3))}
function ahS14(dt){for(let i=AH.length-1;i>=0;i--){const u=AH[i];u.t+=dt;const h=P.ride,on=h&&P.rsh>0;if(u.dead){u.dead+=dt;ragdoll(u.r,dt,pan3(u.x),u.dead);u.fall=Math.min(1,(u.fall||0)+dt*2.4);u.run*=Math.exp(-dt*2);if(u.dead>8)AH.splice(i,1);continue}
    if(on){const s=Math.sin(h.yaw),c=Math.cos(h.yaw),x=P.x+c*u.ox+s*u.oz,z=P.z-s*u.ox+c*u.oz,dx=x-u.x,dz=z-u.z,k=Math.min(1,dt*(u.t<1?3.2:5));u.x+=dx*k;u.z+=dz*k;turn(u,h.yaw+Math.sin(T*2+u.ph)*.04,dt)}else{u.off=(u.off||0)+dt;u.x+=Math.sin(u.yaw)*13*dt;u.z+=Math.cos(u.yaw)*13*dt;if(u.off>3.4){AH.splice(i,1);continue}}
    u.gp+=dt*14;if(R()<dt*9)smoke.emit(u.x+rr(-.4,.4),gy(u.x,u.z)+.15,u.z,rr(-.6,.6),1.2,rr(-.6,.6),.5,1.8,1.2,cD,.36);const s=Math.sin(u.yaw),c=Math.cos(u.yaw);
    for(const e of units){if(e.dead||e.sur||e.tgt||e.a14>T)continue;const x=e.x-u.x,z=e.z-u.z;if(x*x+z*z>(e.kind==='cav'?3.2:2))continue;e.a14=T+1.4;if(e.kind==='cav'){crash14(u,e);continue}if(e.lord){e.stun=.8;continue}if(e.elite||e.big||e.boss){e.hp-=1.5;e.stun=1.2;if(e.hp>0){sfx.thud(pan3(e.x));continue}}e.hp=0;kill(e,s*1.4+rr(-.6,.6),c*1.4,1.7);sfx.thud(pan3(e.x));S.dk14=(S.dk14||0)+1}}}
function crash14(a,e){const x=(a.x+e.x)/2,z=(a.z+e.z)/2,n=near3(x,z);sfx.thud(pan3(x));sfx.thud(pan3(x));sfx.neigh(pan3(x));sfx.clang(pan3(x),.3+n*.5);shake=Math.max(shake,n*1.2);dirt(x,gy(x,z),z,22,1.7);sparks(x,gy(x,z)+1.9,z,14);if(!e.boss){e.hp=0;kill(e,Math.sin(a.yaw)*1.2,Math.cos(a.yaw)*1.2,1.7);e.tumble=true}else e.hp=Math.max(1,e.hp-1);if(a!==P.ride&&R()<.45){a.dead=.001;a.r={x:a.x,y:gy(a.x,a.z)+1.8,z:a.z,vx:rr(-2,2),vy:3,vz:Math.cos(a.yaw)*5,a:0,b:0,va:4,vb:rr(-2,2)}}}
function crashMe(){if(!P.ride||P.dn)return;for(const e of units){if(e.kind!=='cav'||e.dead||e.a14>T||Math.hypot(e.x-P.x,e.z-P.z)>1.95)continue;e.a14=T+2;const f=P.rv>6||P.rsh>0;crash14(P.ride,e);e.byP=1;if(e.dead){S.kills++;S.score+=150}shake=1.5;vibe(90);if(!(P.rsh>0)){P.ride.hp-=f?1:2;P.rv*=f?.35:-.3;hurt(f?6:14)}pts('馬と馬がぶつかった！');if(P.ride.hp<=0)thrown();return}}
/* ----- 地平線をうめる敵の大軍。旗が波のようにゆれる ----- */
const uF14={value:new THREE.Color('#7a1c14')},HZ14=(()=>{const L=[],kd=[],add=(g,c,k)=>{L.push(at(...g.length?g:[g],c));kd.push([L[L.length-1][0],k])},P0=[];
  for(let i=0;i<20;i++){const x=(i%10-4.5)*.92+rr(-.2,.2),z=(i/10|0)*1.3+rr(-.3,.3);P0.push([Cy(.2,.24,.95,4),'#ffffff',x,.95,z,1],[new THREE.ConeGeometry(.28,.2,5),'#1f1a17',x,1.62,z,0]);if(i%2===0)P0.push([Bx(.045,3.2,.045),'#3a1812',x+.25,1.9,z,0]);if(i%5===1)P0.push([Bx(.05,3.1,.05),'#17120f',x-.2,2,z,0],[new THREE.PlaneGeometry(.62,1.7,3,1).translate(.31,0,0),'#ffffff',x-.2,2.7,z,2])}
  const l=P0.map(([g,c,x,y,z])=>at(g,c,x,y,z)),g=merge(l),K=[];for(const [i,q] of P0.entries()){const G=l[i][0];for(let n=G.index?G.index.count:G.attributes.position.count;n--;)K.push(q[5])}g.setAttribute('aK',new THREE.Float32BufferAttribute(K,1));
  const m=fogX(new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide}));m.onBeforeCompile=q=>{q.uniforms.uT=uT;q.uniforms.uF=uF14;q.uniforms.uDn=uDen;q.vertexShader='uniform float uT,uDn;uniform vec3 uF;attribute float aK;\n'+q.vertexShader.replace('#include <color_vertex>','vColor=color;if(aK>.5)vColor*=uF*(aK>1.5?1.35:.75);').replace('#include <begin_vertex>','vec3 transformed=position;float ix=instanceMatrix[3][0],iz=instanceMatrix[3][2];transformed.y+=abs(sin(uT*2.1+position.x*3.+ix))*.05;if(aK>1.5){float gu=.35+1.3*smoothstep(.1,1.,sin(uT*.95-ix*.075+iz*.02));transformed.z+=sin(uT*7.-position.x*5.-position.y*2.+ix)*.3*gu;transformed.y+=.12*gu*sin(uT*3.+ix);}').replace('#include <fog_vertex>','#include <fog_vertex>\n#ifdef USE_FOG\nvFogDepth=min(vFogDepth*.6,.92/uDn);\n#endif')};
  const n=touch?88:130,M=new THREE.InstancedMesh(g,m,n);M.frustumCulled=false;M.n0=n;scene.add(M);return M})();
let hz14='';function hor14(){const on=!(S&&(S.pl||S.tut||S_('duel','mato','yabu','naka','tou','yado','kan','fune','machi','haya','kiba','siro','ro','sana')))&&!DR&&ql!=='low';HZ14.visible=on;if(!on)return;const rd=red(),as=S&&(S.as||S.xm),k=(rd?'r':'')+(as?'f':'d')+lite;HZ14.count=Math.round(HZ14.n0*[1,.7,.4][lite]);uF14.value.copy(rd?cAl:C$(S?W().col:WAVES[0].col));if(k===hz14)return;hz14=k;const n=HZ14.n0;
  for(let i=0;i<n;i++){const u=(i*.618)%1,r=i%4;let x,z;if(as&&!rd&&i%5<2){const s=i%2?1:-1;x=s*rr(56,92);z=-rr(70,215);if(gy(x,z)>1.1)z=999}else{let c=0;do{x=(u-.5)*(as?230:210)+rr(-4,4);z=-((as?206:140)+r*7+rr(-3,3)-c*2.5)}while(gy(x,z)>1.6&&++c<9);if(gy(x,z)>1.1)z=999}O.position.set(x,gy(x,z)-.1,z);O.rotation.set(0,rr(-.12,.12)+(Math.abs(x)>55&&as?-Math.sign(x)*.6:0),0);O.scale.setScalar(rr(1.35,1.65));O.updateMatrix();HZ14.setMatrixAt(i,O.matrix)}HZ14.instanceMatrix.needsUpdate=true}
let gs14=0;function flap14(){if(T<gs14)return;gs14=T+rr(1.2,2.6);if(Math.sin(T*.9)>.2){hiss('bandpass',300,170,.35,.16,.2,rr(-.7,.7),0,2);hiss('bandpass',420,240,.18,.12,.2,rr(-.7,.7),.12,2)}}
/* ----- 目が合うと、さけんで走ってくる敵 ----- */
let ey14=0;function eye14(dt){if(!P.out||P.dn||P.dis||P.ride||T<ey14)return;const u=units.find(u=>mxOk(u)&&u.tg!==P&&!u.ey&&distP(u)>7&&distP(u)<27&&Math.abs(angP(u))<.075);if(!u){P.eyT=0;return}if((P.eyT=(P.eyT||0)+dt)<.45)return;P.eyT=0;ey14=T+lv3(16,11,8);u.ey=1;u.tg=P;u.q=5;u.dp=-99;u.v=Math.max(u.v,6.3);u.bu=T+5;turn(u,Math.atan2(P.x-u.x,P.z-u.z),1);sfx.yell(pan3(u.x),1,0);vo(BARK,.95,pan3(u.x),0,.85);feed('目が合った敵が、さけんで来る！');shake=Math.max(shake,.25)}
/* ----- 倒れたふりをして、足をつかむ敵 ----- */
let gb14=20;function grab14(dt){const g=P.grb;if(g){g.t+=dt;P.wvx=P.vz=0;P.x=g.x;P.z=g.z;const u=g.u;if(!calm)shake=Math.max(shake,.16);if(u.r){const dx=P.x-u.r.x,dz=P.z-u.r.z,d=Math.hypot(dx,dz)||1,k=Math.min(1,dt*7)*(d-.85)/d;u.r.x+=dx*k;u.r.z+=dz*k;u.r.y=gy(u.r.x,u.r.z)+.26;u.r.a=PI/2;u.yaw=Math.atan2(dx,dz);u.dead=Math.min(u.dead,6)}if(P.dn||!P.out||P.ride)return P.grb=null;if(g.n>=3){P.grb=null;u.dead=9;sfx.thud(0);sfx.scream(0,.3);S.score+=150;S.kills++;pts('足の敵をふりほどいた！');return}if(g.t>2.6){P.grb=null;u.dead=9;hurt(13);pts('足を刺された')}return}
  if((gb14-=dt)>0||!P.out||P.dn||P.dis||P.ride||P.tsu||P.vault)return;const u=units.find(u=>u.dead>2.5&&u.dead<13&&u.kind==='foot'&&u.r&&u.r.on&&!u.big&&!u.gbd&&Math.hypot(u.r.x-P.x,u.r.z-P.z)<1.35);if(!u){gb14=.3;return}gb14=lv3(50,34,26)*rr(.8,1.2);u.gbd=1;P.grb={u,t:0,n:0,x:P.x,z:P.z};sfx.yell(0,.8,0);sfx.thud(0);vibe(90);shake=.8;pts(`足をつかまれた！　「${mw().v}」を連打`)}
/* ----- 煙にまぎれて、後ろから来る敵 ----- */
let sm14=30;function smoke14(dt){if((sm14-=dt)>0)return;sm14=lv3(60,42,32)*rr(.85,1.2);if(!P.out||P.dn||P.dis||P.ride||units.filter(u=>!u.dead&&!u.d2).length>70*U6||P.z<CZ+40)return;const a=P.yaw+PI+rr(-.6,.6),x=clamp(P.x-Math.sin(a)*9.5,-42,42),z=clamp(P.z-Math.cos(a)*9.5,CZ+18,FZ-3);for(let i=0;i<34*U6;i++)later(i*28,()=>smoke.emit(x+rr(-2.6,2.6),gy(x,z)+rr(.2,1.6),z+rr(-2.6,2.6),0,.25,0,rr(1.3,2.2),.7,rr(3.4,5),R()<.6?cS:cD,.62,0,.3));hiss('lowpass',600,200,.9,.3,.3,pan3(x));
  later(1300,()=>{if(mode!=='play'||!P.out)return;const n=lv3(1,2,3);for(let i=0;i<n;i++){const u=spawn('foot',x+rr(-1.3,1.3),z+rr(-1.3,1.3),{extra:true,x0:x});Object.assign(u,{gun:false,sword:true,dp:-99,tg:P,q:5,v:5,yaw:Math.atan2(P.x-x,P.z-z)})}later(700,()=>{if(mode==='play'){feed('煙の中から敵！　後ろだ');sfx.yell(pan3(x),.7,.1)}})})}
/* ----- 仲間をやられて、怒る敵 ----- */
let rg14=0;function rage14(u){if(T<rg14||!FLD14())return;let n=0;for(const e of units){if(n>=lv3(1,2,2))break;if(e===u||!mxOk(e)||e.ey||distP(e)>12||Math.hypot(e.x-u.x,e.z-u.z)>7||R()>.3)continue;n++;e.bu=T+8;e.rg=T+8;e.tg=P;e.q=4;e.dp=-99;e.hp+=1;e.vic=.7;sfx.yell(pan3(e.x),.85,.1);for(let i=0;i<6;i++)smoke.emit(e.x,gy(e.x,e.z)+1.7,e.z,rr(-.6,.6),1.2,rr(-.6,.6),.12,.6,.6,cS,.5)}if(n){rg14=T+lv3(16,11,8);feed('仲間をやられて、敵が怒った！')}}
/* ----- 鬼の面の隊 ----- */
part('om',merge([at(loft([[0,.515,.05,.05,.05,UP],[0,.56,.04,.078,.082,UP],[0,.62,.03,.088,.094,UP],[0,.68,.026,.084,.094,UP],[0,.715,.02,.07,.082,UP]],12),'#a3180f'),...[-1,1].flatMap(s=>[at(new THREE.ConeGeometry(.02,.15,7),'#efe3c4',s*.052,.79,.085,-.25,0,-s*.3),at(Sp(.0165,8,6),'#ffd34a',s*.036,.655,.118,0,0,0,1.25,.75,.5),at(Sp(.007,6,5),'#120806',s*.035,.654,.127),at(Bx(.05,.014,.02),'#1a0c08',s*.038,.683,.117,0,0,s*.42),at(new THREE.ConeGeometry(.008,.04,5),'#f4ecd6',s*.03,.585,.124,s*0)]),at(Sp(.02,7,5),'#8a120b',0,.625,.13),at(Bx(.09,.024,.012),'#1a0606',0,.574,.12),...[-.03,-.01,.01,.03].map(x=>at(Bx(.013,.013,.01),'#f0e4c0',x,.58,.127)),at(new THREE.SphereGeometry(.115,10,6,PI*.95,PI*1.1,0,PI*.75),'#2a211c',0,.66,-.02,0,0,0,1,1.15,1.25)]),mFix,18);
function oniIn(x,z,stop){const c=company(x,z,stop);c.v=2.9;for(const u of c.l){u.oni=1;u.c=C$('#1d1b22');u.hp=u.max=u.cap?4:lv3(2,2.6,3);u.sword=u.cap||R()<.5}say('鬼の面の隊だ！','',1600);sfx.taiko();later(350,()=>{sfx.yell(pan3(x),1,0);vo(BARK,.9,pan3(x),.1,.7)});return c}
/* ----- 傷つくほど強くなる武将 ----- */
function wax14(u,dt){if(!u.champ||u.aide)return;u.hd9??=u.hd||1;if(u.w14==null)u.w14=u.rvg||u.rival||R()<.45?1:0;if(!u.w14)return;const k=1-Math.max(0,u.hp)/u.max;u.hd=u.hd9*(1+k*.55);if(k>.5){if(!u.w15){u.w15=1;u.stun=0;say(u.name,'この傷が、わしを強くする！',2100);sfx.yell(pan3(u.x),1,0);sfx.taiko();shake=Math.max(shake,.4)}if(R()<dt*16)smoke.emit(u.x+rr(-.25,.25),gy(u.x,u.z)+rr(1,1.8),u.z+rr(-.25,.25),0,1.2,0,.14,.7,.8,cBk,.5);if(R()<dt*10)fire.emit(u.x+rr(-.3,.3),gy(u.x,u.z)+rr(.4,1.6),u.z+rr(-.3,.3),0,1.4,0,.05,0,.5,cF2,1)}}
/* ----- 逃げた強敵が、次の戦で仕返しに来る ----- */
let RG=store.get('rvg',null);const rgOk=()=>S_('nohe','endl','sen')||S&&S.kind==='main'&&!S.as&&S.wave>0;
function esc14(u){if(RG||S.shi||S.day||S.sy!=null||S.tn!=null||!(S_('nohe','endl','tsuku')||S.kind==='main')||R()>.4)return false;RG={n:u.name,k:1};store.set('rvg',RG);u.hp=1;u.lord=u.boss=u.champ=false;u.flee=true;u.fT=0;u.feint=false;u.sck=1;u.lmp=1;u.w14=0;lord=duel=null;P.tsu=null;$('lb').hidden=true;S.score+=1200;S.fame++;S.kills++;S.cap=S.php=100;S.ya=S.maxYa;morale(10);slow=1;sfx.clang(0,1);sfx.cry(.2);zuk(u.name);say(u.name+'は、深手を負って逃げた','次の戦で、仕返しに来るかもしれない',3000);return true}
function rvg14(dt){if(!RG||S.rg9||!rgOk()||S.day||S.one||S.tn!=null||S.sy!=null||lord)return;S.rgT=(S.rgT??rr(14,24))-dt;if(S.rgT>0||S.xb)return;S.rg9=1;S.rvd=1;const out=S.as||S.xm,u=xChamp(RG.n,out?clamp(P.x+rr(-6,6),-34,34):rr(-4,4),out?Math.max(CZ+12,P.z-23):-62,(24+RG.k*6)*(S.hard?1.3:lv().boss),1.05+RG.k*.06);u.rvg=1;u.c=C$('#4a1016');if(!out){u.awake=0;duel=null;$('lb').hidden=true}say(RG.n,'あの時の傷の礼、させてもらうぞ',2800);sfx.yell(0,1,0)}
function rvgWin(u){if(!u.rvg)return;RG=null;store.del('rvg');S.score+=2500;ach('rvg');later(2700,()=>{if(mode==='play')feed('仕返しに来た強敵を、返り討ちにした')})}
/* ----- 心臓の音 ----- */
let hb14=0;function heart14(dt){if(S.php>34||P.dn||(hb14-=dt)>0)return;const k=1-S.php/34;hb14=mix(.98,.56,k);const v=.55+k*.7;tone('sine',62,38,.15,v);tone('sine',54,34,.17,v*.75,0,.2);vibe(18)}
/* ----- 戦のはげしさ。音楽の速さに使う ----- */
let hot14=0;function heat14(dt){let n=0;for(const u of units)if(!u.dead&&!u.flee&&distP(u)<20)n++;const g=clamp(n/22,0,1)*.6+clamp(combo/7,0,1)*.25+(P.rsh>0||P.chg>0?.3:0)+(S.php<40?.25:0)+(P.out?.05:clamp((FZ-Math.max(-60,...units.filter(u=>!u.dead).map(u=>u.z)))/-60+1,0,1)*.3);hot14+=(clamp(g,0,1)-hot14)*Math.min(1,dt*(g>hot14?.5:.22))}
/* ----- 何百人もの足音 ----- */
let ft14=0;function feet14(dt){if((ft14-=dt)>0)return;ft14=.27;let n=0,x=0;for(const l of [units,mates])for(const u of l)if(!u.dead&&u.run>.45){const q=near3(u.x,u.z);n+=q;x+=pan3(u.x)*q}if(EHS)n+=6;n+=F14.on*FOL.length*.12;if(P.sp>1||n>4){const v=Math.min(.75,n*.021);if(v<.04)return;const p=x/(n||1);for(let i=0;i<3;i++)hiss('lowpass',rr(240,340),95,.11,v*rr(.6,1),.25,clamp(p+rr(-.6,.6),-1,1),i*rr(.03,.07));if(n>7)hiss('highpass',3600,2600,.05,v*.1,.1,clamp(p+rr(-.6,.6),-1,1),.05)}}
/* ----- 自分の後ろに続く百人 ----- */
const FOL=[],F14={on:0,x:0,z:0,s:0,n:0};for(let i=0;i<100;i++)FOL.push({kind:'mate',nf:i%4?1:0,ix:(i%14-6.5)*1.42+rr(-.35,.35),iz:(i/14|0)*1.55+rr(-.35,.35),x:0,z:0,yaw:PI,side:1,ph:R()*6,gp:R()*6,run:0,c:cAl,sword:i%3===2,v:rr(.92,1.1),sw:0,jab:0});
const fo14=()=>FLD14()&&(S_('nohe','endl','tsuku','hata','sen','dai','chase','shi2')||S.kind==='boss');
function fol14(dt){F14.on=0;if(!fo14()||S.sen9||P.dis)return;const n=Math.round(100*U6),z0=(P.out?P.z:-6)+7.2;if(F14.s0!==S){F14.s0=S;F14.x=P.x;F14.z=z0;for(const m of FOL){m.x=F14.x+m.ix;m.z=F14.z+m.iz}F14.s=0}
  if(!(F14.s>0)){F14.x+=(P.x*.8-F14.x)*Math.min(1,dt*.7);F14.z+=(z0-F14.z)*Math.min(1,dt*(P.ride?1.6:1.1))}else{F14.s-=dt;if(F14.s<=0)feed('百人の隊が、もとの場所へ下がる')}F14.on=1;F14.n=n;
  for(let i=0;i<n;i++){const m=FOL[i];let x=F14.x+m.ix,z=F14.z+m.iz,v=5.4*m.v;if(F14.s>0){x=F14.x+m.ix*2.2;z=F14.cz-6-m.iz*2.5-(9-F14.s)*3.1;v=6.6*m.v}const dx=x-m.x,dz=z-m.z,d=Math.hypot(dx,dz);if(d>60){m.x=x;m.z=z;continue}if(d>.25){const k=Math.min(d,(d>9?v*1.5:v)*dt)/d;m.x+=dx*k;m.z+=dz*k;m.run+=(1-m.run)*Math.min(1,dt*6);m.gp+=dt*9.5;const a=d>1.2?Math.atan2(dx,dz):PI;m.yaw+=wrap(a-m.yaw)*Math.min(1,dt*7)}else{m.run*=1-Math.min(1,dt*7);m.yaw+=wrap(PI-m.yaw)*Math.min(1,dt*6)}
    const px=m.x-P.x,pz=m.z-P.z,pd=Math.hypot(px,pz);if(pd<2.2){m.x+=px/(pd||1)*(2.2-pd);m.z+=pz/(pd||1)*(2.2-pd)}if(m.z>FZ-2)m.hd9=1;else m.hd9=0;m.sw=Math.max(0,(m.sw||0)-dt*2);
    if(F14.s>0&&R()<dt*.55){m.sw=1;const e=units.find(e=>!e.dead&&!e.lord&&!e.elite&&!e.big&&!e.boss&&!e.sur&&Math.abs(e.x-m.x)<1.9&&Math.abs(e.z-m.z)<2.2);if(e){e.hp=0;kill(e,0,-.6,.9);sfx.clang(pan3(e.x),.2)}}}}
function drawFo(){if(!F14.on||!S||mode==='title'||CM)return;const ra=red()?cRed:cAl;for(let i=0;i<F14.n;i++){const m=FOL[i];if(m.hd9)continue;if(cull&&(m.x-cam.position.x)*cfx+(m.z-cam.position.z)*cfz<-1)continue;m.c=ra;if(i<14&&(m.x-cam.position.x)**2+(m.z-cam.position.z)**2<170){drawUnit(m);continue}J(M4,null,m.x,gy(m.x,m.z)+.9+Math.abs(Math.sin(m.gp))*.05*m.run,m.z,.1*m.run,m.yaw);lowPut(M4,ra,m.gp,.75*m.run,m.sw>0?.3:m.run>.5?-.9:-1.3,m.sword?.32:1,m.nf?0:1,red()?0:1)}}
/* ----- 「かかれ」を長く押すほど、大きな突撃になる ----- */
let ch14=0;const chOk=()=>S&&!S.gen&&mode==='play'&&S.as&&!P.dn&&!S.tk;
function chgDn(){if(!chOk()||P.chgW>0)return order();ch14=.001}
function chgUp(){if(!ch14)return;const k=ch14;ch14=0;$('bV').style.boxShadow='';if(!chOk())return;if(k<.55)return order();const g=Math.min(3,1+Math.floor(k/.85));if(P.chgW>0)return;P.chg=6+g*3;P.chgW=24+g*5;morale(6+g*5);say('全軍、かかれ！！',['','小さな突撃','大きな突撃','百人の総突撃'][g],1700);shake=Math.max(shake,.4*g);vibe(60*g);for(let i=0;i<g+1;i++)later(i*260,()=>{sfx.cry(.2+g*.07);sfx.taiko()});if(g>1)sfx.horn();if(S.sqI&&!S.brk&&S.st!=='adv'){S.st='adv';S.stT=5+g*3}
  let n=0;for(const m of mates)if(m.dead&&!m.rt&&!S.zen&&n<g*5){m.back=Math.min(m.back,m.dead+rr(.1,1.2));n++}if(g>1){for(const u of units)if(!u.dead&&u.kind==='foot'&&!u.lord&&!u.elite&&distP(u)<7+g*2&&!u.ks){u.frt=T+1.2+g*.4;u.mx=null;u.tg=null;u.sw=0}if(!(sg14||P.ride))P.fl14=T+P.chg}
  if(g>2&&F14.on&&F14.n>10){F14.s=9;F14.cz=P.z;ach('tot');feed('後ろの百人が、いっせいに走りだす！')}}
function chgT(dt){if(!ch14)return;if(!chOk()||P.chgW>0){ch14=0;$('bV').style.boxShadow='';return}const o=ch14;ch14+=dt;const g=Math.min(3,1+Math.floor(ch14/.85)),k=Math.min(1,ch14/1.7);if(ch14>.3){$('bV').style.boxShadow=`0 0 0 ${2+k*7}px rgba(255,194,74,${.35+k*.5})`;if((o*(4+g*3)|0)!==(ch14*(4+g*3)|0)){tone('sine',112+g*10,44,.26,.3+k*.5,.5);vibe(10+g*8)}if(!calm)shake=Math.max(shake,.1+k*.18);if((o/.85|0)!==(ch14/.85|0)&&ch14<2.6)pts('力をためている　'+['','小','中','大'][Math.min(3,1+Math.floor(ch14/.85))])}}
/* ----- 自分の旗を、手に持って先頭に立つ ----- */
const fg14=new THREE.Group();rig.add(fg14);fg14.visible=false;{const o=new THREE.Mesh(Cy(.013,.015,1.9,8),std({color:'#1d1512',roughness:.6}));o.position.y=.35;o.frustumCulled=false;fg14.add(o);const b=new THREE.Mesh(Cy(.008,.008,.44,6),o.material);b.rotation.z=PI/2;b.position.set(.2,1.27,0);b.frustumCulled=false;fg14.add(b);const g=new THREE.PlaneGeometry(.4,.98,8,12).translate(.21,.77,0),m=std({map:tBig,side:THREE.DoubleSide,roughness:.9});m.onBeforeCompile=s=>{s.uniforms.uT=uT;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;transformed.z+=sin(uT*9.-position.x*11.-position.y*3.)*.05*smoothstep(0.,.3,position.x);')};const c=new THREE.Mesh(g,m);c.frustumCulled=false;fg14.add(c);
  const h=new THREE.Mesh(merge([at(Sp(.04,12,8),'#bf8c66',0,-.18,0,0,0,0,1,1.1,1),at(segLoft([-.02,-.21,.03],[-.2,-.55,.42],.042,.075,10),'#2a3550')]),mFix);h.frustumCulled=false;fg14.add(h)}
function flag14(dt){const on=S&&!S.gen&&!red()&&mode==='play'&&!P.dn&&!P.guard&&!P.tsu&&!CM&&!P.vault&&(P.fl14>T||P.rsh>0);P.fk14=(P.fk14||0)+((on?1:0)-(P.fk14||0))*Math.min(1,dt*7);const k=P.fk14;fg14.visible=k>.02;if(!fg14.visible)return;const a=clamp(innerWidth/innerHeight,.45,1.3);fg14.scale.setScalar(.82);fg14.position.set(-.27-.2*a,-.42-(1-k)*.9+Math.abs(Math.sin(T*9))*.012*Math.min(1.7,P.sp/2.6),-.78);fg14.rotation.set(-.16+Math.sin(T*3)*.02,.25,.12+Math.sin(T*2.2)*.03)}
/* ----- 自分の名を聞いて、敵が逃げる ----- */
const NMK=[18,40,75,130,200,300,500];function name14(){if(!P.out||!MELEE()||S.pl)return;const i=S.nm14|0;if(i>=NMK.length||S.kills<NMK[i])return;S.nm14=i+1;const n=nick(),l=units.filter(u=>!u.dead&&!u.lord&&distP(u)<24);if(!l.length)return;say(`「${n}」だ！`,'その名を聞いて、敵がおびえる',2100);vo(PAIN,.7,pan3(l[0].x),.1);sfx.yell(pan3(l[0].x),.8,.1);let k=0;for(const u of l){if(k<3+i*2&&R()<.6&&rout(u)){u.feint=false;u.sck=R()<.3?0:1;k++}else if(u.kind==='foot'&&!u.elite&&!u.ks&&!u.gun&&!u.co){u.frt=T+rr(1.6,2.8);u.mx=null;u.tg=null}}morale(5)}
/* ===== 新しい戦 ===== */
/* 三つの戦場：左・中・右の持ち場を、走って助けに回る */
const MT=[-29,0,29],MTN=['左','中','右'],MTZ=-46;
X2.mitu={sun:2,wx:1,w:'三つの戦場を守りぬきました。',rows:['lv','role','mel','gun','item','man'],begin(){put1(0,-30);if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);S.mg=[72,72,72];S.mk9=[0,0,0];S.len=lv3(120,130,150);S.mlt=0;for(let i=0;i<15;i++)mtFoe(i%3);say('三つの戦場','旗の色が赤い所へ、走って助けに行け',3200);steed(3,-27,PI,COATS[1]);steed(-4,-26,PI,COATS[3])},
  hud:()=>`${MTN.map((n,i)=>n+Math.max(0,S.mg[i]|0)).join(' ')}　あと${Math.max(0,Math.ceil(S.len-S.xt))}秒`,far:()=>-92,
  battle(dt){if(!S.sqI){S.sqI=1;S.front=MTZ-4;sqSet(1);for(const q of SQ){const k=q.i<2?0:q.i<5?1:2;q.od={k:'go',x:MT[k]+(q.i-[.5,3,5.5][k])*4,z:MTZ+3,dx:0,t:T+1e9};q.x=q.od.x;q.z=q.od.z}for(const m of mates)if(m.sq){m.x=m.sq.x+m.sqx;m.z=m.sq.z+m.sqz}}for(const q of SQ){const k=q.i<2?0:q.i<5?1:2;if(!q.hs&&(!q.od||q.od.t<T+99))q.od={k:'go',x:MT[k]+(q.i-[.5,3,5.5][k])*4,z:MTZ+3,dx:0,t:T+1e9};sqGo(q,q.x,q.z,14,MTZ-22,-14,dt,false)}S.front=MTZ-4;common(dt);stepMsg(dt);stepCos(dt);din(dt);if((arT-=dt)<0){arT=rr(9,13);arrowRain(0)}if((oaT-=dt)<0){oaT=rr(9,13);arrowRain(1)}},
  flow(dt){S.mt=(S.mt||0)-dt;const N=[0,0,0],M=[0,0,0],pi=MT.findIndex(x=>Math.abs(P.x-x)<13&&P.z<-28);for(const u of units){if(u.dead||u.flee||u.sur)continue;const i=MT.findIndex(x=>Math.abs(u.x-x)<14.5);if(i>=0&&u.z>MTZ-16)N[i]++}for(const m of mates)if(!m.dead){const i=MT.findIndex(x=>Math.abs(m.x-x)<14.5);if(i>=0)M[i]++}
    if(S.mt<0){S.mt=lv3(1.5,1.15,.95);const tot=units.filter(u=>!u.dead&&!u.flee).length;if(tot<Math.round(lv3(26,36,44)*Math.max(.7,U6))){const l=[0,1,2].filter(i=>S.mg[i]>0),k=S.hx9>T?S.hk9:l[R()*l.length|0];if(k!=null)for(let j=0;j<2;j++)mtFoe(k)}}
    if((S.hz9=(S.hz9??14)-dt)<0){S.hz9=lv3(26,21,17);const l=[0,1,2].filter(i=>S.mg[i]>0&&i!==pi);S.hk9=l[R()*l.length|0]??0;S.hx9=T+9;if(R()<.35)xCavAt(MT[S.hk9],lv3(2,3,4));say(MTN[S.hk9]+'の戦場が押されている！','助けに走れ',2300);sfx.horn();sfx.cry(.2)}
    for(let i=0;i<3;i++){if(S.mg[i]<=0)continue;let v=(M[i]-N[i]*.6)*.09-lv3(.55,.8,1);if(pi===i&&P.out&&!P.dn)v+=lv3(3.4,2.7,2.3);if(S.hx9>T&&S.hk9===i&&pi!==i)v-=1.3;S.mg[i]=clamp(S.mg[i]+clamp(v,-3.2,4)*dt,0,100);if(S.mg[i]<=0){S.mlt++;say(MTN[i]+'の戦場がくずれた','',2300);sfx.horn();morale(-14);if(S.mlt>1)return finish(false,'戦場がくずれた')}else if(S.mg[i]<28&&!S.mk9[i]){S.mk9[i]=1;feed(MTN[i]+'の味方が、もうもたない！')}else if(S.mg[i]>45)S.mk9[i]=0}
    if(S.xt>=S.len){S.score+=S.mg.reduce((a,b)=>a+b*12|0,0);finish(true)}}};
function mtFoe(i){const x=MT[i]+rr(-8,8),u=spawn('foot',x,MTZ-rr(19,27),{extra:true,x0:x});Object.assign(u,{gun:false,tx:x,dp:-99,v:rr(4.3,5.3)});if(R()<.1){u.elite=true;u.hp=u.max=CONFIG.hataHp;u.c=C$('#3a1420');u.sword=true}}
function xCavAt(x,n){for(let i=0;i<n;i++){const u=spawn('cav',x+(i-(n-1)/2)*2.2,MTZ-62-R()*4,{extra:true});u.tx=u.x}}
/* 大乱戦：千人の敵。一振りで何人も倒れる */
const SENL=[[820,'原昌胤'],[600,'土屋昌続'],[380,'内藤昌秀'],[160,'山県昌景']];
X2.sen={sun:4,wx:4,w:'千人の敵を破りました。',rows:['lv','role','mel','gun','item','man'],begin(){put1(0,-16);setBlade(true);S.sen=1000;S.sc9=0;S.sk9=0;S.dk=0;S.bombs=S.maxBomb=S.maxBomb+2;for(let i=0;i<22;i++)senFoe();say('千人の大乱戦','一振りで、まとめてなぎ倒せ',2800);sfx.horn();later(500,()=>sfx.cry(.36))},
  hud:()=>`敵 のこり${Math.max(0,Math.ceil(S.sen))}人　倒した数 ${S.kills}`,battle(dt){openB(dt,lv3(46,58,66),22);din(dt,1.6);if((S.snT=(S.snT||0)-dt)<0){S.snT=.42;if(units.filter(u=>!u.dead&&!u.d2&&!u.flee).length<lv3(48,54,70)*U6)for(let i=0;i<2;i++)senFoe()}},
  flow(dt){const k=S.kills-S.sk9,d=(S.dk||0)-S.sc9;if(k||d){if(!P.dn&&k>0)hl14(k);S.sk9=S.kills;S.sc9=S.dk||0;S.sen-=k*4+Math.max(0,d-k)*1.2}S.sen-=dt*.5;const q=SENL[S.sl9|0];if(q&&S.sen<=q[0]&&!lord){S.sl9=(S.sl9|0)+1;xChamp(q[1],clamp(P.x+rr(-6,6),-34,34),Math.max(CZ+14,P.z-21),(20+S.sl9*5)*lv3(.6,1,1.25),.95+S.sl9*.05);say(q[1],'この乱戦、わしが終わらせる',2300)}if(S.sen<=0){S.sen=0;if(!lord){S.xw=(S.xw||0)+dt;if(S.xw<.1){say('敵の大軍がくずれた！','',2300);for(const u of units)if(rout(u))u.feint=false}if(S.xw>2.6)finish(true)}}}};
function senFoe(){const x=clamp(P.x+rr(-20,20),-42,42),u=spawn('foot',x,Math.max(CZ-4,P.z-rr(17,34)),{extra:true,x0:x,hp:1,max:1});Object.assign(u,{gun:false,tx:x,dp:-99,v:rr(4.6,5.8)})}
/* 全滅するまで：どちらも新手は来ない */
X2.zen={sun:4,wx:2,w:'最後の一人まで戦いぬきました。',rows:['lv','role','mel','gun','item','man'],begin(){put1(0,-18);if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);S.zen=1;S.ep=lv3(200,270,330);S.e0=S.ep;S.bombs=S.maxBomb=1;let k=0;const n=lv3(50,44,40);for(const m of mates){if(m.rt||m.vip||m.umb)continue;if(++k>n){m.hx=m.x=0;m.hz=m.z=400;m.ox2=1}else{m.x=m.hx=((k%17)-8)*1.9;m.z=m.hz=-20-(k/17|0)*2}}S.a0=Math.min(n,k);for(let i=0;i<Math.round(42*Math.max(.7,U6));i++)zenFoe(i);say('全滅するまで','新手は来ない。今いる者だけで戦え',3000)},
  hud:()=>`味方 ${zenA()}　敵 ${zenE()}`,battle(dt){army(dt,CZ+30);common(dt);stepCos(dt);din(dt);if(S.st==='adv'&&(S.stT-=dt)<0)S.st='hold'},
  flow(dt){if(S.ep>0&&units.filter(u=>!u.dead&&!u.d2&&!u.flee).length<Math.round(42*Math.max(.7,U6)))zenFoe(-1);for(const u of units)if(u.flee&&u.fT>5&&!u.dead)u.gone=1;back14();const a=zenA(),e=zenE();if(!S.z10&&(a<=10||e<=10)){S.z10=1;say(e<=10?'敵は、のこり十人':'味方は、のこり十人','ここが、最後の踏んばりだ',2600);sfx.taiko();sfx.horn();slow=Math.max(slow,.5);for(const u of units)if(!u.dead&&!u.flee){u.bu=T+6;u.dp=-99}}if(e<=0&&!lord){S.xw=(S.xw||0)+dt;if(S.xw>2){S.score+=a*150;finish(true)}}}};
const hl14=k=>{const v=k*lv3(1.6,2,1.2)*(S.xm==='dai'?1.7:1);S.cap=Math.min(100,S.cap+v*.8);S.php=Math.min(S.cap,S.php+v)};
const back14=()=>{for(const u of units)if(!u.dead&&!u.flee&&!u.sur&&u.up==null&&!u.lord&&(u.z>P.z+30||u.z>-3)){u.z=P.z-rr(34,42);u.x=clamp(P.x+rr(-14,14),-38,38);u.tg=null;u.mx=null}};
const zenA=()=>mates.filter(m=>!m.dead&&m.hz<300&&!m.umb).length+1,zenE=()=>S.ep+units.filter(u=>!u.dead&&!u.flee&&!u.sur).length;
function zenFoe(i){if(S.ep<=0)return;S.ep--;const x=i>=0?((i%12)-5.5)*2.6+rr(-.6,.6):clamp(P.x+rr(-15,15),-38,38),u=spawn('foot',x,i>=0?-44-(i/12|0)*2.2:Math.max(CZ+10,S.front-rr(24,32)),{extra:true,x0:x});Object.assign(u,{gun:false,tx:x,dp:-99});if(S.e0-S.ep>S.e0*.7&&R()<.3){u.elite=true;u.hp=u.max=CONFIG.hataHp;u.c=C$('#3a1420');u.sword=true}}
/* 大決戦：三つの戦が、休みなく続く */
const DAI=[{n:'一の戦　朝もやの野原',s:'敵の足軽をけちらせ',g:[18,18,26]},{n:'二の戦　騎馬隊と鬼の面',s:'馬と、面の隊が来る',g:[18,18,26]},{n:'三の戦　三人の猛将',s:'一人ずつ、討ち取れ',g:[0,0,0]}],D3=['山県昌景','内藤昌秀','馬場信春'];
X2.dai={sun:0,wx:0,w:'三つの戦を、休みなく勝ちぬきました。',tw:'大決戦、勝利！',rows:['lv','role','mel','gun','item','man'],begin(){put1(0,-14);if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);S.dp9=-1;S.d3=0;for(let i=0;i<14;i++)spawnExtra();sky13([.7,.24],WX[0]);daiGo(0)},
  hud:()=>S.dp9===2?`三の戦　${Math.min(3,S.d3+1)}人目 / 3人`:`${S.dp9?'二':'一'}の戦　あと${Math.max(0,S.g9-S.kills)}人`,battle(dt){openB(dt,S.dp9===2?lv3(18,22,32):lv3(26,30,42),S.dp9===1?lv3(10,15,10):26);din(dt,1.2)},
  flow(dt){skyT13(dt);{const k=S.kills-(S.sk9??0);if(k>0){if(!P.dn)hl14(k);S.sk9=S.kills}}if(S.dp9<2){if(S.kills>=S.g9&&!lord)daiGo(S.dp9+1);else if(S.dp9===1&&(S.o9T=(S.o9T??5)-dt)<0){S.o9T=lv3(34,27,22);oniIn(clamp(P.x+rr(-9,9),-30,30),Math.max(CZ+16,P.z-32),P.z-9)}}else if(!lord){S.xw=(S.xw||0)+dt;if(S.d3n&&S.xw>.1&&S.d3n===S.d3+1){hl14(14);S.d3++;if(S.d3>=3)S.d3=3}if(S.d3>=3){if(S.xw>2.6)finish(true)}else if(S.xw>(S.d3?3.4:2.4)){S.xw=0;const n=D3[S.d3];S.d3n=S.d3+1;xChamp(n,clamp(P.x+rr(-6,6),-34,34),Math.max(CZ+14,P.z-21),(20+S.d3*5)*lv3(.6,.9,1.25),1+S.d3*.07);say(n,['赤備えの力、見せてやろう','ここが、おぬしの墓場だ','わしを倒さねば、先へは進めぬ'][S.d3],2500)}}else S.xw=0}};
function daiGo(i){S.dp9=i;const d=DAI[i];S.g9=S.kills+d.g[S.lv|0];say(d.n,d.s,3200);sfx.horn();for(let k=0;k<4;k++)later(300+k*320,sfx.taiko);later(700,()=>sfx.cry(.32));if(i){S.cap=Math.min(100,S.cap+75);S.php=S.cap;S.ya=S.maxYa;S.bombs=Math.min(S.maxBomb,S.bombs+1);S.score+=1500;sky13(i===1?[.1,.7]:[-.66,.26],WX[i===1?1:4],9);feed('傷と矢がもどった');if(i===1){if(!P.ride)steed(P.x+2.5,P.z+3,PI,COATS[2]);later(2500,()=>mode==='play'&&xCav(lv3(4,6,8)))}}}
/* ----- つなぎ ----- */
function step14(dt){light14(dt);stepBits(dt);if(!S||S.gen||mode!=='play')return;P.kk=Math.max(0,(P.kk||0)-dt*2.8);chgT(dt);quake14(dt);heart14(dt);heat14(dt);feet14(dt);flap14();if(S.tut||S.tk)return;push14(dt);seiStep(dt);ahS14(dt);crashMe();if(FLD14()){grab14(dt);fol14(dt);if(!S.shi){eye14(dt);if(OPEN4())smoke14(dt);name14()}}else F14.on=0;rvg14(dt)}
function cam14(dt){trail14(dt);flag14(dt);const k=Math.sin(Math.min(1,(P.kk||0))*PI);leg14.visible=k>.02;if(leg14.visible)leg14.position.set(.1,mix(-.62,-.2,k),mix(.3,-.18,k))}
function draw14(){hor14();if(!S||mode==='title')return;for(const b of DB){J(M2,null,b.x,b.y,b.z,b.a,b.b,0);put(b.k,M2,b.c)}for(const g of G14)drawUnit(g);if(sg14&&CM)0;for(const u of AH)drawUnit(u);drawFo();if(gq14>.14&&!P.air)for(const p of PB){if(Math.abs(p[0]-P.x)>3.6||Math.abs(p[1]-P.z)>3.6||p[4]>1e8){p[0]=P.x+rr(-3.4,3.4);p[1]=P.z+rr(-3.4,3.4);p[4]=0}const h=Math.abs(Math.sin(T*(9+p[2])+p[2]*3))*gq14*.17;J(M2,null,p[0],gy(p[0],p[1])+.02+h,p[1],T*4*gq14+p[2],p[2]);M2.scale(SC.setScalar(p[3]));put('pb',M2,cWh)}
  if(S.xm==='mitu')for(let i=0;i<3;i++){const g=S.mg[i];if(g<=0)continue;J(M2,null,MT[i],gy(MT[i],MTZ+1),MTZ+1,0,P.yaw);M2.scale(SC.set(1.6,1.9,1.6));put(g<40?'m1':g<65?'m2':'m3',M2,cWh)}}
for(const [k,c] of [['m1','#ff3a22'],['m2','#ffc24a'],['m3','#6fd08a']])part(k,merge([at(Cy(.05,.05,3.4,6),'#3a281c',0,1.7,0),at(Bx(1,.75,.03),c,.52,2.95,0),at(To(1,.06,PI*2,5,26),c,0,.12,0,PI/2)]),new THREE.MeshBasicMaterial({vertexColors:true,fog:false}),3,false);
function reset14(){spEnd();P.rsh=P.fk14=0;P.rshW=0;DB.length=TR.length=G14.length=AH.length=0;sg14=null;ch14=0;$('bV').style.boxShadow='';P.grb=null;P.kk=P.fl14=P.seW=P.hsp=0;gb14=rr(16,28);sm14=rr(20,32);ey14=T+rr(6,10);rg14=0;gq14=0;F14.s0=null;F14.on=0;F14.s=0;S.rg9=0;S.rgT=null;if(!S.wave)NBH.fill(0);for(const o of tAr)o.visible=false;for(const m of mates)m.hl=0}

/* ===== 倒れた兵は消えず、同じ場所に重なっていく ===== */
const BD=[],HG=1/.7,HW=150,HD=300,HMAP=new Float32Array(HW*HD);let bdS=null,hmT5=0;
const hIx=(x,z)=>{const i=Math.floor((x+52)*HG),j=Math.floor((z+185)*HG);return i<0||j<0||i>=HW||j>=HD?-1:j*HW+i};
const alMax=()=>[260,170,100][lite];
/* 山の高さ：地面から、いちばん上の体までの高さ */
const pileH=(x,z)=>{const i=hIx(x,z);return i<0?0:HMAP[i]};
/* なだらかにした高さ。歩く人がのるときに使う */
const pileS=(x,z)=>(pileH(x,z)*2+pileH(x+.45,z)+pileH(x-.45,z)+pileH(x,z+.45)+pileH(x,z-.45))/6;
function pileUp(r){const h=r.y-gy(r.x,r.z)+.04;for(const [a,b] of [[0,0],[.5,0],[-.5,0],[0,.5],[0,-.5]]){const i=hIx(r.x+a,r.z+b);if(i>=0){const v=a||b?h*.72:h;if(v>HMAP[i])HMAP[i]=v}}}
function pileMap(){HMAP.fill(0);for(const u of BD)pileUp(u.r);for(const u of units)if(u.dead&&u.r&&u.r.on)pileUp(u.r);for(const m of mates)if(m.dead&&m.r&&m.r.on&&m!==P.car)pileUp(m.r)}
/* 落ちてきた体が止まる高さ */
const restY=r=>Math.min(1.25,pileH(r.x,r.z)*.93);
const wR=(r,a)=>a+(-1.52-a+(r.we||0))*(r.wk||0);
function landed(r){r.wk=0;r.we=rr(-.12,.1);const h=restY(r);r.ae=rr(-.16,.16)+(h>.15?rr(-.24,.24):0);r.be=(r.be||0)+(h>.15?rr(-.5,.5):rr(-.14,.14));pileUp(r)}
function bury(u){if(!u.r||u.vip||u.hime||u.tgt||u.umb||u.nd||!S)return;u.tg=u.co=u.sq=u.cl=u.hs=null;u.wnd=u.hop=u.sw=0;u.bd=1;u.dead=99;if(u.kind==='cav'&&!u.noHorse&&(!u.tumble||BD.filter(b=>b.hs9).length>70))u.noHorse=true;u.hs9=u.kind==='cav'&&!u.noHorse;u.run=0;
  if(!u.r.on){u.r.y=gy(u.r.x,u.r.z)+.2+restY(u.r);u.r.on=1;u.r.a=u.r.a<0?-PI/2:PI/2;landed(u.r)}u.wz=0;u.jk=0;if(u.al9&&BD.filter(b=>b.al9).length>=alMax()){const i=BD.findIndex(b=>b.al9);BD.splice(i,1)}BD.push(u)}
/* 味方は生き返って戻るので、倒れた体だけ写して残す */
function buryM(a){if(a.r&&a.r.on&&!a.vip&&S&&!S.tut)bury({al9:1,kind:a.kind==='ally'?'mate':a.kind,x:a.x,z:a.z,yaw:a.yaw,side:a.side,ph:a.ph,gp:a.gp,c:a.c,coat:a.coat,sword:a.sword,gun:a.gun,bow:a.bow,aim:a.aim,cap:a.cap,kab:a.kab,elite:a.elite,horo:a.horo,nf:a.nf||R()<.72,noHorse:true,r:{...a.r}})}
function clear15(){BD.length=0;HMAP.fill(0)}
function step15(dt){if((hmT5-=dt)<0){hmT5=.6;pileMap()}if(!S)return;for(const u of units)if(!u.dead&&u.kind==='foot'){const h=pileS(u.x,u.z);u.ft=(u.ft||0)+(Math.min(.8,h)-(u.ft||0))*Math.min(1,dt*7)}for(const m of mates)if(!m.dead){const h=pileS(m.x,m.z);m.ft=(m.ft||0)+(Math.min(.8,h)-(m.ft||0))*Math.min(1,dt*7)}
  const h=P.out&&!P.ride&&!P.dn?Math.min(.75,pileS(P.x,P.z)):0;P.ft=(P.ft||0)+(h-(P.ft||0))*Math.min(1,dt*6)}
function draw15(){if(!BD.length)return;const l=lodD;lodD=Math.min(l,lite?30:touch?52:90);const far=[130,115,100][lite]**2,mid=touch?[34,24,15][lite]**2:46*46;let hn=0;for(const u of BD){const x=u.r.x-cam.position.x,z=u.r.z-cam.position.z,d=x*x+z*z;if(d>far)continue;if(cull&&x*cfx+z*cfz<-1.5)continue;if(d>mid){const r=u.r;J(M4,null,r.x,r.y,r.z,r.a,u.yaw,r.b);put('bh',M4,tone16(u,u.c));if(!u.hs9||hn++>24)continue}const ox=u.x,oz=u.z;if(!u.hs9){u.x=u.r.x;u.z=u.r.z}drawUnit(u);u.x=ox;u.z=oz}lodD=l}

/* ===== 踏み荒らされた地面、一人ずつちがう鎧、遠くの黒い煙 ===== */
let wkS=null,wkT=0,wkK='';
function wkBase(){for(let j=0;j<WKH;j++)for(let i=0;i<WKW;i++){const x=i-64+.5,z=j-184+.5;let v=.1+fbm(x/6+20,z/7+9,4)*.42;v+=.34*Math.exp(-Math.pow((z+9)/9,2))+.2*Math.exp(-Math.pow((z+44)/22,2));v+=.3*Math.exp(-Math.pow((x-6*Math.sin(z*.05))/3.2,2));WKD[(j*WKW+i)*4]=clamp(v-.12,0,.72)*255}wkTex.needsUpdate=true}
const wkAdd=(x,z,v)=>{const i=Math.floor(x+64),j=Math.floor(z+184);if(i<0||j<0||i>=WKW||j>=WKH)return;const k=(j*WKW+i)*4;WKD[k]=Math.min(250,WKD[k]+v)};
/* 兵や馬が通るほど、草がたおれて泥になる */
function step16(dt){if((wkT-=dt)>0)return;wkT=.5;if(!S){if(wkS!==0){wkS=0;wkBase()}return}if(wkS!==S){if(!(wkS&&S.wave))wkBase();wkS=S}
  for(const u of units)u.r?u.dead<2&&wkAdd(u.r.x,u.r.z,22):wkAdd(u.x,u.z,(u.kind==='cav'?14:4)*Math.min(1,.3+(u.run||0)));for(const m of mates)if(!m.dead&&m.run>.2)wkAdd(m.x,m.z,4);for(const m of steeds)if(m.run>.2)wkAdd(m.x,m.z,10);if(P.out&&P.sp>.5)wkAdd(P.x,P.z,P.ride?18:7);wkTex.needsUpdate=true}
/* 遠くの村から上がる黒い煙 */
const SMK=(()=>{const g=new THREE.PlaneGeometry(1,1).translate(0,.5,0),L=[[-122,-236,78,88,.2],[34,-262,58,70,5.7],[62,-262,40,52,9.1],[176,-228,90,96,8.4]];
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,fog:false,uniforms:{uT,fg:{value:FOG},uWd},vertexShader:'attribute vec4 s;varying vec2 v;varying float sd;void main(){v=uv;sd=s.w;vec3 b=vec3(instanceMatrix[3].xyz);vec3 r=normalize(cross(vec3(0.,1.,0.),cameraPosition-b));gl_Position=projectionMatrix*viewMatrix*vec4(b+r*position.x*s.x+vec3(0.,position.y*s.y,0.),1.);}',
  fragmentShader:`varying vec2 v;varying float sd;uniform float uT,uWd;uniform vec3 fg;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){float y=v.y;float cx=.24+y*y*.42+.05*sin(y*7.+sd+uT*.13),w=.07+y*.23;vec2 q=vec2((v.x-cx)/w,y*7.-uT*.22+sd);float a=n(q*vec2(1.1,1.)+sd)*.55+n(q*2.3+3.)*.3+n(q*5.1)*.15;float e=1.-smoothstep(.35,1.05,abs(q.x)+(a-.5)*1.1);float al=e*smoothstep(1.,.45,y)*smoothstep(.02,.3,y)*(.55+.5*a);
  vec3 c=mix(vec3(.05,.045,.045),fg*.62,.22+y*.5)*(.75+.5*a);gl_FragColor=vec4(c,al*.72);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  }`});g.setAttribute('s',new THREE.InstancedBufferAttribute(new Float32Array(L.flatMap(l=>[l[2],l[3],0,l[4]])),4));const q=new THREE.InstancedMesh(g,m,L.length);L.forEach((l,i)=>{O.position.set(l[0],gy(l[0],l[1])-2,l[1]);O.rotation.set(0,0,0);O.scale.set(1,1,1);O.updateMatrix();q.setMatrixAt(i,O.matrix)});q.frustumCulled=false;q.renderOrder=-1;scene.add(q);return q})();
function draw16(){SMK.visible=!!S&&!S.tut&&!S_('naka','tou','mato','yabu','yado')&&SEA.grass[0].visible}
/* 一人ずつ、色あせとよごれを変える */
const VR=Array.from({length:12},(_,i)=>{const k=.62+(i*5%12)/12*.5,w=(i*7%12)/12;return{k,w,h:new THREE.Color(k*1.02+.08,k+.06,k*.94+.04),l:new THREE.Color(.62+w*.36,.55+w*.36,.45+w*.38)}}),vMud=col('#4d3b28');
const vr16=u=>u.v9??=(u===me||u.lord)?null:VR[Math.floor(R()*12)];
function tone16(u,c){const q=vr16(u);if(!q||!c)return c;if(u.c9s!==c){u.c9s=c;const t=u.c9=new THREE.Color().copy(c);t.multiplyScalar(q.k*1.05);const l=t.r*.3+t.g*.55+t.b*.15;t.r+=(l-t.r)*.16;t.g+=(l-t.g)*.16;t.b+=(l-t.b)*.16;t.lerp(vMud,.06+q.w*.16)}return u.c9}

/* ===== 体の動き：腰・肩・ひざ・足を別々に、なめらかに動かす ===== */
const swE=(q,a,b,c)=>{if(q<.42){const k=q/.42;return mix(a,b,1-(1-k)*(1-k))}if(q<.6){const k=(q-.42)/.18;return mix(b,c,k*k*(3-2*k))}const k=(q-.6)/.4;return mix(c,a,k*k*(3-2*k))};
/* 腕の角度を、とばずにつなぐ */
const sm17=(u,v)=>{const a=u.a9;if(!a||u.r)return v;const k=1-Math.exp(-a.dt*(u.sw>0?34:11));return a.w=a.w==null?v:a.w+(v-a.w)*k};
function pose17(u){const a=u.a9??={t:T,tw:0,ln:0,rl:0,st:0,lu:0,yw:u.yaw,yr:0,rc:0,s:R()<.5?-1:1};const dt=a.dt=clamp(T-a.t,0,.1);a.t=T;if(!dt)return a;
  const run=clamp(u.run||0,0,1.2),ph=u.gp,sw=u.sw>0?1-u.sw:-1,mv=run>.25,fight=!mv&&!u.gun&&!u.bow&&(sw>=0||u.gd>0||u.tg&&u.kind!=='ally'||u.co);
  let tw=-Math.sin(ph)*.2*run,ln=.05*run,rl=Math.cos(ph)*.035*run;if(sw>=0){if(u.sword){tw+=swE(sw,0,-.55,.5)*a.s;ln+=swE(sw,0,-.1,.3)}else{tw+=.32*(u.jab||0);ln+=.2*(u.jab||0)}}
  if(u.gd>0){ln-=.06;tw+=.18*a.s}if(u.stg>0||u.stun>0){ln-=u.stun>0?-.3:.26;rl+=Math.sin(T*7+u.ph)*.1}if(u.lg>0)ln+=.1;if(u.bg)ln+=u.bg===1?.3+.16*Math.sin(T*3.4+u.ph):.5*Math.max(0,Math.sin(Math.min(1,u.sT/1.4)*PI));if(!mv){ln+=Math.sin(T*1.7+u.ph)*.018;rl+=Math.sin(T*.8+u.ph*2)*.025;if(fight){ln+=.09;tw+=.16*a.s}}
  let y=u.yaw-a.yw;y=Math.atan2(Math.sin(y),Math.cos(y));a.yw=u.yaw;a.yr+=(clamp(y/dt,-5,5)-a.yr)*Math.min(1,dt*8);rl-=a.yr*.045*run;
  const k=1-Math.exp(-dt*(sw>=0?26:12)),q=1-Math.exp(-dt*7);a.tw+=(tw-a.tw)*k;a.ln+=(ln-a.ln)*k;a.rl+=(rl-a.rl)*k;a.st+=((fight?1:0)-a.st)*q;a.lu+=((sw>=0&&!mv?swE(sw,0,-.15,1):0)-a.lu)*k;return a}
/* 倒れている間は手足が投げ出され、地面でそれぞれちがう形になる */
function dead17(u){return mov19(u,d17(u))}
function d17(u){const r=u.r;let d=r.d9;if(!d){const f=r.a<0||r.on&&r.a<0;d=r.d9={h:[rr(-.55,.12),rr(-.35,.15)],k:[rr(0,1),rr(0,.6)],o:[rr(.04,.34),rr(.04,.34)],ln:rr(-.12,.16),tw:rr(-.45,.45),rl:rr(-.2,.2)}}return d}
function legs17(H,u,ph,run,kn){const r=u.r,a=u.a9,am=.66*run;for(const s of [-1,1]){let h,k,o=0;if(r){const d=dead17(u),i=s>0?1:0,w=r.wk||0,b=r.a>0?.12:1,fl=(1-w)*(r.on?.5:1),t=T*8+u.ph;h=d.h[i]*w*b+Math.sin(t+s)*.45*fl-kn*(s>0?1.45:.1)*(1-w);k=d.k[i]*w*(r.a>0?.45:1)+(.45+.35*Math.sin(t*1.2-s))*fl+kn*1.45*(1-w);o=s*(d.o[i]*w+.12*fl)}
  else{const q=ph+(s>0?0:PI),sn=Math.sin(q),c=Math.cos(q),f=s*a.s,l=a.lu*(1-run);h=-sn*am-.06*run-kn*(s>0?1.45:.1)-a.st*(1-run)*(f>0?.34:-.2)-l*(f>0?.42:-.22);k=(Math.max(0,c)**1.3*1.25+.16*Math.max(0,-sn))*am*1.25+.1*run+kn*(s>0?1.45:1.5)+a.st*(1-run)*(f>0?.36:.14)+l*(f>0?.4:.05);o=s*.07*a.st*(1-run)}
  J(M2,H,s*.095,-.04,0,h,0,o);put('lu',M2,lC);J(M3,M2,0,-.42,0,k);put('ll',M3,lC)}}
/* 雨にぬれる */
function wet17(dt){const w=wx&&wx.rain>0&&!(S&&S_('naka','tou'))?1:0;uWet.value+=(w-uWet.value)*Math.min(1,dt*.5);uWs.value.copy(FOG);uPl.value=S&&S_('naka','tou')?0:1}

/* ===================================================================
   有名な戦：桶狭間・川中島・関ヶ原・大坂夏の陣
   =================================================================== */
const ch18=(n,hp,hd,a,b,z)=>{const u=xChamp(n,clamp(P.x+rr(-5,5),-34,34),Math.max(CZ+12,z??P.z-22),hp*lv3(.6,1,1.25),hd);say(a||n,b,2700);return u};
const base18=z=>{put1(0,z);if(S.role!=='teppo'&&S.role!=='yumi')setBlade(true);S.f8=0;S.k8=0;S.t8=0;S.w8=0};
/* 味方の数をしぼる */
function few18(n){let k=0;for(const m of mates){if(m.rt||m.vip||m.umb)continue;if(++k>n){m.hx=m.x=0;m.hz=m.z=400;m.ox2=1}}}
const left8=n=>Math.max(0,n-(S.kills-S.k8)),win8=(dt,w=2.8)=>{if(!lord){S.w8+=dt;if(S.w8>w)finish(true)}else S.w8=0};
const ring8=(n,z,r=7)=>{for(let i=0;i<n;i++){const a=i/n*PI*2;elite(clamp(P.x+Math.cos(a)*r,-38,38),z+Math.sin(a)*r*.5,{c:C$('#5a2a3a')})}};
/* 桶狭間：大雨の中を近づき、雨がやんだら今川義元の本陣へ突っこむ */
X2.oke={sun:3,wx:2,w:'2万とも伝わる今川の大軍を破り、今川義元を討ち取りました。',tw:'桶狭間、勝利！',rows:['lv','role','mel','gun','item','man'],begin(){base18(-18);S.fc='#5a2a3a';S.tn8=1;few18(30);S.wvT=99;for(let i=0;i<lv3(9,13,17);i++)foeP(rr(-22,22),-46-R()*34,{sword:R()<.5});say('桶狭間　大雨','雨の音にまぎれて、敵の陣へ近づけ',3200)},
  hud:()=>S.f8<1?'雨にまぎれて進め':S.f8<2?`義元の本陣まで ${Math.max(0,Math.round(P.z+104))}m`:S.f8<3?`旗本 あと${live2(u=>u.elite)}人`:'今川義元を討て',far:()=>CZ-8,
  battle(dt){if(!S.f8){army(dt,CZ+30);common(dt);stepCos(dt)}else openB(dt,lv3(18,26,34),0);din(dt,S.f8?1:.3)},
  flow(dt){skyT13(dt);if(!S.f8){if(P.z<-58||S.kills>=5||S.xt>40){S.f8=1;sky13([.3,.6],WX[1],6);S.wvT=12;say('雨がやんだ！','今だ、義元の本陣へかかれ！',3000);sfx.horn();vo('v_yamu',1);later(700,()=>sfx.cry(.36));S.st='adv';S.stT=16;for(const u of units)if(!u.dead&&u.kind==='foot'){u.frt=T+4;u.mx=null;u.tg=null;u.hold=false;u.post=0;if(R()<.35&&rout(u))u.feint=false}}}
    else if(S.f8<2){if(P.z<-88){S.f8=2;ring8(lv3(8,11,14),Math.max(CZ+20,P.z-18));say('義元の旗本','輿（こし：大将が乗る台）を守る兵を、けちらせ',2800);sfx.taiko()}}
    else if(S.f8<3){S.t8+=dt;if(S.t8>1.5&&live2(u=>u.elite)<=2){S.f8=3;ch18('今川義元',36,1,'今川義元','海道一の弓取りと呼ばれた、わしが相手だ')}}else win8(dt)}};
/* 川中島：霧の中から上杉の大軍。車がかり、そして謙信の一騎がけ */
X2.kawa={sun:0,wx:0,w:'霧の川中島を、最後まで戦いぬきました。',tw:'川中島、勝利！',rows:['lv','role','mel','gun','item','man'],begin(){base18(-14);S.fc='#5d6470';S.tn8=1;S.wvT=99;S.goal=lv3(18,26,32);sky13([.7,.22],{...WX[0],den:.045});say('川中島　八幡原','霧で何も見えない。耳をすませ',3400);for(let i=0;i<4;i++)later(2600+i*1700,()=>{sfx.neigh(rr(-1,1));hiss('lowpass',160,60,1.2,.4,.5,rr(-.6,.6))})},
  hud:()=>S.f8<1?'霧の中':S.f8<2?`車がかり　あと${left8(S.goal)}人`:S.f8<3?`謙信の一騎がけ　受けろ ${S.kz||0}/3`:'上杉謙信を討て',
  battle(dt){if(!S.f8){army(dt,CZ+30);common(dt);stepCos(dt)}else openB(dt,S.f8<2?lv3(20,28,36):lv3(10,14,20),0);din(dt,S.f8?1.2:.12)},
  flow(dt){skyT13(dt);if(!S.f8){if(S.xt>11){S.f8=1;S.wvT=16;S.k8=S.kills;sky13([.5,.42],WX[3],6);say('霧が晴れた！','目の前に、上杉の大軍だ',3000);vo('v_kiri',1);sfx.horn();later(900,()=>sfx.cry(.36));for(const k of [-1,0,1])company(clamp(P.x+k*11,-34,34),P.z-27,P.z-9).v=3.3}}
    else if(S.f8<2){if(!left8(S.goal)){S.f8=2;S.kz=0;S.kr=0;S.t8=1.4;say('白い頭巾の武者が来る！','「受ける」を押して、馬上の太刀を受けろ',3200);sfx.horn();sfx.neigh(0)}}
    else if(S.f8<3){const u=units.find(u=>u.s18&&!u.gone);if(!u&&(S.t8-=dt)<0){if(S.kz>=3||S.kr>=7){S.f8=3;ch18('上杉謙信',38,1.1,'上杉謙信','見事だ。馬を下りて相手をしよう').c=C$('#dfe3e8')}else{S.kr++;kens()}}}else win8(dt)}};
function kens(){const a=rr(-.8,.8),x=clamp(P.x+Math.sin(a)*30,-43,43),z=clamp(P.z-Math.cos(a)*30,CZ+6,FZ-2),u=spawn('cav',x,z,{extra:true,hp:99,max:99,hold:true,line:1e3});Object.assign(u,{s18:1,c:C$('#e4e8ec'),coat:C$('#efece4'),yaw:Math.atan2(P.x-x,P.z-z),v:12.5,run:1,h8:0,sd:R()<.5?-1:1});sfx.neigh(pan3(x));sfx.yell(pan3(x),.9,.1);feed('謙信が来る！');return u}
function s18(u,dt){u.t+=dt;u.run=1;u.gp+=dt*u.v*1.02;u.low=.6;const d=distP(u);if(!u.h8&&d<16&&d>4){const a=Math.atan2(P.x-u.x,P.z-u.z);turn(u,a+u.sd*Math.asin(Math.min(.5,1.25/d)),dt*.8)}u.x+=Math.sin(u.yaw)*u.v*dt;u.z+=Math.cos(u.yaw)*u.v*dt;if(u.hp<99){u.hp=99;if(!u.h9){u.h9=1;S.kz++;pts('一太刀あびせた！')}}
  if(!u.h8&&d<2.7){u.h8=1;slow=Math.max(slow,.12);if(P.guard&&Math.abs(angP(u))<1.4){S.kz++;ck14(34);clash14(1.4);sfx.clang(0,1);shake=1;vibe(60);pts('太刀を受けた！')}else if(!u.h9){sfx.slash();hurt(lv3(13,19,26));shake=1;if(mode==='play'&&!P.dn)pts('斬られた！　「受ける」で防げ')}}
  if(u.h8&&d>26||u.t>7){u.gone=1;S.t8=rr(1.2,2.2)}}
/* 関ヶ原：霧の朝から、小早川の裏切りまで */
const KB18=[];const cKb=C$('#7d4fb5');
part('zk',merge([...head1.slice(0,-1),at(loft([[0,.765,-.01,.03,.03,UP],[0,.755,-.01,.075,.085,UP],[0,.72,-.012,.1,.112,UP],[0,.68,-.018,.108,.112,UP]],16),'#ece8de'),at(loft([[0,.7,-.035,.106,.09,UP],[0,.62,-.045,.112,.09,UP],[0,.53,-.05,.15,.105,UP],[0,.47,-.05,.19,.12,UP]],16),'#ece8de'),at(To(.1,.014,PI*2,6,18),'#d8d2c4',0,.7,.0,PI/2-.1,0,0,1,1.08,1)]),mFix,2);
function kbSet(){KB18.length=0;for(let i=0;i<54;i++){const x=33+(i%9)*1.6+rr(-.3,.3),z=P.z-10-(i/9|0)*1.9+rr(-.3,.3);KB18.push({kind:'foot',x,z,yaw:-PI/2,side:1,ph:R()*6,gp:0,run:0,c:cKb,nf:i%3?1:0,sword:i%4===0})}}
function kbGo(foe){vo('v_koba',1);sfx.horn();later(600,()=>sfx.cry(.42));shake=1;for(const q of KB18)q.go=1;if(foe){KB18.forEach((q,i)=>{if(i%2)return;const u=spawn('foot',q.x,q.z,{extra:true,x0:q.x});Object.assign(u,{gun:false,c:cKb,dp:-99,v:rr(5,6),kb:1})});KB18.length=0;let n=0;for(const m of mates)if(!m.dead&&!m.rt&&R()<.25&&n++<14)fell(m,-1,0,.5);morale(-16)}
  else{let i=0;for(const m of [...mates].sort((a,b)=>(b.dead?1:0)-(a.dead?1:0)))if(!m.rt&&!m.umb&&!m.vip&&!m.n8&&m.hz<300&&i<30){const q=KB18[i++];Object.assign(m,{dead:0,r:null,x:q.x,z:q.z,yaw:-PI/2,tg:null,c:cKb,tr:1})}KB18.length=0;let n=0;for(const u of units)if(R()<.5&&rout(u)){u.feint=false;n++}morale(22)}}
X2.seki={sun:0,wx:0,w:'天下分け目の関ヶ原を、戦いぬきました。',tw:'関ヶ原、勝利！',rows:['lv','role','mel','gun','item','man'],begin(){base18(-14);const w=S.wst;S.fc=w?'#7a2a22':'#3a4a6a';S.goal=lv3(16,24,30);X2.seki.w=w?'西軍として関ヶ原を戦い、東軍の猛将を破りました。本当の歴史では、西軍はこの日のうちに負けています。':'東軍として関ヶ原を戦い、石田三成の本陣を破りました。三成はこのあと捕らえられました。';for(let i=0;i<14;i++)spawnExtra();sky13([.75,.24],{...WX[0],den:.024});later(9e3,()=>mode==='play'&&S.xm==='seki'&&sky13([.4,.55],WX[1],10));say('関ヶ原',w?'石田三成の西軍に加わり、家康の東軍と戦う':'徳川家康の東軍に加わり、石田三成の西軍と戦う',3400)},
  hud:()=>S.f8<1?`${S.wst?'西軍':'東軍'}　あと${left8(S.goal)}人`:S.f8<2?(S.wst?'井伊直政を討て':'島左近を討て'):S.f8<3?(S.wst?'小早川は、どちらにつく？':'小早川に問いかけろ'):S.f8<4?`${S.wst?'小早川の軍をくいとめろ':'総攻め'}　あと${left8(S.g2)}人`:S.wst?'本多忠勝を討て':'石田三成を討て',
  battle(dt){openB(dt,S.f8===2?lv3(10,14,18):lv3(24,34,42),24);din(dt,1.4)},
  flow(dt){skyT13(dt);const w=S.wst;if(!S.f8){if(!left8(S.goal)&&!lord){S.f8=1;kbSet();w?ch18('井伊直政',30,1,'井伊直政','赤備えの強さ、受けてみよ'):ch18('島左近',30,1,'島左近','三成どのの所へは、行かせぬ')}}
    else if(S.f8<2){if(!lord){S.f8=2;S.t8=0;KB18.length||kbSet();say('小早川の軍が動かない',w?'右の丘のふもとで、じっとこちらを見ている':'右の丘のふもとにいる。緑のボタンで、鉄砲を撃って問いかけろ',3600)}}
    else if(S.f8<3){S.t8+=dt;if(w?S.t8>6:S.t8>25){sek18()}}
    else if(S.f8<4){if(!left8(S.g2)&&!lord){S.f8=4;w?ch18('本多忠勝',38,1.1,'本多忠勝','蜻蛉切の切れ味、見せてやろう'):ch18('石田三成',34,1,'石田三成','大一大万大吉。みなのための戦だ')}}else win8(dt)}};
function sek18(){if(S.f8!==2)return;const w=S.wst;S.f8=3;S.k8=S.kills;S.g2=lv3(10,14,18);kbGo(w);if(w)say('小早川が裏切った！','紫の兵が、横から攻めてくる',3200);else{say('小早川が動いた！','西軍へおそいかかった。今だ、押せ！',3200);if(S.tab8!=null&&TV8.f.kid)later(3600,()=>{if(mode==='play'){say('助けた若者が来た！','桶狭間の恩を返しに、仲間を連れてきた',3200);S.php=S.cap=100;for(const m of mates)if(m.dead)m.back=0;morale(12)}})}S.st='adv';S.stT=14}
/* 大坂夏の陣：赤い鎧の真田隊で、家康の本陣へ三回の突撃 */
const O8=[-54,-92,-132],ON8=['一度目の突撃','二度目の突撃','三度目の突撃'];
X2.osa={sun:2,wx:4,w:'三度の突撃で、家康の本陣をくずしました。本当の歴史では、家康は逃げのび、幸村はこの日に討ち死にしました。',tw:'日本一の兵（つわもの）！',rows:['lv','role','mel','gun','item','man'],begin(){base18(-14);S.fc='#2f4a7a';S.g8=lv3(10,14,18);for(const m of mates)m.c=m.rt?m.c:cRed;for(const a of allies)a.c=cRed;for(let i=0;i<14;i++)spawnExtra();steed(2.6,-11,PI,COATS[1]);steed(-2.6,-11,PI,COATS[3]);say('大坂夏の陣','真田幸村の赤い隊とともに、家康の本陣へ',3400);later(3600,()=>mode==='play'&&osa18(0))},
  hud:()=>S.f8<3?`${ON8[S.f8]}　${left8(S.g8)?`あと${left8(S.g8)}人`:`前へ ${Math.max(0,Math.round(P.z-O8[S.f8]))}m`}`:S.f8<4?'本多忠朝を討て':'徳川家康を討て',far:()=>S.f8<3?O8[S.f8]-14:CZ-8,
  battle(dt){openB(dt,lv3(20,20,36)+S.f8*lv3(1,1,3),30);din(dt,1.4)},
  flow(dt){if(S.f8<3){if(!left8(S.g8)&&P.z<O8[S.f8]+6&&!lord){S.f8++;S.k8=S.kills;S.cap=Math.min(100,S.cap+60);S.php=S.cap;S.ya=S.maxYa;S.bombs=S.maxBomb;S.score+=1500;feed('傷と矢がもどった');for(const m of mates)if(m.dead)m.back=Math.min(m.back,m.dead+rr(.2,2));if(S.f8<3)osa18(S.f8);else{say('家康の馬印がたおれた！','本陣の守りが、くずれている',3000);sfx.cry(.42);sfx.horn();later(2600,()=>mode==='play'&&ch18('本多忠朝',30,1,'本多忠朝','父、忠勝の名にかけて'));S.w8=-4}}}
    else if(S.f8<4){if(!lord){S.w8+=dt;if(S.w8>1.8){S.f8=4;S.w8=0;ring8(lv3(3,5,7),P.z-20,6);ch18('徳川家康',36,1,'徳川家康','ここまで来るとは……見事なものよ')}}else S.w8=0}else win8(dt)}};
function osa18(i){say(ON8[i]+'！',['馬に乗って「大突撃」。赤い騎馬が続く','家康の旗が見えてきた。止まるな','これが最後だ。家康の首ひとつをねらえ'][i],3000);sfx.horn();sfx.taiko();later(700,()=>sfx.cry(.4));S.st='adv';S.stT=18;if(!P.ride){steed(P.x+2.6,P.z+3,PI,COATS[i]);steed(P.x-2.6,P.z+3,PI,COATS[i+1])}}
function draw18(){if(S&&KB18.length&&S_('seki'))for(const q of KB18)drawUnit(q)}
const act18=()=>S_('seki')&&S.f8===2&&!S.wst?{t:'問い鉄砲を撃つ',f:()=>{sfx.shot();flash=1;shake=.8;gunSmoke(V.set(P.x,gy(P.x,P.z)+1.6,P.z-.8),V2.set(.7,.1,-.6),1);later(900,sek18)}}:null;
/* 敵の旗の紋 */
const EM8={imagawa:g=>{circ(g,32,40,15);g.fill();g.fillStyle='#000';g.fillRect(17,33,30,5);g.fillRect(17,42,30,5)},shimazu:g=>{g.lineWidth=4;g.strokeStyle='#fff';circ(g,32,40,15);g.stroke();g.fillRect(29,26,6,28);g.fillRect(18,37,28,6)},hojo:g=>{for(const [x,y] of [[32,26],[21,45],[43,45]]){g.beginPath();g.moveTo(x,y-1);g.lineTo(x+10,y+17);g.lineTo(x-10,y+17);g.fill()}},mori:g=>{g.fillRect(16,24,32,6);for(const [x,y] of [[23,41],[41,41],[32,55]]){circ(g,x,y,6);g.fill()}},tokugawa:g=>{for(let i=0;i<3;i++){const a=-PI/2+i*PI*2/3;circ(g,32+Math.cos(a)*8,41+Math.sin(a)*8,7.5);g.fill()}g.lineWidth=3;g.strokeStyle='#fff';circ(g,32,41,18);g.stroke()},uesugi:g=>tx8(g,'毘'),ishida:g=>tx8(g,'吉'),none:g=>{circ(g,32,40,13);g.fill()}};
const tx8=(g,t)=>{g.font='900 38px "Hiragino Mincho ProN","Yu Mincho",serif';g.textAlign='center';g.textBaseline='middle';g.fillText(t,32,42)};
let nb18=null;function cloth18(){if(nb18){uNb.value.copy(nb18);nb18=null}if(!S||S_('sana'))return;if(S_('osa')){nb18=uNb.value.clone();uNb.value.set('#a81f12')}const h=house();if(h==='takeda')return enemyCloth(false);const g=tCloth.image.getContext('2d');g.fillStyle='#000';g.fillRect(0,0,64,160);g.fillStyle='#fff';(EM8[h]||EM8.none)(g);tCloth.needsUpdate=true}
/* ===== 家ごとの戦い方、考える敵、兵のかけ合い ===== */
const HS18={owari:'none',mikawa:'imagawa',mino:'none',ise:'none',omi:'none',echizen:'none',yamashiro:'none',settsu:'none',harima:'none',aki:'mori',satsuma:'shimazu',kai:'takeda',sagami:'hojo',echigo:'uesugi',mutsu:'date'};
const house=()=>!S?'takeda':S.hz||(S.tn?HS18[S.tn]||'none':S_('oke')?'imagawa':S_('kawa')?'uesugi':S_('seki')?(S.wst?'tokugawa':'ishida'):S_('osa')?'tokugawa':'takeda');
const HT8={takeda:['武田は馬の軍。つづけて突っこんでくる',24],uesugi:['車がかりの陣！　新しい隊が、次々と入れかわる',19],shimazu:['島津は、にげるふりをする。追いすぎるな',25],hojo:['北条は守りがかたい。盾の横へ回れ',29],mori:['毛利は、はなれて撃ってくる。止まるな',26],date:['伊達は、馬の上から撃ってくる',25],tokugawa:['徳川はねばり強い。強い兵がまざっている',24],ishida:['石田の大筒に気をつけろ。足もとの煙からはなれろ',17],imagawa:['今川は人が多い。大将だけをねらえ',40]};
let bl18=[];
function blast18(x,z){bl18.push({x,z,t:1.9});vo('v_tsutsu',.9,pan3(x));hiss('sine'&&'bandpass',1500,300,1.5,.25,.6,pan3(x))}
function blStep(dt){for(const b of bl18){b.t-=dt;if(b.t>0){if(R()<dt*40)smoke.emit(b.x+rr(-1.4,1.4),gy(b.x,b.z)+.1,b.z+rr(-1.4,1.4),0,rr(.4,1.2),0,.3,.8,.8,cWd,.6);continue}b.d=1;const n=near3(b.x,b.z);sfx.boom();shake=Math.max(shake,n*1.6);const y=gy(b.x,b.z);dirt(b.x,y,b.z,touch?18:30,2);for(let i=0;i<10;i++)fire.emit(b.x+rr(-1,1),y+rr(.2,1.6),b.z+rr(-1,1),rr(-3,3),rr(1,5),rr(-3,3),.5,-.3,rr(.2,.5),cF,.9);for(const m of mates)if(!m.dead&&!m.rt&&Math.hypot(m.x-b.x,m.z-b.z)<3)fell(m,(m.x-b.x)*.3,(m.z-b.z)*.3,1.4);const d=Math.hypot(P.x-b.x,P.z-b.z);if(d<4)hurt((1-d/5)*lv3(18,26,34))}bl18=bl18.filter(b=>!b.d)}
const on18=()=>S.sqI&&P.out&&!P.dis&&(S.tn!=null&&S_('nohe')||S.hz&&S.hz!=='none'&&S_('nohe')||S_('oke','kawa','seki','osa')&&S.f8>0&&!(S_('kawa')&&S.f8>1));
function house18(dt){blStep(dt);if(!on18()||lord&&lord.dead)return;const h=house(),q=HT8[h];if(!q)return;if(!S.h8s&&S.xt>7){S.h8s=1;S.h8t=5;feed(q[0])}if(!S.h8s||(S.h8t-=dt)>0)return;S.h8t=q[1]*lv3(1.3,1,.8)*rr(.85,1.15);const s=S.h8d=-(S.h8d||1),far=Math.max(CZ+10,P.z-30);if(units.filter(u=>!u.dead&&!u.d2).length>92*U6)return;
  if(h==='takeda')xCav(lv3(3,4,6));
  else if(h==='uesugi'){for(const u of units)if(!u.dead&&u.kind==='foot'&&!u.co&&!u.elite&&distP(u)<26&&R()<.4&&rout(u))u.feint=false;const c=company(clamp(P.x+s*13,-36,36),far,P.z-7);c.v=3.6;feed(s>0?'右から、新しい隊が来る！':'左から、新しい隊が来る！');sfx.taiko()}
  else if(h==='shimazu'){let n=0;for(const u of units)if(!u.dead&&u.kind==='foot'&&!u.co&&distP(u)<16&&n<9&&rout(u)){u.feint=true;n++}if(n>2){feed('敵がにげる……わなかもしれない');later(3200,()=>{if(mode!=='play'||!P.out)return;for(const k of [-1,1])for(let i=0;i<lv3(3,4,6);i++){const u=spawn('foot',clamp(P.x+k*rr(15,19),-43,43),P.z-rr(-3,9),{extra:true,x0:P.x});Object.assign(u,{gun:false,sword:R()<.6,dp:-99,v:rr(5,6)})}say('伏兵だ！','左右の草むらから、敵が飛びだした',2300);sfx.cry(.3)})}}
  else if(h==='hojo')wallIn(clamp(P.x+rr(-8,8),-32,32),far,P.z-8);
  else if(h==='mori'){gunTeam();arrowRain(0)}
  else if(h==='date')hyIn(lv3(2,3,4));
  else if(h==='tokugawa'){for(let i=0;i<lv3(2,3,4);i++)elite(clamp(P.x+rr(-10,10),-38,38),far,{c:C$('#1f3358')});feed('徳川の強い兵が来る')}
  else if(h==='ishida'||h==='imagawa'){if(h==='ishida')for(let i=0;i<lv3(1,2,3);i++)later(i*1300,()=>mode==='play'&&blast18(clamp(P.x+rr(-6,6),-42,42),P.z+rr(-8,2)));else{const c=company(clamp(P.x+s*10,-34,34),far,P.z-8);c.v=3.2}}}
/* 敵が考える：囲む、弱った味方をねらう、銃口からにげる、仲間を呼ぶ */
let ai18=0,aiL=[],cal8=0;
function think18(dt){if(!S.sqI||S.shi||!P.out||P.dis||P.ride&&P.rsh>0)return;for(const u of aiL)if(!u.dead&&!u.flee&&!(u.stun>0)&&!(u.stg>0)&&u.q8t>T){if(u.q8k){const d=distP(u);if(d<2||d>8)continue;const dx=(P.x-u.x)/d,dz=(P.z-u.z)/d;u.x+=-dz*u.q8*1.25*dt;u.z+=dx*u.q8*1.25*dt}else{u.x+=u.q8*2.6*dt;u.kn=Math.min(.6,(u.kn||0)+dt*3)}u.run=Math.max(u.run,.45);u.gp+=dt*3}else if(u.kn&&!u.trip&&!u.q8k){u.kn=0}
  if((ai18-=dt)>0)return;ai18=.45;aiL=[];const F=units.filter(u=>mxOk(u)||!u.dead&&u.kind==='foot'&&u.elite&&!u.lord&&!u.flee),near=[];const gun=!P.blade&&!P.bow&&S.guns.some(g=>g<=0);
  for(const u of F){const d=distP(u);if(d<8&&u.tg===P)near.push([Math.atan2(u.x-P.x,u.z-P.z),u,d]);
    else if(gun&&d>9&&d<42&&Math.abs(angP(u))<.045&&R()<lv3(.12,.26,.42)){u.q8=R()<.5?-1:1;u.q8k=0;u.q8t=T+.7;aiL.push(u)}
    else if(d<26&&!u.tg&&R()<.25){const m=mates.find(m=>!m.dead&&(m.wd>0||m.stg>0)&&Math.hypot(m.x-u.x,m.z-u.z)<9);if(m)u.tg=m}}
  if(near.length>1){near.sort((a,b)=>a[0]-b[0]);near.forEach(([a,u,d],i)=>{const n=near.length,l=wrap(a-near[(i+n-1)%n][0]),r=wrap(near[(i+1)%n][0]-a),L=l<0?l+PI*2:l,Q=r<0?r+PI*2:r;if(Math.abs(L-Q)<.5)return;u.q8=Q>L?-1:1;u.q8k=1;u.q8t=T+.6;aiL.push(u)})}
  if(T>cal8&&combo>=4){const l=F.filter(u=>distP(u)>7&&distP(u)<24&&u.tg!==P).sort((a,b)=>distP(a)-distP(b)).slice(0,lv3(3,5,7));if(l.length>2){cal8=T+lv3(26,19,14);for(const u of l){u.tg=P;u.q=4;u.dp=-99}vo('v_kakome',.95,pan3(l[0].x),.1,.95);feed('敵がさけぶ「あいつを囲め！」')}}}
/* 味方が、その場に合わせてさけぶ */
let sh18=6,shC={};
function shout18(dt){if((sh18-=dt)>0||!S.sqI||S.shi||P.dn||CM)return;sh18=.5;const say8=(k,cd,txt,v,pan=rr(-.6,.6))=>{if((shC[k]||0)>T)return false;shC[k]=T+cd;sh18=rr(5,7.5);const l=mates.filter(m=>m.n8&&!m.dead&&distP(m)<30),n=l.length?l[R()*l.length|0].n8:['味方','となりの兵','組頭'][R()*3|0];const t=Array.isArray(txt)?txt[R()*txt.length|0]:txt;feeds.unshift({s:`${n}「${t}」`,t:4});feeds.length=Math.min(2,feeds.length);$('feed').innerHTML=feeds.map(f=>`<div>${f.s}</div>`).join('');vo(v,.9,pan,.08,rr(.95,1.05));return true};
  const E=units.filter(u=>!u.dead&&!u.flee&&!u.sur);const cv=E.find(u=>u.kind==='cav'&&!u.only&&distP(u)<46&&distP(u)>12);if(cv&&say8('uma',24,['馬だ！　馬が来るぞ！','騎馬だ！　ふんばれ！'],'v_uma',pan3(cv.x)))return;
  if(P.out){const b=E.find(u=>distP(u)<6&&Math.abs(angP(u))>2.1&&u.tg===P);if(b&&say8('back',15,'後ろだ！','v_ushiro',0))return;const c=cos.find(c=>c.st!=='rout'&&!c.v8&&c.l[0]&&!c.l[0].dead&&distP(c.l[0])<34);if(c){c.v8=1;const a=angP(c.l[0]);if(say8('dir',12,a<-.45?'右から来るぞ！':a>.45?'左から来るぞ！':'前から来るぞ！',a<-.45?'v_migi':a>.45?'v_hidari':'v_mae',pan3(c.l[0].x)))return}}
  if(lord&&!lord.dead&&lord!==shC.l&&P.out&&distP(lord)<30){shC.l=lord;if(say8('kubi',10,['大将首だ！','あれが大将だ！　行け！'],'v_kubi'))return}
  if(S.php<34&&say8('hp',32,'下がれ！　おれが前に出る！','v_sagare'))return;if(combo>=5&&say8('cmb',26,['すごいぞ！　おれたちも続け！','あの人に続け！'],'v_sugoi'))return;
  if(S.mor>70&&say8('ose',34,['押せ！　勝てるぞ！','敵が下がったぞ！'],'v_ose'))return;if(S.mor<33&&say8('kuz',30,['くずれるな！　ふんばれ！','まだ負けてないぞ！'],'v_kuzu'))return;if((P.chg>0||S.st==='adv')&&say8('tsu',30,'続け！','v_tsuzuke'))return}
/* 音楽：戦ごとの曲と、優勢・劣勢で変わる音階 */
const SC8={miya:MSC,ritsu:[146.83,164.81,196,220,246.94,293.66,329.63,392,440,493.88,587.33],yo:[146.83,174.61,196,220,261.63,293.66,349.23,392,440,523.25,587.33]},KS8={};
let sc8='miya';const RF8={def:RIFF,oke:[[0,0,0,3,2,3,5,3],[5,6,5,3,2,3,2,0],[0,3,5,6,7,6,5,3],[2,3,2,0,3,2,0,0]],kawa:[[0,2,0,5,0,3,2,0],[5,3,0,3,5,6,5,0],[7,5,6,3,5,2,3,0],[0,0,5,5,3,3,2,2]],seki:[[0,3,3,5,3,3,2,0],[5,5,6,7,6,5,3,5],[8,7,6,5,7,6,5,3],[3,2,3,5,3,2,0,0]],osa:[[5,5,3,5,6,5,3,2],[5,6,7,8,7,6,5,3],[7,7,6,5,6,6,5,3],[8,7,5,6,5,3,2,0]]};
const TN8={def:TUNE,oke:[[7,2],[6,1],[5,2],[3,3],[5,1],[6,2],[5,4]],kawa:[[5,3],[3,1],[2,2],[5,3],[6,1],[5,4]],seki:[[3,1],[5,1],[6,2],[7,2],[6,1],[5,1],[8,3],[7,4]],osa:[[8,2],[7,1],[8,1],[6,2],[5,2],[7,1],[6,1],[5,4]]};
const mu18=()=>{const w=!S||mode!=='play'?'miya':S.mor>63&&S.php>45?'ritsu':S.mor<36||S.php<30?'miya':S_('osa','oke')||!S.as?'yo':'miya';if(muI%16===0)sc8=w;return S&&RF8[S.xm]?S.xm:'def'},mf8=i=>SC8[sc8][i],heavy8=()=>S&&mode==='play'&&(S.mor<36||S.php<30);
function step18(dt){if(!S||S.gen||S.tut||S.tk||mode!=='play')return;if(!S.cl8){S.cl8=1;cloth18()}tbStep(dt);if(!FLD14()&&!S_('oke','kawa','seki','osa'))return shout18(dt);house18(dt);if(S.as||S.xm)think18(dt);shout18(dt)}
function reset18(){bl18.length=0;KB18.length=0;aiL=[];ai18=1;cal8=T+15;sh18=6;shC={};S.f8=S.f8||0;S.tbd=0}
/* ===== 天下への旅：桶狭間から大坂まで、同じ部隊で進む ===== */
const LT=[['samonji','義元左文字','刀','斬る強さ +20%','今川義元',{shp:1.2}],['azuki','小豆長光','刀','斬る強さ +25%','上杉謙信',{shp:1.25}],['tonbo','蜻蛉切','刀','斬る強さ +30%','本多忠勝',{shp:1.3}],['aka','赤備えの鎧','鎧','受ける傷 -12%','山県昌景',{arm:.88}],['hossho','諏訪法性の兜','鎧','受ける傷 -16%','武田勝頼',{arm:.84}],['sakon','左近の兜','鎧','受ける傷 -14%','島左近',{arm:.86}],['shida','歯朶具足','鎧','受ける傷 -20%','徳川家康',{arm:.8}],['iiaka','井伊の赤鎧','鎧','受ける傷 -14%','井伊直政',{arm:.86}],['akechi','明智の鉄砲','宝','弾込めが15%速い','斎藤利三',{rel:.85}],['daiichi','大一大万大吉の旗','宝','戦の始めの士気 +15','石田三成',{mor:15}],['tomo','忠朝の馬よろい','宝','馬がたおれにくい','本多忠朝',{uma:4}]];
let LG=store.get('loot',[]),LE=store.get('leq',{});if(!Array.isArray(LG))LG=[];
function lootGet(n){const q=LT.find(q=>q[4]===n);if(!q||LG.includes(q[0])||!S||S.day||S.gen||S.tut||S.tk)return;LG.push(q[0]);store.set('loot',LG);if(!LE[q[2]]){LE[q[2]]=q[0];store.set('leq',LE)}S.lt=`「${q[1]}」を手に入れた。`;later(3200,()=>mode!=='title'&&feed(`「${q[1]}」を手に入れた！`));if(LG.length>=5)ach('bugu')}
function lootIn(){if(S.day||S.gen||S.tut||S.shi)return;for(const s in LE){const q=LT.find(q=>q[0]===LE[s]);if(!q||!LG.includes(q[0]))continue;const e=q[5];if(e.shp)S.shp*=e.shp;if(e.arm)S.arm*=e.arm;if(e.rel)S.reload*=e.rel;if(e.mor)S.m18=e.mor;if(e.uma)S.u18=e.uma}}
let ltB='tabi';function loot(){$('lt8').innerHTML=LT.map(([k,t,s,d,n])=>{const h=LG.includes(k),on=LE[s]===k;return`<li class="${h?'on':''}"><div><b>${h?t:'？？？'}</b><span>${s}　${h?d:n+'を倒すと手に入る'}</span></div>${h?`<button data-k="${k}" class="${on?'':'alt'}">${on?'使用中':'使う'}</button>`:''}</li>`}).join('');$('lg8').textContent=`集めた武具 ${LG.length} / ${LT.length}`;show('loot')}
const T8=[{id:'oke',y:1560,n:'桶狭間',x:57,z:62,k:'oke',d:'大雨の中、今川義元の大軍に突っこむ'},{id:'kawa',y:1561,n:'川中島',x:70,z:36,k:'kawa',d:'霧の中の大合戦。上杉謙信と戦う'},{id:'ane',y:1570,n:'姉川',x:47,z:50,k:'nohe',o:{fc:'#3a5a3a',pn:'姉川の戦い',fn:'遠藤直経',hz:'none',sea:'natsu'},d:'浅井・朝倉の軍と、川をはさんで戦う'},{id:'mika',y:1572,n:'三方ヶ原',x:66,z:67,k:'nohe',o:{fc:'#8b1a12',pn:'三方ヶ原の戦い',fn:'山県昌景',hz:'takeda',sea:'yuki',tp:.4},d:'信玄の騎馬隊が、つづけて突っこんでくる',f:t=>t.f.mika},{id:'odani',y:1573,n:'小谷城',x:47,z:50,k:'siro',o:{fc:'#3a5a3a',fn:'城代　浅井の家老',hz:'none'},d:'浅井の山の城を攻め落とす',f:t=>!t.f.mika},{id:'naga',y:1575,n:'長篠',x:67,z:59,k:'boss',d:'武田勝頼の本陣へ攻めこむ'},{id:'yama',y:1582,n:'山崎',x:34,z:58,k:'nohe',o:{fc:'#4a6a8a',pn:'山崎の戦い',fn:'斎藤利三',hz:'mori',tp:.3},d:'信長をたおした明智光秀の軍と戦う'},{id:'seki',y:1600,n:'関ヶ原',x:50,z:55,k:'seki',o:t=>({wst:t.f.west?1:0}),d:'天下分け目の戦い'},{id:'osa',y:1615,n:'大坂夏の陣',x:31,z:65,k:'osa',d:'幸村とともに、家康の本陣へ三度の突撃',f:t=>!t.f.toku},{id:'osaj',y:1615,n:'大坂城',x:31,z:65,k:'siro',o:{fc:'#8b1a12',fn:'城の守り　大野治房',hz:'none'},d:'徳川の軍として、大坂城を攻め落とす',f:t=>t.f.toku}];
const E8={oke:['負けた今川の若い兵が、ひざをついている。「命だけは……」',['助ける','仲間が一人ふえる',t=>{t.f.kid=1;add8(t)}],['見すてる','小判を150枚もらう',()=>gold8(150)]],kawa:['近くの村が燃えている。声が聞こえる。',['村を助ける','村の若者が一人くわわる。次の戦は少し傷ついて始まる',t=>{add8(t);t.nx='kizu'}],['先を急ぐ','次の戦で、敵がおびえて始まる',t=>{t.nx='haya'}]],ane:['「信玄が動いた」と知らせが来た。どちらへ向かう？',['三方ヶ原へ行く','武田の騎馬隊と戦う。むずかしい。小判300枚',t=>{t.f.mika=1;gold8(300)}],['小谷城へ行く','浅井の城を攻める',t=>{t.f.mika=0}]],naga:['戦のあと、ほうびを一つえらべと言われた。',['武田の名馬','これからの戦は、馬に乗って始まる',t=>{t.f.uma=1}],['鉄砲をもう一丁','撃てる銃が一丁ふえる',t=>{t.f.gun=1}]],yama:['秀吉が世を去り、国が二つに分かれた。どちらにつく？',['徳川の東軍','石田三成と戦う',t=>{t.f.west=0}],['石田の西軍','徳川の猛将と戦う。むずかしい',t=>{t.f.west=1}]],seki:['十五年後。最後の戦が始まろうとしている。',['真田幸村とともに','家康の本陣へ突っこむ',t=>{t.f.toku=0}],['徳川の軍として','大坂城を攻め落とす',t=>{t.f.toku=1}]]};
const new8=()=>{const t={i:0,f:{},sq:[],ev:0,nx:'',w:0,lost:[]};for(let i=0;i<8;i++)add8(t);return t},gold8=n=>{car.g+=n;store.set('car',car)};
function add8(t){const u=new Set([...t.sq.map(q=>q.n),...t.lost]),l=NN8.filter(n=>!u.has(n));if(!l.length||t.sq.length>=10)return;t.sq.push({n:l[R()*l.length|0],s:R()*1e4|0,w:0,k:0})}
let TV8=store.get('tabi',null);if(!TV8||!Array.isArray(TV8.sq)||!TV8.f)TV8=null;const path8=()=>T8.filter(q=>!q.f||q.f(TV8)),sv8=()=>store.set('tabi',TV8);
const lv8=q=>Math.min(3,Math.floor((q.w+q.k/4)/2)),LN8=['足軽','なれた足軽','古つわもの','一番槍'];
/* 部隊の顔を、名前ごとに決まった形でかく */
function face8(q){const r=i=>{const v=Math.sin(q.s*.013+i*7.7)*4e4;return v-Math.floor(v)},sk=['#d9a878','#c8925f','#b67f50'][r(1)*3|0],hr=r(2)<.2?'#6b655c':'#1c1512',w=15+r(3)*4,e=r(4)*1.6,b=r(5),l=lv8(q);return`<svg viewBox="0 0 60 62" aria-hidden="true"><path d="M8 62q2-17 22-17t22 17z" fill="${['#27406b','#27508a','#7a2a1c','#a87a24'][l]}"/><rect x="24" y="38" width="12" height="11" fill="${sk}"/><ellipse cx="30" cy="30" rx="${w}" ry="17" fill="${sk}"/>${b>.45?`<path d="M${30-w*.8} 34q${w*.8} ${16+b*5} ${w*1.6} 0q-${w*.3} 6-${w*.8} 5t-${w*.8}-5z" fill="${hr}" opacity="${b>.75?.9:.35}"/>`:''}<path d="M20 ${25+e}l7 ${1-e}M40 ${25+e}l-7 ${1-e}" stroke="${hr}" stroke-width="2.4"/><circle cx="24" cy="30" r="1.8" fill="#120c08"/><circle cx="36" cy="30" r="1.8" fill="#120c08"/><path d="M30 30l-2 6h3" stroke="#8a5a38" stroke-width="1.4" fill="none"/><path d="M25 ${40+r(6)}q5 ${r(7)*4-1.5} 10 0" stroke="#7a3a2a" stroke-width="1.8" fill="none"/>${l>1?`<path d="M35 23l4 13" stroke="#a04a3a" stroke-width="1.5"/>`:''}<path d="M4 20L30 5l26 15q-26 6-52 0z" fill="#26201c"/><circle cx="30" cy="14" r="2.6" fill="#d9a640"/></svg>`}
function tabi(){if(S||mode!=='title')home();if(!TV8){TV8=new8();sv8()}const L=path8(),q=L[TV8.i],e=TV8.ev&&E8[TV8.ev],end=!q;$('ty8').textContent=end?'旅の終わり':`${q.y}年　${q.n}`;
  $('tm8').innerHTML=`<svg viewBox="0 0 100 80" role="img" aria-label="旅の地図"><path d="M97 12Q88 20 86 30T93 50Q88 58 78 60T62 70Q58 66 52 72T42 78Q36 72 30 70T14 72L3 78 2 68Q14 60 26 56T40 48Q46 44 48 38T62 32Q68 28 72 20T84 6z" fill="#6d6a45"/><polyline points="${L.map(q=>q.x+','+q.z).join(' ')}" fill="none" stroke="#f4ead6" stroke-width=".7" stroke-dasharray="1.6 1.4" opacity=".6"/><polyline points="${L.slice(0,TV8.i+1).map(q=>q.x+','+q.z).join(' ')}" fill="none" stroke="#ffc24a" stroke-width="1.2"/>${L.map((q,i)=>`<circle cx="${q.x}" cy="${q.z}" r="${i===TV8.i?3:1.9}" fill="${i<TV8.i?'#c22d1c':i===TV8.i?'#ffc24a':'#f4ead6'}" stroke="#1c1512" stroke-width=".6"/>`).join('')}${q?`<text x="${clamp(q.x,14,86)}" y="${q.z-5}" text-anchor="middle" font-size="6.4" font-weight="700" fill="#fff" stroke="#1c1512" stroke-width="1.6" paint-order="stroke">${q.n}</text>`:''}</svg>`;
  $('td8').textContent=end?fin8():e?e[0]:`${q.d}。（${TV8.i+1} / ${L.length}）`;$('tc8').innerHTML=e?[1,2].map(i=>`<button class="alt" data-i="${i}"><b>${e[i][0]}</b><small>${e[i][1]}</small></button>`).join(''):'';$('tg8').hidden=!!e;$('tg8').textContent=end?'新しい旅に出る':'戦へ向かう';
  $('ts8').innerHTML=TV8.sq.map(q=>`<li>${face8(q)}<b>${q.n}</b><small>${LN8[lv8(q)]}</small></li>`).join('')||'<li class="no">仲間は、もういない</li>';$('tn8').textContent=`一緒の部隊 ${TV8.sq.length}人${TV8.lost.length?`　たおれた仲間 ${TV8.lost.length}人`:''}`;show('tabi')}
const fin8=()=>`${TV8.f.toku?'大坂城は落ち、長い戦の世が終わった。':'幸村とともにかけた最後の戦は、長く語りつがれた。'}${TV8.sq.length>=8?'仲間のほとんどが、一緒に村へ帰った。':TV8.sq.length?`生き残った${TV8.sq.length}人と、村へ帰る。`:'たった一人で、村への道を歩く。'}`;
function tabiGo(){const L=path8(),q=L[TV8.i];if(!q){TV8=null;return tabi()}const o=typeof q.o==='function'?q.o(TV8):q.o||{};kind=q.k;start(q.k,{...o,tab8:TV8.i});if(TV8.f.gun)S.guns.push(0);beginWave()}
function tabiEnd(win){const L=path8(),q=L[S.tab8];for(const p of TV8.sq)if(mates.some(m=>m.n8===p.n&&!m.dead))p.w++;TV8.w++;if(win){TV8.i=S.tab8+1;TV8.ev=E8[q.id]?q.id:0;S.tm=q.n+'を戦いぬいた';if(TV8.sq.length<7){add8(TV8);S.fl8=(S.fl8||'')+`${TV8.sq[TV8.sq.length-1]?.n}が、新しく部隊にくわわりました。`}if(TV8.i>=L.length&&!TV8.ev){ach('tabi');if(TV8.sq.length>=8)ach('minna')}}else S.tm='旅はつづく。もう一度挑める';if(S.fl8)S.nn=(S.nn||'')+S.fl8;sv8()}
function tbStep(dt){if(S.m18&&S.sqI){S.mor=Math.min(100,S.mor+S.m18);S.m18=0}if(S.u18&&P.ride&&!P.ride.u8){P.ride.u8=1;P.ride.hp+=S.u18}if(S.tab8==null||S.tbd||S.xt<.3&&S.xm)return;S.tbd=1;const l=mates.filter(m=>!m.rt&&!m.vip&&!m.umb&&!m.dead&&m.hz<300).sort((a,b)=>(SQ[3]&&b.sq===SQ[3]?1:0)-(SQ[3]&&a.sq===SQ[3]?1:0)||distP(a)-distP(b));TV8.sq.forEach((q,i)=>{const m=l[i];if(!m)return;m.n8=q.n;m.nh=6+lv8(q)*2;m.kab=lv8(q)>0;m.jin=lv8(q)>2;m.k8b=1});
  if(TV8.f.uma&&P.out&&!P.ride&&!S_('siro'))steed(P.x+1.8,P.z+1.5,PI,COATS[2]);if(TV8.nx==='kizu'){S.cap=85;S.php=85}if(TV8.nx==='haya'){for(const u of units)if(!u.dead&&u.kind==='foot'){u.frt=T+6;u.tg=null;u.mx=null}feed('敵は、こちらの速さにおどろいている')}TV8.nx='';sv8()}
function tbHit(a,dx,dz){if(--a.nh>0){shove(a,dx,dz,.4,2.4);sfx.clang(pan3(a.x),.3);return true}const n=a.n8;a.n8=null;if(R()<lv3(.7,.6,.45)){a.k18=n;feed(n+'は、深手を負って下がった');return false}TV8.sq=TV8.sq.filter(q=>q.n!==n);TV8.lost.push(n);sv8();S.fl8=(S.fl8||'')+`${n}がたおれました。`;feed(n+'が討たれた……');vibe(40);return false}
const tbK=a=>{const q=TV8.sq.find(q=>q.n===a.n8);if(q){q.k++;if(q.k%5===0)feed(`${q.n}が、また一人倒した`)}};
function bk8(){tab='story';modes()}
function ui18(){tap('tg8',tabiGo);tap('tb8',bk8);tap('tl8',loot);tap('lb8',tabi);$('tc8').onclick=e=>{const b=e.target.closest('button');if(!b||!TV8.ev)return;initAudio();sfx.taiko();const q=E8[TV8.ev][+b.dataset.i];q[2](TV8);TV8.ev=0;sv8();tabi()};$('lt8').onclick=e=>{const b=e.target.closest('button');if(!b)return;const q=LT.find(q=>q[0]===b.dataset.k);LE[q[2]]=LE[q[2]]===q[0]?'':q[0];store.set('leq',LE);sfx.click();loot()}}

/* ===== 浅い傷で倒れた敵と、とどめ ===== */
const cBld=C$('#6e0b08'),cWz=col('#ff8a5a');
part('gb',merge([at(Bx(.026,.05,.006),'#6e0b08',.004,.566,.101,.12),at(Bx(.014,.075,.006),'#5a0806',-.006,.535,.092,.2)]),mFix,60,false);
part('bh',merge([at(Bx(.34,.52,.24),W1,0,.2,0),at(Bx(.36,.22,.26),'#b8b8b8',0,-.14,0),at(Bx(.12,.8,.13),'#3a3630',-.11,-.6,0),at(Bx(.12,.8,.13),'#3a3630',.12,-.58,.05),at(Sp(.12,6,4),'#a87a55',0,.62,0),at(new THREE.ConeGeometry(.25,.15,7),'#262220',0,.78,0),at(Bx(.08,.5,.1),'#8a8a90',-.27,.2,.08),at(Bx(.08,.5,.1),'#8a8a90',.27,.24,-.04)]),mFix,1600,false);
/* 倒した敵のうち何人かは、傷が浅く、まだ息がある */
function wzMake(u,pow){if(!S||S.gen||S.tut||S.tk||S.day||mode!=='play'||u.kind!=='foot'||u.lord||u.bg||u.boss||u.champ||u.big||u.tai||u.tgt||u.s18||u.kz||pow>1.35||distP(u)>42||S_('duel','mato','yabu','kiba','haya','kan','yado'))return;const n=units.filter(u=>u.wz).length;if(n<lv3(9,8,7)&&R()<.34){u.wz=1;u.r.va=-Math.abs(u.r.va||2.5);u.w19=rr(24,42);u.g19=rr(1.5,4)}}
const wzNear=()=>{if(!P.out||P.ride||P.dn||P.td||P.grb||P.tsu||P.car)return null;let b=null,bd=2.15;for(const u of units){if(!u.wz||!u.r||!u.r.on)continue;const d=Math.hypot(u.r.x-P.x,u.r.z-P.z);if(d<bd){bd=d;b=u}}return b};
function tkGo(u){u=u||wzNear();if(!u)return false;if(!P.blade)setBlade(true);P.td={u,t:0,h:0};P.guard=false;P.wvx=P.vz=0;sfx.slash();return true}
/* 斬るボタンでも、まわりに立っている敵がいなければ、とどめになる */
const tkAuto=()=>{const u=wzNear();if(!u||!P.blade&&P.pitch>-.3||units.some(e=>!e.dead&&!e.flee&&!e.sur&&distP(e)<3.6&&Math.abs(angP(e))<1.2))return false;const dx=u.r.x-P.x,dz=u.r.z-P.z;return-dx*Math.sin(P.yaw)-dz*Math.cos(P.yaw)>.4*Math.hypot(dx,dz)&&tkGo(u)};
const mouth19=u=>{const r=u.r;J(M1,null,r.x,r.y,r.z,r.a,u.yaw,r.b);return V.set(0,.58,.12).applyMatrix4(M1)};
function spit19(u,n){const m=mouth19(u),x=m.x,y=m.y,z=m.z;for(let i=0;i<n;i++)smoke.emit(x+rr(-.03,.03),y,z+rr(-.03,.03),rr(-.7,.7),rr(1,2.6),rr(-.7,.7),rr(.055,.11),0,rr(.6,1),cBld,1,8,.6);smoke.emit(x,y+.05,z,0,.7,0,.24,.6,.6,cBld,.8,1,.6)}
function step19(dt){if(!S||mode!=='play')return;const q=P.td;if(q){q.t+=dt;P.wvx=P.vz=0;const u=q.u,r=u.r,dx=r.x-P.x,dz=r.z-P.z,d=Math.hypot(dx,dz)||1,k=Math.min(1,dt*15);P.yaw+=wrap(Math.atan2(-dx,-dz)-P.yaw)*k;P.pitch+=(-Math.min(1.05,Math.atan2(1.35,d))-P.pitch)*k;if(q.t<.24){P.x+=dx*(1-1.05/d)*k*.5;P.z+=dz*(1-1.05/d)*k*.5}
    if(!q.h&&q.t>.27){q.h=1;u.wz=0;u.jk=1;u.gb=1;sfx.thud(0);hiss('lowpass',900,200,.16,.7);shake=Math.max(shake,.55);vibe(55);vo(['guha','guha2'],1,0,0,rr(.92,1.06))||sfx.scream(0,.4);later(140,()=>spit19(u,touch?14:22));later(520,()=>{if(R()<.6)spit19(u,9)});S.score+=60;S.td9=(S.td9||0)+1;morale(1);pts('とどめ');if(S.td9>=10)ach('todome')}
    if(q.t>.62)P.td=null}
  for(const u of units){if(u.jk>0)u.jk=Math.max(0,u.jk-dt*1.1);if(!u.wz||!u.dead)continue;if((u.g19-=dt)<0){u.g19=rr(3.5,7);const d=Math.hypot(u.r.x-P.x,u.r.z-P.z);if(d<14)vo(['uu8','uu9'],.75*near3(u.r.x,u.r.z)+.15,pan3(u.r.x),.1,rr(.9,1.08));if(d<6&&!S.t19){S.t19=1;feed('まだ息がある。近づいて斬れば、とどめになる')}}
    if((u.w19-=dt)<0&&!(P.td&&P.td.u===u)){u.wz=0;if(R()<.5&&u.r.on&&u.r.z>CZ+4){const e=spawn('foot',clamp(u.r.x,-43,43),u.r.z,{extra:true,x0:u.r.x,yaw:u.yaw});Object.assign(e,{gun:false,sword:true,c:u.c,v9:u.v9,j9:u.j9,nf:1,oni:u.oni,dp:-99,stun:1.3,trip:T+1.1,wz9:1,wd:1});e.hp=Math.min(e.hp,1);u.gone=1;if(distP(e)<18)feed('傷の浅い敵が、起き上がった！')}}}}
/* 息のある敵は、苦しそうに動く。刺されると、一度のけぞって動かなくなる */
function mov19(u,d){if(!u.wz&&!(u.jk>0))return d;const j=u.jk>0?Math.sin(u.jk*PI)*1.1:0,w=u.wz?1:0,a=Math.sin(T*1.5+u.ph)*w,b=Math.sin(T*1.1+u.ph*2)*w;return{h:[d.h[0]-.12-a*.16-j*.35,d.h[1]-.1-b*.2-j*.2],k:[d.k[0]+.15+a*.22+j*.5,d.k[1]+.2+b*.26+j*.4],o:d.o,ln:d.ln+a*.07+j*.42,tw:d.tw+b*.13,rl:d.rl+a*.05}}
function draw19(){if(!S||mode==='title')return;for(const u of units)if(u.wz&&u.r&&u.r.on){const d=Math.hypot(u.r.x-P.x,u.r.z-P.z);if(d<11){J(M2,null,u.r.x,u.r.y+.62+Math.sin(T*3+u.ph)*.05,u.r.z,0,T*2);M2.scale(SC.setScalar(.62));put('wm',M2,cWz)}}}
/* とどめの間の、刀の動き */
function cam19(){const q=P.td;if(!q)return 0;const t=q.t;return t<.17?-Math.sin(t/.17*PI/2)*.5:t<.27?mix(-.5,1,(t-.17)/.1):t<.42?1:mix(1,0,clamp((t-.42)/.2,0,1))}

/* ===== 敵の数を2倍にする：出てきた敵のとなりに、もう一人を加える ===== */
const no20=()=>!S||S.tut||S.tk||S.zen||S_('duel','mato','yabu','kiba','haya','yado','rear','chase');
function twin20(u){u.n20=1;if(u.d2||u.dead||u.lord||u.boss||u.champ||u.elite||u.cap||u.aide||u.big||u.tai||u.tgt||u.tkg||u.rn||u.hime||u.vip||u.jo||u.s18||u.dummy||u.rival||u.thf||u.cl!=null||u.inn||u.jp||u.hy||u.only||u.wz9||u.ju||u.flee||u.sur||u.gone||u.kind!=='foot'&&u.kind!=='cav')return;if(R()<(S_('naka','tou','fune')?.5:S_('cart','goei','hime')?.4:S.shi?.35:0))return;
  const s=R()<.5?-1:1,cv=u.kind==='cav',q={...u,d2:1,extra:true,x:u.x+s*(cv?2.1:rr(.8,1.3)),z:u.z-(cv?rr(2,3.4):rr(.6,1.8)),ph:R()*6,gp:R()*6,side:-u.side,gq:null,hs:null,hs8:null,s8:null,mx:null,tg:null,sh:0,wl8:0,v9:undefined,j9:undefined,a9:null,c9:null,c9s:null,n8:null,rc0:null,rk22:null,v:u.v*rr(.94,1.05)};
  if(S_('fune','naka','tou')){q.x=u.x+s*.7;q.z=u.z+rr(-.5,.5)}q.x0=(u.x0||0)+s*1.1;if(u.tx!=null)q.tx=u.tx+s*1.1;if(q.gun){q.gun=false;q.sword=R()<.6}if(u.line!=null&&u.hold)q.line=u.line-rr(.6,1.8);
  if(u.co){const c=u.co,w=Math.ceil(((c.n||c.l.length)-1)/3);q.slz=(u.slz||0)-1.45*w-(c.wl?1.2:0);q.z=u.z-1.45*w;c.l.push(q)}if(u.wp)q.wp=u.wp.map(w=>[w[0]+s*.7,w[1]]);q.tell=0;units.push(q)}
function step20(){if(mode!=='play'&&mode!=='open'||no20())return;
  /* 敵が多いぶん、倒すたびに体力が少しもどる */
  {const k=S.kills-(S.k20??S.kills);S.k20=S.kills;if(k>0&&!P.dn&&mode==='play'&&!S_('sen','dai')){const v=Math.min(k,3)*lv3(2,3.4,1.4);S.cap=Math.min(100,S.cap+v*.6);S.php=Math.min(S.cap,S.php+v)}}
  for(let i=0,n=units.length;i<n;i++)if(!units[i].n20)twin20(units[i]);
  /* 自分のうしろへ走りぬけてしまった敵は、前へもどす */
  if((S.as||S.xm)&&P.out&&!red()&&!S.gen&&!S.shi)for(const u of units)if(!u.dead&&u.kind==='foot'&&!u.lord&&!u.flee&&!u.sur&&!u.hold&&u.cl==null&&!u.inn&&u.bo==null&&u.rc==null&&(u.z>P.z+55||u.z>1)){u.z=P.z-rr(16,26);u.x=clamp(P.x+rr(-6,6),-43,43);u.tg=null;u.mx=null}}

/* ===== 武将との勝負では、味方が輪の外へ下がる ===== */
let dz21=null;
function zone21(){dz21=null;if(!S||mode!=='play'||!P.out||S.gen||S.tut||S.tk)return;let b=null,bd=15;for(const u of units){if(u.dead||u.gone||u.flee||!(u.lord||u.champ||u.boss||u.rival||u.s18))continue;const d=distP(u);if(d<bd){bd=d;b=u}}if(!b)return;const fc=b.lord||b.champ||b.rival||b.s18||bd<8;if(fc){dz21={u:b,d:bd};if(!S.dz9&&!b.s18){S.dz9=1;feed('味方が下がって、勝負の場をあけた')}}}
/* 自分と武将を結ぶ線からのはなれ具合 */
function off21(x,z){const u=dz21.u,dx=u.x-P.x,dz=u.z-P.z,l=dx*dx+dz*dz||1,k=clamp(((x-P.x)*dx+(z-P.z)*dz)/l,0,1),ex=x-P.x-dx*k,ez=z-P.z-dz*k;return[Math.hypot(ex,ez),ex,ez]}
/* true を返すあいだは、ふつうの動きをしない */
function away21(a,dt){if(a.vip||a.ox3||a.oz3)return false;const[d,ex,ez]=off21(a.x,a.z),W=a.w21?7.4:6;if(a.tg&&(a.tg===dz21.u||a.tg.boss))a.tg=null;if(d>W){a.w21=0;if(a.tg&&off21(a.tg.x,a.tg.z)[0]<5)a.tg=null;const hd=off21(a.hx,a.hz)[0];if(a.tg||hd>W+.6)return false;anim(a,dt);a.run*=1-Math.min(1,dt*8);turn(a,Math.atan2(P.x-a.x,P.z-a.z),dt);return true}
  a.w21=1;anim(a,dt);a.t-=dt;const n=Math.hypot(ex,ez)||1,s=d<.05?(a.side||1):0;goTo(a,a.x+(s||ex/n)*3,a.z+(s?0:ez/n)*3,d<3.4?6:4.4,dt);return true}
/* ===== 命乞い ===== */
part('pr',merge([...arm(-1,[-.23,.4,0],[-.25,.14,.17],[-.03,.27,.31]),...arm(1,[.23,.4,0],[.25,.14,.17],[.03,.27,.31])]),mFix,10);
const BG=[['待ってくれ！　命だけは……','bg1'],['家に、妻と子がいるんだ！','bg2'],['母が一人で、待っているんだ','bg4'],['娘が、生まれたばかりなんだ……','bg2'],['たのむ、助けてくれ！','bg3'],['おれは、ただの百姓なんだ！','bg3'],['もう刀は捨てた！　見のがしてくれ','bg1'],['小さい妹がいる。帰らないと……','bg3'],['父が病気なんだ。たのむ……','bg3'],['来月、嫁をもらうんだ……','bg1'],['弟と、生きて帰ると約束したんだ','bg3'],['戦など、来たくなかった……','bg1']],
  BG2=['子供に、もう一度会いたい……','たのむ……たのむ……','何でもする。命だけは……','国に、家族がいるんだ……'],BGT=['かたじけない……恩は忘れない','ありがとう！　これで家に帰れる','生きて、帰れる……！'],BGK=['そんな……','かあさん……','すまない……帰れなくて','もう一度、会いたかった……'];
let bg21=0,bgL=-1,bbl=[];const bgOk=u=>!u.dead&&!u.gone&&u.kind==='foot'&&!u.lord&&!u.boss&&!u.champ&&!u.elite&&!u.big&&!u.tai&&!u.ks&&!u.kai&&!u.tgt&&!u.jo&&!u.sur&&!u.flee&&!u.hold&&!u.post&&!u.gun&&!u.rn&&!u.thf&&!u.tkg&&u.rc==null&&u.up==null&&u.bo==null&&u.cl==null&&!u.wp&&!u.wz9&&!(u.trip>T);
const say21=(u,s,t)=>{bbl=bbl.filter(b=>b.u!==u);bbl.push({u,s,t});if(bbl.length>2)bbl.shift()};
function beg21(u){u.sur=1;u.sck=1;u.bg=1;u.sT=0;u.tg=null;u.co=null;u.mx=null;u.nw=1;u.bow=false;u.sh=0;u.stg=0;litter(u.x+.5,u.z,u.c);sfx.wood(pan3(u.x));let i;do i=R()*BG.length|0;while(i===bgL);bgL=i;say21(u,BG[i][0],5.2);vo(BG[i][1],.95,pan3(u.x),.12,rr(.94,1.05));if(!S.bg1){S.bg1=1;later(900,()=>feed('斬るか、見のがすか。はなれると、にげていく'))}}
function stepBeg(u,dt){u.sT+=dt;u.run*=1-Math.min(1,dt*8);u.sw=u.jab=u.aim=u.gd=0;const d=distP(u);turn(u,Math.atan2(P.x-u.x,P.z-u.z),dt*.8);if(u.bg===1){u.kn=Math.min(1,(u.kn||0)+dt*3.4);if(!u.b2&&u.sT>5.4){u.b2=1;say21(u,BG2[R()*BG2.length|0],4)}if(u.sT>10||u.sT>1.6&&d>9.5||u.sT>1&&P.guard&&d<5&&Math.abs(angP(u))<.6){u.bg=2;u.sT=0;say21(u,BGT[R()*BGT.length|0],3);vo('bgt',.85,pan3(u.x),.1,rr(.95,1.05));S.bgS=(S.bgS||0)+1;S.score+=200;morale(3);pts('+200　命を助けた');if(S.bgS>=5)ach('nasake')}}
  else{u.kn=Math.max(0,u.kn-dt*1.6);if(u.sT>1.5){u.sur=0;u.bg=0;u.kn=0;u.flee=true;u.feint=false;u.fT=0;u.gun=false}}}
function begKill(u){u.bk9=1;say21(u,BGK[R()*BGK.length|0],2.4);vo('bgk',.9,pan3(u.x),.05);morale(-1);S.bgK=(S.bgK||0)+1}
/* 立って戦う敵が近くにいるときは、命乞いの敵に刀を当てない */
const spare21=(u,r)=>u.bg&&units.some(e=>e!==u&&!e.dead&&!e.sur&&!e.flee&&distP(e)<r+.7&&Math.abs(angP(e))<1.1);
function step21(dt){zone21();for(const b of bbl)b.t-=dt;bbl=bbl.filter(b=>b.t>0&&!b.u.gone);if(!S||mode!=='play'||!P.out||P.dis||P.ride||P.dn||S.gen||S.tut||S.tk||S_('duel','mato','yabu','kiba','haya','kan','yado','naka','tou','fune'))return;
  S.bgN??=S.kills+Math.round(rr(7,11));if(S.kills<S.bgN||(bg21-=dt)>0)return;bg21=.4;if(dz21||units.filter(u=>u.bg===1&&!u.dead).length>1)return;let b=null,bd=9;for(const u of units)if(bgOk(u)){const d=distP(u);if(d>2.4&&d<bd&&Math.abs(angP(u))<.8){bd=d;b=u}}if(b){beg21(b);S.bgN=S.kills+Math.round(rr(8,14))}}
/* 吹き出しを、頭の上に出す */
function draw21(){for(let i=0;i<2;i++){const e=$('bb'+i),b=mode==='play'&&bbl[i];let on=false;if(b){const u=b.u,x=u.dead&&u.r?u.r.x:u.x,z=u.dead&&u.r?u.r.z:u.z,h=u.dead?.9:2.05-(u.kn||0)*.42;V.set(x,gy(x,z)+h+(u.ft||0),z);const d=V.distanceTo(cam.position);V.project(cam);if(V.z<1&&Math.abs(V.x)<1.05&&V.y>-1&&V.y<1.4&&d<24){on=true;if(e.b!==b){e.b=b;e.firstChild.textContent=b.s}const w=innerWidth,H=innerHeight,px=(V.x*.5+.5)*w,cx=clamp(px,92,w-92),y=clamp((-V.y*.5+.5)*H,H*(H>w?.43:.3)+i*4,H*.62);e.style.transform=`translate(${cx.toFixed(1)}px,${y.toFixed(1)}px) translate(-50%,-100%)`;e.style.setProperty('--tx',clamp(px-cx,-60,60).toFixed(0)+'px')}}if(e.hidden===on)e.hidden=!on}}
function reset21(){dz21=null;bbl=[];bg21=2}

/* ===== 墨のような細いふちどり（近い人だけ。画質を下げた時は描かない） ===== */
const mOl=fogX(new THREE.MeshBasicMaterial({color:'#120d0f',side:THREE.BackSide}));mOl.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position;\n#ifdef USE_INSTANCING\n{vec4 c9=viewMatrix*modelMatrix*instanceMatrix*vec4(0.,.2,0.,1.);float d9=-c9.z;transformed+=normal*(d9<16.?clamp(d9*.0008,.001,.006)*(1.-smoothstep(11.,16.,d9)):-.004);}\n#endif')};
const OL22=[];for(const k of ['to','tt','tv','ka','ji','ji1','ji2','lu','ll','ag','kn','om','jb','sd','hb','hh','hu','hl','k_ka','k_ji','k_tsu','k_tsuno','k_usa','k_eb','k_hi']){const p=parts[k];if(!p)continue;const o=new THREE.InstancedMesh(p.m.geometry,mOl,1);o.instanceMatrix=p.m.instanceMatrix;o.instanceColor=null;o.frustumCulled=false;o.castShadow=o.receiveShadow=false;scene.add(o);OL22.push([p,o])}
function ol22(){const v=lite===0&&ql!=='mid'&&ql!=='low';for(const [p,o] of OL22){o.visible=v&&p.n>0;o.count=p.n}}

/* ===== 敵の強さのちがい・受けと返し・連続斬り・組んで戦う敵 ===== */
part('em',merge([...arm(-1,[-.23,.4,0],[-.3,.16,.03],[-.24,-.04,.17]),...arm(1,[.23,.4,0],[.3,.16,.03],[.24,-.04,.17])]),mFix,60);
part('sb',merge([at(segLoft([0,0,-.62],[0,0,.5],.017,.015,7),'#4a1a10'),at(new THREE.ConeGeometry(.026,.4,4),'#e9edf0',0,0,.72,PI/2,0,0,1,1,.5),at(Sp(.045),'#b01e10',0,0,.42,0,0,0,1,1,1.8),...[0,1,2].map(i=>at(new THREE.ConeGeometry(.008,.07,4),'#c79a63',Math.cos(i*2)*.008,Math.sin(i*2)*.008,-.65,-PI/2))]),mFix,40);
/* なぎなたと僧兵のずきん */
part('ng',merge([...arm(-1,[-.23,0,0],[-.3,-.2,.14],[-.1,-.2,.42]),...arm(1,[.23,0,0],[.33,-.22,.0],[.12,-.25,.16]),at(segLoft([.35,-.29,-.62],[-.32,-.15,1.1],.017,.016,8),'#1f1712'),at(To(.027,.006,PI*2,5,12),GD,-.31,-.152,1.07,.05,-.37),at(loft([[0,0,0,.005,.022],[0,.004,.16,.005,.027],[0,.02,.34,.0045,.033],[0,.055,.48,.0035,.026],[0,.11,.6,.0005,.001]],8),'#eaf0f4',-.32,-.15,1.1,-.08,-.37)]),mFix,6);
part('hz',merge([...head1,at(loft([[0,.765,-.01,.03,.03,UP],[0,.752,-.01,.078,.088,UP],[0,.715,-.012,.104,.115,UP],[0,.69,-.018,.108,.112,UP]],18),'#efe9dc'),at(new THREE.CylinderGeometry(.108,.125,.13,18,1,true,.62,PI*2-1.24),'#efe9dc',0,.635,-.014),at(loft([[0,.585,.012,.09,.1,UP],[0,.55,.004,.112,.112,UP],[0,.49,-.008,.165,.135,UP],[0,.452,-.012,.2,.145,UP],[0,.446,-.012,.19,.135,UP]],18),'#e2dbcb'),...[...Array(14)].map((_,i)=>{const a=i/14*PI*2;return at(Sp(.017,7,5),'#5a2c18',Math.sin(a)*.12,.33+Math.cos(a)*.1,.172-Math.abs(Math.sin(a))*.02)})]),std({vertexColors:true,roughness:.7,side:THREE.DoubleSide}),6);
/* かくれる物：たおれた荷車 */
const gCr22=merge([at(Bx(1.7,.75,.06),'#7a5a38',0,.62,0,.32),...[-.6,-.2,.2,.6].map(x=>at(Bx(.05,.8,.09),'#4d3722',x,.62,.0,.32)),at(Bx(1.8,.08,.1),'#4d3722',0,.97,.12,.32),at(Bx(1.8,.08,.1),'#4d3722',0,.27,-.12,.32),...[-1,1].flatMap(s=>[at(To(.42,.035,PI*2,6,20),'#3a2818',s*.95,.44,.16,.2,s*.35),at(To(.41,.012,PI*2,4,20),'#55504c',s*.985,.44,.16,.2,s*.35),at(Cy(.07,.07,.1,8),'#3a2818',s*.95,.44,.16,PI/2),...[0,1,2].map(i=>at(Bx(.03,.8,.03),'#5a4028',s*.95,.44,.16,.2,s*.35,i*PI/3))]),at(segLoft([.35,.2,-.2],[1.5,.05,-1.2],.03,.026,6),'#5a4028'),at(segLoft([-.35,.2,-.2],[-1.1,.05,-1.4],.03,.026,6),'#5a4028'),...[[-.5,-.55],[.25,-.7],[.95,-.5]].map(([x,z],i)=>at(new THREE.CapsuleGeometry(.17,.5,4,10),i%2?'#a88a52':'#97794a',x,.17,z,0,i*.7,PI/2))]);
part('cr',gCr22,mFix,14);
const ST22=[],CV22=[],FL22=[];let S22=null,W22=-1,TR22=null,RG22=null,DG22=null,t22={},n22={};
const OPN22=()=>S&&mode==='play'&&P.out&&!S.gen&&!S.tut&&!S.tk&&!S_('duel','mato','yabu','kiba','haya','kan','yado','naka','tou','fune');
const one22=(k,f)=>{if(!n22[k]){n22[k]=1;f()}};
const plain22=u=>!u.dead&&!u.gone&&u.kind==='foot'&&!u.lord&&!u.boss&&!u.champ&&!u.elite&&!u.big&&!u.tai&&!u.ks&&!u.kai&&!u.tgt&&!u.jo&&!u.dummy&&!u.rn&&!u.thf&&!u.tkg&&!u.hime&&!u.vip&&!u.s18&&!u.jp&&!u.hy&&!u.cl9&&!u.sn22&&!u.so22;
const free22=u=>plain22(u)&&!u.sur&&!u.flee&&!u.gun&&!u.bow&&!u.hold&&!u.post&&u.rc==null&&u.up==null&&u.bo==null&&u.cl==null&&!u.wp&&!u.wz9&&!u.hs&&!u.tc&&!u.frt&&!u.nw&&!(u.sh>0)&&!u.cap&&!(u.co&&u.co.st!=='charge')&&!(u.trip>T)&&!u.rg22&&!u.pr22&&!u.tr22&&!u.dg22&&!u.dz22;
/* 新兵・ふつう・古強者を分ける。gr=新兵、vt=古強者、kw=こわがり、wr=笑って突っこむ兵 */
function rank22(u){u.rk22=1;if(!plain22(u)||S.gen||S.tut||S.tk)return;const q=R(),vt=lv3(.08,.19,.3),gr=lv3(.5,.4,.27);if(u.cap||q<vt){u.rk22=2;u.vt22=1;if(R()<.5)u.kab=1;if(!u.d8k){u.hp+=1;u.max=(u.max||u.hp)+1}u.v*=1.07}else if(q<vt+gr){u.rk22=0;u.hp=Math.min(u.hp,1);if(R()<.5)u.kw22=1;u.v*=.95}else if(q<vt+gr+.08&&!u.gun&&!u.co){u.wr22=1;u.v*=1.3}}
const dmg22=u=>(u.rk22===2?1.3:1)*CONFIG.footDmg*(S.hard?1.5:S.as&&S.lv&&S.xm!=='chase'?1.25:1);
/* こちらの刀を受け止める割合 */
const blk22=u=>u.so22?u.wd22>0?0:.3:u.pr22&&!u.pr22.r?.8:u.nw||u.wr22?0:u.rk22===0?.03:u.rk22===2?(u.gd>0?.42:.26)*(S.lv===0?.6:1):CONFIG.footBlock*.8;
function par22(u){u.gd=.5;u.kick=.7;sparks(u.x+(P.x-u.x)*.35,gy(u.x,u.z)+1.35,u.z+(P.z-u.z)*.35,10);if(!u.sword&&!u.so22&&!u.gun&&!u.bow&&!u.nw&&!u.pr22&&R()<.45)return brk22(u,1);if(u.rk22===2&&R()<.62||u.rk22===1&&R()<.14){u.t=.16;u.ct22=T+1;const x=u.x+(P.x-u.x)*.3,z=u.z+(P.z-u.z)*.3;for(let i=0;i<6;i++)fire.emit(x,gy(x,z)+1.75,z,rr(-.4,.4),rr(0,.5),rr(-.4,.4),.09,0,.3,cSp,1);S.ct22=(S.ct22||0)+1;one22('ct',()=>feed('古強者は、受けてすぐ斬り返してくる'))}}
/* 槍が折れて、刀を抜く */
function brk22(u,me){if(u.sword||u.nw||u.gun||u.bow)return;const y=gy(u.x,u.z)+1.2,a=u.yaw;ST22.push({x:u.x+Math.sin(a)*.7,y,z:u.z+Math.cos(a)*.7,vx:rr(-1.6,1.6),vy:rr(2.5,4.2),vz:rr(-1.6,1.6),a:rr(-1,1),b:a,w:rr(-9,9),on:0});if(ST22.length>38)ST22.shift();u.sword=true;u.jab=0;u.bt=0;u.sw=0;u.t=Math.max(u.t,.75);sfx.wood(pan3(u.x));for(let i=0;i<5;i++)smoke.emit(u.x+Math.sin(a)*.5,y,u.z+Math.cos(a)*.5,rr(-2,2),rr(1,3),rr(-2,2),.05,.05,.5,cWd,1,9,.5);if(me){pts('槍を折った！');one22('br',()=>feed('槍の折れた敵が、刀を抜いた'))}}
/* 武器をはじき飛ばされた敵は、落ちている武器を拾いに走る */
function dis22(u){if(!free22(u)||u.rk22===2)return false;let b=null,bd=8;for(const s of ST22)if(s.on){const d=Math.hypot(s.x-u.x,s.z-u.z);if(d<bd){bd=d;b=s}}for(const l of [units,BD])for(const e of l)if(e.dead&&e.r&&e.r.on&&e.kind==='foot'){const d=Math.hypot(e.r.x-u.x,e.r.z-u.z);if(d<bd&&d>.7){bd=d;b=e.r}}
  if(!b){const a=R()*6.3;b={x:u.x+Math.cos(a)*2.4,z:Math.min(FZ-2,u.z+Math.sin(a)*2.4)}}u.nw=1;u.sw=u.jab=0;u.tg=null;u.mx=null;u.dz22={x:b.x,z:b.z,t:0,T:6};litter(u.x,u.z,u.c);sfx.wood(pan3(u.x));return true}
/* 連続斬り */
function combo22(u){if(u.cb22>0){u.cb22--;if(u.cb22>0)u.t=.8;else u.t=rr(1.3,2);u.slow22=1;return}const p=u.rk22===2?.6:u.wr22?.5:u.rk22===1?.12:0;if(R()<p&&!P.dn){u.cb22=R()<(u.rk22===2?.45:.2)?2:1;u.t=.8;if(u.cb22>1)one22('cb',()=>feed('続けて斬ってくる敵がいる。「受ける」を押し続けろ'))}}
const pose22=(u,dt,x,z,v,face)=>{const d=Math.hypot(x-u.x,z-u.z);if(d>.14){const y=u.yaw;goTo(u,x,z,v,dt);if(face){u.yaw=y;turn(u,face,dt)}}else{u.run*=1-Math.min(1,dt*9);if(face)turn(u,face,dt)}return d};
const toP=u=>Math.atan2(P.x-u.x,P.z-u.z);
/* 古強者・新兵・笑う兵の、自分に向かってくる時の動き */
function duel22(u,dt,d){
  if(u.sw>0||u.stun>0||u.stg>0||u.cb22>0||u.ct22>T)return false;
  if(u.rk22===2&&d<3.2&&u.t>.35&&!(P.sl>.2&&u.gd<=0))u.gd=Math.max(u.gd||0,.16);
  if(u.rk22===2&&u.sword&&d<2.3&&P.blade&&!P.tsu&&!P.dn&&!P.ride&&P.sl<=0&&T>(t22.ts||0)&&T>(P.tsT||0)&&R()<dt*.5){t22.ts=T+lv3(34,24,18);sfx.yell(pan3(u.x),1,0);one22('ts',()=>feed('古強者が、つばぜり合いをしかけてきた'));clash(u);return true}
  if(u.wr22){u.t=Math.min(u.t,.7);if(!u.wl22&&d<13){u.wl22=1;vo('warau',.9,pan3(u.x),clamp(d/20,0,1),rr(.94,1.06));one22('wr',()=>feed('笑いながら突っこんでくる兵がいる'))}return false}
  const fl=FLB22(u),win=S.mor>64&&!fl,scr=u.kw22&&!fl;
  /* 勝っているとき、敵は後ずさりする。負けているときは、いきおいづく */
  if(S.mor<36)u.t-=dt*.45;
  if((win||scr)&&u.rk22<2&&d<7){if(u.bk22==null||T>u.bk22+4.5){u.bk22=R()<(scr?.75:.4)?T+rr(1.1,2.3):T-rr(1,3);if(scr&&!u.hi22&&u.bk22>T&&R()<.4){u.hi22=1;vo('hii',.7,pan3(u.x),.15,rr(.95,1.1))}}
    if(T<u.bk22){anim(u,dt);u.t=Math.max(u.t-dt,.3);const f=toP(u);if(d<4.2){u.x=clamp(u.x-Math.sin(f)*dt*1.5,-44,44);u.z=Math.min(FZ-1.5,u.z-Math.cos(f)*dt*1.5);u.run+=(.35-u.run)*Math.min(1,dt*6);u.gp-=dt*3.4}else u.run*=1-Math.min(1,dt*7);turn(u,f,dt);if(scr){u.yaw+=Math.sin(T*46+u.ph)*.035;u.kick=.16+Math.sin(T*38+u.ph)*.12;if(d<2.1&&R()<dt*.35){litter(u.x,u.z,u.c);u.nw=1;if(rout(u))u.feint=false}}return true}}
  return false}
/* 旗持ちの近くにいる兵は、こわがらない */
const FLB22=u=>FB22.some(b=>!b.dead&&Math.hypot(b.x-u.x,b.z-u.z)<9);let FB22=[];
/* ふつうの動きの代わりに、ここで動かす。true なら動かした */
function act22(u,dt){if(mode!=='play'||u.dead)return false;
  if(u.so22)return monk22(u,dt),bump(u,.4),true;if(u.sn22)return snip22(u,dt),true;
  if(u.rg22)return ring22(u,dt);
  if(u.dz22){const q=u.dz22;q.T-=dt;if(u.sur||u.flee){u.dz22=null;return false}if(u.stun>0){u.stun-=dt;u.kick=1;if(u.stun<=0)u.kick=0;return true}u.sw=0;const d=Math.hypot(q.x-u.x,q.z-u.z);if(d>.55&&q.T>0&&!q.t)goTo(u,q.x,q.z,u.v*1.1,dt);else{u.run*=1-Math.min(1,dt*9);q.t+=dt;u.kn=Math.min(1,q.t*3.4);if(q.t>.62){u.dz22=null;u.nw=0;u.kn=0;u.sword=true;u.t=.7;sfx.clang(pan3(u.x),.12);one22('pk',()=>feed('敵が、落ちている武器を拾った'))}}bump(u,.35);return true}
  if(u.dg22)return drag22(u,dt);
  if(u.fg22){const f=u.fg22;if(f.done||u.stun>0||u.stg>0||u.flee||u.sur){f.by=null;u.fg22=null;return false}if(Math.hypot(f.x-u.x,f.z-u.z)>.6)goTo(u,f.x,f.z,u.v*1.15,dt);else{f.t+=dt;u.run*=1-Math.min(1,dt*9);u.kn=Math.max(0,1-f.t*1.2);if(f.t>.85){f.done=1;u.fg22=null;u.kn=0;u.fb22=1;u.fc22=f.c;sfx.taiko();vo('hatao',.85,pan3(u.x),.2);feed('敵が、たおれた旗を立て直した')}}bump(u,.35);return true}
  if(u.cv22)return hide22(u,dt);
  if(u.pr22)return pair22(u,dt);if(u.tr22)return true;
  if(u.tg===P&&P.out&&free22(u))return duel22(u,dt,distP(u))&&(bump(u,.35),true);
  if(u.tg&&u.tg!==P&&!u.sword&&u.sw>0&&R()<dt*.05&&free22(u))brk22(u);return false}
/* ----- 二人組：一人が受け、一人が横から斬る ----- */
function pair22(u,dt){const q=u.pr22,o=q.o;if(!o||o.dead||o.flee||o.sur||o.pr22?.o!==u||!P.out||P.dn||P.ride||u.flee||u.sur||u.nw||distP(u)>10||dz21){u.pr22=null;if(o&&o.pr22&&o.pr22.o===u)o.pr22=null;return false}
  anim(u,dt);u.t-=dt;if(u.stun>0){u.stun-=dt;u.kick=1;u.gd=0;if(u.stun<=0)u.kick=0;return true}if(fightT(u,dt))return true;const f=toP(u),d=distP(u);
  if(!q.r){q.t-=dt;const w=2.05;pose22(u,dt,P.x-Math.sin(f)*w,P.z-Math.cos(f)*w,u.v,f);if(d<3.4)u.gd=.2;if(q.t<0&&!(o.sw>0)){q.t=rr(3.2,4.6);q.r=1;o.pr22.r=0;o.pr22.t=q.t}}
  else{const a=Math.atan2(o.x-P.x,o.z-P.z)+q.s*1.35,w=u.sword?1.5:1.9,x=P.x+Math.sin(a)*w,z=Math.min(FZ-1.4,P.z+Math.cos(a)*w),k=pose22(u,dt,x,z,u.v*1.08,d<3?f:0);if((k<.5||d<1.9)&&u.t<=0){u.t=rr(1.5,2.2);swing(u,()=>{sfx.slash();if(distP(u)<2.4)struck(u,dmg22(u))})}}
  bump(u,.35);return true}
/* ----- 三人の槍が、そろって突く ----- */
function trio22(dt){const q=TR22;if(!q)return;const L=q.l,end=()=>{for(const u of L){u.tr22=0;u.t=Math.max(u.t,rr(.6,1.2))}TR22=null;t22.tr=T+lv3(20,13,9)};if(L.some(u=>u.dead||u.gone||u.flee||u.sur||u.sword||u.nw)||!P.out||P.dn||P.ride||dz21||mode!=='play')return end();q.t+=dt;q.T+=dt;if(q.T>13)return end();
  let cx=0,cz=0;for(const u of L){cx+=u.x/3;cz+=u.z/3}const a=Math.atan2(cx-P.x,cz-P.z);q.a??=a;q.a+=clamp(wrap(a-q.a),-dt*1.4,dt*1.4);const sx=Math.sin(q.a),sz=Math.cos(q.a),w=q.st===2?2.35:q.st===3?3.7:3.05;let far=0;
  L.forEach((u,i)=>{if(u.stun>0){u.stun-=dt;u.kick=1;far=9;if(u.stun<=0)u.kick=0;return}u.kick=0;u.sw=0;u.jab=q.st===2?Math.sin(clamp(q.t/.42,0,1)*PI):Math.max(0,(u.jab||0)-dt*4);const o=(i-1)*.8,x=P.x+sx*w+sz*o,z=Math.min(FZ-1.3,P.z+sz*w-sx*o);far=Math.max(far,pose22(u,dt,x,z,q.st===2?5.5:q.st?2.6:u.v,q.a+PI));u.gd=0;bump(u,.3)});
  if(q.st===0&&(far<.5&&q.t>.3||q.t>3.2)){if(far>1.3)return end();q.st=1;q.t=0;vo('tsuke',1,pan3(cx),.1);one22('tr',()=>feed('三人の槍がそろった。受けるか、横へよけろ'))}
  else if(q.st===1&&q.t>.72){q.st=2;q.t=0;q.h=0;sfx.slash()}
  else if(q.st===2){if(q.t>.16&&!q.h){q.h=1;const dx=P.x-cx,dz=P.z-cz,f=-(dx*sx+dz*sz),l=Math.abs(dx*sz-dz*sx);if(f<3.4&&l<1.3)struck(L[1],dmg22(L[1])*1.7);sfx.wood(pan3(cx))}if(q.t>.45){q.st=3;q.t=0;q.n=(q.n||0)+1}}
  else if(q.st===3&&q.t>.95){if(q.n>=lv3(1,2,3))return end();q.st=0;q.t=0}}
/* ----- 大将のまわりの丸い陣。勝負が始まると、輪を広げて見守る ----- */
function mkRing22(b){const n=lv3(6,8,10);RG22={b,l:[],r:2.7,n};for(let i=0;i<n;i++){const a=i/n*PI*2,u=spawn('foot',b.x+Math.sin(a)*2.7,b.z+Math.cos(a)*2.7,{extra:true,x0:b.x});Object.assign(u,{gun:false,sword:false,n20:1,rk22:1,rg22:RG22,ra22:a,c:b.c===u.c?u.c:u.c});RG22.l.push(u)}}
function ringEnd22(){const q=RG22;if(!q)return;const w=q.b.dead;for(const u of q.l){u.rg22=null;u.t=rr(.4,1.4);if(!u.dead&&w&&R()<.6)rout(u)}RG22=null}
function ring22(u,dt){const q=u.rg22,b=q.b;if(u.flee||u.sur){u.rg22=null;return false}anim(u,dt);if(u.stun>0||u.stg>0){fightT(u,dt);u.stun=Math.max(0,(u.stun||0)-dt);u.kick=0;if(!b.awake)u.rg22=null;return true}
  const op=b.awake&&dz21&&dz21.u===b,cx=op?(b.x+P.x)/2:b.x,cz=op?(b.z+P.z)/2:b.z,rad=op?7.4:2.7,a=u.ra22+(op?T*.07:0),x=clamp(cx+Math.sin(a)*rad,-44,44),z=Math.min(FZ-1.4,cz+Math.cos(a)*rad),d=distP(u);
  if(!op&&d<2.7&&P.out){u.rg22=null;u.tg=P;return false}const k=Math.hypot(x-u.x,z-u.z);pose22(u,dt,x,z,k>3?5.2:k>1?3.4:1.7,op?Math.atan2(cx-u.x,cz-u.z):d<12?toP(u):a);if(op&&k<1.4)u.vic=Math.sin(T*.7+u.ph*3)>.72?.3:0;bump(u,.35);return true}
/* ----- けがをした仲間を、後ろへ引きずる ----- */
function drag22(u,dt){const q=u.dg22,o=q.o;q.t+=dt;if(u.stun>0||u.stg>0||u.flee||u.sur||o.gone||o.bd||P.out&&distP(u)<3||q.t>11){u.dg22=null;DG22=null;u.kn=0;if(!o.bd&&!o.gone)o.dead=Math.max(o.dead,3);return false}const r=o.r;o.dead=Math.min(o.dead,4);anim(u,dt);
  if(!q.h){if(Math.hypot(r.x-u.x,r.z-u.z)>.95)goTo(u,r.x,r.z,u.v*1.1,dt);else{q.h=1;vo('shik',.75,pan3(u.x),.2);one22('dg',()=>feed('敵が、けがをした仲間を引きずっていく'))}return true}
  const f=P.out?Math.atan2(u.x-P.x,u.z-P.z):PI,v=1.25*(.7+.3*Math.sin(T*7));u.x=clamp(u.x+Math.sin(f)*v*dt,-44,44);u.z+=Math.cos(f)*v*dt;turn(u,f+PI,dt);u.run=.5;u.gp-=dt*4;u.kn=.22;const dx=r.x-u.x,dz=r.z-u.z,l=Math.hypot(dx,dz)||1;r.x=u.x+dx/l*1.05;r.z=u.z+dz/l*1.05;r.y=gy(r.x,r.z)+.2;r.vz=0;const w=Math.atan2(dx,dz)+(r.a<0?0:PI);o.yaw+=wrap(w-o.yaw)*Math.min(1,dt*5);r.wy=0;if(R()<dt*5)smoke.emit(r.x,gy(r.x,r.z)+.1,r.z,0,.3,0,.25,.6,.7,cD,.25);if(q.t>7.5){u.dg22=null;DG22=null;u.kn=0}return true}
/* ----- 鉄砲の敵が、荷車や倒れた馬のかげに隠れる ----- */
function hide22(u,dt){const c=u.cv22;if(!u.gun||u.flee||u.sur||P.out&&distP(u)<6){u.cv22=null;c.by=null;u.hd22=0;return false}const a=Math.atan2(c.x-P.x,c.z-P.z),x=c.x+Math.sin(a)*1.15,z=c.z+Math.cos(a)*1.15,d=Math.hypot(x-u.x,z-u.z);if(d>.35){if(d>6){u.cv22=null;c.by=null;return false}u.kn=Math.max(0,(u.kn||0)-dt*3);u.aim=0;u.hd22=0;goTo(u,x,z,3.4,dt);return true}u.run*=1-Math.min(1,dt*8);u.hd22=u.t>1.7?1:0;if(u.hd22){u.t-=dt;u.kn=Math.min(1.35,(u.kn||0)+dt*4);u.aim=Math.max(0,(u.aim||0)-dt*3);turn(u,toP(u),dt*.5);return true}u.kn=Math.max(.55,u.kn-dt*3);return false}
/* ----- なぎなたの僧兵：大きくなぎ払う ----- */
function monk22(u,dt){const d=distP(u);u.kick=Math.max(0,(u.kick||0)-dt*3);if(u.stun>0){u.stun-=dt;u.kick=.8;u.wd22=u.sp22=0;u.run*=1-Math.min(1,dt*8);return}u.t-=dt;
  if(u.sp22>0){const b=u.sp22;u.sp22-=dt*2.6;if(b>.55&&u.sp22<=.55){sfx.slash();shake=Math.max(shake,.3);if(P.out&&d<3.35&&Math.abs(wrap(toP(u)-u.yaw))<1.35)struck(u,16*(S.hard?1.4:1),1);for(const m of mates)if(!m.dead&&Math.hypot(m.x-u.x,m.z-u.z)<3.1&&R()<.7)fell(m,(m.x-u.x)*.4,(m.z-u.z)*.4,1)}if(u.sp22<=0){u.t=rr(1.3,2.1);u.rs22=T+.9}return}
  if(u.wd22>0){u.wd22-=dt;turn(u,u.at22===P||!u.at22?toP(u):Math.atan2(u.at22.x-u.x,u.at22.z-u.z),dt*.4);u.run*=1-Math.min(1,dt*8);if(u.wd22<=0){u.wd22=0;u.sp22=1}return}
  const m=P.out&&d<13&&!P.dn&&!P.dis?P:pick(mates,u,30)||P;u.at22=m;const e=Math.hypot(m.x-u.x,m.z-u.z);if(e>2.5)goTo(u,m.x,m.z,u.v,dt);else{u.run*=1-Math.min(1,dt*7);turn(u,Math.atan2(m.x-u.x,m.z-u.z),dt*.7);if(u.t<=0&&!(m===P&&dz21)){u.wd22=.85;if(m===P){pts('大ぶりが来る');sfx.yell(pan3(u.x),1,0)}}}}
/* ----- 遠くからねらう、鉄砲の名手 ----- */
function snip22(u,dt){u.t-=dt;u.kick=Math.max(0,(u.kick||0)-dt*4);const d=distP(u);if(d<7){u.sn22=0;u.gun=false;u.sword=true;u.kn=0;u.rk22=1;u.nf=0;return}
  if(u.go22){u.kn=Math.max(0,u.kn-dt*3);u.aim=0;if(goTo(u,u.go22[0],u.go22[1],4.6,dt)<.4)u.go22=null;return}u.run*=1-Math.min(1,dt*8);u.kn=Math.min(1,(u.kn||0)+dt*2);turn(u,toP(u),dt*.6);if(!P.out||P.dn||P.dis||P.hid||dz21||d>95){u.t=Math.max(u.t,2);u.aim=.2;return}
  u.aim=u.t<2.6?Math.min(1,(u.aim||0)+dt*2):.15;if(u.t<2.6){const y=gy(u.x,u.z)+1.02,x=u.x+Math.sin(u.yaw)*.35,z=u.z+Math.cos(u.yaw)*.35;if(!u.w22){u.w22=1;feed('遠くで火縄が光った。ねらわれている！');sfx.fizz()}if(R()<dt*34)fire.emit(x,y,z,0,0,0,.16+.3*(1-u.t/2.6)*(1+d*.018),0,.1,cF,1)}
  if(u.t<=0){u.w22=0;u.t=rr(5.5,8);u.kick=1;V.set(u.x+Math.sin(u.yaw)*1.1,gy(u.x,u.z)+1,u.z+Math.cos(u.yaw)*1.1);gunSmoke(V,V2.set(Math.sin(u.yaw),0,Math.cos(u.yaw)),.9);lamp14(V.x,V.y,V.z,170);sfx.far(pan3(u.x),1);const px=P.x,pz=P.z;later(110,()=>{if(mode!=='play'||!P.out)return;const mv=Math.hypot(P.x-px,P.z-pz)/.11;zip14(R()*2-1);const o=cover(u);if(o){sfx.wood(0);return feed('物かげが、弾を止めた')}if(mv>2.4||P.cr&&R()<.7||R()<.16)return dirt(P.x+rr(-1,1),gy(P.x,P.z),P.z-1.2,5,.5);bullet(u,lv3(12,20,28))});u.go22=[clamp(u.x+rr(5,9)*(R()<.5?-1:1),-40,40),u.z+rr(-4,3)]}}
/* 名手・僧兵を倒した時 */
function won22(u){if(u.sn22){pts('+300');S.score+=300;feed('鉄砲の名手を倒した！');morale(3)}else if(u.so22){pts('+400');S.score+=400;feed('なぎなたの僧兵を倒した！');morale(4)}else if(u.vt22&&!u.cap){S.score+=60;S.vt22=(S.vt22||0)+1;if(S.vt22>=15)ach('furu')}}
/* ===== 武将：体力が半分になると、本気になる ===== */
function boss22(u,dt){if(mode!=='play'||P.dn||!u.awake||!P.out||S.tk)return false;const d=distP(u),k=(u.aide?.9:u.champ?.75*(u.hd||1):1)*(S.hard?1.35:S.lv===0?.75:1),y=gy(u.x,u.z);
  if(!u.r22){if(u.hp>u.max*.5||u.hp<=0)return false;u.r22=1;u.w15=1;u.rT22=1.35;u.sw=0;u.wind=0;u.stun=0;u.nx22=T+2.6;P.tsu&&(P.tsu=null);say(u.name||'武田勝頼','ここからが本気だ！',2200);vo('honki',1,pan3(u.x),0);sfx.taiko();sfx.boom();shake=Math.max(shake,.9);dirt(u.x,y,u.z,22,2);for(let i=0;i<26;i++){const a=i/26*PI*2;fire.emit(u.x,y+.4,u.z,Math.sin(a)*7,rr(.5,2),Math.cos(a)*7,.35,.6,.45,cF2,1,0,1.5)}if(d<5){P.lx+=(P.x-u.x)/d*7;P.lz+=(P.z-u.z)/d*7}for(const m of mates)if(!m.dead&&Math.hypot(m.x-u.x,m.z-u.z)<6)shove(m,(m.x-u.x)/6,(m.z-u.z)/6,.6,3)}
  if(R()<dt*26)fire.emit(u.x+rr(-.28,.28),y+rr(.2,1.5),u.z+rr(-.28,.28),0,rr(1,2),0,.09,0,rr(.4,.8),cF2,1);if(R()<dt*9)smoke.emit(u.x,y+rr(.5,1.6),u.z,0,1.3,0,.25,.7,.8,cBk,.4);
  if(u.rT22>0){u.rT22-=dt;u.run*=1-Math.min(1,dt*8);turn(u,toP(u),dt);u.vic=.2;u.sw=0;return true}
  const q=u.mv22;if(!q){if(u.stun>1||u.sw>.45||T<u.nx22||P.tsu||d>10)return false;u.stun=0;const l=d>3.3?['tobi','tobi','san']:['mawari','san','tobi'];let n=l[R()*l.length|0];if(n===u.lm22)n=l[R()*l.length|0];if(n==='san'&&d>3)n='tobi';u.lm22=n;u.mv22={k:n,t:0,x:u.x,z:u.z,h:0};u.sw=0;u.kick=0;if(n!=='san')pts('大ぶりが来る');sfx.yell(pan3(u.x),1,0);return true}
  q.t+=dt;const end=()=>{u.mv22=null;u.hop=0;u.sw=0;u.kn=0;u.stun=Math.max(u.stun||0,.75);u.t=.6;u.nx22=T+rr(3.4,5.4)*(S.hard?.8:1)};if(u.stun>.9){u.mv22=null;u.hop=0;u.kn=0;u.nx22=T+3;return false}
  if(q.k==='tobi'){if(q.t<.5){u.kn=Math.min(.8,q.t*2.4);turn(u,toP(u),dt);u.sw=.7;u.run*=.8;q.tx=P.x;q.tz=P.z;return true}const p=(q.t-.5)/.55;if(p<1){u.kn=0;const L=Math.hypot(q.tx-q.x,q.tz-q.z)||1,e=Math.max(0,L-1.3)/L*(1-(1-p)*(1-p));u.x=q.x+(q.tx-q.x)*e;u.z=Math.min(FZ-1.4,q.z+(q.tz-q.z)*e);u.hop=Math.sin(p*PI)*(.55+Math.min(1.1,L*.2));u.sw=p<.6?.66:mix(.62,.42,(p-.6)/.4);u.run=.3;return true}
    if(!q.h){q.h=1;u.hop=0;sfx.thud(0);sfx.slash();dirt(u.x+Math.sin(u.yaw),y,u.z+Math.cos(u.yaw),16,1.4);shake=Math.max(shake,.8);if(distP(u)<2.35)struck(u,24*k,1)}u.sw=.35;if(q.t>1.45)end();return true}
  if(q.k==='mawari'){if(q.t<.6){u.sw=.72;turn(u,toP(u)+.9,dt);u.run*=.85;u.kn=.25;return true}const p=(q.t-.6)/.55;if(p<1){u.yaw+=dt/.55*PI*2.2;u.sw=.4;u.kn=.18;u.run=.5;if(p>.3&&!q.h){q.h=1;sfx.slash();sfx.slash();if(distP(u)<3)struck(u,18*k,1);for(const m of mates)if(!m.dead&&Math.hypot(m.x-u.x,m.z-u.z)<2.8)fell(m,(m.x-u.x)*.4,(m.z-u.z)*.4,1)}if(R()<dt*60)dirt(u.x+Math.sin(u.yaw)*1.6,y,u.z+Math.cos(u.yaw)*1.6,1,.8);return true}if(q.t>1.4)end();return true}
  const i=Math.floor(q.t/.42);if(i>=3){end();return true}const p=q.t/.42-i;turn(u,toP(u),dt*.6);u.sw=p<.45?mix(.85,.6,p/.45):mix(.55,.1,(p-.45)/.55);if(p>.35&&p<.6&&d>1.35){u.x+=Math.sin(u.yaw)*dt*5;u.z+=Math.cos(u.yaw)*dt*5}if(p>.5&&q.h<=i){q.h=i+1;sfx.slash();if(distP(u)<2.6&&Math.abs(wrap(toP(u)-u.yaw))<.9)struck(u,10*k)}return true}
/* ===== 毎回の計算 ===== */
function setup22(){ST22.length=CV22.length=FL22.length=0;TR22=RG22=DG22=null;FB22=[];n22={};t22={so:T+lv3(34,20,14),sn:T+lv3(44,29,21),tr:T+9,pr:0,dg:T+8,fg:0,rg:0,cv:0,ts:T+16};
  if(S.gen||S.tut||S.tk||S.pl||S.wl||S_('duel','mato','yabu','kiba','haya','yado','naka','tou','fune','siro','machi','kan'))return;const n=S.as||S.xm?11:5,z0=S.as||S.xm?-120:-42;for(let i=0;i<n;i++){const x=(i%2?1:-1)*rr(4,17),z=mix(-23,z0,(i+rr(.1,.9))/n);if(Math.abs(z-rz(x))<4)continue;CV22.push({x,z,y:gy(x,z),a:rr(-.5,.5)+(R()<.5?PI:0),b:rr(-.05,.05)})}}
function step22(dt){if(!S||mode==='title')return;if(S22!==S||W22!==S.wave){S22=S;W22=S.wave;setup22()}
  for(const s of ST22)if(!s.on){s.vy-=9.8*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.z+=s.vz*dt;s.a+=s.w*dt;const g=gy(s.x,s.z)+.03;if(s.y<g){s.y=g;s.on=1;s.a=rr(-.05,.05);if(s.z>-60)sfx.wood(pan3(s.x)*.5)}}
  if(mode!=='play')return;for(const u of units){if(u.rk22==null&&(u.n20||no20()))rank22(u);if(u.dead&&!u.dd22){u.dd22=1;if(u.byP&&(u.sn22||u.so22||u.vt22))won22(u);if(u.fb22){u.fb22=0;u.nf=1;FL22.push({x:u.x,z:u.z,c:u.c,t:0,a:R()*6});if(FL22.length>8)FL22.shift();if(u.byP){morale(3);feed('敵の旗がたおれた！')}}if(u.dg22)DG22=null}}
  trio22(dt);if(!OPN22()){if(RG22)ringEnd22();return}
  FB22=units.filter(u=>u.fb22&&!u.dead&&!u.gone);
  /* 旗持ち */
  if(T>t22.fg){t22.fg=T+1.1;if(FB22.length<lv3(1,2,3)&&FL22.length<3){const u=units.find(u=>free22(u)&&!u.sword&&!u.kw22&&distP(u)>18);if(u){u.fb22=1;u.fc22=u.c}}for(const f of FL22)if(!f.done&&(!f.by||f.by.dead||f.by.gone||f.by.fg22!==f)){f.by=null;f.t=0;let b=null,bd=15;for(const u of units)if(free22(u)&&!u.fb22&&!u.kw22){const d=Math.hypot(u.x-f.x,u.z-f.z);if(d<bd){bd=d;b=u}}if(b){b.fg22=f;f.by=b;b.tg=null;b.mx=null}}for(let i=FL22.length-1;i>=0;i--)if(FL22[i].done)FL22.splice(i,1)}
  /* 二人組 */
  if(T>t22.pr){t22.pr=T+1.3;if(!dz21&&!P.ride&&!P.dn){let n=0;for(const u of units)if(u.pr22&&!u.dead)n++;if(n<lv3(2,2,4)){const l=units.filter(u=>free22(u)&&u.tg===P&&u.rk22>0&&!u.wr22&&!u.mx&&!(u.sw>0)&&distP(u)<7);if(l.length>1){const s=R()<.5?-1:1,t=rr(3,4.4),[a,b]=l;a.pr22={o:b,r:0,t,s};b.pr22={o:a,r:1,t,s};b.t=Math.max(b.t,.7);one22('pr',()=>feed('二人組だ。横の敵から先に斬れ'))}}}}
  /* 三人の槍 */
  if(!TR22&&T>t22.tr){t22.tr=T+1.5;if(!dz21&&!P.ride&&!P.dn){const l=units.filter(u=>free22(u)&&!u.sword&&!u.kw22&&!u.mx&&!u.fb22&&distP(u)<12);if(l.length>=3){l.sort((a,b)=>distP(a)-distP(b));const q=l.slice(0,3).sort((a,b)=>angP(b)-angP(a));TR22={l:q,t:0,T:0,st:0};for(const u of q){u.tr22=1;u.tg=null}}}}
  /* 大将の丸い陣 */
  if(T>t22.rg){t22.rg=T+.8;if(RG22&&(RG22.b.dead||RG22.b.gone||RG22.b.flee||RG22.l.every(u=>u.dead||!u.rg22)))ringEnd22();if(!RG22){const b=units.find(u=>u.lord&&!u.dead&&!u.awake&&!u.rgd22&&!u.jo&&!u.s18);if(b&&distP(b)>15){b.rgd22=1;mkRing22(b)}}else if(!n22.mm&&distP(RG22.b)<19&&!RG22.b.awake){n22.mm=1;vo('mamore',1,pan3(RG22.b.x),.2);feed('敵が丸い陣を組み、大将を守っている')}}
  /* けが人を引きずる */
  if(!DG22&&T>t22.dg){t22.dg=T+rr(5,9);const o=units.find(u=>u.dead>1.2&&u.dead<11&&u.kind==='foot'&&u.r&&u.r.on&&!u.bd&&!u.lord&&!u.big&&!u.spT&&distP({x:u.r.x,z:u.r.z})>7&&distP({x:u.r.x,z:u.r.z})<34);if(o){let b=null,bd=11;for(const u of units)if(free22(u)&&!u.fb22&&u.tg!==P&&distP(u)>7){const d=Math.hypot(u.x-o.r.x,u.z-o.r.z);if(d<bd){bd=d;b=u}}if(b){DG22=b;b.dg22={o,t:0,h:0};b.tg=null;b.mx=null}}}
  /* 物かげに隠れる鉄砲 */
  if(T>t22.cv){t22.cv=T+1;const hs=[...units,...BD].filter(u=>u.kind==='cav'&&!u.noHorse&&(u.bd||u.dead&&u.fall>.9)).slice(0,30);for(const u of units)if(u.gun&&!u.cv22&&!u.gq&&plain22(u)&&!u.flee&&!u.sur&&!u.hold&&(u.run||0)<.4&&distP(u)>9){let b=null,bd=5.8;for(const c of [...CV22,...hs]){if(c.by&&(c.by.dead||c.by.gone||c.by.cv22!==c))c.by=null;if(c.by)continue;const d=Math.hypot(c.x-u.x,c.z-u.z);if(d<bd){bd=d;b=c}}if(b){u.cv22=b;b.by=u}}}
  /* 僧兵と名手 */
  if(S.shi||S.zen||lord&&lord.awake&&!lord.dead)return;const alv=units.filter(u=>!u.dead).length;
  if(T>t22.so&&alv<88){t22.so=T+lv3(75,48,34)*rr(.85,1.2);if(!units.some(u=>u.so22&&!u.dead)){const x=clamp(P.x+rr(-9,9),-40,40),u=spawn('foot',x,Math.max(CZ+12,P.z-rr(22,28)),{extra:true,x0:x,hp:5,max:5,c:C$('#2a2428')});Object.assign(u,{gun:false,sword:true,so22:1,n20:1,rk22:1,nf:1,v:4.4,t:1});vo('nama',1,pan3(x),.4);feed('なぎなたの僧兵が来た！')}}
  if(T>t22.sn&&alv<88){t22.sn=T+lv3(80,55,40)*rr(.85,1.2);if(!units.some(u=>u.sn22&&!u.dead)){const x=clamp(P.x+rr(10,20)*(R()<.5?-1:1),-40,40),u=spawn('foot',x,Math.max(CZ+6,P.z-rr(40,52)),{extra:true,x0:x,hp:1,max:1,c:C$('#3b2a22')});Object.assign(u,{gun:true,sword:false,sn22:1,n20:1,rk22:1,nf:1,j9:'ji1',t:rr(3.4,5)})}}}
/* ===== 描く ===== */
function draw22(){if(!S||mode==='title')return;for(const s of ST22){J(M2,null,s.x,s.y,s.z,s.on?0:s.a,s.b,0);put('sb',M2,cWh)}for(const c of CV22){J(M2,null,c.x,c.y-.03,c.z,c.b,c.a,c.b);put('cr',M2,cWh)}
  for(const f of FL22){const k=f.by&&f.t>0?Math.min(1,f.t/.85):0;J(M2,null,f.x,gy(f.x,f.z)+mix(.1,.7,k),f.z,mix(-1.5,-.1,k),f.a);M2.scale(SC.set(1.8,1.7,1.8));put('po',M2,cWh);put('fl',M2,f.c)}}
function drawSo22(u){const w=u.r?0:u.wd22>0?Math.min(1,(.85-u.wd22)*3.4):0,p=u.sp22>0?1-u.sp22:0;let y=w*1.35,a=-.15;if(u.sp22>0)y=mix(1.45,-1.6,p*p*(3-2*p));if(w)a=mix(-.15,.05,w);J(M2,M4,0,.42,0,u.r?wR(u.r,-1.2):a+Math.sin(T*2+u.ph)*.03,u.r?0:y);put('ng',M2,cWh)}

const hot=window.claude?.hot;hot?.snapshot(()=>({S3:S&&mode!=='end'&&!S.tut?S:null}));
let btO=store.get('bo',1);function boot(d){$('touch').style.opacity=btO;ui2x();ui3x();ui4x();ui5x();ui6();ui8();ui9();size();home();if(d&&d.S3&&d.S3.guns&&d.S3.kind){S=d.S3;mode='how';start2()}$('go').textContent='戦をえらぶ';quality();langIn();for(const e of document.querySelectorAll('#title button'))e.disabled=false;if(!store.get('tut')&&!best)$('tutb').classList.add('rec');requestAnimationFrame(frame)}
function start2(){beginWave();pause()}
/*TEST*/
hot?.ready?hot.ready(boot):boot(hot?.data??{});
}
