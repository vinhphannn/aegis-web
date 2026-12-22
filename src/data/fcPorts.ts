export type PortCategory = 'esc' | 'radio' | 'led' | 'sensor' | 'debug'
export type PortStatus = 'ok' | 'warn' | 'error'
export type FirmwareMode = 'px4' | 'betaflight'

export interface FcPortPin {
  pin: string | number
  signal: string
  mcu: string
  note: string
}

export interface FcPort {
  id: string
  name: string
  category: PortCategory
  side: 'TOP' | 'BOTTOM'
  connector: string
  status: PortStatus
  px4Status?: PortStatus
  summary: string
  px4Summary?: string
  posOverride?: [number, number, number]
  sizeOverride?: [number, number, number]
  pins: FcPortPin[]
  betaflight: string[]
  cli: string
  px4: string[]
  px4Params: string
}

export const FC_PORTS: FcPort[] = [
  {
    id: 'J10',
    name: 'ESC 4-in-1 Chính (Full BDShot)',
    category: 'esc',
    side: 'BOTTOM',
    connector: 'JST-SH 8-pin (1.0mm)',
    status: 'ok',
    summary: 'Cắm ESC 4-in-1 chính. 4 kênh Motor 1-4 hỗ trợ Bi-Directional DShot (RPM Filter), kèm ESC Telemetry và cảm biến dòng.',
    pins: [
      { pin: 1, signal: 'GND', mcu: '-', note: 'Mass chung' },
      { pin: 2, signal: '+VDC', mcu: '-', note: 'Nguồn pin LiPo 2S-6S (7-27V) vào BEC & cầu phân áp R8/R9' },
      { pin: 3, signal: 'MOTOR 1 (PWM1)', mcu: 'PE14 (TIM1_CH4)', note: 'Motor 1 (BDShot)' },
      { pin: 4, signal: 'MOTOR 2 (PWM3)', mcu: 'PE11 (TIM1_CH2)', note: 'Motor 2 (BDShot)' },
      { pin: 5, signal: 'MOTOR 3 (PWM5)', mcu: 'PB1 (TIM3_CH4)', note: 'Motor 3 (BDShot)' },
      { pin: 6, signal: 'MOTOR 4 (PWM7)', mcu: 'PD12 (TIM4_CH1)', note: 'Motor 4 (BDShot)' },
      { pin: 7, signal: 'UART7_RX', mcu: 'PE7', note: 'ESC Telemetry (RPM, nhiệt độ, dòng)' },
      { pin: 8, signal: 'BATT_CURR', mcu: 'PC1 (ADC1)', note: 'Tín hiệu cảm biến dòng từ ESC' },
    ],
    betaflight: [
      'Tab Motors: Chọn giao thức DSHOT600 hoặc DSHOT300; bật Bidirectional DShot nếu ESC chạy BLHeli32 / Bluejay / AM32.',
      'Tab Ports: Nếu dùng dây ESC Telemetry (Pin 7), bật ESC Sensor ở cột Sensor Input trên dòng UART7.',
      'Tab Power & Battery: Voltage Scale đã cài mặc định 110 (khớp R8=100k / R9=10k).',
    ],
    cli: 'set motor_pwm_protocol = DSHOT600\nset dshot_bidir = ON\nsave',
    px4: [
      'Tab Actuators: Mặc định đã gán sẵn MAIN 1 = Motor 1 (PE14), MAIN 3 = Motor 3 (PE11), MAIN 5 = Motor 2 (PB1), MAIN 7 = Motor 4 (PD12), chuẩn DShot600.',
      'Tab Power: Cầu phân áp đã đặt sẵn BAT1_V_DIV = 11.0, cảm biến dòng BAT1_A_PER_V = 40.',
      'Pin 7 (UART7_RX / PE7) trong PX4 là cổng URT6 (/dev/ttyS6) cho ESC Telemetry.',
    ],
    px4Params: 'PWM_MAIN_TIM0 = -4  # DShot600\nPWM_MAIN_TIM1 = -4\nPWM_MAIN_TIM2 = -4\nPWM_MAIN_FUNC1 = 101  # Motor 1\nPWM_MAIN_FUNC3 = 103  # Motor 3\nPWM_MAIN_FUNC5 = 102  # Motor 2\nPWM_MAIN_FUNC7 = 104  # Motor 4\nBAT1_V_DIV = 11.0',
  },
  {
    id: 'J14',
    name: 'ESC Phụ / Servo (Motor 5-8)',
    category: 'esc',
    side: 'BOTTOM',
    connector: 'JST-SH 8-pin (1.0mm)',
    status: 'ok',
    summary: 'Cổng mở rộng cho Hexacopter, Octocopter hoặc Servo cánh bằng (Motor 5-8).',
    pins: [
      { pin: 1, signal: 'GND', mcu: '-', note: 'Mass chung' },
      { pin: 2, signal: '+VDC', mcu: '-', note: 'Nguồn pin LiPo 2S-6S' },
      { pin: 3, signal: 'MOTOR 5 (PWM2)', mcu: 'PE13 (TIM1_CH3)', note: 'Motor / Servo 5' },
      { pin: 4, signal: 'MOTOR 6 (PWM6)', mcu: 'PB0 (TIM3_CH3)', note: 'Motor / Servo 6' },
      { pin: 5, signal: 'MOTOR 7 (PWM4)', mcu: 'PE9 (TIM1_CH1)', note: 'Motor / Servo 7' },
      { pin: 6, signal: 'MOTOR 8 (PWM8)', mcu: 'PD13 (TIM4_CH2)', note: 'Motor / Servo 8' },
      { pin: 7, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 8, signal: 'GND / NC', mcu: '-', note: 'Mass / Không kết nối tín hiệu' },
    ],
    betaflight: [
      'Tự động dùng khi chọn Mixer Hexacopter / Octocopter hoặc cấu hình Servo trong Betaflight.',
      'Các chân timer TIM1/TIM3/TIM4 đã được khai báo sẵn trong target.',
    ],
    cli: 'resource MOTOR 5 E13\nresource MOTOR 6 B00',
    px4: [
      'Các chân này tương ứng MAIN 2 (PE13), MAIN 4 (PE9), MAIN 6 (PB0), MAIN 8 (PD13) trong tab Actuators.',
      'Khi bay VTOL hoặc Cánh bằng cần Servo 50Hz: gom 4 motor nâng vào MAIN 1-4 (TIM1) chạy DShot600, và dùng MAIN 5-6 (TIM3) + MAIN 7-8 (TIM4) đặt PWM 50Hz cho tối đa 4 Servo.',
    ],
    px4Params: 'PWM_MAIN_TIM0 = -4   # MAIN 1-4 (TIM1): DShot600\nPWM_MAIN_TIM1 = 50   # MAIN 5-6 (TIM3): Servo 50Hz\nPWM_MAIN_TIM2 = 50   # MAIN 7-8 (TIM4): Servo 50Hz',
  },
  {
    id: 'J11',
    name: 'RC Input (ELRS / CRSF / SBUS)',
    category: 'radio',
    side: 'BOTTOM',
    connector: 'JST-SH 4-pin (1.0mm)',
    status: 'ok',
    summary: 'Cổng cắm mạch thu sóng điều khiển (ELRS 2.4G/915M/433M, TBS Crossfire, SBUS). Dùng UART6.',
    pins: [
      { pin: 1, signal: '+5V', mcu: '-', note: 'Nguồn 5V từ BEC' },
      { pin: 2, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 3, signal: 'USART6_TX', mcu: 'PC6', note: 'Nối vào RX của mạch thu' },
      { pin: 4, signal: 'USART6_RX', mcu: 'PC7', note: 'Nối vào TX của mạch thu' },
    ],
    betaflight: [
      'Tab Ports: Bật Serial Rx ở dòng UART6 (mặc định firmware đã bật sẵn).',
      'Tab Receiver: Chọn Receiver Mode = Serial (via UART), Provider = CRSF (nếu dùng ELRS/Crossfire) hoặc SBUS.',
      'Tab Modes: Gán kênh AUX cho mục ARM để có thể Arm mạch.',
    ],
    cli: 'serial 5 64 115200 57600 0 115200\nset serialrx_provider = CRSF\nsave',
    px4: [
      'Trong PX4, cổng J11 (USART6) là cổng RC mặc định (/dev/ttyS5). Firmware tự động nhận tín hiệu CRSF (ELRS) và SBUS.',
      'Tab Radio: Bật tay cầm và kiểm tra thanh Roll/Pitch/Yaw/Throttle theo chuẩn AETR.',
      'Tab Flight Modes: Gán kênh công tắc Arm (RC_MAP_ARM_SW), Mode (RC_MAP_FLTMODE) và Kill Switch (RC_MAP_KILL_SW).',
    ],
    px4Params: 'RC_CRSF_PRT_CFG = 0   # Tự động dùng cổng RC mặc định (/dev/ttyS5)\nRC_CRSF_TEL_EN = 1    # Bật Telemetry ngược về tay cầm ELRS\nRC_MAP_ARM_SW = 5     # AUX1 (Kênh 5) để Arm',
  },
  {
    id: 'J7',
    name: 'GPS + La bàn ngoài (Compass)',
    category: 'radio',
    side: 'TOP',
    connector: 'JST-SH 6-pin (1.0mm)',
    status: 'ok',
    summary: 'Kết nối module GPS + la bàn ngoại vi (M8N, M9N, M10...) qua UART3 và bus I2C1.',
    pins: [
      { pin: 1, signal: '+5V', mcu: '-', note: 'Nguồn 5V cho GPS' },
      { pin: 2, signal: 'USART3_TX', mcu: 'PD8', note: 'Nối vào RX của GPS' },
      { pin: 3, signal: 'USART3_RX', mcu: 'PD9', note: 'Nối vào TX của GPS' },
      { pin: 4, signal: 'I2C1_SCL', mcu: 'PB8', note: 'SCL la bàn ngoài' },
      { pin: 5, signal: 'I2C1_SDA', mcu: 'PB9', note: 'SDA la bàn ngoài' },
      { pin: 6, signal: 'GND', mcu: '-', note: 'Mass' },
    ],
    betaflight: [
      'Tab Ports: Ở dòng UART3, cột Sensor Input chọn GPS (Baudrate Auto hoặc 115200).',
      'Tab Configuration: Bật GPS (Protocol UBLOX, bật Auto Baud & Auto Config).',
      'Nếu module có la bàn (QMC5883L/IST8310), bật thêm Magnetometer trong tab Configuration.',
    ],
    cli: 'serial 2 2 115200 57600 0 115200\nfeature GPS\nsave',
    px4: [
      'Trong PX4, cổng J7 (USART3) là cổng GPS 1 (/dev/ttyS2) và bus I2C1 cho la bàn ngoài.',
      'Tab Parameters: Đặt GPS_1_CONFIG = 201 (GPS 1), GPS_1_PROTOCOL = 1 (u-blox).',
      'Nếu module GPS có la bàn (QMC5883L/IST8310), giữ SYS_HAS_MAG = 1 và vào Sensors -> Compass để Calibrate.',
    ],
    px4Params: 'GPS_1_CONFIG = 201    # GPS 1 (/dev/ttyS2, USART3)\nGPS_1_PROTOCOL = 1    # u-blox\nSER_GPS1_BAUD = 0     # Auto baud\nSYS_HAS_MAG = 1',
  },
  {
    id: 'J8',
    name: 'VTX Digital / DJI O3 / Walksnail',
    category: 'radio',
    side: 'BOTTOM',
    connector: 'JST-SH 6-pin (1.0mm)',
    status: 'ok',
    summary: 'Cấp nguồn 12V và truyền MSP DisplayPort OSD cho VTX Digital (DJI O3, Walksnail Avatar, HDZero).',
    pins: [
      { pin: 1, signal: '+12V', mcu: '-', note: 'Nguồn 12V/3A từ BEC U4' },
      { pin: 2, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 3, signal: 'USART2_TX', mcu: 'PA2', note: 'Nối vào RX của VTX' },
      { pin: 4, signal: 'USART2_RX', mcu: 'PA3', note: 'Nối vào TX của VTX' },
      { pin: 5, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 6, signal: '+12V', mcu: '-', note: 'Nguồn 12V' },
    ],
    betaflight: [
      'Tab Ports: Ở dòng UART2, cột Peripherals chọn VTX (MSP + Displayport).',
      'Tab Presets: Có thể load preset "OSD for DJI O3 / HDZero / Walksnail" để cấu hình nhanh.',
    ],
    cli: 'serial 1 131073 115200 57600 0 115200\nsave',
    px4: [
      'Trong PX4, cổng J8 (USART2) được ánh xạ thành GPS 2 (/dev/ttyS1).',
      'Có thể dùng cho GPS phụ (GPS_2_CONFIG = 202), hoặc cắm VTX Digital MSP OSD (bật OSD_ENABLED = 1 / msp_osd).',
    ],
    px4Params: 'GPS_2_CONFIG = 202    # GPS 2 (/dev/ttyS1, USART2)\n# Hoặc dùng MSP OSD cho VTX Digital',
  },
  {
    id: 'J12',
    name: 'Telemetry 1 (UART1)',
    category: 'radio',
    side: 'BOTTOM',
    connector: 'JST-SH 4-pin (1.0mm)',
    status: 'ok',
    summary: 'Cổng UART1 cho module Telemetry (SiK Radio, Wi-Fi/BT bridge) hoặc thiết bị MSP.',
    pins: [
      { pin: 1, signal: '+5V', mcu: '-', note: 'Nguồn 5V' },
      { pin: 2, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 3, signal: 'USART1_TX', mcu: 'PA9', note: 'TX1' },
      { pin: 4, signal: 'USART1_RX', mcu: 'PA10', note: 'RX1' },
    ],
    betaflight: [
      'Tab Ports: Bật MSP hoặc chọn Telemetry / Peripheral phù hợp ở dòng UART1.',
    ],
    cli: 'serial 0 1 115200 57600 0 115200\nsave',
    px4: [
      'Trong PX4, cổng J12 (USART1) là cổng TELEM 1 (/dev/ttyS0), mặc định chạy MAVLink (MAV_0_CONFIG = 101).',
      'Cắm thẳng bộ thu phát Telemetry (SiK Radio, ESP32 MAVLink WiFi/UDP) ở tốc độ 57600 hoặc 115200 bps.',
    ],
    px4Params: 'MAV_0_CONFIG = 101    # TELEM 1 (/dev/ttyS0, USART1)\nSER_TEL1_BAUD = 57600 # Hoặc 115200 cho SiK/WiFi',
  },
  {
    id: 'J16',
    name: 'Telemetry 2 (UART4)',
    category: 'radio',
    side: 'TOP',
    connector: 'JST-SH 4-pin (1.0mm)',
    status: 'ok',
    summary: 'Cổng UART4 dự phòng cho Telemetry phụ, SmartAudio/IRC Tramp hoặc cảm biến nối tiếp.',
    pins: [
      { pin: 1, signal: '+5V', mcu: '-', note: 'Nguồn 5V' },
      { pin: 2, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 3, signal: 'UART4_TX', mcu: 'PA0', note: 'TX4' },
      { pin: 4, signal: 'UART4_RX', mcu: 'PA1', note: 'RX4' },
    ],
    betaflight: [
      'Tab Ports: Cấu hình dòng UART4 theo thiết bị ngoại vi bạn cắm vào.',
    ],
    cli: 'resource SERIAL_TX 4 A00\nresource SERIAL_RX 4 A01',
    px4: [
      'Trong PX4, cổng J16 (UART4) là cổng TELEM 2 (/dev/ttyS3).',
      'Dùng cho MAVLink phụ (Companion Computer / OSD) với MAV_1_CONFIG = 102, hoặc cắm Optical Flow / Rangefinder.',
    ],
    px4Params: 'MAV_1_CONFIG = 102    # TELEM 2 (/dev/ttyS3, UART4)\nSER_TEL2_BAUD = 115200',
  },
  {
    id: 'J17',
    name: 'Telemetry 3 / Lidar (UART5)',
    category: 'radio',
    side: 'TOP',
    connector: 'JST-SH 4-pin (1.0mm)',
    status: 'ok',
    summary: 'Cổng UART5 cho Optical Flow / Lidar (như MTF-01/MTF-02) hoặc thiết bị ngoại vi khác.',
    pins: [
      { pin: 1, signal: '+5V', mcu: '-', note: 'Nguồn 5V' },
      { pin: 2, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 3, signal: 'UART5_TX', mcu: 'PB6', note: 'TX5' },
      { pin: 4, signal: 'UART5_RX', mcu: 'PB5', note: 'RX5' },
    ],
    betaflight: [
      'Tab Ports: Ở dòng UART5, chọn Sensor Input phù hợp (ví dụ Optical Flow / Lidar nếu dùng).',
    ],
    cli: 'resource SERIAL_TX 5 B06\nresource SERIAL_RX 5 B05',
    px4: [
      'Trong PX4, cổng J17 (UART5) là cổng TELEM 3 (/dev/ttyS4).',
      'Cắm Optical Flow + Lidar (như MTF-01/MTF-02 dùng MAVLink): đặt MAV_2_CONFIG = 103 (hoặc SENS_TFMINI_CFG = 103 nếu dùng Lidar TFMini).',
      'Nếu cắm ELRS RX vào cổng này thay vì J11, đặt RC_CRSF_PRT_CFG = 103 (TELEM 3).',
    ],
    px4Params: '# Optical Flow / Lidar (MAVLink) trên TELEM 3:\nMAV_2_CONFIG = 103\nSER_TEL3_BAUD = 115200\n# Hoặc nếu cắm Lidar TFMini:\nSENS_TFMINI_CFG = 103',
  },
  {
    id: 'J9',
    name: 'DroneCAN (CAN1)',
    category: 'radio',
    side: 'BOTTOM',
    connector: 'JST-SH 4-pin (1.0mm)',
    status: 'ok',
    summary: 'Cổng CAN Bus qua transceiver SN65HVD230 (U8), dùng cho GPS DroneCAN hoặc ESC DroneCAN.',
    pins: [
      { pin: 1, signal: '+5V', mcu: '-', note: 'Nguồn 5V' },
      { pin: 2, signal: 'CAN_H', mcu: 'PD1 (TX)', note: 'Tín hiệu CAN High (có trở 120 Ohm trên mạch)' },
      { pin: 3, signal: 'CAN_L', mcu: 'PD0 (RX)', note: 'Tín hiệu CAN Low' },
      { pin: 4, signal: 'GND', mcu: '-', note: 'Mass' },
    ],
    betaflight: [
      'Firmware đã khai báo sẵn CAN1_TX = PD1, CAN1_RX = PD0.',
      'Chủ yếu dùng khi chạy ArduPilot/PX4 hoặc DroneCAN trên Betaflight.',
    ],
    cli: 'resource CAN_TX 1 D01\nresource CAN_RX 1 D00',
    px4: [
      'PX4 hỗ trợ đầy đủ DroneCAN (UAVCAN) trên CAN1 (PD1/PD0) qua chip thu phát SN65HVD230.',
      'Tab Parameters: Bật UAVCAN_ENABLE = 2 (hoặc 3 nếu dùng ESC DroneCAN) rồi Reboot.',
    ],
    px4Params: 'UAVCAN_ENABLE = 2     # 2 = Sensors/GPS, 3 = Sensors + Actuators',
  },
  {
    id: 'J15',
    name: 'LED Strip ngoài & Còi (Buzzer)',
    category: 'led',
    side: 'TOP',
    connector: 'JST-SH 4-pin (1.0mm)',
    status: 'ok',
    summary: 'Xuất tín hiệu LED WS2812B nối tiếp (từ LED 1 trở đi) và điều khiển còi 5V active qua MOSFET Q1.',
    pins: [
      { pin: 1, signal: '+5V', mcu: '-', note: 'Nguồn 5V chung cho LED & Còi' },
      { pin: 2, signal: 'GND', mcu: '-', note: 'Mass chung (nối GND dải LED)' },
      { pin: 3, signal: 'LED_DOUT', mcu: 'PD14 (qua D4)', note: 'Nối tiếp từ chân DOUT của D4 (bắt đầu từ LED 1)' },
      { pin: 4, signal: 'BUZZER-', mcu: 'PD15 (qua Q1)', note: 'Chân âm (-) của còi 5V active (kéo GND qua Q1)' },
    ],
    betaflight: [
      'Còi: Nối còi 5V vào Pin 1 (+5V) và Pin 4 (BUZZER-). Chỉnh sự kiện kêu ở tab Configuration -> Beeper.',
      'LED ngoài: D4 là LED 0; dải LED ngoài cắm Pin 1, 2, 3 và đánh số từ LED 1 trở đi trong tab LED Strip.',
    ],
    cli: 'resource LED_STRIP 1 D14\nresource BEEPER 1 D15',
    px4: [
      'LED ngoài: nối tiếp từ chân DOUT của D4 (PD14), tự động đồng bộ màu trạng thái PX4 với driver neopixel.',
      'Còi 5V: nối vào Pin 1 (+5V) và Pin 4 (BUZZER-, PD15) cho tone_alarm.',
    ],
    px4Params: '# Đã bật sẵn trong rc.board_sensors:\nneopixel start',
  },
  {
    id: 'J3',
    name: 'I2C1 Mở rộng (External I2C)',
    category: 'sensor',
    side: 'BOTTOM',
    connector: 'JST-SH 4-pin (1.0mm)',
    status: 'ok',
    summary: 'Chia sẻ bus I2C1 với cổng GPS J7, dùng để gắn thêm Baro rời hoặc cảm biến I2C ngoài.',
    pins: [
      { pin: 1, signal: 'I2C1_SDA', mcu: 'PB9', note: 'SDA bus I2C1' },
      { pin: 2, signal: 'I2C1_SCL', mcu: 'PB8', note: 'SCL bus I2C1' },
      { pin: 3, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 4, signal: '+5V', mcu: '-', note: 'Nguồn 5V' },
    ],
    betaflight: [
      'Rất hữu ích nếu cần gắn Baro rời (BMP280/MS5611/DPS310) thay cho U11 trên mạch.',
      'Nếu gắn Baro vào I2C1, đổi baro_i2c_device = 1 trong CLI.',
    ],
    cli: 'set baro_i2c_device = 1\nsave',
    px4: [
      'Chia sẻ bus I2C1 (PB8/PB9) với cổng GPS J7. Dùng để gắn cảm biến Airspeed (MS4515/MS4525/ASP5033), Lidar I2C (VL53L1X) hoặc Baro rời.',
      'PX4 tự động dò các cảm biến I2C khi bật driver tương ứng (hoặc bật SENS_EN_MS4525 / SENS_EN_VL53L1X).',
    ],
    px4Params: '# Ví dụ bật Airspeed I2C cho Fixed-Wing / VTOL:\nSENS_EN_MS4525 = 1',
  },
  {
    id: 'D4',
    name: 'LED RGB Trạng thái (Onboard)',
    category: 'led',
    side: 'TOP',
    connector: 'WS2812B-2020 (Onboard)',
    status: 'ok',
    summary: 'Hạt LED RGB duy nhất trên bo (LED 0). Đã cài sẵn mặc định hiển thị Arm State + Warning.',
    posOverride: [-0.01494, 0.0021, -0.0013],
    sizeOverride: [0.0026, 0.0014, 0.0026],
    pins: [
      { pin: 1, signal: '+5V', mcu: '-', note: 'Nguồn 5V (có điện cả khi cắm USB qua D1)' },
      { pin: 2, signal: 'DOUT', mcu: '-> J15 Pin 3', note: 'Truyền tiếp ra dải LED ngoài' },
      { pin: 3, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 4, signal: 'DIN', mcu: 'PD14 (TIM4_CH3)', note: 'Dữ liệu WS2812B (DMA2 Stream 4)' },
    ],
    betaflight: [
      'Mặc định: Xanh lá = Disarmed, Xanh dương = Armed, Nháy đỏ = Warning (RXLOSS / ANGLE / FAILSAFE).',
      'Có thể đổi màu/hiệu ứng ở ô số 0 trong tab LED Strip.',
    ],
    cli: 'led 0 0,0::IAW:0\nset ledstrip_brightness = 30\nsave',
    px4: [
      'Đã bật sẵn driver neopixel trên PD14 trong rc.board_sensors.',
      'Tự động báo trạng thái PX4: Xanh dương (chưa có GPS), Xanh lá (sẵn sàng Arm), Nháy vàng (cảnh báo/chuẩn bị), Đỏ (lỗi nghiêm trọng).',
    ],
    px4Params: 'neopixel start',
  },
  {
    id: 'D3',
    name: 'LED Nguồn 3.3V',
    category: 'led',
    side: 'TOP',
    connector: 'LED 0603 Xanh lá',
    status: 'ok',
    summary: 'LED báo có nguồn +3.3V từ LDO U2. Luôn sáng khi mạch được cấp điện.',
    pins: [
      { pin: 1, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 2, signal: '+3V3 (qua trở)', mcu: '-', note: 'Báo nguồn 3.3V' },
    ],
    betaflight: [
      'LED phần cứng nối thẳng nguồn 3.3V, không cấu hình qua phần mềm.',
    ],
    cli: '',
    px4: [
      'LED phần cứng nối thẳng nguồn 3.3V, luôn sáng khi bo mạch có nguồn.',
    ],
    px4Params: '',
  },
  {
    id: 'J1',
    name: 'USB Type-C',
    category: 'debug',
    side: 'TOP',
    connector: 'USB Type-C 2.0',
    status: 'ok',
    summary: 'Cổng kết nối máy tính để cấu hình Betaflight Configurator và nạp firmware (DFU).',
    pins: [
      { pin: 'D-', signal: 'OTG_FS_DM', mcu: 'PA11', note: 'USB Data -' },
      { pin: 'D+', signal: 'OTG_FS_DP', mcu: 'PA12', note: 'USB Data +' },
      { pin: 'VBUS', signal: '+5V (qua D1)', mcu: '-', note: 'Cấp nguồn 5V cho mạch khi cắm USB' },
    ],
    betaflight: [
      'Gõ `bl` trong CLI để đưa mạch vào chế độ STM32 ROM DFU mà không cần bấm nút SW2.',
    ],
    cli: 'bl',
    px4: [
      'Dùng kết nối QGroundControl, NSH shell và nạp firmware PX4 qua bootloader PX4BLv1.16 (ID 1179,0).',
      'Khi test trên bàn bằng USB (không cắm pin), tham số CBRK_SUPPLY_CHK = 894281 đã được bật sẵn.',
    ],
    px4Params: '# Lệnh NSH kiểm tra nhanh:\nver all\ntop once',
  },
  {
    id: 'SW2',
    name: 'Nút BOOT0 (DFU)',
    category: 'debug',
    side: 'BOTTOM',
    connector: 'Nút nhấn SMD',
    status: 'ok',
    summary: 'Nhấn giữ nút này trước khi cắm USB để ép STM32H743 vào chế độ ROM DFU khẩn cấp.',
    pins: [
      { pin: 1, signal: '+3V3', mcu: '-', note: 'Nguồn 3.3V' },
      { pin: 2, signal: 'BOOT0', mcu: 'Pin 94 (kéo GND qua R1)', note: 'Kéo lên 3.3V khi nhấn' },
    ],
    betaflight: [
      'Chỉ cần dùng khi firmware bị lỗi không nhận USB; bình thường dùng lệnh `bl` trong Configurator.',
    ],
    cli: '',
    px4: [
      'Giữ SW2 trước khi cắm USB để vào STM32 ROM DFU khi cần nạp lại Bootloader PX4 (aegis_fc-v1_bootloader.bin tại 0x08000000).',
    ],
    px4Params: '',
  },
  {
    id: 'J13',
    name: 'SWD Debug',
    category: 'debug',
    side: 'TOP',
    connector: 'JST-SH 4-pin (1.0mm)',
    status: 'ok',
    summary: 'Cổng nạp và debug phần cứng qua ST-Link / J-Link.',
    pins: [
      { pin: 1, signal: '+3V3', mcu: '-', note: 'Tham chiếu áp 3.3V' },
      { pin: 2, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 3, signal: 'SWDIO', mcu: 'PA13', note: 'Data' },
      { pin: 4, signal: 'SWCLK', mcu: 'PA14', note: 'Clock' },
    ],
    betaflight: [
      'Dùng với ST-Link/OpenOCD khi cần debug mức thanh ghi hoặc khôi phục flash.',
    ],
    cli: '',
    px4: [
      'Dùng với ST-Link / OpenOCD khi debug hoặc nạp bootloader trực tiếp.',
    ],
    px4Params: '',
  },
  {
    id: 'J2',
    name: 'Khe thẻ MicroSD (Blackbox)',
    category: 'debug',
    side: 'BOTTOM',
    connector: 'TF Card Push-Push',
    status: 'ok',
    summary: 'Lưu log bay Blackbox tốc độ cao qua giao tiếp SDMMC1 4-bit.',
    pins: [
      { pin: 1, signal: 'SDMMC1_D2', mcu: 'PC10', note: 'Data 2' },
      { pin: 2, signal: 'SDMMC1_D3', mcu: 'PC11', note: 'Data 3' },
      { pin: 3, signal: 'SDMMC1_CMD', mcu: 'PD2', note: 'Command' },
      { pin: 4, signal: '+3V3', mcu: '-', note: 'Nguồn 3.3V' },
      { pin: 5, signal: 'SDMMC1_CK', mcu: 'PC12', note: 'Clock' },
      { pin: 6, signal: 'GND', mcu: '-', note: 'Mass' },
      { pin: 7, signal: 'SDMMC1_D0', mcu: 'PC8', note: 'Data 0' },
      { pin: 8, signal: 'SDMMC1_D1', mcu: 'PC9', note: 'Data 1' },
    ],
    betaflight: [
      'Cắm thẻ MicroSD định dạng FAT32, vào tab Blackbox chọn Device = SD Card để ghi log bay.',
    ],
    cli: 'set blackbox_device = SDCARD\nsave',
    px4: [
      'PX4 lưu trực tiếp file tham số (/fs/microsd/params) và log bay .ulg (/fs/microsd/log) lên thẻ MicroSD.',
      'Nếu không cắm thẻ SD, rc.board_defaults tự tắt logger để không ghi vào RAM.',
    ],
    px4Params: 'SDLOG_MODE = 0   # Tự ghi log khi Arm (mặc định khi có thẻ SD)',
  },
  {
    id: 'J4',
    name: 'Giắc mở rộng Sensor Board (30-pin)',
    category: 'debug',
    side: 'BOTTOM',
    connector: 'Board-to-Board 2x15 (0.4mm)',
    status: 'ok',
    summary: 'Cổng kết nối sang Aegis Sensor Board qua bus SPI4 (PE2/PE5/PE6) cùng các chân CS/DRDY/Heater.',
    pins: [
      { pin: 'SPI4', signal: 'SCK / MISO / MOSI', mcu: 'PE2 / PE5 / PE6', note: 'Bus SPI4' },
      { pin: 'CS/DRDY', signal: 'EXT_CS & DRDY', mcu: 'PE3, PE10, PE12, PE15, PC13', note: 'Điều khiển cảm biến ngoài' },
      { pin: 'HEATER', signal: 'HEATER_CTL', mcu: 'PE4', note: 'Sưởi IMU trên Sensor Board' },
    ],
    betaflight: [
      'Chờ lắp kèm Aegis Sensor Board để mở rộng thêm IMU/Baro.',
    ],
    cli: '',
    px4: [
      'Cổng mở rộng SPI4 sang Sensor Board ngoài (khi lắp thêm board cảm biến dự phòng).',
    ],
    px4Params: '',
  },
  {
    id: 'U1',
    name: 'MCU STM32H743VIT6',
    category: 'sensor',
    side: 'TOP',
    connector: 'LQFP-100 (480 MHz, 2MB Flash)',
    status: 'ok',
    summary: 'Vi điều khiển trung tâm, chạy xung 480 MHz từ thạch anh 8 MHz (Y1). Nhiệt độ hoạt động bình thường ~45-52°C.',
    pins: [],
    betaflight: [
      'Target: AEGIS_FC_H743 (HSE = 8 MHz, CLK = 480 MHz, CPU load ~5%).',
    ],
    cli: 'status\ntasks',
    px4: [
      'Target: aegis_fc-v1_default (STM32H743VIT6, 480 MHz, PX4 v1.17, tải CPU thực tế ~42%, rảnh ~56%).',
    ],
    px4Params: 'ver all\ntop once\nperf',
  },
  {
    id: 'U5',
    name: 'IMU 1: BMI270 (SPI3)',
    category: 'sensor',
    side: 'BOTTOM',
    connector: 'Bosch LGA-14 (SPI3)',
    status: 'ok',
    summary: 'IMU chính đang hoạt động ổn định trên Betaflight: Gyro 3.2 kHz, Accel 800 Hz, dùng ngắt PB7 + DMA1.',
    pins: [
      { pin: 1, signal: 'SPI3_MISO', mcu: 'PB4', note: 'SDO/MISO' },
      { pin: 4, signal: 'BMI270_DRDY', mcu: 'PB7', note: 'Ngắt EXTI1 đồng bộ ODR' },
      { pin: 12, signal: 'BMI270_CS', mcu: 'PA15', note: 'Chip Select' },
      { pin: 13, signal: 'SPI3_SCK', mcu: 'PB3', note: 'Clock' },
      { pin: 14, signal: 'SPI3_MOSI', mcu: 'PD6', note: 'SDI/MOSI' },
    ],
    betaflight: [
      'Đã hoạt động với 0 lỗi SPI. Hãy vào tab Setup -> Calibrate Accelerometer trước khi bay.',
    ],
    cli: 'status',
    px4: [
      'IMU chính trong PX4: chạy SPI3 DMA FIFO polling 1 MHz (Accel 800 Hz, Gyro 1600 Hz, SD 2.8 us, 0 lỗi SPI).',
      'Hướng chip-to-board đặt sẵn -R 0 (ROTATION_NONE), hướng bo SENS_BOARD_ROT = 0.',
    ],
    px4Params: 'bmi270 status\nsensors status',
  },
  {
    id: 'U9',
    name: 'IMU 2: BMI088 (SPI2)',
    category: 'sensor',
    side: 'BOTTOM',
    connector: 'Bosch LGA-16 (SPI2)',
    status: 'warn',
    summary: 'IMU phụ trên SPI2. Không bật trên Betaflight (Betaflight không có driver BMI088 và chip nghi hỏng do quá nhiệt).',
    pins: [
      { pin: 5, signal: 'BMI088_G_CS', mcu: 'PB12', note: 'Gyro CS' },
      { pin: 14, signal: 'BMI088_A_CS', mcu: 'PC15', note: 'Accel CS' },
      { pin: '8/9/10', signal: 'SPI2_SCK/MOSI/MISO', mcu: 'PB13 / PC3 / PB14', note: 'Bus SPI2' },
    ],
    betaflight: [
      'Không sử dụng trên target Betaflight hiện tại; toàn bộ bay dùng U5 (BMI270).',
    ],
    cli: '',
    px4: [
      'Trong rc.board_sensors có gọi probe BMI088 trên SPI2; nếu chip trên bo bị lỗi hàn, driver tự thoát ngay (0% CPU) và dùng BMI270 làm IMU chính.',
    ],
    px4Params: 'bmi088 status',
  },
  {
    id: 'U11',
    name: 'Barometer (I2C2)',
    category: 'sensor',
    side: 'BOTTOM',
    connector: 'LGA-8 (I2C2)',
    status: 'error',
    px4Status: 'ok',
    summary: 'Thiết kế cho DPS310/BMP280 tại 0x76; trên bo #1 chip bị lỗi không phản hồi ở 0x76/0x77.',
    px4Summary: 'Cảm biến áp suất BMP280 trên bus I2C2 (địa chỉ 0x76). Đang hoạt động ổn định trên bo FC #2 (0 lỗi giao tiếp).',
    pins: [
      { pin: 3, signal: 'I2C2_SDA', mcu: 'PB11', note: 'SDA bus I2C2' },
      { pin: 4, signal: 'I2C2_SCL', mcu: 'PB10', note: 'SCL bus I2C2' },
    ],
    betaflight: [
      'Nếu bo bị lỗi chip U11, thay lại chip BMP280/DPS310 đúng mã tại U11, hoặc gắn Baro ngoài qua cổng J3 (I2C1).',
    ],
    cli: 'get baro_hardware',
    px4: [
      'Khởi tạo mặc định trong rc.board_sensors bằng lệnh bmp280 -I -b 2 start.',
      'Hoạt động ổn định với 0 lỗi I2C trên bo #2 (trên bo #1 bị lỗi chip U11 thì gắn Baro ngoài vào cổng J3 I2C1).',
    ],
    px4Params: 'bmp280 status\nlistener sensor_baro -n 1',
  },
]
