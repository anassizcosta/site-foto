const video = document.getElementById("camera");
const fotos = document.getElementById("photos");

// ====================
// IMAGENS DOS FILTROS
// ====================

const oculosImg = new Image();
oculosImg.src = "./assets/oculos.jpg";

const bigodeImg = new Image();
bigodeImg.src = "./assets/bigode.png";

const chapeuImg = new Image();
chapeuImg.src = "./assets/chapeu.jpg";

const cachorroImg = new Image();
cachorroImg.src = "./assets/cachorro.png";

const coelhoImg = new Image();
coelhoImg.src = "./assets/coelho.png";

const policialImg = new Image();
policialImg.src = "./assets/policial.jpg";

let modelosCarregados = false;

// ====================
// CÂMERA
// ====================

async function startCamera() {
    try {

        const stream =
            await navigator.mediaDevices.getUserMedia({
                video: true,
                audio: false
            });

        video.srcObject = stream;

        await new Promise(resolve => {
            video.onloadedmetadata = resolve;
        });

        console.log("Câmera iniciada");

    } catch (erro) {

        console.error(erro);

        alert(
            "Erro ao acessar a câmera."
        );
    }
}

// ====================
// FACE API
// ====================

async function carregarFaceAPI() {

    try {

        if (typeof faceapi === "undefined") {
            throw new Error(
                "face-api.js não carregou."
            );
        }

        await faceapi.nets.tinyFaceDetector.loadFromUri(
            "./models"
        );

        await faceapi.nets.faceLandmark68Net.loadFromUri(
            "./models"
        );

        modelosCarregados = true;

        console.log(
            "Face API carregada com sucesso!"
        );

    } catch (erro) {

        console.error(
            "Erro ao carregar Face API:",
            erro
        );

        alert(
            "Erro carregando modelos do Face API."
        );
    }
}

// ====================
// DETECÇÃO + FILTROS
// ====================

async function desenharFiltro(ctx, efeito) {

    if (!modelosCarregados) return;

    try {

        const deteccao =
            await faceapi
                .detectSingleFace(
                    video,
                    new faceapi.TinyFaceDetectorOptions()
                )
                .withFaceLandmarks();

        if (!deteccao) {

            console.log(
                "Nenhum rosto encontrado."
            );

            return;
        }

        const landmarks =
            deteccao.landmarks;

        const box =
            deteccao.detection.box;

        const olhoEsquerdo =
            landmarks.getLeftEye();

        const olhoDireito =
            landmarks.getRightEye();

        const nariz =
            landmarks.getNose();

        const olhoX =
            (olhoEsquerdo[0].x +
                olhoDireito[3].x) / 2;

        const olhoY =
            (olhoEsquerdo[0].y +
                olhoDireito[3].y) / 2;

        const distanciaOlhos =
            Math.abs(
                olhoDireito[3].x -
                olhoEsquerdo[0].x
            );

        switch (efeito) {

            case "oculos":

                ctx.drawImage(
                    oculosImg,
                    olhoX - distanciaOlhos,
                    olhoY - distanciaOlhos * 0.5,
                    distanciaOlhos * 2,
                    distanciaOlhos
                );

                break;

            case "bigode":

                ctx.drawImage(
                    bigodeImg,
                    nariz[3].x - 60,
                    nariz[3].y,
                    120,
                    50
                );

                break;

            case "chapeu":

                ctx.drawImage(
                    chapeuImg,
                    box.x - 20,
                    box.y - box.height * 0.6,
                    box.width + 40,
                    box.height * 0.6
                );

                break;

            case "policial":

                ctx.drawImage(
                    policialImg,
                    box.x - 20,
                    box.y - box.height * 0.6,
                    box.width + 40,
                    box.height * 0.6
                );

                break;

            case "cachorro":

                ctx.drawImage(
                    cachorroImg,
                    box.x - 40,
                    box.y - box.height * 0.5,
                    box.width + 80,
                    box.height + 80
                );

                break;

            case "coelho":

                ctx.drawImage(
                    coelhoImg,
                    box.x - 40,
                    box.y - box.height * 0.8,
                    box.width + 80,
                    box.height + 150
                );

                break;
        }

    } catch (erro) {

        console.error(
            "Erro detectando rosto:",
            erro
        );
    }
}

// ====================
// CAPTURA DA FOTO
// ====================

async function capturarPhoto(efeito) {

    if (!video.videoWidth) {
        alert(
            "A câmera ainda não está pronta."
        );
        return;
    }

    const canvas =
        document.createElement("canvas");

    canvas.width =
        video.videoWidth;

    canvas.height =
        video.videoHeight;

    const ctx =
        canvas.getContext("2d");

    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);

    switch (efeito) {

        case "cinza":
            ctx.filter =
                "grayscale(100%)";
            break;

        case "antiga":
            ctx.filter =
                "sepia(100%)";
            break;

        case "desfoque":
            ctx.filter =
                "blur(3px)";
            break;

        case "brilho":
            ctx.filter =
                "brightness(150%)";
            break;

        case "saturacao":
            ctx.filter =
                "saturate(200%)";
            break;
    }

    ctx.drawImage(
        video,
        0,
        0,
        canvas.width,
        canvas.height
    );

    await desenharFiltro(
        ctx,
        efeito
    );

    fotos.appendChild(canvas);
}

// ====================
// SOM
// ====================

function tocarSomObturador() {

    try {

        const audioCtx =
            new (
                window.AudioContext ||
                window.webkitAudioContext
            )();

        const osc =
            audioCtx.createOscillator();

        const gain =
            audioCtx.createGain();

        osc.type =
            "triangle";

        osc.frequency.value =
            1000;

        osc.connect(gain);
        gain.connect(
            audioCtx.destination
        );

        osc.start();

        gain.gain.exponentialRampToValueAtTime(
            0.001,
            audioCtx.currentTime + 0.1
        );

        osc.stop(
            audioCtx.currentTime + 0.1
        );

    } catch (erro) {

        console.log(
            "Áudio bloqueado."
        );
    }
}

// ====================
// FLASH
// ====================

function aplicarFlashTela() {

    const flash =
        document.createElement("div");

    flash.style.position =
        "fixed";

    flash.style.top = "0";
    flash.style.left = "0";

    flash.style.width = "100%";
    flash.style.height = "100%";

    flash.style.background =
        "#ffffff";

    flash.style.opacity =
        "0.9";

    flash.style.zIndex =
        "9999";

    document.body.appendChild(
        flash
    );

    setTimeout(() => {

        flash.remove();

    }, 200);
}

// ====================
// TIRINHA
// ====================

async function tirarSequenciaComTimer() {

    const display =
        document.getElementById(
            "countdown"
        );

    const efeitos = [
        "normal",
        "oculos",
        "bigode",
        "chapeu"
    ];

    for (const efeito of efeitos) {

        for (
            let i = 3;
            i > 0;
            i--
        ) {

            display.innerText = i;

            await new Promise(
                resolve =>
                    setTimeout(
                        resolve,
                        1000
                    )
            );
        }

        display.innerText = "";

        tocarSomObturador();

        aplicarFlashTela();

        await capturarPhoto(
            efeito
        );
    }
}

// ====================
// INICIALIZAÇÃO
// ====================

window.addEventListener(
    "load",
    async () => {

        await carregarFaceAPI();

        await startCamera();

        console.log(
            "Fotogram iniciado."
        );
    }
);