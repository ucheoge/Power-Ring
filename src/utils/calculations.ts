import { Appliance, EnergyAudit, AdminSettings, RoofType } from "../types";
import { TARIFF_BAND_RATES, DEFAULT_ADMIN_SETTINGS } from "../data";

// Sizing logic implementation matching user formula guide
export function calculateSizing(
  appliances: Appliance[],
  psh: number,
  gridHours: number,
  selectedRoofType: RoofType,
  selectedLoadProfile: "lower" | "optimal" | "full",
  settings: AdminSettings = DEFAULT_ADMIN_SETTINGS
) {
  // 1. Total connected power & surge power
  let totalConnectedW = 0;
  let totalSurgeW = 0;
  let totalDailyWh = 0;
  let totalBackupWh = 0;

  // Filter appliances based on load profile:
  // "lower" = essentials without cooling (remove AC, electric iron, heavy machines)
  // "optimal" = essentials + cooling (includes AC, excludes high-power loads like pressing iron / borehole pumps if not selected)
  // "full" = essentials + cooling + high-power (>1000W) or others
  const filteredAppliances = appliances.map(app => {
    let activeQty = app.qty;
    if (selectedLoadProfile === "lower") {
      // Exclude ACs, pressing iron, washing machine, or heavy machine
      const isCoolingOrHeavy = 
        app.category === "Machines" || 
        app.id.includes("ac_") || 
        app.id === "iron_pressing" || 
        app.id === "washing_machine";
      if (isCoolingOrHeavy) {
        activeQty = 0;
      }
    } else if (selectedLoadProfile === "optimal") {
      // Keep ACs but exclude heavy machinery or non-essential heavy heaters
      const isExtremeHeavy = app.category === "Machines" && app.watts >= 2000;
      if (isExtremeHeavy) {
        activeQty = 0;
      }
    }
    return { ...app, activeQty };
  });

  filteredAppliances.forEach((app) => {
    const qty = app.activeQty;
    if (qty <= 0) return;

    const totalPower = qty * app.watts;
    totalConnectedW += totalPower;

    // Surge Power: Inductive (Cooling, Pumping, Machines) gets 2.0x, others 1.25x
    const isInductive = 
      app.category === "Cooling" || 
      app.category === "Water & Pumping" || 
      app.category === "Machines" || 
      app.id === "washing_machine";
    const appSurgeFactor = app.surgeFactor || (isInductive ? 2.0 : 1.25);
    totalSurgeW += totalPower * appSurgeFactor;

    // Daily energy = Total power * net hours * loading factor
    // net hours = operating hours - grid hours (grid supply hours are deducted from daily solar hours)
    // we make sure net hours is at least 0
    const netHours = Math.max(0.5, app.hrsPerDay);
    const loadingFactor = 0.70; // 70% loading factor
    const appDailyWh = totalPower * netHours * loadingFactor;
    totalDailyWh += appDailyWh;

    // Backup energy = Total power * MAX(net hours - PSH, 0) * loading factor
    // or y = Total power * backup hours * loading factor
    // let's say backup hours is hours run at night (e.g. from 6pm to 6am = 12h max, or estimated from hourly schedule)
    // We can count hours active during night (6pm to 6am is indices 4,5,6,7 in our 3-hour bar schedule)
    const nightSlots = [app.hourlySchedule[4], app.hourlySchedule[5], app.hourlySchedule[6], app.hourlySchedule[7]];
    const nightHours = nightSlots.filter(Boolean).length * 3;
    const appBackupWh = totalPower * Math.max(1, nightHours) * loadingFactor;
    totalBackupWh += appBackupWh;
  });

  // Minimum thresholds
  if (totalConnectedW === 0) {
    return {
      peakLoadW: 0,
      totalDailyWh: 0,
      totalBackupWh: 0,
      requiredBatteryKWh: 0,
      requiredSolarKWp: 0,
      requiredInverterKVA: 0,
      panelCount: 0,
      systemCostLeadAcid: 0,
      systemCostLithium: 0,
      annualSavings: 0,
      paybackLeadAcid: 0,
      paybackLithium: 0
    };
  }

  // Required battery backup: Total backup energy / Battery DoD (80%)
  const requiredBatteryWh = totalBackupWh / 0.8;
  const requiredBatteryKWh = parseFloat((requiredBatteryWh / 1000).toFixed(2));

  // Required solar array size: daily energy * 2 / PSH
  const finalPsh = psh || 5.0;
  const requiredSolarW = (totalDailyWh * 2) / finalPsh;
  const requiredSolarKWp = parseFloat((requiredSolarW / 1000).toFixed(2));

  // Recommended panel Qty = ROUNDUP(solar required / 500W rating)
  const panelRating = 500; // 500W
  const panelCount = Math.max(2, Math.ceil(requiredSolarW / panelRating));

  // Inverter Capacity = Total surge power / 0.6 power factor (min 2.0 kVA, rounded up to 0.5)
  const calculatedInverterKVA = totalSurgeW / (0.6 * 1000);
  let requiredInverterKVA = Math.max(2.0, calculatedInverterKVA);
  // Round up to nearest 0.5
  requiredInverterKVA = Math.ceil(requiredInverterKVA * 2) / 2;

  // Uber-like pricing calculation
  // Base cost depends on panels, inverter, and battery
  const solarCost = panelCount * settings.panelUnitPrice;
  const inverterCost = requiredInverterKVA * settings.inverterPricePerKVA;
  
  // Lead Acid vs Lithium
  const batteryCostLeadAcid = requiredBatteryKWh * settings.batteryPricePerKWhLeadAcid;
  const batteryCostLithium = requiredBatteryKWh * settings.batteryPricePerKWhLithium;

  const materialCostLeadAcid = solarCost + inverterCost + batteryCostLeadAcid;
  const materialCostLithium = solarCost + inverterCost + batteryCostLithium;

  // Roof Type multipliers
  // Ground Mount/Car park style adds 12% extra cost
  const roofMultiplier = selectedRoofType === "Ground Mount / Car Park Style" ? 1.12 : 1.0;

  // Total investment estimates
  const systemCostLeadAcid = Math.round(materialCostLeadAcid * roofMultiplier + 150000); // flat NGN 150k installation/logistics base
  const systemCostLithium = Math.round(materialCostLithium * roofMultiplier + 200000); // flat NGN 200k installation/logistics base

  return {
    peakLoadW: parseFloat((totalConnectedW / 1000).toFixed(2)), // in kW
    totalDailyWh,
    totalBackupWh,
    requiredBatteryKWh: Math.max(2.4, requiredBatteryKWh),
    requiredSolarKWp: Math.max(1.0, requiredSolarKWp),
    requiredInverterKVA,
    panelCount,
    systemCostLeadAcid,
    systemCostLithium
  };
}

