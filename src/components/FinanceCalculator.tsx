import React, { useState } from "react";
import { CreditCard, DollarSign, Percent, ShieldCheck, Wallet, Calculator, Info, Check } from "lucide-react";
import { FinancePartner, QuoteBid } from "../types";

interface FinanceCalculatorProps {
  quote: QuoteBid;
  financePartners: FinancePartner[];
  onSelectFinance: (partner: FinancePartner, tenureMonths: number, depositPaid: number, loanAmount: number, monthlyRepay: number) => void;
  onSelectSelfFinance: () => void;
}

export default function FinanceCalculator({
  quote,
  financePartners,
  onSelectFinance,
  onSelectSelfFinance
}: FinanceCalculatorProps) {
  const [financeType, setFinanceType] = useState<"self" | "loan">("self");
  const [selectedPartnerId, setSelectedPartnerId] = useState<string>(financePartners[0]?.id || "");
  const [tenure, setTenure] = useState<number>(12); // months

  const activePartner = financePartners.find(p => p.id === selectedPartnerId) || financePartners[0];

  // Calculations for Active Partner
  const minDepositPercent = activePartner ? activePartner.minDepositPercent : 20;
  const annualInterestRate = activePartner ? activePartner.annualInterestRate : 14;

  const minDepositAmount = Math.round((quote.finalTotal * minDepositPercent) / 100);
  const loanPrincipal = quote.finalTotal - minDepositAmount;

  // Simple monthly repayment with interest formula:
  // Monthly interest rate = Annual rate / 12 / 100
  // Repayment = (P * r * (1+r)^n) / ((1+r)^n - 1)
  const r = annualInterestRate / 12 / 100;
  const n = tenure;
  const monthlyRepayment = r > 0 
    ? Math.round((loanPrincipal * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1))
    : Math.round(loanPrincipal / n);

  const totalLoanPayback = monthlyRepayment * n;

  return (
    <div className="bg-white rounded-2xl border border-brand-green/10 p-6 shadow-sm space-y-6" id="finance-calculator-box">
      <div>
        <h4 className="font-display font-bold text-base text-brand-dark flex items-center gap-2">
          <Calculator className="w-5 h-5 text-brand-green" />
          Financing Plan & Payment Scheduler
        </h4>
        <p className="text-xs text-gray-500">
          Review the financial options for your approved quote of <span className="font-bold text-brand-green">NGN {quote.finalTotal.toLocaleString()}</span>. All payments are securely escrowed through PowerRing.
        </p>
      </div>

      {/* Toggle between Self-finance and Loan */}
      <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setFinanceType("self")}
          className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            financeType === "self" ? "bg-white text-brand-green shadow-xs" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          Self-Finance
        </button>
        <button
          type="button"
          onClick={() => setFinanceType("loan")}
          className={`py-2 text-xs font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            financeType === "loan" ? "bg-white text-brand-green shadow-xs" : "text-gray-500 hover:text-gray-700"
          }`}
        >
          <CreditCard className="w-3.5 h-3.5" />
          Let Us Finance You
        </button>
      </div>

      {financeType === "self" ? (
        <div className="space-y-4 fade-in">
          <div className="p-4 bg-brand-green-pale rounded-xl border border-brand-green/10 space-y-2">
            <span className="text-[10px] font-mono text-brand-green font-bold uppercase tracking-wider block">Option Description</span>
            <p className="text-xs text-brand-green/90 leading-relaxed">
              Pay 100% upfront to PowerRing's escrow account. We hold the funds securely and disburse them to <strong>{quote.installerName}</strong> in phases upon inspection approval. You are protected by our 100% refund guarantee.
            </p>
          </div>

          <div className="bg-slate-50 p-4 rounded-xl border border-gray-100 flex justify-between items-center text-xs">
            <div>
              <p className="text-gray-500">Total Outright Investment:</p>
              <p className="font-display font-extrabold text-brand-green text-lg">NGN {quote.finalTotal.toLocaleString()}</p>
            </div>
            <button
              onClick={onSelectSelfFinance}
              className="px-4 py-2 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs"
              id="btn-self-finance-submit"
            >
              Pay Outright Deposit
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6 fade-in">
          {/* Select Financing Partner */}
          <div className="space-y-2">
            <label className="text-[11px] font-medium text-gray-500 uppercase block">Choose Onboarded Financing Institution:</label>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              {financePartners.map((partner) => {
                const isSelected = partner.id === selectedPartnerId;
                return (
                  <button
                    key={partner.id}
                    type="button"
                    onClick={() => setSelectedPartnerId(partner.id)}
                    className={`p-3 text-left rounded-xl border transition-all flex flex-col justify-between h-24 cursor-pointer ${
                      isSelected 
                        ? "border-brand-green bg-brand-green-pale text-brand-green" 
                        : "border-gray-200 bg-white hover:border-gray-300"
                    }`}
                  >
                    <span className="font-bold text-xs block truncate">{partner.name}</span>
                    <div className="space-y-0.5 mt-2">
                      <span className="text-[10px] block opacity-80">Interest: {partner.annualInterestRate}% ARR</span>
                      <span className="text-[9px] font-mono bg-white/50 px-1 rounded inline-block text-brand-dark uppercase">
                        Min Dep: {partner.minDepositPercent}%
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Criteria info box */}
          {activePartner && (
            <div className="bg-slate-50 p-3 rounded-xl border border-gray-100 flex gap-2 items-start text-[11px] text-gray-600">
              <Info className="w-4 h-4 text-brand-green shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Onboarding & Qualification Criteria:</p>
                <p className="text-gray-500">{activePartner.criteria}</p>
              </div>
            </div>
          )}

          {/* Schedulers & Sliders */}
          <div className="space-y-4">
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-500 font-medium">Payment Tenure Months:</span>
              <span className="font-mono bg-brand-green-pale text-brand-green font-bold px-2 py-0.5 rounded">
                {tenure} Months
              </span>
            </div>
            <input
              type="range"
              min="3"
              max={activePartner ? activePartner.maxTenureMonths : 36}
              step="3"
              value={tenure}
              onChange={(e) => setTenure(parseInt(e.target.value))}
              className="w-full accent-brand-green cursor-pointer h-2 bg-gray-200 rounded-lg appearance-none"
            />
            <div className="flex justify-between text-[9px] text-gray-400 font-mono">
              <span>3 Months</span>
              <span>12 Months</span>
              <span>24 Months</span>
              {activePartner && <span>{activePartner.maxTenureMonths} Months (Max)</span>}
            </div>
          </div>

          {/* Summary Board */}
          <div className="grid grid-cols-2 gap-2 border-t border-gray-100 pt-4">
            <div className="p-3 bg-slate-50 rounded-xl border border-gray-100">
              <span className="text-[10px] text-gray-500 uppercase font-mono">Minimum Deposit (NGN)</span>
              <p className="font-display font-bold text-brand-dark text-sm mt-0.5">NGN {minDepositAmount.toLocaleString()}</p>
              <span className="text-[9px] text-gray-400 block font-mono">{minDepositPercent}% initial downpayment</span>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-gray-100">
              <span className="text-[10px] text-gray-500 uppercase font-mono">Monthly Repayment</span>
              <p className="font-display font-extrabold text-brand-green text-sm mt-0.5">NGN {monthlyRepayment.toLocaleString()}</p>
              <span className="text-[9px] text-gray-400 block font-mono">Interest Rate: {annualInterestRate}% APR</span>
            </div>
          </div>

          <div className="bg-brand-green-pale p-3.5 rounded-xl border border-brand-green/10 flex items-center justify-between text-xs">
            <div className="space-y-0.5">
              <span className="text-[10px] text-brand-green/70 block uppercase font-mono">Total Loan Cost</span>
              <p className="font-bold text-brand-green">NGN {totalLoanPayback.toLocaleString()}</p>
            </div>
            <button
              onClick={() => onSelectFinance(activePartner, tenure, minDepositAmount, loanPrincipal, monthlyRepayment)}
              className="px-4 py-2 bg-brand-green hover:bg-brand-green-hover text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1 cursor-pointer"
              id="btn-apply-finance"
            >
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
              Submit Financing Application
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
