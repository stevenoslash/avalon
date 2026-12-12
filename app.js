'use strict';
/* Avalon online — host-authoritative, MQTT over WSS, ECDH+AES-GCM private channels. */

const TEAM = {5:[2,3,2,3,3],6:[2,3,4,3,4],7:[2,3,3,4,4],8:[3,4,4,5,5],9:[3,4,4,5,5],10:[3,4,4,5,5]};
const EVILN = {5:2,6:2,7:3,8:3,9:3,10:4};
const SIDE = {merlin:'good',percival:'good',servant:'good',assassin:'evil',morgana:'evil',mordred:'evil',oberon:'evil',minion:'evil'};
const BROKERS = ['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt','wss://test.mosquitto.org:8081/mqtt'];
const PREFIX = 'avalon-ss/v1/';
const params = new URLSearchParams(location.search);
const LOCAL = params.get('t') === 'local';          // test transport (BroadcastChannel)
const NS = 'avalon' + (params.get('as') || '') + '.'; // storage namespace (for local testing)

/* ---------- i18n ---------- */
const I18N = {
  zh: {
    title:'阿瓦隆', subtitle:'在线身份推理 · 5–10 人', yourName:'你的名字', namePh:'比如 Steven',
    create:'创建房间', join:'加入房间', codePh:'房间码', or:'或者', needName:'先输入名字', menu:'菜单', restart:'重开一局', restartSub:'同一批人重新发身份', toLobbyM:'回到大厅', toLobbySub:'可以加人、踢人、换座位、改角色', leaveM:'离开房间', confirmRestart:'确定重开？这一局会直接作废。', confirmLobby:'确定回到大厅？这一局会直接作废。', hostOnly:'只有房主能重开，让房主点右上角菜单。', tapSkip:'点一下跳过', dealt:'身份已发放', dealtSub:'按住「我的身份」偷偷看一眼', questOk:'任务成功', questFail:'任务失败', assPoints:n=>`刺客指向了 ${n}……`, isMerlin:n=>`${n} 就是梅林！`, notMerlin:n=>`${n} 不是梅林！`, youWin:'你赢了 🎉', youLose:'你输了，下局再来', bLeader:'你是队长', bLeaderSub:n=>`挑选 ${n} 名队员`, bTeam:'你被选中出任务', bTeamSub:'秘密出牌', bLady:'湖中仙女在你手上', bLadySub:'查验一名玩家', bAss:'正义方完成了三个任务', bAssSub:'刺客出动，寻找梅林', sound:'音效', badName:'这个名字不能用，换一个吧',
    connecting:'正在连接…', connFail:'连不上服务器，检查网络后重试', room:'房间',
    shareHint:'让朋友扫码或打开链接加入', copyLink:'复制邀请链接', copied:'已复制',
    players:'玩家', seatHint:'按你们实际围坐的顺时针顺序排座位，队长按这个顺序轮换。', you:'你', hostTag:'房主',
    roles:'角色配置', good:'正义方', evil:'邪恶方', start:'开始游戏', needPlayers:n=>`还需要 ${n} 人才能开始`,
    tooManyEvil:'邪恶角色太多，人数不够放，关掉一个', waitHost:'等房主开始游戏', leave:'离开房间',
    lady:'湖中仙女', ladyDesc:'第 2、3、4 个任务后，持有者可查验一名玩家的阵营（推荐 7 人以上）',
    merlin:'梅林', percival:'派西维尔', servant:'亚瑟的忠臣', assassin:'刺客', morgana:'莫甘娜', mordred:'莫德雷德', oberon:'奥伯伦', minion:'莫德雷德的爪牙',
    d_merlin:'你知道谁是邪恶方（莫德雷德除外）。别暴露自己，游戏最后刺客会找你。',
    d_percival:'你会看到两个人：一个是梅林，一个是假扮梅林的莫甘娜。保护真梅林。',
    d_servant:'你没有额外信息。靠推理找出邪恶方，让任务成功。',
    d_assassin:'你认识你的邪恶队友。如果正义方完成 3 个任务，你有一次机会刺杀梅林翻盘。',
    d_morgana:'你认识邪恶队友。派西维尔会把你当成可能的梅林。',
    d_mordred:'你认识邪恶队友，而且梅林看不到你。',
    d_oberon:'你是邪恶方，但你不认识队友，队友也不认识你。梅林能看到你。',
    d_minion:'你认识你的邪恶队友，一起让任务失败。',
    seeEvil:'邪恶方', seeMerlinQ:'梅林或莫甘娜', youSee:'你看到的人', seeNone:'你没有看到任何人',
    ladyResults:'湖中仙女查验结果', isGood:'是正义方', isEvil:'是邪恶方',
    myRole:'我的身份', log:'记录', rules:'规则', holdReveal:'按住查看身份', holdHint:'松手自动遮住，别让旁边的人看到',
    night:'确认身份', nightTip:'点下面「我的身份」，按住查看角色。看好后点「我看好了」。', ready:'我看好了', readied:'已确认，等其他人',
    skipWait:'跳过等待（房主）', waitingFor:'还在等：',
    quest:n=>`任务 ${n}`, needN:n=>`需要 ${n} 人`, twoFails:'需 2 张失败',
    pickTeam:(k,n)=>`选 ${n} 名队员（已选 ${k}）`, submitTeam:'提交队伍', leaderPicking:n=>`等待队长 ${n} 选队员`,
    youLeader:'你是队长', voteQ:'同意这支队伍出发吗？', approve:'同意', reject:'反对', voting:'投票中', voted:'已投票，结果出来前还能改',
    teamIs:'队伍：', onQuest:'你在任务队伍里，出牌：', success:'成功', fail:'失败', played:'已出牌，等其他队员', questing:'队员正在执行任务',
    goodOnlySuccess:'正义方只能出成功',
    ladyPick:'选一名玩家，查验他的阵营', inspect:'查验', ladyWait:n=>`${n} 正在使用湖中仙女`,
    ladyCheck:(a,b)=>`${a} 查验了 ${b}`, ladyNew:'查验结果已放进「我的身份」，按住查看',
    assPick:'选出你认为是梅林的人', assassinate:'刺杀', assWaitEvil:n=>`和邪恶队友商量，由刺客 ${n} 下刀`, assWaitGood:n=>`正义方完成了 3 个任务！刺客 ${n} 正在寻找梅林`,
    assTitle:'刺杀梅林',
    goodWins:'正义方获胜', evilWins:'邪恶方获胜',
    r_merlin_safe:t=>`刺客刺中了 ${t}，不是梅林。`, r_merlin_found:t=>`刺客找到了梅林：${t}。`, r_three_fails:'三个任务失败。', r_five_rejects:'连续 5 次组队被否决。',
    again:'再来一局', backLobby:'回到大厅',
    propN:n=>`第 ${n} 次提议`, passed:'通过', rejected:'否决', approves:'同意', rejects:'反对',
    qResult:(n,ok,f)=>`任务 ${n} ${ok?'成功':'失败'} · 失败票 ${f} 张`, rejectTrack:'否决次数',
    noLog:'还没有记录', leaderLbl:'队长', resultLbl:'结果',
    offline:'连接断开，正在重连…', hostAway:'房主掉线了，等他回来就能继续',
    kick:'移出', up:'上移', down:'下移', confirmLeave:'确定离开？你是房主，离开后游戏会停住。',
    rulesBody:`<p><b>目标</b>　正义方要完成 3 个任务；邪恶方要让 3 个任务失败，或在最后刺中梅林。</p>
<p><b>每一轮</b>　队长选人组队 → 所有人同时投票，过半同意才出发，否则队长交给下一位 → 连续 5 次否决，邪恶方直接获胜。</p>
<p><b>执行任务</b>　队员秘密出牌。正义方只能出成功，邪恶方可以选。只要有 1 张失败任务就失败（7 人以上第 4 个任务需要 2 张）。</p>
<p><b>刺杀</b>　正义方完成 3 个任务后，刺客可以刺杀一人，刺中梅林则邪恶方翻盘。</p>
<p><b>角色</b>　梅林看得到邪恶方（看不到莫德雷德）；派西维尔看到梅林和莫甘娜但分不清；邪恶方互相认识（奥伯伦除外）。</p>
<p><b>提示</b>　房主的手机是「服务器」，请保持房主屏幕常亮、别切出去太久。</p>`,
  },
  en: {
    title:'Avalon', subtitle:'Online hidden roles · 5–10 players', yourName:'Your name', namePh:'e.g. Steven',
    create:'Create room', join:'Join room', codePh:'Room code', or:'or', needName:'Enter your name first', menu:'Menu', restart:'Restart game', restartSub:'Same players, new roles', toLobbyM:'Back to lobby', toLobbySub:'Add or remove players, reseat, change roles', leaveM:'Leave room', confirmRestart:'Restart? This game will be discarded.', confirmLobby:'Back to lobby? This game will be discarded.', hostOnly:'Only the host can restart. Ask the host to open the menu.', tapSkip:'Tap to skip', dealt:'Roles dealt', dealtSub:'Hold "My role" to take a secret look', questOk:'Quest succeeded', questFail:'Quest failed', assPoints:n=>`The Assassin points at ${n}…`, isMerlin:n=>`${n} IS Merlin!`, notMerlin:n=>`${n} is not Merlin!`, youWin:'You win 🎉', youLose:'You lose — next game', bLeader:'You are the leader', bLeaderSub:n=>`Pick ${n} players`, bTeam:'You are on the quest', bTeamSub:'Play your card in secret', bLady:'You hold the Lady of the Lake', bLadySub:'Check one player', bAss:'Good completed three quests', bAssSub:'The Assassin hunts for Merlin', sound:'Sound', badName:'That name isn\'t allowed. Pick another one.',
    connecting:'Connecting…', connFail:'Could not reach the server. Check your connection and try again.', room:'Room',
    shareHint:'Friends scan the code or open the link to join', copyLink:'Copy invite link', copied:'Copied',
    players:'Players', seatHint:'Order seats clockwise as you actually sit. Leadership passes in this order.', you:'you', hostTag:'host',
    roles:'Roles', good:'Good', evil:'Evil', start:'Start game', needPlayers:n=>`Need ${n} more to start`,
    tooManyEvil:'Too many evil roles for this player count. Turn one off.', waitHost:'Waiting for the host to start', leave:'Leave room',
    lady:'Lady of the Lake', ladyDesc:'After quests 2, 3 and 4 the holder checks one player\'s loyalty (best with 7+)',
    merlin:'Merlin', percival:'Percival', servant:'Loyal Servant', assassin:'Assassin', morgana:'Morgana', mordred:'Mordred', oberon:'Oberon', minion:'Minion of Mordred',
    d_merlin:'You know who is evil (except Mordred). Stay hidden — the Assassin will hunt you at the end.',
    d_percival:'You see two players: Merlin and Morgana posing as Merlin. Protect the real one.',
    d_servant:'You have no extra information. Reason it out and make the quests succeed.',
    d_assassin:'You know your evil teammates. If good wins 3 quests, you get one shot at Merlin.',
    d_morgana:'You know your evil teammates. Percival sees you as a possible Merlin.',
    d_mordred:'You know your evil teammates, and Merlin cannot see you.',
    d_oberon:'You are evil, but you don\'t know your teammates and they don\'t know you. Merlin sees you.',
    d_minion:'You know your evil teammates. Make quests fail together.',
    seeEvil:'Evil', seeMerlinQ:'Merlin or Morgana', youSee:'Who you see', seeNone:'You see no one',
    ladyResults:'Lady of the Lake results', isGood:'is Good', isEvil:'is Evil',
    myRole:'My role', log:'Log', rules:'Rules', holdReveal:'Hold to see your role', holdHint:'It hides when you let go',
    night:'Check your role', nightTip:'Tap "My role" below and hold to see it. Then tap "I\'m ready".', ready:'I\'m ready', readied:'Ready. Waiting for others.',
    skipWait:'Skip waiting (host)', waitingFor:'Waiting for: ',
    quest:n=>`Quest ${n}`, needN:n=>`${n} players`, twoFails:'needs 2 fails',
    pickTeam:(k,n)=>`Pick ${n} players (${k} picked)`, submitTeam:'Propose team', leaderPicking:n=>`${n} is picking a team`,
    youLeader:'You are the leader', voteQ:'Send this team on the quest?', approve:'Approve', reject:'Reject', voting:'Voting', voted:'Voted. You can change it until everyone votes.',
    teamIs:'Team: ', onQuest:'You are on the quest. Play a card:', success:'Success', fail:'Fail', played:'Card played. Waiting for the team.', questing:'The team is on the quest',
    goodOnlySuccess:'Good players can only play Success',
    ladyPick:'Pick a player to check their loyalty', inspect:'Check', ladyWait:n=>`${n} is using the Lady of the Lake`,
    ladyCheck:(a,b)=>`${a} checked ${b}`, ladyNew:'Result saved under "My role". Hold to see it.',
    assPick:'Pick who you think is Merlin', assassinate:'Assassinate', assWaitEvil:n=>`Discuss with your team. ${n} makes the call.`, assWaitGood:n=>`Good won 3 quests! ${n} is hunting for Merlin.`,
    assTitle:'Find Merlin',
    goodWins:'Good wins', evilWins:'Evil wins',
    r_merlin_safe:t=>`The Assassin picked ${t}, who is not Merlin.`, r_merlin_found:t=>`The Assassin found Merlin: ${t}.`, r_three_fails:'Three quests failed.', r_five_rejects:'Five teams rejected in a row.',
    again:'Play again', backLobby:'Back to lobby',
    propN:n=>`Proposal ${n}`, passed:'Approved', rejected:'Rejected', approves:'Approve', rejects:'Reject',
    qResult:(n,ok,f)=>`Quest ${n} ${ok?'succeeded':'failed'} · ${f} fail card${f===1?'':'s'}`, rejectTrack:'Rejections',
    noLog:'Nothing yet', leaderLbl:'Leader', resultLbl:'Result',
    offline:'Connection lost. Reconnecting…', hostAway:'The host is offline. The game continues when they\'re back.',
    kick:'Remove', up:'Move up', down:'Move down', confirmLeave:'Leave? You are the host — the game stops without you.',
    rulesBody:`<p><b>Goal</b> Good wins 3 quests. Evil wins by failing 3 quests, or by assassinating Merlin at the end.</p>
<p><b>Each round</b> The leader picks a team → everyone votes at once; a majority sends it, otherwise leadership passes. Five rejections in a row and evil wins.</p>
<p><b>Quests</b> Team members play cards in secret. Good must play Success; evil may choose. One Fail fails the quest (quest 4 needs two with 7+ players).</p>
<p><b>Assassination</b> If good wins 3 quests, the Assassin names one player. If it\'s Merlin, evil wins.</p>
<p><b>Roles</b> Merlin sees evil (not Mordred). Percival sees Merlin and Morgana but can\'t tell which is which. Evil know each other (not Oberon).</p>
<p><b>Tip</b> The host\'s phone runs the game. Keep the host\'s screen on.</p>`,
  }
};
let lang = localStorage.getItem('avalon.lang') || ((navigator.language||'').startsWith('zh') ? 'zh' : 'en');
function t(k, ...a){ const s = I18N[lang][k] ?? I18N.zh[k] ?? k; return typeof s === 'function' ? s(...a) : s; }

