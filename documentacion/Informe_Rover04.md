# Informe técnico del Rover 04

**Proyecto:** carrito 4×4 con ESP32, mando Wi-Fi, control por gestos y detección frontal de obstáculos.

## Objetivo

Construir y controlar un carrito de cuatro ruedas con los componentes disponibles. El prototipo permite conducirlo desde el navegador y usar los gestos de una mano capturados con la cámara de un celular. El HC-SR04 amplía el sistema con medición de distancia y bloqueo de movimientos hacia un obstáculo frontal.

## Diseño y montaje

El ESP32-D0WD-V3 ejecuta el mando web y genera las señales PWM de los cuatro motores TT. Dos L298N controlan los motores, uno por cada lado del chasis. Con las ruedas de cada lado en sentidos opuestos, el carrito puede girar sobre su eje. El [inventario](../materiales/README.md) detalla el montaje y las piezas de reserva.

| Elemento | Función |
|---|---|
| ESP32 clásico, flash de 4 MB | Punto de acceso Rover-04 y control de motores |
| Dos L298N y cuatro motorreductores TT | Avance, retroceso, giro y trompos |
| Redmi con IP Webcam | Captura de imágenes de la mano |
| PC con Python, Chrome y MediaPipe | Clasificación de gestos y envío de órdenes al ESP32 |
| HC-SR04, protoboard y dos resistencias de 10 kΩ | Medición frontal y adaptación de ECHO de 5 V a unos 2,5 V |

El ESP32 recibe alimentación USB desde la PC o una power bank de 5 V. Los L298N tienen su propia alimentación para motores y comparten GND con el ESP32. El [diagrama](hc-sr04-esp32.png) muestra la conexión del sensor a GPIO21 y GPIO22.

## Funcionamiento

El celular transmite el video por la red doméstica. MediaPipe estima 21 puntos de la mano en la PC. El mando interpreta el número de dedos y distingue dos combinaciones para los trompos. La activación requiere un pulgar arriba o el botón correspondiente, seguido de cinco dedos. El mando renueva la orden mientras el gesto sigue visible. Si desaparece la mano, envía una parada. La sesión queda en pausa y cinco dedos permiten retomar el control. El ESP32 detiene el movimiento cuando deja de recibir órdenes durante aproximadamente 350 ms.

El firmware del sensor muestra la distancia y bloquea el avance y los giros a 20 cm o menos o si la lectura deja de ser válida. El umbral es provisional y debe comprobarse a la velocidad de uso. La alarma de 3 cm suena en el navegador cuando está habilitada. El sensor frontal deja zonas sin cobertura, incluida la parte trasera.

## Resultados y verificaciones pendientes

| Prueba | Resultado |
|---|---|
| Identificar el ESP32 y la memoria | Chip ESP32-D0WD-V3, revisión 3.1, con flash de 4 MB identificado en Linux |
| Cargar el mando Wi-Fi | Grabación verificada y página abierta desde el celular |
| Probar cada rueda y el sentido de marcha | Los cuatro motores respondieron y el usuario confirmó la calibración |
| Control por gestos | Reconocimiento de mano confirmado con IP Webcam. Lógica de parada y activación comprobada en simulación |
| Trompos por gestos y renovación de órdenes | Pruebas de selección de gestos superadas. Falta comprobarlos con el carrito físico |
| Medición, alarma y bloqueo frontal | Implementados en el firmware. Falta confirmar el montaje y probarlos físicamente |
| Arduino IDE en Windows | Procedimiento documentado. Falta ejecutarlo en una PC con Windows |

La primera prueba pendiente es confirmar la distancia con las ruedas suspendidas. Después se puede medir la distancia real de frenado a baja potencia, verificar los trompos y ajustar el umbral según el resultado.

## Reproducción

El [manual de Windows con Arduino IDE](Manual_Windows_Arduino_IDE.md) incluye instalación, compilación, carga, prueba del sensor e inicio del mando por gestos.
