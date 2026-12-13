
// Подключение Telegram Mini App

const tg = window.Telegram?.WebApp;

if (tg) {
    tg.ready();
    tg.expand();
    try { if (tg.initData && tg.isVersionAtLeast?.("8.0")) tg.requestFullscreen?.(); } catch {}
    tg.setHeaderColor('#091831');
    tg.setBackgroundColor('#091831');
}

// Обратный отсчёт до Нового года

function updateCountdown() {
    const now = new Date();

    const newYear = new Date(
        now.getFullYear() + 1, 0, 1
    );

    const distance = newYear - now;

    const days = Math.floor(
        distance / 86400000
    );

    const hours = Math.floor(
        distance / 3600000 % 24
    );

    const minutes = Math.floor(
        distance / 60000 % 60
    );

    const seconds = Math.floor(
        distance / 1000 % 60
    );

    const values = {
        days,
        hours,
        minutes,
        seconds
    };

    for (const key in values) {
        document.getElementById(key).textContent =
            String(values[key]).padStart(2, '0');
    }
}

updateCountdown();
setInterval(updateCountdown, 1000);


// Список локаций

const locations = {
    workshop: {
        title: 'Зимняя мастерская',
        image: 'images/workshop.webp'
    },
    house: {
        title: 'Уютный домик',
        image: 'images/house.webp'
    },
    square: {
        title: 'Праздничная площадь',
        image: 'images/square.webp'
    },
    forest: {
        title: 'Лесная поляна',
        image: 'images/forest.webp'
    }
};

const world = document.getElementById('world');
const home = document.getElementById('home');
const locationPage =
    document.getElementById('locationPage');

let transitioning = false;

// Переход между локациями

function openLocation(name) {
    const location = locations[name];

    if (!location || transitioning) return;

    transitioning = true;

    tg?.HapticFeedback?.impactOccurred('light');

    const image = new Image();

    image.onload = () => {
        world.classList.add('fade');

        setTimeout(() => {
            home.hidden = true;
            locationPage.hidden = false;
            for (const [id, place] of Object.entries({
                wishBox: 'square', workshopBox: 'workshop', cozyBox: 'house', forestBox: 'forest'
            })) {
                const panel = document.getElementById(id);
                if (panel) panel.hidden = name !== place;
            }
            setWinterPlayer(name === 'house');

            world.style.backgroundImage =
                `url("${location.image}")`;

            document.getElementById(
                'locationTitle'
            ).textContent = location.title;

            world.classList.remove('fade');

            tg?.BackButton?.show();

            transitioning = false;
        }, 350);
    };

    image.onerror = () => {
        transitioning = false;
        alert('Не найдено изображение: ' +
              location.image);
    };

    image.src = location.image;
}

// Возвращение на главную

function goHome() {
    if (transitioning || !home.hidden) return;

    transitioning = true;
    world.classList.add('fade');

    setTimeout(() => {
        home.hidden = false;
        locationPage.hidden = true;
        setWinterPlayer(false);

        world.style.backgroundImage = '';

        world.classList.remove('fade');

        tg?.BackButton?.hide();

        transitioning = false;
    }, 350);
}

tg?.BackButton?.onClick(goHome);


// Анимация снегопада

const canvas = document.getElementById('snow');
const ctx = canvas.getContext('2d');

let snowflakes = [];

function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    createSnow();
}

function createSnow() {
    const count = window.innerWidth < 768
        ? 65 : 140;

    snowflakes = Array.from(
        { length: count },
        () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * canvas.height,
            radius: Math.random() * 2.5 + 0.5,
            speed: Math.random() * 0.9 + 0.4,
            drift: Math.random() * 0.6 - 0.3,
            opacity: Math.random() * 0.6 + 0.3
        })
    );
}