/* ---------- utils ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function rid(n){ const b = crypto.getRandomValues(new Uint8Array(n)); return [...b].map(x => ALPH[x % ALPH.length]).join(''); }
function randInt(n){ return crypto.getRandomValues(new Uint32Array(1))[0] % n; }
function shuffle(a){ for (let i = a.length - 1; i > 0; i--){ const j = randInt(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const store = { get(k){ try { return JSON.parse(localStorage.getItem(NS + k)); } catch { return null; } }, set(k, v){ localStorage.setItem(NS + k, JSON.stringify(v)); }, del(k){ localStorage.removeItem(NS + k); } };
const b64 = u8 => btoa(String.fromCharCode(...u8));
const unb64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));

/* ---------- name filter ---------- */
const BAD_SUB = ['nigger','nigga','niger','nigr','niga','nigg','nibba','niglet','negro','negr0','jigaboo','porchmonkey','zipperhead','chingchong','dothead','sandn',
  'faggot','fagot','fagg','retard','chink','gook','wetback','kike','tranny','shemale','dyke','beaner','raghead','towelhead','cracker','halfbreed',
  'whore','slut','cunt','fuck','fuk','fck','shit','bitch','pussy','penis','vagina','rape','rapist','hitler','nazi','pedo','porn','motherf','asshole','bastard','jerkoff','jizz','heil',
  'heigui','zhina','shabi','caonima','cnmb','nmsl','sabi',
  '黑鬼','尼哥','尼格','黑奴','黑猴','支那','小日本','鬼子','棒子','阿三','傻逼','傻b','煞笔','沙比','操你','草你','肏','日你','妈的','你妈','尼玛','鸡巴','几把','屌','婊','贱人','滚蛋','废物','智障','弱智','脑残','畜生','狗日','死全家','去死','屎','逼','操','屄','杂种','野种','王八蛋','死妈','强奸','希特勒','纳粹','你麻痹','垃圾人'];
