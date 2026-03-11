import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { LogIn, AlertCircle, Zap } from "lucide-react";

interface LoginProps {
  onLogin: (email: string, password: string) => Promise<void>;
  onSignupClick: () => void;
  onQuickSignup?: (email: string, password: string, businessDetails: any) => Promise<void>;
  error?: string;
  loading?: boolean;
}

export function Login({ onLogin, onSignupClick, onQuickSignup, error, loading }: LoginProps) {
  const [email, setEmail] = useState("demo@shopinvoice.com");
  const [password, setPassword] = useState("demo123456");
  const [localError, setLocalError] = useState("");
  const [creatingTest, setCreatingTest] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError("");

    if (!email || !password) {
      setLocalError("Please enter both email and password");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setLocalError("Please enter a valid email address");
      return;
    }

    try {
      await onLogin(email, password);
    } catch (err) {
      setLocalError("Login failed. Please try again.");
    }
  };

  const handleCreateTestAccount = async () => {
    if (!onQuickSignup) return;
    
    setCreatingTest(true);
    setLocalError("");
    
    const timestamp = Date.now();
    const testEmail = `test${timestamp}@example.com`;
    const testPassword = "test123456";
    
    const testBusinessDetails = {
      shopName: "My Test Shop",
      shopAddress: "123 Test Street, Test City, TS 12345",
      shopPhone: "+91 98765 43210",
      shopEmail: testEmail,
      paymentUPI: "testshop@upi",
      paymentInfo: "Payment on delivery accepted",
      paymentQRCode: "",
      brandColor: "#3b82f6",
      logo: "",
    };

    try {
      await onQuickSignup(testEmail, testPassword, testBusinessDetails);
    } catch (err) {
      setLocalError("Failed to create test account. Please try again.");
    } finally {
      setCreatingTest(false);
    }
  };

  const handleCreateDemoAccount = async () => {
    if (!onQuickSignup) return;
    
    setCreatingTest(true);
    setLocalError("");
    
    // Fixed demo credentials
    const demoEmail = "demo@shopinvoice.com";
    const demoPassword = "demo123456";
    
    const demoBusinessDetails = {
      shopName: "Premium Electronics Store",
      shopAddress: "45 MG Road, Bangalore, Karnataka 560001",
      shopPhone: "+91 98765 43210",
      shopEmail: "contact@premiumelectronics.com",
      paymentUPI: "premiumstore@paytm",
      paymentInfo: "We accept Cash, UPI, Cards, and Net Banking",
      paymentQRCode: "",
      brandColor: "#7c3aed",
      logo: "",
    };

    try {
      await onQuickSignup(demoEmail, demoPassword, demoBusinessDetails);
    } catch (err) {
      // If account exists, try to login instead
      try {
        await onLogin(demoEmail, demoPassword);
      } catch (loginErr) {
        setLocalError("Demo account setup failed. Please try manual signup.");
      }
    } finally {
      setCreatingTest(false);
    }
  };

  const displayError = error || localError;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
            <LogIn className="w-8 h-8 text-blue-600" />
          </div>
          <h1 className="text-3xl font-bold mb-2">Welcome Back</h1>
          <p className="text-gray-600">Sign in to your invoice account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {displayError && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
              <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <p className="text-sm">{displayError}</p>
            </div>
          )}

          <div>
            <Label htmlFor="email">Email Address</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="shop@example.com"
              disabled={loading}
              autoComplete="email"
            />
          </div>

          <div>
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              disabled={loading}
              autoComplete="current-password"
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Signing in...
              </>
            ) : (
              <>
                <LogIn className="w-4 h-4 mr-2" />
                Sign In
              </>
            )}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            Don't have an account?{" "}
            <button
              onClick={onSignupClick}
              className="text-blue-600 hover:text-blue-700 font-semibold"
              disabled={loading}
            >
              Sign Up
            </button>
          </p>
        </div>

        {onQuickSignup && (
          <>
            <div className="my-6 flex items-center gap-4">
              <div className="flex-1 h-px bg-gray-300" />
              <span className="text-sm text-gray-500 font-medium">Quick Start</span>
              <div className="flex-1 h-px bg-gray-300" />
            </div>

            <div className="space-y-3">
              <Button
                type="button"
                variant="outline"
                className="w-full border-purple-200 hover:bg-purple-50 hover:border-purple-300"
                onClick={handleCreateDemoAccount}
                disabled={loading || creatingTest}
              >
                {creatingTest ? (
                  <>
                    <div className="w-4 h-4 border-2 border-purple-600 border-t-transparent rounded-full animate-spin mr-2" />
                    Setting up...
                  </>
                ) : (
                  <>
                    <Zap className="w-4 h-4 mr-2 text-purple-600" />
                    <span className="text-purple-700 font-semibold">Use Demo Account</span>
                  </>
                )}
              </Button>
              
              <p className="text-xs text-gray-500 text-center px-4">
                Creates "Premium Electronics Store" demo account<br />
                <span className="font-mono bg-gray-100 px-2 py-0.5 rounded">demo@shopinvoice.com</span>
              </p>
            </div>
          </>
        )}
      </Card>
    </div>
  );
}