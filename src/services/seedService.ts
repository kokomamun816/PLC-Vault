import { 
  collection, 
  doc, 
  writeBatch, 
  getDocs, 
  query, 
  limit 
} from 'firebase/firestore';
import { db } from '../firebase';

export const SeedService = {
  /**
   * Check if database is already seeded
   */
  isSeeded: async (): Promise<boolean> => {
    const q = query(collection(db, 'components'), limit(1));
    const snapshot = await getDocs(q);
    return !snapshot.empty;
  },

  /**
   * Seed the database with initial data
   */
  seed: async (): Promise<void> => {
    const batch = writeBatch(db);

    // 1. Brands
    const brands = [
      { id: 'brand-generic', name: 'Generic', slug: 'generic', status: 'active', isDeltaPartner: false },
      { id: 'brand-delta', name: 'Delta', slug: 'delta', status: 'active', isDeltaPartner: true },
      { id: 'brand-omron', name: 'Omron', slug: 'omron', status: 'active', isDeltaPartner: false },
      { id: 'brand-siemens', name: 'Siemens', slug: 'siemens', status: 'active', isDeltaPartner: false },
      { id: 'brand-schneider', name: 'Schneider Electric', slug: 'schneider', status: 'active', isDeltaPartner: false },
      { id: 'brand-autonics', name: 'Autonics', slug: 'autonics', status: 'active', isDeltaPartner: false },
      { id: 'brand-ls', name: 'LS Electric', slug: 'ls', status: 'active', isDeltaPartner: false },
      { id: 'brand-mitsubishi', name: 'Mitsubishi Electric', slug: 'mitsubishi', status: 'active', isDeltaPartner: false }
    ];

    brands.forEach(b => {
      batch.set(doc(db, 'brands', b.id), b);
    });

    // 2. Categories
    const categories = [
      { id: 'cat-basic', name: 'Basic Control', slug: 'basic-control', status: 'active' },
      { id: 'cat-motor', name: 'Motor Control', slug: 'motor-control', status: 'active' },
      { id: 'cat-plc', name: 'PLC Hardware', slug: 'plc-hardware', status: 'active' },
      { id: 'cat-sensors', name: 'Sensors', slug: 'sensors', status: 'active' },
      { id: 'cat-power', name: 'Power & Protection', slug: 'power-protection', status: 'active' },
      { id: 'cat-indicators', name: 'Indicators', slug: 'indicators', status: 'active' },
      { id: 'cat-switches', name: 'Switches', slug: 'switches', status: 'active' },
      { id: 'cat-relays', name: 'Relays', slug: 'relays', status: 'active' },
      { id: 'cat-comm', name: 'Communication', slug: 'communication', status: 'active' },
      { id: 'cat-process', name: 'Process Control', slug: 'process-control', status: 'active' }
    ];

    categories.forEach(c => {
      batch.set(doc(db, 'categories', c.id), c);
    });

    // 3. Components (Expanded to 15+)
    const components = [
      {
        id: 'comp-pb-no',
        name: 'Push Button NO',
        slug: 'push-button-no',
        modelNumber: 'XB4-BA31',
        categoryId: 'cat-switches',
        brandId: 'brand-schneider',
        description: 'Normally Open push button used for starting circuits.',
        workingPrinciple: 'Completes the circuit when pressed and breaks it when released.',
        useCases: ['Start button for motors', 'Reset button for alarms'],
        plcConnectionIdea: 'Connect to a Digital Input (X). Use a pull-up or pull-down resistor if needed.',
        wiringNotes: 'Terminal 3 and 4 are usually NO.',
        ioType: 'Digital Input',
        tags: ['Switch', 'Input', 'Control'],
        difficultyLevel: 'Beginner',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-pb-nc',
        name: 'Push Button NC',
        slug: 'push-button-nc',
        modelNumber: 'XB4-BA42',
        categoryId: 'cat-switches',
        brandId: 'brand-schneider',
        description: 'Normally Closed push button used for stopping circuits.',
        workingPrinciple: 'Breaks the circuit when pressed and completes it when released.',
        useCases: ['Emergency Stop', 'Stop button for motors'],
        plcConnectionIdea: 'Connect to a Digital Input (X). Usually wired in series for safety.',
        wiringNotes: 'Terminal 1 and 2 are usually NC.',
        ioType: 'Digital Input',
        tags: ['Switch', 'Input', 'Safety'],
        difficultyLevel: 'Beginner',
        imageUrl: '',
        storagePath: '',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-contactor',
        name: 'Magnetic Contactor',
        slug: 'magnetic-contactor',
        modelNumber: 'LC1D09',
        categoryId: 'cat-motor',
        brandId: 'brand-schneider',
        description: 'Electrically controlled switch used for switching a power circuit.',
        workingPrinciple: 'When the coil is energized, the electromagnetic field pulls the contacts closed.',
        useCases: ['Motor starting', 'Heating loads', 'Lighting control'],
        plcConnectionIdea: 'Connect the coil (A1/A2) to a Digital Output (Y) via an interposing relay if needed.',
        wiringNotes: 'A1 and A2 are coil terminals. L1, L2, L3 are power inputs.',
        ioType: 'Digital Output',
        tags: ['Motor Control', 'Power', 'Output'],
        difficultyLevel: 'Intermediate',
        imageUrl: '',
        storagePath: '',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-mccb',
        name: 'MCCB (Molded Case Circuit Breaker)',
        slug: 'mccb-breaker',
        modelNumber: 'NSX100N',
        categoryId: 'cat-power',
        brandId: 'brand-schneider',
        description: 'Protects electrical circuits from excessive current.',
        workingPrinciple: 'Trips when current exceeds the rated limit using thermal or magnetic mechanisms.',
        useCases: ['Main power protection', 'Feeder protection'],
        plcConnectionIdea: 'Auxiliary contacts can be connected to Digital Inputs (X) to monitor trip status.',
        wiringNotes: 'Ensure proper torque on terminals.',
        ioType: 'Protection',
        tags: ['Power', 'Safety', 'Breaker'],
        difficultyLevel: 'Intermediate',
        imageUrl: '',
        storagePath: '',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-relay-8pin',
        name: '8-Pin Power Relay',
        slug: '8-pin-relay',
        modelNumber: 'MY2N-GS',
        categoryId: 'cat-relays',
        brandId: 'brand-omron',
        description: 'General purpose relay for switching control signals.',
        workingPrinciple: 'Coil activation moves contacts between NO and NC positions.',
        useCases: ['Signal isolation', 'Logic multiplication', 'Interfacing PLC to higher loads'],
        plcConnectionIdea: 'PLC Output (Y) drives the relay coil. Relay contacts switch the load.',
        wiringNotes: 'Check coil voltage (24VDC or 220VAC).',
        ioType: 'Digital Output',
        tags: ['Relay', 'Isolation', 'Output'],
        difficultyLevel: 'Beginner',
        imageUrl: '',
        storagePath: '',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-plc-cpu',
        name: 'PLC CPU (Delta DVP-SX2)',
        slug: 'delta-dvp-sx2',
        modelNumber: 'DVP20SX211R',
        categoryId: 'cat-plc',
        brandId: 'brand-delta',
        description: 'Main controller for industrial automation projects.',
        workingPrinciple: 'Executes logic based on input states and controls outputs accordingly.',
        useCases: ['Machine control', 'Process automation', 'Data logging'],
        plcConnectionIdea: 'This is the controller itself. Connect inputs to X terminals and outputs to Y terminals.',
        wiringNotes: 'Requires 24VDC power supply. Ensure proper grounding.',
        ioType: 'Controller',
        tags: ['PLC', 'CPU', 'Delta'],
        difficultyLevel: 'Advanced',
        imageUrl: '',
        storagePath: '',
        imageStatus: 'missing',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-pilot-light-red',
        name: 'Pilot Light (Red)',
        slug: 'pilot-light-red',
        modelNumber: 'XB4-BVM4',
        categoryId: 'cat-indicators',
        brandId: 'brand-schneider',
        description: 'Visual indicator for system status or alarms.',
        workingPrinciple: 'Illuminates when power is applied to its terminals.',
        useCases: ['Fault indication', 'Stop status', 'Warning light'],
        plcConnectionIdea: 'Connect directly to a Digital Output (Y) if current rating matches.',
        wiringNotes: 'Usually 22mm mounting diameter.',
        ioType: 'Digital Output',
        tags: ['Indicator', 'Output', 'Visual'],
        difficultyLevel: 'Beginner',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-pilot-light-green',
        name: 'Pilot Light (Green)',
        slug: 'pilot-light-green',
        modelNumber: 'XB4-BVM3',
        categoryId: 'cat-indicators',
        brandId: 'brand-schneider',
        description: 'Visual indicator for running status.',
        workingPrinciple: 'Illuminates when power is applied.',
        useCases: ['Run status', 'System ready', 'Safe condition'],
        plcConnectionIdea: 'Connect to a Digital Output (Y).',
        wiringNotes: 'Standard 22mm pilot light.',
        ioType: 'Digital Output',
        tags: ['Indicator', 'Output', 'Visual'],
        difficultyLevel: 'Beginner',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-limit-switch',
        name: 'Limit Switch',
        slug: 'limit-switch',
        modelNumber: 'WLCA2-N',
        categoryId: 'cat-switches',
        brandId: 'brand-omron',
        description: 'Mechanical switch operated by the motion of a machine part.',
        workingPrinciple: 'Physical contact moves the internal switch mechanism.',
        useCases: ['End-of-travel detection', 'Safety interlocks', 'Position sensing'],
        plcConnectionIdea: 'Connect to a Digital Input (X). Use NO or NC contacts as needed.',
        wiringNotes: 'Rugged construction for industrial environments.',
        ioType: 'Digital Input',
        tags: ['Switch', 'Mechanical', 'Input'],
        difficultyLevel: 'Intermediate',
        imageUrl: '',
        storagePath: '',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-vfd-basic',
        name: 'VFD (Variable Frequency Drive)',
        slug: 'vfd-basic',
        modelNumber: 'VFD-M',
        categoryId: 'cat-motor',
        brandId: 'brand-delta',
        description: 'Controls motor speed by varying frequency and voltage.',
        workingPrinciple: 'Converts AC to DC and then back to variable frequency AC.',
        useCases: ['Conveyor speed control', 'Fan/Pump control'],
        plcConnectionIdea: 'Control via Modbus (RS-485) or Analog Output (0-10V).',
        wiringNotes: 'Requires shielded cable for motor leads to reduce EMI.',
        ioType: 'Analog/Comm Output',
        tags: ['Motor Control', 'VFD', 'Delta'],
        difficultyLevel: 'Advanced',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-smps-24v',
        name: 'SMPS (24VDC Power Supply)',
        slug: 'smps-24v',
        modelNumber: 'S8FS-C10024',
        categoryId: 'cat-power',
        brandId: 'brand-omron',
        description: 'Converts AC mains to stable 24VDC for PLC and sensors.',
        workingPrinciple: 'Switching regulator for high efficiency voltage conversion.',
        useCases: ['PLC power', 'Sensor power', 'Control circuit power'],
        plcConnectionIdea: 'Provides the common power source for the entire control system.',
        wiringNotes: 'Check input voltage selector (110/220V).',
        ioType: 'Power',
        tags: ['Power', 'DC', 'Supply'],
        difficultyLevel: 'Beginner',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-mcb-single',
        name: 'MCB (Miniature Circuit Breaker)',
        slug: 'mcb-single',
        modelNumber: 'iK60N',
        categoryId: 'cat-power',
        brandId: 'brand-schneider',
        description: 'Protects control circuits from short circuits and overloads.',
        workingPrinciple: 'Thermal-magnetic tripping mechanism.',
        useCases: ['Control circuit protection', 'PLC power protection'],
        plcConnectionIdea: 'Protects the power feed to the PLC.',
        wiringNotes: 'Din-rail mountable.',
        ioType: 'Protection',
        tags: ['Power', 'Safety', 'Breaker'],
        difficultyLevel: 'Beginner',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-selector-switch',
        name: 'Selector Switch (2-Position)',
        slug: 'selector-switch-2pos',
        modelNumber: 'XB4-BD21',
        categoryId: 'cat-switches',
        brandId: 'brand-schneider',
        description: 'Maintained selector switch for mode selection.',
        workingPrinciple: 'Stays in the selected position until manually changed.',
        useCases: ['Auto/Manual selection', 'Power On/Off'],
        plcConnectionIdea: 'Connect to a Digital Input (X).',
        wiringNotes: 'Standard 22mm mounting.',
        ioType: 'Digital Input',
        tags: ['Switch', 'Input', 'Control'],
        difficultyLevel: 'Beginner',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-emergency-stop',
        name: 'Emergency Stop Button',
        slug: 'emergency-stop',
        modelNumber: 'XB4-BS542',
        categoryId: 'cat-switches',
        brandId: 'brand-schneider',
        description: 'Mushroom head latching button for emergency shutdown.',
        workingPrinciple: 'Latches when pressed, requires twist to release.',
        useCases: ['Emergency shutdown', 'Safety interlock'],
        plcConnectionIdea: 'Connect to a high-priority Digital Input (X) and wire in series with master control relay.',
        wiringNotes: 'Always use NC contacts for safety.',
        ioType: 'Digital Input',
        tags: ['Switch', 'Safety', 'Input'],
        difficultyLevel: 'Intermediate',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'comp-timer-relay',
        name: 'On-Delay Timer Relay',
        slug: 'timer-relay-on',
        modelNumber: 'H3Y-2',
        categoryId: 'cat-relays',
        brandId: 'brand-omron',
        description: 'Relay that delays contact activation after coil is energized.',
        workingPrinciple: 'Internal timing circuit delays the physical contact movement.',
        useCases: ['Star-Delta starting', 'Sequence control'],
        plcConnectionIdea: 'Can be used for hardware-level timing or replaced by PLC internal timers.',
        wiringNotes: 'Set time range using the dial on front.',
        ioType: 'Digital Output',
        tags: ['Relay', 'Timer', 'Control'],
        difficultyLevel: 'Intermediate',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    components.forEach(comp => {
      batch.set(doc(db, 'components', comp.id), comp);
    });

    // 4. Sensors (Expanded to 10+)
    const sensors = [
      {
        id: 'sens-ind-prox',
        name: 'Inductive Proximity Sensor',
        slug: 'inductive-proximity-sensor',
        modelNumber: 'PR18-8DN',
        categoryId: 'cat-sensors',
        brandId: 'brand-autonics',
        description: 'Detects metallic objects without physical contact.',
        workingPrinciple: 'Uses electromagnetic induction to detect metal objects.',
        useCases: ['Object detection on conveyors', 'Position sensing'],
        plcConnectionIdea: 'Connect the signal wire to a Digital Input (X). Ensure NPN/PNP compatibility.',
        wiringNotes: 'Brown: +24V, Blue: 0V, Black: Signal.',
        ioType: 'Digital Input',
        sensorType: 'Inductive',
        outputLogic: 'NPN NO',
        sensingRange: '8mm',
        tags: ['Sensor', 'Detection', 'Input'],
        difficultyLevel: 'Intermediate',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sens-cap-prox',
        name: 'Capacitive Proximity Sensor',
        slug: 'capacitive-proximity-sensor',
        modelNumber: 'CR30-15DN',
        categoryId: 'cat-sensors',
        brandId: 'brand-autonics',
        description: 'Detects both metallic and non-metallic objects.',
        workingPrinciple: 'Detects changes in capacitance caused by the presence of an object.',
        useCases: ['Liquid level detection', 'Plastic/Glass detection'],
        plcConnectionIdea: 'Connect to a Digital Input (X).',
        wiringNotes: 'Sensitivity can be adjusted via potentiometer.',
        ioType: 'Digital Input',
        sensorType: 'Capacitive',
        outputLogic: 'NPN NO',
        sensingRange: '15mm',
        tags: ['Sensor', 'Detection', 'Input'],
        difficultyLevel: 'Intermediate',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sens-photo-diffuse',
        name: 'Photoelectric Sensor (Diffuse)',
        slug: 'photo-sensor-diffuse',
        modelNumber: 'E3FA-DP12',
        categoryId: 'cat-sensors',
        brandId: 'brand-omron',
        description: 'Detects objects by reflecting light off the target.',
        workingPrinciple: 'Emitter and receiver are in the same housing.',
        useCases: ['Box detection', 'Counting items'],
        plcConnectionIdea: 'Connect to a Digital Input (X).',
        wiringNotes: 'Alignment is critical for reliable detection.',
        ioType: 'Digital Input',
        sensorType: 'Photoelectric',
        outputLogic: 'PNP NO',
        sensingRange: '300mm',
        tags: ['Sensor', 'Optical', 'Input'],
        difficultyLevel: 'Intermediate',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sens-temp-k',
        name: 'Thermocouple Type K',
        slug: 'thermocouple-type-k',
        modelNumber: 'TC-K-100',
        categoryId: 'cat-sensors',
        brandId: 'brand-generic',
        description: 'Measures high temperatures in industrial processes.',
        workingPrinciple: 'Generates a small voltage proportional to temperature difference.',
        useCases: ['Oven temperature monitoring', 'Plastic extrusion'],
        plcConnectionIdea: 'Connect to a PLC Analog Input module (Thermocouple type).',
        wiringNotes: 'Use specialized thermocouple extension wire.',
        ioType: 'Analog Input',
        sensorType: 'Temperature',
        outputLogic: 'Analog (mV)',
        sensingRange: '0-1200°C',
        tags: ['Sensor', 'Temperature', 'Analog'],
        difficultyLevel: 'Advanced',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sens-ultrasonic',
        name: 'Ultrasonic Level Sensor',
        slug: 'ultrasonic-level-sensor',
        modelNumber: 'UC2000-30GM',
        categoryId: 'cat-sensors',
        brandId: 'brand-siemens',
        description: 'Measures distance/level using sound waves.',
        workingPrinciple: 'Emits ultrasonic pulses and measures the echo return time.',
        useCases: ['Tank level measurement', 'Distance sensing'],
        plcConnectionIdea: 'Connect to an Analog Input (4-20mA or 0-10V).',
        wiringNotes: 'Avoid mounting near tank walls to prevent false echoes.',
        ioType: 'Analog Input',
        sensorType: 'Ultrasonic',
        outputLogic: '4-20mA',
        sensingRange: '2m',
        tags: ['Sensor', 'Level', 'Analog'],
        difficultyLevel: 'Advanced',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sens-encoder-inc',
        name: 'Incremental Rotary Encoder',
        slug: 'rotary-encoder-inc',
        modelNumber: 'E50S8-1000',
        categoryId: 'cat-sensors',
        brandId: 'brand-autonics',
        description: 'Measures rotational speed and position.',
        workingPrinciple: 'Generates pulses as the shaft rotates.',
        useCases: ['Motor speed feedback', 'Positioning systems'],
        plcConnectionIdea: 'Connect to High-Speed Counter (HSC) inputs of the PLC.',
        wiringNotes: 'Requires shielded cable to prevent pulse loss.',
        ioType: 'High-Speed Input',
        sensorType: 'Encoder',
        outputLogic: 'Push-Pull',
        sensingRange: '1000 PPR',
        tags: ['Sensor', 'Motion', 'Encoder'],
        difficultyLevel: 'Advanced',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sens-float-switch',
        name: 'Float Level Switch',
        slug: 'float-switch',
        modelNumber: 'FLS-100',
        categoryId: 'cat-sensors',
        brandId: 'brand-generic',
        description: 'Simple switch for high/low level detection in liquids.',
        workingPrinciple: 'Buoyant float moves a magnet to actuate a reed switch.',
        useCases: ['Sump pump control', 'High level alarm'],
        plcConnectionIdea: 'Connect to a Digital Input (X).',
        wiringNotes: 'Ensure material compatibility with the liquid.',
        ioType: 'Digital Input',
        sensorType: 'Level',
        outputLogic: 'Dry Contact',
        sensingRange: 'N/A',
        tags: ['Sensor', 'Level', 'Switch'],
        difficultyLevel: 'Beginner',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sens-pressure-trans',
        name: 'Pressure Transmitter',
        slug: 'pressure-transmitter',
        modelNumber: 'PT-100',
        categoryId: 'cat-sensors',
        brandId: 'brand-ls',
        description: 'Measures fluid pressure and converts it to an electrical signal.',
        workingPrinciple: 'Piezoresistive element detects pressure changes.',
        useCases: ['Hydraulic pressure monitoring', 'Pneumatic systems'],
        plcConnectionIdea: 'Connect to an Analog Input (4-20mA).',
        wiringNotes: '2-wire loop powered usually.',
        ioType: 'Analog Input',
        sensorType: 'Pressure',
        outputLogic: '4-20mA',
        sensingRange: '0-10 Bar',
        tags: ['Sensor', 'Pressure', 'Analog'],
        difficultyLevel: 'Advanced',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sens-rtd-pt100',
        name: 'RTD Sensor (Pt100)',
        slug: 'rtd-pt100',
        modelNumber: 'RTD-PT100-3W',
        categoryId: 'cat-sensors',
        brandId: 'brand-generic',
        description: 'High precision temperature sensor.',
        workingPrinciple: 'Resistance of platinum wire changes with temperature.',
        useCases: ['Food processing', 'Chemical reactors'],
        plcConnectionIdea: 'Connect to a PLC RTD module.',
        wiringNotes: '3-wire configuration is common for lead wire compensation.',
        ioType: 'Analog Input',
        sensorType: 'Temperature',
        outputLogic: 'Resistance',
        sensingRange: '-50 to 400°C',
        tags: ['Sensor', 'Temperature', 'Precision'],
        difficultyLevel: 'Advanced',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      },
      {
        id: 'sens-mag-reed',
        name: 'Magnetic Reed Switch',
        slug: 'magnetic-reed-switch',
        modelNumber: 'GPS-14',
        categoryId: 'cat-sensors',
        brandId: 'brand-generic',
        description: 'Detects the presence of a magnetic field.',
        workingPrinciple: 'Magnetic field pulls two metal reeds together.',
        useCases: ['Door/Gate status', 'Pneumatic cylinder position'],
        plcConnectionIdea: 'Connect to a Digital Input (X).',
        wiringNotes: 'Very sensitive to alignment with magnet.',
        ioType: 'Digital Input',
        sensorType: 'Magnetic',
        outputLogic: 'Dry Contact',
        sensingRange: '10-20mm',
        tags: ['Sensor', 'Detection', 'Input'],
        difficultyLevel: 'Beginner',
        status: 'active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
    ];

    sensors.forEach(sens => {
      batch.set(doc(db, 'sensors', sens.id), sens);
    });

    // 5. Project Templates (Expanded to 5+)
    const projects = [
      {
        id: 'proj-dol',
        projectName: 'DOL Starter',
        slug: 'dol-starter',
        description: 'Direct-On-Line starter for 3-phase induction motors.',
        logicSummary: 'Pressing Start energizes the contactor. Stop or Overload de-energizes it.',
        difficultyLevel: 'Beginner',
        status: 'active',
        requiredComponents: [
          { componentId: 'comp-pb-no', qty: 1, label: 'Start Button' },
          { componentId: 'comp-pb-nc', qty: 1, label: 'Stop Button' },
          { componentId: 'comp-contactor', qty: 1, label: 'Main Contactor' }
        ],
        optionalComponents: [
          { componentId: 'comp-pilot-light-green', qty: 1, label: 'Run Indicator' },
          { componentId: 'comp-pilot-light-red', qty: 1, label: 'Stop Indicator' }
        ],
        plcInputs: [
          { address: 'X0', function: 'Start Button', componentId: 'comp-pb-no' },
          { address: 'X1', function: 'Stop Button', componentId: 'comp-pb-nc' }
        ],
        plcOutputs: [
          { address: 'Y0', function: 'Main Contactor', componentId: 'comp-contactor' },
          { address: 'Y1', function: 'Run Light', componentId: 'comp-pilot-light-green' }
        ]
      },
      {
        id: 'proj-star-delta',
        projectName: 'Star-Delta Starter',
        slug: 'star-delta-starter',
        description: 'Reduced voltage starter for large motors.',
        logicSummary: 'Starts in Star configuration, then switches to Delta after a set time.',
        difficultyLevel: 'Advanced',
        status: 'active',
        requiredComponents: [
          { componentId: 'comp-pb-no', qty: 1, label: 'Start Button' },
          { componentId: 'comp-contactor', qty: 3, label: 'Main, Star, Delta Contactors' }
        ],
        optionalComponents: [],
        plcInputs: [
          { address: 'X0', function: 'Start Button', componentId: 'comp-pb-no' }
        ],
        plcOutputs: [
          { address: 'Y0', function: 'Main Contactor', componentId: 'comp-contactor' },
          { address: 'Y1', function: 'Star Contactor', componentId: 'comp-contactor' },
          { address: 'Y2', function: 'Delta Contactor', componentId: 'comp-contactor' }
        ]
      },
      {
        id: 'proj-conveyor',
        projectName: 'Conveyor Control',
        slug: 'conveyor-control',
        description: 'Basic conveyor belt control with object detection.',
        logicSummary: 'Motor runs when enabled. Stops if object is detected at the end or E-Stop is pressed.',
        difficultyLevel: 'Intermediate',
        status: 'active',
        requiredComponents: [
          { componentId: 'comp-selector-switch', qty: 1, label: 'Auto/Manual' },
          { componentId: 'sens-photo-diffuse', qty: 1, label: 'Object Sensor' },
          { componentId: 'comp-contactor', qty: 1, label: 'Motor Contactor' }
        ],
        optionalComponents: [
          { componentId: 'comp-emergency-stop', qty: 1, label: 'E-Stop' }
        ],
        plcInputs: [
          { address: 'X0', function: 'Auto/Manual', componentId: 'comp-selector-switch' },
          { address: 'X1', function: 'Object Sensor', componentId: 'sens-photo-diffuse' }
        ],
        plcOutputs: [
          { address: 'Y0', function: 'Motor Run', componentId: 'comp-contactor' }
        ]
      }
    ];

    projects.forEach(proj => {
      batch.set(doc(db, 'projectTemplates', proj.id), proj);
    });

    await batch.commit();
  }
};
