# Rover 04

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

```sh
python3 -m platformio run -e wifi --target upload
python3 -m platformio device monitor -e wifi
```

Conéctate a Rover-04 y abre http://192.168.4.1. El firmware wifi de este repositorio requiere una lectura válida superior a 20 cm para avanzar o girar. Sin sensor solo permite retroceder. La alarma del navegador se activa manualmente y suena a 3 cm o menos.

## Conexiones del prototipo

| L298N | IN1 | IN2 | IN3 | IN4 |
|---|---|---|---|---|
| Izquierdo | GPIO25 | GPIO26 | GPIO27 | GPIO14 |
| Derecho | GPIO32 | GPIO33 | GPIO18 | GPIO19 |

ENA y ENB habilitados con puentes. Alimentación de motores independiente y GND común. Prueba con ruedas suspendidas. No conectes 5 V a los GPIO. El HC-SR04 usa TRIG en GPIO21 y ECHO en GPIO22 mediante divisor de dos resistencias de 10 kΩ, una entre ECHO y GPIO22 y otra entre GPIO22 y GND. El sensor frontal no cubre la parte trasera.
