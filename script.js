var pages = document.querySelectorAll('.page');
var cur = 1, total = pages.length;
var landing = document.getElementById('landing');
var main = document.getElementById('resumeMain');
var nav = document.getElementById('topNav');
var pnav = document.getElementById('pageNav');
var prevB = document.getElementById('prevBtn');
var nextB = document.getElementById('nextBtn');
var pgNum = document.getElementById('pgNum');
var entered = false;

// Enter the portfolio (from landing click, button, key press, or deep link)
function enter(startPage) {
    if (entered) return;
    entered = true;
    landing.classList.add('fade-out');
    setTimeout(function() {
        landing.style.display = 'none';
        document.body.style.overflow = 'auto';
        main.classList.remove('hidden');
        main.classList.add('show');
        if (startPage && startPage !== 1) { pages[0].classList.remove('active'); showP(startPage, true); }
        setTimeout(function() {
            nav.classList.add('show');
            pnav.classList.add('show');
            revealPage();
        }, 300);
    }, 700);
}

document.getElementById('deskWrap').addEventListener('click', function() { enter(); });
document.getElementById('deskWrap').addEventListener('keydown', function(e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); enter(); } });
document.getElementById('enterBtn').addEventListener('click', function(e) { e.preventDefault(); enter(); });

// Deep links: vipult1994.github.io/#experience, #case-studies, #skills, #awards, #testimonials, #articles, #contact
var hashMap = { profile: 1, experience: 2, 'case-studies': 3, cases: 3, skills: 4, awards: 5, testimonials: 6, articles: 7, contact: 8 };
var h = (location.hash || '').replace('#', '').toLowerCase();
if (hashMap[h]) enter(hashMap[h]);

function revealPage() {
    var active = document.querySelector('.page.active');
    if (!active) return;
    var els = active.querySelectorAll('.reveal');
    for (var i = 0; i < els.length; i++) {
        (function(el, idx) {
            setTimeout(function() { el.classList.add('show'); }, 150 + idx * 180);
        })(els[i], i);
    }
}

function goTo(n) {
    if (n < 1 || n > total || n === cur) return;
    var old = document.querySelector('.page.active');
    if (old) {
        old.style.animation = 'slideOut .35s ease forwards';
        setTimeout(function() {
            old.classList.remove('active'); old.style.display = 'none'; old.style.animation = '';
            showP(n);
        }, 350);
    } else showP(n);
}

function showP(n, silent) {
    cur = n;
    var p = pages[n - 1];
    p.style.display = 'block'; p.classList.add('active');
    p.style.animation = 'slideIn .5s ease forwards';
    var els = p.querySelectorAll('.reveal');
    for (var i = 0; i < els.length; i++) {
        (function(el, idx) {
            el.classList.remove('show');
            setTimeout(function() { el.classList.add('show'); }, 120 + idx * 150);
        })(els[i], i);
    }
    updCtrl(); updNav(n);
    if (!silent) window.scrollTo({ top: 0, behavior: 'smooth' });
}

function updCtrl() {
    pgNum.textContent = cur + ' / ' + total;
    prevB.disabled = cur === 1;
    nextB.disabled = cur === total;
}

function updNav(n) {
    var links = document.querySelectorAll('.nav-link');
    for (var i = 0; i < links.length; i++) {
        links[i].classList.toggle('active', parseInt(links[i].getAttribute('data-page')) === n);
    }
}

prevB.addEventListener('click', function() { goTo(cur - 1); });
nextB.addEventListener('click', function() { goTo(cur + 1); });

var navLinks = document.querySelectorAll('.nav-link, .nav-brand');
for (var i = 0; i < navLinks.length; i++) {
    navLinks[i].addEventListener('click', function(e) {
        e.preventDefault(); goTo(parseInt(this.getAttribute('data-page')));
    });
}

document.addEventListener('keydown', function(e) {
    if (!entered) { if (e.key === 'ArrowRight' || e.key === 'Enter') enter(); return; }
    if (e.key === 'ArrowRight') goTo(cur + 1);
    if (e.key === 'ArrowLeft') goTo(cur - 1);
});

// Toggle experience cards
function toggle(head) {
    var body = head.nextElementSibling;
    var isOpen = body.classList.contains('open');
    var page = head.closest('.page');
    var allBodies = page.querySelectorAll('.tl-body.open');
    for (var i = 0; i < allBodies.length; i++) {
        allBodies[i].classList.remove('open');
        allBodies[i].previousElementSibling.classList.remove('open');
    }
    if (!isOpen) { body.classList.add('open'); head.classList.add('open'); }
}

updCtrl();