const BAD_WORD = ['fag','dick','cock','coon','spic','paki','kkk','cum','sex','sb','ass','anal','tit','tits','hoe','jap','nig','fk','wtf','stfu','kys','cnm','nmb','tmd','mlgb','gay','homo','nword'];
const HOMO = {'а':'a','е':'e','о':'o','і':'i','с':'c','р':'p','х':'x','у':'y','к':'k','м':'m','т':'t','н':'h','ı':'i','ɡ':'g','ǥ':'g'};
function normName(s){
  return String(s).toLowerCase().normalize('NFKC').replace(/[̀-ͯ]/g, '')
    .replace(/./g, c => HOMO[c] || c)
    .replace(/[0@4]/g, c => ({'0':'o','@':'a','4':'a'}[c])).replace(/[1!|]/g,'i').replace(/3/g,'e').replace(/[5$]/g,'s').replace(/7/g,'t').replace(/[69]/g,'g')
    .replace(/[​-‏⁠﻿]/g,'');
}
function badName(name){
  const n = normName(String(name).normalize('NFKD'));
  const sq = n.replace(/[^a-z一-鿿]/g, '');
  const vars = base => { const alt = base.replace(/l/g, 'i').replace(/q/g, 'g').replace(/ph/g, 'f').replace(/vv/g, 'w'); return [base, alt].flatMap(x => [x, x.replace(/([a-z])\1+/g, '$1')]); };
  const REV_SKIP = ['niger','nigr','niga','sabi','heil'];
  if (vars(sq).some(v => BAD_SUB.some(w => v.includes(w)))) return true;
  if (vars([...sq].reverse().join('')).some(v => BAD_SUB.some(w => !REV_SKIP.includes(w) && v.includes(w)))) return true;
  const words = n.split(/[^a-z]+/).filter(Boolean);
  const rwords = words.map(w => [...w].reverse().join(''));
  return BAD_WORD.some(w => words.includes(w) || rwords.includes(w) || sq === w || [...sq].reverse().join('') === w);
}

/* ---------- crypto ---------- */
const EC = {name:'ECDH', namedCurve:'P-256'};
async function importPriv(jwk){ return crypto.subtle.importKey('jwk', jwk, EC, false, ['deriveKey']); }
async function aesKey(priv, pubJwk){
  const pub = await crypto.subtle.importKey('jwk', {kty:pubJwk.kty, crv:pubJwk.crv, x:pubJwk.x, y:pubJwk.y}, EC, false, []);
  return crypto.subtle.deriveKey({name:'ECDH', public:pub}, priv, {name:'AES-GCM', length:256}, false, ['encrypt','decrypt']);
}
async function enc(key, obj){
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({name:'AES-GCM', iv}, key, new TextEncoder().encode(JSON.stringify(obj)));
  return {iv:b64(iv), ct:b64(new Uint8Array(ct))};
}
async function dec(key, e){
  const pt = await crypto.subtle.decrypt({name:'AES-GCM', iv:unb64(e.iv)}, key, unb64(e.ct));
  return JSON.parse(new TextDecoder().decode(pt));
}

/* ---------- transports ---------- */
class MqttT {
  constructor(url){ this.url = url; this.topics = []; }
  connect(onMsg, onStatus){
    return new Promise((res, rej) => {
      let done = false;
      const c = mqtt.connect(this.url, {clientId:'av_' + rid(12), reconnectPeriod:2000, connectTimeout:7000, keepalive:20, clean:true});
      this.c = c;
      const fail = e => { if (!done){ done = true; c.end(true); rej(e); } };
      c.on('connect', () => { onStatus('ok'); if (!done){ done = true; res(); } });
      c.on('reconnect', () => onStatus('reconnecting'));
      c.on('offline', () => onStatus('offline'));
      c.on('close', () => onStatus('offline'));
      c.on('error', e => fail(e));
      c.on('message', (tp, pl) => { try { onMsg(tp, JSON.parse(pl.toString())); } catch {} });
      setTimeout(() => fail(new Error('timeout')), 8500);
    });
  }
  sub(tp){ this.topics.push(tp); this.c.subscribe(tp, {qos:1}); }
  pub(tp, obj, retain){ this.c.publish(tp, JSON.stringify(obj), {qos:1, retain:!!retain}); }
  end(){ try { this.c.end(true); } catch {} }
}
class LocalT { // same-browser testing transport with emulated retained messages
  connect(onMsg, onStatus){
    this.h = onMsg; this.subs = []; this.bc = new BroadcastChannel('avalon-local');
    this.bc.onmessage = e => { if (this.subs.includes(e.data.tp)) this.h(e.data.tp, e.data.pl); };
    onStatus('ok'); return Promise.resolve();
  }
  sub(tp){ this.subs.push(tp); const r = JSON.parse(localStorage.getItem('avalon.retained') || '{}'); if (r[tp]) setTimeout(() => this.h(tp, r[tp]), 0); }
  pub(tp, pl, retain){
    if (retain){ const r = JSON.parse(localStorage.getItem('avalon.retained') || '{}'); r[tp] = pl; localStorage.setItem('avalon.retained', JSON.stringify(r)); }
    this.bc.postMessage({tp, pl});
  }
  end(){ try { this.bc.close(); } catch {} }
}

/* ---------- app state ---------- */
let me = null;            // {pid,name,priv,pub,privKey}
let T = null;             // transport
let code = null, roomId = null, P = '';
let conn = 'offline';
let V = null;             // public state (view)
let PRIV = null;          // my private info
let H = null;             // host data when I am host: {S, priv, pub, privKey, keys}
let hostKeyCache = null;  // {pubX, key}
let sel = new Set(), selStep = -1;
let sheet = null, flash = null, busy = false;
let pending = null, lastResend = 0, lastJoin = 0;
let seenLady = 0;

async function getMe(){
  let m = store.get('me');
  if (!m){
    const kp = await crypto.subtle.generateKey(EC, true, ['deriveKey']);
    m = {pid:rid(10), name:'', priv:await crypto.subtle.exportKey('jwk', kp.privateKey), pub:await crypto.subtle.exportKey('jwk', kp.publicKey)};
    store.set('me', m);
  }
  m.privKey = await importPriv(m.priv);
  return m;
}
function saveMe(){ const {privKey, ...rest} = me; store.set('me', rest); }

function toast(msg){ flash = msg; render(); clearTimeout(toast._t); toast._t = setTimeout(() => { flash = null; render(); }, 2600); }

async function openTransport(brokerIdx){
  if (T){ T.end(); T = null; }
  const tr = LOCAL ? new LocalT() : new MqttT(BROKERS[brokerIdx]);
  await tr.connect(onMessage, s => { conn = s; render(); });
  T = tr;
}

/* ---------- entering rooms ---------- */
async function createRoom(){
  if (!me.name){ toast(t('needName')); return; }
  busy = true; render();
  const room = rid(4);
  let b = -1;
  for (let i = 0; i < (LOCAL ? 1 : BROKERS.length); i++){
    try { await openTransport(i); b = i; break; } catch {}
  }
  busy = false;
  if (b < 0){ toast(t('connFail')); return; }
  const kp = await crypto.subtle.generateKey(EC, true, ['deriveKey']);
  const hpriv = await crypto.subtle.exportKey('jwk', kp.privateKey), hpub = await crypto.subtle.exportKey('jwk', kp.publicKey);
  const S = {v:1, step:0, gid:null, phase:'lobby', room, host:me.pid, hostPub:hpub,
    players:{[me.pid]:{name:me.name, pub:me.pub}}, order:[me.pid],
    cfg:{percival:true, morgana:true, mordred:false, oberon:true, lady:false}};
  H = {S, priv:hpriv, privKey:kp.privateKey, keys:{}};
  code = b ? `${room}-${b}` : room;
  store.set('host.' + code, {S, priv:hpriv});
  await enterRoom(code, true);
}

async function enterRoom(c, already){
  code = c.toUpperCase().trim();
  const [room, bs] = code.split('-'); roomId = room; const b = +bs || 0;
  P = PREFIX + room + '/';
  const hrec = store.get('host.' + code);
  if (hrec && !H){ H = {S:hrec.S, priv:hrec.priv, privKey:await importPriv(hrec.priv), keys:{}}; }
  if (!already){
    busy = true; render();
    try { await openTransport(b); } catch { busy = false; toast(t('connFail')); T = null; render(); return false; }
    busy = false;
  }
  store.set('room', code);
  history.replaceState(null, '', location.pathname + '?r=' + code + (LOCAL ? '&t=local&as=' + (params.get('as') || '') : ''));
  if (H){
    T.sub(P + 'up'); T.sub(P + 'react');
    V = pubState(H.S); PRIV = privFor(H.S, me.pid);
    H.S.players[me.pid].name = me.name;
    if (cleanNames(H.S)){ H.S.v++; persistHost(); V = pubState(H.S); }
    publishState(); publishAllPriv();
  } else {
    T.sub(P + 'state'); T.sub(P + 'priv/' + me.pid); T.sub(P + 'react');
    sendJoin();
  }
  wake();
  render();
  return true;
}

function leaveRoom(){
  if (H && !confirm(t('confirmLeave'))) return;
  if (T) T.end(); T = null; V = null; PRIV = null; H = null; code = null; pending = null;
  store.del('room');
  history.replaceState(null, '', location.pathname + (LOCAL ? '?t=local&as=' + (params.get('as') || '') : ''));
  render();
}

function sendJoin(){ lastJoin = Date.now(); T && T.pub(P + 'up', {t:'join', pid:me.pid, name:me.name, pub:{kty:me.pub.kty, crv:me.pub.crv, x:me.pub.x, y:me.pub.y}}); }

