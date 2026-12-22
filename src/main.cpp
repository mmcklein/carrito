#include <Arduino.h>

constexpr uint8_t pins[] = {25,26,27,14,32,33,18,19};
#if defined(PRUEBA_RUEDA)
constexpr bool simulation = false, singleOnly = true;
#elif defined(CARRITO_REAL)
constexpr bool simulation = false, singleOnly = false;
#else
constexpr bool simulation = true, singleOnly = false;
#endif
constexpr int polarity[] = {1,-1,1,1}; // M1, M2, M3, M4 en orden de prueba
#ifdef CONTROL_WIFI_SIN_SENSOR
#include "control_wifi_sin_sensor.h"
#elif defined(CONTROL_WIFI)
#include "control_wifi.h"
#else
bool armed = false, moving = false;
uint32_t started;

void stopAll() {
  for (auto pin : pins) digitalWrite(pin, LOW);
  armed = false;
  moving = false;
}

void setup() {
  for (auto pin : pins) {
    pinMode(pin, OUTPUT);
    digitalWrite(pin, LOW);
  }
  Serial.begin(115200);
  Serial.println(simulation ? "SIMULACION USB" : singleOnly ? "UNA RUEDA. Detenido." : "CARRITO REAL. Detenido.");
}

void loop() {
  if (moving && millis()-started >= 200) {
    stopAll();
    Serial.println("Fin del pulso. Detenido.");
  }
  if (armed && millis()-started >= 5000) stopAll();
  if (!Serial.available()) return;
  int c = Serial.read();
  if (c == '\n' || c == '\r') return;
  if (moving) {
    stopAll();
    Serial.println("Parada.");
    return;
  }
  if (c == 'a') {
    started = millis();
    armed = true;
    Serial.println(singleOnly ? "5 s para elegir 1-4. x detiene." : "5 s para elegir w/s/q/e o 1-4. x detiene.");
    return;
  }
  int dir[4] = {};
  if (armed && c >= '1' && c <= '4') dir[c-'1'] = 1;
  else if (!singleOnly && armed && strchr("wsqe", c) && c != 0) {
    dir[0] = dir[1] = c == 'q' ? 0 : c == 's' ? -1 : 1;
    dir[2] = dir[3] = c == 'e' ? 0 : c == 's' ? -1 : 1;
  } else {
    stopAll();
    Serial.println(simulation ? "SIMULACION USB. Detenido." : "Detenido.");
    return;
  }
  stopAll();
  Serial.printf("%s M1 a M4 [%d %d %d %d]\n", simulation ? "SIMULACION" : "Pulso",
                dir[0],dir[1],dir[2],dir[3]);
  started = millis();
  moving = true;
  if (!simulation) for (int i=0;i<4;i++)
    if (dir[i]) digitalWrite(pins[2*i+(dir[i]*polarity[i]<0)], HIGH);
}
#endif
