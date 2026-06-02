const playImage = document.getElementById('play-image');
const hiddenPlayButton = document.getElementById('hidden-play-button');
const hiddenDoorButton = document.getElementById('hidden-door-button');
const main = document.querySelector('.main');
const page1 = document.querySelector('.page-1');
const page2 = document.querySelector('.page-2');
const page3 = document.querySelector('.page-3');
const guestForm = document.getElementById('guest-form');
const formStatus = document.getElementById('form-status');

const googleSheetsScriptUrl = 'https://script.google.com/macros/s/AKfycbzIMGYlBUuD5iOiimGk_P7DshM6WYOeRbtuqpOqxCb3k-ey2U46u-4KuHpJtwAYnkSYxQ/exec';
const placeholderGoogleSheetsScriptUrl = 'COLE_AQUI_A_URL_DO_SEU_GOOGLE_APPS_SCRIPT';

const bgAudio = document.getElementById('bg-audio');
if (bgAudio) bgAudio.volume = 0.6;

// Loading overlay: espera todas as imagens carregarem antes de remover o overlay
const loadingOverlay = document.getElementById('loading-overlay');
function waitForImagesToLoad(timeout = 10000) {
    const images = Array.from(document.images);
    if (!loadingOverlay) return Promise.resolve();
    if (images.length === 0) {
        return Promise.resolve();
    }

    return new Promise((resolve) => {
        let remaining = images.length;
        let done = false;

        const tryResolve = () => {
            if (done) return;
            remaining -= 1;
            if (remaining <= 0) {
                done = true;
                resolve();
            }
        };

        images.forEach((img) => {
            if (img.complete) {
                tryResolve();
            } else {
                img.addEventListener('load', tryResolve, { once: true });
                img.addEventListener('error', tryResolve, { once: true });
            }
        });

        // Fallback: resolve após timeout
        setTimeout(() => {
            if (!done) {
                done = true;
                resolve();
            }
        }, timeout);
    });
}

document.addEventListener('DOMContentLoaded', async () => {
    await waitForImagesToLoad(10000);
    if (loadingOverlay) {
        loadingOverlay.classList.add('hidden');
        // remove do DOM após a transição
        setTimeout(() => loadingOverlay.remove(), 400);
    }
});

page1.classList.add('is-active');

playImage.addEventListener('click', () => {
    hiddenPlayButton.click();
});

page2.querySelector('.door img').addEventListener('click', () => {
    hiddenDoorButton.click();
});

hiddenPlayButton.addEventListener('click', () => {
    try {
        bgAudio?.play().catch(() => {
            document.addEventListener('click', () => bgAudio?.play().catch(() => {}), { once: true });
        });
    } catch (e) { void e; }
    main.classList.add('play-activated');
    main.classList.add('show-page-2');
    main.classList.remove('show-page-3');
    page1.classList.remove('is-active');
    page2.classList.add('is-active');

    window.setTimeout(() => {
        main.classList.remove('play-activated');
    }, 250);
});

hiddenDoorButton.addEventListener('click', () => {
    main.classList.add('show-page-3');
    page2.classList.remove('is-active');
    page3.classList.add('is-active');
});

guestForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    if (!googleSheetsScriptUrl || googleSheetsScriptUrl === placeholderGoogleSheetsScriptUrl) {
        formStatus.textContent = 'Configure a URL do Apps Script em script.js.';
        formStatus.classList.remove('is-success');
        formStatus.classList.add('is-error');
        return;
    }

    formStatus.textContent = 'Enviando...';
    formStatus.classList.remove('is-success', 'is-error');

    try {
        const payload = {
            nome: guestForm.nome.value,
            contato: guestForm.contato.value,
            dataConfirmacao: new Date().toISOString(),
        };

        const response = await fetch(googleSheetsScriptUrl, {
            method: 'POST',
            mode: 'no-cors',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(payload),
        });

        void response;

        formStatus.textContent = 'Enviado com sucesso!';
        formStatus.classList.add('is-success');
        guestForm.reset();
    } catch (error) {
        formStatus.textContent = 'Falha ao enviar. Verifique o Apps Script.';
        formStatus.classList.add('is-error');
    }
});