/* ---------- messages ---------- */
async function onMessage(tp, msg){
  if (!P || !tp.startsWith(P)) return;
  const sub = tp.slice(P.length);
  if (sub === 'react'){ if (msg && msg.pid !== me.pid) showReact(msg.pid, msg.e); return; }
  if (H){ if (sub === 'up') hostOnUp(msg); return; }
  if (sub === 'state'){
    if (!msg || !msg.room) return;
    if (V && V.host === msg.host && msg.v <= V.v) return;
    if (V && V.gid !== msg.gid){ PRIV = null; seenLady = 0; }
    const prevV = V;
    V = msg;
    onNewView(prevV, V);
    if (selStep !== V.step){ sel = new Set(); selStep = V.step; }
    if (pending && pending.step !== V.step) pending = null;
    render();
  } else if (sub === 'priv/' + me.pid){
    if (!V || !msg || !msg.iv) return;
    try {
      const k = await hostKey();
      const p = await dec(k, msg);
      if (!V || p.gid === V.gid){ PRIV = p; render(); }
    } catch {}
  }
}
async function hostKey(){
  if (!hostKeyCache || hostKeyCache.x !== V.hostPub.x) hostKeyCache = {x:V.hostPub.x, key:await aesKey(me.privKey, V.hostPub)};
  return hostKeyCache.key;
}

async function send(a){
  if (!V) return;
  a.step = V.step;
  if (H){ hostAct(me.pid, a); return; }
  pending = {step:V.step, a};
  lastResend = Date.now();
  try { T.pub(P + 'up', {pid:me.pid, e:await enc(await hostKey(), a)}); } catch {}
}

/* keep-alive loop: rejoin / resend until reflected */
setInterval(async () => {
  if (!T || !V || H || conn !== 'ok') { if (T && !V && !H && conn === 'ok' && Date.now() - lastJoin > 3000) sendJoin(); return; }
  const inRoom = !!V.players[me.pid];
  if (!inRoom && V.phase === 'lobby' && Date.now() - lastJoin > 3000) sendJoin();
  if (inRoom && V.phase !== 'lobby' && !PRIV && Date.now() - lastJoin > 4000) sendJoin();
  if (inRoom && V.players[me.pid].name !== me.name && V.phase === 'lobby' && Date.now() - lastJoin > 3000) sendJoin();
  if (pending && pending.step === V.step && Date.now() - lastResend > 3000){
    const a = pending.a;
    const done = (a.t === 'ack' && V.acked.includes(me.pid)) || (a.t === 'vote' && V.voted.includes(me.pid) && !a.changed) || (a.t === 'quest' && V.played.includes(me.pid));
    if (!done){ lastResend = Date.now(); try { T.pub(P + 'up', {pid:me.pid, e:await enc(await hostKey(), a)}); } catch {} }
    else if (a.t !== 'vote') pending = null;
  }
}, 1000);

/* ---------- effects on state change ---------- */
function onNewView(prev, next){
  if (!prev || !next || next.phase === 'lobby') return;
  const nmN = p => (lang === 'zh' ? (next.order.indexOf(p) + 1) + '号 ' : '#' + (next.order.indexOf(p) + 1) + ' ') + ((next.players[p] || {}).name || '?');
  const sameGame = prev.gid === next.gid;
  if (next.phase === 'night' && (!sameGame || prev.phase !== 'night')) { FX.start(next.order.length); return; }
  if (!sameGame) return;
  if (next.proposals.length > prev.proposals.length){ const ev = next.proposals[next.proposals.length - 1]; FX.vote(ev, next.order, nmN); }
  if (next.quests.length > prev.quests.length){ const qn = next.quests.length - 1, r = next.quests[qn]; FX.quest(qn, r.team.length, r.fails, r.success, r.need2); }
  if (next.phase === 'assassin' && prev.phase !== 'assassin') FX.banner(`${ICON.dagger}<b>${t('bAss')}</b><span>${t('bAssSub')}</span>`, 'evil', 2200, SFX.horn);
  if (next.phase === 'over' && prev.phase !== 'over'){
    if (next.reason === 'merlin_found' || next.reason === 'merlin_safe') FX.assassin(nmN(next.target), next.reason === 'merlin_found');
    const mine = next.roles && next.roles[me.pid] ? SIDE[next.roles[me.pid]] === next.winner : null;
    FX.over(next, nmN, mine);
    return;
  }
  const size = TEAM[next.n][Math.min(next.questIdx, 4)];
  if (next.phase === 'propose' && next.leader === me.pid && (prev.phase !== 'propose' || prev.leader !== me.pid)) FX.banner(`${ICON.crown}<b>${t('bLeader')}</b><span>${t('bLeaderSub', size)}</span>`, 'gold', 1500, () => { SFX.horn(); buzz([40, 40, 40]); });
  if (next.phase === 'quest' && prev.phase !== 'quest' && next.team.includes(me.pid)) FX.banner(`${ICON.shield}<b>${t('bTeam')}</b><span>${t('bTeamSub')}</span>`, 'gold', 1400, () => { SFX.horn(); buzz([40, 40, 40]); });
  if (next.phase === 'lady' && prev.phase !== 'lady' && next.lady && next.lady.holder === me.pid) FX.banner(`${ICON.lady}<b>${t('bLady')}</b><span>${t('bLadySub')}</span>`, 'gold', 1400, () => { SFX.horn(); buzz([40, 40, 40]); });
}

/* ---------- reactions ---------- */
const REACTS = ['👍','😂','🤔','😡','👀','🗡️'];
let lastReact = 0;
function sendReact(e){
  if (!T || !V || Date.now() - lastReact < 700) return; lastReact = Date.now();
  showReact(me.pid, e); T.pub(P + 'react', {pid:me.pid, e});
}
function showReact(pid, e){
  if (!V || !REACTS.includes(e) || !V.players[pid]) return;
  const seat = document.querySelector(`.seat[data-pid="${pid}"]`) || document.querySelector(`.seat [data-sp="${pid}"]`);
  const tbl = document.querySelector('.table'); if (!seat || !tbl) return;
  const el = document.createElement('div'); el.className = 'react'; el.textContent = e;
  el.style.left = seat.style.left; el.style.top = seat.style.top; tbl.appendChild(el);
  SFX.pop(); setTimeout(() => el.remove(), 2200);
}

