# Rover 04 en Fedora: firmware sin sensor y cámara por gestos

Esta guía corresponde al entorno PlatformIO `wifi_sin_sensor`. No conecta ni consulta el HC-SR04; el carrito no detecta obstáculos. El PC ejecuta el reconocimiento de gestos y el ESP32 recibe las órdenes por Wi-Fi.

## Preparación

Desde la raíz del proyecto:

```sh
cd ~/Documentos/ChatGPT/so/prueba_robot
```

La primera vez, prepara la clave del punto de acceso. Si ya existe `src/credenciales.h`, no lo sobrescribas:

```sh
cp -n credenciales.example.h src/credenciales.h
nano src/credenciales.h
```

En `ROVER_CLAVE`, configura una contraseña de 8 a 63 caracteres. Si vas a usar gestos sin internet, instala los recursos de cámara mientras tengas conexión:

```sh
python3 gestos/instalar.py
```

## Cargar el firmware sin sensor

Conecta el ESP32 por USB. Mantén apagada la alimentación de los motores durante la carga. Comprueba el puerto:

```sh
python3 -m platformio device list
```

Usa el puerto que aparezca para el ESP32, por ejemplo `/dev/ttyUSB0`:

```sh
python3 -m platformio run -e wifi_sin_sensor --target upload --upload-port /dev/ttyUSB0
python3 -m platformio device monitor -e wifi_sin_sensor --port /dev/ttyUSB0
```

Al terminar la carga, el monitor debe mostrar `192.168.4.1`. Para salir del monitor, pulsa `Ctrl+C`.

El firmware y la clave del punto de acceso se guardan en la memoria del ESP32. Al apagarlo no se borran; al encenderlo vuelve a crear la red `Rover-04` con la misma clave. Solo cambiarán si se carga otro firmware o se borra y reprograma la memoria. El PC deberá volver a conectarse a la red después de reiniciar.

## Probar el mando directo

Conecta el PC a `Rover-04`, usando la clave configurada, y abre:

```sh
xdg-open http://192.168.4.1
```

El mando táctil permite probar avance, retroceso, giros y trompos. Para que los motores se muevan, conecta su alimentación habitual después de cargar el ESP32. Haz las pruebas con las ruedas levantadas y mantén una parada accesible.

## Ver la cámara y conducir por gestos

1. Conecta el PC por Ethernet a la red doméstica y por Wi-Fi a `Rover-04`. Conecta el teléfono a la red doméstica e inicia IP Webcam a 640 × 480.
2. Desde otra terminal, en la raíz del proyecto, ejecuta:

   ```sh
   python3 gestos/mando.py
   ```

   Déjala abierta. Si aparece `Address already in use` en el puerto 8767, puede que el servidor ya esté corriendo; compruébalo con `curl -sS -o /dev/null -w 'HTTP %{http_code}\n' http://127.0.0.1:8767/`. Si responde `HTTP 200`, no inicies una segunda copia.
3. Abre la interfaz en el navegador:

   ```sh
   xdg-open http://127.0.0.1:8767
   ```

4. Introduce la dirección HTTP que muestra IP Webcam. Prueba primero en simulación; activa el robot solo cuando la conexión y los gestos funcionen.

Una vez descargados MediaPipe y el modelo, el mando funciona en la red local sin internet. El PC necesita alcanzar el teléfono por la red doméstica y el ESP32 por `Rover-04`.

## Copia al teléfono

La carpeta `PCU` puede guardar un respaldo del proyecto, los modelos y estas instrucciones. El teléfono no compila ni carga el firmware: para eso se usa Fedora y el ESP32 por USB. El teléfono sirve como cámara IP durante el control por gestos. Mantén privada la copia de `src/credenciales.h`, ya que contiene la clave de `Rover-04`.
