import React, { useState, useEffect } from "react";
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  ChevronRight,
  Shield,
  CreditCard,
  History,
  CheckCircle2,
  DollarSign,
  AlertCircle
} from "lucide-react";
import { WalletTransaction, UserProfile } from "../types";

interface WalletTabProps {
  userProfile: UserProfile | null;
  onCoinsUpdate: (newBalance: number) => void;
  onRevenueUpdate: (newRevenue: number) => void;
}

const COIN_PACKAGES = [
  { id: "pkg_1", amount: 100, priceUSD: 0.99, priceNPR: 130 },
  { id: "pkg_2", amount: 500, priceUSD: 4.99, priceNPR: 650 },
  { id: "pkg_3", amount: 1000, priceUSD: 9.99, priceNPR: 1300 },
  { id: "pkg_4", amount: 5000, priceUSD: 49.99, priceNPR: 6500 },
  { id: "pkg_5", amount: 10000, priceUSD: 99.99, priceNPR: 13000 },
  { id: "pkg_6", amount: 50000, priceUSD: 499.99, priceNPR: 65000 }
];

export default function WalletTab({
  userProfile,
  onCoinsUpdate,
  onRevenueUpdate
}: WalletTabProps) {
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [selectedPkg, setSelectedPkg] = useState<typeof COIN_PACKAGES[0] | null>(null);
  const [paymentGateway, setPaymentGateway] = useState<"eSewa" | "Khalti" | "ConnectIPS" | "Stripe">("eSewa");
  const [isProcessingBuy, setIsProcessingBuy] = useState(false);
  const [buySuccess, setBuySuccess] = useState("");

  // Withdrawal states
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState("eSewa Wallet");
  const [isProcessingWithdraw, setIsProcessingWithdraw] = useState(false);
  const [withdrawSuccess, setWithdrawSuccess] = useState("");
  const [withdrawError, setWithdrawError] = useState("");

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await fetch("/api/wallet/transactions");
      const data = await res.json();
      setTransactions(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleBuyCoins = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPkg) return;

    setIsProcessingBuy(true);
    setBuySuccess("");

    try {
      const res = await fetch("/api/wallet/buy-coins", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: selectedPkg.amount,
          cost: selectedPkg.priceUSD,
          method: paymentGateway
        })
      });
      const data = await res.json();
      if (data.success) {
        onCoinsUpdate(data.newBalance);
        setBuySuccess(`Successfully loaded ${selectedPkg.amount} Coins via ${paymentGateway}!`);
        await fetchTransactions();
        setTimeout(() => {
          setBuySuccess("");
          setSelectedPkg(null);
        }, 2000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsProcessingBuy(false);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    setWithdrawError("");
    setWithdrawSuccess("");

    const amt = Number(withdrawAmount);
    if (!userProfile) return;

    if (!amt || amt <= 0) {
      setWithdrawError("Please enter a valid amount to withdraw.");
      return;
    }

    if (userProfile.giftRevenue < amt) {
      setWithdrawError(`Insufficient balance! Your current revenue balance is $${userProfile.giftRevenue.toFixed(2)}.`);
      return;
    }

    setIsProcessingWithdraw(true);

    try {
      const res = await fetch("/api/wallet/withdraw", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amountUSD: amt,
          paymentMethod: withdrawMethod
        })
      });
      const data = await res.json();
      if (res.ok && data.success) {
        onRevenueUpdate(data.remainingRevenue);
        setWithdrawSuccess(`Withdrawal request of $${amt} submitted! Payout will be processed to your ${withdrawMethod} within 24 hours.`);
        setWithdrawAmount("");
        await fetchTransactions();
      } else {
        setWithdrawError(data.error || "Withdrawal failed.");
      }
    } catch (err) {
      console.error(err);
      setWithdrawError("Connection failed.");
    } finally {
      setIsProcessingWithdraw(false);
    }
  };

  return (
    <div className="flex-1 bg-slate-950 p-4 md:p-8 flex flex-col lg:flex-row gap-6 max-w-6xl mx-auto pb-24 md:pb-8">
      {/* Coins Recharge Block */}
      <div className="flex-1 space-y-6">
        {/* Balances Board */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Coins Balance Box */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-6 rounded-3xl relative overflow-hidden">
            <div className="absolute right-4 top-4 text-4xl opacity-10 select-none">🪙</div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Available Coins</p>
            <h2 className="text-3xl font-display font-black text-white mt-1 flex items-center gap-2">
              <span className="text-gold-accent">🪙</span> {userProfile?.coinBalance}
            </h2>
            <p className="text-[10px] text-slate-400 mt-2">Spend on animated cultural gifts, marketplace items, or support creators.</p>
          </div>

          {/* Revenue Earnings Box */}
          <div className="bg-gradient-to-br from-slate-900 to-slate-950 border border-slate-800 p-6 rounded-3xl relative overflow-hidden">
            <div className="absolute right-4 top-4 text-4xl opacity-10 select-none">💰</div>
            <p className="text-xs font-bold text-slate-400 uppercase tracking-wider">Gift Revenue Balance</p>
            <h2 className="text-3xl font-display font-black text-emerald-400 mt-1">
              ${userProfile?.giftRevenue.toFixed(2)}
            </h2>
            <p className="text-[10px] text-slate-400 mt-2">Earned from fan gifts during live streaming and video posts.</p>
          </div>
        </div>

        {/* Recharge grid */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <span className="text-gold-accent">🪙</span> Recharge Coins Package
            </h3>
            <p className="text-xs text-slate-400">Instantly buy coins with secure local and international checkout links.</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
            {COIN_PACKAGES.map((pkg) => (
              <button
                key={pkg.id}
                onClick={() => setSelectedPkg(pkg)}
                className="bg-slate-950 border border-slate-800 hover:border-nepal-red/40 p-4 rounded-2xl text-center flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer hover:bg-slate-950/80"
              >
                <span className="text-xl">🪙</span>
                <span className="text-sm font-black text-white">{pkg.amount} Coins</span>
                <span className="text-[10px] text-rose-400 font-bold">NPR {pkg.priceNPR} / ${pkg.priceUSD}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Withdrawal Console */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6">
          <div className="mb-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
              <DollarSign className="w-4.5 h-4.5 text-emerald-500" /> Creator Earnings Withdrawal
            </h3>
            <p className="text-xs text-slate-400">Request payout of your gift revenues securely to local Nepali wallets or wire transfers.</p>
          </div>

          {withdrawSuccess && (
            <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-xs mb-4 flex items-center gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              <span>{withdrawSuccess}</span>
            </div>
          )}

          {withdrawError && (
            <div className="bg-red-950/50 border border-red-900 text-red-300 p-4 rounded-xl text-xs mb-4 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
              <span>{withdrawError}</span>
            </div>
          )}

          <form onSubmit={handleWithdraw} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                  Withdrawal Amount (USD)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-xs font-bold text-slate-500">$</span>
                  </div>
                  <input
                    type="number"
                    step="0.01"
                    required
                    placeholder="e.g. 50.00"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-8 pr-4 text-xs text-white focus:outline-none focus:border-nepal-red"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 mb-2 uppercase tracking-wide">
                  Payout Destination Method
                </label>
                <select
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-3 text-xs text-slate-300 focus:outline-none focus:border-nepal-red"
                  value={withdrawMethod}
                  onChange={(e) => setWithdrawMethod(e.target.value)}
                >
                  <option value="eSewa Wallet">eSewa Mobile Wallet</option>
                  <option value="Khalti Wallet">Khalti Mobile Wallet</option>
                  <option value="ConnectIPS wire">ConnectIPS Direct Bank Link</option>
                  <option value="Stripe Payout">Stripe Connected Bank</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isProcessingWithdraw || !withdrawAmount}
              className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:to-teal-700 text-slate-950 font-black py-3 px-4 rounded-xl text-xs transition-all active:scale-95 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5"
            >
              {isProcessingWithdraw ? "Processing payout tunnel..." : "Request Secure Revenue Cash-Out"}
            </button>
          </form>
        </div>
      </div>

      {/* Side Column (Checkout / Transaction history) */}
      <div className="w-full lg:w-[380px] flex flex-col gap-6">
        {/* Active Coin Package Checkout Drawer */}
        {selectedPkg && (
          <div className="bg-slate-900 border-2 border-gold-accent rounded-3xl p-5">
            <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex justify-between items-center">
              <span>Secure Checkout</span>
              <button onClick={() => setSelectedPkg(null)} className="text-slate-400 hover:text-white text-[10px]">
                Cancel
              </button>
            </h3>

            {buySuccess ? (
              <div className="mt-4 bg-emerald-950/40 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
                <p className="text-xs font-bold">{buySuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleBuyCoins} className="space-y-4 mt-3">
                <div className="bg-slate-950 p-3 rounded-xl border border-slate-800/40 text-center">
                  <span className="text-[10px] text-slate-400 uppercase font-semibold">Buying</span>
                  <p className="text-lg font-black text-white">{selectedPkg.amount} Coins</p>
                  <p className="text-xs text-rose-400 font-bold">NPR {selectedPkg.priceNPR} (${selectedPkg.priceUSD})</p>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-300 uppercase tracking-wider mb-2">
                    Select Nepali / Global Payment Gateway
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {["eSewa", "Khalti", "ConnectIPS", "Stripe"].map((gw) => (
                      <button
                        key={gw}
                        type="button"
                        onClick={() => setPaymentGateway(gw as any)}
                        className={`py-2 px-3 text-[10px] font-bold rounded-xl border cursor-pointer transition-all text-center ${
                          paymentGateway === gw
                            ? "bg-rose-500/10 text-rose-400 border-rose-500/55 shadow-md"
                            : "bg-slate-950 text-slate-400 border-slate-800 hover:border-slate-700"
                        }`}
                      >
                        {gw === "eSewa" && "🟢 eSewa"}
                        {gw === "Khalti" && "🟣 Khalti"}
                        {gw === "ConnectIPS" && "🔵 ConnectIPS"}
                        {gw === "Stripe" && "💳 Stripe / Card"}
                      </button>
                    ))}
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isProcessingBuy}
                  className="w-full bg-gradient-to-r from-nepal-red to-rose-600 text-white font-extrabold py-3 rounded-xl text-xs transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Shield className="w-3.5 h-3.5" />
                  {isProcessingBuy ? "Encrypting transaction..." : `Pay NPR ${selectedPkg.priceNPR} via ${paymentGateway}`}
                </button>
              </form>
            )}
          </div>
        )}

        {/* Transaction History ledger */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 flex flex-col flex-1 max-h-[450px]">
          <h3 className="text-xs font-black text-white uppercase tracking-wider pb-3 border-b border-slate-800 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <History className="w-4 h-4 text-rose-500" /> Wallet Ledger
            </span>
            <span className="text-[10px] text-slate-500">Live Statements</span>
          </h3>

          <div className="flex-1 overflow-y-auto space-y-3 mt-3 pr-1 text-xs">
            {transactions.map((tx) => (
              <div key={tx.id} className="bg-slate-950 p-3 rounded-xl border border-slate-800/40 flex justify-between items-center">
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-extrabold text-slate-200 text-xs">{tx.type}</span>
                    <span className={`text-[9px] px-1.5 py-0.2 rounded-sm uppercase font-bold ${
                      tx.status === "Success" || tx.status === "Completed"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-amber-500/10 text-amber-400 animate-pulse"
                    }`}>
                      {tx.status}
                    </span>
                  </div>
                  <p className="text-[9px] text-slate-500">{tx.date} • Gateway: {tx.method}</p>
                </div>

                <span className={`text-xs font-black shrink-0 ${
                  tx.amount > 0 ? "text-emerald-400" : "text-rose-400"
                }`}>
                  {tx.amount > 0 ? "+" : ""}{tx.amount} Coins
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
