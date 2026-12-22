# Rover 4

[Manual de Windows con Arduino IDE](documentacion/Manual_Windows_Arduino_IDE.md) · [Informe técnico](documentacion/Informe_Rover04.md)

[Inventario de materiales, cantidades y estado](materiales/README.md)

## Conducción por gestos

La cámara del teléfono envía video a la PC mediante IP Webcam. El navegador procesa los 21 puntos de la mano con MediaPipe. El servidor local envía órdenes al ESP32 por Wi-Fi.

1. Con internet, ejecuta `python3 gestos/instalar.py` para obtener [MediaPipe Tasks Vision](https://www.npmjs.com/package/@mediapipe/tasks-vision) y el [modelo de mano](https://ai.google.dev/edge/mediapipe/solutions/vision/hand_landmarker). Los recursos quedan disponibles sin internet.
2. Conecta la PC a la red doméstica por Ethernet y a Rover-04 por Wi-Fi. En el teléfono usa la red doméstica e inicia IP Webcam en HTTP a 640 × 480.
3. Ejecuta `python3 gestos/mando.py` y abre http://127.0.0.1:8767 en Chrome en la PC. Introduce la dirección HTTP que muestra el teléfono. El servidor busca /video y usa /shot.jpg como alternativa.
4. Ensaya en simulación. Para activar, mantén el pulgar arriba durante 0,8 s o pulsa **Activar robot**. Muestra cinco dedos durante 0,3 s dentro de los siguientes 12 s. Espera a que aparezca **ACTIVO**.

Mantén el gesto durante 0,3 s con la mano completa visible en cualquier parte de la imagen.

| Dedos | Acción |
|---|---|
| 1 | Avanzar |
| 2 | Retroceder |
| 3 | Izquierda |
| 4 | Derecha |
| 5 | Parar sin desactivar |
| Índice y meñique 🤘 | Trompo izquierdo |
| Pulgar y meñique 🤙 | Trompo derecho |
| Puño | Parar sin desactivar |
| PARAR o tecla de espacio | Parar y desactivar |

Si se pierde la mano, el mando pide parar. Muestra cinco dedos para continuar sin límite de tiempo mientras siga la sesión. Para probar las transiciones sin motores, ejecuta `node --test gestos/dedos.test.mjs`.

La potencia por gestos es del 50 %. Usa un mando a la vez. Abrir de nuevo la página del ESP32 sustituye la sesión anterior.

Carrito 4×4 con ESP32 clásico y dos controladores L298N. El mando del navegador permite avanzar, retroceder, doblar y girar sobre el eje. Al soltar el botón envía una parada. Si pasan 350 ms sin órdenes, el ESP32 corta el movimiento.

## Firmware

Desde la raíz del repositorio, con PlatformIO instalado y la alimentación de los motores apagada, prepara la clave del punto de acceso.

```sh
cp -n credenciales.example.h src/credenciales.h
```

Edita la clave local (8 a 63 caracteres). Conecta el ESP32 por USB y elige un entorno.

| Entorno | Uso |
|---|---|
| esp32dev | Simulación serie sin movimiento |
| rueda | a1 a a4 prueban una rueda durante 200 ms |
| carrito | aw, as, aq y ae prueban avance, retroceso, izquierda y derecha |
| wifi | Mando táctil y sensor frontal HC-SR04 |
| wifi_sin_sensor | Mando táctil y órdenes Wi-Fi, sin HC-SR04 |

Para el montaje actual, usa el entorno `wifi_sin_sensor`. Consulta la [guía de Fedora](documentacion/Guia_Fedora_WiFi_sin_sensor.md) para identificar el puerto.

```sh
python3 -m platformio run -e wifi_sin_sensor --target upload
python3 -m platformio device monitor -e wifi_sin_sensor
```

Conéctate a Rover-04 y abre http://192.168.4.1. Esta variante conserva el mando Wi-Fi y el control con `gestos/mando.py`. Conduce con el carrito a la vista en una zona despejada.

## Conexiones del prototipo

| L298N | IN1 | IN2 | IN3 | IN4 |
|---|---|---|---|---|
| Izquierdo | GPIO25 | GPIO26 | GPIO27 | GPIO14 |
| Derecho | GPIO32 | GPIO33 | GPIO18 | GPIO19 |

ENA y ENB habilitados con puentes. Alimentación de motores independiente y GND común. Prueba con ruedas suspendidas. No conectes 5 V a los GPIO. El [diagrama del HC-SR04](documentacion/hc-sr04-esp32.png) queda como referencia para el entorno histórico `wifi`.
