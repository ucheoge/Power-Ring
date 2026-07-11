import React, { useState, useEffect } from "react";
import { 
  Sun, Zap, MapPin, Compass, ShieldCheck, ChevronRight, Plus, Trash2, 
  HelpCircle, CreditCard, Building, CheckCircle2, ChevronDown, 
  Settings, Users, Briefcase, FileText, ArrowRight, UserPlus, 
  Eye, ToggleLeft, ToggleRight, MessageSquare, Phone, RefreshCw, Star, ArrowLeftRight, Check, X, ShieldAlert, Award
} from "lucide-react";
import { 
  Appliance, EnergyAudit, QuoteBid, Installer, FinancePartner, 
  FinanceRequest, Project, AdminSettings, PropertyCategory, PropertyType, RoofType, TariffBand 
} from "./types";
import { 
  NIGERIAN_STATES, TARIFF_BAND_RATES, DEFAULT_APPLIANCES, 
  DEFAULT_ADMIN_SETTINGS, SEEDED_INSTALLERS, SEEDED_FINANCE_PARTNERS, 
  SEEDED_AUDIT, SEEDED_QUOTE_BID 
} from "./data";
import { calculateSizing } from "./utils/calculations";
import MapPicker from "./components/MapPicker";
import EnergyAuditBookView from "./components/EnergyAuditBookView";
import ProjectBookView from "./components/ProjectBookView";
import FinanceCalculator from "./components/FinanceCalculator";
import WhatsAppSimulator from "./components/WhatsAppSimulator";

