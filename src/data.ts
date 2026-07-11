import { StateData, Appliance, Installer, FinancePartner, EnergyAudit, QuoteBid, Project, AdminSettings } from "./types";

// 36 Nigerian States with PSH (Peak Sun Hours) and regions
export const NIGERIAN_STATES: StateData[] = [
  { id: "abia", name: "Abia", psh: 4.6, region: "South-East" },
  { id: "adamawa", name: "Adamawa", psh: 5.8, region: "North-East" },
  { id: "akwa_ibom", name: "Akwa Ibom", psh: 4.4, region: "South-South" },
  { id: "anambra", name: "Anambra", psh: 4.8, region: "South-East" },
  { id: "bauchi", name: "Bauchi", psh: 5.7, region: "North-East" },
  { id: "bayelsa", name: "Bayelsa", psh: 4.2, region: "South-South" },
  { id: "benue", name: "Benue", psh: 5.1, region: "North-Central" },
  { id: "borno", name: "Borno", psh: 6.0, region: "North-East" },
  { id: "cross_river", name: "Cross River", psh: 4.3, region: "South-South" },
  { id: "delta", name: "Delta", psh: 4.5, region: "South-South" },
  { id: "ebonyi", name: "Ebonyi", psh: 4.7, region: "South-East" },
  { id: "edo", name: "Edo", psh: 4.6, region: "South-South" },
  { id: "ekiti", name: "Ekiti", psh: 4.8, region: "South-West" },
  { id: "enugu", name: "Enugu", psh: 5.2, region: "South-East" },
  { id: "fct_abuja", name: "FCT Abuja", psh: 5.5, region: "North-Central" },
  { id: "gombe", name: "Gombe", psh: 5.8, region: "North-East" },
  { id: "imo", name: "Imo", psh: 4.7, region: "South-East" },
  { id: "jigawa", name: "Jigawa", psh: 5.9, region: "North-West" },
  { id: "kaduna", name: "Kaduna", psh: 5.6, region: "North-West" },
  { id: "kano", name: "Kano", psh: 5.8, region: "North-West" },
  { id: "katsina", name: "Katsina", psh: 5.9, region: "North-West" },
  { id: "kebbi", name: "Kebbi", psh: 5.9, region: "North-West" },
  { id: "kogi", name: "Kogi", psh: 5.2, region: "North-Central" },
  { id: "kwara", name: "Kwara", psh: 5.3, region: "North-Central" },
  { id: "lagos", name: "Lagos", psh: 4.7, region: "South-West" },
  { id: "nasarawa", name: "Nasarawa", psh: 5.4, region: "North-Central" },
  { id: "niger", name: "Niger", psh: 5.5, region: "North-Central" },
  { id: "ogun", name: "Ogun", psh: 4.8, region: "South-West" },
  { id: "ondo", name: "Ondo", psh: 4.7, region: "South-West" },
  { id: "osun", name: "Osun", psh: 4.8, region: "South-West" },
  { id: "oyo", name: "Oyo", psh: 4.9, region: "South-West" },
  { id: "plateau", name: "Plateau", psh: 5.4, region: "North-Central" },
  { id: "rivers", name: "Rivers", psh: 4.3, region: "South-South" },
  { id: "sokoto", name: "Sokoto", psh: 5.9, region: "North-West" },
  { id: "taraba", name: "Taraba", psh: 5.4, region: "North-East" },
  { id: "yobe", name: "Yobe", psh: 5.9, region: "North-East" },
  { id: "zamfara", name: "Zamfara", psh: 5.8, region: "North-West" },
];

export const TARIFF_BAND_RATES: Record<string, number> = {
  "Band A": 225, // NGN per kWh
  "Band B": 163,
  "Band C": 120,
  "Band D": 85,
  "Band E": 55,
};

