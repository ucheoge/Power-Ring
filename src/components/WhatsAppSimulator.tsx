import React, { useState, useEffect, useRef } from "react";
import { MessageSquare, Send, CheckCheck, ShieldCheck, Download, Zap, User, FileText, Phone, Award } from "lucide-react";
import { EnergyAudit, QuoteBid, Project, StateData } from "../types";
import { NIGERIAN_STATES } from "../data";

interface ChatMessage {
  id: string;
  sender: "bot" | "user" | "installer";
  text: string;
  time: string;
  attachment?: {
    title: string;
    type: "pdf" | "invoice" | "image";
    size: string;
    onDownload?: () => void;
  };
  actions?: Array<{
    label: string;
    onClick: () => void;
  }>;
}

interface WhatsAppSimulatorProps {
  currentAudit: EnergyAudit;
  submittedQuotes: QuoteBid[];
  activeProject?: Project;
  onAuditStart: () => void;
  onAuditUpdate: (updates: Partial<EnergyAudit>) => void;
  onQuoteSelect: (quoteId: string) => void;
}

export default function WhatsAppSimulator({
  currentAudit,
  submittedQuotes,
  activeProject,
  onAuditStart,
  onAuditUpdate,
  onQuoteSelect
}: WhatsAppSimulatorProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [currentStep, setCurrentStep] = useState<"welcome" | "property_type" | "location" | "load_profile" | "results" | "bids" | "financing" | "project_track">("welcome");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  // Initial welcome message
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: "m_1",
          sender: "bot",
          text: "🟢 *Welcome to PowerRing Solar Assistant!*\n\nI can help you audit your home/business, calculate your ideal solar sizing, and connect you with top installers across Nigeria.\n\nType *'Start'* to begin your instant Solar Energy Audit! 💡🚀",
          time: "09:44",
          actions: [
            {
              label: "Start Solar Audit",
              onClick: () => handleActionClick("Start")
            },
            {
              label: "Track Existing Project",
              onClick: () => handleActionClick("Track Project")
            }
          ]
        }
      ]);
    }
  }, []);

  // Sync state triggers
  useEffect(() => {
    if (activeProject && currentStep !== "project_track") {
      setCurrentStep("project_track");
      simulateBotReply(`🔔 *PROJECT STATUS UPDATE!*\n\nYour project is now *ACTIVE*.\n\n*Assigned Installer:* ${activeProject.installerName}\n*Timeline Status:* ${activeProject.status.toUpperCase()}\n\nYou can track real-time rooftop solar updates, inverter mounting, and commissioning logs here.`, undefined, [
        {
          label: "View Installation Milestones",
          onClick: () => handleActionClick("Milestones")
        }
      ]);
    } else if (submittedQuotes.length > 0 && currentStep === "results") {
      setCurrentStep("bids");
      const latestQuote = submittedQuotes[submittedQuotes.length - 1];
      simulateBotReply(`✨ *NEW BID RECEIVED!*\n\nSolar company *${latestQuote.installerName}* has submitted a quote for your project!\n\n*Details:*\n- Total: NGN ${latestQuote.finalTotal.toLocaleString()}\n- Inverter: ${latestQuote.inverterSpecs}\n- Battery: ${latestQuote.batterySpecs}\n- Panels: ${latestQuote.panelQty}x 610W\n\nWould you like to review and download the formal bid invoice? 📄`, {
        title: `Quote_Bid_${latestQuote.id}.pdf`,
        type: "invoice",
        size: "310 KB"
      }, [
        {
          label: "Accept & Proceed to Finance",
          onClick: () => handleActionClick("Accept Quote")
        }
      ]);
    }
  }, [submittedQuotes, activeProject]);

  const simulateBotReply = (text: string, attachment?: ChatMessage["attachment"], actions?: ChatMessage["actions"]) => {
    setIsTyping(true);
    setTimeout(() => {
      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `m_bot_${Date.now()}`,
          sender: "bot",
          text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          attachment,
          actions
        }
      ]);
    }, 1200);
  };

  const handleActionClick = (actionValue: string) => {
    // Add user message
    const userMsg: ChatMessage = {
      id: `m_user_${Date.now()}`,
      sender: "user",
      text: actionValue,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, userMsg]);

    processUserResponse(actionValue.toLowerCase().trim());
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    const text = inputText;
    setInputText("");

    const userMsg: ChatMessage = {
      id: `m_user_${Date.now()}`,
      sender: "user",
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setMessages((prev) => [...prev, userMsg]);

    processUserResponse(text.toLowerCase().trim());
  };

  const processUserResponse = (text: string) => {
    if (text === "start" || text.includes("audit") || text.includes("begin")) {
      onAuditStart();
      setCurrentStep("property_type");
      simulateBotReply(
        "🏠 *Step 1: Property Type*\n\nExcellent! First, what type of property do you want to power with solar?\n\n1. *Home* (Duplex, Flat, Bungalow)\n2. *Business* (Office, Shop, Printing)\n3. *Industry* (Factory, Processing)",
        undefined,
        [
          { label: "Home", onClick: () => handleActionClick("Home") },
          { label: "Business", onClick: () => handleActionClick("Business") },
          { label: "Industry", onClick: () => handleActionClick("Industry") }
        ]
      );
    } 
    else if (text === "home" || text === "business" || text === "industry") {
      const category = text.charAt(0).toUpperCase() + text.slice(1) as any;
      onAuditUpdate({ propertyCategory: category });
      setCurrentStep("location");
      simulateBotReply(
        `📍 *Step 2: Location & Region*\n\nProperty category set to *${category}*.\n\nNow, tell me which Nigerian State this property is located in (e.g. Enugu, Lagos, Abuja, Rivers):`,
        undefined,
        [
          { label: "Enugu", onClick: () => handleActionClick("Enugu") },
          { label: "Lagos", onClick: () => handleActionClick("Lagos") },
          { label: "FCT Abuja", onClick: () => handleActionClick("FCT Abuja") }
        ]
      );
    } 
    else if (NIGERIAN_STATES.some(st => st.name.toLowerCase() === text)) {
      const matchedState = NIGERIAN_STATES.find(st => st.name.toLowerCase() === text);
      if (matchedState) {
        onAuditUpdate({ state: matchedState.name });
        setCurrentStep("load_profile");
        simulateBotReply(
          `⚡ *Step 3: Energy Profile & Sizing Optimization*\n\nLocated in *${matchedState.name} State* (irradiance: ${matchedState.psh} PSH/day).\n\nPlease select your preferred Load Profile style:\n\n1. *Lower Capacity* (Essentials without cooling - Fan, TV, lights)\n2. *Optimal Load* (Essentials + 2x Inverter Air Conditioner)\n3. *Full Capacity* (Essentials + Cooling + heavy devices like Water Pumps & Pressing Irons)`,
          undefined,
          [
            { label: "Lower Capacity", onClick: () => handleActionClick("Lower Capacity") },
            { label: "Optimal Load", onClick: () => handleActionClick("Optimal Load") },
            { label: "Full Capacity", onClick: () => handleActionClick("Full Capacity") }
          ]
        );
      }
    } 
    else if (text.includes("lower") || text.includes("optimal") || text.includes("full") || text.includes("capacity")) {
      const profile = text.includes("lower") ? "lower" : text.includes("optimal") ? "optimal" : "full";
      onAuditUpdate({ selectedLoadProfile: profile, status: "published" });
      setCurrentStep("results");
      
      // Calculate sizes dynamically based on seeded or active data
      const estSolar = profile === "lower" ? "3.2 kWp" : profile === "optimal" ? "7.5 kWp" : "15.0 kWp";
      const estInverter = profile === "lower" ? "3.5 kVA" : profile === "optimal" ? "5.5 kVA" : "10.0 kVA";
      const estBattery = profile === "lower" ? "9.6 kWh" : profile === "optimal" ? "19.2 kWh" : "30.0 kWh";

      simulateBotReply(
        `📊 *SOLAR SIZING RECOMMENDATION*\n\nBased on your audit inputs, we have compiled your *Energy Audit Book*:\n\n- *Solar Panels:* ${estSolar} (minimum size required)\n- *Inverter Capacity:* ${estInverter}\n- *Battery Bank:* ${estBattery}\n\n*Day vs Night split:* 42% Day / 58% Night\n*Estimated Savings:* Over 20 Years, you will save over *NGN 41,000,000* vs Band A grid & Diesel!\n\nYour audit has been posted to our local marketplace. Installers in your area are preparing custom quotes. 🛡️`,
        {
          title: "Energy_Audit_Book.pdf",
          type: "pdf",
          size: "1.2 MB"
        },
        [
          { label: "Check Bids", onClick: () => handleActionClick("Check Bids") }
        ]
      );
    } 
    else if (text.includes("bid") || text.includes("check") || text.includes("quote")) {
      if (submittedQuotes.length > 0) {
        const latestQuote = submittedQuotes[submittedQuotes.length - 1];
        simulateBotReply(
          `📋 *ACTIVE BIDS FOR YOU (Max 3)*\n\n1. *${latestQuote.installerName}* (Code: ${latestQuote.installerCode})\n   - Price: NGN ${latestQuote.finalTotal.toLocaleString()}\n   - Rating: ⭐ 4.9\n\nInvite other installers with their member code, or click accept below to view financing options.`,
          undefined,
          [
            { label: "Accept & See Finance Partner Rates", onClick: () => handleActionClick("Accept Quote") }
          ]
        );
      } else {
        simulateBotReply(
          "⏳ No quotes submitted by installers yet. Installers are evaluating your project's technical specifications and solar requirements. Hang tight, we will notify you here instantly!"
        );
      }
    } 
    else if (text.includes("accept") || text.includes("finance")) {
      setCurrentStep("financing");
      simulateBotReply(
        "💰 *Financing & Loans Board*\n\nWe coordinate with prime partners to finance your solar transition. You pay PowerRing directly, and we guarantee perfect delivery.\n\n*Partner Offerings:*\n1. *Zenith Green Finance* - 20% Deposit, 14% Interest, up to 24 Months\n2. *Sterling Alternative Finance* - 15% Deposit, 12.5% Interest, up to 36 Months\n\nToggle tenure options on your dashboard to proceed.",
        undefined,
        [
          { label: "Select Zenith Bank", onClick: () => handleActionClick("Zenith Bank") },
          { label: "Select Sterling Bank", onClick: () => handleActionClick("Sterling Bank") }
        ]
      );
    } 
    else if (text.includes("zenith") || text.includes("sterling")) {
      simulateBotReply(
        "🎉 *FINANCE APPLICATION LODGED!*\n\nWe have submitted your request to the selected bank. You can view the application status on your dashboard. Once approved, you will receive a deposit invoice to launch the project."
      );
    } 
    else if (text.includes("milestone") || text.includes("track") || text === "milestones") {
      if (activeProject) {
        simulateBotReply(
          `📈 *INSTALLATION TRACKING LOGS*\n\n- Site Inspection: ✅ Completed\n- Sourcing Material: ✅ Completed\n- Rooftop Solar: 🚧 In Progress\n\nLive photos have been uploaded by the installer. Check your dashboard to view the project book!`
        );
      } else {
        simulateBotReply(
          "ℹ️ You do not have an active project running yet. Complete your solar audit and choose a bid to activate tracking."
        );
      }
    } 
    else {
      simulateBotReply(
        "🤖 I didn't quite catch that. Type *'Start'* to initiate an audit, *'Bids'* to see quotes, or *'Milestones'* to track your active project!"
      );
    }
  };

  return (
    <div className="w-full max-w-[400px] h-[650px] bg-brand-dark rounded-[40px] p-3 shadow-2xl border-4 border-slate-700 flex flex-col overflow-hidden relative" id="whatsapp-device-frame">
      {/* Device Ear speaker and camera mock */}
      <div className="w-full flex justify-center pb-2">
        <div className="w-32 h-4 bg-slate-700 rounded-full flex justify-center items-center gap-2">
          <div className="w-12 h-1 bg-slate-800 rounded-full"></div>
          <div className="w-2.5 h-2.5 bg-slate-800 rounded-full"></div>
        </div>
      </div>

      {/* WhatsApp App Interface */}
      <div className="flex-1 rounded-[28px] bg-[#efeae2] flex flex-col overflow-hidden relative">
        {/* Chat Header */}
        <div className="bg-[#005d42] text-white p-3 flex items-center gap-2 shadow-sm shrink-0">
          <div className="w-9 h-9 rounded-full bg-brand-green-pale flex items-center justify-center text-brand-green font-bold text-sm relative">
            PR
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-brand-green"></span>
          </div>
          <div className="flex-1 min-w-0">
            <h5 className="font-display font-medium text-xs truncate flex items-center gap-1">
              PowerRing Solar Bot
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400" />
            </h5>
            <span className="text-[10px] opacity-80 block truncate font-mono">
              +44 7771 076819 • Official Agent
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Phone className="w-3.5 h-3.5 opacity-85" />
            <span className="bg-[#004531] text-[9px] px-1.5 py-0.5 rounded-full font-bold">
              LIVE
            </span>
          </div>
        </div>

        {/* Chat Background Graphic Overlay */}
        <div className="absolute inset-0 opacity-5 pointer-events-none bg-[radial-gradient(#005d42_1px,transparent_1px)] [background-size:16px_16px]"></div>

        {/* Messages Body */}
        <div className="flex-1 overflow-y-auto p-3 space-y-3 relative z-10">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col max-w-[85%] ${
                msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
              } fade-in`}
            >
              <div
                className={`p-2.5 rounded-xl text-xs leading-relaxed shadow-sm ${
                  msg.sender === "user"
                    ? "bg-[#d9fdd3] text-gray-800 rounded-tr-none"
                    : msg.sender === "installer"
                    ? "bg-[#e1f5fe] text-gray-800 rounded-tl-none"
                    : "bg-white text-gray-800 rounded-tl-none"
                }`}
              >
                {/* Render markdown bold and links */}
                <div className="whitespace-pre-wrap">
                  {msg.text.split("\n").map((line, idx) => {
                    let formatted = line;
                    // Bold matching: *text*
                    const boldRegex = /\*(.*?)\*/g;
                    formatted = formatted.replace(boldRegex, "<strong>$1</strong>");
                    return (
                      <p
                        key={idx}
                        className="mb-1 last:mb-0"
                        dangerouslySetInnerHTML={{ __html: formatted }}
                      ></p>
                    );
                  })}
                </div>

                {/* Attachments */}
                {msg.attachment && (
                  <div className="mt-2.5 p-2 bg-slate-50 rounded-lg border border-gray-100 flex items-center gap-2">
                    <FileText className="w-7 h-7 text-brand-green" />
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-medium text-gray-700 truncate">
                        {msg.attachment.title}
                      </p>
                      <span className="text-[9px] text-gray-400 block">
                        {msg.attachment.size} • PDF Document
                      </span>
                    </div>
                    <button className="p-1 bg-brand-green-pale text-brand-green rounded hover:bg-brand-green transition-colors hover:text-white cursor-pointer">
                      <Download className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {/* Action Buttons inside chat bubble */}
                {msg.actions && msg.actions.length > 0 && (
                  <div className="mt-3 flex flex-col gap-1">
                    {msg.actions.map((act, idx) => (
                      <button
                        key={idx}
                        onClick={act.onClick}
                        className="w-full text-center py-1.5 px-3 bg-brand-green-pale text-brand-green text-[10px] font-semibold rounded-lg hover:bg-brand-green hover:text-white transition-all cursor-pointer border border-brand-green/20"
                      >
                        {act.label}
                      </button>
                    ))}
                  </div>
                )}

                <span className="text-[9px] text-gray-400 block text-right mt-1 font-mono">
                  {msg.time} {msg.sender === "user" ? "✓✓" : ""}
                </span>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex items-center gap-1 bg-white px-3 py-2 rounded-lg shadow-sm w-16 mr-auto rounded-tl-none">
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.2s]"></span>
              <span className="w-1.5 h-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:0.4s]"></span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-2 py-1 bg-slate-100 border-t border-gray-200 overflow-x-auto flex gap-1 shrink-0 relative z-10">
          {currentStep === "welcome" && (
            <button
              onClick={() => handleActionClick("Start")}
              className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded-full text-brand-green font-medium shadow-sm shrink-0 hover:bg-slate-50 cursor-pointer"
            >
              🚀 Start Audit
            </button>
          )}
          {currentStep === "property_type" && (
            <>
              <button onClick={() => handleActionClick("Home")} className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded-full text-brand-green font-medium shrink-0 hover:bg-slate-50 cursor-pointer">🏠 Home</button>
              <button onClick={() => handleActionClick("Business")} className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded-full text-brand-green font-medium shrink-0 hover:bg-slate-50 cursor-pointer">💼 Business</button>
            </>
          )}
          {currentStep === "location" && (
            <>
              <button onClick={() => handleActionClick("Enugu")} className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded-full text-brand-green font-medium shrink-0 cursor-pointer">Enugu Capital</button>
              <button onClick={() => handleActionClick("Lagos")} className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded-full text-brand-green font-medium shrink-0 cursor-pointer">Lagos Island</button>
            </>
          )}
          {currentStep === "results" && (
            <button onClick={() => handleActionClick("Check Bids")} className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded-full text-brand-green font-medium shrink-0 cursor-pointer">📋 Check Bids</button>
          )}
          {currentStep === "project_track" && (
            <button onClick={() => handleActionClick("Milestones")} className="text-[10px] bg-white border border-gray-200 px-2 py-1 rounded-full text-brand-green font-medium shrink-0 cursor-pointer">🚧 Track Milestones</button>
          )}
        </div>

        {/* Chat Input Field */}
        <div className="bg-[#f0f2f5] p-2 flex items-center gap-2 border-t border-gray-200 shrink-0 relative z-10">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
            placeholder="Type a message..."
            className="flex-1 bg-white border border-gray-200 rounded-full px-3 py-1.5 text-xs focus:outline-none focus:border-brand-green"
          />
          <button
            onClick={handleSend}
            className="p-2 bg-brand-green hover:bg-brand-green-hover text-white rounded-full transition-colors cursor-pointer shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
