# Informe técnico del Rover 04

**Proyecto:** carrito 4×4 con ESP32, mando Wi-Fi y control por gestos.

## Objetivo

Construir y controlar un carrito de cuatro ruedas con los componentes disponibles. El prototipo permite conducirlo desde el navegador y usar los gestos de una mano capturados con la cámara de un celular. La configuración final prescinde de sensores en el chasis.

## Diseño y montaje

El ESP32-D0WD-V3 ejecuta el mando web y genera las señales PWM de los cuatro motores TT. Dos L298N controlan los motores, uno por cada lado del chasis. Con las ruedas de cada lado en sentidos opuestos, el carrito puede girar sobre su eje. El [inventario](../materiales/README.md) detalla el montaje y las piezas de reserva.

| Elemento | Función |
|---|---|
| ESP32 clásico, flash de 4 MB | Punto de acceso Rover-04 y control de motores |
| Dos L298N y cuatro motorreductores TT | Avance, retroceso, giro y trompos |
| Redmi con IP Webcam | Captura de imágenes de la mano |
| PC con Python, Chrome y MediaPipe | Clasificación de gestos y envío de órdenes al ESP32 |

El ESP32 recibe alimentación USB desde la PC o una power bank de 5 V. Los L298N tienen su propia alimentación para motores y comparten GND con el ESP32.

## Funcionamiento

El celular transmite el video por la red doméstica. MediaPipe estima 21 puntos de la mano en la PC. El mando interpreta el número de dedos y distingue dos combinaciones para los trompos. La activación requiere un pulgar arriba o el botón correspondiente, seguido de cinco dedos. El mando renueva la orden mientras el gesto sigue visible. Si desaparece la mano, envía una parada. La sesión queda en pausa y cinco dedos permiten retomar el control. El ESP32 detiene el movimiento cuando deja de recibir órdenes durante aproximadamente 350 ms.

En PlatformIO, la configuración final usa el entorno `wifi_sin_sensor`. El sketch incluido para Arduino IDE carga la misma variante. El operador conduce con la vista sobre el carrito y decide cuándo frenar ante obstáculos.

## Resultados y verificaciones pendientes

| Prueba | Resultado |
|---|---|
| Identificar el ESP32 y la memoria | Chip ESP32-D0WD-V3, revisión 3.1, con flash de 4 MB identificado en Linux |
| Cargar el mando Wi-Fi | Grabación verificada y página abierta desde el celular |
| Probar cada rueda y el sentido de marcha | Los cuatro motores respondieron y el usuario confirmó la calibración |
| Control por gestos | Reconocimiento de mano confirmado con IP Webcam. Lógica de parada y activación comprobada en simulación |
| Trompos por gestos y renovación de órdenes | Pruebas de selección de gestos superadas. Falta comprobarlos con el carrito físico |
| Arduino IDE en Windows | Procedimiento documentado. Falta ejecutarlo en una PC con Windows |

Queda cargar la variante final y comprobar avance, retroceso, giros, trompos y parada con las ruedas suspendidas.

## Reproducción

El [manual de Windows con Arduino IDE](Manual_Windows_Arduino_IDE.md) y la [guía de Fedora](Guia_Fedora_WiFi_sin_sensor.md) incluyen compilación, carga e inicio del mando por gestos.