// Default appliances grouped by category with real-world power ratings and surge factors
export const DEFAULT_APPLIANCES: Appliance[] = [
  // Lighting
  { id: "bulb_led", name: "LED Bulb 15W", category: "Lighting", watts: 15, qty: 0, hrsPerDay: 12, surgeFactor: 1.25, hourlySchedule: [false, false, false, false, true, true, true, true] },
  { id: "bulb_tube", name: "Fluorescent Tube 40W", category: "Lighting", watts: 40, qty: 0, hrsPerDay: 12, surgeFactor: 1.25, hourlySchedule: [false, false, false, false, true, true, true, true] },
  { id: "flood_led", name: "Outdoor LED Floodlight 50W", category: "Lighting", watts: 50, qty: 0, hrsPerDay: 12, surgeFactor: 1.25, hourlySchedule: [false, false, false, false, true, true, true, true] },
  
  // Cooling (inductive - surge factor 2.0)
  { id: "fan_standing", name: "Standing Fan 60W", category: "Cooling", watts: 60, qty: 0, hrsPerDay: 12, surgeFactor: 1.25, hourlySchedule: [true, true, true, true, true, true, true, true] },
  { id: "fan_ceiling", name: "Ceiling Fan 80W", category: "Cooling", watts: 80, qty: 0, hrsPerDay: 12, surgeFactor: 1.25, hourlySchedule: [true, true, true, true, true, true, true, true] },
  { id: "ac_1hp", name: "Air Conditioner (1 HP) Inverter", category: "Cooling", watts: 750, qty: 0, hrsPerDay: 8, surgeFactor: 2.0, hourlySchedule: [false, false, false, false, true, true, true, true] },
  { id: "ac_1_5hp", name: "Air Conditioner (1.5 HP) Inverter", category: "Cooling", watts: 1100, qty: 0, hrsPerDay: 8, surgeFactor: 2.0, hourlySchedule: [false, false, false, false, true, true, true, true] },
  { id: "ac_2hp", name: "Air Conditioner (2 HP) Standard", category: "Cooling", watts: 1600, qty: 0, hrsPerDay: 8, surgeFactor: 2.0, hourlySchedule: [false, false, false, false, true, true, true, true] },

  // Kitchen
  { id: "fridge_med", name: "Refrigerator (Medium) 200W", category: "Kitchen", watts: 200, qty: 0, hrsPerDay: 24, surgeFactor: 2.0, hourlySchedule: [true, true, true, true, true, true, true, true] },
  { id: "freezer_deep", name: "Deep Freezer 250W", category: "Kitchen", watts: 250, qty: 0, hrsPerDay: 24, surgeFactor: 2.0, hourlySchedule: [true, true, true, true, true, true, true, true] },
  { id: "microwave", name: "Microwave Oven 1200W", category: "Kitchen", watts: 1200, qty: 0, hrsPerDay: 1, surgeFactor: 1.25, hourlySchedule: [true, false, false, false, false, false, false, false] },
  { id: "blender", name: "Kitchen Blender 400W", category: "Kitchen", watts: 400, qty: 0, hrsPerDay: 1, surgeFactor: 2.0, hourlySchedule: [true, false, false, false, false, false, false, false] },
  
  // Entertainment
  { id: "tv_led", name: "LED Television 100W", category: "Entertainment", watts: 100, qty: 0, hrsPerDay: 8, surgeFactor: 1.25, hourlySchedule: [false, false, false, true, true, true, false, false] },
  { id: "sound_bar", name: "Home Theater / Soundbar 150W", category: "Entertainment", watts: 150, qty: 0, hrsPerDay: 8, surgeFactor: 1.25, hourlySchedule: [false, false, false, true, true, true, false, false] },
  { id: "decoder", name: "DSTV Decoder 30W", category: "Entertainment", watts: 30, qty: 0, hrsPerDay: 12, surgeFactor: 1.25, hourlySchedule: [false, false, false, true, true, true, true, false] },
  { id: "game_console", name: "PlayStation / Xbox 150W", category: "Entertainment", watts: 150, qty: 0, hrsPerDay: 4, surgeFactor: 1.25, hourlySchedule: [false, false, false, true, true, false, false, false] },

  // Office / Work
  { id: "laptop", name: "Laptop Computer 65W", category: "Office / Work", watts: 65, qty: 0, hrsPerDay: 8, surgeFactor: 1.25, hourlySchedule: [true, true, true, true, false, false, false, false] },
  { id: "desktop", name: "Desktop Workstation 250W", category: "Office / Work", watts: 250, qty: 0, hrsPerDay: 8, surgeFactor: 1.25, hourlySchedule: [true, true, true, true, false, false, false, false] },
  { id: "wifi_router", name: "Wi-Fi Router & Modem 15W", category: "Office / Work", watts: 15, qty: 0, hrsPerDay: 24, surgeFactor: 1.25, hourlySchedule: [true, true, true, true, true, true, true, true] },
  { id: "printer", name: "Laser Printer 400W", category: "Office / Work", watts: 400, qty: 0, hrsPerDay: 1, surgeFactor: 1.5, hourlySchedule: [false, true, false, false, false, false, false, false] },

  // Water & Pumping (heavy inductive)
  { id: "water_pump_0_5hp", name: "0.5 HP Water Pump", category: "Water & Pumping", watts: 375, qty: 0, hrsPerDay: 2, surgeFactor: 2.0, hourlySchedule: [true, false, false, false, false, false, false, false] },
  { id: "water_pump_1hp", name: "1.0 HP Water Pump", category: "Water & Pumping", watts: 750, qty: 0, hrsPerDay: 2, surgeFactor: 2.0, hourlySchedule: [true, false, false, false, false, false, false, false] },
  { id: "borehole_pump", name: "1.5 HP Borehole Pump", category: "Water & Pumping", watts: 1100, qty: 0, hrsPerDay: 2, surgeFactor: 2.0, hourlySchedule: [true, false, false, false, false, false, false, false] },

  // Laundry
  { id: "iron_pressing", name: "Electric Pressing Iron 1500W", category: "Laundry", watts: 1500, qty: 0, hrsPerDay: 1, surgeFactor: 1.25, hourlySchedule: [false, true, false, false, false, false, false, false] },
  { id: "washing_machine", name: "Washing Machine 500W", category: "Laundry", watts: 500, qty: 0, hrsPerDay: 2, surgeFactor: 2.0, hourlySchedule: [false, true, false, false, false, false, false, false] },
  { id: "heat_dryer", name: "Hair Dryer 1200W", category: "Laundry", watts: 1200, qty: 0, hrsPerDay: 1, surgeFactor: 1.25, hourlySchedule: [false, false, false, false, true, false, false, false] },

  // Machines (Business / Industry)
  { id: "printing_press", name: "Heidelberg Printing Machine 3500W", category: "Machines", watts: 3500, qty: 0, hrsPerDay: 6, surgeFactor: 2.0, hourlySchedule: [true, true, true, false, false, false, false, false] },
  { id: "milling_machine", name: "Industrial Milling Machine 4000W", category: "Machines", watts: 4000, qty: 0, hrsPerDay: 4, surgeFactor: 2.0, hourlySchedule: [false, true, true, false, false, false, false, false] },
  { id: "sewing_ind", name: "Industrial Sewing Machine 500W", category: "Machines", watts: 500, qty: 0, hrsPerDay: 8, surgeFactor: 1.5, hourlySchedule: [true, true, true, true, false, false, false, false] },
  { id: "compressor_air", name: "Air Compressor 2.0 HP 2200W", category: "Machines", watts: 2200, qty: 0, hrsPerDay: 3, surgeFactor: 2.0, hourlySchedule: [false, true, true, false, false, false, false, false] },
  { id: "drill_press", name: "Drill Press 750W", category: "Machines", watts: 750, qty: 0, hrsPerDay: 2, surgeFactor: 1.5, hourlySchedule: [false, true, false, false, false, false, false, false] }
];

