# Blackjack JS

Un juego de **Blackjack** desarrollado en JavaScript, HTML y CSS que permite jugar de 2 a 6 jugadores contra la banca (crupier). La aplicación se ejecuta en el navegador y ofrece una experiencia interactiva simple.

---

## 🔹 Requisitos del Juego

### Estructura del Juego
- El juego permite de **2 a 6 jugadores** más la banca.
- El **crupier** es controlado por el programa.

### Valores de las Cartas
- Cartas del 2 al 10: valen su valor numérico.
- J, Q, K (figuras): valen 10 puntos cada una.
- As: vale 1 u 11 puntos, según convenga para tu mano.

### Distribución de Cartas
- Cada jugador y el crupier reciben **2 cartas al inicio del juego**.
- Una de las cartas del crupier permanece **oculta**.

### Turnos de los Jugadores
- Cada jugador puede elegir entre **"Pedir carta" (hit)** o **"Plantarse" (stand)**.
- El jugador puede seguir pidiendo cartas hasta plantarse o pasarse de 21.

### Turno del Crupier
- Una vez que todos los jugadores han terminado, el **crupier revela su carta oculta**.

### Determinación del Ganador
- Se comparan las manos de los jugadores con la del crupier.
- Los jugadores que no se pasen de 21 y tengan un total mayor que el crupier ganan.

#### Cómo se gana
- Si tu mano supera 21 → **pierdes automáticamente**.
- Si tu mano es mayor que la del crupier sin pasarte → **ganas**.
- Si el crupier se pasa → **ganas**.
- Si tú y el crupier tienen el mismo puntaje → **empate**.
- Cada jugador compite únicamente contra el crupier; las decisiones de otros jugadores **no afectan tu mano**.

### Interfaz de Usuario
- Interfaz simple en el navegador con botones para **pedir carta**, **plantarse** y **reiniciar el juego**.

### Otras Consideraciones
- Sistema para **reiniciar el juego** después de cada ronda.
- Opcional: soporte para apuestas.

---

## 🚀 Instalación (el repositorio es privado)

1. Clona este repositorio:
```bash
git clone https://github.com/jose-gonzalez7/blackJack.git