/* ---------- HOST ---------- */
function persistHost(){ store.set('host.' + code, {S:H.S, priv:H.priv}); }
function pubState(S){
  const n = S.order.length, started = S.phase !== 'lobby';
  const players = {}; for (const p of S.order) players[p] = {name:S.players[p].name};
  return {
    v:S.v, step:S.step, gid:S.gid, phase:S.phase, room:S.room, host:S.host, hostPub:S.hostPub, players, order:S.order, cfg:S.cfg, n:started ? S.n : n,
    leader:started ? S.order[S.leaderIdx] : null, questIdx:S.questIdx || 0, rejects:S.rejects || 0, team:S.team || [],
    voted:Object.keys(S.votes || {}), played:Object.keys(S.cards || {}), acked:Object.keys(S.acked || {}),
    quests:S.quests || [], proposals:S.proposals || [], lastVote:S.lastVote || null, lastQuest:S.lastQuest || null,
    lady:S.lady || null, event:S.event || null, winner:S.winner || null, reason:S.reason || null, target:S.target || null,
    assassin:(S.phase === 'assassin' || S.phase === 'over') ? S.order.find(p => S.roles[p] === 'assassin') : null,
    roles:S.phase === 'over' ? S.roles : null,
  };
}
function privFor(S, pid){
  if (!S.roles || !S.roles[pid]) return null;
  const r = S.roles[pid], sees = [];
  for (const p of S.order){
    if (p === pid) continue; const q = S.roles[p];
    if (r === 'merlin'){ if (SIDE[q] === 'evil' && q !== 'mordred') sees.push({pid:p, tag:'evil'}); }
    else if (r === 'percival'){ if (q === 'merlin' || q === 'morgana') sees.push({pid:p, tag:'merlinq'}); }
    else if (SIDE[r] === 'evil' && r !== 'oberon'){ if (SIDE[q] === 'evil' && q !== 'oberon') sees.push({pid:p, tag:'evil'}); }
  }
  return {gid:S.gid, role:r, sees, lady:(S.ladySeen || {})[pid] || []};
}
function publishState(){ if (!H || !T) return; T.pub(P + 'state', pubState(H.S), true); }
async function publishPriv(pid){
  if (!H || !T || pid === me.pid) return;
  const S = H.S, info = privFor(S, pid); if (!info) return;
  try {
    if (!H.keys[pid]) H.keys[pid] = await aesKey(H.privKey, S.players[pid].pub);
    T.pub(P + 'priv/' + pid, await enc(H.keys[pid], info), true);
  } catch {}
}
function publishAllPriv(){ if (H && H.S.roles) H.S.order.forEach(publishPriv); }
function commit(privTo){
  const S = H.S; S.v++;
  persistHost(); publishState();
  if (privTo === 'all') publishAllPriv(); else if (privTo) publishPriv(privTo);
  const prevV = V;
  V = pubState(S); PRIV = privFor(S, me.pid);
  onNewView(prevV, V);
  if (selStep !== V.step){ sel = new Set(); selStep = V.step; }
  render();
}
async function hostOnUp(m){
  const S = H.S; if (!m || !m.pid) return;
  if (m.t === 'join'){
    let name = String(m.name || '').trim().slice(0, 14) || '?';
    if (badName(name)) name = (lang === 'zh' ? '玩家' : 'Player ') + (S.order.includes(m.pid) ? S.order.indexOf(m.pid) + 1 : S.order.length + 1);
    const p = S.players[m.pid];
    if (!p){
      if (S.phase !== 'lobby' || S.order.length >= 10 || !m.pub || !m.pub.x) { publishState(); return; }
      S.players[m.pid] = {name, pub:m.pub}; S.order.push(m.pid); cleanNames(S); commit(); return;
    }
    if (S.phase === 'lobby' && (p.name !== name || (m.pub && p.pub.x !== m.pub.x))){
      p.name = name; if (m.pub && m.pub.x !== p.pub.x){ p.pub = m.pub; delete H.keys[m.pid]; } cleanNames(S); commit(); return;
    }
    publishState(); publishPriv(m.pid); return;
  }
  if (m.e && S.players[m.pid]){
    try {
      if (!H.keys[m.pid]) H.keys[m.pid] = await aesKey(H.privKey, S.players[m.pid].pub);
      hostAct(m.pid, await dec(H.keys[m.pid], m.e));
    } catch {}
  }
}
function buildRoles(n, cfg){
  const e = EVILN[n]; if (!e) return null;
  const good = ['merlin']; if (cfg.percival) good.push('percival'); while (good.length < n - e) good.push('servant');
  const evil = ['assassin']; for (const r of ['morgana','mordred','oberon']) if (cfg[r]) evil.push(r);
  if (evil.length > e) return null; while (evil.length < e) evil.push('minion');
  return [...good, ...evil];
}
function cleanNames(S){
  let changed = false; const seen = {};
  S.order.forEach((p, i) => {
    let n = S.players[p].name;
    if (badName(n)){ n = (lang === 'zh' ? '玩家' : 'Player ') + (i + 1); }
    let base = n, k = 2; while (seen[n.toLowerCase()]) n = base.slice(0, 11) + ' ' + (k++);
    seen[n.toLowerCase()] = 1;
    if (n !== S.players[p].name){ S.players[p].name = n; changed = true; }
  });
  return changed;
}
function hostStart(){
  const S = H.S, n = S.order.length, roles = buildRoles(n, S.cfg); if (!roles) return;
  shuffle(roles); S.roles = {}; S.order.forEach((p, i) => S.roles[p] = roles[i]);
  Object.assign(S, {n, gid:rid(6), phase:'night', acked:{}, leaderIdx:(S.nextFirst ?? 0) % n, questIdx:0, rejects:0, team:[], votes:{}, cards:{},
    quests:[], proposals:[], lastVote:null, lastQuest:null, event:null, winner:null, reason:null, target:null, ladySeen:{}});
  S.nextFirst = (S.leaderIdx + 1) % n;
  S.lady = S.cfg.lady ? {holder:S.order[(S.leaderIdx - 1 + n) % n], used:[S.order[(S.leaderIdx - 1 + n) % n]], log:[]} : null;
  S.step++; commit('all');
}
function hostLobbyAct(a){
  const S = H.S;
  if (a.t === 'cfg' && S.phase === 'lobby'){ S.cfg[a.k] = !S.cfg[a.k]; commit(); }
  if (a.t === 'move' && S.phase === 'lobby'){ const i = S.order.indexOf(a.pid), j = i + a.d; if (i < 0 || j < 0 || j >= S.order.length) return; [S.order[i], S.order[j]] = [S.order[j], S.order[i]]; S.nextFirst = 0; commit(); }
  if (a.t === 'kick' && S.phase === 'lobby' && a.pid !== S.host){ S.order = S.order.filter(p => p !== a.pid); delete S.players[a.pid]; commit(); }
  if (a.t === 'start' && S.phase === 'lobby') hostStart();
  if (a.t === 'skipNight' && S.phase === 'night'){ S.phase = 'propose'; S.step++; commit(); }
  if (a.t === 'again' && S.phase !== 'lobby') hostStart();
  if (a.t === 'lobby' && S.phase !== 'lobby'){ S.phase = 'lobby'; S.roles = null; S.gid = null; S.step++; commit(); }
}
function nextLeader(){ const S = H.S; S.leaderIdx = (S.leaderIdx + 1) % S.n; S.team = []; S.votes = {}; S.phase = 'propose'; S.step++; }
function endGame(w, r){ const S = H.S; S.winner = w; S.reason = r; S.phase = 'over'; S.step++; }
function hostAct(pid, a){
  const S = H.S; if (!S.players[pid] || !a || a.step !== S.step) return;
  const n = S.n, leader = S.order[S.leaderIdx];
  let privTo = null;
  switch (a.t){
    case 'ack':
      if (S.phase !== 'night' || S.acked[pid]) return;
      S.acked[pid] = 1; if (S.order.every(p => S.acked[p])){ S.phase = 'propose'; S.step++; }
      break;
    case 'propose': {
      if (S.phase !== 'propose' || pid !== leader || !Array.isArray(a.team)) return;
      const team = [...new Set(a.team)].filter(p => S.players[p]);
      if (team.length !== TEAM[n][S.questIdx]) return;
      S.team = team; S.votes = {}; S.phase = 'vote'; S.step++; break;
    }
    case 'vote': {
      if (S.phase !== 'vote') return;
      S.votes[pid] = !!a.v;
      if (S.order.every(p => p in S.votes)){
        const yes = S.order.filter(p => S.votes[p]).length, ok = yes * 2 > n;
        const rec = {q:S.questIdx, leader, team:S.team, votes:{...S.votes}, ok, no:S.proposals.filter(x => x.q === S.questIdx).length + 1};
        S.proposals.push(rec); S.lastVote = rec; S.event = {k:'vote', ...rec};
        if (ok){ S.rejects = 0; S.cards = {}; S.phase = 'quest'; S.step++; }
        else { S.rejects++; if (S.rejects >= 5) endGame('evil', 'five_rejects'); else nextLeader(); }
      }
      break;
    }
    case 'quest': {
      if (S.phase !== 'quest' || !S.team.includes(pid) || pid in S.cards) return;
      S.cards[pid] = SIDE[S.roles[pid]] === 'good' ? true : !!a.ok;
      if (S.team.every(p => p in S.cards)){
        const fails = S.team.filter(p => !S.cards[p]).length, need2 = n >= 7 && S.questIdx === 3;
        const success = fails < (need2 ? 2 : 1);
        S.quests.push({team:S.team, fails, success, need2}); S.lastQuest = {q:S.questIdx, fails, success}; S.event = {k:'quest', q:S.questIdx, fails, success}; S.questIdx++; S.cards = {};
        const ns = S.quests.filter(q => q.success).length, nf = S.quests.length - ns;
        if (nf >= 3) endGame('evil', 'three_fails');
        else if (ns >= 3){ S.phase = 'assassin'; S.step++; }
        else if (S.lady && [2,3,4].includes(S.quests.length)){ S.phase = 'lady'; S.step++; }
        else nextLeader();
      }
      break;
    }
    case 'lady': {
      if (S.phase !== 'lady' || pid !== S.lady.holder || a.target === pid || !S.players[a.target] || S.lady.used.includes(a.target)) return;
      (S.ladySeen[pid] = S.ladySeen[pid] || []).push({pid:a.target, side:SIDE[S.roles[a.target]]});
      S.lady.log.push({from:pid, to:a.target}); S.event = {k:'lady', from:pid, to:a.target}; S.lady.used.push(a.target); S.lady.holder = a.target;
      privTo = pid; nextLeader(); break;
    }
    case 'assassinate': {
      if (S.phase !== 'assassin' || S.roles[pid] !== 'assassin' || !S.players[a.target] || a.target === pid) return;
      S.target = a.target;
      if (S.roles[a.target] === 'merlin') endGame('evil', 'merlin_found'); else endGame('good', 'merlin_safe');
      break;
    }
    default: return;
  }
  commit(privTo);
}

/* ---------- wake lock ---------- */
let wl = null;
async function wake(){ try { if ('wakeLock' in navigator && !wl && document.visibilityState === 'visible'){ wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => wl = null); } } catch {} }
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible'){ wake(); if (H) publishState(); } });

/* ---------- rendering ---------- */
const nm = pid => { if (!V || !V.players[pid]) return '?'; const n = V.players[pid].name; return badName(n) ? (lang === 'zh' ? '玩家' : 'Player ') + (V.order.indexOf(pid) + 1) : n; };
const seatNo = pid => V.order.indexOf(pid) + 1;
const snm = pid => (lang === 'zh' ? seatNo(pid) + '号 ' : '#' + seatNo(pid) + ' ') + nm(pid);
const bySeat = arr => [...arr].sort((a, b) => V.order.indexOf(a) - V.order.indexOf(b));
const ICON = {
  crown:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 18h18l-1.5-10-4.5 4-3-7-3 7-4.5-4z" fill="currentColor"/></svg>',
  shield:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="currentColor"/></svg>',
  lady:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c3 5 6 8.5 6 12a6 6 0 0 1-12 0c0-3.5 3-7 6-12z" fill="currentColor"/></svg>',
  dagger:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 2l1 9-3 3-3-3 1-9 2-1zM6 13h12v2H6zm5 2h2v7h-2z" fill="currentColor"/></svg>',
};