// Default Admin settings for suggest pricing calculations
export const DEFAULT_ADMIN_SETTINGS: AdminSettings = {
  basePricePerKWh: 400, // NGN per kWh equivalent for total cost base
  panelUnitPrice: 165100, // NGN for a high-quality 500W/610W panel
  inverterPricePerKVA: 181250, // NGN per kVA hybrid
  batteryPricePerKWhLithium: 234000, // NGN per kWh Lithium
  batteryPricePerKWhLeadAcid: 118590 // NGN per kWh Lead-Acid
};

// Pre-seeded list of high-quality Installers in Nigeria
export const SEEDED_INSTALLERS: Installer[] = [
  {
    id: "inst_1",
    name: "Emeka Okafor",
    companyName: "Greenage Technologies Ltd",
    code: "PR-6023",
    phone: "+2349060003896",
    email: "emeka@greenagetech.com",
    locations: ["Enugu", "Abia", "Anambra", "Lagos"],
    status: "active",
    rating: 4.9,
    strikes: 0,
  },
  {
    id: "inst_2",
    name: "Tunde Bakare",
    companyName: "Lagos Solar Solutions",
    code: "PR-4819",
    phone: "+2348033056465",
    email: "tunde@lagossolar.ng",
    locations: ["Lagos", "Ogun", "Oyo"],
    status: "active",
    rating: 4.7,
    strikes: 0,
  },
  {
    id: "inst_3",
    name: "Aminu Katsina",
    companyName: "Areva Clean Energy",
    code: "PR-3129",
    phone: "+2348067891234",
    email: "aminu@areva-solar.ng",
    locations: ["Kano", "Kaduna", "Katsina", "FCT Abuja"],
    status: "active",
    rating: 4.8,
    strikes: 0,
  }
];

