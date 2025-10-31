// =====================
// REFERENCIAS AL DOM
// =====================
//pantalla inicio
const PantallaInicio = document.getElementById('welcome');
const PantallaJuego = document.getElementById('game-board');
const fichas = document.querySelectorAll('a[id^="chip-"]');
const spanSaldo = document.querySelectorAll('.current-chip-balance');
const spanApuesta = document.querySelectorAll('.current-wager');
const divReglas = document.getElementById('rules');
const btnCerrar = document.getElementById('rules-close');
const btnReiniciar = document.getElementById('reset-game');

//pantalla juego
// (Otras referencias al DOM relacionadas con la pantalla de juego pueden ir aquí)
const btnPedir = document.getElementById('hit-button');
const btnDoblar = document.getElementById('double-down-button');
const btnParar = document.getElementById('stand-button');
//const btnDividir = document.getElementById('split-button');
let baraja = [];
const dealerDiv = document.getElementById('dealer');
const userDiv = document.getElementById('user-hand');
const puntuacionJugadorSpan = document.getElementById('jugador-score');
const puntuacionCrupierSpan = document.getElementById('dealer-score');
let doblar = true; // Variable para controlar si se puede doblar

// =====================
// MANOS
// =====================
let manoCrupier = [];
let manoJugador = [];
let jugadores = [];
let jugadoresAcrear = 0;


// =====================
// VARIABLES GLOBALES
// =====================
let saldoJugador = 500;
let apuestaActual = 0;

const selectJugadores = document.getElementById('num-jugadores');

// selección número de jugadores
$(document).ready(function() {
    // Inicializa el select con Materialize v0.100.2
    $('select').material_select();

    // Listener cuando cambia la selección
    $('#num-jugadores').on('change', function() {
        console.log('Número de jugadores seleccionado:', $(this).val());
        // opcional: guarda en variable global
        jugadoresAcrear = parseInt($(this).val(), 10);
    });

});


// =====================
// FUNCIONES
// =====================
function comprobarSaldo() {
    return saldoJugador > 0;
}

function comprobarApuesta() {
    return apuestaActual > 0 && apuestaActual <= saldoJugador;
}

function actualizarSaldo() {
    spanSaldo.forEach(span => span.innerText = saldoJugador);
}


function actualizarApuesta() {
    spanApuesta.forEach(span => span.innerText = apuestaActual);
}

function doblarApuesta() {
    if (!doblar) {
        return;
    }else{
        doblar = false; // Desactivar la opción de doblar después de usarla
    }
    if (apuestaActual * 2 <= saldoJugador) {
        apuestaActual *= 2;
        saldoJugador -= apuestaActual / 2; // Restar solo la cantidad adicional
        actualizarApuesta();
        actualizarSaldo();
    } else {
        apuestaActual += saldoJugador;
        saldoJugador = 0;
        actualizarApuesta();
        actualizarSaldo();
    }
}

function crearBaraja() {
    getCards();
    baraja = [...cards];

    // Barajar la baraja
    for (let i = baraja.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [baraja[i], baraja[j]] = [baraja[j], baraja[i]];
    }
}

function pedirCarta() {
    if (baraja.length === 0) {
        console.error('No hay más cartas en la baraja');
        return null;
    }
    return baraja.pop();
}

// =====================
// REPARTIR MANO INICIAL
// =====================
function repartirManoInicial() {
    // Validaciones básicas
    if (!Array.isArray(baraja) || baraja.length < 4) { // 4 cartas mínimo para repartir
        console.error('Baraja insuficiente para repartir. baraja.length =', baraja.length);
        return;
    }

    // Limpiar manos y DOM (si los nodos existen)
    if (dealerDiv) dealerDiv.innerHTML = '';
    if (userDiv) userDiv.innerHTML = '';
    manoCrupier = [];
    manoJugador = [];

    // --- Cartas del crupier ---
    const cartaVisible = pedirCarta();
    const cartaOculta = pedirCarta();

    if (!cartaVisible || !cartaOculta) {
        console.error('No se pudieron pedir las cartas del crupier.');
        return;
    }

    manoCrupier.push(cartaVisible, cartaOculta);


    // Mostrar la carta visible
    const imgVisible = document.createElement('img');
    imgVisible.src = 'img/' + cartaVisible.src;
    imgVisible.alt = `${cartaVisible.name} de ${cartaVisible.suit}`;
    imgVisible.classList.add('card', 'dealer-visible-card');
    dealerDiv.appendChild(imgVisible);

    // Carta oculta (mostramos la espalda; guardamos la info real en data-attr)
    const imgOculta = document.createElement('img');
    imgOculta.src = 'img/card_back.png';
    imgOculta.alt = 'Carta oculta';
    imgOculta.classList.add('card', 'hidden-card');
    // guardar la carta real en dataset para revelarla después
    imgOculta.dataset.realSrc = 'img/' + cartaOculta.src;
    imgOculta.dataset.realName = `${cartaOculta.name} de ${cartaOculta.suit}`;
    dealerDiv.appendChild(imgOculta);

    // --- Cartas del jugador ---
    for (let i = 0; i < 2; i++) {
        const cartaJugador = pedirCarta();
        if (!cartaJugador) {
            console.error('No se pudo pedir carta para el jugador en la posición', i);
            continue;
        }
        manoJugador.push(cartaJugador);

        const imgJugador = document.createElement('img');
        imgJugador.src = 'img/' + cartaJugador.src;
        imgJugador.alt = `${cartaJugador.name} de ${cartaJugador.suit}`;
        imgJugador.classList.add('card', 'player-card');
        userDiv.appendChild(imgJugador);
    }
    actualizarPuntuacionesJugadorEnDOM();
    console.log('Mano crupier:', manoCrupier);
    console.log('Mano jugador:', manoJugador);
}

