# The Hydro Helper — Sustainable Irrigation System

An automated plant irrigation system using an Arduino microcontroller and soil-moisture sensors to regulate water flow, paired with a web dashboard for remote metric monitoring.

## How It Works
- Reads continuous soil-moisture sensor levels using embedded C on Arduino.
- Automatically triggers water flow when moisture drops below a calibrated threshold.
- Displays live moisture metrics and system status on a local web dashboard.

## Tech Stack
- **Hardware & Embedded:** Arduino, C, Soil-Moisture Sensors
- **Web Dashboard:** HTML5, CSS3, JavaScript

## Hardware & Dashboard Preview
<img width="1321" height="697" alt="hydrohelper project" src="https://github.com/user-attachments/assets/8c214b81-53ee-4d99-b5d1-54444cc1bc52" />
<img width="1050" height="802" alt="dashboard" src="https://github.com/user-attachments/assets/a8ef0279-e6b9-4c4a-a375-b2128619f775" />


## Setup & Usage
1. Upload the `.ino` sketch inside the `arduino` folder to your Arduino board via the Arduino IDE.
2. Connect the soil-moisture sensor and pump/relay module according to the pin definitions in the sketch.
3. Open `index.html` in a browser to view the monitoring dashboard.
