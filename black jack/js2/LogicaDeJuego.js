// =====================
// LOGICA DEL JUEGO
// =====================

function esperar(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

// Función para que el crupier juegue su turno
async function turnoCrupier() {
    actualizarPuntuacionesCrupierEnDOM();

    let puntuacion = calcularPuntuacion(manoCrupier);
    // El crupier pide cartas hasta 17 o más
    while (puntuacion < 17) {
        const carta = pedirCarta();
        if (!carta) break;
        manoCrupier.push(carta);

        const img = document.createElement('img');
        img.src = 'img/' + carta.src;
        img.alt = `${carta.name} de ${carta.suit}`;
        img.classList.add('card', 'dealer-card');
        dealerDiv.appendChild(img);

        puntuacion = calcularPuntuacion(manoCrupier);
        actualizarPuntuacionesCrupierEnDOM();
        await esperar(500);
    }
    revelarCartaCrupier();
    await esperar(1300);
}

//funcion que hace la logica de los jugadores IA
async function turnoJugadorIA(jugadores) {
    for (let i = 0; i < jugadores.length; i++) {
        const jugador = jugadores[i];

        // 1️⃣ Revelar carta oculta del jugador
        revelarCartaJugador(i);
        await esperar(500);

        // 2️⃣ Calcular puntuación inicial
        let puntuacion = calcularPuntuacion(jugador.mano);

        // 3️⃣ La IA decide si pide cartas hasta llegar a 17
        while (puntuacion < 17) {
            // Pedir carta
            const carta = pedirCarta();
            if (!carta) break;

            jugador.mano.push(carta);

            // Mostrar carta en DOM
            const userDiv = jugador.div.querySelector(`#user-hand-${i}`);
            const imgJugador = document.createElement('img');
            imgJugador.src = 'img/' + carta.src;
            imgJugador.alt = `${carta.name} de ${carta.suit}`;
            imgJugador.classList.add('card', 'player-card');
            userDiv.appendChild(imgJugador);

            puntuacion = calcularPuntuacion(jugador.mano);
            await esperar(900); // Pequeña pausa entre cartas
        }
        //mostrar informacion puntuacion 
        //const puntuacionSpan = document.getElementById(`jugador-score-${i}`);
        //puntuacionSpan.innerText = puntuacion;
        // 4️⃣ Comparar con crupier
        const puntuacionCrupier = calcularPuntuacion(manoCrupier);
        let mensajeIA = '';

        if (puntuacion > 21) {
            mensajeIA = `Jugador IA ${i + 1} se pasó y pierde.`;
        } else if (puntuacionCrupier > 21) {
            mensajeIA = `Jugador IA ${i + 1} gana. El crupier se pasó.`;
            // Aquí podrías asignar saldo al jugador IA si manejas IA con saldo
        } else if (puntuacion > puntuacionCrupier) {
            mensajeIA = `Jugador IA ${i + 1} gana.`;
        } else if (puntuacion < puntuacionCrupier) {
            mensajeIA = `Jugador IA ${i + 1} pierde.`;
        } else {
            mensajeIA = `Jugador IA ${i + 1} empata con el crupier.`;
        }

        
        //mostrarAlertaCasino(`Turno IA ${i + 1}`, mensajeIA);
        console.log(`Turno IA ${i + 1}`, mensajeIA);
        //const mostrarMensajeDiv = document.getElementById(`resultado-${i}`);
        // mostrarMensajeDiv.innerText = mensajeIA;
        // mostrarMensajeDiv.classList.remove('hidden');

        const mostrarMensajeDiv = document.getElementById(`resultado-${i}`);
        mostrarMensajeDiv.textContent = mensajeIA;

        // Quitar clases anteriores
        mostrarMensajeDiv.classList.remove('hidden', 'show', 'gana', 'pierde', 'empata');

        // Asignar clase según resultado
        if (mensajeIA.includes('gana')) {
            mostrarMensajeDiv.classList.add('gana');
        } else if (mensajeIA.includes('pierde')) {
            mostrarMensajeDiv.classList.add('pierde');
        } else {
            mostrarMensajeDiv.classList.add('empata');
        }

        // Mostrar con animación
        mostrarMensajeDiv.classList.add('show');

        await esperar(800); // Espera 800ms antes del siguiente jugador
    }
}

// Función que determina el ganador
function determinarGanador() {
    const puntuacionJugador = calcularPuntuacion(manoJugador);
    const puntuacionCrupier = calcularPuntuacion(manoCrupier);
    let mensaje = '';

    if (puntuacionJugador > 21) {
        mensaje = '¡Perdiste!';
    } else if (puntuacionCrupier > 21) {
        mensaje = '¡Ganaste! El crupier se pasó.';
        saldoJugador += apuestaActual * 2;
    } else if (puntuacionJugador > puntuacionCrupier) {
        mensaje = '¡Ganaste!';
        saldoJugador += apuestaActual * 2;
    } else if (puntuacionJugador < puntuacionCrupier) {
        mensaje = '¡Perdiste!';
    } else {
        mensaje = 'Empate. Recuperas tu apuesta.';
        saldoJugador += apuestaActual;
    }
    actualizarSaldo();
    mostrarAlertaCasino(
        'Resultado de la mano',
        mensaje
    );
    TerminarJuego();
    
}

// Función que comprueba si el jugador se ha pasado de 21
function comprobarSiJugadorSePaso() {
    const puntuacionJugador = calcularPuntuacion(manoJugador);
    if (puntuacionJugador > 21) {
        desactivarBotones();
        finalizarGameplay();
    }
}

// Función que maneja cuando el jugador "para"
function jugadorPara() {
    // Bloqueamos botones para que no siga pidiendo cartas
    btnPedir.disabled = true;
    btnDoblar.disabled = true;
    btnParar.disabled = true;
    finalizarGameplay();
    
}

// Funcion que finaliza el gameplay
async function finalizarGameplay() {
    if(jugadores.length === 0){
        await turnoCrupier();
        await esperar(500);
        determinarGanador();
    }else{
        await turnoCrupier();
        await turnoJugadorIA(jugadores);
        await esperar(2000);
        determinarGanador();
    }
}

// Función que reinicia la interfaz de los botones
function resetBotones() {
    btnPedir.disabled = false;
    btnDoblar.disabled = false;
    btnParar.disabled = false;
}

// Función que desactiva los botones
function desactivarBotones() {
    btnPedir.disabled = true;
    btnDoblar.disabled = true;
    btnParar.disabled = true;
}

// Acabar el juego
function TerminarJuego() {
    desactivarBotones();
    cambiarPantallaJuegoAinicio();
}