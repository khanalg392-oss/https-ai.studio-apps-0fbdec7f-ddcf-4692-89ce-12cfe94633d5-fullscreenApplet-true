import React, { useState } from "react";
import { Phone, Mail, Shield, CheckCircle2, Flame, HelpCircle } from "lucide-react";

interface AuthScreenProps {
  onLoginSuccess: (username: string) => void;
}

export default function AuthScreen({ onLoginSuccess }: AuthScreenProps) {
  const [loginMethod, setLoginMethod] = useState<"phone" | "email">("phone");
  const [inputValue, setInputValue] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpValue, setOtpValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue) {
      setError("Please fill in the required field.");
      return;
    }
    setError("");
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      setOtpSent(true);
      setSuccessMsg(`Simulated OTP sent successfully! Use code '1950' to login.`);
    }, 1000);
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    setTimeout(() => {
      setIsLoading(false);
      if (otpValue === "1950" || otpValue === "1234") {
        setSuccessMsg("Logged in successfully!");
        setTimeout(() => {
          onLoginSuccess(inputValue || "nepali_patriot");
        }, 500);
      } else {
        setError("Invalid OTP! Try '1950' (the year of Nepal-India treaty) or '1234'.");
      }
    }, 1000);
  };

  const handleSocialLogin = (provider: string) => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
      onLoginSuccess(`${provider.toLowerCase()}_user`);
    }, 800);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-4 relative overflow-hidden font-sans">
      {/* Mountain outline effect */}
      <div className="absolute inset-0 opacity-10 pointer-events-none flex items-end justify-center select-none">
        <svg className="w-full max-w-5xl h-96 fill-current text-white" viewBox="0 0 1440 320" preserveAspectRatio="none">
          <path d="M0,160L80,186.7C160,213,320,267,480,245.3C640,224,800,128,960,112C1120,96,1280,160,1360,192L1440,224L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"></path>
        </svg>
      </div>

      <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-8 relative z-10 shadow-2xl">
        {/* Brand logo header */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-gradient-to-tr from-nepal-red to-rose-500 rounded-2xl flex items-center justify-center shadow-lg shadow-rose-900/40 border border-gold-accent/40 mb-3 animate-pulse">
            <span className="text-white font-display font-extrabold text-2xl tracking-wider">NL+</span>
          </div>
          <h1 className="text-3xl font-display font-extrabold text-white tracking-tight text-center">
            NepLive<span className="text-nepal-red">+</span>
          </h1>
          <p className="text-xs text-slate-400 mt-2 tracking-wide text-center uppercase">
            Sagarmatha to the World • Global Nepali Super App
          </p>
        </div>

        {/* Info panel */}
        {successMsg && (
          <div className="bg-emerald-950/50 border border-emerald-800 text-emerald-300 p-4 rounded-xl text-xs mb-6 flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <div>{successMsg}</div>
          </div>
        )}

        {error && (
          <div className="bg-red-950/50 border border-red-900 text-red-300 p-4 rounded-xl text-xs mb-6 flex items-center gap-3">
            <Shield className="w-5 h-5 text-red-400 shrink-0" />
            <div>{error}</div>
          </div>
        )}

        {/* Normal login block */}
        {!otpSent ? (
          <div>
            {/* Toggle login modes */}
            <div className="flex bg-slate-950 p-1 rounded-xl mb-6 border border-slate-800">
              <button
                type="button"
                className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                  loginMethod === "phone"
                    ? "bg-nepal-red text-white shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
                onClick={() => {
                  setLoginMethod("phone");
                  setInputValue("");
                  setError("");
                }}
              >
                <div className="flex items-center justify-center gap-2">
                  <Phone className="w-3.5 h-3.5" />
                  Phone OTP
                </div>
              </button>
              <button
                type="button"
                className={`flex-1 py-2.5 text-xs font-semibold rounded-lg transition-all ${
                  loginMethod === "email"
                    ? "bg-nepal-red text-white shadow-md"
                    : "text-slate-400 hover:text-white"
                }`}
                onClick={() => {
                  setLoginMethod("email");
                  setInputValue("");
                  setError("");
                }}
              >
                <div className="flex items-center justify-center gap-2">
                  <Mail className="w-3.5 h-3.5" />
                  Email Address
                </div>
              </button>
            </div>

            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  {loginMethod === "phone" ? "Mobile Number" : "Email Address"}
                </label>
                <div className="relative">
                  {loginMethod === "phone" ? (
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <span className="text-xs font-bold text-slate-400 border-r border-slate-800 pr-2 mr-1">
                        +977
                      </span>
                    </div>
                  ) : null}
                  <input
                    type={loginMethod === "phone" ? "tel" : "email"}
                    required
                    placeholder={
                      loginMethod === "phone" ? "98XXXXXXXX" : "name@domain.com"
                    }
                    className={`w-full bg-slate-950 border border-slate-800 rounded-xl py-3 text-sm text-white focus:outline-none focus:border-nepal-red focus:ring-1 focus:ring-nepal-red transition-all ${
                      loginMethod === "phone" ? "pl-16" : "pl-4"
                    }`}
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                  />
                </div>
                {loginMethod === "phone" && (
                  <p className="text-[10px] text-slate-400 mt-1.5">
                    Supports OTP for both domestic Ncell/NTC & international roamers.
                  </p>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-nepal-red to-rose-600 hover:to-rose-700 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-all shadow-md active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>Send OTP Verification Code</>
                )}
              </button>
            </form>
          </div>
        ) : (
          <div>
            <form onSubmit={handleVerifyOtp} className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Enter 4-Digit OTP Code
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setOtpSent(false);
                      setOtpValue("");
                      setError("");
                    }}
                    className="text-[11px] text-rose-400 hover:underline"
                  >
                    Change Contact Info
                  </button>
                </div>
                <input
                  type="text"
                  maxLength={4}
                  required
                  placeholder="e.g. 1950"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 px-4 text-center tracking-[1em] font-mono text-xl text-gold-accent focus:outline-none focus:border-nepal-red focus:ring-1 focus:ring-nepal-red transition-all"
                  value={otpValue}
                  onChange={(e) => setOtpValue(e.target.value)}
                />
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full bg-gradient-to-r from-nepal-red to-rose-600 text-white font-semibold py-3 px-4 rounded-xl text-sm transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  "Verify & Log In Securely"
                )}
              </button>
            </form>
          </div>
        )}

        {/* Divider */}
        <div className="flex items-center my-6">
          <div className="flex-1 border-t border-slate-800"></div>
          <span className="px-3 text-[10px] text-slate-500 uppercase tracking-widest font-bold">
            Or Sign In With
          </span>
          <div className="flex-1 border-t border-slate-800"></div>
        </div>

        {/* Social logins */}
        <div className="grid grid-cols-3 gap-3">
          <button
            onClick={() => handleSocialLogin("Google")}
            className="flex flex-col items-center justify-center py-2.5 px-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-800/40 transition-all cursor-pointer"
          >
            <span className="font-extrabold text-red-500 text-sm">G</span>
            <span className="text-[10px] mt-1 font-semibold">Google</span>
          </button>
          <button
            onClick={() => handleSocialLogin("Facebook")}
            className="flex flex-col items-center justify-center py-2.5 px-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-800/40 transition-all cursor-pointer"
          >
            <span className="font-extrabold text-blue-500 text-sm">F</span>
            <span className="text-[10px] mt-1 font-semibold">Facebook</span>
          </button>
          <button
            onClick={() => handleSocialLogin("Apple")}
            className="flex flex-col items-center justify-center py-2.5 px-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-slate-300 hover:text-white hover:bg-slate-800/40 transition-all cursor-pointer"
          >
            <span className="font-extrabold text-white text-sm"></span>
            <span className="text-[10px] mt-1 font-semibold">Apple ID</span>
          </button>
        </div>

        {/* Disclaimer / Secure Lock */}
        <div className="mt-8 flex items-center justify-center gap-2 text-slate-500 text-[10px]">
          <Shield className="w-3 h-3 text-gold-accent" />
          <span>AES-256 Multi-Factor Securitized Tunnel</span>
        </div>
      </div>
    </div>
  );
}
