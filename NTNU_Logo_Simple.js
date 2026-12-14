(() => {
    const bgPlayer = document.getElementById('layer-bg');
    const fgPlayer = document.getElementById('layer-fg');
    const tank = document.getElementById('tank');
    const percentNum = document.getElementById('percent-num');
    const overlay = document.getElementById('loading-overlay');

    // 總時間縮短為原本的 50% (7.5秒)
    const TOTAL_DURATION = 7500;

    // 1. 文字百分比的時間 (1.15s ~ 6.6s)
    const TEXT_START = 1150;
    const TEXT_END = 6600;
    const TEXT_DURATION = TEXT_END - TEXT_START;

    // 2. 水位上升的時間 (0.5s ~ 7.25s)
    const WATER_START = 500;
    const WATER_END = 7250;
    const WATER_DURATION = WATER_END - WATER_START;

    let startTime = null;
    let isSequenceStarted = false;

    let bgReady = false;
    let fgReady = false;
    let bgSpinning = false;
    let fgSpinning = false;

    function updateProgress(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = timestamp - startTime;

        let textPercent = 0;
        if (elapsed >= TEXT_END) {
            textPercent = 100;
        } else if (elapsed > TEXT_START) {
            textPercent = ((elapsed - TEXT_START) / TEXT_DURATION) * 100;
        }

        let waterPercent = 0;
        if (elapsed >= WATER_END) {
            waterPercent = 100;
        } else if (elapsed > WATER_START) {
            waterPercent = ((elapsed - WATER_START) / WATER_DURATION) * 100;
        }

        renderState(textPercent, waterPercent);

        if (elapsed < TOTAL_DURATION) {
            requestAnimationFrame(updateProgress);
        } else {
            endSequence();
        }
    }

    function renderState(textP, waterP) {
        percentNum.innerText = Math.floor(textP);
        // 上升至 115% (345px)，讓波谷完全超過 300px 的 Logo 頂端
        const visualHeight = waterP * 1.15;
        tank.style.height = `${visualHeight}%`;
    }

    function endSequence() {
        renderState(100, 100);
        overlay.style.transition = 'opacity 1s ease-out';
        overlay.style.opacity = '0';
        setTimeout(() => {
            overlay.remove();
        }, 1000);
    }

    function startLoadingSequence() {
        if (isSequenceStarted) return;
        isSequenceStarted = true;

        overlay.style.visibility = 'visible';
        overlay.style.opacity = '1';
        requestAnimationFrame(updateProgress);
    }

    function tryPlayBoth() {
        if (bgReady && fgReady) {
            try {
                bgPlayer.seek(0);
                fgPlayer.seek(0);
                bgPlayer.play();
                fgPlayer.play();
            } catch (e) {
                console.warn("重試啟動播放中...", e);
                setTimeout(tryPlayBoth, 100);
            }
        }
    }

    function checkBothSpinning() {
        if (bgSpinning && fgSpinning && !isSequenceStarted) {
            startLoadingSequence();
        }
    }

    bgPlayer.addEventListener('ready', () => {
        bgReady = true;
        tryPlayBoth();
    });

    fgPlayer.addEventListener('ready', () => {
        fgReady = true;
        tryPlayBoth();
    });

    bgPlayer.addEventListener('frame', () => {
        if (bgReady && fgReady && !bgSpinning) {
            bgSpinning = true;
            checkBothSpinning();
        }
    });

    fgPlayer.addEventListener('frame', () => {
        if (bgReady && fgReady && !fgSpinning) {
            fgSpinning = true;
            checkBothSpinning();
        }
    });
})();
