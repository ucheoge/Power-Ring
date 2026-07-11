import React from "react";
import { Download, Zap, Sun, ShieldAlert, Award, FileText, TrendingUp, Cpu, Battery, Layers, CheckCircle } from "lucide-react";
import { EnergyAudit, AdminSettings } from "../types";
import { TARIFF_BAND_RATES, DEFAULT_ADMIN_SETTINGS } from "../data";
import { calculateSizing, generateFinancialProjections } from "../utils/calculations";
import { downloadElementAsPDF } from "../utils/pdfGenerator";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

interface EnergyAuditBookViewProps {
  audit: EnergyAudit;
  settings?: AdminSettings;
}

export default function EnergyAuditBookView({ audit, settings = DEFAULT_ADMIN_SETTINGS }: EnergyAuditBookViewProps) {
  const calculations = calculateSizing(
    audit.appliances,
    audit.state === "Enugu" ? 5.2 : 5.0, // defaults
    audit.gridHours,
    audit.selectedRoofType,
    audit.selectedLoadProfile,
    settings
  );

  const tariffRate = TARIFF_BAND_RATES[audit.tariffBand] || 163;
  const financialData = generateFinancialProjections(
    calculations.systemCostLeadAcid,
    calculations.systemCostLithium,
    calculations.totalDailyWh / 1000,
    tariffRate
  );

  const handleDownload = () => {
    downloadElementAsPDF("energy-audit-book-print", `PowerRing_Energy_Audit_Book_${audit.id}.pdf`);
  };

  const formattedDate = new Date(audit.createdAt || Date.now()).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="bg-white rounded-2xl border border-brand-green/10 shadow-lg p-6 max-w-4xl mx-auto" id="audit-book-viewer">
      <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
        <div>
          <span className="text-xs font-mono font-bold text-brand-green bg-brand-green-pale px-2.5 py-1 rounded-full uppercase tracking-wider">
            Live Document • {audit.id}
          </span>
          <h3 className="font-display text-lg font-bold text-brand-dark mt-1">Energy Audit Book Viewer</h3>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm cursor-pointer"
          id="btn-download-audit-pdf"
        >
          <Download className="w-4 h-4" />
          Download PDF Report
        </button>
      </div>

      {/* PDF Target Container - Styled for printing & beautiful web preview */}
      <div 
        id="energy-audit-book-print" 
        className="bg-brand-cream text-brand-dark p-8 md:p-12 space-y-16 overflow-hidden rounded-xl border border-gray-200"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        
        {/* PAGE 1: COVER PAGE */}
        <div className="min-h-[800px] flex flex-col justify-between border-b-4 border-brand-green pb-8" id="page-cover">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-white font-bold text-lg font-display">
                O
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-brand-green">POWERRING</span>
            </div>
            <div className="text-right text-[10px] font-mono text-gray-400">
              CODE: {audit.id} • PR-EAB-0881
            </div>
          </div>

          <div className="my-12 space-y-4">
            <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight text-brand-green leading-none">
              Energy Audit Book — 2026
            </h1>
            <p className="font-display text-2xl md:text-3xl italic font-light text-brand-dark max-w-2xl leading-snug">
              "Energy for the ambitious."
            </p>
            <p className="text-sm text-gray-500 max-w-xl leading-relaxed">
              Reliable and clean power in the sectors that build people and economies. Tailored engineering audit, string calculations, and financial investment profiles.
            </p>
          </div>

          {/* SVG Sun/Roof Illustration matching cover design request */}
          <div className="w-full h-48 bg-brand-green-pale rounded-2xl flex items-center justify-center relative overflow-hidden my-6 border border-brand-green/15">
            <div className="absolute inset-0 bg-gradient-to-tr from-brand-green/10 to-transparent"></div>
            <Sun className="w-24 h-24 text-brand-green opacity-20 absolute -right-4 -top-4 animate-spin-slow" />
            <div className="z-10 text-center px-4">
              <Zap className="w-8 h-8 text-brand-green mx-auto mb-2 animate-bounce" />
              <span className="font-mono text-xs font-bold text-brand-green tracking-widest block uppercase">
                {calculations.requiredSolarKWp} kWp Solar Array Configured
              </span>
              <span className="text-[10px] text-gray-400 block mt-1">
                Optimized with {calculations.requiredInverterKVA} kVA Hybrid Inverter & {calculations.requiredBatteryKWh} kWh Storage
              </span>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
            <div className="space-y-1">
              <p className="text-gray-400 font-mono">CLIENT DETAILS</p>
              <p className="font-semibold text-brand-dark">{audit.clientName}</p>
              <p className="text-gray-500 font-mono">{audit.clientPhone} • {audit.clientEmail}</p>
            </div>
            <div className="text-left md:text-right space-y-1">
              <p className="text-gray-400 font-mono">SPECIFICATION RELEASE</p>
              <p className="font-semibold text-brand-green">{audit.propertyType} in {audit.state}, Nigeria</p>
              <p className="text-gray-500 font-mono">Date: {formattedDate}</p>
            </div>
          </div>
        </div>

        {/* PAGE 2: PROJECT DETAIL */}
        <div className="space-y-6" id="page-detail">
          <div className="border-l-4 border-brand-green pl-4">
            <h2 className="font-display font-bold text-2xl text-brand-dark">Project Detail</h2>
            <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">Aesthetic Solar System Engineering</p>
          </div>
          
          <p className="text-sm text-gray-600 leading-relaxed max-w-3xl">
            This audit covers a complete <span className="font-semibold text-brand-green">hybrid solar system</span> tailored for a residential/commercial {audit.propertyType} in {audit.address}, {audit.state} State, Nigeria. The system is designed to deliver <span className="font-semibold">{(calculations.totalDailyWh / 1000).toFixed(2)} kWh/day</span> of usable clean energy, supporting your essential loads. Peak load demand is <span className="font-semibold">{(calculations.peakLoadW).toFixed(2)} kW</span> with robust battery backup capability. The property features a <span className="font-semibold">{audit.selectedRoofType}</span> structure, running a hybrid grid-tie plus battery config—charging by day and discharging during grid outages or night hours.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
              <span className="text-[10px] font-mono text-gray-400 uppercase">System Sizing</span>
              <p className="font-display font-bold text-brand-green text-lg mt-1">{calculations.requiredSolarKWp} kWp / {calculations.requiredInverterKVA} kVA</p>
              <span className="text-[10px] text-gray-500 block mt-1">{calculations.requiredBatteryKWh} kWh Storage</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
              <span className="text-[10px] font-mono text-gray-400 uppercase">Geographic Location</span>
              <p className="font-display font-bold text-brand-green text-sm mt-1">{audit.address}</p>
              <span className="text-[10px] text-gray-500 block mt-1">{audit.state} State • {audit.state === "Enugu" ? "South-East" : "Nigeria Region"}</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
              <span className="text-[10px] font-mono text-gray-400 uppercase">Grid Tariff Band</span>
              <p className="font-display font-bold text-brand-green text-lg mt-1">{audit.tariffBand}</p>
              <span className="text-[10px] text-gray-500 block mt-1">Rate: N {tariffRate}/kWh • {audit.gridHours} hrs supply</span>
            </div>
            <div className="bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
              <span className="text-[10px] font-mono text-gray-400 uppercase">Sizing Profile</span>
              <p className="font-display font-bold text-brand-green text-lg mt-1">{audit.selectedLoadProfile.toUpperCase()}</p>
              <span className="text-[10px] text-gray-500 block mt-1">Filtered Appliance Audit</span>
            </div>
          </div>

          <div className="bg-brand-green-pale p-5 rounded-2xl border border-brand-green/10 mt-6">
            <h4 className="font-display font-medium text-xs text-brand-green uppercase tracking-wider mb-2">About PowerRing Platform</h4>
            <p className="text-xs text-brand-green/85 leading-relaxed">
              PowerRing is Nigeria's solar design platform and marketplace that places energy ownership directly in the hands of homeowners and businesses, connecting them with verified solar installations and project financing across all 36 states of Nigeria. With PowerRing, you rely on engineering expertise and transparent competitive bids. Every project is coordinated end-to-end—from system design to automated installation tracking and quality assurance.
            </p>
          </div>
        </div>

        {/* PAGE 3: SYSTEM AT A GLANCE */}
        <div className="space-y-6" id="page-glance">
          <div className="border-l-4 border-brand-green pl-4">
            <h2 className="font-display font-bold text-2xl text-brand-dark">The System at a Glance</h2>
            <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">Sizing summary and component calibration</p>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            The configured system is built around a <span className="font-semibold">{calculations.requiredInverterKVA} kVA hybrid inverter</span> paired with a <span className="font-semibold">{calculations.requiredBatteryKWh} kWh battery bank</span> and a <span className="font-semibold">{(calculations.requiredSolarKWp * 1000).toLocaleString()}W solar array</span> comprising {calculations.panelCount}x 500W monocrystalline panels. This hybrid architecture enables drawing from solar during peak sun hours, storing excess energy, and supplying clean power at 220V with national grid fallback for ultimate resilience.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 py-6 text-center">
            <div className="space-y-2">
              <div className="w-24 h-24 mx-auto rounded-full border-4 border-brand-green flex items-center justify-center bg-white shadow-sm">
                <span className="font-display font-bold text-brand-green">{calculations.requiredInverterKVA} kVA</span>
              </div>
              <p className="text-xs font-bold text-brand-dark">Inverter Size</p>
              <span className="text-[10px] text-gray-400 block">Hybrid Pure Sine</span>
            </div>
            <div className="space-y-2">
              <div className="w-24 h-24 mx-auto rounded-full border-4 border-brand-green flex items-center justify-center bg-white shadow-sm">
                <span className="font-display font-bold text-brand-green">{calculations.requiredBatteryKWh} kWh</span>
              </div>
              <p className="text-xs font-bold text-brand-dark">Battery Size</p>
              <span className="text-[10px] text-gray-400 block">Lithium/Lead Storage</span>
            </div>
            <div className="space-y-2">
              <div className="w-24 h-24 mx-auto rounded-full border-4 border-brand-green flex items-center justify-center bg-white shadow-sm">
                <span className="font-display font-bold text-brand-green">{(calculations.requiredSolarKWp * 1000).toLocaleString()}W</span>
              </div>
              <p className="text-xs font-bold text-brand-dark">Solar Panel Size</p>
              <span className="text-[10px] text-gray-400 block">{calculations.panelCount}x 500W Panels</span>
            </div>
            <div className="space-y-2">
              <div className="w-24 h-24 mx-auto rounded-full border-4 border-brand-green flex items-center justify-center bg-white shadow-sm">
                <span className="font-display font-bold text-brand-green">{(calculations.totalDailyWh / 1000).toFixed(1)} kWh</span>
              </div>
              <p className="text-xs font-bold text-brand-dark">Daily Output</p>
              <span className="text-[10px] text-gray-400 block">Estimated Generation</span>
            </div>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-gray-100 text-xs space-y-2">
            <p className="font-bold text-brand-dark">Engineering Formula Calibration Guide:</p>
            <ul className="list-disc list-inside space-y-1 text-gray-500">
              <li><span className="font-semibold text-brand-green">Inverter sizing:</span> peak surge kW ÷ 0.6 power factor (minimum 2.0 kVA, rounded up to 0.5 kVA).</li>
              <li><span className="font-semibold text-brand-green">Battery capacity:</span> daily Wh demand × backup hours ÷ 24 ÷ 0.8 Depth of Discharge (DoD).</li>
              <li><span className="font-semibold text-brand-green">Solar array:</span> daily Wh required × 2 multiplier ÷ regional Peak Sun Hours (PSH).</li>
              <li>A loading factor of <span className="font-semibold">70% (0.70)</span> is applied systematically across all active appliances as a diversity safety.</li>
            </ul>
          </div>
        </div>

        {/* PAGE 4: APPLIANCE REGISTER TABLE */}
        <div className="space-y-6 animate-fade-in" id="page-appliances">
          <div className="border-l-4 border-brand-green pl-4">
            <h2 className="font-display font-bold text-2xl text-brand-dark">Load Audit — Appliance Register</h2>
            <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">Active audited appliances table</p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-xs bg-white">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-brand-green text-white font-display text-[11px]">
                  <th className="p-3">Appliance / Load</th>
                  <th className="p-3">Watts</th>
                  <th className="p-3">Qty</th>
                  <th className="p-3">Hrs/Day</th>
                  <th className="p-3">kWh/Day</th>
                  <th className="p-3 text-right">Surge Watts</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {audit.appliances.filter(app => app.qty > 0).map((app, idx) => {
                  const kwH = (app.watts * app.qty * app.hrsPerDay * 0.7) / 1000;
                  const surgeVal = app.watts * app.qty * (app.category === "Cooling" || app.category === "Water & Pumping" || app.category === "Machines" ? 2.0 : 1.25);
                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="p-3 font-medium text-brand-dark">{app.name}</td>
                      <td className="p-3 font-mono">{app.watts}W</td>
                      <td className="p-3 font-mono">{app.qty}</td>
                      <td className="p-3 font-mono">{app.hrsPerDay}h</td>
                      <td className="p-3 font-mono text-brand-green font-semibold">{kwH.toFixed(3)} kWh</td>
                      <td className="p-3 font-mono text-right">{Math.round(surgeVal)}W</td>
                    </tr>
                  );
                })}
                <tr className="bg-slate-50 font-bold border-t border-gray-200">
                  <td className="p-3 text-brand-green">TOTALS</td>
                  <td className="p-3">—</td>
                  <td className="p-3">—</td>
                  <td className="p-3">—</td>
                  <td className="p-3 text-brand-green font-mono">{(calculations.totalDailyWh / 1000).toFixed(2)} kWh</td>
                  <td className="p-3 text-right font-mono">{(calculations.peakLoadW * 1000).toLocaleString()} W</td>
                </tr>
              </tbody>
            </table>
          </div>

          <p className="text-[10px] text-gray-500 italic">
            *Note: Appliances power ratings are calibrated based on energy audit guidelines. Inductive surge factors apply to cooling (2.0x) and pumping motors (2.0x).
          </p>
        </div>

        {/* PAGE 5: SYSTEM ARCHITECTURE GRAPHIC */}
        <div className="space-y-6" id="page-architecture">
          <div className="border-l-4 border-brand-green pl-4">
            <h2 className="font-display font-bold text-2xl text-brand-dark">System Architecture</h2>
            <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">Hybrid solar energy flow model</p>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            This diagram illustrates the integrated flow of DC power generated by the solar panels to the hybrid inverter. Excess power charges the lithium/lead-acid battery banks, while the household appliances are powered cleanly. The grid serves as bidirectional backup.
          </p>

          {/* Render diagram matching request "b. On the result page, add an animated diagram" */}
          <div className="bg-brand-dark text-white p-6 rounded-2xl relative border border-brand-green/20">
            <div className="grid grid-cols-3 gap-4 items-center">
              
              <div className="space-y-6 text-center">
                {/* Panel Node */}
                <div className="p-3 bg-[#1d2320] border-2 border-brand-green rounded-xl inline-block w-28">
                  <Sun className="w-6 h-6 text-brand-green mx-auto mb-1 animate-pulse" />
                  <span className="text-[10px] font-bold block">Solar Panels</span>
                  <span className="text-[9px] text-gray-400 font-mono">{(calculations.requiredSolarKWp)} kWp DC</span>
                </div>
                {/* Battery Node */}
                <div className="p-3 bg-[#1d2320] border-2 border-brand-green rounded-xl inline-block w-28">
                  <Battery className="w-6 h-6 text-brand-green mx-auto mb-1" />
                  <span className="text-[10px] font-bold block">Battery Storage</span>
                  <span className="text-[9px] text-gray-400 font-mono">{(calculations.requiredBatteryKWh)} kWh DC</span>
                </div>
              </div>

              {/* Inverter Node (Central) */}
              <div className="text-center flex flex-col items-center justify-center">
                <div className="w-24 h-24 rounded-full border-4 border-brand-green bg-[#151c18] flex flex-col justify-center items-center shadow-lg animate-pulse">
                  <Cpu className="w-8 h-8 text-brand-green" />
                  <span className="text-[10px] font-bold mt-1 font-display">Inverter Hub</span>
                  <span className="text-[9px] text-brand-green font-mono">{calculations.requiredInverterKVA} kVA</span>
                </div>
              </div>

              <div className="space-y-6 text-center">
                {/* Loads Node */}
                <div className="p-3 bg-[#1d2320] border-2 border-brand-green rounded-xl inline-block w-28">
                  <Zap className="w-6 h-6 text-amber-500 mx-auto mb-1" />
                  <span className="text-[10px] font-bold block">Appliance Loads</span>
                  <span className="text-[9px] text-gray-400 font-mono">AC 220V Out</span>
                </div>
                {/* Grid Node */}
                <div className="p-3 bg-[#1d2320] border-2 border-brand-green rounded-xl inline-block w-28">
                  <Layers className="w-6 h-6 text-brand-green mx-auto mb-1" />
                  <span className="text-[10px] font-bold block">Grid (NEPA)</span>
                  <span className="text-[9px] text-gray-400 font-mono">{audit.tariffBand} Band</span>
                </div>
              </div>

            </div>

            {/* Simulated Animated flow paths */}
            <div className="text-center text-[10px] text-brand-green/85 font-mono mt-6 border-t border-brand-green/20 pt-4">
              ● Flow path active: Solar priority charging battery & supply loads • Grid on standby
            </div>
          </div>
        </div>

        {/* PAGE 6: FINANCIAL PROJECTION CHART */}
        <div className="space-y-6" id="page-financial">
          <div className="border-l-4 border-brand-green pl-4">
            <h2 className="font-display font-bold text-2xl text-brand-dark">Financial Payback Analysis</h2>
            <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">25-year cost projection comparing solar vs grid vs diesel</p>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            Over a 25-year horizon, your solar system delivers immense savings. Grid tariffs are assumed to escalate at <span className="font-semibold text-brand-green">10% annually</span>, while diesel fuel equivalents escalate at <span className="font-semibold">12% annually</span> (pegged at NGN 280/kWh generator cost).
          </p>

          <div className="h-64 bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={financialData.slice(0, 15)}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="year" tickFormatter={(v) => `Yr ${v}`} />
                <YAxis tickFormatter={(v) => `N ${(v / 1000000).toFixed(1)}M`} />
                <Tooltip 
                  formatter={(value: any) => [`NGN ${parseFloat(value).toLocaleString()}`, ""]} 
                  labelFormatter={(l) => `Year ${l}`}
                />
                <Line type="monotone" dataKey="dieselCost" stroke="#ef4444" name="Diesel Gen Cost" strokeWidth={2} />
                <Line type="monotone" dataKey="solarCostLithium" stroke="#005d42" name="Solar (Lithium)" strokeWidth={3} />
                <Line type="monotone" dataKey="gridCost" stroke="#3b82f6" name="NEPA National Grid" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-medium">
            <div className="p-3 bg-red-50 border border-red-100 rounded-lg text-red-800">
              <span className="block text-[10px] uppercase font-mono">15-Year Grid Spend</span>
              <p className="text-lg font-bold font-display">N {financialData[14]?.gridCost.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg text-emerald-800">
              <span className="block text-[10px] uppercase font-mono">15-Year Solar Investment</span>
              <p className="text-lg font-bold font-display">N {financialData[14]?.solarCostLithium.toLocaleString()}</p>
            </div>
            <div className="p-3 bg-slate-50 border border-slate-100 rounded-lg text-brand-dark">
              <span className="block text-[10px] uppercase font-mono">Estimated Payback Period</span>
              <p className="text-lg font-bold font-display">8.2 — 11.1 Years</p>
            </div>
          </div>
        </div>

        {/* PAGE 7: PROJECT COST COMPARISON TABLE */}
        <div className="space-y-6" id="page-costs">
          <div className="border-l-4 border-brand-green pl-4">
            <h2 className="font-display font-bold text-2xl text-brand-dark">Project Cost Range</h2>
            <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">Pricing model estimation table</p>
          </div>

          <div className="overflow-x-auto rounded-xl border border-gray-100 shadow-xs bg-white">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-brand-green text-white font-display">
                  <th className="p-3">Parameter Spec</th>
                  <th className="p-3">Lead-Acid Battery System</th>
                  <th className="p-3">Lithium-ion Battery System</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 font-mono">
                <tr>
                  <td className="p-3 font-semibold text-brand-dark">Indicative Cost</td>
                  <td className="p-3 text-brand-green font-bold">N {calculations.systemCostLeadAcid?.toLocaleString()}</td>
                  <td className="p-3 text-brand-green font-bold">N {calculations.systemCostLithium?.toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="p-3">Estimated Lifespan</td>
                  <td className="p-3">3 - 5 Years</td>
                  <td className="p-3 font-semibold">10 - 15 Years</td>
                </tr>
                <tr>
                  <td className="p-3">Annual Grid Savings</td>
                  <td className="p-3">N {Math.round((calculations.totalDailyWh / 1000) * 365 * tariffRate).toLocaleString()}</td>
                  <td className="p-3">N {Math.round((calculations.totalDailyWh / 1000) * 365 * tariffRate).toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="p-3">Monthly Savings</td>
                  <td className="p-3">N {Math.round(((calculations.totalDailyWh / 1000) * 365 * tariffRate) / 12).toLocaleString()}</td>
                  <td className="p-3">N {Math.round(((calculations.totalDailyWh / 1000) * 365 * tariffRate) / 12).toLocaleString()}</td>
                </tr>
                <tr>
                  <td className="p-3 font-semibold">Payback Period</td>
                  <td className="p-3">8.2 Years</td>
                  <td className="p-3">11.1 Years</td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="bg-amber-50 border border-amber-200/50 p-4 rounded-xl text-xs text-amber-900 flex items-start gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Important Notice:</p>
              <p className="text-amber-800">
                These estimates are indicative based on direct wholesale material cost formulas. Actual pricing depends on active local installer bids, logistics, and specific hardware specifications submitted during the bidding stage.
              </p>
            </div>
          </div>
        </div>

        {/* PAGE 8: ASSUMPTIONS, WARRANTY & DISCLAIMER */}
        <div className="space-y-6 border-t border-gray-200 pt-10" id="page-disclaimer">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-xs leading-relaxed text-gray-500">
            <div className="space-y-3">
              <h4 className="font-display font-bold text-sm text-brand-dark">Key Sizing Assumptions</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>Irradiance based on historical Peak Sun Hours (PSH) for {audit.state} State.</li>
                <li>Grid supply hours set to exactly {audit.gridHours} hrs per day/night.</li>
                <li>Battery Depth of Discharge (DoD) calibrated at 80% limit.</li>
                <li>Inverter Power Factor fixed at 0.6 standard sizing reference.</li>
                <li>Projected grid inflation rate: 10% annually.</li>
                <li>Diesel escalation: 12% annually.</li>
              </ul>
            </div>
            <div className="space-y-3">
              <h4 className="font-display font-bold text-sm text-brand-dark">Project Warranty Terms</h4>
              <ul className="list-disc list-inside space-y-1">
                <li>Inverter performance guaranteed for 5 years manufacturer warranty.</li>
                <li>Solar panels output guaranteed for 25-30 years linear degradation.</li>
                <li>Batteries covered under 2 to 10 years depending on selected technology.</li>
                <li>Installation workmanship verified by PowerRing quality auditors.</li>
              </ul>
            </div>
          </div>

          <div className="bg-slate-100 p-4 rounded-xl text-[10px] text-gray-400 space-y-1 mt-6">
            <p className="font-semibold text-gray-600">DISCLAIMER & LIMITATION OF LIABILITY:</p>
            <p>
              This Energy Audit Book is generated automatically based on user-supplied data profiles. Actual electrical load profiles, weather variation, local shadow obstructions, and battery discharge rates can significantly affect actual physical solar performance. PowerRing makes no direct generation guarantees without on-site engineer verification.
            </p>
          </div>

          {/* Footer branding */}
          <div className="flex justify-between items-center text-[10px] text-gray-400 font-mono pt-6 border-t border-gray-100">
            <span>Powered by PowerRing Platform Ltd</span>
            <span>Enugu • Lagos • Abuja</span>
            <span>www.powerring.ng</span>
          </div>
        </div>

      </div>
    </div>
  );
}