// función para voltear la carta oculta del crupier cuando corresponda
function revelarCartaCrupier() {
    const imgOculta = dealerDiv.querySelector('.hidden-card');
    if (!imgOculta) return;
    imgOculta.src = imgOculta.dataset.realSrc || imgOculta.src;
    imgOculta.alt = imgOculta.dataset.realName || imgOculta.alt;
    imgOculta.classList.remove('hidden-card');
}

//funcion para calcular puntuacion de un jugador
function calcularPuntuacion(mano) {
    let total = 0;
    let ases = 0;
    mano.forEach(carta => {
        if (['jack', 'king', 'queen'].includes(carta.name)) {
            total += 10;
        } else if (carta.name === 'ace') {
            ases += 1;
            total += 11; // Contamos el as como 11 inicialmente
        } else {
            total += parseInt(carta.name);
        }
    });

    // Ajustar por ases si el total excede 21
    while (total > 21 && ases > 0) {
        total -= 10; // Convertir un as de 11 a 1
        ases -= 1;
    }
    return total;
}

//funcion para actualizar puntuaciones en el DOM

function actualizarPuntuacionesJugadorEnDOM() {
    const puntuacionJugador = calcularPuntuacion(manoJugador);
    puntuacionJugadorSpan.innerText = puntuacionJugador;
}

function actualizarPuntuacionesCrupierEnDOM() {
    const puntuacionCrupier = calcularPuntuacion(manoCrupier);
    puntuacionCrupierSpan.innerText = puntuacionCrupier;
}

//funcion para pedir carta jugador
function pedirCartaJugador() {
    const carta = pedirCarta();
    if (!carta) {
        console.error('No se pudo pedir carta para el jugador.');
        return;
    }
    manoJugador.push(carta);
    
    const imgJugador = document.createElement('img');
    imgJugador.src = 'img/' + carta.src;
    imgJugador.alt = `${carta.name} de ${carta.suit}`;
    imgJugador.classList.add('card', 'player-card');
    userDiv.appendChild(imgJugador);

    actualizarPuntuacionesJugadorEnDOM();
}

//funcion que se utiliza cuando se vuelve al inicio desde el juego
function cambiarPantallaJuegoAinicio(){
    PantallaJuego.classList.add('inactive');
    PantallaInicio.classList.remove('inactive');
    // Reset apuesta en pantalla
    apuestaActual = 0;
    spanApuesta.forEach(span => span.innerText = '0');
    puntuacionCrupierSpan.innerText = '?';
    resetJugadores();
}

//funcion que crea los divs de los jugadores en el DOM
function crearDivJugador(indice) {
    const contenedor = document.getElementById('jugadores');
    if (!contenedor) return;

    // Cada fila contendrá como máximo 2 jugadores
    let fila;
    if (indice % 2 === 0) {
        // Crear nueva fila
        fila = document.createElement('div');
        fila.classList.add('row');
        fila.id = `fila-jugadores-${Math.floor(indice / 2)}`;
        contenedor.appendChild(fila);
    } else {
        // Usar la fila anterior
        fila = document.getElementById(`fila-jugadores-${Math.floor(indice / 2)}`);
    }

    // Crear el div del jugador dentro de la fila
    const divJugador = document.createElement('div');
    divJugador.classList.add('col', 's12', 'm6'); // s12 en móviles, m6 = 50% en pantallas medianas
    divJugador.id = `jugador-${indice}`;

    divJugador.innerHTML = `
        <div class="card-panel jugador-panel" style="position: relative; padding-bottom: 2.5rem;">
            <h4>Jugador ${indice + 1}</h4>
            <div id="user-hand-${indice}" class="user-hand"></div>
            <!--<span id="jugador-score-${indice}" class="hand-total game-board-totals jugador-score">0</span>-->
            <div class="resultado-container">
                <span id="resultado-${indice}" class="hand-total game-board-totals jugador-score hidden"></span>
            </div>
        </div>
        `;


    fila.appendChild(divJugador);

    // Guardamos el jugador en el array
    jugadores.push({
        mano: [],
        div: divJugador
    });
}