export default function App() {
  // Navigation & Role states
  const [currentRole, setCurrentRole] = useState<"client" | "installer" | "admin" | "finance" | "whatsapp">("client");
  const [activeTab, setActiveTab] = useState<"home" | "audit" | "results" | "marketplace" | "projects" | "installer-leads" | "installer-projects" | "installer-audit" | "admin-overview" | "admin-installers" | "admin-finance" | "finance-board">("home");
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showWhatsAppDrawer, setShowWhatsAppDrawer] = useState(false);

  // Core Persistence States
  const [audits, setAudits] = useState<EnergyAudit[]>([SEEDED_AUDIT]);
  const [quotes, setQuotes] = useState<QuoteBid[]>([SEEDED_QUOTE_BID]);
  const [installers, setInstallers] = useState<Installer[]>(SEEDED_INSTALLERS);
  const [financePartners, setFinancePartners] = useState<FinancePartner[]>(SEEDED_FINANCE_PARTNERS);
  const [financeRequests, setFinanceRequests] = useState<FinanceRequest[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [adminSettings, setAdminSettings] = useState<AdminSettings>(DEFAULT_ADMIN_SETTINGS);

  // Active Client Audit Form state
  const [auditForm, setAuditForm] = useState<Partial<EnergyAudit>>({
    id: "PRQ-NEW",
    createdAt: new Date().toISOString(),
    clientName: "",
    clientPhone: "",
    clientEmail: "",
    propertyCategory: "Home",
    propertyType: "Duplex",
    state: "Enugu",
    address: "",
    gpsCoords: { lat: 6.4474, lng: 7.5023 },
    tariffBand: "Band B",
    gridHours: 4,
    appliances: JSON.parse(JSON.stringify(DEFAULT_APPLIANCES)),
    selectedRoofType: "Corrugated Iron Sheet",
    selectedLoadProfile: "optimal",
    connectionPhase: "Single Phase",
    monthlyNepaBill: 25000,
    genCapacityKVA: 3.5,
    dailyGenHours: 2,
    weeklyFuelSpend: 15000,
    roofOrientation: "South",
    shadingFactor: "None",
    currentPowerSource: "Grid + Gen",
    status: "draft"
  });

  // Flow Wizard Steps
  // Steps: 1: Property Type, 2: Location & Irradiance, 3: Energy Load Audit, 4: Sizing Recommendation Results, 5: Marketplace Bid Board
  const [wizardStep, setWizardStep] = useState<number>(1);

  // Active user logins / identity
  const [loggedInstaller, setLoggedInstaller] = useState<Installer | null>(null);
  const [loggedFinancePartner, setLoggedFinancePartner] = useState<FinancePartner | null>(null);

  // Installer register form
  const [instRegister, setInstRegister] = useState({
    name: "",
    companyName: "",
    phone: "",
    email: "",
    location: "Enugu"
  });

  // Custom load adder
  const [customLoad, setCustomLoad] = useState({
    name: "",
    watts: 100,
    surge: 150,
    category: "Lighting" as any,
    hrs: 12
  });

  // Dynamic calculations for the active wizard audit form
  const currentSizing = calculateSizing(
    auditForm.appliances || [],
    NIGERIAN_STATES.find(s => s.name === auditForm.state)?.psh || 5.2,
    auditForm.gridHours || 4,
    auditForm.selectedRoofType || "Corrugated Iron Sheet",
    auditForm.selectedLoadProfile || "optimal",
    adminSettings
  );

  // Submit/Publish Quote to Marketplace
  const handlePublishProject = (clientData: { name: string; phone: string; email: string }) => {
    const newAuditId = "PRQ-" + Math.floor(1000 + Math.random() * 9000);
    const completedAudit: EnergyAudit = {
      ...auditForm,
      id: newAuditId,
      createdAt: new Date().toISOString(),
      clientName: clientData.name,
      clientPhone: clientData.phone,
      clientEmail: clientData.email,
      status: "published",
      // Capture sizing metrics
      peakLoadW: currentSizing.peakLoadW,
      totalDailyWh: currentSizing.totalDailyWh,
      totalBackupWh: currentSizing.totalBackupWh,
      requiredBatteryKWh: currentSizing.requiredBatteryKWh,
      requiredSolarKWp: currentSizing.requiredSolarKWp,
      requiredInverterKVA: currentSizing.requiredInverterKVA,
      panelCount: currentSizing.panelCount
    } as EnergyAudit;

    setAudits(prev => [completedAudit, ...prev]);
    // Sync to state form for result viewer
    setAuditForm(completedAudit);
    setWizardStep(4);
    setActiveTab("results");
    
    // Auto simulate SMS/WhatsApp dispatch
    triggerNotification("installer", `New project broadcast in ${completedAudit.state}! Sizing requirement: ${completedAudit.requiredSolarKWp}kWp Panels`);
  };

  // Helper to trigger simulated pop-up notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const triggerNotification = (role: "client" | "installer" | "admin" | "finance", message: string) => {
    setToastMessage(`[NOTIFICATION] ${role.toUpperCase()}: ${message}`);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Invite custom installer code
  const [inviteCode, setInviteCode] = useState("");
  const handleInviteInstaller = (auditId: string) => {
    const targetInst = installers.find(inst => inst.code === inviteCode);
    if (!targetInst) {
      alert("Invalid Installer Code. Please verify Member ID (e.g. PR-6023).");
      return;
    }
    setAudits(prev => prev.map(aud => aud.id === auditId ? { ...aud, invitedInstallerCode: inviteCode } : aud));
    setInviteCode("");
    triggerNotification("installer", `${targetInst.name} invited personally to submit bid quote on project ${auditId}!`);
  };

  // Installer custom bid submissions
  const [bidItems, setBidItems] = useState<Array<{ desc: string; qty: number; unitCost: number }>>([]);
  const [bidForm, setBidForm] = useState({
    inverterSpecs: "5.5kVA Hybrid Inverter (5 years warranty)",
    batterySpecs: "10KWh Lithium-ion Battery Bank",
    solarSpecs: "500W Monocrystalline PV Panels",
    panelQty: 15,
    batteryQty: 4,
    batteryKWh: 19.2,
    solarKWp: 7.5,
    profFee: 250000,
    logistics: 80000,
    other: 50000,
    discount: 50000
  });

  const handleOpenBidForm = (lead: EnergyAudit) => {
    // Populate defaults based on recommendations
    setBidForm({
      inverterSpecs: `${lead.requiredInverterKVA}kVA Pure Sine Hybrid Inverter (5 years warranty)`,
      batterySpecs: `${lead.requiredBatteryKWh}kWh Premium Energy Storage Battery Bank`,
      solarSpecs: "500W Monocrystalline PV Panels (25 years performance warranty)",
      panelQty: lead.panelCount,
      batteryQty: 4,
      batteryKWh: lead.requiredBatteryKWh,
      solarKWp: lead.requiredSolarKWp,
      profFee: 300000,
      logistics: 100000,
      other: 50000,
      discount: 100000
    });

    // Populate pre-filled list of itemizations
    setBidItems([
      { desc: `${lead.requiredInverterKVA}kVA Hybrid Inverter`, qty: 1, unitCost: 450000 },
      { desc: `${lead.requiredBatteryKWh}kWh Battery Bank`, qty: 1, unitCost: 1200000 },
      { desc: "500W Solar Panels", qty: lead.panelCount, unitCost: 165100 },
      { desc: "Solar mounting rails, cables & accessories kit", qty: 1, unitCost: 250000 },
      { desc: "Logistics and on-site deployment", qty: 1, unitCost: 100000 }
    ]);
  };

  const handleAddBidItem = () => {
    setBidItems(prev => [...prev, { desc: "New Item description", qty: 1, unitCost: 50000 }]);
  };

  const handleSubmitBid = (auditId: string) => {
    const lead = audits.find(a => a.id === auditId);
    if (!lead) return;

    // Sizing protection - installers cannot submit sizes below minimum recommended kWp/kWh!
    if (bidForm.solarKWp < lead.requiredSolarKWp) {
      alert(`Technical Sizing Rejection: Solar capacity submitted (${bidForm.solarKWp} kWp) is below the minimum engineering recommendation (${lead.requiredSolarKWp} kWp) required to support user's safe load.`);
      return;
    }
    if (bidForm.batteryKWh < lead.requiredBatteryKWh) {
      alert(`Technical Sizing Rejection: Battery storage capacity submitted (${bidForm.batteryKWh} kWh) is below the minimum backup calculation (${lead.requiredBatteryKWh} kWh).`);
      return;
    }

    const itemizedTotal = bidItems.reduce((acc, it) => acc + (it.qty * it.unitCost), 0) + bidForm.profFee + bidForm.logistics + bidForm.other;
    const finalVal = itemizedTotal - bidForm.discount;

    const newQuote: QuoteBid = {
      id: "QB-" + Math.floor(1000 + Math.random() * 9000),
      auditId,
      installerId: loggedInstaller?.id || "inst_1",
      installerName: loggedInstaller?.companyName || "Greenage Technologies Ltd",
      installerCode: loggedInstaller?.code || "PR-6023",
      installerRating: loggedInstaller?.rating || 4.9,
      createdAt: new Date().toISOString(),
      inverterSpecs: bidForm.inverterSpecs,
      batterySpecs: bidForm.batterySpecs,
      solarSpecs: bidForm.solarSpecs,
      panelQty: bidForm.panelQty,
      batteryQty: bidForm.batteryQty,
      items: bidItems.map(it => ({ description: it.desc, qty: it.qty, unitCost: it.unitCost, total: it.qty * it.unitCost })),
      professionalFee: bidForm.profFee,
      logisticsFee: bidForm.logistics,
      otherFees: bidForm.other,
      originalTotal: itemizedTotal,
      discount: bidForm.discount,
      finalTotal: finalVal,
      status: "pending"
    };

    setQuotes(prev => [newQuote, ...prev]);
    triggerNotification("client", `Congratulations! A new bid invoice has been submitted by ${newQuote.installerName} for NGN ${finalVal.toLocaleString()}!`);
    alert("Quote submitted successfully to user's dashboard!");
    setActiveTab("installer-leads");
  };

  // Client Quote Selection & Checkout to Financing
  const [selectedBidId, setSelectedBidId] = useState<string>("");
  const activeSelectedQuote = quotes.find(q => q.id === selectedBidId);

  const handleSelectQuote = (quoteId: string) => {
    setSelectedBidId(quoteId);
    // Move client audit status to select state
    setQuotes(prev => prev.map(q => q.id === quoteId ? { ...q, status: "selected" } : q.auditId === activeSelectedQuote?.auditId ? { ...q, status: "declined" } : q));
  };

  const handleDeclineQuote = (quoteId: string) => {
    setQuotes(prev => prev.map(q => q.id === quoteId ? { ...q, status: "declined" } : q));
    alert("Quote bid declined. Space freed for alternative installers' bids.");
  };

  // Financing checkout triggers
  const handleCheckoutSelfFinance = () => {
    if (!activeSelectedQuote) return;
    const audit = audits.find(a => a.id === activeSelectedQuote.auditId);
    if (!audit) return;

    // Transition directly to project creation
    const newProject: Project = {
      id: "PRJ-" + Math.floor(1000 + Math.random() * 9000),
      auditId: audit.id,
      quoteId: activeSelectedQuote.id,
      installerId: activeSelectedQuote.installerId,
      clientName: audit.clientName,
      clientPhone: audit.clientPhone,
      installerName: activeSelectedQuote.installerName,
      systemSummary: `${activeSelectedQuote.panelQty * 0.5}kWp Panels / ${activeSelectedQuote.batteryQty * 4.8}kWh Storage`,
      state: audit.state,
      paymentType: "self",
      totalAmount: activeSelectedQuote.finalTotal,
      amountPaid: activeSelectedQuote.finalTotal, // Full outright paid
      status: "active",
      createdAt: new Date().toISOString(),
      tasks: [
        { id: "task_1", title: "Site Inspection & Shading Audit", status: "completed", images: ["https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=200&q=80"] },
        { id: "task_2", title: "Material Sourcing & Delivery Ledger", status: "pending", images: [] },
        { id: "task_3", title: "Rooftop Solar Mounting Completed", status: "pending", images: [] },
        { id: "task_4", title: "Inverter Mounting & AC DB Connections", status: "pending", images: [] },
        { id: "task_5", title: "Lithium Battery Sizing & Safety Calibration", status: "pending", images: [] },
        { id: "task_6", title: "Tested QA Checklist & Official Commissioning", status: "pending", images: [] }
      ]
    };

    setProjects(prev => [newProject, ...prev]);
    setAudits(prev => prev.map(a => a.id === audit.id ? { ...a, status: "active", assignedInstallerId: activeSelectedQuote.installerId, acceptedQuoteId: activeSelectedQuote.id } : a));
    triggerNotification("admin", `Project PAID Outright! Project ${newProject.id} launched! Active tracker triggered.`);
    alert(`Payment successful! Your order has transitioned to an active project. Let's head over to the project tracking tab.`);
    setActiveTab("projects");
  };

  const handleCheckoutApplyFinance = (partner: FinancePartner, tenureMonths: number, depositPaid: number, loanAmount: number, monthlyRepay: number) => {
    if (!activeSelectedQuote) return;
    const audit = audits.find(a => a.id === activeSelectedQuote.auditId);
    if (!audit) return;

    const newReq: FinanceRequest = {
      id: "FRQ-" + Math.floor(1000 + Math.random() * 9000),
      auditId: audit.id,
      quoteId: activeSelectedQuote.id,
      clientName: audit.clientName,
      clientPhone: audit.clientPhone,
      financePartnerId: partner.id,
      financePartnerName: partner.name,
      totalAmount: activeSelectedQuote.finalTotal,
      depositPaid,
      loanAmount,
      tenureMonths,
      monthlyRepayment: monthlyRepay,
      status: "pending",
      createdAt: new Date().toISOString()
    };

    setFinanceRequests(prev => [newReq, ...prev]);
    triggerNotification("finance", `New credit loan requested of NGN ${loanAmount.toLocaleString()} to finance project ${audit.id}!`);
    alert(`Financing application lodged with ${partner.name}! Track progress under your credit approvals terminal.`);
  };

  // Installer Active Projects Evidence upload
  const [evidencePhoto, setEvidencePhoto] = useState("");
  const handleUpdateProjectStage = (projectId: string, taskId: string, photo64?: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        tasks: p.tasks.map(t => {
          if (t.id !== taskId) return t;
          const updatedImgs = photo64 ? [...t.images, photo64] : t.images;
          return {
            ...t,
            status: "completed",
            images: updatedImgs,
            updatedAt: new Date().toISOString()
          };
        })
      };
    }));

    triggerNotification("client", `Your installer uploaded new physical on-site photographic evidence for stage complete! Check project book.`);
  };

  // Admin approvals & triggers
  const handleApproveInstaller = (installerId: string) => {
    setInstallers(prev => prev.map(i => i.id === installerId ? { ...i, status: "active", code: i.code || "PR-" + Math.floor(1000 + Math.random() * 9000) } : i));
  };

  const handleAddInstaller = (name: string, comp: string, state: string) => {
    const newInst: Installer = {
      id: "inst_" + Date.now(),
      name,
      companyName: comp,
      code: "PR-" + Math.floor(1000 + Math.random() * 9000),
      phone: "+234" + Math.floor(8000000000 + Math.random() * 1000000000),
      email: `${name.toLowerCase().replace(" ", "")}@solar.ng`,
      locations: [state],
      status: "active",
      rating: 5.0,
      strikes: 0
    };
    setInstallers(prev => [...prev, newInst]);
    alert(`Installer ${comp} added successfully! Approved State: ${state}`);
  };

  // Installer custom lead audit creation
  const handleInstallerAuditCreate = (customerName: string, phone: string, address: string) => {
    const newAuditId = "PRQ-INST-" + Math.floor(1000 + Math.random() * 9000);
    const instAudit: EnergyAudit = {
      ...auditForm,
      id: newAuditId,
      createdAt: new Date().toISOString(),
      clientName: customerName,
      clientPhone: phone,
      address,
      status: "draft",
      peakLoadW: currentSizing.peakLoadW,
      totalDailyWh: currentSizing.totalDailyWh,
      totalBackupWh: currentSizing.totalBackupWh,
      requiredBatteryKWh: currentSizing.requiredBatteryKWh,
      requiredSolarKWp: currentSizing.requiredSolarKWp,
      requiredInverterKVA: currentSizing.requiredInverterKVA,
      panelCount: currentSizing.panelCount
    } as EnergyAudit;

    setAudits(prev => [instAudit, ...prev]);
    alert(`Installer Mode Audit created for customer ${customerName}! Let's submit a bid specifically for them.`);
    // Transition to bidding directly
    handleOpenBidForm(instAudit);
    setActiveTab("installer-leads");
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-cream relative overflow-x-hidden selection:bg-brand-green selection:text-white" id="main-root-view">
      
      {/* Toast Alert Simulation */}
      {toastMessage && (
        <div className="fixed bottom-4 left-4 z-50 max-w-sm bg-brand-dark border-l-4 border-brand-green text-brand-cream px-4 py-3.5 rounded-xl shadow-2xl flex items-start gap-2 animate-bounce" id="platform-sms-toast">
          <ShieldAlert className="w-5 h-5 text-brand-green shrink-0 mt-0.5" />
          <div className="text-xs">
            <span className="font-bold block uppercase tracking-wider text-[10px] text-brand-green">SIMULATED SMS / WA NOTIFICATION</span>
            <p className="opacity-90">{toastMessage}</p>
          </div>
        </div>
      )}

      {/* Global Role Switcher Bar */}
      <div className="bg-brand-dark text-white text-xs px-4 py-2 border-b border-brand-green/20 relative z-30 flex flex-wrap justify-between items-center gap-3" id="global-role-bar">
        <div className="flex items-center gap-2">
          <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></span>
          <span className="font-mono text-gray-400">Environment Sandbox • Role Switcher:</span>
        </div>
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            onClick={() => { setCurrentRole("client"); setActiveTab("home"); }}
            className={`px-3 py-1 rounded-md transition-all font-medium ${currentRole === "client" ? "bg-brand-green text-white font-bold" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
          >
            👨‍💻 Client Mode
          </button>
          <button
            onClick={() => { setCurrentRole("installer"); setLoggedInstaller(installers[0]); setActiveTab("installer-leads"); }}
            className={`px-3 py-1 rounded-md transition-all font-medium ${currentRole === "installer" ? "bg-brand-green text-white font-bold" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
          >
            👷 Installer Mode
          </button>
          <button
            onClick={() => { setCurrentRole("finance"); setLoggedFinancePartner(financePartners[0]); setActiveTab("finance-board"); }}
            className={`px-3 py-1 rounded-md transition-all font-medium ${currentRole === "finance" ? "bg-brand-green text-white font-bold" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
          >
            🏦 Finance Partner
          </button>
          <button
            onClick={() => { setCurrentRole("admin"); setActiveTab("admin-overview"); }}
            className={`px-3 py-1 rounded-md transition-all font-medium ${currentRole === "admin" ? "bg-brand-green text-white font-bold" : "text-gray-300 hover:text-white hover:bg-white/5"}`}
          >
            ⚙️ Platform Admin
          </button>
          <button
            onClick={() => { setCurrentRole("whatsapp"); }}
            className={`px-3 py-1 bg-[#128c7e] text-white hover:bg-[#075e54] rounded-md transition-all font-bold flex items-center gap-1`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            WhatsApp Bot
          </button>
        </div>
      </div>

      {/* Main Header */}
      <header className="bg-white border-b border-brand-green/5 py-4 px-6 md:px-12 relative z-20 flex justify-between items-center" id="main-header">
        <div className="flex items-center gap-2">
          {/* Circular overlapping loops logo matching PNG description */}
          <div className="w-9 h-9 rounded-full bg-brand-green flex items-center justify-center text-white shadow-md cursor-pointer hover:rotate-90 transition-transform duration-500">
            <svg viewBox="0 0 100 100" className="w-6 h-6" fill="none" stroke="currentColor" strokeWidth="12">
              <circle cx="50" cy="50" r="30" strokeDasharray="140 40" strokeLinecap="round" />
              <circle cx="50" cy="50" r="18" strokeDasharray="80 20" strokeLinecap="round" />
            </svg>
          </div>
          <span className="font-display font-extrabold text-xl tracking-tight text-brand-green">PowerRing</span>
        </div>

        {/* Dynamic Nav Tabs based on active role */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          {currentRole === "client" && (
            <>
              <button onClick={() => setActiveTab("home")} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "home" ? "text-brand-green font-bold" : "text-gray-500"}`}>Home</button>
              <button onClick={() => { setActiveTab("audit"); setWizardStep(1); }} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "audit" ? "text-brand-green font-bold" : "text-gray-500"}`}>Launch Solar Audit</button>
              {audits.some(a => a.status === "published") && (
                <button onClick={() => setActiveTab("marketplace")} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "marketplace" ? "text-brand-green font-bold" : "text-gray-500"}`}>Bids Marketplace</button>
              )}
              <button onClick={() => setActiveTab("projects")} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "projects" ? "text-brand-green font-bold" : "text-gray-500"}`}>Track Project</button>
            </>
          )}

          {currentRole === "installer" && (
            <>
              <button onClick={() => setActiveTab("installer-leads")} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "installer-leads" ? "text-brand-green font-bold" : "text-gray-500"}`}>Leads Market</button>
              <button onClick={() => setActiveTab("installer-projects")} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "installer-projects" ? "text-brand-green font-bold" : "text-gray-500"}`}>Assigned Project Tracker</button>
              <button onClick={() => setActiveTab("installer-audit")} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "installer-audit" ? "text-brand-green font-bold" : "text-gray-500"}`}>Create Custom Sizing</button>
            </>
          )}

          {currentRole === "admin" && (
            <>
              <button onClick={() => setActiveTab("admin-overview")} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "admin-overview" ? "text-brand-green font-bold" : "text-gray-500"}`}>Admin Terminal</button>
              <button onClick={() => setActiveTab("admin-installers")} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "admin-installers" ? "text-brand-green font-bold" : "text-gray-500"}`}>Installer Verification</button>
              <button onClick={() => setActiveTab("admin-finance")} className={`hover:text-brand-green transition-colors cursor-pointer ${activeTab === "admin-finance" ? "text-brand-green font-bold" : "text-gray-500"}`}>Loans & Credit board</button>
            </>
          )}

          {currentRole === "finance" && (
            <button onClick={() => setActiveTab("finance-board")} className="text-brand-green font-bold">Credit Board Overview</button>
          )}
        </nav>

        {/* Call to action header triggers */}
        <div className="flex items-center gap-3">
          {currentRole === "client" && (
            <button
              onClick={() => { setActiveTab("audit"); setWizardStep(1); }}
              className="px-4 py-2 bg-brand-green hover:bg-brand-green-hover text-white rounded-xl text-xs font-bold transition-all shadow-sm cursor-pointer"
            >
              Start Free Audit
            </button>
          )}
          {currentRole === "installer" && (
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping"></span>
              <span className="text-[11px] font-bold text-gray-600 bg-brand-green-pale px-2.5 py-1 rounded-full uppercase">
                Active Member: {loggedInstaller?.code}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* ----------------- CORE INTERACTIVE SCREEN ROUTER ----------------- */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-8 space-y-12">

        {/* ROLE 1: WHATSAPP BOT INTERFACE FULL SCREEN INTEGRATION */}
        {currentRole === "whatsapp" && (
          <div className="max-w-md mx-auto py-4 flex flex-col items-center">
            <h2 className="font-display text-lg font-bold text-brand-dark mb-2 text-center flex items-center gap-2 justify-center">
              <MessageSquare className="w-5 h-5 text-emerald-600" />
              PowerRing WhatsApp Core Service
            </h2>
            <p className="text-xs text-gray-500 mb-6 text-center max-w-sm">
              Connect to PowerRing chatbot directly inside WhatsApp. Simulated using client phone number <strong>+447771076819</strong>. Initiates audits, manages installer bidding, and tracks milestones live on WhatsApp!
            </p>
            <WhatsAppSimulator
              currentAudit={audits[0]}
              submittedQuotes={quotes}
              activeProject={projects[0]}
              onAuditStart={() => {
                const newAud = { ...auditForm, id: "PRQ-WA-AUTO", status: "published" } as EnergyAudit;
                setAudits(prev => [newAud, ...prev]);
              }}
              onAuditUpdate={(updates) => {
                setAudits(prev => prev.map((a, i) => i === 0 ? { ...a, ...updates } : a));
              }}
              onQuoteSelect={(qid) => handleSelectQuote(qid)}
            />
          </div>
        )}

        {/* ROLE 2: CLIENT PATHWAYS */}
        {currentRole === "client" && (
          <>
            {/* TAB: CLIENT LANDING HOME PAGE (REONIC/TESLA STYLE) */}
            {activeTab === "home" && (
              <div className="space-y-16 fade-in" id="landing-home-page">
                {/* Hero section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                  <div className="space-y-6">
                    <span className="inline-block text-xs font-bold text-brand-green bg-brand-green-pale px-3.5 py-1.5 rounded-full uppercase tracking-widest font-mono">
                      Nigeria's Solar Operating System
                    </span>
                    <h1 className="font-display font-extrabold text-4xl md:text-5xl lg:text-6xl text-brand-dark tracking-tight leading-none">
                      Power anywhere with the Sun.
                    </h1>
                    <p className="font-display text-lg text-gray-500 max-w-lg leading-relaxed">
                      PowerRing is an advanced, engineering-grade solar sizing platform and competitive bidding marketplace. Design your energy story, audit your load registers, and receive transparent installation quotes within minutes.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={() => { setActiveTab("audit"); setWizardStep(1); }}
                        className="px-6 py-3.5 bg-brand-green hover:bg-brand-green-hover text-white font-bold rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                        id="hero-launch-audit"
                      >
                        Launch Instant Solar Audit
                        <ChevronRight className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (audits.some(a => a.status === "published")) {
                            setActiveTab("marketplace");
                          } else {
                            alert("You have no active published quotes yet. Create an Energy Audit first!");
                          }
                        }}
                        className="px-6 py-3.5 bg-white text-brand-dark border border-gray-200 font-bold rounded-xl text-sm hover:border-brand-green/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                        id="hero-track-quotes"
                      >
                        Track Your Solar Quotes
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="border-t border-gray-100 pt-6">
                      <p className="text-xs text-gray-400 font-mono italic">"Energy for the ambitious." — Powering home and business growth across all 36 Nigerian States.</p>
                    </div>
                  </div>

                  {/* Stunning illustration/image mockup representing premium solar houses */}
                  <div className="relative h-[400px] rounded-3xl bg-brand-dark overflow-hidden shadow-2xl border-4 border-white">
                    {/* Render high-fidelity premium background design of a modern high-end house powered by sun */}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent z-10"></div>
                    <img
                      src="https://images.unsplash.com/photo-1509391366360-2e959784a276?w=600&q=80"
                      alt="Modern Solar Architecture"
                      className="w-full h-full object-cover opacity-85 hover:scale-105 transition-transform duration-700"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute bottom-6 left-6 z-20 space-y-1 text-white">
                      <span className="text-[10px] uppercase tracking-widest bg-brand-green text-white px-2 py-0.5 rounded font-bold font-mono">Lagos Flagship Model</span>
                      <h4 className="font-display font-bold text-lg">Double Storey Premium Duplex</h4>
                      <p className="text-xs text-gray-300">Commissioned with 15kWp Panels & 30kWh Smart Energy Wall</p>
                    </div>
                  </div>
                </div>

                {/* Return tracker box */}
                <div className="p-6 bg-slate-50 rounded-2xl border border-gray-100 flex flex-col md:flex-row justify-between items-start md:items-center gap-4" id="tracker-invite-box">
                  <div>
                    <h4 className="font-display font-bold text-sm text-brand-dark">Returning client with an active installer bid invitation code?</h4>
                    <p className="text-xs text-gray-500 mt-1">If you have invited an installer via their personal member ID, track or enter code to query customized quote responses.</p>
                  </div>
                  <div className="flex gap-2 w-full md:w-auto">
                    <input 
                      type="text" 
                      placeholder="Enter Quote/Audit code..." 
                      className="px-3 py-2 bg-white border border-gray-200 rounded-xl text-xs max-w-[200px] outline-none"
                    />
                    <button onClick={() => { setActiveTab("marketplace"); }} className="px-4 py-2 bg-brand-green text-white text-xs font-bold rounded-xl cursor-pointer">Track Quote</button>
                  </div>
                </div>

                {/* Bento Grid Showcase of platform benefits */}
                <div className="space-y-6">
                  <h3 className="font-display font-bold text-xl text-center text-brand-dark">Engineered For Grid Independence</h3>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-2">
                      <Sun className="w-8 h-8 text-brand-green" />
                      <h5 className="font-display font-bold text-sm">Solar Audit Book</h5>
                      <p className="text-xs text-gray-500">Live dynamic audits, string configs, hourly demand splits, and savings sheets.</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-2">
                      <Briefcase className="w-8 h-8 text-brand-green" />
                      <h5 className="font-display font-bold text-sm">Bids Marketplace</h5>
                      <p className="text-xs text-gray-500">Uber-like broadcast connects you with prime local installers in your approved region.</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-2">
                      <ShieldCheck className="w-8 h-8 text-brand-green" />
                      <h5 className="font-display font-bold text-sm">Escrow Protection</h5>
                      <p className="text-xs text-gray-500">Your funds are safe with PowerRing. Installers are paid only after photo-evidence sign off.</p>
                    </div>
                    <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-xs space-y-2">
                      <CreditCard className="w-8 h-8 text-brand-green" />
                      <h5 className="font-display font-bold text-sm">Credit Financing</h5>
                      <p className="text-xs text-gray-500">Onboarded banks finance your project with minimum downpayments and flexible tenures.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: CLIENT AUDIT STEP WIZARD FLOW */}
            {activeTab === "audit" && (
              <div className="max-w-3xl mx-auto space-y-8 fade-in" id="solar-audit-wizard">
                {/* Wizard step visual indicators */}
                <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                  {[1, 2, 3, 4].map((step) => (
                    <button
                      key={step}
                      type="button"
                      onClick={() => setWizardStep(step)}
                      className="flex items-center gap-2 cursor-pointer text-left"
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        wizardStep === step 
                          ? "bg-brand-green text-white ring-4 ring-brand-green-pale" 
                          : wizardStep > step 
                          ? "bg-brand-green/20 text-brand-green" 
                          : "bg-gray-100 text-gray-400"
                      }`}>
                        {step}
                      </div>
                      <span className={`text-xs font-semibold hidden md:inline ${
                        wizardStep === step ? "text-brand-green font-bold" : "text-gray-400"
                      }`}>
                        {step === 1 ? "Contact & Property" : step === 2 ? "Location & Site" : step === 3 ? "Grid & Fuel Baseline" : "Load Auditor Register"}
                      </span>
                    </button>
                  ))}
                </div>

                {/* STEP 1: CONTACT DETAILS & PROPERTY STRUCTURE */}
                {wizardStep === 1 && (
                  <div className="bg-white p-6 rounded-2xl border border-brand-green/10 shadow-sm space-y-6 animate-fade-in">
                    <div>
                      <h3 className="font-display font-bold text-lg text-brand-dark flex items-center gap-2">
                        <Users className="w-5 h-5 text-brand-green" />
                        1. Contact & Facility Profile
                      </h3>
                      <p className="text-xs text-gray-500">Provide basic project owner coordinates and electrical phase parameters for correct load calculations.</p>
                    </div>

                    {/* Contact details */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-medium text-gray-500 uppercase block">Project Owner Name:</label>
                        <input
                          type="text"
                          value={auditForm.clientName || ""}
                          onChange={(e) => setAuditForm(prev => ({ ...prev, clientName: e.target.value }))}
                          placeholder="e.g. Mrs. Agatha Nnaji"
                          className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-brand-green"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-medium text-gray-500 uppercase block">Phone Number (Active Whatsapp):</label>
                        <input
                          type="text"
                          value={auditForm.clientPhone || ""}
                          onChange={(e) => setAuditForm(prev => ({ ...prev, clientPhone: e.target.value }))}
                          placeholder="e.g. 08033056465"
                          className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-brand-green"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-medium text-gray-500 uppercase block">Email Address:</label>
                        <input
                          type="email"
                          value={auditForm.clientEmail || ""}
                          onChange={(e) => setAuditForm(prev => ({ ...prev, clientEmail: e.target.value }))}
                          placeholder="e.g. agatha@greenagetech.com"
                          className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-brand-green"
                        />
                      </div>
                    </div>

                    {/* Property Category options */}
                    <div className="space-y-2">
                      <label className="text-[11px] font-medium text-gray-500 uppercase block">Select Property Category:</label>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {["Home", "Business", "Industry"].map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => {
                              setAuditForm(prev => ({ 
                                ...prev, 
                                propertyCategory: cat as PropertyCategory,
                                propertyType: cat === "Home" ? "Duplex" : cat === "Business" ? "Commercial Building" : "Industrial Factory"
                              }));
                            }}
                            className={`p-4 rounded-2xl border-2 text-left transition-all h-24 flex flex-col justify-between cursor-pointer ${
                              auditForm.propertyCategory === cat 
                                ? "border-brand-green bg-brand-green-pale text-brand-green" 
                                : "border-gray-150 bg-white hover:border-gray-300"
                            }`}
                          >
                            <span className="font-bold text-sm block">{cat}</span>
                            <span className="text-[11px] opacity-75">
                              {cat === "Home" ? "Detached, Flats, Duplexes" : cat === "Business" ? "Offices, Malls, Outlets" : "Factories, Processing Mills"}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Property Sub Type selection & Electrical Phase */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-medium text-gray-500 uppercase block">Specific Property Structure Model:</label>
                        <select
                          value={auditForm.propertyType}
                          onChange={(e) => setAuditForm(prev => ({ ...prev, propertyType: e.target.value as PropertyType }))}
                          className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-brand-green"
                        >
                          {auditForm.propertyCategory === "Home" ? (
                            <>
                              <option value="Duplex">Duplex</option>
                              <option value="Detached building">Detached building</option>
                              <option value="Semi-Detached">Semi-Detached</option>
                              <option value="Flat / Apartment">Flat / Apartment</option>
                              <option value="Terrace / Row building">Terrace / Row building</option>
                            </>
                          ) : (
                            <>
                              <option value="Commercial Building">Commercial Office Building</option>
                              <option value="Industrial Factory">Industrial Machine Workshop</option>
                            </>
                          )}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-medium text-gray-500 uppercase block">Connection Phase Type:</label>
                        <div className="grid grid-cols-2 gap-2">
                          {["Single Phase", "Three Phase"].map((ph) => (
                            <button
                              key={ph}
                              type="button"
                              onClick={() => setAuditForm(prev => ({ ...prev, connectionPhase: ph as any }))}
                              className={`p-3 rounded-xl border text-center text-xs transition-all cursor-pointer ${
                                auditForm.connectionPhase === ph 
                                  ? "border-brand-green bg-brand-green-pale text-brand-green font-bold" 
                                  : "border-gray-200 bg-white hover:border-gray-300 text-gray-600"
                              }`}
                            >
                              {ph}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-gray-100">
                      <button
                        onClick={() => {
                          if (!auditForm.clientName || !auditForm.clientPhone) {
                            alert("Please fill in project owner name and active phone number.");
                            return;
                          }
                          setWizardStep(2);
                        }}
                        className="px-5 py-2.5 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Next: Location & Roof Condition
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 2: LOCATION, ROOF & MOUNTING SITE CONDITIONS */}
                {wizardStep === 2 && (
                  <div className="bg-white p-6 rounded-2xl border border-brand-green/10 shadow-sm space-y-6 animate-fade-in">
                    <div>
                      <h3 className="font-display font-bold text-lg text-brand-dark flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-brand-green" />
                        2. Location & Solar Site Conditions
                      </h3>
                      <p className="text-xs text-gray-500">Auto-calculate Peak Sun Hours (PSH) and configure roof tilt/shading factors to maximize solar generation.</p>
                    </div>

                    <div className="space-y-4">
                      {/* State Select */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-medium text-gray-500 uppercase block">Nigerian State Region:</label>
                          <select
                            value={auditForm.state}
                            onChange={(e) => {
                              const selectedStateName = e.target.value;
                              setAuditForm(prev => ({ ...prev, state: selectedStateName }));
                            }}
                            className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-brand-green"
                          >
                            {NIGERIAN_STATES.map(s => (
                              <option key={s.id} value={s.name}>{s.name} ({s.psh} PSH)</option>
                            ))}
                          </select>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-medium text-gray-500 uppercase block">Street Address / Site Landmark:</label>
                          <input
                            type="text"
                            value={auditForm.address || ""}
                            onChange={(e) => setAuditForm(prev => ({ ...prev, address: e.target.value }))}
                            placeholder="Type address (e.g. 15 Enugu Road, Enugu)"
                            className="w-full p-3 bg-slate-50 border border-gray-200 rounded-xl text-xs outline-none focus:border-brand-green"
                          />
                        </div>
                      </div>

                      {/* Map Picker Component */}
                      <MapPicker
                        selectedState={auditForm.state || "Enugu"}
                        onLocationSelect={(stateName, lat, lng) => {
                          setAuditForm(prev => ({
                            ...prev,
                            state: stateName,
                            address: `${stateName} Property Grid, Nigeria`,
                            gpsCoords: { lat, lng }
                          }));
                        }}
                      />

                      {/* Roof Type Selection */}
                      <div className="space-y-2">
                        <label className="text-[11px] font-medium text-gray-500 uppercase block">Roof Mounting Type Structure:</label>
                        <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                          {[
                            "Corrugated Iron Sheet",
                            "Concrete Slab",
                            "Asbestos Sheet",
                            "Clay Tile",
                            "Ground Mount / Car Park Style"
                          ].map((rt) => (
                            <button
                              key={rt}
                              type="button"
                              onClick={() => setAuditForm(prev => ({ ...prev, selectedRoofType: rt as RoofType }))}
                              className={`p-2.5 rounded-xl border text-center text-[11px] transition-all cursor-pointer ${
                                auditForm.selectedRoofType === rt 
                                  ? "border-brand-green bg-brand-green-pale text-brand-green font-bold" 
                                  : "border-gray-200 bg-white hover:border-gray-300 text-gray-600"
                              }`}
                            >
                              {rt === "Ground Mount / Car Park Style" ? "🚙 Carpark (+12%)" : rt.replace(" Sheet", "")}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Roof Orientation & Shading factor */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-medium text-gray-500 uppercase block">Roof Orientation / Tilt Face:</label>
                          <div className="grid grid-cols-4 gap-2">
                            {["South", "North", "East", "West"].map((or) => (
                              <button
                                key={or}
                                type="button"
                                onClick={() => setAuditForm(prev => ({ ...prev, roofOrientation: or as any }))}
                                className={`p-2 rounded-xl border text-center text-xs transition-all cursor-pointer ${
                                  auditForm.roofOrientation === or 
                                    ? "border-brand-green bg-brand-green-pale text-brand-green font-bold" 
                                    : "border-gray-200 bg-white hover:border-gray-300 text-gray-600"
                                }`}
                              >
                                {or} {or === "South" && "⭐"}
                              </button>
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-medium text-gray-500 uppercase block">Obstruction / Shading Factor:</label>
                          <div className="grid grid-cols-3 gap-2">
                            {["None", "Partial", "Heavy"].map((sd) => (
                              <button
                                key={sd}
                                type="button"
                                onClick={() => setAuditForm(prev => ({ ...prev, shadingFactor: sd as any }))}
                                className={`p-2 rounded-xl border text-center text-xs transition-all cursor-pointer ${
                                  auditForm.shadingFactor === sd 
                                    ? "border-brand-green bg-brand-green-pale text-brand-green font-bold" 
                                    : "border-gray-200 bg-white hover:border-gray-300 text-gray-600"
                                }`}
                              >
                                {sd}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-between pt-4 border-t border-gray-100">
                      <button
                        onClick={() => setWizardStep(1)}
                        className="px-4 py-2.5 bg-slate-100 text-gray-600 text-xs font-bold rounded-xl hover:bg-slate-200 cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        onClick={() => setWizardStep(3)}
                        className="px-5 py-2.5 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Next: Current Power Baseline
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 3: UTILITY TARIFF & BASELINE POWER SPENDING */}
                {wizardStep === 3 && (
                  <div className="bg-white p-6 rounded-2xl border border-brand-green/10 shadow-sm space-y-6 animate-fade-in">
                    <div>
                      <h3 className="font-display font-bold text-lg text-brand-dark flex items-center gap-2">
                        <Compass className="w-5 h-5 text-brand-green" />
                        3. Grid Quality, Generator & Monthly Spending Baseline
                      </h3>
                      <p className="text-xs text-gray-500">Provide details on your current utility tariffs, grid stability, and generator costs. We use this to compute your direct solar payback and ROI ledger.</p>
                    </div>

                    <div className="space-y-4">
                      {/* Current Power Setup */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-medium text-gray-500 uppercase block">Current Main Power Source Configuration:</label>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                          {["Grid + Gen", "Grid Only", "Gen Only", "Off-grid/None"].map((ps) => (
                            <button
                              key={ps}
                              type="button"
                              onClick={() => setAuditForm(prev => ({ ...prev, currentPowerSource: ps as any }))}
                              className={`p-3 rounded-xl border text-center text-xs transition-all cursor-pointer ${
                                auditForm.currentPowerSource === ps 
                                  ? "border-brand-green bg-brand-green-pale text-brand-green font-bold" 
                                  : "border-gray-200 bg-white hover:border-gray-300 text-gray-600"
                              }`}
                            >
                              {ps}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Grid utility details */}
                      {auditForm.currentPowerSource !== "Gen Only" && auditForm.currentPowerSource !== "Off-grid/None" && (
                        <div className="p-4 bg-slate-50 rounded-2xl border border-gray-150 space-y-4">
                          <span className="text-[10px] font-mono font-bold text-brand-green uppercase tracking-wider block">Grid (NEPA / DISCO) Parameters</span>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-[11px] font-medium text-gray-500 block">NEPA Tariff Band:</label>
                              <select
                                value={auditForm.tariffBand}
                                onChange={(e) => setAuditForm(prev => ({ ...prev, tariffBand: e.target.value as TariffBand }))}
                                className="w-full p-2 bg-white border border-gray-200 rounded-lg text-xs outline-none focus:border-brand-green"
                              >
                                <option value="Band A">Band A (N 225/kWh • Prime Supply)</option>
                                <option value="Band B">Band B (N 163/kWh)</option>
                                <option value="Band C">Band C (N 120/kWh)</option>
                                <option value="Band D">Band D (N 85/kWh)</option>
                                <option value="Band E">Band E (N 55/kWh)</option>
                              </select>
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[11px] font-medium text-gray-500 block">Average Monthly Electricity Bill (NGN ₦):</label>
                              <input
                                type="number"
                                value={auditForm.monthlyNepaBill || ""}
                                onChange={(e) => setAuditForm(prev => ({ ...prev, monthlyNepaBill: parseInt(e.target.value) || 0 }))}
                                placeholder="e.g. 25000"
                                className="w-full p-2 bg-white border border-gray-200 rounded-lg text-xs outline-none focus:border-brand-green font-mono font-semibold text-brand-green"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-500 font-mono text-[10px]">Actual National Grid Supply Hours/Day:</span>
                              <span className="font-bold text-brand-green font-mono">{auditForm.gridHours} Hours</span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="24"
                              value={auditForm.gridHours}
                              onChange={(e) => setAuditForm(prev => ({ ...prev, gridHours: parseInt(e.target.value) }))}
                              className="w-full accent-brand-green h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                              <span>0h (Permanent Blackout)</span>
                              <span>12h (Intermittent standby)</span>
                              <span>24h (Constant grid)</span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Generator Details */}
                      {auditForm.currentPowerSource !== "Grid Only" && auditForm.currentPowerSource !== "Off-grid/None" && (
                        <div className="p-4 bg-slate-50 rounded-2xl border border-gray-150 space-y-4">
                          <span className="text-[10px] font-mono font-bold text-brand-green uppercase tracking-wider block">Backup Diesel/Petrol Generator Parameters</span>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                              <label className="text-[11px] font-medium text-gray-500 block">Generator Engine Size (kVA):</label>
                              <input
                                type="number"
                                step="0.5"
                                value={auditForm.genCapacityKVA || ""}
                                onChange={(e) => setAuditForm(prev => ({ ...prev, genCapacityKVA: parseFloat(e.target.value) || 0 }))}
                                placeholder="e.g. 3.5 kVA / 5 kVA"
                                className="w-full p-2 bg-white border border-gray-200 rounded-lg text-xs outline-none focus:border-brand-green font-mono"
                              />
                            </div>

                            <div className="space-y-1.5">
                              <label className="text-[11px] font-medium text-gray-500 block">Weekly Fuel Spend (Petrol/Diesel in NGN ₦):</label>
                              <input
                                type="number"
                                value={auditForm.weeklyFuelSpend || ""}
                                onChange={(e) => setAuditForm(prev => ({ ...prev, weeklyFuelSpend: parseInt(e.target.value) || 0 }))}
                                placeholder="e.g. 15000"
                                className="w-full p-2 bg-white border border-gray-200 rounded-lg text-xs outline-none focus:border-brand-green font-mono font-semibold text-red-500"
                              />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <div className="flex justify-between text-xs">
                              <span className="text-gray-500 font-mono text-[10px]">Average Daily Generator Run Hours:</span>
                              <span className="font-bold text-red-500 font-mono">{auditForm.dailyGenHours} Hours</span>
                            </div>
                            <input
                              type="range"
                              min="0"
                              max="24"
                              value={auditForm.dailyGenHours}
                              onChange={(e) => setAuditForm(prev => ({ ...prev, dailyGenHours: parseInt(e.target.value) }))}
                              className="w-full accent-red-500 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                            />
                            <div className="flex justify-between text-[9px] text-gray-400 font-mono">
                              <span>0h No Gen Run</span>
                              <span>12h High Run</span>
                              <span>24h Prime continuous generator</span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    <div className="flex justify-between pt-4 border-t border-gray-100">
                      <button
                        onClick={() => setWizardStep(2)}
                        className="px-4 py-2.5 bg-slate-100 text-gray-600 text-xs font-bold rounded-xl hover:bg-slate-200 cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        onClick={() => setWizardStep(4)}
                        className="px-5 py-2.5 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Next: Appliance Load Register
                      </button>
                    </div>
                  </div>
                )}

                {/* STEP 4: ENERGY LOAD AUDITOR SHEET & APPLIANCE REGISTER */}
                {wizardStep === 4 && (
                  <div className="bg-white p-6 rounded-2xl border border-brand-green/10 shadow-sm space-y-6 animate-fade-in" id="energy-load-register-box">
                    <div>
                      <h3 className="font-display font-bold text-lg text-brand-dark flex items-center gap-2">
                        <Zap className="w-5 h-5 text-brand-green" />
                        4. Energy Load Auditor & Appliance Register
                      </h3>
                      <p className="text-xs text-gray-500">Add or adjust quantities of active appliances. Double click to customize wattages or set operating sliders.</p>
                    </div>

                    {/* Pre-selected categories accordion dropdown list */}
                    <div className="space-y-4 font-sans">
                      {["Lighting", "Cooling", "Kitchen", "Entertainment", "Office / Work", "Water & Pumping", "Laundry", "Machines"].map((cat) => {
                        const catAppliances = auditForm.appliances?.filter(a => a.category === cat) || [];
                        const activeCount = catAppliances.reduce((acc, a) => acc + a.qty, 0);

                        return (
                          <details key={cat} className="group bg-slate-50 border border-gray-200/50 rounded-xl overflow-hidden [&_summary::-webkit-details-marker]:hidden">
                            <summary className="flex items-center justify-between p-4 bg-white cursor-pointer select-none">
                              <span className="font-display font-semibold text-xs text-brand-dark flex items-center gap-2">
                                <span className="text-base">
                                  {cat === "Lighting" ? "💡" : cat === "Cooling" ? "❄️" : cat === "Kitchen" ? "🍳" : cat === "Entertainment" ? "📺" : cat === "Office / Work" ? "💻" : cat === "Water & Pumping" ? "💧" : cat === "Laundry" ? "🧺" : "⚙️"}
                                </span>
                                {cat} Appliances Register
                              </span>
                              <div className="flex items-center gap-2">
                                {activeCount > 0 && (
                                  <span className="bg-brand-green-pale text-brand-green text-[10px] px-2 py-0.5 rounded-full font-bold">
                                    {activeCount} Active Units
                                  </span>
                                )}
                                <ChevronDown className="w-4 h-4 text-gray-400 group-open:rotate-180 transition-transform" />
                              </div>
                            </summary>

                            <div className="p-4 border-t border-gray-100 bg-slate-50 space-y-3 max-h-96 overflow-y-auto">
                              {catAppliances.map((app) => (
                                <div key={app.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 bg-white rounded-lg border border-gray-100 gap-3">
                                  <div className="space-y-0.5">
                                    <span className="font-semibold text-xs text-brand-dark block">{app.name}</span>
                                    <div className="flex items-center gap-2 text-[10px] text-gray-400">
                                      <span>Wattage:</span>
                                      <input 
                                        type="number"
                                        value={app.watts}
                                        onChange={(e) => {
                                          const val = parseInt(e.target.value) || 0;
                                          setAuditForm(prev => ({
                                            ...prev,
                                            appliances: prev.appliances?.map(ap => ap.id === app.id ? { ...ap, watts: val } : ap)
                                          }));
                                        }}
                                        className="w-12 bg-slate-50 border border-gray-100 rounded px-1 text-center font-mono text-xs text-brand-green font-bold"
                                      />
                                      <span>W • Surge: {app.watts * (app.category === "Cooling" || app.category === "Water & Pumping" || app.category === "Machines" ? 2.0 : 1.25)}W</span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-4 w-full sm:w-auto justify-between">
                                    {/* Daily hours scheduler slider */}
                                    <div className="flex-1 sm:w-28">
                                      <div className="flex justify-between text-[9px] text-gray-400 font-mono mb-1">
                                        <span>Hours Active:</span>
                                        <span className="text-brand-green font-bold">{app.hrsPerDay}h</span>
                                      </div>
                                      <input
                                        type="range"
                                        min="1"
                                        max="24"
                                        value={app.hrsPerDay}
                                        onChange={(e) => {
                                          const val = parseInt(e.target.value);
                                          setAuditForm(prev => ({
                                            ...prev,
                                            appliances: prev.appliances?.map(ap => ap.id === app.id ? { ...ap, hrsPerDay: val } : ap)
                                          }));
                                        }}
                                        className="w-full accent-brand-green h-1 cursor-pointer bg-gray-200 rounded-lg appearance-none"
                                      />
                                    </div>

                                    {/* Quantity Picker */}
                                    <div className="flex items-center gap-1.5 shrink-0">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextQty = Math.max(0, app.qty - 1);
                                          setAuditForm(prev => ({
                                            ...prev,
                                            appliances: prev.appliances?.map(ap => ap.id === app.id ? { ...ap, qty: nextQty } : ap)
                                          }));
                                        }}
                                        className="w-6 h-6 rounded bg-slate-100 hover:bg-slate-200 text-gray-600 flex items-center justify-center font-bold text-xs cursor-pointer"
                                      >
                                        -
                                      </button>
                                      <span className="w-6 text-center text-xs font-mono font-bold text-brand-dark">
                                        {app.qty}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextQty = app.qty + 1;
                                          setAuditForm(prev => ({
                                            ...prev,
                                            appliances: prev.appliances?.map(ap => ap.id === app.id ? { ...ap, qty: nextQty } : ap)
                                          }));
                                        }}
                                        className="w-6 h-6 rounded bg-brand-green text-white flex items-center justify-center font-bold text-xs cursor-pointer"
                                      >
                                        +
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </details>
                        );
                      })}
                    </div>

                    {/* Custom Appliance Sizer Addition */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-gray-100 space-y-3">
                      <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest block font-bold">Add Custom Appliance Load Profile:</span>
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                        <input
                          type="text"
                          placeholder="Appliance Name (e.g. Electric Grinder)"
                          value={customLoad.name}
                          onChange={(e) => setCustomLoad(prev => ({ ...prev, name: e.target.value }))}
                          className="p-2 bg-white border border-gray-200 rounded-lg text-xs outline-none"
                        />
                        <input
                          type="number"
                          placeholder="Wattage (W)"
                          value={customLoad.watts}
                          onChange={(e) => {
                            const wt = parseInt(e.target.value) || 0;
                            setCustomLoad(prev => ({ ...prev, watts: wt, surge: Math.round(wt * 1.5) }));
                          }}
                          className="p-2 bg-white border border-gray-200 rounded-lg text-xs outline-none"
                        />
                        <select
                          value={customLoad.category}
                          onChange={(e) => setCustomLoad(prev => ({ ...prev, category: e.target.value as any }))}
                          className="p-2 bg-white border border-gray-200 rounded-lg text-xs outline-none"
                        >
                          <option value="Lighting">Lighting</option>
                          <option value="Cooling">Cooling</option>
                          <option value="Kitchen">Kitchen</option>
                          <option value="Machines">Machines / Machinery</option>
                        </select>
                        <button
                          onClick={() => {
                            if (!customLoad.name) return;
                            const newApp: Appliance = {
                              id: "custom_" + Date.now(),
                              name: customLoad.name,
                              category: customLoad.category,
                              watts: customLoad.watts,
                              qty: 1,
                              hrsPerDay: customLoad.hrs,
                              surgeFactor: 1.5,
                              hourlySchedule: [true, true, true, true, false, false, false, false],
                              isCustom: true
                            };
                            setAuditForm(prev => ({ ...prev, appliances: [...(prev.appliances || []), newApp] }));
                            setCustomLoad({ name: "", watts: 100, surge: 150, category: "Lighting", hrs: 12 });
                          }}
                          className="p-2 bg-brand-green text-white font-bold text-xs rounded-lg cursor-pointer"
                        >
                          Add Custom Load
                        </button>
                      </div>
                    </div>

                    {/* Options: essentials without cooling vs essentials with cooling */}
                    <div className="border-t border-gray-150 pt-6 space-y-4">
                      <div className="flex flex-col md:flex-row justify-between items-start md:items-center">
                        <div>
                          <label className="text-[11px] font-medium text-gray-500 uppercase block">Select Energy Target Optimization Plan:</label>
                          <p className="text-xs text-gray-400">Choose between the essential-only plan (without high-load air conditioning) or comfort sizer plan (which supports full inverter air conditioners).</p>
                        </div>
                        <span className="bg-brand-green-pale text-brand-green text-[10px] px-2 py-1 rounded font-bold uppercase mt-2 md:mt-0">
                          Nigerian Standards Calibrated
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                          { key: "lower", title: "Essentials without Cooling", desc: "Saves cost by completely removing air conditioners and heavy laundry inductive elements." },
                          { key: "optimal", title: "Essentials + Cooling (Recommended)", desc: "Calculates system size matching fans, lightings, and 2x inverter ACs exactly." },
                          { key: "full", title: "Premium Full Load", desc: "Includes every single appliance audited plus water pumps and heavy workshop machinery." }
                        ].map((prof) => (
                          <button
                            key={prof.key}
                            type="button"
                            onClick={() => setAuditForm(prev => ({ ...prev, selectedLoadProfile: prof.key as any }))}
                            className={`p-4 rounded-xl border-2 text-left transition-all flex flex-col justify-between h-32 cursor-pointer ${
                              auditForm.selectedLoadProfile === prof.key 
                                ? "border-brand-green bg-brand-green-pale text-brand-green" 
                                : "border-gray-150 bg-white hover:border-gray-300"
                            }`}
                          >
                            <div>
                              <span className="font-bold text-xs block">{prof.title}</span>
                              <span className="text-[10px] opacity-75 mt-1 block leading-relaxed">{prof.desc}</span>
                            </div>
                            <span className="text-[9px] font-mono opacity-60 mt-2 block">
                              {prof.key === "lower" ? "Low Upfront Cost" : prof.key === "optimal" ? "Recommended Spec" : "Heavy Induction Spec"}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-between pt-4 border-t border-gray-100">
                      <button
                        onClick={() => setWizardStep(3)}
                        className="px-4 py-2.5 bg-slate-100 text-gray-600 text-xs font-bold rounded-xl hover:bg-slate-200 cursor-pointer"
                      >
                        Back
                      </button>
                      <button
                        onClick={() => {
                          if (!auditForm.clientName || !auditForm.clientPhone) {
                            alert("Please fill in project owner name and active phone number in Step 1 first.");
                            setWizardStep(1);
                            return;
                          }
                          // Publish to local audits and transition
                          handlePublishProject({
                            name: auditForm.clientName,
                            phone: auditForm.clientPhone,
                            email: auditForm.clientEmail || `${auditForm.clientPhone}@powerring.ng`
                          });
                        }}
                        className="px-6 py-2.5 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer"
                        id="btn-complete-audit"
                      >
                        Complete Audit & Generate Solar Book
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* TAB: CLIENT AUDIT BOOK RESULT VIEWER */}
            {activeTab === "results" && (
              <div className="space-y-6 fade-in">
                {auditForm.id && (
                  <EnergyAuditBookView 
                    audit={auditForm as EnergyAudit} 
                    settings={adminSettings}
                  />
                )}
                <div className="flex justify-center">
                  <button
                    onClick={() => {
                      if (audits.some(a => a.id === auditForm.id)) {
                        setActiveTab("marketplace");
                      } else {
                        alert("Please save or publish your audit to check bids.");
                      }
                    }}
                    className="px-6 py-3 bg-brand-green hover:bg-brand-green-hover text-white font-bold rounded-xl text-xs transition-all shadow-md cursor-pointer flex items-center gap-1"
                  >
                    Check Installer Bids Submitted
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* TAB: MARKETPLACE BID BOARD & FINANCING CHECKS */}
            {activeTab === "marketplace" && (
              <div className="space-y-8 fade-in" id="bids-marketplace-board">
                <div className="border-b border-gray-100 pb-4">
                  <h3 className="font-display font-bold text-xl text-brand-dark">Active Bidding Marketplace</h3>
                  <p className="text-xs text-gray-500">
                    A maximum of 3 custom installation quotes are published to your panel. Review specifications, decline/accept bids, or proceed to prime bank financing options.
                  </p>
                </div>

                {/* Invite specific installer by member code */}
                <div className="bg-white p-4 rounded-xl border border-brand-green/10 flex flex-col sm:flex-row justify-between items-center gap-3 shadow-xs">
                  <div className="text-left">
                    <span className="text-[10px] font-bold text-brand-green uppercase tracking-wider block font-mono">Personalized Bidding</span>
                    <p className="text-xs text-gray-500">Know an installer's Member ID (e.g., Greenage's PR-6023)? Input code to invite them directly to bid.</p>
                  </div>
                  <div className="flex gap-2 w-full sm:w-auto">
                    <input
                      type="text"
                      placeholder="Installer Code (e.g. PR-6023)"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value)}
                      className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs outline-none"
                    />
                    <button
                      onClick={() => handleInviteInstaller(auditForm.id || "PRQ-VLCP")}
                      className="px-4 py-1.5 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                    >
                      Invite Installer
                    </button>
                  </div>
                </div>

                {/* List of Quotes */}
                <div className="grid grid-cols-1 gap-6">
                  {quotes.filter(q => q.auditId === (auditForm.id || "PRQ-VLCP")).map((quote) => {
                    const isSelected = quote.id === selectedBidId;
                    return (
                      <div 
                        key={quote.id} 
                        className={`bg-white rounded-2xl border p-6 shadow-sm transition-all flex flex-col gap-4 ${
                          isSelected ? "border-brand-green ring-2 ring-brand-green-pale" : "border-gray-200"
                        }`}
                        id={`quote-card-${quote.id}`}
                      >
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-display font-extrabold text-sm text-brand-dark">{quote.installerName}</h4>
                              <span className="text-[10px] bg-brand-green-pale text-brand-green px-2 py-0.5 rounded font-bold font-mono">
                                ID: {quote.installerCode}
                              </span>
                            </div>
                            <div className="flex items-center gap-2 text-xs text-amber-500">
                              <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-500" />
                              <span className="font-semibold">{quote.installerRating} Rating</span>
                              <span className="text-gray-400 font-mono text-[10px]">• Date: {new Date(quote.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                            </div>
                          </div>

                          <div className="text-right">
                            <span className="text-[10px] text-gray-400 block font-mono">BID INVOICE TOTAL</span>
                            <p className="font-display font-extrabold text-brand-green text-xl">NGN {quote.finalTotal.toLocaleString()}</p>
                            {quote.discount > 0 && (
                              <span className="text-[9px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-bold">
                                NGN {quote.discount.toLocaleString()} DISCOUNTED
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Specs overview */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-slate-50 p-4 rounded-xl text-xs">
                          <div>
                            <span className="text-gray-400 block font-mono text-[10px]">Inverter Spec:</span>
                            <span className="font-medium text-brand-dark">{quote.inverterSpecs}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block font-mono text-[10px]">Solar PV Panels:</span>
                            <span className="font-medium text-brand-dark">{quote.panelQty}x {quote.solarSpecs}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block font-mono text-[10px]">Battery Storage:</span>
                            <span className="font-medium text-brand-dark">{quote.batterySpecs}</span>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex justify-between items-center pt-2">
                          <button
                            onClick={() => {
                              // Trigger quote bid PDF print directly inside sandbox
                              alert("Bids can be downloaded securely as pdf invoice! Open print preview details.");
                            }}
                            className="text-xs font-semibold text-brand-green hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <FileText className="w-4 h-4" />
                            Download Quote Invoice PDF
                          </button>

                          <div className="flex gap-2">
                            {quote.status !== "declined" && (
                              <button
                                onClick={() => handleDeclineQuote(quote.id)}
                                className="px-3.5 py-1.5 bg-slate-100 text-gray-500 rounded-lg text-xs font-semibold hover:bg-slate-200 cursor-pointer"
                              >
                                Decline Bid
                              </button>
                            )}
                            <button
                              onClick={() => handleSelectQuote(quote.id)}
                              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                                isSelected 
                                  ? "bg-brand-green text-white" 
                                  : "bg-brand-green-pale text-brand-green hover:bg-brand-green hover:text-white"
                              }`}
                            >
                              {isSelected ? "Selected Specification" : "Select Quote"}
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {quotes.filter(q => q.auditId === (auditForm.id || "PRQ-VLCP")).length === 0 && (
                    <div className="text-center p-8 bg-white border border-dashed border-gray-300 rounded-2xl">
                      <p className="text-sm text-gray-500 font-medium">Bids Broadcast Active: Local certified installers are analyzing your property audit.</p>
                      <p className="text-xs text-gray-400 mt-1">Simulate or submit bids by switching to "Installer Mode" above!</p>
                    </div>
                  )}
                </div>

                {/* If bid is selected, trigger finance / outright payments board */}
                {activeSelectedQuote && (
                  <div className="pt-6 border-t border-gray-100">
                    <FinanceCalculator
                      quote={activeSelectedQuote}
                      financePartners={financePartners}
                      onSelectFinance={(partner, tenure, dep, loan, monthly) => handleCheckoutApplyFinance(partner, tenure, dep, loan, monthly)}
                      onSelectSelfFinance={handleCheckoutSelfFinance}
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB: CLIENT ACTIVE PROJECTS TRACKER */}
            {activeTab === "projects" && (
              <div className="space-y-8 fade-in" id="client-project-tracker-view">
                <div className="border-b border-gray-100 pb-4">
                  <h3 className="font-display font-bold text-xl text-brand-dark">Active System Deployed Projects</h3>
                  <p className="text-xs text-gray-500 font-mono">Commissioned on-site project trackers with photographic auditing</p>
                </div>

                {projects.map((proj) => (
                  <div key={proj.id} className="bg-white p-6 rounded-2xl border border-brand-green/10 shadow-sm space-y-6">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-4">
                      <div>
                        <span className="text-[10px] font-mono text-brand-green bg-brand-green-pale px-2 py-0.5 rounded font-bold uppercase">
                          Project ID: {proj.id}
                        </span>
                        <h4 className="font-display font-bold text-base text-brand-dark mt-1">Solar Installation for {proj.clientName}</h4>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-600 uppercase">
                        {proj.status.toUpperCase()}
                      </span>
                    </div>

                    <ProjectBookView project={proj} selectedQuote={activeSelectedQuote} />
                  </div>
                ))}

                {projects.length === 0 && (
                  <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
                    <ShieldCheck className="w-12 h-12 text-brand-green/30 mx-auto mb-3" />
                    <p className="text-sm text-gray-500 font-bold">No Active Deployed Projects Tracked</p>
                    <p className="text-xs text-gray-400 mt-1">Publish an audit, choose a custom bid, checkout, and launch outright deposit payment to trigger active tracking logs.</p>
                  </div>
                )}
              </div>
            )}
          </>
        )}

        {/* ROLE 3: SOLAR INSTALLER PATHS */}
        {currentRole === "installer" && (
          <div className="space-y-8 fade-in" id="installer-portal-terminal">
            
            {/* TAB: LEADS MARKET FOR BID SUBMISSION */}
            {activeTab === "installer-leads" && (
              <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4 flex justify-between items-center">
                  <div>
                    <h3 className="font-display font-bold text-xl text-brand-dark">Nigerian Regional Solar Leads Market</h3>
                    <p className="text-xs text-gray-500">Select active energy audits and submit customized material itemizations & quotes.</p>
                  </div>
                  <button
                    onClick={() => setActiveTab("installer-audit")}
                    className="px-4 py-2 bg-brand-green text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Custom Audit Mode
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {audits.filter(a => a.status === "published" || a.status === "draft").map((lead) => (
                    <div key={lead.id} className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs space-y-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[10px] font-mono text-gray-400 uppercase">Lead Ref: {lead.id}</span>
                          <h4 className="font-display font-bold text-sm text-brand-dark mt-0.5">{lead.propertyType} in {lead.state}</h4>
                          <span className="text-[10px] text-brand-green font-bold">
                            Requirements: {lead.requiredSolarKWp} kWp Solar • {lead.requiredBatteryKWh} kWh Storage • {lead.requiredInverterKVA} kVA Inverter
                          </span>
                        </div>

                        <button
                          onClick={() => handleOpenBidForm(lead)}
                          className="px-4 py-1.5 bg-brand-green text-white text-xs font-bold rounded-lg cursor-pointer"
                        >
                          Submit custom quote bid
                        </button>
                      </div>

                      {/* Expandable Quote submission panel */}
                      <details className="group border-t border-gray-150 pt-3">
                        <summary className="text-[10px] font-mono text-gray-500 cursor-pointer list-none flex justify-between">
                          <span>Review full appliance load lists & details</span>
                          <span className="group-open:hidden">▼ Show</span>
                          <span className="hidden group-open:inline">▲ Hide</span>
                        </summary>
                        <div className="mt-3 p-3 bg-slate-50 rounded-lg text-xs space-y-2">
                          <p className="font-bold text-brand-dark">Appliance checklist:</p>
                          {lead.appliances.filter(a => a.qty > 0).map((app) => (
                            <div key={app.id} className="flex justify-between text-gray-500">
                              <span>{app.name} (Qty: {app.qty})</span>
                              <span>{app.hrsPerDay}h daily use</span>
                            </div>
                          ))}
                        </div>
                      </details>
                    </div>
                  ))}
                </div>

                {/* Submit Bid Drawer Form matching requirements */}
                <div className="bg-white p-6 rounded-2xl border border-brand-green/10 shadow-lg space-y-6">
                  <h4 className="font-display font-bold text-sm text-brand-dark">Quote Bid Form Creator</h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-500">Inverter Specs description:</label>
                      <input 
                        type="text" 
                        value={bidForm.inverterSpecs} 
                        onChange={(e) => setBidForm(prev => ({ ...prev, inverterSpecs: e.target.value }))}
                        className="w-full p-2 border border-gray-200 rounded-lg text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-500">Battery Specs description:</label>
                      <input 
                        type="text" 
                        value={bidForm.batterySpecs} 
                        onChange={(e) => setBidForm(prev => ({ ...prev, batterySpecs: e.target.value }))}
                        className="w-full p-2 border border-gray-200 rounded-lg text-xs"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs text-gray-500">Solar Panels Specs description:</label>
                      <input 
                        type="text" 
                        value={bidForm.solarSpecs} 
                        onChange={(e) => setBidForm(prev => ({ ...prev, solarSpecs: e.target.value }))}
                        className="w-full p-2 border border-gray-200 rounded-lg text-xs"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl text-xs">
                    <div className="space-y-1">
                      <label className="font-bold text-gray-600 block">Total Solar Panel Capacity (kWp):</label>
                      <input 
                        type="number" 
                        step="0.1"
                        value={bidForm.solarKWp} 
                        onChange={(e) => setBidForm(prev => ({ ...prev, solarKWp: parseFloat(e.target.value) || 0 }))}
                        className="w-full p-2 bg-white border border-gray-200 rounded-lg"
                      />
                      <span className="text-[9px] text-gray-400 block font-mono">Min recommendation: {audits[0]?.requiredSolarKWp} kWp</span>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-600 block">Total Battery Storage (kWh):</label>
                      <input 
                        type="number" 
                        step="0.1"
                        value={bidForm.batteryKWh} 
                        onChange={(e) => setBidForm(prev => ({ ...prev, batteryKWh: parseFloat(e.target.value) || 0 }))}
                        className="w-full p-2 bg-white border border-gray-200 rounded-lg"
                      />
                      <span className="text-[9px] text-gray-400 block font-mono">Min recommendation: {audits[0]?.requiredBatteryKWh} kWh</span>
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-600 block">Qty of panels:</label>
                      <input 
                        type="number" 
                        value={bidForm.panelQty} 
                        onChange={(e) => setBidForm(prev => ({ ...prev, panelQty: parseInt(e.target.value) || 0 }))}
                        className="w-full p-2 bg-white border border-gray-200 rounded-lg"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="font-bold text-gray-600 block">Professional Service Fee (NGN):</label>
                      <input 
                        type="number" 
                        value={bidForm.profFee} 
                        onChange={(e) => setBidForm(prev => ({ ...prev, profFee: parseInt(e.target.value) || 0 }))}
                        className="w-full p-2 bg-white border border-gray-200 rounded-lg"
                      />
                    </div>
                  </div>

                  {/* Itemized equipment list */}
                  <div className="space-y-2">
                    <span className="text-xs font-bold text-gray-500 uppercase block">Specific Line Item costings:</span>
                    <div className="space-y-2 max-h-48 overflow-y-auto">
                      {bidItems.map((item, idx) => (
                        <div key={idx} className="flex gap-2 items-center">
                          <input 
                            type="text" 
                            value={item.desc}
                            onChange={(e) => {
                              const desc = e.target.value;
                              setBidItems(prev => prev.map((it, i) => i === idx ? { ...it, desc } : it));
                            }}
                            className="p-1.5 border border-gray-200 rounded-lg text-xs flex-1"
                          />
                          <input 
                            type="number" 
                            value={item.qty}
                            onChange={(e) => {
                              const qty = parseInt(e.target.value) || 0;
                              setBidItems(prev => prev.map((it, i) => i === idx ? { ...it, qty } : it));
                            }}
                            className="p-1.5 border border-gray-200 rounded-lg text-xs w-16 text-center font-mono"
                          />
                          <input 
                            type="number" 
                            value={item.unitCost}
                            onChange={(e) => {
                              const unitCost = parseInt(e.target.value) || 0;
                              setBidItems(prev => prev.map((it, i) => i === idx ? { ...it, unitCost } : it));
                            }}
                            className="p-1.5 border border-gray-200 rounded-lg text-xs w-28 text-right font-mono"
                          />
                        </div>
                      ))}
                    </div>
                    <button
                      onClick={handleAddBidItem}
                      className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-gray-600 rounded-lg text-[10px] font-bold cursor-pointer"
                    >
                      + Add Custom Cost Item
                    </button>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      onClick={() => handleSubmitBid(audits[0]?.id || "PRQ-VLCP")}
                      className="px-6 py-2 bg-brand-green hover:bg-brand-green-hover text-white font-bold rounded-xl text-xs shadow-md cursor-pointer"
                      id="btn-installer-submit-bid"
                    >
                      Publish Custom Quote Bid to Client
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* TAB: INSTALLER CUSTOM CLIENT OFFLINE AUDIT CREATOR */}
            {activeTab === "installer-audit" && (
              <div className="max-w-2xl mx-auto bg-white p-6 rounded-2xl border border-gray-200 space-y-6">
                <div>
                  <h3 className="font-display font-bold text-lg text-brand-dark">Create Private Installer Audit</h3>
                  <p className="text-xs text-gray-500">This mode bypasses the public marketplace. The created project appears privately on your terminal to prepare custom invoices for private clients.</p>
                </div>

                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs text-gray-500">Client Name:</label>
                      <input 
                        type="text" 
                        id="inst-audit-client-name"
                        placeholder="e.g. Alhaji Sani"
                        className="w-full p-2 border border-gray-200 rounded-lg text-xs outline-none"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs text-gray-500">Client Phone Number:</label>
                      <input 
                        type="text" 
                        id="inst-audit-client-phone"
                        placeholder="080 1234 5678"
                        className="w-full p-2 border border-gray-200 rounded-lg text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-gray-500">Client Site Address:</label>
                    <input 
                      type="text" 
                      id="inst-audit-client-address"
                      placeholder="Street, City, State"
                      className="w-full p-2 border border-gray-200 rounded-lg text-xs outline-none"
                    />
                  </div>

                  <button
                    onClick={() => {
                      const name = (document.getElementById("inst-audit-client-name") as HTMLInputElement)?.value || "Private Client";
                      const ph = (document.getElementById("inst-audit-client-phone") as HTMLInputElement)?.value || "080000";
                      const add = (document.getElementById("inst-audit-client-address") as HTMLInputElement)?.value || "Site Address";
                      handleInstallerAuditCreate(name, ph, add);
                    }}
                    className="w-full py-2 bg-brand-green text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Initiate Audit & Open Sizing Editor
                  </button>
                </div>
              </div>
            )}

            {/* TAB: ASSIGNED PHYSICAL DEPLOYED PROJECT TRACKER */}
            {activeTab === "installer-projects" && (
              <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4">
                  <h3 className="font-display font-bold text-xl text-brand-dark">Active Assigned Project Logs</h3>
                  <p className="text-xs text-gray-500">Upload on-site evidence photos to trigger step-by-step milestone complete approvals.</p>
                </div>

                <div className="space-y-6">
                  {projects.map((proj) => (
                    <div key={proj.id} className="bg-white p-6 rounded-2xl border border-gray-200 space-y-4">
                      <div className="flex justify-between items-center pb-2 border-b border-gray-100">
                        <span className="text-xs font-mono font-bold text-brand-green uppercase">Project ID: {proj.id}</span>
                        <span className="text-[10px] uppercase font-mono text-gray-400">Client: {proj.clientName}</span>
                      </div>

                      <div className="space-y-3">
                        <p className="text-xs font-bold text-brand-dark">Active stages & Evidence uploader panel:</p>
                        <div className="space-y-2">
                          {proj.tasks.map((task, index) => (
                            <div key={task.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 bg-slate-50 rounded-lg border border-gray-150 gap-3">
                              <span className="text-xs font-semibold text-brand-dark">{task.title}</span>
                              <div className="flex items-center gap-2">
                                <span className="text-[9px] bg-brand-green-pale text-brand-green px-2 rounded-full font-bold uppercase">{task.status}</span>
                                
                                {task.status !== "completed" && (
                                  <button
                                    onClick={() => {
                                      // Simulate picture snap uploader
                                      handleUpdateProjectStage(proj.id, task.id, "https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=250&q=80");
                                    }}
                                    className="px-3 py-1 bg-brand-green text-white text-[10px] font-bold rounded cursor-pointer"
                                  >
                                    Snap & Upload Photo Evidence
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}

                  {projects.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300">
                      <p className="text-sm text-gray-500 font-bold">No Active Assigned Projects</p>
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        )}

        {/* ROLE 4: PLATFORM ADMIN INTERFACES */}
        {currentRole === "admin" && (
          <div className="space-y-8 fade-in" id="admin-portal-box">
            
            {/* TAB: ADMIN OVERVIEW PANEL */}
            {activeTab === "admin-overview" && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                  <div className="p-4 bg-white rounded-xl border border-gray-200">
                    <span className="text-[10px] font-mono text-gray-400 block uppercase">Published Leads</span>
                    <span className="text-2xl font-display font-extrabold text-brand-green">{audits.length} Projects</span>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-gray-200">
                    <span className="text-[10px] font-mono text-gray-400 block uppercase">Verified Installers</span>
                    <span className="text-2xl font-display font-extrabold text-brand-green">{installers.length} active</span>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-gray-200">
                    <span className="text-[10px] font-mono text-gray-400 block uppercase">Active Projects</span>
                    <span className="text-2xl font-display font-extrabold text-brand-green">{projects.length} running</span>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-gray-200">
                    <span className="text-[10px] font-mono text-gray-400 block uppercase">Active Credit Pools</span>
                    <span className="text-2xl font-display font-extrabold text-brand-green">{financeRequests.length} applications</span>
                  </div>
                </div>

                {/* Adjust unit prices list */}
                <div className="bg-white p-6 rounded-2xl border border-brand-green/10 shadow-sm space-y-4">
                  <h4 className="font-display font-bold text-sm text-brand-dark flex items-center gap-2">
                    <Settings className="w-5 h-5 text-brand-green" />
                    Marketplace Base Sizing Price Configurator (Uber-Style)
                  </h4>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs font-mono">
                    <div className="space-y-1">
                      <label className="text-gray-500 font-sans block">PV Panel Unit Cost (NGN):</label>
                      <input 
                        type="number" 
                        value={adminSettings.panelUnitPrice} 
                        onChange={(e) => setAdminSettings(prev => ({ ...prev, panelUnitPrice: parseInt(e.target.value) || 0 }))}
                        className="p-2 bg-slate-50 border border-gray-200 rounded-lg w-full"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-gray-500 font-sans block">Inverter Cost per kVA (NGN):</label>
                      <input 
                        type="number" 
                        value={adminSettings.inverterPricePerKVA} 
                        onChange={(e) => setAdminSettings(prev => ({ ...prev, inverterPricePerKVA: parseInt(e.target.value) || 0 }))}
                        className="p-2 bg-slate-50 border border-gray-200 rounded-lg w-full"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-gray-500 font-sans block">Lithium Battery Cost per kWh (NGN):</label>
                      <input 
                        type="number" 
                        value={adminSettings.batteryPricePerKWhLithium} 
                        onChange={(e) => setAdminSettings(prev => ({ ...prev, batteryPricePerKWhLithium: parseInt(e.target.value) || 0 }))}
                        className="p-2 bg-slate-50 border border-gray-200 rounded-lg w-full"
                      />
                    </div>
                  </div>
                </div>

                {/* State-by-state Leads checklist */}
                <div className="bg-white p-6 rounded-2xl border border-gray-200 space-y-3">
                  <h4 className="font-display font-bold text-sm text-brand-dark">State-by-State Energy Audits Published</h4>
                  
                  <div className="space-y-2">
                    {audits.map((a) => (
                      <div key={a.id} className="p-3 bg-slate-50 rounded-xl border border-gray-100 text-xs flex justify-between items-center">
                        <div>
                          <span className="font-semibold text-brand-green">{a.id}</span> • {a.clientName} ({a.propertyType})
                          <p className="text-[10px] text-gray-400 mt-0.5">Location: {a.address} ({a.state} State)</p>
                        </div>
                        <span className="text-[10px] font-mono font-bold bg-brand-green-pale text-brand-green px-2 py-0.5 rounded uppercase">
                          {a.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB: INSTALLER LIST VERIFICATION */}
            {activeTab === "admin-installers" && (
              <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4 flex justify-between items-center">
                  <h3 className="font-display font-bold text-xl text-brand-dark">Installer Platform Verifications</h3>
                  {/* Quick addition button */}
                  <button
                    onClick={() => {
                      const name = prompt("Enter Installer Name:");
                      const comp = prompt("Enter Company Name:");
                      const state = prompt("Enter State capital location:", "Enugu");
                      if (name && comp && state) {
                        handleAddInstaller(name, comp, state);
                      }
                    }}
                    className="px-3.5 py-1.5 bg-brand-green text-white text-xs font-bold rounded-lg cursor-pointer"
                  >
                    Add Custom Installer
                  </button>
                </div>

                <div className="space-y-4">
                  {installers.map((inst) => (
                    <div key={inst.id} className="bg-white p-5 rounded-xl border border-gray-200 flex justify-between items-center text-xs">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-brand-dark">{inst.companyName}</span>
                          <span className="font-mono text-[10px] bg-brand-green-pale text-brand-green px-1.5 rounded font-bold uppercase">
                            ID: {inst.code}
                          </span>
                        </div>
                        <p className="text-gray-400 mt-1">Lead Architect: {inst.name} • Location Coverage: {inst.locations.join(", ")}</p>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase ${
                          inst.status === "active" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"
                        }`}>
                          {inst.status}
                        </span>

                        {inst.status !== "active" && (
                          <button
                            onClick={() => handleApproveInstaller(inst.id)}
                            className="px-3 py-1 bg-brand-green text-white text-[10px] font-bold rounded"
                          >
                            Verify & Approve Member ID
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB: ONBOARD FINANCE & CREDIT APPLICATIONS MANAGER */}
            {activeTab === "admin-finance" && (
              <div className="space-y-6">
                <div className="border-b border-gray-100 pb-4">
                  <h3 className="font-display font-bold text-xl text-brand-dark">Finance Partner & Credit Control Board</h3>
                  <p className="text-xs text-gray-500">Manage credit loan requests and treatment statuses across Zenith, Sterling and Access partners.</p>
                </div>

                <div className="space-y-4">
                  {financeRequests.map((req) => (
                    <div key={req.id} className="bg-white p-5 rounded-2xl border border-gray-200 space-y-4 text-xs font-mono">
                      <div className="flex justify-between items-start border-b border-gray-100 pb-2 font-sans">
                        <div>
                          <span className="text-[10px] bg-brand-green-pale text-brand-green px-2 py-0.5 rounded font-mono font-bold uppercase">REQ REF: {req.id}</span>
                          <p className="font-bold text-brand-dark mt-1">Loan for {req.clientName}</p>
                        </div>
                        <span className={`px-2 py-0.5 rounded uppercase font-bold text-[10px] ${
                          req.status === "pending" ? "bg-amber-50 text-amber-600" : "bg-emerald-50 text-emerald-600"
                        }`}>
                          {req.status}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        <div>
                          <span className="text-gray-400 block font-sans text-[10px]">Lending Partner:</span>
                          <span className="font-bold">{req.financePartnerName}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-sans text-[10px]">Loan Principal:</span>
                          <span className="font-bold">NGN {req.loanAmount.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-sans text-[10px]">Term tenure:</span>
                          <span className="font-bold">{req.tenureMonths} Months</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-sans text-[10px]">Monthly Repayment:</span>
                          <span className="font-bold text-brand-green">NGN {req.monthlyRepayment.toLocaleString()}</span>
                        </div>
                      </div>
                    </div>
                  ))}

                  {financeRequests.length === 0 && (
                    <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-gray-300 font-sans text-gray-500">
                      No Loan Applications Pending Treatment
                    </div>
                  )}
                </div>
              </div>
            )}

          </div>
        )}

        {/* ROLE 5: FINANCE PARTNER OVERVIEWS */}
        {currentRole === "finance" && (
          <div className="space-y-6 fade-in" id="finance-partner-portal-box">
            <div className="border-b border-gray-100 pb-4">
              <h3 className="font-display font-bold text-xl text-brand-dark">Finance Partner Loan Approval Board</h3>
              <p className="text-xs text-gray-500">Log in as Zenith or Sterling to view open applicant credits, assess parameters, and issue approvals.</p>
            </div>

            <div className="space-y-4">
              {financeRequests.map((req) => (
                <div key={req.id} className="bg-white p-5 rounded-2xl border border-gray-200 text-xs space-y-3 font-mono">
                  <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                    <span className="font-bold text-brand-dark font-sans text-sm">Applicant: {req.clientName}</span>
                    <span className="text-brand-green bg-brand-green-pale px-2 py-0.5 rounded font-bold font-mono">Principal: N {req.loanAmount.toLocaleString()}</span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <span className="text-gray-400 block font-sans text-[10px]">Deposit paid:</span>
                      <span>NGN {req.depositPaid.toLocaleString()}</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-sans text-[10px]">Interest rate:</span>
                      <span>14% ARR</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-sans text-[10px]">Tenure:</span>
                      <span>{req.tenureMonths} Months</span>
                    </div>
                    <div>
                      <span className="text-gray-400 block font-sans text-[10px]">Monthly Repayment:</span>
                      <span className="font-bold text-brand-green">NGN {req.monthlyRepayment.toLocaleString()}</span>
                    </div>
                  </div>

                  {req.status === "pending" && (
                    <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                      <button
                        onClick={() => {
                          setFinanceRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: "rejected" } : r));
                          triggerNotification("client", `Financing application has been reviewed and declined by Zenith Partner.`);
                        }}
                        className="px-3 py-1 bg-red-100 text-red-600 rounded cursor-pointer font-bold font-sans text-xs"
                      >
                        Reject Applicant
                      </button>
                      <button
                        onClick={() => {
                          setFinanceRequests(prev => prev.map(r => r.id === req.id ? { ...r, status: "approved" } : r));
                          triggerNotification("client", `CONGRATULATIONS! Financing application approved by bank partner Zenith Bank! Deposit invoice issued.`);
                          
                          // Convert directly to project!
                          const audit = audits.find(a => a.id === req.auditId);
                          const activeQuote = quotes.find(q => q.id === req.quoteId);
                          if (audit && activeQuote) {
                            const newProj: Project = {
                              id: "PRJ-" + Math.floor(1000 + Math.random() * 9000),
                              auditId: audit.id,
                              quoteId: activeQuote.id,
                              installerId: activeQuote.installerId,
                              clientName: audit.clientName,
                              clientPhone: audit.clientPhone,
                              installerName: activeQuote.installerName,
                              systemSummary: `${activeQuote.panelQty * 0.5}kWp Panels / ${activeQuote.batteryQty * 4.8}kWh Storage`,
                              state: audit.state,
                              paymentType: "finance",
                              financePartnerName: req.financePartnerName,
                              totalAmount: activeQuote.finalTotal,
                              amountPaid: req.depositPaid, // Deposit paid
                              status: "active",
                              createdAt: new Date().toISOString(),
                              tasks: [
                                { id: "task_1", title: "Site Inspection & Shading Audit", status: "completed", images: ["https://images.unsplash.com/photo-1508514177221-188b1cf16e9d?w=200&q=80"] },
                                { id: "task_2", title: "Material Sourcing & Delivery Ledger", status: "pending", images: [] },
                                { id: "task_3", title: "Rooftop Solar Mounting Completed", status: "pending", images: [] },
                                { id: "task_4", title: "Inverter Mounting & AC DB Connections", status: "pending", images: [] },
                                { id: "task_5", title: "Lithium Battery Sizing & Safety Calibration", status: "pending", images: [] },
                                { id: "task_6", title: "Tested QA Checklist & Official Commissioning", status: "pending", images: [] }
                              ]
                            };
                            setProjects(prev => [newProj, ...prev]);
                            setAudits(prev => prev.map(a => a.id === audit.id ? { ...a, status: "active", assignedInstallerId: activeQuote.installerId, acceptedQuoteId: activeQuote.id } : a));
                          }
                        }}
                        className="px-4 py-1.5 bg-brand-green text-white font-bold rounded-lg cursor-pointer font-sans text-xs flex items-center gap-1"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[2.5]" />
                        Approve & Disburse Credit
                      </button>
                    </div>
                  )}
                </div>
              ))}

              {financeRequests.length === 0 && (
                <div className="text-center py-12 bg-white border border-dashed border-gray-300 rounded-xl text-gray-500 font-sans">
                  No applicant credit dossiers require evaluations
                </div>
              )}
            </div>
          </div>
        )}

      </main>

      {/* Modern footer with clean grid details */}
      <footer className="bg-brand-dark text-gray-400 py-12 px-6 md:px-12 mt-16 border-t border-brand-green/20" id="main-footer">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <span className="font-display font-extrabold text-xl tracking-tight text-white block">PowerRing</span>
            <p className="text-xs leading-relaxed opacity-80">
              Nigeria's smart solar engineering platform, load register auditor, and competitive installer bidding marketplace. Transition securely to green energy today.
            </p>
          </div>
          <div className="space-y-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider block font-display">Coverage States</span>
            <ul className="text-xs space-y-1.5 font-mono">
              <li>Enugu Capital State</li>
              <li>Lagos City & Region</li>
              <li>FCT Abuja Capital</li>
              <li>Kano & Rivers Hubs</li>
            </ul>
          </div>
          <div className="space-y-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider block font-display">Platform Operations</span>
            <ul className="text-xs space-y-1.5">
              <li>Secured Escrow Vaults</li>
              <li>Installer Member Codes</li>
              <li>Credit Lending Partners</li>
              <li>Audit Report Exports</li>
            </ul>
          </div>
          <div className="space-y-3">
            <span className="text-xs font-bold text-white uppercase tracking-wider block font-display">Contact & Support</span>
            <ul className="text-xs space-y-1.5 font-mono">
              <li>+234 906 000 3896</li>
              <li>operations@greenagetech.com</li>
              <li>ECCIMA House, Enugu, Nigeria</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-12 pt-6 flex flex-col md:flex-row justify-between text-[11px] opacity-70 gap-4">
          <span>© 2026 PowerRing Platform Ltd. All engineering, financial loan calculators, and material costs are subject to on-site verifications.</span>
          <div className="flex gap-4">
            <span>Terms of Escrow</span>
            <span>Installer Agreements</span>
            <span>Privacy Policy</span>
          </div>
        </div>
      </footer>

    </div>
  );
}
