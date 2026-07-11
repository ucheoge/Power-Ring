import React from "react";
import { Download, Check, Award, Image as ImageIcon, Zap, FileText, Settings, ShieldCheck, CheckCircle } from "lucide-react";
import { Project, QuoteBid } from "../types";
import { downloadElementAsPDF } from "../utils/pdfGenerator";

interface ProjectBookViewProps {
  project: Project;
  selectedQuote?: QuoteBid;
}

export default function ProjectBookView({ project, selectedQuote }: ProjectBookViewProps) {
  const handleDownload = () => {
    downloadElementAsPDF("project-book-print", `PowerRing_Project_Book_${project.id}.pdf`);
  };

  const formattedDate = new Date(project.createdAt || Date.now()).toLocaleDateString("en-NG", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

  return (
    <div className="bg-white rounded-2xl border border-brand-green/10 shadow-lg p-6 max-w-4xl mx-auto" id="project-book-viewer">
      <div className="flex justify-between items-center mb-6 border-b border-gray-100 pb-4">
        <div>
          <span className="text-xs font-mono font-bold text-brand-green bg-brand-green-pale px-2.5 py-1 rounded-full uppercase tracking-wider">
            Active Project Book • {project.id}
          </span>
          <h3 className="font-display text-lg font-bold text-brand-dark mt-1">Project Book Viewer</h3>
        </div>
        <button
          onClick={handleDownload}
          className="flex items-center gap-2 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm cursor-pointer"
          id="btn-download-project-pdf"
        >
          <Download className="w-4 h-4" />
          Download Project Book PDF
        </button>
      </div>

      {/* TARGET PRINT CONTAINER */}
      <div 
        id="project-book-print" 
        className="bg-brand-cream text-brand-dark p-8 md:p-12 space-y-16 overflow-hidden rounded-xl border border-gray-200"
        style={{ fontFamily: "Inter, sans-serif" }}
      >
        
        {/* COVER PAGE */}
        <div className="min-h-[800px] flex flex-col justify-between border-b-4 border-brand-green pb-8" id="proj-cover">
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-brand-green flex items-center justify-center text-white font-bold text-lg font-display">
                O
              </div>
              <span className="font-display font-bold text-xl tracking-tight text-brand-green">POWERRING</span>
            </div>
            <div className="text-right text-[10px] font-mono text-gray-400">
              PRJ-ID: {project.id}
            </div>
          </div>

          <div className="my-12 space-y-4">
            <h1 className="font-display font-bold text-4xl md:text-5xl tracking-tight text-brand-green leading-none">
              Project Book — 2026
            </h1>
            <p className="font-display text-2xl md:text-3xl italic font-light text-brand-dark max-w-2xl leading-snug">
              "Energy for the ambitious."
            </p>
            <p className="text-sm text-gray-500 max-w-xl leading-relaxed">
              Official commissioning ledger containing active physical hardware parameters, material logs, and audited step-by-step photographic inspection logs.
            </p>
          </div>

          {/* Tesla-inspired graphic banner representing solar roof/energy */}
          <div className="w-full h-48 bg-brand-dark rounded-2xl flex flex-col justify-center px-8 relative overflow-hidden my-6 border border-brand-green/30">
            <div className="absolute inset-0 bg-gradient-to-r from-brand-green/30 to-transparent"></div>
            
            {/* Custom stylized structural line graphic of energy flow */}
            <div className="absolute right-12 top-0 bottom-0 w-32 flex items-center justify-center pointer-events-none opacity-40">
              <svg viewBox="0 0 100 100" className="w-full h-full text-brand-green">
                <line x1="10" y1="50" x2="50" y2="50" stroke="currentColor" strokeWidth="2" strokeDasharray="3 3" />
                <line x1="50" y1="50" x2="90" y2="20" stroke="currentColor" strokeWidth="2" />
                <line x1="50" y1="50" x2="90" y2="80" stroke="currentColor" strokeWidth="2" />
                <circle cx="10" cy="50" r="4" fill="currentColor" />
                <circle cx="50" cy="50" r="6" fill="currentColor" />
                <circle cx="90" cy="20" r="4" fill="currentColor" />
                <circle cx="90" cy="80" r="4" fill="currentColor" />
              </svg>
            </div>

            <div className="z-10 text-left space-y-1">
              <span className="text-[10px] font-mono font-bold text-brand-green bg-brand-green-pale px-2 py-0.5 rounded uppercase tracking-wider">
                System Specifications Configured
              </span>
              <h3 className="font-display text-xl font-bold text-white mt-1">
                {project.systemSummary}
              </h3>
              <p className="text-xs text-gray-400">
                Installer Code: {project.installerId} • Bids Approved
              </p>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-xs">
            <div className="space-y-1">
              <p className="text-gray-400 font-mono">PROJECT CLIENT</p>
              <p className="font-semibold text-brand-dark">{project.clientName}</p>
              <p className="text-gray-500 font-mono">Phone: {project.clientPhone}</p>
            </div>
            <div className="text-left md:text-right space-y-1">
              <p className="text-gray-400 font-mono">COMMISSIONED BY</p>
              <p className="font-semibold text-brand-green">{project.installerName}</p>
              <p className="text-gray-500 font-mono">Date Activated: {formattedDate}</p>
            </div>
          </div>
        </div>

        {/* SECTION 1: HARDWARE SPECS (PICKED FROM QUOTE) */}
        <div className="space-y-6" id="proj-specs">
          <div className="border-l-4 border-brand-green pl-4">
            <h2 className="font-display font-bold text-2xl text-brand-dark">Hardware Configuration & Specifications</h2>
            <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">Commissioned hardware inventory list</p>
          </div>

          <p className="text-sm text-gray-600 leading-relaxed">
            The active hardware elements below were physically supplied, deployed, and tested on site. All material quantities correspond to the final approved competitive bid invoice processed securely through PowerRing.
          </p>

          <div className="bg-white rounded-xl border border-gray-100 shadow-xs overflow-hidden">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-brand-green text-white font-display text-[11px]">
                  <th className="p-3">Material / Equipment Description</th>
                  <th className="p-3 text-center">Qty</th>
                  <th className="p-3 text-right">Unit Price</th>
                  <th className="p-3 text-right">Total Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {selectedQuote ? (
                  selectedQuote.items.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50 font-mono">
                      <td className="p-3 font-sans font-medium text-brand-dark text-left">{item.description}</td>
                      <td className="p-3 text-center">{item.qty}</td>
                      <td className="p-3 text-right">NGN {item.unitCost.toLocaleString()}</td>
                      <td className="p-3 text-right font-bold text-brand-green">NGN {item.total.toLocaleString()}</td>
                    </tr>
                  ))
                ) : (
                  <>
                    <tr className="hover:bg-slate-50 font-mono">
                      <td className="p-3 font-sans font-medium text-brand-dark text-left">Hybrid Pure Sine Inverter matching {project.systemSummary}</td>
                      <td className="p-3 text-center">1</td>
                      <td className="p-3 text-right">NGN 2,900,000</td>
                      <td className="p-3 text-right font-bold text-brand-green">NGN 2,900,000</td>
                    </tr>
                    <tr className="hover:bg-slate-50 font-mono">
                      <td className="p-3 font-sans font-medium text-brand-dark text-left">Lithium-ion Battery storage unit</td>
                      <td className="p-3 text-center">3</td>
                      <td className="p-3 text-right">NGN 2,340,000</td>
                      <td className="p-3 text-right font-bold text-brand-green">NGN 7,020,000</td>
                    </tr>
                    <tr className="hover:bg-slate-50 font-mono">
                      <td className="p-3 font-sans font-medium text-brand-dark text-left">High efficiency PV Monocrystalline Solar Panels</td>
                      <td className="p-3 text-center">30</td>
                      <td className="p-3 text-right">NGN 165,100</td>
                      <td className="p-3 text-right font-bold text-brand-green">NGN 4,953,000</td>
                    </tr>
                  </>
                )}
                <tr className="bg-slate-50 font-bold border-t border-gray-200">
                  <td className="p-3 text-brand-green">GRAND TOTAL COMMISSIONED</td>
                  <td className="p-3">—</td>
                  <td className="p-3 text-right">—</td>
                  <td className="p-3 text-right text-brand-green font-mono">NGN {project.totalAmount.toLocaleString()}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* SECTION 2: INSTALLATION TIMELINE LOGS */}
        <div className="space-y-6" id="proj-timeline">
          <div className="border-l-4 border-brand-green pl-4">
            <h2 className="font-display font-bold text-2xl text-brand-dark">Project Commissioning Timeline</h2>
            <p className="text-xs text-gray-400 font-mono uppercase tracking-widest">Real-time installation milestone tracker</p>
          </div>

          <div className="space-y-4">
            {project.tasks.map((task, idx) => (
              <div key={task.id} className="flex gap-4 items-start bg-white p-4 rounded-xl border border-gray-100 shadow-xs">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs shrink-0 ${
                  task.status === "completed" ? "bg-brand-green text-white" : "bg-gray-100 text-gray-400"
                }`}>
                  {task.status === "completed" ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : idx + 1}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex justify-between items-center">
                    <p className={`font-semibold text-xs ${task.status === "completed" ? "text-brand-dark" : "text-gray-400"}`}>
                      {task.title}
                    </p>
                    <span className={`text-[9px] px-2 py-0.5 rounded-full font-mono uppercase font-bold ${
                      task.status === "completed" ? "bg-brand-green-pale text-brand-green" : "bg-gray-100 text-gray-400"
                    }`}>
                      {task.status}
                    </span>
                  </div>

                  {/* Render task evidence photos inside PDF! */}
                  {task.images.length > 0 && (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-2 pt-2 border-t border-dashed border-gray-100">
                      {task.images.map((img, i_idx) => (
                        <div key={i_idx} className="relative aspect-video rounded-lg bg-gray-100 border border-gray-200 overflow-hidden group">
                          {/* We render a beautiful visual mock placeholder of solar hardware on-site if base64/link is a placeholder */}
                          <div className="absolute inset-0 bg-brand-green/5 flex items-center justify-center">
                            <ImageIcon className="w-4 h-4 text-brand-green opacity-40" />
                          </div>
                          {/* Image rendering */}
                          <img 
                            src={img} 
                            alt={`Evidence Stage ${idx + 1}`} 
                            className="w-full h-full object-cover relative z-10"
                            referrerPolicy="no-referrer"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SECTION 3: SIGN OFF & GUARANTEE */}
        <div className="space-y-6 border-t border-gray-200 pt-10" id="proj-warranty">
          <div className="bg-brand-green-pale p-5 rounded-2xl border border-brand-green/10 text-xs text-brand-green space-y-2">
            <h4 className="font-display font-bold text-sm flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-brand-green" />
              PowerRing Delivery & Escrow Protection Guarantee
            </h4>
            <p className="leading-relaxed">
              All financial transactions for this installation were processed securely through the PowerRing Platform. Installers are paid in strict phases subject to evidence upload verification. This project is covered under our 5-Year Workmanship Warranty program and 100% money-back escrow insurance if hardware performance falls below the minimum required sizing (kWp/kWh) standard.
            </p>
          </div>

          <div className="flex justify-between items-end pt-8 text-xs">
            <div className="space-y-4 text-center border-t border-gray-300 w-44 pt-2">
              <p className="font-mono text-gray-400 text-[10px]">VERIFIED BY PLATFORM</p>
              <p className="font-semibold text-brand-dark">PowerRing Inspector</p>
            </div>
            <div className="space-y-4 text-center border-t border-gray-300 w-44 pt-2">
              <p className="font-mono text-gray-400 text-[10px]">APPROVED COMMISSIONING</p>
              <p className="font-semibold text-brand-green">{project.installerName}</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