//funcion que reparte la mano inicial a los jugadores adicionales
function repartirManoInicialJugadores() {
    jugadores.forEach((jugador, indice) => {
        jugador.mano = []; // Reiniciar mano
        const userDiv = jugador.div.querySelector(`#user-hand-${indice}`);
        userDiv.innerHTML = ''; // Limpiar DOM

        // Carta visible
        const cartaVisible = pedirCarta();
        jugador.mano.push(cartaVisible);

        const imgVisible = document.createElement('img');
        imgVisible.src = 'img/' + cartaVisible.src;
        imgVisible.alt = `${cartaVisible.name} de ${cartaVisible.suit}`;
        imgVisible.classList.add('card', 'player-visible-card');
        userDiv.appendChild(imgVisible);

        // Carta oculta
        const cartaOculta = pedirCarta();
        jugador.mano.push(cartaOculta);

        const imgOculta = document.createElement('img');
        imgOculta.src = 'img/card_back.png';
        imgOculta.alt = 'Carta oculta';
        imgOculta.classList.add('card', 'hidden-card');
        imgOculta.dataset.realSrc = 'img/' + cartaOculta.src;
        imgOculta.dataset.realName = `${cartaOculta.name} de ${cartaOculta.suit}`;
        userDiv.appendChild(imgOculta);
    });
}

//funcion que revela la carta oculta de un jugador adicional
function revelarCartaJugador(indice) {
    const jugador = jugadores[indice];
    const imgOculta = jugador.div.querySelector('.hidden-card');
    if (!imgOculta) return;
    imgOculta.src = imgOculta.dataset.realSrc;
    imgOculta.alt = imgOculta.dataset.realName;
    imgOculta.classList.remove('hidden-card');
}

//funcion que reinicia informacion jugadores
function resetJugadores() {
    const contenedor = document.getElementById('jugadores');
    if (contenedor) {
        const filas = contenedor.querySelectorAll('[id^="fila-jugadores-"]');
        filas.forEach(fila => fila.remove()); // elimina cada fila (y sus jugadores dentro)
    }   
    jugadoresAcrear = 0;
    jugadores = [];
}

//funcion que inicia el juego
function iniciarJuego() {
    jugadores = []; // Reiniciar array de jugadores

    // 1️⃣ Crear los divs de los jugadores según la selección
    for (let i = 0; i < jugadoresAcrear; i++) {
        crearDivJugador(i);
    }

    // 2️⃣ Reiniciar manos y estado de botones
    manoJugador = [];
    manoCrupier = [];
    resetBotones();
    doblar = true;

    // 3️⃣ Limpiar el DOM del juego
    if (dealerDiv) dealerDiv.innerHTML = '';
    if (userDiv) userDiv.innerHTML = '';
    puntuacionCrupierSpan.innerText = '?';
    puntuacionJugadorSpan.innerText = '0';

    // 4️⃣ Restar la apuesta al saldo y actualizar pantalla
    saldoJugador -= apuestaActual;
    actualizarSaldo();
    actualizarApuesta();

    // 5️⃣ Cambiar de pantalla (inicio → juego)
    PantallaInicio.classList.add('inactive');
    PantallaJuego.classList.remove('inactive');

    // 6️⃣ Crear y barajar el mazo
    crearBaraja();

    // 7️⃣ Repartir las cartas iniciales
    repartirManoInicial();
    repartirManoInicialJugadores();

    // 8️⃣ Actualizar puntuación inicial del jugador
    actualizarPuntuacionesJugadorEnDOM();
}

//funcion que reinicia el juego
function reiniciarJuego() {
    // Reiniciar variables y UI para un nuevo juego
    apuestaActual = 0;
    actualizarApuesta();
    saldoJugador = 500;
    actualizarSaldo();
    resetJugadores();
    PantallaJuego.classList.add('inactive');
    PantallaInicio.classList.remove('inactive');
}

//funcion que muestra una alerta personalizada
function mostrarAlertaCasino(titulo, mensaje, callback) {
  const alertDiv = document.getElementById('casinoAlert');
  const titleEl = document.getElementById('casinoAlertTitle');
  const msgEl = document.getElementById('casinoAlertMessage');
  const btn = document.getElementById('casinoAlertButton');

  titleEl.textContent = titulo;
  msgEl.textContent = mensaje;
  alertDiv.classList.remove('hidden');

  btn.onclick = () => {
    alertDiv.classList.add('hidden');
    if (callback) callback();
  };
}

