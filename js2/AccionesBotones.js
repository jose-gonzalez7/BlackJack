// =====================
// BOTONES Y LISTENERS
// =====================

// Botón de ayuda
const btnAyuda = document.querySelector('.rules-nav');
btnAyuda.addEventListener('click', (e) => {
    e.preventDefault();
    divReglas.style.display = 'block';
});

// Botón para cerrar reglas
btnCerrar.addEventListener('click', (e) => {
    e.preventDefault();
    divReglas.style.display = 'none';
});

// Botón empezar juego
const btnEmpezar = document.getElementById('start-game-button');
btnEmpezar.addEventListener('click', (e) => {
    e.preventDefault();
    if (!comprobarSaldo()) {
        //alert('No tienes fichas para jugar. Recarga la página para reiniciar tu saldo.');
        mostrarAlertaCasino(
        '¡Apuesta inválida!',
        'No tienes fichas para jugar. Recarga la página para reiniciar tu saldo.'
        );
        return;
    }
    if (!comprobarApuesta()) {
        mostrarAlertaCasino(
            '¡Apuesta inválida!',
            'Debes ingresar una cantidad antes de comenzar el juego.'
            );
        return;
    }
    iniciarJuego();
});

// Botón reiniciar juego
btnReiniciar.addEventListener('click', (e) => {
    e.preventDefault();
    reiniciarJuego();
});

// Selección de fichas
fichas.forEach(ficha => {
    ficha.addEventListener('click', (e) => {
        e.preventDefault();
        const valor = parseInt(e.currentTarget.id.split('-')[1]);
        if (!isNaN(valor)) {
            if (apuestaActual + valor <= saldoJugador) {
                apuestaActual += valor;
                actualizarApuesta();
            } else {
                mostrarAlertaCasino(
                    '¡Apuesta inválida!',
                    'No puedes apostar más de lo que tienes.'
                );
            }
        } else {
            console.error('Valor de ficha inválido', ficha.id);
        }
    });
});

// Botones de acción en el juego
btnPedir.addEventListener('click', (e) => {
    e.preventDefault();
    pedirCartaJugador();
    comprobarSiJugadorSePaso();
});

btnDoblar.addEventListener('click', (e) => {
    e.preventDefault();
    if (!doblar) {
        mostrarAlertaCasino(
            '¡Acción no permitida!',
            'No puedes doblar más de una vez.'
        );
        return;
    }
    doblarApuesta();
});

btnParar.addEventListener('click', (e) => {
    e.preventDefault();
    jugadorPara();
});
