# Manual de Rover 04 en Windows con Arduino IDE

Este manual carga el firmware del carrito en el **ESP32 clásico ESP32-D0WD-V3 de 4 MB**, conectado a los dos L298N. El ESP32-C3 Mini queda fuera de esta instalación.

## 1. Instalar Arduino IDE y el soporte ESP32

1. Instala [Arduino IDE 2 para Windows](https://www.arduino.cc/en/software).
2. Abre **Archivo → Preferencias** y agrega esta dirección en **URLs adicionales del gestor de tarjetas**.

   ```text
   https://espressif.github.io/arduino-esp32/package_esp32_index.json
   ```

3. Abre **Herramientas → Placa → Gestor de tarjetas**. Busca **esp32 by Espressif Systems** e instala una versión estable **3.x**. El código usa la API PWM de Arduino-ESP32 3.x, que incluye `ledcAttach`. [Instalación oficial](https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html) · [Referencia de LEDC](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/ledc.html)

## 2. Abrir el sketch y compilar

1. Copia toda la carpeta [Rover04](Arduino_IDE/Rover04/) a **Documentos → Arduino**. Conserva juntos `Rover04.ino`, `rover.h`, `control_wifi.h` y `credenciales.h`.
2. Abre `Rover04.ino` con Arduino IDE. En la pestaña `credenciales.h`, reemplaza `cambia-esta-clave` por una contraseña propia de 8 a 63 caracteres. Conserva las comillas. Guarda esa copia en tu PC.
3. En **Herramientas → Placa**, selecciona **ESP32 Dev Module**. En **Flash Size**, conserva **4 MB**. En **Partition Scheme**, selecciona **Default 4MB** si aparece esa opción.
4. Pulsa **Verificar** ✓ para compilar. Las bibliotecas WiFi y WebServer vienen con el paquete de Espressif.

## 3. Subir el programa

1. Apaga la alimentación de los motores. Conecta el ESP32 por USB de datos.
2. Abre **Administrador de dispositivos → Puertos (COM y LPT)**. Anota el COM que aparece al conectar el ESP32 y elige ese mismo puerto en **Herramientas → Puerto**.
3. Pulsa **Subir** →. Al terminar, abre el **Monitor serie a 115200 baudios**. Si no ves la dirección, pulsa **EN** una vez. La dirección normal es `192.168.4.1`.
4. Conecta el celular a la red **Rover-04** con la clave que configuraste. Si Android avisa que no hay internet, conserva la conexión. Abre `http://192.168.4.1`.

## 4. Conectar y verificar el HC-SR04

Usa el [diagrama del HC-SR04](hc-sr04-esp32.png). Los pines son TRIG a GPIO21, ECHO a GPIO22 mediante dos resistencias de 10 kΩ, GND común y VCC a 5 V regulados. Usa el pin 5V/VIN de la placa solo si confirmas que entrega 5 V cuando el ESP32 recibe alimentación USB. Una fuente USB de 5 V con bornes también sirve para el sensor si comparte GND. [Referencia de conexiones y divisor](https://learn.adafruit.com/ultrasonic-sonar-distance-sensors/pinouts)

Primero comprueba en el mando que la distancia cambie al acercar un objeto. Luego, con las ruedas levantadas, comprueba el movimiento y el bloqueo de avance y giros a 20 cm o menos. El programa también bloquea esos movimientos cuando indica **Sin lectura**. El retroceso sigue disponible. Activa manualmente la alarma en el navegador y acerca el objeto a unos 3 cm para oírla con el carrito parado.

## 5. Usar gestos en la PC con Windows

Arduino IDE carga el programa del ESP32. El reconocimiento de la mano se ejecuta por separado en Chrome, con Python como puente entre la cámara IP y el robot.

1. Instala [Python 3 para Windows](https://www.python.org/downloads/windows/) y abre PowerShell en la carpeta raíz del proyecto, donde está `gestos`.
2. Ejecuta estos comandos. El primero necesita internet para descargar MediaPipe la primera vez.

   ```powershell
   py -3 gestos/instalar.py
   py -3 gestos/mando.py
   ```

3. Conecta la PC a la red doméstica por Ethernet y a **Rover-04** por Wi-Fi. Conecta el Redmi a la red doméstica y arranca [IP Webcam](https://play.google.com/store/apps/details?id=com.pas.webcam). Prueba con 640 × 480.
4. Abre `http://127.0.0.1:8767` en Chrome en la PC. Introduce la dirección que muestra IP Webcam y pulsa **Conectar cámara**. Prueba en simulación y activa el robot solo cuando el mando reconoce los gestos.

| Gesto | Acción |
|---|---|
| 👍 mantenido 0,8 s, luego palma con cinco dedos | Activar |
| 1, 2, 3 o 4 dedos | Avanzar, retroceder, izquierda o derecha |
| 🤘 Índice y meñique | Trompo izquierdo |
| 🤙 Pulgar y meñique | Trompo derecho |
| Palma o puño | Frenar y conservar la sesión |
| PARAR o espacio | Frenar y desactivar |

Si se pierde la mano, muestra cinco dedos para retomar el control. Usa un solo mando a la vez.

## Solución de problemas

| Síntoma | Qué revisar |
|---|---|
| No aparece un COM | Prueba otro cable USB de datos. Si Windows muestra el CP2102 sin controlador, instala el [CP210x Universal Windows Driver](https://www.silabs.com/software-and-tools/usb-to-uart-bridge-vcp-drivers?tab=downloads). |
| El COM está ocupado | Cierra el monitor serie y otras aplicaciones que lo usen. |
| Se queda en Connecting | Mantén BOOT mientras conecta. Suéltalo cuando empiece la escritura. |
| `ledcAttach` no existe | Selecciona una placa del paquete ESP32 de Espressif 3.x. |
| `credenciales.h` no existe | Copia la carpeta Rover04 completa. |
| El mando dice Sin lectura | Verifica los 5 V del sensor, GND común, GPIO21 y el divisor que llega a GPIO22. |
| No aparece el video por gestos | Comprueba que la PC y el teléfono compartan la red doméstica y que IP Webcam siga transmitiendo. |