function animateSnow() {
    ctx.clearRect(
        0, 0, canvas.width, canvas.height
    );

    for (const flake of snowflakes) {
        ctx.beginPath();

        ctx.fillStyle =
            `rgba(255,255,255,${flake.opacity})`;

        ctx.arc(
            flake.x,
            flake.y,
            flake.radius,
            0,
            Math.PI * 2
        );

        ctx.fill();

        flake.y += flake.speed;
        flake.x += flake.drift;

        if (flake.y > canvas.height) {
            flake.y = -5;
            flake.x = Math.random() * canvas.width;
        }

        if (flake.x > canvas.width) flake.x = 0;
        if (flake.x < 0) flake.x = canvas.width;
    }

    requestAnimationFrame(animateSnow);
}

resizeCanvas();

window.addEventListener('resize', resizeCanvas);

if (!window.matchMedia(
    '(prefers-reduced-motion: reduce)'
).matches) {
    animateSnow();
}
// Новогодние желания



function sendWish() {
    const input = document.getElementById('wishInput');
    const message = document.getElementById('wishMessage');

    const wish = input.value.trim();

    if (!wish) {
        message.textContent = 'Сначала напиши желание ♡';
        return;
    }

    const saved = saveLocal('winterWish', wish);
    document.getElementById('forgetWish').hidden = !saved;
    message.textContent = saved ? '✨ Желание загадано и сохранено на этом устройстве!' : '✨ Желание загадано! Сохранение недоступно.';

    input.value = '';

    tg?.HapticFeedback?.notificationOccurred('success');
}
// Зимняя мастерская

function updateCard() {
    const text = document.getElementById('cardInput').value;

    document.getElementById('cardText').textContent =
        text || 'Пусть сбываются мечты!';
}

function changeCard(color) {
    document.getElementById('postcard').style.background =
        color;
}

async function downloadCard() {
    const card = document.getElementById('postcard');

    await document.fonts.ready;

    const image = await html2canvas(card, {
        scale: 3,
        backgroundColor: null
    });

    const link = document.createElement('a');

    link.download = 'new-year-card.png';
    link.href = image.toDataURL('image/png');
    link.click();
}

// Загружаем плеер только в домике; при выходе останавливаем музыку.
const tracks = [
    { title: 'Jingle Bells', file: 'music/jingle-bells.mp3' },
    { title: 'Deck the Halls', file: 'music/deck-the-halls.mp3' },
    { title: 'We Wish You a Merry Christmas', file: 'music/merry-christmas.mp3' }
];
const music = document.getElementById('winterMusic');
const playButton = document.getElementById('playMusic');
const musicStatus = document.getElementById('musicStatus');
let trackIndex = 0;
function loadTrack() {
    music.src = tracks[trackIndex].file;
    document.getElementById('trackTitle').textContent = tracks[trackIndex].title;
    musicStatus.textContent = '';
}
async function playTrack() {
    try { await music.play(); }
    catch (error) { if (error.name !== 'AbortError') musicStatus.textContent = 'Не удалось включить музыку. Проверь папку music.'; }
}
function toggleMusic() { if (music.paused) playTrack(); else music.pause(); }
function switchTrack(step) {
    const playing = !music.paused;
    trackIndex = (trackIndex + step + tracks.length) % tracks.length;
    loadTrack();
    if (playing) playTrack();
}
function setWinterPlayer(active) { if (!active) music.pause(); }
music.addEventListener('play', () => { playButton.textContent = 'Ⅱ'; musicStatus.textContent = ''; });
music.addEventListener('pause', () => { playButton.textContent = '▶'; });
music.addEventListener('ended', () => { switchTrack(1); playTrack(); });
music.volume = 0.4;
document.getElementById('musicVolume').addEventListener('input', e => { music.volume = Number(e.target.value); });
loadTrack();

