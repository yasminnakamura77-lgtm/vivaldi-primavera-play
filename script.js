const botao = document.getElementById('botao');
const audio = document.getElementById('primavera');
const linha = document.getElementById('curva');
const sliderVelocidade = document.getElementById('velocidade');
const slider = document.querySelector("input");

// ler musica
const contexto = new AudioContext();
const fonte = contexto.createMediaElementSource(audio);

const analisador = contexto.createAnalyser();

fonte.connect(analisador);
analisador.connect(contexto.destination);

analisador.fftSize = 256;

// array para guardar os dados
const bufferLength = analisador.frequencyBinCount;
const dataArray = new Uint8Array(bufferLength);

// fixas
const xInicio = 0;
const yBase = 100;
const xFim = 1000;
const S0 = 0;
const V0 = -3; 
const a = 0.3;
// caso seja necessario uma aumentada no puxão = const a = -0.01;
const limite = 38;
// a velocidade não possui impulso e a posição inicial é uma linha (0)

// variaveis
let alturaCurva = 100;
let tempo = 0;
let intervalo;
let multiplicadorVelocidade = 1; // começa no tempo normal

function atualizarCurva() {
    const d = `M ${xInicio} ${yBase} Q 500 ${alturaCurva} ${xFim} ${yBase}`
    linha.setAttribute("d", d);
}

atualizarCurva();

function animar(){

    analisador.getByteFrequencyData(dataArray);

    let soma = 0;

    for(let i = 0; i < dataArray.length; i++){
        soma += dataArray[i];
    }

    let media = soma / dataArray.length;

    alturaCurva = 100 - (media * 2 * multiplicadorVelocidade);;

    atualizarCurva();

    if(!audio.paused){
        requestAnimationFrame(animar);
    }
}

sliderVelocidade.addEventListener('input', function() {
    const valor = parseFloat(this.value);
    // 1. Altera a velocidade da música (API de Áudio nativa!)
    audio.playbackRate = valor;
    // 2. Altera o multiplicador da parábola para ela balançar mais rápido!
    multiplicadorVelocidade = valor;
});

// calcular media do volume

let soma = 0;

for(let i = 0; i < dataArray.length; i++){
    soma += dataArray[i];
}

let media = soma / dataArray.length;

botao.addEventListener('click', function() {
    if (botao.textContent === "Tocar") {
        
        botao.textContent = "Pausar";
        contexto.resume();
        audio.play();
        
        alturaCurva = -50;
        atualizarCurva();
        requestAnimationFrame(animar);
    } else {
    
        botao.textContent = "Tocar";
        audio.pause();
        
        alturaCurva = 100; 
        atualizarCurva();
        // resetar
        tempo = 0;
        alturaCurva = 100;
        clearInterval(intervalo)
    }
});

audio.addEventListener("loadedmetadata", function(){
    progresso.max = audio.duration;
});

audio.addEventListener("timeupdate", function(){
    progresso.value = audio.currentTime;
});

progresso.addEventListener(
    "input", function(){
        audio.currentTime = progresso.value;
    }
);

slider.addEventListener("input", () => {
  const value = (slider.value / slider.max) * 100;
  slider.style.background =
    `linear-gradient(to right, #ff8e53 ${value}%, #313131 ${value}%)`;
});

audio.addEventListener("timeupdate", () => {
  slider.audio = audio.currentTime;

  const value = (slider.value / slider.max) * 100;

  slider.style.background =
    `linear-gradient(to right, #ff8e53 ${value}%, #313131 ${value}%)`;
});

function fecharPopup(){
  const popup = document.getElementById("popup");
  popup.style.animation = "sumir 0.4s ease forwards";

  setTimeout(() => {
    popup.close();
    popup.style.animation = "aparecer 0.4s ease";
  }, 400);
}