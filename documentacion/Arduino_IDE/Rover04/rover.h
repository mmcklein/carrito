#pragma once
#include <Arduino.h>

// Dos salidas por motor, en el orden delantero y trasero de cada lado.
constexpr uint8_t pins[] = {25, 26, 27, 14, 32, 33, 18, 19};
constexpr int polarity[] = {1, -1, 1, 1};
#include "control_wifi.h"