function render(){
  const app = $('#app'); if (!app) return;
  document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
  let html;
  if (!V) html = viewHome();
  else if (V.phase === 'lobby') html = viewLobby();
  else html = viewGame();
  if (sheet) html += viewSheet();
  if (flash) html += `<div class="toast" role="status">${esc(flash)}</div>`;
  const focusId = document.activeElement && document.activeElement.id;
  const caret = document.activeElement && document.activeElement.selectionStart;
  const wasOpen = !!document.querySelector('#rolecard.open');
  app.innerHTML = html;
  if (wasOpen) showRole();
  if (focusId){ const el = document.getElementById(focusId); if (el){ el.focus(); try { el.setSelectionRange(caret, caret); } catch {} } }
  if (V && V.phase === 'lobby') drawQR();
}

function topbar(){
  const c = conn === 'ok' ? '' : `<div class="conn-warn">${t('offline')}</div>`;
  return `<header class="top">
    <div class="brand">${t('title')}</div>
    ${code ? `<div class="code">${t('room')} <b>${esc(code)}</b></div>` : ''}
    ${V && V.phase !== 'lobby' ? `<button class="lang snd" data-act="sheet" data-s="menu" aria-label="${t('menu')}">☰</button>` : ''}
    <button class="lang snd" data-act="mute" aria-label="${t('sound')}">${SFX.muted ? '🔇' : '🔊'}</button>
    <button class="lang" data-act="lang" aria-label="Language">${lang === 'zh' ? 'EN' : '中'}</button>
  </header>${V ? c : ''}`;
}

function viewHome(){
  const pre = params.get('r') || '';
  return `${topbar()}<main class="home">
    <div class="fan" aria-hidden="true">${['morgana','assassin','merlin','percival','servant'].map((r, i) => `<div class="fc" style="--i:${i - 2}">${PORTRAIT(r)}</div>`).join('')}</div>
    <h1>${t('title')}</h1><p class="sub">${t('subtitle')}</p>
    <label class="field"><span>${t('yourName')}</span><input id="name" maxlength="14" autocomplete="nickname" placeholder="${t('namePh')}" value="${esc(me.name)}"></label>
    ${pre ? '' : `<button class="btn gold" data-act="create" ${busy ? 'disabled' : ''}>${busy ? t('connecting') : t('create')}</button><div class="or">${t('or')}</div>`}
    <div class="joinrow"><input id="code" placeholder="${t('codePh')}" value="${esc(pre)}" autocapitalize="characters" maxlength="7"><button class="btn ${pre ? 'gold' : ''}" data-act="join" ${busy ? 'disabled' : ''}>${busy && pre ? t('connecting') : t('join')}</button></div>
  </main>`;
}
function roundTableArt(){
  let s = '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="34" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="60" cy="60" r="26" fill="none" stroke="currentColor" stroke-width=".8" opacity=".6"/>';
  for (let i = 0; i < 7; i++){ const a = (i / 7) * Math.PI * 2 - Math.PI / 2; s += `<circle cx="${60 + Math.cos(a) * 48}" cy="${60 + Math.sin(a) * 48}" r="6" fill="currentColor" opacity="${i === 0 ? 1 : .55}"/>`; }
  return s + '<path d="M60 44v32M52 52h16" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>';
}

function composition(n){
  const roles = buildRoles(Math.max(5, Math.min(10, n)), V.cfg); if (!roles) return null;
  const cnt = side => { const m = {}; roles.filter(r => SIDE[r] === side).forEach(r => m[r] = (m[r] || 0) + 1); return Object.entries(m).map(([r, k]) => t(r) + (k > 1 ? '×' + k : '')).join('、'); };
  return {good:cnt('good'), evil:cnt('evil'), g:roles.filter(r => SIDE[r] === 'good').length, e:roles.filter(r => SIDE[r] === 'evil').length};
}
function viewLobby(){
  const isHost = !!H, n = V.order.length, link = inviteLink();
  const comp = composition(n);
  const players = V.order.map((p, i) => `<li class="${p === me.pid ? 'me' : ''}"><span class="no">${i + 1}</span><span class="pn">${esc(nm(p))}${p === me.pid ? ` <em>(${t('you')})</em>` : ''}${p === V.host ? ` <em class="h">${t('hostTag')}</em>` : ''}</span>
    ${isHost ? `<span class="ctl"><button data-act="move" data-pid="${p}" data-d="-1" aria-label="${t('up')}" ${i === 0 ? 'disabled' : ''}>↑</button><button data-act="move" data-pid="${p}" data-d="1" aria-label="${t('down')}" ${i === n - 1 ? 'disabled' : ''}>↓</button>${p !== V.host ? `<button data-act="kick" data-pid="${p}" aria-label="${t('kick')}">✕</button>` : ''}</span>` : ''}</li>`).join('');
  const toggles = ['percival','morgana','mordred','oberon','lady'].map(k => `<label class="tog ${isHost ? '' : 'ro'}"><input type="checkbox" data-act="cfg" data-k="${k}" ${V.cfg[k] ? 'checked' : ''} ${isHost ? '' : 'disabled'}><span>${t(k)}</span></label>`).join('');
  let startNote = '';
  if (n < 5) startNote = t('needPlayers', 5 - n); else if (!comp) startNote = t('tooManyEvil');
  return `${topbar()}<main class="lobby">
    <section class="invite">
      <div id="qr" class="qr" aria-label="QR"></div>
      <div class="inv-txt"><div class="bigcode">${esc(code)}</div><p>${t('shareHint')}</p><button class="btn small" data-act="copy" data-link="${esc(link)}">${t('copyLink')}</button></div>
    </section>
    <section><h2>${t('players')} <span class="count">${n}/10</span></h2><ol class="plist">${players}</ol>${isHost ? `<p class="hint">${t('seatHint')}</p>` : ''}</section>
    <section><h2>${t('roles')}</h2><div class="toggles">${toggles}</div>
      ${comp ? `<div class="comp"><div><span class="dot good"></span>${t('good')} ${comp.g}：${comp.good}</div><div><span class="dot evil"></span>${t('evil')} ${comp.e}：${comp.evil}</div></div>
      <div class="castrow">${buildRoles(Math.max(5, Math.min(10, n)), V.cfg).filter((r, i, a) => a.indexOf(r) === i).map(r => `<figure>${PORTRAIT(r)}<figcaption>${t(r)}</figcaption></figure>`).join('')}</div>` : ''}
      ${V.cfg.lady ? `<p class="hint">${t('ladyDesc')}</p>` : ''}
    </section>
    ${isHost ? `<button class="btn gold wide" data-act="start" ${startNote ? 'disabled' : ''}>${t('start')}</button>` : `<p class="wait">${t('waitHost')}</p>`}
    ${startNote ? `<p class="note">${startNote}</p>` : ''}
    <button class="btn ghost wide" data-act="leave">${t('leave')}</button>
  </main>`;
}
function inviteLink(){ return location.origin + location.pathname + '?r=' + code + (LOCAL ? '&t=local' : ''); }
function drawQR(){
  const el = $('#qr'); if (!el || typeof qrcode === 'undefined') return;
  try { const q = qrcode(0, 'M'); q.addData(inviteLink()); q.make(); el.innerHTML = q.createSvgTag({cellSize:4, margin:2, scalable:true}); } catch {}
}

function tracks(){
  const n = V.n, sizes = TEAM[n];
  const q = sizes.map((s, i) => {
    const r = V.quests[i]; const cls = r ? (r.success ? 'ok' : 'bad') : (i === V.questIdx && V.phase !== 'over' ? 'cur' : '');
    return `<div class="quest ${cls}" title="${t('quest', i + 1)}"><span class="qs">${r ? (r.success ? '✓' : '✕') : s}</span>${n >= 7 && i === 3 ? '<span class="q2">2</span>' : ''}</div>`;
  }).join('');
  const rj = [0,1,2,3,4].map(i => `<span class="rj ${i < V.rejects ? 'on' : ''}"></span>`).join('');
  return `<section class="tracks"><div class="quests">${q}</div><div class="rjrow" aria-label="${t('rejectTrack')}">${rj}<span class="rjl">${t('rejectTrack')} ${V.rejects}/5</span></div></section>`;
}