// Лесная поляна
const giftField = document.getElementById('giftField');
let foundGifts = 0;
let collected = [];
function resetGifts(restore = false) {
    collected = restore ? readGiftProgress() : [];
    if (!restore) saveLocal('winterGifts', '[]');
    foundGifts = collected.length;
    document.getElementById('giftCount').textContent = `Найдено: ${foundGifts} из 7`;
    document.getElementById('giftWin').hidden = foundGifts !== 7;
    document.getElementById('giftRestart').hidden = foundGifts !== 7;
    document.getElementById('giftConfetti').replaceChildren();
    giftField.replaceChildren();
    const spots = [[15,18],[50,15],[84,20],[30,47],[72,48],[17,79],[83,78]];
    spots.forEach(([x,y],i) => {
        if (collected.includes(i)) return;
        const gift = document.createElement('button');
        gift.className = 'hidden-gift';
        gift.textContent = '🎁';
        gift.setAttribute('aria-label', `Подарок ${i+1}`);
        gift.style.left = `${x + Math.random()*8-4}%`;
        gift.style.top = `${y + Math.random()*8-4}%`;
        gift.addEventListener('click', () => {
            const spark = document.createElement('span');
            spark.className = 'gift-spark';
            spark.textContent = '✦ ✧ ✦';
            spark.style.left = gift.style.left;
            spark.style.top = gift.style.top;
            giftField.append(spark);
            setTimeout(() => spark.remove(), 650);
            gift.remove();
            collected.push(i);
            saveLocal('winterGifts', JSON.stringify(collected));
            foundGifts++;
            document.getElementById('giftCount').textContent = `Найдено: ${foundGifts} из 7`;
            if (foundGifts === 7) {
                document.getElementById('giftWin').hidden = false;
                document.getElementById('giftRestart').hidden = false;
                if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
                    const confetti = document.getElementById('giftConfetti');
                    for(let k=0;k<35;k++) {
                        const piece = document.createElement('span');
                        piece.style.left = `${Math.random()*100}%`;
                        piece.style.background = ['#ffd69a','#e85c65','#82c5a0','#fff'][k%4];
                        piece.style.animationDelay = `${Math.random()*0.7}s`;
                        confetti.append(piece);
                        setTimeout(()=>piece.remove(), 3000);
                    }
                }
            }
        });
        giftField.append(gift);
    });
}
resetGifts(true);

function saveLocal(key, value) { try { localStorage.setItem(key,value); return true; } catch { return false; } }
function readLocal(key) { try { return localStorage.getItem(key); } catch { return null; } }
function readGiftProgress() { try { const a = JSON.parse(readLocal('winterGifts') || '[]'); return Array.isArray(a) ? [...new Set(a.filter(n => Number.isInteger(n) && n >= 0 && n < 7))] : []; } catch { return []; } }
function forgetWish() { try { localStorage.removeItem('winterWish'); } catch { return; } document.getElementById('forgetWish').hidden = true; document.getElementById('wishMessage').textContent = 'Желание удалено с устройства.'; }
if (readLocal('winterWish')) { document.getElementById('wishMessage').textContent = '♡ Твоё желание сохранено на этом устройстве.'; document.getElementById('forgetWish').hidden = false; }
async function shareWorld() {
    const status = document.getElementById('shareStatus');
    if (location.protocol !== 'https:' || ['localhost','127.0.0.1'].includes(location.hostname)) { status.textContent = 'Поделиться можно после публикации сайта.'; return; }
    const url = location.origin + location.pathname;
    try {
        if (tg?.initData && tg.openTelegramLink) tg.openTelegramLink('https://t.me/share/url?url='+encodeURIComponent(url)+'&text='+encodeURIComponent('Зимний мир ❄'));
        else if (navigator.share) await navigator.share({title:'Зимний мир',url});
        else { await navigator.clipboard.writeText(url); status.textContent = 'Ссылка скопирована!'; }
    } catch(e) { if(e.name !== 'AbortError') status.textContent = 'Не удалось поделиться ссылкой.'; }
}
setTimeout(() => document.getElementById('winterLoader').classList.add('loaded'), 650);
