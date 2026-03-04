const navbar = document.getElementById('navbar');
const navLinks = document.querySelector('.nav-links');
const hamburger = document.querySelector('.hamburger');
const themeToggle = document.getElementById('themeToggle');
const themeMeta = document.querySelector('meta[name="theme-color"]');
const contactForm = document.getElementById('contactForm');
const formStatus = document.getElementById('formStatus');
const printCvButton = document.getElementById('printCvButton');
const scrollProgress = document.createElement('div');
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const secretUnlockedKey = 'portfolio_secret_unlocked_v2';
const secretBestTimeKey = 'portfolio_secret_best_time_ms_v2';
const secretLastTimeKey = 'portfolio_secret_last_time_ms_v2';

let audioContext;
function playTone(frequency, durationMs, type = 'sine', volume = 0.06) {
    try {
        audioContext = audioContext || new (window.AudioContext || window.webkitAudioContext)();
        const ctx = audioContext;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = type;
        osc.frequency.value = frequency;
        gain.gain.value = volume;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => {
            osc.stop();
        }, durationMs);
    } catch {
        // Audio is optional; ignore if blocked.
    }
}

function playUnlockChime() {
    playTone(440, 80, 'triangle', 0.05);
    setTimeout(() => playTone(660, 90, 'triangle', 0.05), 90);
    setTimeout(() => playTone(880, 120, 'triangle', 0.05), 200);
}

let puzzleHud;
let puzzleHudRaf;

function ensurePuzzleHud() {
    if (puzzleHud) {
        return puzzleHud;
    }

    puzzleHud = document.createElement('div');
    puzzleHud.className = 'puzzle-hud';
    puzzleHud.setAttribute('role', 'status');
    puzzleHud.setAttribute('aria-live', 'polite');
    puzzleHud.innerHTML = `
        <div class="puzzle-hud-title">SECRET CHALLENGE</div>
        <div class="puzzle-hud-row"><span class="puzzle-hud-k">Difficulty</span><span class="puzzle-hud-v" id="puzzleDifficulty">S+ (Earned)</span></div>
        <div class="puzzle-hud-row"><span class="puzzle-hud-k">Status</span><span class="puzzle-hud-v" id="puzzleStatus">Idle</span></div>
        <div class="puzzle-hud-row"><span class="puzzle-hud-k">Progress</span><span class="puzzle-hud-v" id="puzzleProgress">0%</span></div>
        <div class="puzzle-hud-row"><span class="puzzle-hud-k">Timer</span><span class="puzzle-hud-v" id="puzzleTimer">00.00s</span></div>
        <div class="puzzle-hud-row puzzle-hud-sub"><span class="puzzle-hud-k">Hint</span><span class="puzzle-hud-v" id="puzzleHint">—</span></div>
    `;
    document.body.appendChild(puzzleHud);
    return puzzleHud;
}

function setPuzzleHud({ status, progress, hint, elapsedMs } = {}) {
    const hud = ensurePuzzleHud();
    const statusEl = hud.querySelector('#puzzleStatus');
    const progressEl = hud.querySelector('#puzzleProgress');
    const timerEl = hud.querySelector('#puzzleTimer');
    const hintEl = hud.querySelector('#puzzleHint');

    if (statusEl && status !== undefined) {
        statusEl.textContent = status;
    }
    if (progressEl && progress !== undefined) {
        progressEl.textContent = progress;
    }
    if (hintEl && hint !== undefined) {
        hintEl.textContent = hint;
    }
    if (timerEl && elapsedMs !== undefined) {
        timerEl.textContent = `${(elapsedMs / 1000).toFixed(2)}s`;
    }
}

function startPuzzleTimer(getElapsedMs) {
    stopPuzzleTimer();
    const tick = () => {
        setPuzzleHud({ elapsedMs: getElapsedMs() });
        puzzleHudRaf = requestAnimationFrame(tick);
    };
    puzzleHudRaf = requestAnimationFrame(tick);
}

function stopPuzzleTimer() {
    if (puzzleHudRaf) {
        cancelAnimationFrame(puzzleHudRaf);
        puzzleHudRaf = undefined;
    }
}