// Pre-seeded Finance Partners
export const SEEDED_FINANCE_PARTNERS: FinancePartner[] = [
  {
    id: "fin_1",
    name: "Zenith Green Finance",
    minDepositPercent: 20,
    annualInterestRate: 14,
    maxTenureMonths: 24,
    criteria: "Requires verified monthly bank statements for last 6 months and valid utility bill.",
    status: "active"
  },
  {
    id: "fin_2",
    name: "Sterling Alternative Finance (SAF)",
    minDepositPercent: 15,
    annualInterestRate: 12.5,
    maxTenureMonths: 36,
    criteria: "Requires proof of constant business revenue and Clean Credit Bureau report.",
    status: "active"
  },
  {
    id: "fin_3",
    name: "Access Renewable Funds",
    minDepositPercent: 25,
    annualInterestRate: 15,
    maxTenureMonths: 18,
    criteria: "Available to cooperative members or payroll-deductible employees.",
    status: "active"
  }
];

// Pre-seeded energy audit with bid published in the Enugu region (matching the screenshot)
export const SEEDED_AUDIT: EnergyAudit = {
  id: "PRQ-VLCP",
  createdAt: "2026-07-07T12:00:00-07:00",
  clientName: "Mrs. Agatha Nnaji",
  clientPhone: "08033056465",
  clientEmail: "Agatha@greenagetech.com",
  propertyCategory: "Home",
  propertyType: "Duplex",
  state: "Enugu",
  address: "ECCIMA house, Enugu, Nigeria",
  gpsCoords: { lat: 6.4474, lng: 7.5023 },
  tariffBand: "Band B",
  gridHours: 4,
  appliances: [
    { id: "bulb_led", name: "LED Bulb 15W", category: "Lighting", watts: 15, qty: 10, hrsPerDay: 20, surgeFactor: 1.25, hourlySchedule: [true, true, true, true, true, true, true, true] },
    { id: "fan_standing", name: "Standing Fan 60W", category: "Cooling", watts: 60, qty: 4, hrsPerDay: 12, surgeFactor: 1.25, hourlySchedule: [true, true, false, false, true, true, true, true] },
    { id: "ac_1hp", name: "AC 1HP Inverter", category: "Cooling", watts: 750, qty: 2, hrsPerDay: 19, surgeFactor: 2.0, hourlySchedule: [true, true, true, true, true, true, true, true] },
    { id: "fridge_med", name: "Refrigerator 200W", category: "Kitchen", watts: 200, qty: 1, hrsPerDay: 24, surgeFactor: 2.0, hourlySchedule: [true, true, true, true, true, true, true, true] },
    { id: "tv_led", name: "LED Television 100W", category: "Entertainment", watts: 100, qty: 2, hrsPerDay: 8, surgeFactor: 1.25, hourlySchedule: [false, false, false, true, true, true, false, false] }
  ],
  selectedRoofType: "Corrugated Iron Sheet",
  selectedLoadProfile: "optimal",
  
  // Sizing calculated matching user's spec: 7.5kWp / 5.5kVA / 19.2kWh
  peakLoadW: 3019,
  totalDailyWh: 20160, // 20.16 kWh
  totalBackupWh: 15360,
  requiredBatteryKWh: 19.2,
  requiredSolarKWp: 7.5,
  requiredInverterKVA: 5.5,
  panelCount: 15,
  status: "published",
};