function selectable(){
  if (V.phase === 'propose' && V.leader === me.pid) return p => true;
  if (V.phase === 'lady' && V.lady && V.lady.holder === me.pid) return p => p !== me.pid && !V.lady.used.includes(p);
  if (V.phase === 'assassin' && V.assassin === me.pid) return p => p !== me.pid;
  return null;
}
function table(){
  const n = V.order.length, can = selectable();
  const showVote = V.event && V.event.k === 'vote' && V.phase !== 'vote' && V.phase !== 'night' && V.phase !== 'over';
  const seats = V.order.map((p, i) => {
    const a = -Math.PI / 2 + (i / n) * Math.PI * 2;
    const x = 50 + Math.cos(a) * 41, y = 50 + Math.sin(a) * 41;
    const onTeam = (V.phase === 'vote' || V.phase === 'quest') ? V.team.includes(p) : sel.has(p);
    const cls = ['seat', p === me.pid ? 'me' : '', p === V.leader && V.phase !== 'over' ? 'lead' : '', onTeam ? 'team' : '', can ? (can(p) ? 'pick' : 'nopick') : '', p === V.target ? 'hit' : ''].join(' ');
    let badges = '';
    if (p === V.leader && V.phase !== 'over') badges += `<i class="b crown">${ICON.crown}</i>`;
    if (onTeam) badges += `<i class="b shield">${ICON.shield}</i>`;
    if (V.lady && V.lady.holder === p && V.phase !== 'over') badges += `<i class="b lady">${ICON.lady}</i>`;
    if (p === V.assassin && V.phase === 'assassin') badges += `<i class="b dag">${ICON.dagger}</i>`;
    let status = '';
    if (V.phase === 'night') status = V.acked.includes(p) ? '<span class="st ok">✓</span>' : '<span class="st wait">…</span>';
    if (V.phase === 'vote') status = V.voted.includes(p) ? '<span class="st ok">✓</span>' : '<span class="st wait">…</span>';
    if (V.phase === 'quest' && V.team.includes(p)) status = V.played.includes(p) ? '<span class="st ok">✓</span>' : '<span class="st wait">…</span>';
    if (showVote) status = V.event.votes[p] ? '<span class="st yes">✓</span>' : '<span class="st no">✕</span>';
    const role = V.roles ? `<span class="role ${SIDE[V.roles[p]]}">${t(V.roles[p])}</span>` : '';
    const tag = can && can(p) ? 'button' : 'div';
    return `<${tag} class="${cls}" style="left:${x}%;top:${y}%" data-pid="${p}" ${tag === 'button' ? `data-act="seat" aria-pressed="${sel.has(p)}"` : ''}>
      <span class="disc">${V.roles ? PORTRAIT(V.roles[p], 'sp') : `<span class="sn">${i + 1}</span>`}${badges}${status}</span><span class="nm">${esc(nm(p))}</span>${role}</${tag}>`;
  }).join('');
  return `<section class="table" style="--n:${n}"><div class="board"></div>${seats}<div class="center">${centerText()}</div></section>`;
}
function centerText(){
  const n = V.n, size = TEAM[n][Math.min(V.questIdx, 4)];
  switch (V.phase){
    case 'night': return `<b>${t('night')}</b><span>${V.acked.length}/${n}</span>`;
    case 'propose': return `<b>${t('quest', V.questIdx + 1)}</b><span>${t('needN', size)}${n >= 7 && V.questIdx === 3 ? ' · ' + t('twoFails') : ''}</span>`;
    case 'vote': return `<b>${t('voting')}</b><span>${V.voted.length}/${n}</span>`;
    case 'quest': return `<b>${t('quest', V.questIdx + 1)}</b><span>${V.played.length}/${V.team.length}</span>`;
    case 'lady': return `<b>${t('lady')}</b>`;
    case 'assassin': return `<b>${t('assTitle')}</b>`;
    case 'over': return `<b class="${V.winner}">${V.winner === 'good' ? t('goodWins') : t('evilWins')}</b>`;
  }
  return '';
}
function recap(){
  const ev = V.event; if (!ev || V.phase === 'vote' || V.phase === 'night') return '';
  if (ev.k === 'quest') return `<div class="recap ${ev.success ? 'ok' : 'bad'}"><b>${t('qResult', ev.q + 1, ev.success, ev.fails)}</b></div>`;
  if (ev.k === 'lady') return `<div class="recap"><b>${esc(t('ladyCheck', snm(ev.from), snm(ev.to)))}</b></div>`;
  if (ev.k === 'vote'){
    const yes = V.order.filter(p => ev.votes[p]).map(snm), no = V.order.filter(p => !ev.votes[p]).map(snm);
    return `<div class="recap ${ev.ok ? 'ok' : 'bad'}"><b>${t('quest', ev.q + 1)} · ${t('propN', ev.no)} · ${ev.ok ? t('passed') : t('rejected')}</b><span class="yes">✓ ${esc(yes.join('、') || '—')}</span><span class="no">✕ ${esc(no.join('、') || '—')}</span></div>`;
  }
  return '';
}
function waitingList(list){ return list.length ? `<p class="waitlist">${t('waitingFor')}${esc(list.map(snm).join('、'))}</p>` : ''; }
function panel(){
  const n = V.n, size = TEAM[n][Math.min(V.questIdx, 4)];
  let h = recap();
  switch (V.phase){
    case 'night': {
      const done = V.acked.includes(me.pid);
      h += `<p class="lead">${t('nightTip')}</p>`;
      h += done ? `<p class="muted">${t('readied')}</p>` : `<button class="btn gold wide" data-act="ack" ${PRIV ? '' : 'disabled'}>${t('ready')}</button>`;
      h += waitingList(V.order.filter(p => !V.acked.includes(p)));
      if (H) h += `<button class="btn ghost small" data-act="skipNight">${t('skipWait')}</button>`;
      break;
    }
    case 'propose':
      if (V.leader === me.pid){
        h += `<p class="lead"><b>${t('youLeader')}</b> · ${t('pickTeam', sel.size, size)}</p><button class="btn gold wide" data-act="propose" ${sel.size === size ? '' : 'disabled'}>${t('submitTeam')}</button>`;
      } else h += `<p class="lead">${esc(t('leaderPicking', nm(V.leader)))}</p>`;
      break;
    case 'vote': {
      const mine = pending && pending.a.t === 'vote' && pending.step === V.step ? pending.a.v : (H && H.S.votes[me.pid] !== undefined ? H.S.votes[me.pid] : undefined);
      h += `<p class="team">${t('teamIs')}${esc(bySeat(V.team).map(snm).join('、'))}</p><p class="lead">${t('voteQ')}</p>
        <div class="two"><button class="btn yes ${mine === true ? 'chosen' : ''}" data-act="vote" data-v="1">${t('approve')}</button><button class="btn no ${mine === false ? 'chosen' : ''}" data-act="vote" data-v="0">${t('reject')}</button></div>`;
      if (V.voted.includes(me.pid)) h += `<p class="muted">${t('voted')}</p>`;
      h += waitingList(V.order.filter(p => !V.voted.includes(p)));
      break;
    }
    case 'quest':
      h += `<p class="team">${t('teamIs')}${esc(bySeat(V.team).map(snm).join('、'))}</p>`;
      if (V.team.includes(me.pid) && !V.played.includes(me.pid) && !(pending && pending.a.t === 'quest' && pending.step === V.step)){
        h += `<p class="lead">${t('onQuest')}</p><div class="two"><button class="btn card ok" data-act="quest" data-ok="1">${t('success')}</button><button class="btn card bad" data-act="quest" data-ok="0">${t('fail')}</button></div>`;
      } else if (V.team.includes(me.pid)) h += `<p class="lead">${t('played')}</p>`;
      else h += `<p class="lead">${t('questing')}</p>`;
      h += waitingList(V.team.filter(p => !V.played.includes(p)));
      break;
    case 'lady':
      if (V.lady.holder === me.pid) h += `<p class="lead">${t('ladyPick')}</p><button class="btn gold wide" data-act="lady" ${sel.size === 1 ? '' : 'disabled'}>${t('inspect')}</button>`;
      else h += `<p class="lead">${esc(t('ladyWait', nm(V.lady.holder)))}</p>`;
      break;
    case 'assassin': {
      const mySide = PRIV ? SIDE[PRIV.role] : null;
      if (V.assassin === me.pid) h += `<p class="lead">${t('assPick')}</p><button class="btn evilbtn wide" data-act="assassinate" ${sel.size === 1 ? '' : 'disabled'}>${t('assassinate')}</button>`;
      else if (mySide === 'evil') h += `<p class="lead">${esc(t('assWaitEvil', nm(V.assassin)))}</p>`;
      else h += `<p class="lead">${esc(t('assWaitGood', nm(V.assassin)))}</p>`;
      break;
    }
    case 'over':
      h += `<div class="verdict ${V.winner}"><b>${V.winner === 'good' ? t('goodWins') : t('evilWins')}</b><span>${esc(t('r_' + V.reason, nm(V.target)))}</span></div>`;
      if (H) h += `<div class="two"><button class="btn gold" data-act="again">${t('again')}</button><button class="btn ghost" data-act="toLobby">${t('backLobby')}</button></div>`;
      break;
  }
  return `<section class="panel">${h}</section>`;
}
function viewGame(){
  const ladyCount = PRIV ? PRIV.lady.length : 0;
  const dot = ladyCount > seenLady ? '<span class="pip"></span>' : '';
  const rbar = `<div class="reacts">${REACTS.map(e => `<button data-act="react" data-e="${e}" aria-label="${e}">${e}</button>`).join('')}</div>`;
  return `${topbar()}<main class="game">${tracks()}${table()}${rbar}${panel()}</main>
  <nav class="dock">
    <button data-act="sheet" data-s="role" class="primary">${t('myRole')}${dot}</button>
    <button data-act="sheet" data-s="log">${t('log')}</button>
    <button data-act="sheet" data-s="rules">${t('rules')}</button>
  </nav>`;
}
function viewSheet(){
  let body = '';
  if (sheet === 'role'){
    if (!PRIV) body = `<p class="muted">${t('connecting')}</p>`;
    else {
      seenLady = PRIV.lady.length;
      const r = PRIV.role, side = SIDE[r];
      const sees = PRIV.sees.length ? `<ul class="sees">${PRIV.sees.map(s => `<li><span class="sn">${seatNo(s.pid)}</span>${esc(nm(s.pid))}<em class="${s.tag === 'evil' ? 'evil' : 'q'}">${s.tag === 'evil' ? t('seeEvil') : t('seeMerlinQ')}</em></li>`).join('')}</ul>` : `<p class="muted">${t('seeNone')}</p>`;
      const lady = PRIV.lady.length ? `<h4>${t('ladyResults')}</h4><ul class="sees">${PRIV.lady.map(l => `<li><span class="sn">${seatNo(l.pid)}</span>${esc(nm(l.pid))}<em class="${l.side}">${l.side === 'good' ? t('isGood') : t('isEvil')}</em></li>`).join('')}</ul>` : '';
      body = `<div class="rolecard ${side}" id="rolecard" tabindex="0">
        <div class="cover"><span class="eye">${ICON.shield}</span><b>${t('holdReveal')}</b><small>${t('holdHint')}</small></div>
        <div class="face"><div class="rhead">${PORTRAIT(r, 'big')}<div><div class="rside">${side === 'good' ? t('good') : t('evil')}</div><div class="rname">${t(r)}</div></div></div><p class="rdesc">${t('d_' + r)}</p>
        <h4>${t('youSee')}</h4>${sees}${lady}</div></div>`;
    }
  } else if (sheet === 'log'){
    const items = [];
    for (let q = 0; q <= Math.min(V.questIdx, 4); q++){
      const props = V.proposals.filter(x => x.q === q); const res = V.quests[q];
      if (!props.length && !res) continue;
      items.push(`<div class="lq"><h4>${t('quest', q + 1)}${res ? ` <span class="${res.success ? 'ok' : 'bad'}">${res.success ? t('success') : t('fail')} · ${res.fails}✕</span>` : ''}</h4>` +
        props.map(pr => `<div class="lp ${pr.ok ? 'ok' : 'bad'}"><div><b>${t('propN', pr.no)}</b> · ${t('leaderLbl')} ${esc(snm(pr.leader))} · ${pr.ok ? t('passed') : t('rejected')}</div>
          <div class="lt">${t('teamIs')}${esc(bySeat(pr.team).map(snm).join('、'))}</div>
          <div class="lv"><span class="yes">✓ ${esc(V.order.filter(p => pr.votes[p]).map(snm).join('、') || '—')}</span><span class="no">✕ ${esc(V.order.filter(p => !pr.votes[p]).map(snm).join('、') || '—')}</span></div></div>`).join('') + '</div>');
    }
    if (V.lady && V.lady.log.length) items.push(`<div class="lq"><h4>${t('lady')}</h4>${V.lady.log.map(l => `<div class="lp">${esc(t('ladyCheck', snm(l.from), snm(l.to)))}</div>`).join('')}</div>`);
    body = items.length ? items.join('') : `<p class="muted">${t('noLog')}</p>`;
  } else if (sheet === 'menu'){
    body = `<div class="menu">${H ? `<button class="mi" data-act="restart"><b>${t('restart')}</b><span>${t('restartSub')}</span></button>
      <button class="mi" data-act="toLobbyAny"><b>${t('toLobbyM')}</b><span>${t('toLobbySub')}</span></button>` : `<p class="muted">${t('hostOnly')}</p>`}
      <button class="mi danger" data-act="leave"><b>${t('leaveM')}</b></button></div>`;
  } else body = `<div class="rules">${t('rulesBody')}</div>`;
  const title = sheet === 'role' ? t('myRole') : sheet === 'log' ? t('log') : sheet === 'menu' ? t('menu') : t('rules');
  return `<div class="scrim" data-act="close"></div><aside class="sheet" role="dialog" aria-label="${title}"><header><h3>${title}</h3><button data-act="close" aria-label="close">✕</button></header><div class="sbody">${body}</div></aside>`;
}