function ensureRewardBadge() {
    const logo = document.querySelector('.logo-text');
    if (!logo) {
        return;
    }
    const existing = document.querySelector('.reward-badge');
    if (existing) {
        return;
    }
    const badge = document.createElement('span');
    badge.className = 'reward-badge';
    badge.textContent = 'UNLOCKED';
    badge.setAttribute('aria-label', 'Secret challenge unlocked');
    logo.insertAdjacentElement('afterend', badge);
}

function init() {
    initThemeToggle();
    initNavigation();
    initScrollProgress();
    initSkillsAnimation();
    initContactForm();
    initCvPrint();
    initSmoothScrolling();
    initScrollAnimations();
    initHeroEnhancements();
    initStackFlow();
    updateFooterYear();
    updateGreeting();
    initEasterEgg();
    restoreSecretState();
}

function initThemeToggle() {
    if (!themeToggle) {
        return;
    }

    const savedTheme = localStorage.getItem('portfolio_theme');
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    const initialTheme = savedTheme || systemTheme;

    applyTheme(initialTheme);

    themeToggle.addEventListener('click', () => {
        const nextTheme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(nextTheme);
        localStorage.setItem('portfolio_theme', nextTheme);
    });
}

function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    if (themeMeta) {
        themeMeta.setAttribute('content', theme === 'dark' ? '#0b1e14' : '#edfdf5');
    }

    if (!themeToggle) {
        return;
    }

    const icon = themeToggle.querySelector('i');
    const label = themeToggle.querySelector('.theme-toggle-text');

    if (theme === 'dark') {
        if (icon) {
            icon.className = 'fas fa-sun';
        }
        if (label) {
            label.textContent = 'Light';
        }
        return;
    }

    if (icon) {
        icon.className = 'fas fa-moon';
    }
    if (label) {
        label.textContent = 'Dark';
    }
}

function initNavigation() {
    if (!navbar || !navLinks || !hamburger) {
        return;
    }

    hamburger.addEventListener('click', () => {
        const isOpen = navLinks.classList.toggle('active');
        hamburger.classList.toggle('active', isOpen);
        hamburger.setAttribute('aria-expanded', String(isOpen));
    });

    document.querySelectorAll('.nav-links a').forEach((item) => {
        item.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.classList.remove('active');
            hamburger.setAttribute('aria-expanded', 'false');
        });
    });
}

function initScrollProgress() {
    scrollProgress.className = 'scroll-progress';
    document.body.appendChild(scrollProgress);

    let ticking = false;

    const onScroll = () => {
        if (ticking) {
            return;
        }

        ticking = true;
        requestAnimationFrame(() => {
            const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
            const scrolled = scrollHeight > 0 ? (window.scrollY / scrollHeight) * 100 : 0;
            scrollProgress.style.width = `${scrolled}%`;

            if (navbar) {
                navbar.classList.toggle('scrolled', window.scrollY > 50);
            }

            ticking = false;
        });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
}

function initSkillsAnimation() {
    const skillBars = document.querySelectorAll('.level-fill[data-level]');
    if (!skillBars.length) {
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            const fill = entry.target;
            const level = fill.dataset.level || '0';
            fill.style.width = `${level}%`;
            obs.unobserve(fill);
        });
    }, { threshold: 0.35, rootMargin: '0px 0px -40px 0px' });

    skillBars.forEach((bar) => {
        bar.style.width = '0%';
        observer.observe(bar);
    });
}

function initContactForm() {
    if (!contactForm) {
        return;
    }

    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();

        const name = document.getElementById('name')?.value.trim();
        const email = document.getElementById('email')?.value.trim();
        const subject = document.getElementById('subject')?.value.trim();
        const message = document.getElementById('message')?.value.trim();

        if (!name || !email || !subject || !message) {
            setFormStatus('Please fill in all fields.', 'error');
            showMessage('Please fill in all fields.', 'error');
            return;
        }

        if (!isValidEmail(email)) {
            setFormStatus('Please enter a valid email address.', 'error');
            showMessage('Please enter a valid email address.', 'error');
            return;
        }

        setFormStatus('Message sent successfully. I will get back to you soon.', 'success');
        showMessage('Message sent successfully. I will get back to you soon.', 'success');
        contactForm.reset();
    });
}

