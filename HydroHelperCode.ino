// ** Hydro Helper - Automated Irrigation System **

// Analog pin connected to soil moisture sensor
const int MOISTURE_PIN  = A0;

// Indicates dry soil / that watering is in progress
const int RED_LED_PIN   = 7;  

// Indicates sufficient moisture / no watering is happening
const int GREEN_LED_PIN = 8;  

// Controls water pump (through transistor/MOSFET/relay)
const int PUMP_PIN      = 9;

// Buzzer pin
const int BUZZER_PIN    = 10;

// Moisture Scale & Threshold (0 = completely dry, 1023 = completely wet)
const int MOISTURE_THRESHOLD = 600;

// Delay between sensor checks
const int READ_DELAY_MS      = 250;

// Tracks whether the 2-second "wet/ready" chime was already played for the current wet state
bool wetChimePlayed = false;

void playWetBuzzer() {

  // Plays a tone for 2 seconds (2000 ms)
  tone(BUZZER_PIN, 1000); // 1 kHz tone
  delay(2000);
  noTone(BUZZER_PIN);
}

void setPumpState(bool turnOn) {
  digitalWrite(PUMP_PIN, turnOn ? HIGH : LOW);
}

// Sends live metrics over USB Serial for the Hydro Helper web dashboard
void sendDashboardData(int moisture, bool pumpOn, const char* ledState) {
  Serial.print("MOISTURE:");
  Serial.print(moisture);
  Serial.print(",PUMP:");
  Serial.print(pumpOn ? 1 : 0);
  Serial.print(",LED:");
  Serial.println(ledState);
}

void setup() {
  Serial.begin(9600);

  pinMode(MOISTURE_PIN, INPUT);
  pinMode(RED_LED_PIN, OUTPUT);
  pinMode(GREEN_LED_PIN, OUTPUT);
  pinMode(PUMP_PIN, OUTPUT);
  pinMode(BUZZER_PIN, OUTPUT);

  // Start with pump and outputs safely off
  setPumpState(false);
  digitalWrite(RED_LED_PIN, LOW);
  digitalWrite(GREEN_LED_PIN, LOW);
  digitalWrite(BUZZER_PIN, LOW);
}

void loop() {
  int moistureValue = analogRead(MOISTURE_PIN);
  bool isDry = moistureValue < MOISTURE_THRESHOLD;
  const char* ledState = isDry ? "RED" : "GREEN";

  // Send live sensor, pump, and LED state to the dashboard
  sendDashboardData(moistureValue, isDry, ledState);

  if (isDry) {
    // Soil is dry / below threshold: Red LED = ON, Pump = ON, Green LED = OFF
    digitalWrite(RED_LED_PIN, HIGH);
    digitalWrite(GREEN_LED_PIN, LOW);
    setPumpState(true);

    // Reset chime flag so it plays again once soil reaches the threshold
    wetChimePlayed = false;
  } else {
    // Soil has reached or exceeded threshold: Stop pump, Green LED = ON, Red LED = OFF
    setPumpState(false);
    digitalWrite(RED_LED_PIN, LOW);
    digitalWrite(GREEN_LED_PIN, HIGH);

    // Play the 2-second sound once when wet / threshold is met
    if (!wetChimePlayed) {
      playWetBuzzer();
      wetChimePlayed = true;
    }
  }

  delay(READ_DELAY_MS);
}