/* ---------- events ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const act = el.dataset.act;
  wake(); SFX.unlock();
  if (act === 'seat' || act === 'vote' || act === 'ack') SFX.tap();
  switch (act){
    case 'mute': SFX.toggle(); render(); break;
    case 'react': sendReact(el.dataset.e); break;
    case 'lang': lang = lang === 'zh' ? 'en' : 'zh'; localStorage.setItem('avalon.lang', lang); render(); break;
    case 'create': me.name = ($('#name').value || '').trim().slice(0, 14); if (badName(me.name)){ me.name = ''; toast(t('badName')); return; } saveMe(); createRoom(); break;
    case 'join': {
      me.name = ($('#name').value || '').trim().slice(0, 14); saveMe();
      const c = ($('#code').value || '').trim().toUpperCase();
      if (!me.name){ toast(t('needName')); return; } if (badName(me.name)){ me.name = ''; toast(t('badName')); return; } if (!c) return;
      enterRoom(c); break;
    }
    case 'copy': navigator.clipboard && navigator.clipboard.writeText(el.dataset.link).then(() => toast(t('copied'))); break;
    case 'leave': sheet = null; leaveRoom(); break;
    case 'cfg': if (H){ e.preventDefault(); hostLobbyAct({t:'cfg', k:el.dataset.k}); } break;
    case 'move': hostLobbyAct({t:'move', pid:el.dataset.pid, d:+el.dataset.d}); break;
    case 'kick': hostLobbyAct({t:'kick', pid:el.dataset.pid}); break;
    case 'start': hostLobbyAct({t:'start'}); break;
    case 'skipNight': hostLobbyAct({t:'skipNight'}); break;
    case 'again': hostLobbyAct({t:'again'}); break;
    case 'toLobby': hostLobbyAct({t:'lobby'}); break;
    case 'restart': if (confirm(t('confirmRestart'))){ sheet = null; hostLobbyAct({t:'again'}); } break;
    case 'toLobbyAny': if (confirm(t('confirmLobby'))){ sheet = null; hostLobbyAct({t:'lobby'}); } break;
    case 'ack': send({t:'ack'}); render(); break;
    case 'seat': {
      const p = el.dataset.pid, can = selectable(); if (!can || !can(p)) return;
      if (V.phase === 'propose'){ const size = TEAM[V.n][V.questIdx]; if (sel.has(p)) sel.delete(p); else if (sel.size < size) sel.add(p); else { toast(t('pickTeam', sel.size, size)); return; } }
      else { sel = sel.has(p) ? new Set() : new Set([p]); }
      selStep = V.step; render(); break;
    }
    case 'propose': send({t:'propose', team:[...sel]}); break;
    case 'vote': { const v = el.dataset.v === '1'; send({t:'vote', v, changed:V.voted.includes(me.pid)}); render(); break; }
    case 'quest': {
      const ok = el.dataset.ok === '1';
      if (!ok && PRIV && SIDE[PRIV.role] === 'good'){ toast(t('goodOnlySuccess')); return; }
      send({t:'quest', ok}); render(); break;
    }
    case 'lady': send({t:'lady', target:[...sel][0]}); setTimeout(() => toast(t('ladyNew')), 400); break;
    case 'assassinate': send({t:'assassinate', target:[...sel][0]}); break;
    case 'sheet': sheet = el.dataset.s; render(); break;
    case 'close': sheet = null; hideRole(); render(); break;
  }
});
document.addEventListener('change', e => { if (e.target.id === 'name'){ me.name = e.target.value.trim().slice(0, 14); saveMe(); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Enter' && e.target.id === 'code') document.querySelector('[data-act="join"]').click();
  if (e.key === 'Escape' && sheet){ sheet = null; render(); }
});
function showRole(){ const c = $('#rolecard'); if (c) c.classList.add('open'); }
function hideRole(){ const c = $('#rolecard'); if (c) c.classList.remove('open'); }
document.addEventListener('pointerdown', e => { const c = e.target.closest('#rolecard'); if (c){ e.preventDefault(); try { c.setPointerCapture(e.pointerId); } catch {} showRole(); } });
['pointerup','pointercancel'].forEach(ev => document.addEventListener(ev, () => hideRole(), true));
document.addEventListener('contextmenu', e => { if (e.target.closest('#rolecard')) e.preventDefault(); });
document.addEventListener('keydown', e => { if (e.key === ' ' && document.activeElement && document.activeElement.id === 'rolecard'){ e.preventDefault(); showRole(); } });
document.addEventListener('keyup', e => { if (e.key === ' ') hideRole(); });

/* ---------- boot ---------- */
(async function boot(){
  me = await getMe();
  if (badName(me.name)){ me.name = ''; saveMe(); }
  render();
  const want = params.get('r') || store.get('room');
  if (want && me.name){ await enterRoom(want); }
  else if (want){ render(); }
})();