function initCvPrint() {
    if (!printCvButton) {
        return;
    }

    printCvButton.addEventListener('click', () => {
        const cvSheet = document.querySelector('#cv .cv-sheet');
        if (!cvSheet) {
            window.print();
            return;
        }

        const title = document.title;
        const stylesHref = document.querySelector('link[rel="stylesheet"][href*="styles.css"]')?.getAttribute('href') || 'styles.css';

        const printWindow = window.open('', '_blank', 'noopener,noreferrer,width=980,height=700');
        if (!printWindow) {
            window.print();
            return;
        }

        printWindow.document.open();
        printWindow.document.write(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} — CV</title>
  <link rel="stylesheet" href="${stylesHref}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Bangers&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body>
  <main>
    <section class="cv" id="cv">
      <div class="container" style="width: min(1160px, 92%); margin: 0 auto;">
        ${cvSheet.outerHTML}
      </div>
    </section>
  </main>
  <script>
    window.addEventListener('load', () => {
      setTimeout(() => window.print(), 200);
    });
  </script>
</body>
</html>
        `);
        printWindow.document.close();
    });
}

function escapeHtml(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#039;');
}

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return re.test(email);
}

function setFormStatus(message, type) {
    if (!formStatus) {
        return;
    }

    formStatus.textContent = message;
    formStatus.classList.remove('success', 'error');
    formStatus.classList.add(type);
}

function showMessage(message, type) {
    document.querySelectorAll('.message').forEach((msg) => msg.remove());

    const messageDiv = document.createElement('div');
    messageDiv.className = `message message-${type}`;
    messageDiv.textContent = message;
    document.body.appendChild(messageDiv);

    setTimeout(() => {
        messageDiv.classList.add('show');
    }, 10);

    setTimeout(() => {
        messageDiv.classList.remove('show');
        setTimeout(() => messageDiv.remove(), 300);
    }, 3000);
}

function initSmoothScrolling() {
    const links = document.querySelectorAll('a[href^="#"]');

    links.forEach((link) => {
        link.addEventListener('click', (e) => {
            const targetId = link.getAttribute('href');
            if (!targetId || targetId === '#') {
                return;
            }

            const targetElement = document.querySelector(targetId);
            if (!targetElement) {
                return;
            }

            e.preventDefault();
            const offsetTop = targetElement.offsetTop - 70;
            window.scrollTo({ top: offsetTop, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        });
    });
}

function initScrollAnimations() {
    const sections = document.querySelectorAll('section:not(#home)');
    if (!sections.length || prefersReducedMotion) {
        return;
    }

    const observer = new IntersectionObserver((entries, obs) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) {
                return;
            }

            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
            obs.unobserve(entry.target);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -30px 0px' });

    sections.forEach((section) => {
        section.style.opacity = '0';
        section.style.transform = 'translateY(24px)';
        section.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(section);
    });
}

function initHeroEnhancements() {
    if (prefersReducedMotion) {
        return;
    }

    const codeLines = document.querySelectorAll('.code-line');
    codeLines.forEach((line, index) => {
        setTimeout(() => {
            line.style.animation = 'type 1.4s steps(40) both';
        }, index * 300);
    });

    const heroVisual = document.querySelector('.developer-avatar');
    if (!heroVisual) {
        return;
    }

    let ticking = false;

    const onScroll = () => {
        if (ticking) {
            return;
        }

        ticking = true;
        requestAnimationFrame(() => {
            heroVisual.style.transform = `translateY(${window.scrollY * 0.22}px)`;
            ticking = false;
        });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
}

function updateFooterYear() {
    const yearElement = document.querySelector('.footer-copyright p');
    if (!yearElement) {
        return;
    }

    const currentYear = new Date().getFullYear();
    yearElement.innerHTML = `&copy; ${currentYear} Muhammed Anshad K. All rights reserved.`;
}

function updateGreeting() {
    const hour = new Date().getHours();
    const greetingText = document.querySelector('.greeting-text');

    if (!greetingText) {
        return;
    }

    if (hour < 12) {
        greetingText.textContent = 'Morning shift. I am';
    } else if (hour < 18) {
        greetingText.textContent = 'Afternoon build. I am';
    } else {
        greetingText.textContent = 'Night mode. I am';
    }
}

function initEasterEgg() {
    const logo = document.querySelector('.logo-text');
    const nodes = Array.from(document.querySelectorAll('.flow-node'));

    if (!logo || !nodes.length) {
        return;
    }

    // Harder 2-step unlock:
    // Step 1: Alt+click the logo 7 times within 5 seconds.
    // Step 2: Click the stack nodes in an exact order within 10 seconds.
    const step1Needed = 7;
    const step1WindowMs = 5000;
    const step2WindowMs = 10000;
    const step2Sequence = ['Linux', 'Docker', 'Redis', 'Git', 'Python', 'SQL', 'GitHub'];

    let step1Count = 0;
    let step1Timer;
    let step2Index = 0;
    let step2Timer;
    let armed = false;
    let attemptStartMs = 0;

    const resetAll = (silent = false) => {
        if (!silent && (armed || step1Count > 0)) {
            showMessage('Lock re-engaged. Puzzle reset.', 'error');
            playTone(220, 120, 'sawtooth', 0.04);
        }

        stopPuzzleTimer();
        setPuzzleHud({ status: 'Idle', progress: '0%', hint: '—', elapsedMs: 0 });
        step1Count = 0;
        step2Index = 0;
        armed = false;
        attemptStartMs = 0;
        if (step1Timer) {
            clearTimeout(step1Timer);
            step1Timer = undefined;
        }
        if (step2Timer) {
            clearTimeout(step2Timer);
            step2Timer = undefined;
        }
    };

    const armStep2 = () => {
        armed = true;
        step2Index = 0;
        if (step1Timer) {
            clearTimeout(step1Timer);
            step1Timer = undefined;
        }
        if (step2Timer) {
            clearTimeout(step2Timer);
        }
        step2Timer = setTimeout(() => {
            resetAll();
        }, step2WindowMs);

        const hint = 'Linux → Docker → Redis → Git → Python → SQL → GitHub';
        showMessage(`Puzzle armed. Route the stack: ${hint}`, 'success');
        setPuzzleHud({ status: 'Armed', progress: '0/7', hint });
        playTone(520, 90, 'square', 0.04);
    };

    logo.addEventListener('click', (e) => {
        if (!e.altKey) {
            if (armed || step1Count > 0) {
                resetAll();
            }
            return;
        }

        if (!step1Timer) {
            attemptStartMs = performance.now();
            setPuzzleHud({ status: 'Listening', progress: `0/${step1Needed}`, hint: 'Alt+click MAK//CORE 7 times (5s window)' });
            startPuzzleTimer(() => (attemptStartMs ? performance.now() - attemptStartMs : 0));

            step1Timer = setTimeout(() => {
                resetAll();
            }, step1WindowMs);

            showMessage('Signal detected. Keep Alt+clicking the logo…', 'success');
        }

        step1Count += 1;
        setPuzzleHud({ status: 'Listening', progress: `${step1Count}/${step1Needed}` });
        playTone(420 + step1Count * 25, 60, 'triangle', 0.035);

        if (step1Count === 3 || step1Count === 5) {
            showMessage(`Unlock progress: ${step1Count}/${step1Needed}.`, 'success');
        }

        if (step1Count >= step1Needed) {
            armStep2();
        }
    });

    nodes.forEach((node) => {
        node.addEventListener('click', () => {
            if (!armed) {
                return;
            }

            const tech = node.dataset.tech || '';
            const expected = step2Sequence[step2Index];
            if (tech !== expected) {
                showMessage(`Wrong node. Expected “${expected}”. Resetting…`, 'error');
                playTone(180, 140, 'sawtooth', 0.05);
                resetAll();
                return;
            }

            step2Index += 1;
            setPuzzleHud({ status: 'Routing', progress: `${step2Index}/${step2Sequence.length}` });
            showMessage(`Route ok: ${tech}. (${step2Index}/${step2Sequence.length})`, 'success');
            playTone(640, 70, 'triangle', 0.035);

            if (step2Index === step2Sequence.length) {
                activateEasterEgg();
                localStorage.setItem(secretUnlockedKey, 'true');
                const elapsedMs = attemptStartMs ? Math.round(performance.now() - attemptStartMs) : 0;
                localStorage.setItem(secretLastTimeKey, String(elapsedMs));
                const prevBest = Number(localStorage.getItem(secretBestTimeKey) || '0');
                const best = prevBest > 0 ? Math.min(prevBest, elapsedMs) : elapsedMs;
                localStorage.setItem(secretBestTimeKey, String(best));

                showMessage(`Unlocked in ${(elapsedMs / 1000).toFixed(2)}s. Best: ${(best / 1000).toFixed(2)}s.`, 'success');
                playUnlockChime();
                resetAll(true);
                ensureRewardBadge();
                setPuzzleHud({ status: 'Unlocked', progress: '100%', hint: `Best: ${(best / 1000).toFixed(2)}s`, elapsedMs });
            }
        });
    });
}

function initStackFlow() {
    const nodes = Array.from(document.querySelectorAll('.flow-node'));
    const liveLabel = document.getElementById('liveTechLabel');

    if (!nodes.length || !liveLabel) {
        return;
    }

    let activeIndex = 0;
    let cycleTimer;

    const setActiveNode = (index) => {
        nodes.forEach((node, idx) => {
            node.classList.toggle('is-active', idx === index);
        });

        activeIndex = index;
        liveLabel.textContent = nodes[index].dataset.tech || 'Stack';
    };

    const startCycle = () => {
        if (prefersReducedMotion) {
            return;
        }

        stopCycle();
        cycleTimer = setInterval(() => {
            const next = (activeIndex + 1) % nodes.length;
            setActiveNode(next);
        }, 1400);
    };

    const stopCycle = () => {
        if (cycleTimer) {
            clearInterval(cycleTimer);
        }
    };

    nodes.forEach((node, index) => {
        node.addEventListener('click', () => {
            setActiveNode(index);
            startCycle();
        });
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            stopCycle();
            return;
        }
        startCycle();
    });

    setActiveNode(0);
    startCycle();
}

function startMatrixRain() {
    if (window.matrixCanvas) return;
    const canvas = document.createElement('canvas');
    canvas.id = 'matrixRain';
    canvas.style.position = 'fixed';
    canvas.style.top = '0';
    canvas.style.left = '0';
    canvas.style.width = '100vw';
    canvas.style.height = '100vh';
    canvas.style.zIndex = '0';
    canvas.style.opacity = '0.35';
    canvas.style.pointerEvents = 'none';
    document.body.prepend(canvas);
    window.matrixCanvas = canvas;

    const ctx = canvas.getContext('2d');
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789§±!@#$%^&*()_+';
    const fontSize = 16;
    const columns = canvas.width / fontSize;
    const drops = [];
    for (let x = 0; x < columns; x++) drops[x] = 1;

    window.matrixInterval = setInterval(() => {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        ctx.fillStyle = '#0F0';
        ctx.font = fontSize + 'px monospace';
        
        for (let i = 0; i < drops.length; i++) {
            const text = chars.charAt(Math.floor(Math.random() * chars.length));
            ctx.fillText(text, i * fontSize, drops[i] * fontSize);
            
            if (drops[i] * fontSize > canvas.height && Math.random() > 0.975) {
                drops[i] = 0;
            }
            drops[i]++;
        }
    }, 33);
}

function stopMatrixRain() {
    if (window.matrixInterval) {
        clearInterval(window.matrixInterval);
        window.matrixInterval = null;
    }
    if (window.matrixCanvas) {
        window.matrixCanvas.remove();
        window.matrixCanvas = null;
    }
}

function activateEasterEgg() {
    const overlay = document.createElement('div');
    overlay.className = 'wipe-transition';
    document.body.appendChild(overlay);

    // Start wipe in
    setTimeout(() => {
        overlay.style.width = '100vw';
    }, 10);

    // Wait for wipe to cover screen, then switch theme and wipe out
    setTimeout(() => {
        const enabled = document.body.classList.toggle('secret-reveal');
        if (enabled) {
            startMatrixRain();
            showMessage('SYSTEM OVERRIDE: ALIEN PROTOCOL ENGAGED.', 'success');
        } else {
            stopMatrixRain();
            showMessage('System restored to normal parameters.', 'success');
        }
        
        overlay.style.left = 'auto';
        overlay.style.right = '0';
        overlay.style.width = '0vw';
    }, 800); // Wait for transition to finish

    // Remove overlay
    setTimeout(() => {
        overlay.remove();
    }, 1600);
}

function restoreSecretState() {
    // Ensure the easter egg resets across page reloads
    localStorage.removeItem(secretUnlockedKey);
}

document.addEventListener('DOMContentLoaded', init);
