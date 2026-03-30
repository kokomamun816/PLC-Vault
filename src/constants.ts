import { Topic, Project } from './types';

export const INITIAL_TOPICS: Topic[] = [
  "Introduction to Automation",
  "Relay Logic vs PLC",
  "PLC Hardware Components",
  "Input/Output Modules",
  "Memory Mapping",
  "Ladder Logic Basics",
  "Timers (TON, TOF, RTO)",
  "Counters (CTU, CTD)",
  "Comparison Instructions",
  "Math Instructions",
  "Move & Logical Instructions",
  "Subroutines & JSR",
  "Analog I/O Handling",
  "PID Control in PLC",
  "HMI Interfacing Basics",
  "SCADA Systems Overview",
  "VFD Control via PLC",
  "Servo Motor Control",
  "Industrial Networking (Modbus)",
  "Profinet & Ethernet/IP",
  "Troubleshooting PLC Systems",
  "Safety PLCs & SIL Levels",
  "Sequential Function Charts (SFC)",
  "Function Block Diagrams (FBD)",
  "Structured Text (ST) Basics",
  "Instruction List (IL)",
  "PLC to Database Integration",
  "OPC UA Communication",
  "Industrial IoT Basics",
  "Final Project Planning"
].map((title, index) => ({
  id: `topic-${index + 1}`,
  title,
  description: `Detailed study of ${title} in industrial automation.`,
  status: 'not started',
  notes: '',
  files: [],
  isRevised: false
}));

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

export const COURSE_INFO = {
  name: "PLC / Industrial Automation",
  startDate: "2026-04-05",
  classDays: [0, 2, 3], // Sunday (0), Tuesday (2), Wednesday (3)
  time: "11:00 AM – 12:30 PM"
};
