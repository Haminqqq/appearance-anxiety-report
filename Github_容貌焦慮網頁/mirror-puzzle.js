// 開場互動：把六片鏡子碎片拖回鏡框裡（純網頁版，取代原本的 Godot 遊戲）
// 座標系統沿用原遊戲的 1600×812 畫面，位置與吸附目標都取自原遊戲場景。
(function () {
    const root = document.getElementById('mirror-puzzle');
    if (!root) return;

    const world = root.querySelector('.mp__world');
    const layer = root.querySelector('.mp__pieces');
    const hand = root.querySelector('.mp__hand');
    const thought = root.querySelector('.mp__thought');
    const skipBtn = root.querySelector('.mp__skip');

    const W = 1600, H = 812;
    const SCALE = 0.75;                       // 原遊戲：Area2D 1.5 × Sprite 0.5
    const coarse = window.matchMedia('(pointer: coarse)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const HIT = coarse ? 46 : 26;             // 碎片周圍可點範圍（遊戲單位）
    let snapDist = coarse ? 170 : 130;        // 吸附距離（遊戲單位）

    // id, 圖檔尺寸, 起始位置, 目標位置, 圖片相對位置, 拼好後的前後順序, 負面心聲
    const PIECES = [
        { id: 'F', w: 194, h: 273, start: [332, 284], target: [761, 316.5], off: [3, 4.5], z: 1, text: '我不喜歡自己在照片裡的模樣' },
        { id: 'D', w: 292, h: 374, start: [1232, 656], target: [624, 350.5], off: [0, 0], z: 2, text: '我為什麼不能像別人一樣完美？' },
        { id: 'A', w: 265, h: 380, start: [1244, 158], target: [762, 439.5], off: [0, 0], z: 3, text: '身邊的人都在做醫美，好羨慕' },
        { id: 'B', w: 316, h: 300, start: [386, 692], target: [921, 364.5], off: [0, 0], z: 4, text: '我是不是不該出現在這裡' },
        { id: 'C', w: 148, h: 135, start: [1010, 80], target: [1019, 361.5], off: [0, 0], z: 6, text: '我好害怕別人看到真實的自己' },
        { id: 'E', w: 241, h: 231, start: [350, 92], target: [902, 514.5], off: [0, 0], z: 5, text: '同學又在笑我的鼻子很大' }
    ];

    let scale = 1;
    let done = false;
    let snappedCount = 0;
    let interacted = false;
    let idleTimer = null, skipTimer = null, thoughtTimer = null;
    let demoTimers = [];
    const failCount = {};

    // ---------- 建立碎片 ----------
    PIECES.forEach(p => {
        p.dw = p.w * SCALE;
        p.dh = p.h * SCALE;
        p.pos = p.start.slice();
        p.snapped = false;

        const el = document.createElement('div');
        el.className = 'mp__piece';
        el.style.setProperty('--hit', HIT + 'px');
        el.dataset.id = p.id;
        const img = document.createElement('img');
        img.src = `images/mirror-puzzle/piece-${p.id.toLowerCase()}.webp`;
        img.alt = '';
        img.draggable = false;
        img.style.width = p.dw + 'px';
        img.style.height = p.dh + 'px';
        el.appendChild(img);
        layer.appendChild(el);
        p.el = el;

        // 正確位置的淡輪廓（卡關時才出現）
        const ghost = document.createElement('div');
        ghost.className = 'mp__ghost';
        const gimg = img.cloneNode();
        ghost.appendChild(gimg);
        ghost.style.transform = `translate(${p.target[0] + p.off[0] - p.dw / 2}px, ${p.target[1] + p.off[1] - p.dh / 2}px)`;
        layer.appendChild(ghost);
        p.ghost = ghost;

        render(p);
        el.addEventListener('pointerdown', e => onDown(e, p));
    });

    function render(p) {
        const x = p.pos[0] + p.off[0] - p.dw / 2 - HIT;
        const y = p.pos[1] + p.off[1] - p.dh / 2 - HIT;
        p.el.style.transform = `translate(${x}px, ${y}px)`;
    }

    // ---------- 依畫面寬度縮放 ----------
    function fit() {
        const w = root.getBoundingClientRect().width;
        scale = w / W || 1;
        root.style.setProperty('--s', scale);
    }
    fit();
    window.addEventListener('resize', fit);
    if (window.ResizeObserver) new ResizeObserver(fit).observe(root);

    // 目前看得到的遊戲範圍（手機直向放大時左右會被裁掉）
    function visibleBounds() {
        const r = root.getBoundingClientRect();
        const left = Math.max(0, (0 - r.left) / scale);
        const right = Math.min(W, (window.innerWidth - r.left) / scale);
        return { left, right, top: 0, bottom: H };
    }

    // ---------- 依碎片實際形狀判斷點到哪一片 ----------
    const GRID = 4; // 透明度取樣格（世界座標 4px 一格）
    function buildMask(p) {
        try {
            const gw = Math.ceil(p.dw / GRID), gh = Math.ceil(p.dh / GRID);
            const c = document.createElement('canvas');
            c.width = gw; c.height = gh;
            const ctx = c.getContext('2d');
            ctx.drawImage(p.el.querySelector('img'), 0, 0, gw, gh);
            const d = ctx.getImageData(0, 0, gw, gh).data;
            const m = new Uint8Array(gw * gh);
            for (let i = 0; i < m.length; i++) m[i] = d[i * 4 + 3] > 60 ? 1 : 0;
            p.mask = { gw, gh, m };
        } catch (_) { p.mask = null; }
    }
    // 點到碎片圖案的距離（世界座標）；沒有遮罩時用方框距離
    function distTo(p, wx, wy) {
        const lx = wx - (p.pos[0] + p.off[0] - p.dw / 2), ly = wy - (p.pos[1] + p.off[1] - p.dh / 2);
        if (!p.mask) {
            const dx = Math.max(0, -lx, lx - p.dw), dy = Math.max(0, -ly, ly - p.dh);
            return Math.hypot(dx, dy);
        }
        const { gw, gh, m } = p.mask;
        const cx = Math.floor(lx / GRID), cy = Math.floor(ly / GRID), r = Math.ceil(HIT / GRID);
        let best = Infinity;
        for (let y = Math.max(0, cy - r); y <= Math.min(gh - 1, cy + r); y++) {
            for (let x = Math.max(0, cx - r); x <= Math.min(gw - 1, cx + r); x++) {
                if (!m[y * gw + x]) continue;
                const d = Math.hypot((x + 0.5) * GRID - lx, (y + 0.5) * GRID - ly);
                if (d < best) best = d;
            }
        }
        return best;
    }
    function pickPiece(wx, wy) {
        let best = null, bd = HIT + GRID;
        PIECES.forEach(p => {
            if (p.snapped) return;
            const d = distTo(p, wx, wy);
            if (d < bd || (d === bd && best && p.el.style.zIndex > best.el.style.zIndex)) { bd = d; best = p; }
        });
        return best;
    }

    function toWorld(e) {
        const r = root.getBoundingClientRect();
        return [(e.clientX - r.left) / scale, (e.clientY - r.top) / scale];
    }

    // ---------- 拖曳 ----------
    let drag = null;
    function onDown(e, p) {
        if (done || drag) return;
        const [wx, wy] = toWorld(e);
        // 碎片的觸控範圍是方框，彼此可能重疊：改選手指下（或最近）真正有圖案的那片
        p = pickPiece(wx, wy) || (p.snapped ? null : p);
        if (!p) return;
        e.preventDefault();
        userActed();
        drag = { p, dx: p.pos[0] - wx, dy: p.pos[1] - wy, id: e.pointerId };
        p.el.classList.remove('is-settling', 'is-help');
        p.el.classList.add('is-dragging');
        try { p.el.setPointerCapture(e.pointerId); } catch (_) {}
        p.el.addEventListener('pointermove', onMove);
        p.el.addEventListener('pointerup', onUp);
        p.el.addEventListener('pointercancel', onUp);
    }

    function onMove(e) {
        if (!drag || e.pointerId !== drag.id) return;
        e.preventDefault();
        const [wx, wy] = toWorld(e);
        const b = visibleBounds();
        const p = drag.p;
        p.pos[0] = Math.min(b.right - 30, Math.max(b.left + 30, wx + drag.dx));
        p.pos[1] = Math.min(b.bottom - 30, Math.max(b.top + 30, wy + drag.dy));
        render(p);
    }

    function onUp(e) {
        if (!drag || e.pointerId !== drag.id) return;
        const p = drag.p;
        drag = null;
        p.el.removeEventListener('pointermove', onMove);
        p.el.removeEventListener('pointerup', onUp);
        p.el.removeEventListener('pointercancel', onUp);
        p.el.classList.remove('is-dragging');

        const d = Math.hypot(p.pos[0] - p.target[0], p.pos[1] - p.target[1]);
        if (d < snapDist) {
            snap(p);
        } else {
            failCount[p.id] = (failCount[p.id] || 0) + 1;
            // 同一片放錯兩次，就提示它該放哪裡
            if (failCount[p.id] >= 2) showHelp(p);
        }
        resetIdle();
    }

    function snap(p) {
        p.snapped = true;
        p.pos = p.target.slice();
        p.el.classList.add('is-settling', 'is-snapped');
        p.el.classList.remove('is-help');
        p.el.style.zIndex = String(p.z);
        p.ghost.classList.remove('is-on');
        render(p);
        snappedCount++;
        showThought(p.text, snappedCount === PIECES.length ? 2600 : 2800);
        if (navigator.vibrate) { try { navigator.vibrate(12); } catch (_) {} }
        if (snappedCount === PIECES.length) setTimeout(finish, 1000);
    }

    function showThought(text, ms) {
        clearTimeout(thoughtTimer);
        thought.textContent = '「' + text + '」';
        thought.classList.add('is-on');
        thoughtTimer = setTimeout(() => thought.classList.remove('is-on'), ms);
    }

    // ---------- 完成：碎片與鏡框淡出，換成拼好的鏡子並放大 ----------
    function finish() {
        if (done) return;
        done = true;
        clearTimers();
        PIECES.forEach(p => { p.el.classList.remove('is-help'); p.ghost.classList.remove('is-on'); });
        root.classList.add('is-done');
        hideGameHint();
        setTimeout(() => {
            if (typeof window.showTitleAndHint === 'function') window.showTitleAndHint();
        }, 900);
        setTimeout(() => { thought.classList.remove('is-on'); }, 1600);
    }

    function skip() {
        PIECES.forEach(p => { if (!p.snapped) { p.snapped = true; p.pos = p.target.slice(); p.el.classList.add('is-settling', 'is-snapped'); p.el.style.zIndex = String(p.z); render(p); } });
        snappedCount = PIECES.length;
        setTimeout(finish, 450);
    }
    skipBtn.addEventListener('click', skip);

    // ---------- 教學與卡關救援 ----------
    function userActed() {
        if (!interacted) {
            interacted = true;
            stopDemo();
        }
    }

    function nextPiece() {
        return PIECES.find(p => !p.snapped);
    }

    function showHelp(p) {
        if (!p || p.snapped || done) return;
        p.el.classList.add('is-help');
        p.ghost.classList.add('is-on');
    }

    function resetIdle() {
        clearTimeout(idleTimer);
        if (done) return;
        // 12 秒沒拼上任何一片：讓下一片發光並顯示正確位置；再等 12 秒就把吸附距離放寬
        idleTimer = setTimeout(() => {
            showHelp(nextPiece());
            idleTimer = setTimeout(() => { snapDist = Math.max(snapDist, 240); }, 12000);
        }, 12000);
    }

    function hideGameHint() {
        const hint = document.getElementById('game-hint');
        if (hint) {
            hint.style.opacity = '0';
            const pEl = hint.querySelector('p');
            if (pEl) pEl.style.opacity = '0';
        }
    }

    // 示範動畫：一隻手把一片碎片拖到正確位置（只播放，不會真的移動碎片）
    function playDemo() {
        if (interacted || done || reduceMotion) return;
        const p = PIECES.find(x => x.id === 'C') || PIECES[0];
        const demoGhost = document.createElement('img');
        demoGhost.src = p.el.querySelector('img').src;
        demoGhost.alt = '';
        Object.assign(demoGhost.style, {
            position: 'absolute', left: '0', top: '0', width: p.dw + 'px', height: p.dh + 'px',
            opacity: '0', zIndex: '35', pointerEvents: 'none', transition: 'none'
        });
        world.appendChild(demoGhost);

        const from = [p.pos[0] + p.off[0], p.pos[1] + p.off[1]];
        const to = [p.target[0] + p.off[0], p.target[1] + p.off[1]];
        const dur = 1500;
        const t0 = performance.now() + 500;
        hand.style.opacity = '0';
        let raf;
        function frame(now) {
            if (interacted || done) { cleanup(); return; }
            const t = (now - t0) / dur;
            let k = Math.min(1, Math.max(0, t));
            k = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
            const x = from[0] + (to[0] - from[0]) * k;
            const y = from[1] + (to[1] - from[1]) * k;
            const pressing = t > -0.2 && t < 1.15;
            const fadeIn = Math.min(1, Math.max(0, (t + 0.33) / 0.25));
            const fadeOut = Math.min(1, Math.max(0, 1 - (t - 1.3) / 0.3));
            hand.style.opacity = String(Math.min(fadeIn, fadeOut));
            hand.style.transform = `translate(${x - 18}px, ${y - 6}px) scale(${pressing ? 0.9 : 1})`;
            demoGhost.style.opacity = pressing ? '0.75' : String(Math.max(0, 0.75 - (t - 1.15) * 2.5));
            demoGhost.style.transform = `translate(${x - p.dw / 2}px, ${y - p.dh / 2}px)`;
            if (t < 1.65) raf = requestAnimationFrame(frame);
            else cleanup();
        }
        function cleanup() {
            cancelAnimationFrame(raf);
            hand.style.opacity = '0';
            demoGhost.remove();
        }
        raf = requestAnimationFrame(frame);
        demoTimers.push(() => cleanup());
    }

    function stopDemo() {
        demoTimers.forEach(fn => fn());
        demoTimers = [];
        hand.style.opacity = '0';
    }

    function clearTimers() {
        clearTimeout(idleTimer);
        clearTimeout(skipTimer);
        stopDemo();
    }

    // 開場：顯示操作提示、播放兩次示範，之後啟動卡關計時；30 秒後出現「略過遊戲」
    function start() {
        PIECES.forEach(buildMask);
        window.postMessage('gameLoaded', '*');   // 沿用原本顯示「拖曳碎片來拼合鏡子！」提示的程式
        setTimeout(playDemo, 900);
        setTimeout(playDemo, 5200);
        resetIdle();
        skipTimer = setTimeout(() => { if (!done) skipBtn.classList.add('is-on'); }, 30000);
    }

    // 等圖片載入後再開始
    const imgs = Array.from(root.querySelectorAll('img'));
    Promise.all(imgs.map(img => img.complete ? Promise.resolve() : new Promise(r => { img.onload = img.onerror = r; })))
        .then(() => { fit(); start(); });
})();