// Financial payback projection comparing solar with grid and diesel
export interface FinancialYearData {
  year: number;
  gridCost: number;
  dieselCost: number;
  solarCostLead: number;
  solarCostLithium: number;
}

export function generateFinancialProjections(
  systemCostLead: number,
  systemCostLith: number,
  dailyKWh: number,
  tariffRate: number
) {
  const years = 25;
  const gridEscalation = 0.10; // 10% annual increase
  const dieselEscalation = 0.12; // 12% annual increase
  const dieselRate = 280; // NGN per kWh equivalent
  
  const annualKWh = dailyKWh * 365;
  const initialAnnualGridCost = annualKWh * tariffRate;
  const initialAnnualDieselCost = annualKWh * dieselRate;

  const data: FinancialYearData[] = [];
  let cumulativeGrid = 0;
  let cumulativeDiesel = 0;

  for (let yr = 1; yr <= years; yr++) {
    // Escalate costs
    const gridYearlyCost = initialAnnualGridCost * Math.pow(1 + gridEscalation, yr - 1);
    const dieselYearlyCost = initialAnnualDieselCost * Math.pow(1 + dieselEscalation, yr - 1);

    cumulativeGrid += gridYearlyCost;
    cumulativeDiesel += dieselYearlyCost;

    // Solar costs (investment upfront, minor maintenance after yr 5/10)
    // For lead-acid, batteries replaced at year 6, 12, 18 (cost is ~40% of original system)
    let leadYearlyExpense = yr === 1 ? systemCostLead : 0;
    if (yr === 6 || yr === 12 || yr === 18 || yr === 24) {
      leadYearlyExpense += systemCostLead * 0.35; // 35% replacement cost
    }
    const solarCumulativeLead = (data[yr - 2]?.solarCostLead || 0) + leadYearlyExpense + (yr > 1 ? 25000 : 0); // NGN 25k maintenance

    // For lithium, batteries replaced at year 13 (cost is ~50% of original system)
    let lithYearlyExpense = yr === 1 ? systemCostLith : 0;
    if (yr === 13) {
      lithYearlyExpense += systemCostLith * 0.45;
    }
    const solarCumulativeLith = (data[yr - 2]?.solarCostLithium || 0) + lithYearlyExpense + (yr > 1 ? 15000 : 0); // NGN 15k maintenance

    data.push({
      year: yr,
      gridCost: Math.round(cumulativeGrid),
      dieselCost: Math.round(cumulativeDiesel),
      solarCostLead: Math.round(solarCumulativeLead),
      solarCostLithium: Math.round(solarCumulativeLith)
    });
  }

  return data;
}
