# Inventario de Rover 04

## Carrito montado

| Cantidad | Material | Uso o estado |
|---|---|---|
| 1 | ESP32-D0WD-V3, revisión 3.1, flash de 4 MB | Control Wi-Fi y motores |
| 2 | L298N de doble puente H | Uno por lado, cuatro canales |
| 4 | Motorreductores DC tipo TT | Dos por lado, sentido calibrado |
| 4 | Ruedas con neumáticos | Tracción 4×4 |
| 1 | Chasis de dos niveles | Dos placas, tornillos, tuercas y separadores |
| 4 aparentes | Discos en los ejes | Posibles discos de encoder, sin lectores confirmados |
| 2 | Celdas LINTON ICR18650-1500HC, 3,7 V | Capacidad, corriente máxima y protección sin verificar |
| 1 | Portabaterías doble 18650 | Aparentemente en serie |
| 1 | Interruptor | Alimentación de motores |
| Varios | Cables y puentes | Hay conductores recuperados de un mouse. Verificar la sección y protección antes de usarlos para potencia |

## Sensores y accesorios identificados

| Cantidad | Material | Uso previsto |
|---|---|---|
| 1 | HC-SR04 | Distancia frontal. Montaje pendiente de confirmar |
| 1 | PIR tipo HC-SR501 | Movimiento con el vehículo estacionado |
| 1 | MH-Sensor-Series tipo TCRT5000 | Reflexión y seguimiento de línea |
| 1 | Microservo SG90 de 9 g con brazos y tornillos | Orientar el sensor |
| 1 | Cargador doble para las celdas | Especificaciones sin verificar |
| 1 | Pila de 9 V | Reserva, fuera del circuito |

## Kit de electrónica

Cantidades de catálogo pendientes de recuento. Incluyen las piezas ya utilizadas. El PIR figura una sola vez, arriba.

| Cantidad | Material |
|---|---|
| 1 | Protoboard de 830 puntos |
| 1 | Pantalla OLED de 0,96 pulgadas |
| 1 de cada | Detector infrarrojo de obstáculos, módulo LDR y DHT11 |
| 1 | Potenciómetro de 10 kΩ |
| 30 en total | Resistencias de 220 Ω, 1 kΩ y 10 kΩ |
| 1 de cada | Buzzer activo y pasivo |
| 1 | Relé doble de 5 V |
| 6 | Pulsadores |
| 10 de cada | Cables Dupont macho-macho, hembra-hembra y macho-hembra |
| 5 por color, aprox. | LED rojos, verdes y amarillos |
| 2 | LED RGB |
| 1 | Cable micro-USB |

## Equipo auxiliar y placas de reserva

- Un celular Android con IP Webcam y una PC Linux con Ethernet y Wi-Fi para el control por gestos.
- Un ESP32-C3 Mini de 4 MB y su cable USB. Chip y flash identificados.
- Un Arduino compatible con UNO y CH340. Respondió al diagnóstico, pines sin comprobar.
- Un ESP32 DevKit V1 adicional con fallo de comunicación pendiente de diagnóstico.
- Equipo de audio con micrófono y manos libres, modelos sin identificar.
