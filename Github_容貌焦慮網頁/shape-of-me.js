/* ===== Shape of Me（網頁版） =====
   劇情、台詞、選項、角色表情與場景順序，全部取自原本的 Unity（Fungus）專案。
   以網頁原生技術播放，不需要 WebGL，任何瀏覽器都能玩。 */
(function () {
    const root = document.getElementById('shape-of-me');
    if (!root) return;

    const IMG = 'images/shape-of-me/';
    const BGS = ['cover', 'bg-mrt-1', 'bg-mrt-2', 'bg-dinner', 'bg-street', 'bg-home', 'home-1', 'home-2', 'home-3', 'home-4'];
    // 角色立繪：高度以原遊戲 720px 畫面為基準
    const POSES = {
        'lele-normal': 653, 'lele-happy': 653, 'lele-worried': 672, 'lele-sad': 657,
        'lele-awkward': 655, 'lele-surprised': 651, 'stranger-stare': 614, 'auntie-wave': 653
    };
    const NAMES = { lele: '樂樂', stranger: '路人', auntie: '鄰居阿姨' };

    // ---------- 劇本（依原 Fungus 流程圖） ----------
    const S = {
        Start: [
            ['bg', 'bg-mrt-1'],
            ['show', 'lele', 'normal'],
            ['say', 'lele', '呼！好險趕上了！'],
            ['say', 'lele', '太好了，這樣可以快點買晚餐了'],
            ['say', 'lele', '今天難得搭捷運下班，好累喔…'],
            ['hide', 'lele'],
            ['bg', 'bg-mrt-2'],
            ['wait', 1000],
            ['show', 'lele', 'happy'],
            ['say', 'lele', '啊！那裡剛好有一個位子！'],
            ['hide', 'lele'],
            ['say', 'lele', '不過...看起來好像有點擠'],
            ['menu', [['先坐下吧！', 'SitDown'], ['嗯...還是站著好了', 'Hesitate']]]
        ],
        SitDown: [
            ['show', 'stranger', 'stare'],
            ['say', 'stranger', '...'],
            ['hide', 'stranger'],
            ['show', 'lele', 'worried'],
            ['say', 'lele', '啊...她是在看我嗎？'],
            ['say', 'lele', '是不是覺得我太胖了？'],
            ['show', 'lele', 'sad'],
            ['say', 'lele', '早知道不坐下了'],
            ['say', 'lele', '真希望早點到站'],
            ['hide', 'lele'],
            ['goto', 'Dinner']
        ],
        Hesitate: [
            ['show', 'lele', 'worried'],
            ['say', 'lele', '果然還是不要坐比較好吧？'],
            ['say', 'lele', '因為我那麼胖...'],
            ['say', 'lele', '坐下來會擠到別人吧'],
            ['show', 'lele', 'sad'],
            ['say', 'lele', '站著好累，真希望快點到站'],
            ['hide', 'lele'],
            ['goto', 'Dinner']
        ],
        Dinner: [
            ['bg', 'bg-dinner'],
            ['caption', '抵達餐廳'],
            ['show', 'lele', 'normal'],
            ['say', 'lele', '終於到了'],
            ['say', 'lele', '要點什麼好呢？'],
            ['menu', [['仔細看菜單，選擇喜歡的餐點', 'Slow'], ['隨便點，趕快結束點餐', 'Quick']]]
        ],
        Quick: [
            ['show', 'lele', 'normal'],
            ['say', null, '還是隨便選個看起來健康的吧，這樣大家應該不會覺得我貪吃。'],
            ['say', null, '可是我真的不想再吃健康餐了……好膩喔'],
            ['say', null, '我明明應該想吃什麼就點什麼，為什麼總是要顧慮別人怎麼看我？'],
            ['say', null, '選這道好了，快一點點完就不會有人注意到我了'],
            ['hide', 'lele'],
            ['goto', 'Neighbor']
        ],
        Slow: [
            ['show', 'lele', 'normal'],
            ['say', 'lele', '難得特地搭車來吃，應該慢慢選一個我想吃的吧！'],
            ['say', 'lele', '這道菜看起來不錯，可是份量會不會太多？'],
            ['say', 'lele', '萬一被人看到我點這麼多，會不會覺得我吃太多？'],
            ['say', 'lele', '還是乾脆隨便點個沙拉？可是我今天真的不想吃沙拉……'],
            ['show', 'lele', 'sad'],
            ['say', 'lele', '啊啊，好煩惱～後面的人會不會覺得我很煩？'],
            ['hide', 'lele'],
            ['goto', 'Neighbor']
        ],
        Neighbor: [
            ['wait', 1000],
            ['show', 'auntie', 'wave'],
            ['say', 'auntie', '哎呀！'],
            ['say', 'auntie', '這不是樂樂嗎？你變瘦好多呀，都認不出來了！'],
            ['hide', 'auntie'],
            ['show', 'lele', 'normal'],
            ['say', 'lele', '阿姨您好，好久不見'],
            ['hide', 'lele'],
            ['show', 'auntie', 'wave'],
            ['say', 'auntie', '你自己一個人來吃呀？'],
            ['hide', 'auntie'],
            ['show', 'lele', 'normal'],
            ['say', 'lele', '我要外帶回去'],
            ['say', 'lele', '那我先離開了，阿姨再見'],
            ['dark', true],
            ['show', 'lele', 'awkward'],
            ['say', 'lele', '好奇怪，明明她之前都跟其他人一樣，笑我是一隻豬…'],
            ['say', 'lele', '為什麼現在態度差這麼多？'],
            ['say', 'lele', '讓人感覺不太舒服耶'],
            ['dark', false],
            ['hide', 'lele'],
            ['bg', 'bg-street'],
            ['wait', 1000],
            ['bg', 'bg-home'],
            ['caption', '抵達房間'],
            ['goto', 'Home']
        ],
        Home: [
            ['bg', 'home-1'],
            ['bg', 'home-2'],
            ['bg', 'home-3'],
            ['bg', 'home-4'],
            ['show', 'lele', 'surprised'],
            ['say', 'lele', '咦？？？', { punch: true }],
            ['say', 'lele', '啊！對欸！我已經瘦下來了'],
            ['show', 'lele', 'sad'],
            ['say', 'lele', '我怎麼還是一直被困在不好的回憶裡'],
            ['hide', 'lele'],
            ['bg', 'bg-home'],
            ['narrate', '突然樂樂意識到，即使外表改變了，\n內心的創傷卻並沒有完全消失。\n這些記憶深深影響著她，讓她無法完全擺脫過去。'],
            ['narrate', '樂樂深吸一口氣，對著鏡中的自己露出一個淡淡的微笑，\n帶著些許的複雜情感。'],
            ['show', 'lele', 'normal'],
            ['say', 'lele', '我該改變了，不只是外表……'],
            ['hide', 'lele'],
            ['wait', 1000],
            ['narrate', '雖然還未完全走出過去的陰影，但她開始意識到，\n真正的解放並不來自於外表的改變，而是內心的接納。'],
            ['end']
        ]
    };

    // ---------- 畫面元素 ----------
    const $ = sel => root.querySelector(sel);
    const bgWrap = $('.som__bgs'), charWrap = $('.som__chars');
    const dialog = $('.som__dialog'), nameEl = $('.som__name'), textEl = $('.som__text');
    const menuEl = $('.som__menu'), caption = $('.som__caption'), narration = $('.som__narration');
    const dark = $('.som__dark'), cover = $('.som__cover'), endEl = $('.som__end');
    const muteBtn = $('.som__mute');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FADE = reduce ? 0 : 1000;

    const bgs = {};
    BGS.forEach(name => {
        const img = document.createElement('img');
        img.src = IMG + name + '.webp';
        img.alt = '';
        img.decoding = 'async';
        if (name !== 'cover') img.loading = 'lazy';
        img.className = 'som__bg' + (name === 'cover' ? ' is-on' : '');
        bgWrap.appendChild(img);
        bgs[name] = img;
    });
    let currentBg = 'cover';

    const chars = {};
    Object.keys(NAMES).forEach(who => {
        const img = document.createElement('img');
        img.className = 'som__char';
        img.alt = '';
        img.dataset.who = who;
        charWrap.appendChild(img);
        chars[who] = img;
    });
    function preloadAll() {
        BGS.forEach(n => { if (bgs[n].loading === 'lazy') bgs[n].loading = 'eager'; });
        Object.keys(POSES).forEach(p => { const i = new Image(); i.src = IMG + p + '.webp'; });
    }

    // ---------- 聲音（原遊戲的打字聲與點擊聲） ----------
    let muted = false;
    try { muted = localStorage.getItem('som-muted') === '1'; } catch (_) {}
    let actx = null, buffers = {}, unlockEl = null;
    // 先下載音檔，等讀者按下 Start（瀏覽器允許播放聲音）時再解碼
    const rawAudio = {};
    ['MidVoice', 'Click2'].forEach(n => {
        rawAudio[n] = fetch(IMG + 'audio/' + n + '.m4a').then(r => r.arrayBuffer()).catch(() => null);
    });
    // iPhone 的靜音鍵會連網頁音效一起關掉：宣告這是「播放」用途，靜音模式也能聽到
    function iosPlayback() {
        try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (_) {}
        if (unlockEl) return;
        try {
            // 舊版 iOS：先播一小段無聲音訊，讓聲音走「播放」通道
            unlockEl = document.createElement('audio');
            unlockEl.setAttribute('x-webkit-airplay', 'deny');
            unlockEl.preload = 'auto';
            unlockEl.src = 'data:audio/wav;base64,UklGRkQDAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YSADAACAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgICAgA==';
            const pr = unlockEl.play();
            if (pr && pr.catch) pr.catch(() => {});
        } catch (_) {}
    }
    function initAudio() {
        iosPlayback();
        if (!actx && (window.AudioContext || window.webkitAudioContext)) {
            try {
                actx = new (window.AudioContext || window.webkitAudioContext)();
                Object.keys(rawAudio).forEach(n => {
                    rawAudio[n].then(b => b && new Promise((ok, no) => actx.decodeAudioData(b.slice(0), ok, no)))
                        .then(buf => { if (buf) buffers[n] = buf; }).catch(() => {});
                });
            } catch (_) { actx = null; }
        }
        wake();
    }
    // 手機切到背景或來電後，音訊會被暫停；每次點擊都喚醒一次
    function wake() {
        if (actx && actx.state !== 'running') { try { actx.resume(); } catch (_) {} }
    }
    function play(n, vol) {
        if (muted || !actx || !buffers[n]) return;
        try {
            const src = actx.createBufferSource(), g = actx.createGain();
            g.gain.value = vol; src.buffer = buffers[n];
            src.connect(g); g.connect(actx.destination); src.start(0);
        } catch (_) {}
    }
    function renderMute() {
        muteBtn.setAttribute('aria-pressed', String(muted));
        muteBtn.setAttribute('aria-label', muted ? '開啟音效' : '關閉音效');
        muteBtn.classList.toggle('is-muted', muted);
    }
    muteBtn.addEventListener('click', e => {
        e.stopPropagation();
        muted = !muted;
        try { localStorage.setItem('som-muted', muted ? '1' : '0'); } catch (_) {}
        renderMute();
    });
    renderMute();

    // ---------- 基本動作 ----------
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    let advance = null;            // 等待點擊時的 resolve
    let runId = 0;                 // 重新開始時讓舊的流程停下
    const alive = id => id === runId;

    function waitClick() { return new Promise(r => { advance = r; }); }
    function onAdvance(e) {
        wake();
        if (e && e.target.closest('button')) return;
        if (typing) { typing.finish(); return; }
        if (advance) { const r = advance; advance = null; r(); }
    }
    root.addEventListener('click', onAdvance);
    root.addEventListener('keydown', e => {
        if ((e.key === ' ' || e.key === 'Enter') && !e.target.closest('button')) { e.preventDefault(); onAdvance(); }
    });

    async function setBg(name) {
        if (name === currentBg) return;
        const next = bgs[name], prev = bgs[currentBg];
        next.style.zIndex = 2; prev.style.zIndex = 1;
        next.classList.add('is-on');
        currentBg = name;
        await sleep(FADE);
        Object.keys(bgs).forEach(n => { if (n !== name) bgs[n].classList.remove('is-on'); bgs[n].style.zIndex = ''; });
    }

    function show(who, pose) {
        const key = who === 'lele' ? 'lele-' + pose : who + '-' + pose;
        const img = chars[who];
        img.src = IMG + key + '.webp';
        img.style.setProperty('--h', (POSES[key] / 720 * 100).toFixed(2));
        Object.keys(chars).forEach(w => { if (w !== who) chars[w].classList.remove('is-on'); });
        img.classList.add('is-on');
        return sleep(reduce ? 0 : 250);
    }
    function hide(who) {
        chars[who].classList.remove('is-on');
        return sleep(reduce ? 0 : 250);
    }

    let typing = null;
    function typeText(text) {
        return new Promise(resolve => {
            let i = 0, timer = null;
            const done = () => { clearInterval(timer); textEl.textContent = text; typing = null; dialog.classList.add('is-ready'); resolve(); };
            typing = { finish: done };
            textEl.textContent = '';
            dialog.classList.remove('is-ready');
            if (reduce) { done(); return; }
            timer = setInterval(() => {
                i++;
                textEl.textContent = text.slice(0, i);
                if (i % 2 === 1 && !/\s|…|\.|，|。/.test(text[i - 1] || '')) play('MidVoice', 0.18);
                if (i >= text.length) done();
            }, 40);
        });
    }

    async function say(who, text, opt) {
        menuEl.classList.remove('is-on');
        nameEl.textContent = who ? NAMES[who] : '';
        dialog.classList.toggle('no-name', !who);
        dialog.classList.add('is-on');
        if (opt && opt.punch && !reduce) {
            root.classList.remove('is-punch'); void root.offsetWidth; root.classList.add('is-punch');
        }
        await typeText(text);
        await waitClick();
    }

    function menu(options) {
        dialog.classList.remove('is-on');
        menuEl.replaceChildren();
        return new Promise(resolve => {
            options.forEach(([label, target], i) => {
                const b = document.createElement('button');
                b.type = 'button';
                b.className = 'som__option';
                b.textContent = label;
                b.addEventListener('click', e => {
                    e.stopPropagation();
                    play('Click2', 0.5);
                    menuEl.classList.remove('is-on');
                    resolve(target);
                });
                menuEl.appendChild(b);
                if (i === 0) setTimeout(() => b.focus({ preventScroll: true }), 50);
            });
            menuEl.classList.add('is-on');
        });
    }

    async function showCaption(text) {
        caption.querySelector('p').textContent = text;
        caption.classList.add('is-on');
        await sleep(reduce ? 900 : 1600);
        caption.classList.remove('is-on');
        await sleep(reduce ? 0 : 500);
    }

    async function narrate(text) {
        dialog.classList.remove('is-on');
        const p = narration.querySelector('p');
        p.textContent = text;
        narration.classList.add('is-on');
        await sleep(reduce ? 0 : 700);
        await waitClick();
        play('Click2', 0.4);
        narration.classList.remove('is-on');
        await sleep(reduce ? 0 : 500);
    }

    // ---------- 執行劇本 ----------
    async function run(label, id) {
        let block = S[label];
        for (let i = 0; i < block.length; i++) {
            if (!alive(id)) return;
            const [op, a, b, c] = block[i];
            // 跟原遊戲一樣：台詞說完、接著不是對話時，對話框就收起來
            if (op !== 'say' && op !== 'show' && op !== 'hide') dialog.classList.remove('is-on');
            if (op === 'bg') await setBg(a);
            else if (op === 'show') await show(a, b);
            else if (op === 'hide') await hide(a);
            else if (op === 'say') await say(a, b, c);
            else if (op === 'wait') await sleep(reduce ? Math.min(a, 300) : a);
            else if (op === 'dark') { dark.classList.toggle('is-on', a); await sleep(reduce ? 0 : 400); }
            else if (op === 'caption') await showCaption(a);
            else if (op === 'narrate') await narrate(a);
            else if (op === 'menu') { const t = await menu(a); return run(t, id); }
            else if (op === 'goto') { dialog.classList.remove('is-on'); return run(a, id); }
            else if (op === 'end') { dialog.classList.remove('is-on'); endEl.classList.add('is-on'); }
        }
    }

    function reset() {
        runId++;
        advance = null;
        if (typing) typing.finish();
        [dialog, menuEl, caption, narration, dark, endEl].forEach(el => el.classList.remove('is-on'));
        Object.values(chars).forEach(c => c.classList.remove('is-on'));
        Object.keys(bgs).forEach(n => bgs[n].classList.toggle('is-on', n === 'cover'));
        currentBg = 'cover';
    }

    function start() {
        initAudio();
        play('Click2', 0.5);
        preloadAll();
        reset();
        cover.classList.remove('is-on');
        root.classList.add('is-playing');
        root.focus({ preventScroll: true });
        run('Start', runId);
    }

    $('.som__start').addEventListener('click', e => { e.stopPropagation(); start(); });
    $('.som__again').addEventListener('click', e => { e.stopPropagation(); start(); });
    $('.som__read').addEventListener('click', e => {
        e.stopPropagation();
        const next = document.getElementById('main-container') || root.closest('section').nextElementSibling;
        if (next) next.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    });
})();