// Pre-seeded Quote Bid matching the visual screenshot
export const SEEDED_QUOTE_BID: QuoteBid = {
  id: "QB-9410",
  auditId: "PRQ-VLCP",
  installerId: "inst_1",
  installerName: "Emeka Okafor (Greenage Technologies)",
  installerCode: "PR-6023",
  installerRating: 4.9,
  createdAt: "2026-07-08T09:15:00-07:00",
  inverterSpecs: "16KW Hybrid Inverter (5 years warranty)", // matching quote screenshot
  batterySpecs: "10KWh Lithium-ion Battery (10 years warranty)",
  solarSpecs: "610W Monocrystalline Solar Panel (30 years warranty)",
  panelQty: 30,
  batteryQty: 3,
  items: [
    { description: "16 Channel Hikvision 5mp POE NVR", qty: 1, unitCost: 375000, total: 375000 },
    { description: "4 U Active Rack with Surge Extension", qty: 1, unitCost: 120000, total: 120000 },
    { description: "Professional Fee (Service charge for Camera Installation)", qty: 1, unitCost: 300000, total: 300000 },
    { description: "610W Monocrystalline Solar Panel (30 years linear warranty @ 0.4% P.D)", qty: 30, unitCost: 165100, total: 4953000 },
    { description: "Solar Installation Accessories (wires, breakers, rails, bolts/nuts, screws...)", qty: 30, unitCost: 70000, total: 2100000 },
    { description: "Logistics (Transportation)", qty: 1, unitCost: 200000, total: 200000 },
    { description: "Indoor/outdoor shielded cat 6 wires", qty: 2, unitCost: 110000, total: 220000 },
    { description: "4TB Storage", qty: 2, unitCost: 158000, total: 316000 },
    { description: "Camera Installation Accessories", qty: 12, unitCost: 10000, total: 120000 },
    { description: "Professional Fee (Service charge, Commissioning/Training on Solar System)", qty: 30, unitCost: 50000, total: 1500000 },
    { description: "Hikvision 4mp Hybrid Ip cameras with Audio", qty: 12, unitCost: 105000, total: 1260000 },
    { description: "16KW Hybrid Inverter (5 years warranty)", qty: 1, unitCost: 2900000, total: 2900000 },
    { description: "10KWh Lithium-ion Battery (10 years warranty)", qty: 3, unitCost: 2340000, total: 7020000 }
  ],
  professionalFee: 1500000,
  logisticsFee: 200000,
  otherFees: 300000,
  originalTotal: 21384000,
  discount: 360000,
  finalTotal: 21024000, // matches screenshot!
  status: "pending"
};
