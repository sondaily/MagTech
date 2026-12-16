(() => {
    'use strict';

    // ==============================
    // 1. 数据：成渝走廊、涂装、氛围与双语字典
    // ==============================

    const STATIONS = {
        cd_east: { id: 'cd_east', city: 'cd', code: 'CDU', zh: '成都东', en: 'Chengdu East', bayZh: '2 号专泊位', bayEn: 'Bay 02', km: 0 },
        cd_south: { id: 'cd_south', city: 'cd', code: 'CDS', zh: '成都南', en: 'Chengdu South', bayZh: '1 号专泊位', bayEn: 'Bay 01', km: -6 },
        cd_tianfu: { id: 'cd_tianfu', city: 'cd', code: 'TFH', zh: '天府枢纽', en: 'Tianfu Hub', bayZh: '3 号专泊位', bayEn: 'Bay 03', km: 14 },
        cq_north: { id: 'cq_north', city: 'cq', code: 'CKG', zh: '重庆北', en: 'Chongqing North', bayZh: '4 号专泊位', bayEn: 'Bay 04', km: 308 },
        cq_west: { id: 'cq_west', city: 'cq', code: 'CQW', zh: '重庆西', en: 'Chongqing West', bayZh: '2 号专泊位', bayEn: 'Bay 02', km: 296 },
        cq_spb: { id: 'cq_spb', city: 'cq', code: 'SPB', zh: '沙坪坝', en: 'Shapingba', bayZh: '1 号专泊位', bayEn: 'Bay 01', km: 292 }
    };

    // 成渝真实走向控制点（归一化坐标）
    const ROUTE_PTS = [
        { x: 0.16, y: 0.41, zh: '成都', en: 'Chengdu', major: true },
        { x: 0.25, y: 0.47, zh: '简阳', en: 'Jianyang' },
        { x: 0.35, y: 0.56, zh: '资阳', en: 'Ziyang' },
        { x: 0.49, y: 0.63, zh: '内江', en: 'Neijiang', major: true },
        { x: 0.61, y: 0.60, zh: '隆昌', en: 'Longchang' },
        { x: 0.72, y: 0.55, zh: '永川', en: 'Yongchuan', major: true },
        { x: 0.85, y: 0.47, zh: '重庆', en: 'Chongqing', major: true }
    ];

    const LIVERIES = [
        { id: 'obs-blue', img: 'image_1/color-2.webp', zh: '曜石黑', en: 'Obsidian', dot: 'linear-gradient(135deg,#131824 55%,#2563eb 100%)', glow: 'rgba(96, 165, 250, 0.36)' },
        { id: 'mica-blue', img: 'image_1/color-1.webp', zh: '云母银', en: 'Mica Silver', dot: 'linear-gradient(135deg,#dce2ec 55%,#1d4ed8 100%)', glow: 'rgba(186, 214, 255, 0.34)' },
        { id: 'deep-sea', img: 'image_1/color-7.webp', zh: '深海蓝', en: 'Deep Sea', dot: 'linear-gradient(135deg,#0c4a6e 60%,#0f172a 100%)', glow: 'rgba(56, 189, 248, 0.36)' },
        { id: 'burgundy', img: 'image_1/color_5.webp', zh: '酒红', en: 'Burgundy', dot: 'linear-gradient(135deg,#881337 60%,#e2e8f0 100%)', glow: 'rgba(244, 63, 94, 0.32)' },
        { id: 'obs-red', img: 'image_1/color-3.webp', zh: '暗夜绯红', en: 'Crimson', dot: 'linear-gradient(135deg,#11131a 55%,#be123c 100%)', glow: 'rgba(225, 29, 72, 0.34)' }
    ];

    const FORMATIONS = {
        single: { units: 1, factor: 1, zh: '单舱', en: 'Single' },
        dual: { units: 2, factor: 1.72, zh: '双舱', en: 'Dual' },
        triple: { units: 3, factor: 2.38, zh: '三舱', en: 'Triple' }
    };

    const AMBIENTS = {
        ice: { rgb: '147, 197, 253', alpha: 0.2 },
        amber: { rgb: '251, 191, 119', alpha: 0.22 },
        mist: { rgb: '226, 232, 240', alpha: 0.16 },
        off: { rgb: '20, 24, 32', alpha: 0 }
    };

    const TEXT = {
        zh: {
            pageTitle: 'MagPod — 成都 ↔ 重庆沉浸出行',
            top: { back: '返回', demo: '演示', stop: '停止' },
            phases: ['预订', '迎车', '旅途', '抵达'],
            map: {
                eyebrow: '成渝既有铁路走廊',
                sub: '{km} km · 零候车直达',
                subSched: '{km} km · 预约 {day} {time} 发车',
                dispatchSub: '正在沿既有铁轨向 {origin} 平滑驶近'
            },
            book: {
                title: '行程预订',
                timeLabel: '出发时间',
                now: '现在出发',
                schedule: '预约时间',
                nowHint: '约 3 分钟进站',
                schedHint: '{day} {time}',
                day0: '今天',
                day1: '明天',
                day2: '后天',
                dockNote: '座舱将于 {day} {dockTime} 提前滑入专泊位候车',
                podSpec: '座舱与涂装',
                f1: '单舱',
                f2: '双舱',
                f3: '三舱',
                footnote: '{km} km · 约 {min} min · 比高铁含候车省 {save} min',
                ctaNow: '呼叫 MagPod',
                ctaSched: '预约 {day} {time}'
            },
            approach: {
                kickerWay: 'ON THE WAY',
                kickerSched: 'SCHEDULED DISPATCH',
                kickerDock: 'AT PLATFORM',
                titleWay: '专属座舱正在驶来',
                titleSched: '预约已锁定 · 准点进站',
                titleDock: '座舱已就位',
                copyWay: '正沿既有铁轨平滑驶向 {origin} 专属泊位…',
                copyCouple: '{form}正在前方道岔平滑合拢，随后驶入泊位…',
                copySched: '已为您预留 {day} {time} 专属运力，正在模拟准点进站…',
                dockHeadline: '专属座舱已停稳',
                dockHeadingMoving: '专属座舱正在平滑进站',
                dockSub: '确认车门呼吸灯语后，滑动手机解锁登车',
                dockSubUnlocked: '车门已开启 · 正在步入私密座舱',
                dockCopyNow: '已精准停靠 {origin} {bay}，滑动解锁车门。',
                dockCopySched: '您预约的 {day} {time} 座舱已提前停靠 {origin} {bay}，滑动解锁。',
                skip: '直接进站 →',
                slide: '滑动解锁车门',
                unlocked: '已解锁 · 欢迎登车',
                tap: '或轻点直接解锁',
                schedTag: '预约 {time}'
            },
            lift: {
                eyebrow: '分布式气垫悬浮',
                headline: '轻盈离轨 · 零钢轮接触',
                title: '气垫起升中',
                gap: '离轨高度',
                noise: '舱内静谧',
                friction: '轨道摩擦',
                note: '分布式气垫均匀充气，离轨 4.8 mm 后自动平稳发车。'
            },
            cabin: {
                title: '私密座舱',
                tint: '隐私车窗雾化',
                sky: '沿途天色',
                dusk: '黄昏',
                night: '深夜',
                dawn: '清晨',
                ambient: '氛围光',
                temp: '恒温座舱',
                arriveNow: '提前抵达终点 →',
                segStart: '驶离 {origin}',
                segMid: '正经过 {node}',
                segEnd: '即将平稳抵站 {dest}',
                landscapePlain: '掠过川西平原暮色',
                landscapeHills: '穿行川中丘陵静谧走廊',
                landscapeMountain: '接近巴渝山城灯火'
            },
            arrive: {
                eyebrow: '已平稳落轨',
                welcome: '欢迎抵达 {dest}',
                sub: '气垫已柔和卸压 · 专属车门为您开启',
                kicker: 'ARRIVED',
                title: '行程已完成',
                dist: '悬浮里程',
                dur: '实际耗时',
                spec: '座舱规格',
                fare: '无感结算',
                modeNow: '现在出发',
                modeSched: '预约 · {day}',
                returnBtn: '预订返程（{dest} → {origin}）'
            },
            island: {
                ready: '成渝 · 随叫随走',
                readySched: '预约 · {day} {time}',
                way: '距您 {km} km',
                schedWay: '预约 {time} · 调度中',
                dock: '{pod} 已停靠',
                lift: '离轨 {gap} mm',
                cruise: '{speed} km/h · {node}',
                arrive: '已抵达 {dest}'
            }
        },
        en: {
            pageTitle: 'MagPod — Chengdu ↔ Chongqing',
            top: { back: 'Home', demo: 'Demo', stop: 'Stop' },
            phases: ['Book', 'Board', 'Ride', 'Arrived'],
            map: {
                eyebrow: 'Chengdu–Chongqing Rail Corridor',
                sub: '{km} km · Direct, zero wait',
                subSched: '{km} km · Scheduled {day} {time}',
                dispatchSub: 'Approaching {origin} along existing rails'
            },
            book: {
                title: 'Book Your Pod',
                timeLabel: 'Departure',
                now: 'Leave Now',
                schedule: 'Schedule',
                nowHint: 'Arrives in ~3 min',
                schedHint: '{day} · {time}',
                day0: 'Today',
                day1: 'Tomorrow',
                day2: 'In 2 Days',
                dockNote: 'Pod docks early at {dockTime} ({day}) and waits',
                podSpec: 'Cabin & Finish',
                f1: 'Single',
                f2: 'Dual',
                f3: 'Triple',
                footnote: '{km} km · ~{min} min · Save {save} min vs HSR',
                ctaNow: 'Summon MagPod',
                ctaSched: 'Schedule {day} {time}'
            },
            approach: {
                kickerWay: 'ON THE WAY',
                kickerSched: 'SCHEDULED DISPATCH',
                kickerDock: 'AT PLATFORM',
                titleWay: 'Pod Approaching',
                titleSched: 'Scheduled · On-Time Dispatch',
                titleDock: 'Pod Has Arrived',
                copyWay: 'Gliding along existing rails toward {origin}…',
                copyCouple: 'Coupling pods smoothly at the rail switch…',
                copySched: 'Reserved for {day} {time}. Simulating on-time arrival…',
                dockHeadline: 'Docked & Ready',
                dockHeadingMoving: 'Gliding Into Dedicated Bay',
                dockSub: 'Spot your door light signature and slide to unlock',
                dockSubUnlocked: 'Doors open · Stepping into your private cabin',
                dockCopyNow: 'Docked at {origin} ({bay}). Slide to unlock.',
                dockCopySched: 'Your {day} {time} pod arrived early at {origin} ({bay}).',
                skip: 'Skip to Platform →',
                slide: 'Slide to Unlock',
                unlocked: 'Unlocked · Welcome',
                tap: 'Or tap to unlock directly',
                schedTag: 'AT {time}'
            },
            lift: {
                eyebrow: 'Air-Cushion Levitation',
                headline: 'Zero Steel-Wheel Contact',
                title: 'Levitating',
                gap: 'Clearance',
                noise: 'Cabin Noise',
                friction: 'Rail Drag',
                note: 'Distributed cushions pressurize evenly; departs at 4.8 mm lift.'
            },
            cabin: {
                title: 'Private Cabin',
                tint: 'Privacy Glass Tint',
                sky: 'Atmosphere',
                dusk: 'Dusk',
                night: 'Night',
                dawn: 'Dawn',
                ambient: 'Ambient Light',
                temp: 'Climate',
                arriveNow: 'Arrive Now →',
                segStart: 'Departing {origin}',
                segMid: 'Passing {node}',
                segEnd: 'Approaching {dest}',
                landscapePlain: 'Gliding across the Sichuan plains',
                landscapeHills: 'Cruising quiet rolling hills',
                landscapeMountain: 'Approaching Chongqing city lights'
            },
            arrive: {
                eyebrow: 'Smooth Touchdown',
                welcome: 'Welcome to {dest}',
                sub: 'Air-cushion gently deflated · Doors open',
                kicker: 'ARRIVED',
                title: 'Journey Complete',
                dist: 'Distance',
                dur: 'Duration',
                spec: 'Cabin',
                fare: 'Settled',
                modeNow: 'Depart Now',
                modeSched: 'Scheduled · {day}',
                returnBtn: 'Return ({dest} → {origin})'
            },
            island: {
                ready: 'CHENGYU · READY',
                readySched: 'BOOKED · {day} {time}',
                way: '{km} KM AWAY',
                schedWay: 'AT {time} · EN ROUTE',
                dock: '{pod} DOCKED',
                lift: 'LIFT {gap} MM',
                cruise: '{speed} KM/H · {node}',
                arrive: 'ARRIVED · {dest}'
            }
        }
    };

    // ==============================
    // 2. 状态与预生成写实场景粒子
    // ==============================

    const state = {
        lang: localStorage.getItem('lang') === 'en' ? 'en' : 'zh',
        phase: 0, // 0:预订 1:迎车(dispatch+dock) 2:旅途(lift+window) 3:抵达
        subPhase: 'map', // map | dispatch | dock | lift | window | arrive
        originId: 'cd_east',
        destId: 'cq_north',
        bookingMode: 'now',
        schedDay: 0,
        schedTime: '14:30',
        formation: 'single',
        liveryId: 'obs-blue',
        podCode: 'MP-CD07',
        // 进度
        dispatchP: 0,
        dockUnlocked: false,
        liftP: 0,
        cruiseP: 0,
        // 舱内实时控制
        tint: 8,
        sky: 'dusk',
        ambient: 'ice',
        temp: 22,
        // 演示与时间
        autoPlay: false,
        autoTimer: null,
        lastTime: performance.now(),
        elapsed: 0
    };

    // 写实地图城市夜间灯火星团（固定种子，真实不闪烁乱跳）
    function makeSeededRandom(seed) {
        let s = seed % 2147483647;
        return () => {
            s = (s * 16807) % 2147483647;
            return (s - 1) / 2147483646;
        };
    }

    const randMap = makeSeededRandom(202612);
    const cityLights = [];
    const lightHubs = [
        { x: 0.16, y: 0.41, count: 78, spread: 0.068 }, // 成都都市圈
        { x: 0.85, y: 0.47, count: 84, spread: 0.064 }, // 重庆都市圈
        { x: 0.49, y: 0.63, count: 24, spread: 0.032 }, // 内江
        { x: 0.72, y: 0.55, count: 20, spread: 0.028 }, // 永川
        { x: 0.35, y: 0.56, count: 16, spread: 0.024 }  // 资阳
    ];
    lightHubs.forEach((hub) => {
        for (let i = 0; i < hub.count; i++) {
            const angle = randMap() * Math.PI * 2;
            const dist = Math.pow(randMap(), 1.8) * hub.spread;
            cityLights.push({
                x: hub.x + Math.cos(angle) * dist,
                y: hub.y + Math.sin(angle) * dist * 1.18,
                r: 0.7 + randMap() * 1.5,
                warm: randMap() > 0.28,
                alpha: 0.22 + randMap() * 0.52
            });
        }
    });

    const idlePods = Array.from({ length: 8 }, (_, i) => ({
        t: (i * 0.125 + 0.05) % 1,
        speed: (0.006 + (i % 3) * 0.003) * (i % 2 ? 1 : -1)
    }));

    // 电影级车窗散景光斑（Bokeh）池
    const randWin = makeSeededRandom(88481);
    const bokehLights = Array.from({ length: 64 }, () => ({
        x: randWin(),
        y: 0.54 + randWin() * 0.21,
        r: 2.2 + Math.pow(randWin(), 2.2) * 14,
        depth: 0.3 + randWin() * 0.7,
        hue: randWin() < 0.68 ? 'warm' : randWin() < 0.88 ? 'cool' : 'red',
        phase: randWin() * Math.PI * 2
    }));

    // 气垫起升序列帧（31 帧步长加载）
    const LIFT_STEP = 3;
    const LIFT_COUNT = 31;
    const liftFrames = new Array(LIFT_COUNT).fill(null);
    let liftPreloaded = false;
    let windowTravel = 0;

    // ==============================
    // 3. DOM 缓存
    // ==============================

    const $ = (id) => document.getElementById(id);
    const phaseDots = [...document.querySelectorAll('.phase-dot')];
    const sheets = [0, 1, 2, 3].map((i) => $(`sheet-${i}`));
    const sceneEls = {
        map: $('scene-map'),
        dock: $('scene-dock'),
        lift: $('scene-lift'),
        window: $('scene-window'),
        arrive: $('scene-arrive')
    };

    const mapCanvas = $('map-canvas');
    const mapCtx = mapCanvas.getContext('2d');
    const liftCanvas = $('lift-canvas');
    const liftCtx = liftCanvas.getContext('2d');
    const winCanvas = $('window-canvas');
    const winCtx = winCanvas.getContext('2d');

    // ==============================
    // 4. 工具与计算
    // ==============================

    function t(path, vars = {}) {
        const parts = path.split('.');
        let cur = TEXT[state.lang];
        for (const p of parts) cur = cur?.[p];
        if (typeof cur !== 'string') return '';
        return cur.replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : `{${k}}`));
    }

    const getStation = (id) => STATIONS[id] || STATIONS.cd_east;
    const stName = (id) => (state.lang === 'en' ? getStation(id).en : getStation(id).zh);
    const stBay = (id) => (state.lang === 'en' ? getStation(id).bayEn : getStation(id).bayZh);
    const isRev = () => getStation(state.originId).city === 'cq';
    const getLivery = () => LIVERIES.find((l) => l.id === state.liveryId) || LIVERIES[0];

    function getRouteNodes() {
        const list = ROUTE_PTS.map((p) => ({ ...p }));
        return isRev() ? list.reverse() : list;
    }

    function getMetrics() {
        const distKm = Math.max(280, Math.abs(getStation(state.destId).km - getStation(state.originId).km));
        // 最高速度 <= 200 km/h，均速 ~185 km/h
        const magMin = Math.round(distKm / 3.08);
        const saveMin = 32;
        const form = FORMATIONS[state.formation];
        const fare = Math.round(distKm * 0.64 * form.factor);
        return { distKm, magMin, saveMin, fare };
    }

    function fmtHHMM(totalMin) {
        const m = ((totalMin % 1440) + 1440) % 1440;
        return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
    }

    function parseHHMM(str) {
        const [h, m] = (str || '14:30').split(':').map(Number);
        return (Number.isFinite(h) ? h : 14) * 60 + (Number.isFinite(m) ? m : 30);
    }

    function defaultSchedTime() {
        const d = new Date();
        const mins = Math.ceil((d.getHours() * 60 + d.getMinutes() + 45) / 5) * 5;
        return fmtHHMM(mins);
    }

    function getTimeWindow(durationMin) {
        if (state.bookingMode === 'schedule') {
            const dep = parseHHMM(state.schedTime);
            const arr = dep + durationMin;
            return {
                isSched: true,
                day: t(`book.day${state.schedDay}`),
                dep: fmtHHMM(dep),
                dock: fmtHHMM(dep - 5),
                arr: `${fmtHHMM(arr)}${arr >= 1440 ? ' +1' : ''}`
            };
        }
        const now = new Date();
        const dep = now.getHours() * 60 + now.getMinutes() + 3;
        const arr = dep + durationMin;
        return {
            isSched: false,
            day: t('book.day0'),
            dep: fmtHHMM(dep),
            dock: fmtHHMM(dep),
            arr: `${fmtHHMM(arr)}${arr >= 1440 ? ' +1' : ''}`
        };
    }

    function setIsland(text, live = false) {
        $('island-text').textContent = text;
        $('island-led').classList.toggle('live', live);
    }

    function updateClock() {
        const d = new Date();
        $('handset-clock').textContent = `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }

    function preloadLiftFrames() {
        if (liftPreloaded) return;
        liftPreloaded = true;
        // 两阶段加载：先加载首帧与骨架关键帧确保秒出画面，再补齐过渡帧
        const order = [];
        for (let i = 0; i < LIFT_COUNT; i += 2) order.push(i);
        for (let i = 1; i < LIFT_COUNT; i += 2) order.push(i);
        order.forEach((i) => {
            const idx = String(Math.min(90, i * LIFT_STEP)).padStart(4, '0');
            const img = new Image();
            img.decoding = 'async';
            img.src = `experience/frames_1/正面喷气${idx}.webp`;
            img.onload = () => {
                liftFrames[i] = img;
            };
        });
    }

    // ==============================
    // 5. UI 同步与渲染
    // ==============================

    function populateStations() {
        const rev = isRev();
        const oList = Object.values(STATIONS).filter((s) => s.city === (rev ? 'cq' : 'cd'));
        const dList = Object.values(STATIONS).filter((s) => s.city === (rev ? 'cd' : 'cq'));
        $('origin-select').innerHTML = oList.map((s) => `<option value="${s.id}">${state.lang === 'en' ? s.en : s.zh}</option>`).join('');
        $('dest-select').innerHTML = dList.map((s) => `<option value="${s.id}">${state.lang === 'en' ? s.en : s.zh}</option>`).join('');
        $('origin-select').value = state.originId;
        $('dest-select').value = state.destId;
    }

    function buildLiveryDots() {
        const wrap = $('livery-dots');
        wrap.innerHTML = '';
        LIVERIES.forEach((liv) => {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = `liv-dot${liv.id === state.liveryId ? ' active' : ''}`;
            btn.style.background = liv.dot;
            btn.title = state.lang === 'en' ? liv.en : liv.zh;
            btn.setAttribute('aria-label', btn.title);
            btn.addEventListener('click', () => {
                stopAuto();
                state.liveryId = liv.id;
                syncAllCopy();
            });
            wrap.appendChild(btn);
        });
    }

    function buildQuickTimes() {
        const box = $('quick-times');
        let slots;
        if (state.schedDay === 0) {
            const d = new Date();
            const base = d.getHours() * 60 + d.getMinutes();
            const r5 = (m) => fmtHHMM(Math.ceil(m / 5) * 5);
            slots = [
                { time: r5(base + 30), label: state.lang === 'en' ? '+30m' : '+30分' },
                { time: r5(base + 60), label: state.lang === 'en' ? '+1h' : '+1小时' },
                { time: r5(base + 120), label: r5(base + 120) }
            ];
        } else {
            slots = [
                { time: '08:30', label: '08:30' },
                { time: '14:00', label: '14:00' },
                { time: '19:30', label: '19:30' }
            ];
        }

        box.innerHTML = slots
            .map((s) => `<button type="button" class="pill-btn${s.time === state.schedTime ? ' active' : ''}" data-slot="${s.time}">${s.label}</button>`)
            .join('');

        box.querySelectorAll('.pill-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                stopAuto();
                state.schedTime = btn.dataset.slot;
                $('sched-time-input').value = state.schedTime;
                syncAllCopy();
            });
        });
    }

    function applyCabinStyle() {
        const amb = AMBIENTS[state.ambient] || AMBIENTS.ice;
        document.documentElement.style.setProperty('--amb-rgb', amb.rgb);
        document.documentElement.style.setProperty('--amb-alpha', String(amb.alpha));

        document.querySelectorAll('#amb-dots .amb-dot').forEach((b) => {
            b.classList.toggle('active', b.dataset.amb === state.ambient);
        });
        document.querySelectorAll('#sky-seg .inline-seg-btn').forEach((b) => {
            b.classList.toggle('active', b.dataset.sky === state.sky);
        });

        const ratio = state.tint / 100;
        const tintEl = $('window-tint');
        tintEl.style.background = `rgba(9, 12, 18, ${(0.03 + ratio * 0.72).toFixed(2)})`;
        tintEl.style.backdropFilter = `blur(${(ratio * 20).toFixed(1)}px)`;
        tintEl.style.webkitBackdropFilter = `blur(${(ratio * 20).toFixed(1)}px)`;

        $('tint-range').value = String(state.tint);
        $('tint-readout').textContent = `${state.tint}%`;
        $('temp-readout').textContent = `${state.temp}°C`;
    }

    function syncAllCopy() {
        const m = getMetrics();
        const form = FORMATIONS[state.formation];
        const liv = getLivery();
        const win = getTimeWindow(m.magMin);
        const oName = stName(state.originId);
        const dName = stName(state.destId);
        const formLabel = state.lang === 'en' ? form.en : form.zh;
        const livLabel = state.lang === 'en' ? liv.en : liv.zh;

        state.podCode = `${isRev() ? 'MP-CQ' : 'MP-CD'}0${form.units * 2 + 5}`;
        document.documentElement.style.setProperty('--pod-glow', liv.glow);

        // 涂装图片与单/双/三舱编组同步
        [
            'book-pod-preview',
            'approach-pod-img',
            'dock-pod-img',
            'dock-pod-reflect',
            'dock-couple-img',
            'dock-couple-reflect',
            'dock-triple-img',
            'dock-triple-reflect',
            'arrive-pod-img',
            'arrive-pod-reflect',
            'arrive-couple-img',
            'arrive-couple-reflect',
            'arrive-triple-img',
            'arrive-triple-reflect',
            'wp-pod-img'
        ].forEach((id) => {
            $(id).src = liv.img;
        });

        const unitClass = `units-${form.units}`;
        ['pod-stage-wrap', 'arrive-pod-wrap'].forEach((wrapId) => {
            const wrap = $(wrapId);
            wrap.classList.remove('units-1', 'units-2', 'units-3');
            wrap.classList.add(unitClass);
        });
        $('pod-rig-couple').classList.toggle('hidden', form.units < 2);
        $('pod-rig-triple').classList.toggle('hidden', form.units < 3);
        $('arrive-pod-couple').classList.toggle('hidden', form.units < 2);
        $('arrive-pod-triple').classList.toggle('hidden', form.units < 3);

        document.querySelectorAll('#livery-dots .liv-dot').forEach((dot, idx) => {
            dot.classList.toggle('active', LIVERIES[idx]?.id === state.liveryId);
        });
        document.querySelectorAll('#formation-seg .seg-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.formation === state.formation);
        });
        document.querySelectorAll('#time-mode-seg .seg-btn').forEach((btn) => {
            btn.classList.toggle('active', btn.dataset.mode === state.bookingMode);
        });
        document.querySelectorAll('#sched-days .pill-btn').forEach((btn) => {
            btn.classList.toggle('active', Number(btn.dataset.day) === state.schedDay);
        });

        // 预约抽屉
        $('sched-drawer').classList.toggle('hidden', !win.isSched);
        $('sched-time-input').value = state.schedTime;
        buildQuickTimes();

        $('origin-code').textContent = getStation(state.originId).code;
        $('dest-code').textContent = getStation(state.destId).code;
        $('route-footnote').textContent = t('book.footnote', { km: m.distKm, min: m.magMin, save: m.saveMin });
        $('time-hint-text').textContent = win.isSched ? t('book.schedHint', { day: win.day, time: win.dep }) : t('book.nowHint');
        $('sched-note').textContent = t('book.dockNote', { day: win.day, dockTime: win.dock });
        $('spec-summary').textContent = `${formLabel} · ${livLabel}`;
        $('confirm-btn-label').textContent = win.isSched ? t('book.ctaSched', { day: win.day, time: win.dep }) : t('book.ctaNow');
        $('confirm-btn-price').textContent = `¥${m.fare}`;

        // 左侧地图标题
        $('map-headline').textContent = `${oName} — ${dName}`;
        $('map-substatus').textContent = state.subPhase === 'dispatch'
            ? t('map.dispatchSub', { origin: oName })
            : win.isSched
                ? t('map.subSched', { km: m.distKm, day: win.day, time: win.dep })
                : t('map.sub', { km: m.distKm });

        // 迎车与进站
        $('approach-plate').textContent = state.podCode;
        $('approach-desc').textContent = `${formLabel} · ${livLabel}`;
        $('approach-bay').textContent = `${oName} · ${stBay(state.originId)}`;
        $('dock-eyebrow').textContent = `${oName} · ${stBay(state.originId)}`;
        $('dock-copy').textContent = win.isSched
            ? t('approach.dockCopySched', { day: win.day, time: win.dep, origin: oName, bay: stBay(state.originId) })
            : t('approach.dockCopyNow', { origin: oName, bay: stBay(state.originId) });

        // 车窗与抵达
        $('win-route-eyebrow').textContent = `${oName} → ${dName}`;
        $('arrive-headline').textContent = t('arrive.welcome', { dest: dName });
        $('arrive-substatus').textContent = t('arrive.sub');

        $('wp-origin-code').textContent = getStation(state.originId).code;
        $('wp-origin-name').textContent = oName;
        $('wp-dest-code').textContent = getStation(state.destId).code;
        $('wp-dest-name').textContent = dName;
        $('wp-pod').textContent = state.podCode;
        $('wp-mode').textContent = win.isSched ? t('arrive.modeSched', { day: win.day }) : t('arrive.modeNow');
        $('wp-window').textContent = `${win.dep} → ${win.arr}`;
        $('wp-dist').textContent = `${m.distKm} km`;
        $('wp-dur').textContent = `${m.magMin} min`;
        $('wp-spec').textContent = formLabel;
        $('wp-fare').textContent = `¥${m.fare}`;
        $('return-btn-label').textContent = t('arrive.returnBtn', { origin: oName, dest: dName });

        // 同步当前灵动岛与子状态文案
        syncPhaseDynamicText();
    }

    function syncPhaseDynamicText() {
        const m = getMetrics();
        const win = getTimeWindow(m.magMin);
        const oName = stName(state.originId);
        const dName = stName(state.destId);

        if (state.subPhase === 'map') {
            setIsland(win.isSched ? t('island.readySched', { day: win.day, time: win.dep }) : t('island.ready'), win.isSched);
        } else if (state.subPhase === 'dispatch') {
            const form = FORMATIONS[state.formation];
            const isCouple = form.units >= 2;
            const formLabel = state.lang === 'en' ? form.en : form.zh;
            $('approach-kicker').textContent = win.isSched ? t('approach.kickerSched') : t('approach.kickerWay');
            $('approach-title').textContent = win.isSched ? t('approach.titleSched') : t('approach.titleWay');
            $('approach-copy').textContent = win.isSched
                ? t('approach.copySched', { day: win.day, time: win.dep })
                : isCouple
                    ? t('approach.copyCouple', { form: formLabel })
                    : t('approach.copyWay', { origin: oName });
            updateDispatchProgressUI(state.dispatchP);
        } else if (state.subPhase === 'dock') {
            $('approach-kicker').textContent = t('approach.kickerDock');
            $('approach-title').textContent = t('approach.titleDock');
            $('approach-eta').textContent = win.isSched ? t('approach.schedTag', { time: win.dep }) : '0 min';
            $('approach-dist').textContent = '0.0 km';
            $('dock-headline').textContent = state.dockUnlocked ? t('approach.dockHeadline') : t('approach.dockHeadline');
            $('dock-substatus').textContent = state.dockUnlocked ? t('approach.dockSubUnlocked') : t('approach.dockSub');
            $('slider-hint').textContent = state.dockUnlocked ? t('approach.unlocked') : t('approach.slide');
            setIsland(t('island.dock', { pod: state.podCode }), true);
        } else if (state.subPhase === 'lift') {
            $('ride-title').textContent = t('lift.title');
            updateLiftUI(state.liftP);
        } else if (state.subPhase === 'window') {
            $('ride-title').textContent = t('cabin.title');
            updateWindowUI(state.cruiseP);
        } else if (state.subPhase === 'arrive') {
            setIsland(t('island.arrive', { dest: dName }), false);
        }
    }

    function applyLang() {
        document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
        document.title = t('pageTitle');
        $('lang-btn').textContent = state.lang === 'en' ? '中文' : 'EN';
        $('autoplay-label').textContent = state.autoPlay ? t('top.stop') : t('top.demo');

        document.querySelectorAll('[data-r]').forEach((el) => {
            const val = t(el.dataset.r);
            if (val) el.textContent = val;
        });

        populateStations();
        buildLiveryDots();
        applyCabinStyle();
        syncAllCopy();
    }

    // ==============================
    // 6. 4 阶段平滑流转控制
    // ==============================

    function showScene(key) {
        Object.entries(sceneEls).forEach(([k, el]) => {
            el.classList.toggle('active', k === key);
        });
    }

    function setPhase(phaseIdx) {
        const p = Math.max(0, Math.min(3, phaseIdx));
        state.phase = p;

        phaseDots.forEach((dot, i) => {
            dot.classList.toggle('active', i === p);
            dot.classList.toggle('done', i < p);
        });
        sheets.forEach((sh, i) => {
            sh.classList.toggle('active', i === p);
        });
        $('handset-screen').scrollTop = 0;

        if (p === 0) {
            state.subPhase = 'map';
            showScene('map');
            syncAllCopy();
        } else if (p === 1) {
            enterDispatch();
        } else if (p === 2) {
            enterLift();
        } else if (p === 3) {
            state.subPhase = 'arrive';
            showScene('arrive');
            syncAllCopy();
        }
    }

    function enterDispatch() {
        state.subPhase = 'dispatch';
        state.dispatchP = 0;
        state.dockUnlocked = false;
        showScene('map');
        $('approach-progress-box').classList.remove('hidden');
        $('unlock-box').classList.add('hidden');
        preloadLiftFrames();
        syncAllCopy();
    }

    function enterDock() {
        state.subPhase = 'dock';
        state.dockUnlocked = false;
        showScene('dock');
        $('approach-progress-box').classList.add('hidden');
        $('unlock-box').classList.remove('hidden');
        resetSlider();

        const rig = $('pod-rig');
        const couple = $('pod-rig-couple');
        const triple = $('pod-rig-triple');
        rig.classList.remove('docked', 'unlocked');
        couple.classList.remove('docked');
        triple.classList.remove('docked');
        $('dock-headline').textContent = t('approach.dockHeadingMoving');

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                rig.classList.add('docked');
                couple.classList.add('docked');
                triple.classList.add('docked');
            });
        });

        setTimeout(() => {
            if (state.subPhase === 'dock' && !state.dockUnlocked) {
                $('dock-headline').textContent = t('approach.dockHeadline');
            }
        }, 1800);

        syncPhaseDynamicText();
    }

    function triggerUnlock() {
        if (state.dockUnlocked || state.subPhase !== 'dock') return;
        state.dockUnlocked = true;

        const track = $('slider-track');
        const knob = $('slider-knob');
        const maxX = Math.max(0, track.clientWidth - knob.offsetWidth - 8);
        knob.style.transform = `translateX(${maxX}px)`;
        $('slider-fill').style.width = '100%';
        $('slider-hint').textContent = t('approach.unlocked');
        $('pod-rig').classList.add('unlocked');
        $('dock-substatus').textContent = t('approach.dockSubUnlocked');

        setTimeout(() => {
            if (state.phase === 1 && state.subPhase === 'dock') {
                setPhase(2);
            }
        }, 850);
    }

    function enterLift() {
        state.subPhase = 'lift';
        state.liftP = 0;
        preloadLiftFrames();
        showScene('lift');
        $('lift-panel').classList.remove('hidden');
        $('cabin-panel').classList.add('hidden');
        syncPhaseDynamicText();
    }

    function enterWindow() {
        state.subPhase = 'window';
        state.cruiseP = 0;
        windowTravel = 0;
        showScene('window');
        $('lift-panel').classList.add('hidden');
        $('cabin-panel').classList.remove('hidden');
        applyCabinStyle();
        syncPhaseDynamicText();
    }

    // ==============================
    // 7. 各阶段实时状态更新
    // ==============================

    function updateDispatchProgressUI(p) {
        const km = Math.max(0.1, (1 - p) * 2.4).toFixed(1);
        const mins = Math.max(1, Math.ceil((1 - p) * 3));
        const win = getTimeWindow(getMetrics().magMin);

        $('approach-eta').textContent = win.isSched ? t('approach.schedTag', { time: win.dep }) : `${mins} min`;
        $('approach-dist').textContent = `${km} km`;
        $('approach-bar-fill').style.width = `${Math.round(p * 100)}%`;

        setIsland(
            win.isSched ? t('island.schedWay', { time: win.dep }) : t('island.way', { km }),
            true
        );
    }

    function updateLiftUI(p) {
        const ease = 1 - Math.pow(1 - p, 2.3);
        // 气垫离轨高度严格 <= 5 mm（最大 4.8 mm）
        const gap = (ease * 4.8).toFixed(1);
        const noise = Math.round(50 - ease * 14);
        const friction = p > 0.22 ? 0 : Math.round((1 - p / 0.22) * 280);

        $('hud-gap').textContent = `${gap} mm`;
        $('hud-noise').textContent = `${noise} dB`;
        $('hud-friction').textContent = `${friction} N`;
        $('app-gap').textContent = `${gap} mm`;
        $('app-lift-fill').style.width = `${Math.round(p * 100)}%`;

        setIsland(t('island.lift', { gap }), true);
    }

    function getSpeed(p) {
        // 最高速度严格 <= 200 km/h
        if (p < 0.14) return Math.round((p / 0.14) * 195);
        if (p > 0.86) return Math.round(((1 - p) / 0.14) * 195);
        return Math.min(200, Math.round(193 + Math.sin(p * 22) * 4));
    }

    function updateWindowUI(p) {
        const m = getMetrics();
        const speed = getSpeed(p);
        const nodes = getRouteNodes();
        const idx = Math.min(nodes.length - 1, Math.floor(p * (nodes.length - 1) + 0.35));
        const curNode = state.lang === 'en' ? nodes[idx].en : nodes[idx].zh;
        const remMin = Math.max(1, Math.ceil(m.magMin * (1 - p)));
        const remKm = Math.max(0, Math.round(m.distKm * (1 - p)));

        const segCopy = p < 0.12
            ? t('cabin.segStart', { origin: stName(state.originId) })
            : p > 0.88
                ? t('cabin.segEnd', { dest: stName(state.destId) })
                : t('cabin.segMid', { node: curNode });

        const landscapeKey = p < 0.32
            ? (isRev() ? 'cabin.landscapeMountain' : 'cabin.landscapePlain')
            : p < 0.68
                ? 'cabin.landscapeHills'
                : (isRev() ? 'cabin.landscapePlain' : 'cabin.landscapeMountain');

        $('win-segment-headline').textContent = t(landscapeKey);
        $('win-speed').textContent = String(speed);
        $('win-node-label').textContent = segCopy;
        $('win-eta-label').textContent = `${remMin} min`;
        $('win-rail-fill').style.width = `${(p * 100).toFixed(1)}%`;

        $('cabin-seg-name').textContent = segCopy;
        $('cabin-remain').textContent = `${remMin} min · ${remKm} km`;
        $('cabin-bar-fill').style.width = `${(p * 100).toFixed(1)}%`;

        setIsland(t('island.cruise', { speed, node: curNode }), true);
    }

    // ==============================
    // 8. 滑动解锁控件
    // ==============================

    function resetSlider() {
        const knob = $('slider-knob');
        knob.style.transition = 'none';
        knob.style.transform = 'translateX(0px)';
        $('slider-fill').style.width = '54px';
        $('slider-hint').textContent = t('approach.slide');
    }

    function initSlider() {
        const track = $('slider-track');
        const knob = $('slider-knob');
        const fill = $('slider-fill');
        let active = false;
        let startX = 0;
        let dx = 0;

        const maxDist = () => Math.max(1, track.clientWidth - knob.offsetWidth - 8);

        knob.addEventListener('pointerdown', (e) => {
            if (state.dockUnlocked) return;
            stopAuto();
            active = true;
            startX = e.clientX - dx;
            knob.style.transition = 'none';
            knob.setPointerCapture(e.pointerId);
        });

        knob.addEventListener('pointermove', (e) => {
            if (!active || state.dockUnlocked) return;
            const max = maxDist();
            dx = Math.max(0, Math.min(max, e.clientX - startX));
            knob.style.transform = `translateX(${dx}px)`;
            fill.style.width = `${dx + 54}px`;
            if (dx / max >= 0.76) {
                active = false;
                dx = 0;
                triggerUnlock();
            }
        });

        const release = () => {
            if (!active) return;
            active = false;
            dx = 0;
            if (!state.dockUnlocked) {
                knob.style.transition = 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)';
                knob.style.transform = 'translateX(0px)';
                fill.style.width = '54px';
            }
        };

        knob.addEventListener('pointerup', release);
        knob.addEventListener('pointercancel', release);
        $('tap-unlock-btn').addEventListener('click', () => {
            stopAuto();
            triggerUnlock();
        });
    }

    // ==============================
    // 9. 写实 Canvas 渲染引擎
    // ==============================

    function fitCanvas(canvas) {
        const rect = canvas.getBoundingClientRect();
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const w = Math.max(1, Math.round(rect.width * dpr));
        const h = Math.max(1, Math.round(rect.height * dpr));
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        return { w: rect.width, h: rect.height, dpr };
    }

    function sampleRoute(tVal, nodes, w, h) {
        const c = Math.max(0, Math.min(1, tVal));
        const scaled = c * (nodes.length - 1);
        const i = Math.min(nodes.length - 2, Math.floor(scaled));
        const f = scaled - i;
        // 平滑插值
        const sf = f * f * (3 - 2 * f);
        const a = nodes[i];
        const b = nodes[i + 1];
        return {
            x: (a.x + (b.x - a.x) * sf) * w,
            y: (a.y + (b.y - a.y) * sf) * h
        };
    }

    // 写实暗调卫星地形地图
    function renderMap(dt) {
        const { w, h, dpr } = fitCanvas(mapCanvas);
        const ctx = mapCtx;
        ctx.save();
        ctx.scale(dpr, dpr);

        // 1. 深邃夜空俯瞰基底
        const baseGrad = ctx.createRadialGradient(w * 0.5, h * 0.52, 20, w * 0.5, h * 0.52, Math.max(w, h) * 0.72);
        baseGrad.addColorStop(0, '#121620');
        baseGrad.addColorStop(0.55, '#0b0e15');
        baseGrad.addColorStop(1, '#06070a');
        ctx.fillStyle = baseGrad;
        ctx.fillRect(0, 0, w, h);

        const nodes = getRouteNodes();
        const originPt = sampleRoute(0, nodes, w, h);
        const isDispatch = state.subPhase === 'dispatch';
        const zoom = isDispatch ? 1 + Math.min(1, state.dispatchP * 1.45) * 0.45 : 1;
        if (zoom > 1.001) {
            ctx.translate(w * 0.5, h * 0.5);
            ctx.scale(zoom, zoom);
            ctx.translate(
                -(w * 0.5 + (originPt.x - w * 0.5) * 0.65),
                -(h * 0.5 + (originPt.y - h * 0.5) * 0.65)
            );
        }

        // 2. 川渝盆地柔和山体暗纹（柔和起伏地形阴影，绝非硬网格）
        const hills = [
            { x: 0.05, y: 0.35, r: 0.28, a: 0.14 },
            { x: 0.46, y: 0.25, r: 0.24, a: 0.09 },
            { x: 0.68, y: 0.78, r: 0.26, a: 0.11 },
            { x: 0.92, y: 0.44, r: 0.22, a: 0.13 }
        ];
        hills.forEach((hl) => {
            const g = ctx.createRadialGradient(hl.x * w, hl.y * h, 8, hl.x * w, hl.y * h, hl.r * w);
            g.addColorStop(0, `rgba(255, 255, 255, ${hl.a * 0.35})`);
            g.addColorStop(1, 'rgba(255, 255, 255, 0)');
            ctx.fillStyle = g;
            ctx.fillRect(0, 0, w, h);
        });

        // 3. 长江与嘉陵江/岷江暗水系曲线
        ctx.save();
        ctx.strokeStyle = 'rgba(130, 168, 215, 0.085)';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(w * 0.06, h * 0.72);
        ctx.bezierCurveTo(w * 0.36, h * 0.84, w * 0.62, h * 0.68, w * 0.96, h * 0.42);
        ctx.stroke();

        ctx.lineWidth = 1.6;
        ctx.beginPath();
        ctx.moveTo(w * 0.74, h * 0.08);
        ctx.quadraticCurveTo(w * 0.8, h * 0.3, w * 0.86, h * 0.48);
        ctx.stroke();
        ctx.restore();

        // 4. 成都 & 重庆真实夜间城市微光星团
        [
            { x: 0.16, y: 0.41, r: w * 0.13 },
            { x: 0.85, y: 0.47, r: w * 0.13 }
        ].forEach((glow) => {
            const g = ctx.createRadialGradient(glow.x * w, glow.y * h, 4, glow.x * w, glow.y * h, glow.r);
            g.addColorStop(0, 'rgba(255, 206, 145, 0.18)');
            g.addColorStop(0.5, 'rgba(255, 180, 110, 0.05)');
            g.addColorStop(1, 'rgba(255, 180, 110, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(glow.x * w, glow.y * h, glow.r, 0, Math.PI * 2);
            ctx.fill();
        });

        cityLights.forEach((pt) => {
            ctx.fillStyle = pt.warm
                ? `rgba(255, 214, 162, ${pt.alpha})`
                : `rgba(210, 228, 255, ${pt.alpha * 0.8})`;
            ctx.beginPath();
            ctx.arc(pt.x * w, pt.y * h, pt.r, 0, Math.PI * 2);
            ctx.fill();
        });

        // 5. 成渝既有铁路平滑曲线（精致银白微光丝线）
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        const samples = 48;
        for (let s = 0; s <= samples; s++) {
            const pt = sampleRoute(s / samples, nodes, w, h);
            if (s === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
        }
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.09)';
        ctx.lineWidth = 7;
        ctx.stroke();

        ctx.strokeStyle = 'rgba(235, 242, 255, 0.72)';
        ctx.lineWidth = 1.8;
        ctx.stroke();

        // 温润脉冲光点沿成渝线缓缓流过
        const pFlow = (state.elapsed * 0.18) % 1;
        const fPt = sampleRoute(pFlow, nodes, w, h);
        const fg = ctx.createRadialGradient(fPt.x, fPt.y, 1, fPt.x, fPt.y, 20);
        fg.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
        fg.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(fPt.x, fPt.y, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        // 6. 克制的枢纽节点与地名
        nodes.forEach((n, i) => {
            const isStart = i === 0;
            const isEnd = i === nodes.length - 1;
            if (!isStart && !isEnd && !n.major) return;

            const x = n.x * w;
            const y = n.y * h;

            if (isStart || isEnd) {
                const rr = 10 + Math.sin(state.elapsed * 2.4 + i) * 3;
                ctx.beginPath();
                ctx.arc(x, y, rr, 0, Math.PI * 2);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
                ctx.lineWidth = 1;
                ctx.stroke();
            }

            ctx.beginPath();
            ctx.arc(x, y, isStart || isEnd ? 4.2 : 2.6, 0, Math.PI * 2);
            ctx.fillStyle = isStart || isEnd ? '#ffffff' : 'rgba(255, 255, 255, 0.55)';
            ctx.fill();

            const name = isStart ? stName(state.originId) : isEnd ? stName(state.destId) : state.lang === 'en' ? n.en : n.zh;
            ctx.font = isStart || isEnd ? '500 13px -apple-system, "Noto Sans SC", sans-serif' : '400 11px -apple-system, "Noto Sans SC", sans-serif';
            ctx.fillStyle = isStart || isEnd ? 'rgba(255, 255, 255, 0.92)' : 'rgba(255, 255, 255, 0.45)';
            ctx.textAlign = 'center';
            ctx.fillText(name, x, y - (isStart || isEnd ? 15 : 10));
        });

        // 7. 沿线静默流动的空闲座舱微点
        idlePods.forEach((pod) => {
            pod.t += pod.speed * dt;
            if (pod.t > 1) pod.t = 0;
            if (pod.t < 0) pod.t = 1;
            const pt = sampleRoute(pod.t, nodes, w, h);
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 2.2, 0, Math.PI * 2);
            ctx.fillStyle = 'rgba(186, 230, 253, 0.65)';
            ctx.fill();
        });

        // 8. 调度中：优雅追踪专属座舱（多舱展示平滑道岔汇合）
        if (isDispatch) {
            const p = state.dispatchP;
            const podPt = sampleRoute(0.24 * (1 - p), nodes, w, h);

            const halo = ctx.createRadialGradient(podPt.x, podPt.y, 1, podPt.x, podPt.y, 20);
            halo.addColorStop(0, 'rgba(110, 231, 183, 0.72)');
            halo.addColorStop(1, 'rgba(110, 231, 183, 0)');
            ctx.fillStyle = halo;
            ctx.beginPath();
            ctx.arc(podPt.x, podPt.y, 20, 0, Math.PI * 2);
            ctx.fill();

            ctx.beginPath();
            ctx.arc(podPt.x, podPt.y, 4.5, 0, Math.PI * 2);
            ctx.fillStyle = '#ffffff';
            ctx.fill();

            const units = FORMATIONS[state.formation].units;
            if (units >= 2) {
                const merge = Math.max(0, 1 - p / 0.55);
                const cx = podPt.x + 14 + merge * 48;
                const cy = podPt.y - merge * 36;
                ctx.beginPath();
                ctx.arc(cx, cy, 3.8, 0, Math.PI * 2);
                ctx.fillStyle = '#fcd34d';
                ctx.fill();
            }
            if (units >= 3) {
                const merge3 = Math.max(0, 1 - p / 0.65);
                const cx3 = podPt.x + 26 + merge3 * 64;
                const cy3 = podPt.y + merge3 * 34;
                ctx.beginPath();
                ctx.arc(cx3, cy3, 3.8, 0, Math.PI * 2);
                ctx.fillStyle = '#fcd34d';
                ctx.fill();
            }
        }

        ctx.restore();
    }

    // 气垫起升实景
    function renderLift() {
        const { w, h, dpr } = fitCanvas(liftCanvas);
        const ctx = liftCtx;
        ctx.save();
        ctx.scale(dpr, dpr);
        ctx.clearRect(0, 0, w, h);

        const idx = Math.min(LIFT_COUNT - 1, Math.floor(state.liftP * (LIFT_COUNT - 1)));
        let img = liftFrames[idx];
        if (!img) {
            for (let d = 1; d < LIFT_COUNT; d++) {
                if (liftFrames[idx - d]) { img = liftFrames[idx - d]; break; }
                if (liftFrames[idx + d]) { img = liftFrames[idx + d]; break; }
            }
        }

        if (img) {
            const ar = img.naturalWidth / Math.max(1, img.naturalHeight);
            const br = w / Math.max(1, h);
            let dw, dh;
            if (ar > br) { dw = w * 0.9; dh = dw / ar; }
            else { dh = h * 0.72; dw = dh * ar; }
            ctx.drawImage(img, (w - dw) * 0.5, h * 0.54 - dh * 0.5, dw, dh);
        }

        // 柔和气垫微雾气流
        const intensity = Math.min(1, state.liftP * 1.2);
        const baseY = h * 0.71;
        for (let i = 0; i < 24; i++) {
            const side = i % 2 === 0 ? 1 : -1;
            const ph = (state.elapsed * 1.15 + i * 0.23) % 1;
            const px = w * 0.5 + side * (w * 0.08 + ph * w * 0.3);
            const py = baseY + Math.sin(ph * 6 + i) * 5 + ph * 10;
            const r = (1 - ph) * 14 + 4;
            const g = ctx.createRadialGradient(px, py, 0, px, py, r);
            g.addColorStop(0, `rgba(210, 232, 255, ${(1 - ph) * 0.16 * intensity})`);
            g.addColorStop(1, 'rgba(210, 232, 255, 0)');
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(px, py, r, 0, Math.PI * 2);
            ctx.fill();
        }

        ctx.restore();
    }

    // 电影级写实第一人称全景车窗（大气透视 + 多层雾山 + 散景灯火 + 路灯拖影）
    function renderWindow(dt) {
        const { w, h, dpr } = fitCanvas(winCanvas);
        const ctx = winCtx;
        ctx.save();
        ctx.scale(dpr, dpr);

        const speed = getSpeed(state.cruiseP);
        windowTravel += speed * dt * 2.4;

        // 1. 电影大气天空渐变
        const horizon = h * 0.67;
        const skyGrad = ctx.createLinearGradient(0, 0, 0, horizon + h * 0.08);
        if (state.sky === 'night') {
            skyGrad.addColorStop(0, '#04060b');
            skyGrad.addColorStop(0.55, '#0a101d');
            skyGrad.addColorStop(1, '#151e30');
        } else if (state.sky === 'dawn') {
            skyGrad.addColorStop(0, '#132035');
            skyGrad.addColorStop(0.52, '#3a5675');
            skyGrad.addColorStop(0.84, '#b8947d');
            skyGrad.addColorStop(1, '#e6c5a5');
        } else {
            // dusk 写实暮色
            skyGrad.addColorStop(0, '#090e1c');
            skyGrad.addColorStop(0.45, '#1d243b');
            skyGrad.addColorStop(0.76, '#5c3c4c');
            skyGrad.addColorStop(1, '#b86c52');
        }
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, w, h);

        // 柔和低云与暮光辉散
        if (state.sky !== 'night') {
            const gx = state.sky === 'dawn' ? w * 0.72 : w * 0.3;
            const gy = horizon - h * 0.08;
            const sun = ctx.createRadialGradient(gx, gy, 8, gx, gy, w * 0.42);
            sun.addColorStop(0, 'rgba(255, 210, 165, 0.36)');
            sun.addColorStop(0.45, 'rgba(220, 130, 95, 0.12)');
            sun.addColorStop(1, 'rgba(220, 130, 95, 0)');
            ctx.fillStyle = sun;
            ctx.fillRect(0, 0, w, horizon + 40);
        }

        // 2. 三层大气透视远山（由川西平原渐变为巴渝连绵山峦）
        const p = state.cruiseP;
        const mtnScale = isRev() ? 1 - p * 0.55 : 0.45 + p * 0.55;
        const layers = [
            { speed: 0.016, amp: 0.13 * mtnScale, base: horizon - h * 0.08, freq: 0.0028, color: state.sky === 'dawn' ? 'rgba(32, 46, 70, 0.55)' : 'rgba(18, 24, 38, 0.6)' },
            { speed: 0.042, amp: 0.11 * mtnScale, base: horizon - h * 0.04, freq: 0.0044, color: state.sky === 'dawn' ? 'rgba(21, 30, 48, 0.78)' : 'rgba(12, 16, 26, 0.82)' },
            { speed: 0.095, amp: 0.08 * mtnScale, base: horizon + h * 0.01, freq: 0.0068, color: '#080a10' }
        ];

        layers.forEach((ly, li) => {
            const shift = windowTravel * ly.speed;
            ctx.beginPath();
            ctx.moveTo(0, h);
            for (let x = 0; x <= w + 24; x += 24) {
                const nx = (x + shift) * ly.freq + li * 3.1;
                const ridge = Math.sin(nx) * 0.5 + Math.sin(nx * 2.1 + 1.4) * 0.3 + Math.cos(nx * 0.65) * 0.25;
                ctx.lineTo(x, ly.base - ridge * h * ly.amp);
            }
            ctx.lineTo(w, h);
            ctx.closePath();
            ctx.fillStyle = ly.color;
            ctx.fill();
        });

        // 山脚自然薄雾带
        const mist = ctx.createLinearGradient(0, horizon - h * 0.1, 0, horizon + h * 0.06);
        mist.addColorStop(0, 'rgba(180, 195, 220, 0)');
        mist.addColorStop(0.55, state.sky === 'night' ? 'rgba(40, 56, 86, 0.18)' : 'rgba(235, 190, 160, 0.16)');
        mist.addColorStop(1, 'rgba(8, 10, 14, 0)');
        ctx.fillStyle = mist;
        ctx.fillRect(0, horizon - h * 0.1, w, h * 0.18);

        // 3. 地平线江面与深暗路基
        const ground = ctx.createLinearGradient(0, horizon, 0, h);
        ground.addColorStop(0, '#0a0d14');
        ground.addColorStop(0.35, '#07090e');
        ground.addColorStop(1, '#040507');
        ctx.fillStyle = ground;
        ctx.fillRect(0, horizon, w, h - horizon);

        // 4. 光学景深散景（Bokeh）万家灯火 + 水面倒影（两端成渝都市圈更密，丘陵段稀疏）
        const cityFactor = p < 0.28 || p > 0.66 ? 1 : 0.32;
        const nightBoost = state.sky === 'night' ? 1.15 : state.sky === 'dusk' ? 0.9 : 0.42;

        bokehLights.forEach((bk, idx) => {
            if ((idx / bokehLights.length) > cityFactor) return;
            const speedMul = 0.12 + bk.depth * 0.45;
            const bx = ((bk.x * w - windowTravel * speedMul) % (w + 80) + (w + 80)) % (w + 80) - 40;
            const by = bk.y * h;
            const flicker = 0.85 + Math.sin(state.elapsed * 2.5 + bk.phase) * 0.15;
            const alpha = (0.28 + bk.depth * 0.4) * nightBoost * flicker;

            const colorRGB = bk.hue === 'warm'
                ? '255, 204, 142'
                : bk.hue === 'cool'
                    ? '205, 226, 255'
                    : '255, 118, 118';

            // 柔焦散景圆斑
            const g = ctx.createRadialGradient(bx, by, 0, bx, by, bk.r);
            g.addColorStop(0, `rgba(${colorRGB}, ${alpha})`);
            g.addColorStop(0.45, `rgba(${colorRGB}, ${alpha * 0.45})`);
            g.addColorStop(1, `rgba(${colorRGB}, 0)`);
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(bx, by, bk.r, 0, Math.PI * 2);
            ctx.fill();

            // 水面/湿润地面拉长微倒影
            if (by > horizon - 8) {
                const refH = bk.r * 3.4;
                const rg = ctx.createLinearGradient(bx, by + 4, bx, by + 4 + refH);
                rg.addColorStop(0, `rgba(${colorRGB}, ${alpha * 0.24})`);
                rg.addColorStop(1, `rgba(${colorRGB}, 0)`);
                ctx.fillStyle = rg;
                ctx.fillRect(bx - bk.r * 0.45, by + 4, bk.r * 0.9, refH);
            }
        });

        // 5. 高速动感近景：沿线柔焦路灯拉丝拖影（速度越快拖影越长）
        const streakCount = 10;
        const speedNorm = speed / 200;
        for (let i = 0; i < streakCount; i++) {
            const lane = i / streakCount;
            const sy = horizon + 26 + lane * (h - horizon - 38);
            const len = 36 + speedNorm * (140 + lane * 140);
            const sx = w - (((windowTravel * (1.8 + lane * 1.4) + i * 270) % (w + len * 2)) - len);

            const lg = ctx.createLinearGradient(sx, sy, sx + len, sy);
            const col = i % 3 === 0 ? '255, 212, 160' : '215, 232, 255';
            const op = (0.08 + speedNorm * 0.16) * (0.5 + lane * 0.5);
            lg.addColorStop(0, `rgba(${col}, 0)`);
            lg.addColorStop(0.5, `rgba(${col}, ${op})`);
            lg.addColorStop(1, `rgba(${col}, 0)`);
            ctx.fillStyle = lg;
            ctx.fillRect(sx, sy, len, 1.5 + lane * 1.2);
        }

        // 6. 极轻微的高速掠过暗影立柱（虚化前景感）
        const poleSpacing = 440;
        const poleX = w - ((windowTravel * 2.9) % poleSpacing);
        for (let px = poleX; px > -40; px -= poleSpacing) {
            const pg = ctx.createLinearGradient(px - 10, 0, px + 10, 0);
            pg.addColorStop(0, 'rgba(4, 5, 8, 0)');
            pg.addColorStop(0.5, 'rgba(4, 5, 8, 0.42)');
            pg.addColorStop(1, 'rgba(4, 5, 8, 0)');
            ctx.fillStyle = pg;
            ctx.fillRect(px - 10, 0, 20, h);
        }

        ctx.restore();
    }

    // ==============================
    // 10. 主渲染循环
    // ==============================

    function loop(now) {
        const dt = Math.min(0.05, (now - state.lastTime) / 1000);
        state.lastTime = now;
        state.elapsed += dt;

        if (state.subPhase === 'map') {
            renderMap(dt);
        } else if (state.subPhase === 'dispatch') {
            state.dispatchP = Math.min(1, state.dispatchP + dt * 0.27);
            updateDispatchProgressUI(state.dispatchP);
            renderMap(dt);
            if (state.dispatchP >= 1) {
                enterDock();
            }
        } else if (state.subPhase === 'lift') {
            state.liftP = Math.min(1, state.liftP + dt * 0.31);
            updateLiftUI(state.liftP);
            renderLift();
            if (state.liftP >= 1) {
                enterWindow();
            }
        } else if (state.subPhase === 'window') {
            state.cruiseP = Math.min(1, state.cruiseP + dt * 0.045);
            updateWindowUI(state.cruiseP);
            renderWindow(dt);
            if (state.cruiseP >= 1) {
                setPhase(3);
                if (state.autoPlay) stopAuto();
            }
        }

        requestAnimationFrame(loop);
    }

    // ==============================
    // 11. 极简一键演示模式
    // ==============================

    function stopAuto() {
        state.autoPlay = false;
        if (state.autoTimer) {
            clearTimeout(state.autoTimer);
            state.autoTimer = null;
        }
        $('autoplay-btn').classList.remove('playing');
        $('autoplay-label').textContent = t('top.demo');
    }

    function startAuto() {
        stopAuto();
        state.autoPlay = true;
        $('autoplay-btn').classList.add('playing');
        $('autoplay-label').textContent = t('top.stop');

        setPhase(0);
        state.autoTimer = setTimeout(() => {
            if (!state.autoPlay) return;
            state.formation = 'dual';
            state.liveryId = 'mica-blue';
            syncAllCopy();
            state.autoTimer = setTimeout(() => {
                if (!state.autoPlay) return;
                setPhase(1);
                watchAuto();
            }, 1100);
        }, 850);
    }

    function watchAuto() {
        if (!state.autoPlay) return;
        state.autoTimer = setTimeout(() => {
            if (!state.autoPlay) return;
            if (state.subPhase === 'dock' && !state.dockUnlocked) {
                state.autoTimer = setTimeout(() => {
                    if (state.autoPlay && state.subPhase === 'dock') triggerUnlock();
                    watchAuto();
                }, 1700);
                return;
            }
            if (state.subPhase === 'window') {
                if (state.cruiseP > 0.28 && state.cruiseP < 0.38 && state.ambient !== 'amber') {
                    state.ambient = 'amber';
                    state.tint = 34;
                    applyCabinStyle();
                } else if (state.cruiseP > 0.56 && state.cruiseP < 0.66 && state.sky !== 'night') {
                    state.sky = 'night';
                    state.tint = 6;
                    applyCabinStyle();
                }
            }
            if (state.phase < 3) watchAuto();
        }, 450);
    }

    // ==============================
    // 12. 事件绑定与启动
    // ==============================

    function bindEvents() {
        phaseDots.forEach((dot) => {
            dot.addEventListener('click', () => {
                stopAuto();
                setPhase(Number(dot.dataset.phase));
            });
        });

        $('lang-btn').addEventListener('click', () => {
            state.lang = state.lang === 'zh' ? 'en' : 'zh';
            localStorage.setItem('lang', state.lang);
            applyLang();
        });

        $('autoplay-btn').addEventListener('click', () => {
            if (state.autoPlay) stopAuto();
            else startAuto();
        });

        $('origin-select').addEventListener('change', (e) => {
            stopAuto();
            state.originId = e.target.value;
            syncAllCopy();
        });

        $('dest-select').addEventListener('change', (e) => {
            stopAuto();
            state.destId = e.target.value;
            syncAllCopy();
        });

        $('swap-btn').addEventListener('click', () => {
            stopAuto();
            const tmp = state.originId;
            state.originId = state.destId;
            state.destId = tmp;
            populateStations();
            syncAllCopy();
        });

        document.querySelectorAll('#time-mode-seg .seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                stopAuto();
                state.bookingMode = btn.dataset.mode;
                syncAllCopy();
            });
        });

        document.querySelectorAll('#sched-days .pill-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                stopAuto();
                state.schedDay = Number(btn.dataset.day);
                if (state.schedDay > 0 && state.schedTime === defaultSchedTime()) {
                    state.schedTime = '08:30';
                }
                syncAllCopy();
            });
        });

        $('sched-time-input').addEventListener('change', (e) => {
            stopAuto();
            if (e.target.value) {
                state.schedTime = e.target.value;
                syncAllCopy();
            }
        });

        document.querySelectorAll('#formation-seg .seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                stopAuto();
                state.formation = btn.dataset.formation;
                syncAllCopy();
            });
        });

        $('confirm-book-btn').addEventListener('click', () => {
            stopAuto();
            setPhase(1);
        });

        $('skip-to-dock-btn').addEventListener('click', () => {
            stopAuto();
            enterDock();
        });

        initSlider();

        $('tint-range').addEventListener('input', (e) => {
            stopAuto();
            state.tint = Number(e.target.value);
            applyCabinStyle();
        });

        document.querySelectorAll('#sky-seg .inline-seg-btn').forEach((btn) => {
            btn.addEventListener('click', () => {
                stopAuto();
                state.sky = btn.dataset.sky;
                applyCabinStyle();
            });
        });

        document.querySelectorAll('#amb-dots .amb-dot').forEach((btn) => {
            btn.addEventListener('click', () => {
                stopAuto();
                state.ambient = btn.dataset.amb;
                applyCabinStyle();
            });
        });

        $('temp-minus').addEventListener('click', () => {
            stopAuto();
            state.temp = Math.max(18, state.temp - 1);
            applyCabinStyle();
        });

        $('temp-plus').addEventListener('click', () => {
            stopAuto();
            state.temp = Math.min(26, state.temp + 1);
            applyCabinStyle();
        });

        $('arrive-now-btn').addEventListener('click', () => {
            stopAuto();
            setPhase(3);
        });

        $('return-btn').addEventListener('click', () => {
            stopAuto();
            const tmp = state.originId;
            state.originId = state.destId;
            state.destId = tmp;
            populateStations();
            setPhase(0);
        });
    }

    state.schedTime = defaultSchedTime();
    updateClock();
    setInterval(updateClock, 20000);
    bindEvents();
    applyLang();
    setPhase(0);
    requestAnimationFrame(loop);
})();
