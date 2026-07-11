export interface StateData {
  id: string;
  name: string;
  psh: number;
  region: string;
}

export type PropertyCategory = "Home" | "Business" | "Industry";

export type PropertyType = 
  | "Detached building"
  | "Semi-Detached"
  | "Flat / Apartment"
  | "Terrace / Row building"
  | "Duplex"
  | "Commercial Building"
  | "Industrial Factory";

export type RoofType = 
  | "Corrugated Iron Sheet"
  | "Concrete Slab"
  | "Asbestos Sheet"
  | "Clay Tile"
  | "Ground Mount / Car Park Style";

export type TariffBand = "Band A" | "Band B" | "Band C" | "Band D" | "Band E";

export interface Appliance {
  id: string;
  name: string;
  category: "Lighting" | "Cooling" | "Kitchen" | "Entertainment" | "Office / Work" | "Water & Pumping" | "Laundry" | "Machines";
  watts: number;
  qty: number;
  hrsPerDay: number;
  surgeFactor: number;
  // hourly bars: 8 slots of 3 hours starting from 6am (6am-9am, 9am-12pm, 12pm-3pm, 3pm-6pm, 6pm-9pm, 9pm-12am, 12am-3am, 3am-6am)
  hourlySchedule: boolean[]; // length 8
  isCustom?: boolean;
}

export interface EnergyAudit {
  id: string;
  createdAt: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  propertyCategory: PropertyCategory;
  propertyType: PropertyType;
  state: string;
  address: string;
  gpsCoords?: { lat: number; lng: number };
  tariffBand: TariffBand;
  gridHours: number;
  appliances: Appliance[];
  selectedRoofType: RoofType;
  selectedLoadProfile: "lower" | "optimal" | "full";
  
  // Extra detailed audit steps properties
  connectionPhase?: "Single Phase" | "Three Phase";
  monthlyNepaBill?: number;
  genCapacityKVA?: number;
  dailyGenHours?: number;
  weeklyFuelSpend?: number;
  roofOrientation?: "South" | "North" | "East" | "West";
  shadingFactor?: "None" | "Partial" | "Heavy";
  currentPowerSource?: "Grid + Gen" | "Grid Only" | "Gen Only" | "Off-grid/None";

  // Calculated sizing
  peakLoadW: number;
  totalDailyWh: number;
  totalBackupWh: number;
  requiredBatteryKWh: number;
  requiredSolarKWp: number;
  requiredInverterKVA: number;
  panelCount: number;
  status: "draft" | "published" | "financed" | "active" | "completed";
  assignedInstallerId?: string;
  acceptedQuoteId?: string;
  invitedInstallerCode?: string;
}

export interface QuoteBidItem {
  description: string;
  qty: number;
  unitCost: number;
  total: number;
}

export interface QuoteBid {
  id: string;
  auditId: string;
  installerId: string;
  installerName: string;
  installerCode: string;
  installerRating: number;
  createdAt: string;
  inverterSpecs: string; // e.g., "5.5kVA Hybrid Inverter (5 years warranty)"
  batterySpecs: string;  // e.g., "10KWh Lithium-ion Battery"
  solarSpecs: string;    // e.g., "500W Monocrystalline Solar Panel"
  panelQty: number;
  batteryQty: number;
  items: QuoteBidItem[];
  professionalFee: number;
  logisticsFee: number;
  otherFees: number;
  originalTotal: number;
  discount: number;
  finalTotal: number;
  status: "pending" | "selected" | "declined";
}

export interface Installer {
  id: string;
  name: string;
  companyName: string;
  code: string; // Member ID
  phone: string;
  email: string;
  locations: string[]; // approved states
  pendingLocations?: string[]; // waiting admin approval
  status: "pending" | "active" | "suspended";
  rating: number;
  strikes: number;
}

export interface FinancePartner {
  id: string;
  name: string;
  minDepositPercent: number; // e.g. 20 for 20%
  annualInterestRate: number; // e.g. 15 for 15%
  maxTenureMonths: number; // e.g. 36
  criteria: string;
  status: "active" | "pending";
}

export interface FinanceRequest {
  id: string;
  auditId: string;
  quoteId: string;
  clientName: string;
  clientPhone: string;
  financePartnerId: string;
  financePartnerName: string;
  totalAmount: number;
  depositPaid: number;
  loanAmount: number;
  tenureMonths: number;
  monthlyRepayment: number;
  status: "pending" | "approved" | "rejected";
  createdAt: string;
}

export interface ProjectTask {
  id: string;
  title: string;
  status: "pending" | "completed";
  images: string[]; // base64 or object-urls
  updatedAt?: string;
}

export interface Project {
  id: string;
  auditId: string;
  quoteId: string;
  installerId: string;
  clientName: string;
  clientPhone: string;
  installerName: string;
  systemSummary: string; // e.g. "7.5kWp / 5.5kVA / 19.2kWh"
  state: string;
  paymentType: "self" | "finance";
  financePartnerName?: string;
  totalAmount: number;
  amountPaid: number;
  status: "active" | "completed";
  createdAt: string;
  tasks: ProjectTask[];
}

export interface AdminSettings {
  basePricePerKWh: number; // default $0.4 or in NGN (e.g., NGN 400 per kWh)
  panelUnitPrice: number; // NGN
  inverterPricePerKVA: number; // NGN
  batteryPricePerKWhLithium: number; // NGN
  batteryPricePerKWhLeadAcid: number; // NGN
}
