import { PublicTopic, Project } from './types';

export const COURSE_INFO = {
  name: "Delta PLC & Industrial Automation",
  startDate: "2026-04-05",
  classDays: ["Sunday", "Tuesday", "Wednesday"],
  classTime: "11:00 AM - 12:30 PM"
};

export const PLC_TOOLS = [
  { id: 'ladder-sim', name: 'Delta Ladder Simulator', icon: 'Cpu', description: 'Interactive Delta DVP series ladder logic simulation.' },
  { id: 'io-config', name: 'Delta I/O Configurator', icon: 'Settings', description: 'Configure X/Y mapping for Delta DVP modules.' },
  { id: 'timer-calc', name: 'Delta Timer Calculator', icon: 'Clock', description: 'Calculate K-values for Delta TMR and CNT instructions.' },
  { id: 'fault-finder', name: 'Delta Fault Finder', icon: 'Search', description: 'Troubleshoot Delta PLC ERROR LEDs and communication.' },
  { id: 'code-gen', name: 'Delta Code Generator', icon: 'Code', description: 'Generate Delta PLC (WPLSoft) boilerplate code.' },
  { id: 'scada-viz', name: 'SCADA Mini Visualizer', icon: 'Layout', description: 'Simple SCADA dashboard for process monitoring.' },
  { id: 'device-lib', name: 'Sensor & Device Library', icon: 'Database', description: 'Browse specifications for industrial sensors.' },
  { id: 'wiring-gen', name: 'Wiring Diagram Generator', icon: 'Zap', description: 'Create basic wiring diagrams for Delta PLC circuits.' },
  { id: 'memory-map', name: 'Delta Memory Map', icon: 'Grid', description: 'Visualize X, Y, M, S, T, C, D memory allocation.' },
  { id: 'unit-conv', name: 'Unit Converter', icon: 'RefreshCw', description: 'Convert between common industrial units.' },
  { id: 'practice', name: 'Practice Mode', icon: 'BookOpen', description: 'Test your Delta PLC knowledge with quizzes.' },
  { id: 'project-builder', name: 'Delta Project Builder', icon: 'Package', description: 'Plan and structure your Delta automation projects.' }
];

export const INITIAL_TOPICS: Partial<PublicTopic>[] = [
  { title: "Automation Basics", description: "Introduction to industrial automation systems.", module: "Core PLC", orderIndex: 1 },
  { title: "Automation Instruments", description: "Overview of sensors, actuators, and control devices.", module: "Core PLC", orderIndex: 2 },
  { title: "DOL Starter", description: "Direct Online Starter wiring and PLC logic.", module: "Motor Control", orderIndex: 3 },
  { title: "Interlocking Circuit", description: "Safety interlocking for industrial machines.", module: "Motor Control", orderIndex: 4 },
  { title: "Forward-Reverse Control", description: "Bi-directional motor control logic and wiring.", module: "Motor Control", orderIndex: 5 },
  { title: "Automatic Transfer System (ATS)", description: "Logic and wiring for switching between power sources.", module: "Power Systems", orderIndex: 6 },
  { title: "Star-Delta Starter", description: "Reduced voltage starting logic and power wiring.", module: "Motor Control", orderIndex: 7 },
  { title: "Boiler Control", description: "Temperature and pressure control loops with PLC.", module: "Process Control", orderIndex: 8 },
  { title: "Water Level Control", description: "Pump control based on tank levels and sensors.", module: "Process Control", orderIndex: 9 },
  { title: "Sensor Application", description: "Integrating digital and analog sensors with PLC.", module: "Core PLC", orderIndex: 10 },
  { title: "PLC Introduction", description: "What is a Delta PLC? CPU, I/O, and Memory structure.", module: "Core PLC", orderIndex: 11 },
  { title: "PLC Hardware & Software", description: "Wiring Delta I/Os and configuring WPLSoft/ISPSoft.", module: "Core PLC", orderIndex: 12 },
  { title: "PLC Logic Gates", description: "LD, LDI, AND, ANI, OR, ORI implementation.", module: "Programming", orderIndex: 13 },
  { title: "PLC Timer", description: "TMR instruction with K-constant examples.", module: "Programming", orderIndex: 14 },
  { title: "PLC Counter", description: "CNT instruction with K-constant examples.", module: "Programming", orderIndex: 15 },
  { title: "PLC Set/Reset", description: "SET and RST instructions for latching.", module: "Programming", orderIndex: 16 },
  { title: "PLC Data Register", description: "Storing, moving, and manipulating numerical data.", module: "Programming", orderIndex: 17 },
  { title: "PLC Memory Bits", description: "Using internal bits for complex logic states.", module: "Programming", orderIndex: 18 },
  { title: "PLC Edge (Rising/Falling)", description: "Rising and Falling edge pulse detection.", module: "Programming", orderIndex: 19 },
  { title: "ITS Introduction", description: "Industrial Training Systems and simulation tools.", module: "Advanced", orderIndex: 20 },
  { title: "PLC Increment/Decrement", description: "INC and DEC instructions for counting.", module: "Programming", orderIndex: 21 },
  { title: "PLC Arithmetic Operation", description: "ADD, SUB, MUL, DIV instructions.", module: "Programming", orderIndex: 22 },
  { title: "PLC Relational Operation", description: "EQU, NEQ, GRT, LES, GEQ, LEQ instructions.", module: "Programming", orderIndex: 23 },
  { title: "PLC Project (DOL, ATS, F/R, Star-Delta, Boiler, Water Level)", description: "Hands-on implementation of core industrial control systems.", module: "Projects", orderIndex: 24 }
];

export const INITIAL_PROJECTS: Project[] = [
  { name: "DOL Starter", description: "Direct On Line starter logic for 3-phase motors." },
  { name: "ATS System", description: "Automatic Transfer Switch for power source management." },
  { name: "Forward-Reverse", description: "Motor direction control with interlocks." },
  { name: "Star-Delta", description: "Reduced voltage starting for large motors." },
  { name: "Boiler Control", description: "Temperature and pressure regulation logic." },
  { name: "Water Level", description: "Tank level monitoring and pump control." }
].map((p, index) => ({
  id: `project-${index + 1}`,
  ...p,
  status: 'not started',
  checklist: [
    { id: 'c1', text: 'Design I/O list', completed: false },
    { id: 'c2', text: 'Draw wiring diagram', completed: false },
    { id: 'c3', text: 'Write PLC code', completed: false },
    { id: 'c4', text: 'Test simulation', completed: false }
  ],
  files: [],
  notes: ''
}));
