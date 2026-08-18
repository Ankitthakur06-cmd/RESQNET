export interface TeammateShelter {
  id: number;
  region: keyof typeof REGIONS;
  name: string;
  pos: [number, number];
  slots: number;
  capacity: string;
}

export const REGIONS = {
  JHARKHAND_WB: {
    name: "Jharkhand / WB (Subarnarekha)",
    center: [22.8046, 86.2029] as [number, number],
    defaultUser: [22.7850, 86.1750] as [number, number],
  },
  ALL_INDIA: {
    name: "🇮🇳 Whole India (Overview)",
    center: [22.9734, 78.6569] as [number, number],
    defaultUser: [22.8046, 86.2029] as [number, number],
  },
  ASSAM: {
    name: "Assam (Brahmaputra Basin)",
    center: [26.2006, 92.9376] as [number, number],
    defaultUser: [26.1500, 91.7000] as [number, number],
  },
  BIHAR: {
    name: "Bihar (Kosi & Ganga Belt)",
    center: [25.6500, 85.8000] as [number, number],
    defaultUser: [25.5800, 85.1000] as [number, number],
  },
  MAHARASHTRA: {
    name: "Maharashtra (Mumbai Coastal)",
    center: [19.0760, 72.8777] as [number, number],
    defaultUser: [19.0200, 72.8500] as [number, number],
  },
  TAMIL_NADU: {
    name: "Tamil Nadu (Chennai)",
    center: [13.0827, 80.2707] as [number, number],
    defaultUser: [13.0200, 80.2200] as [number, number],
  },
  KERALA: {
    name: "Kerala (Periyar Basin)",
    center: [9.9312, 76.2673] as [number, number],
    defaultUser: [9.9500, 76.3200] as [number, number],
  },
  DELHI: {
    name: "Delhi NCR (Yamuna)",
    center: [28.6139, 77.2090] as [number, number],
    defaultUser: [28.6300, 77.2500] as [number, number],
  },
} as const;

export const ALL_SHELTERS: TeammateShelter[] = [
  { id: 101, region: "JHARKHAND_WB", name: "Jamshedpur Central Relief HQ", pos: [22.815, 86.185], slots: 420, capacity: "35%" },
  { id: 102, region: "JHARKHAND_WB", name: "Sonari Relief Camp", pos: [22.825, 86.155], slots: 180, capacity: "70%" },
  { id: 103, region: "JHARKHAND_WB", name: "Telco Stadium Safe Zone", pos: [22.775, 86.245], slots: 600, capacity: "20%" },
  { id: 201, region: "ASSAM", name: "Guwahati Stadium Complex", pos: [26.1850, 91.7500], slots: 850, capacity: "45%" },
  { id: 301, region: "BIHAR", name: "Patna Disaster Station", pos: [25.6100, 85.1400], slots: 950, capacity: "40%" },
  { id: 401, region: "MAHARASHTRA", name: "Bandra Kurla Base", pos: [19.0600, 72.8650], slots: 1200, capacity: "30%" },
  { id: 501, region: "TAMIL_NADU", name: "Chennai Nehru Stadium", pos: [13.0850, 80.2780], slots: 1100, capacity: "25%" },
  { id: 601, region: "KERALA", name: "Kochi Marine Relief", pos: [9.9800, 76.2800], slots: 700, capacity: "40%" },
  { id: 701, region: "DELHI", name: "Yamuna Sports Hub", pos: [28.6650, 77.3050], slots: 900, capacity: "50%" },
];

export const STATIC_FLOOD_ZONES = [
  {
    id: 1,
    name: "Subarnarekha & Kharkai Breach",
    severity: "CRITICAL (3.2m)",
    color: "#dc2626",
    coordinates: [[22.80, 86.14], [22.84, 86.17], [22.81, 86.23], [22.77, 86.18]],
  },
  {
    id: 2,
    name: "Brahmaputra Inundation Zone",
    severity: "CRITICAL (4.1m)",
    color: "#dc2626",
    coordinates: [[26.1, 91.5], [26.8, 93.2], [27.4, 94.8], [26.5, 93.8], [25.9, 92.0]],
  },
] as const;
