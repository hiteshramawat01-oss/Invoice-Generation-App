import { useState, useEffect } from "react";
import { InvoiceForm, InvoiceData } from "./components/InvoiceForm";
import { InvoicePreview } from "./components/InvoicePreviewOption2";
import { OwnerSettings, OwnerDetails } from "./components/OwnerSettings";
import { Login } from "./components/Login";
import { Signup } from "./components/Signup";
import { Dashboard } from "./components/Dashboard";
import { AdminLogin } from "./components/AdminLogin";
import { AdminDashboard } from "./components/AdminDashboard";
import { Button } from "./components/ui/button";
import { ArrowLeft, Shield } from "lucide-react";
import { supabase } from "/utils/supabase/client";
import { projectId, publicAnonKey } from "/utils/supabase/info";

// Local storage keys
const LAST_INVOICE_NUMBER_KEY = "last_invoice_number";

interface BrandSettings {
  logo: string;
  brandColor: string;
}

type AppView = "login" | "signup" | "dashboard" | "form" | "preview" | "admin-login" | "admin-dashboard";

interface User {
  id: string;
  email: string;
}

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>("login");
  const [user, setUser] = useState<User | null>(null);
  const [accessToken, setAccessToken] = useState<string>("");
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const [isAdmin, setIsAdmin] = useState(false);
  
  // Business details and brand settings
  const [ownerDetails, setOwnerDetails] = useState<OwnerDetails>({
    shopName: "",
    shopAddress: "",
    shopPhone: "",
    shopEmail: "",
    paymentUPI: "",
    paymentInfo: "",
    paymentQRCode: "",
  });

  const [brandSettings, setBrandSettings] = useState<BrandSettings>({
    logo: "",
    brandColor: "#3b82f6",
  });

  // Check for existing session on load
  useEffect(() => {
    checkSession();
  }, []);

  const checkSession = async () => {
    try {
      const { data: { session }, error } = await supabase.auth.getSession();
      
      if (error) {
        console.error("Session check error:", error);
        setLoading(false);
        return;
      }

      if (session?.user && session?.access_token) {
        setUser({ id: session.user.id, email: session.user.email || "" });
        setAccessToken(session.access_token);
        
        // Load user details from server
        await loadUserDetails(session.access_token);
        
        setCurrentView("dashboard");
      }
    } catch (error) {
      console.error("Session check error:", error);
    } finally {
      setLoading(false);
    }
  };

  const loadUserDetails = async (token: string) => {
    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-53d1d424/user/details`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        if (data.businessDetails) {
          const details = data.businessDetails;
          setOwnerDetails({
            shopName: details.shopName || "",
            shopAddress: details.shopAddress || "",
            shopPhone: details.shopPhone || "",
            shopEmail: details.shopEmail || "",
            paymentUPI: details.paymentUPI || "",
            paymentInfo: details.paymentInfo || "",
            paymentQRCode: details.paymentQRCode || "",
          });
          setBrandSettings({
            logo: details.logo || "",
            brandColor: details.brandColor || "#3b82f6",
          });
        }
      }
    } catch (error) {
      console.error("Error loading user details:", error);
    }
  };

  const handleLogin = async (email: string, password: string) => {
    setAuthError("");
    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error("Login error:", error);
        
        // If it's the demo account and doesn't exist, create it automatically
        if (email === "demo@shopinvoice.com" && password === "demo123456") {
          console.log("Demo account doesn't exist, creating it now...");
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
            await handleSignup(email, password, demoBusinessDetails);
            setLoading(false);
            return; // handleSignup will log the user in
          } catch (signupError) {
            console.error("Failed to create demo account:", signupError);
            setAuthError("Failed to create demo account. Please try signing up manually.");
            setLoading(false);
            return;
          }
        }
        
        setAuthError(error.message);
        setLoading(false);
        return;
      }

      if (data.session?.user && data.session?.access_token) {
        setUser({ id: data.session.user.id, email: data.session.user.email || "" });
        setAccessToken(data.session.access_token);
        
        // Load user details
        await loadUserDetails(data.session.access_token);
        
        setCurrentView("dashboard");
      } else {
        console.error("Login error: No session or access token returned");
        setAuthError("Login failed. Please try again.");
      }
    } catch (error) {
      console.error("Login error:", error);
      setAuthError("Login failed. Please check your credentials and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (email: string, password: string, businessDetails: any) => {
    setAuthError("");
    setLoading(true);

    try {
      console.log("Calling signup endpoint with email:", email);
      
      // Call server signup endpoint
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-53d1d424/signup`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({
            email,
            password,
            businessDetails,
          }),
        }
      );

      const data = await response.json();
      console.log("Signup response:", data);

      if (!response.ok) {
        console.error("Signup failed with status:", response.status, "data:", data);
        setAuthError(data.error || "Signup failed");
        setLoading(false);
        return;
      }

      console.log("Signup successful, attempting auto-login...");
      
      // Auto-login after signup
      await handleLogin(email, password);
    } catch (error) {
      console.error("Signup error:", error);
      setAuthError("Signup failed. Please try again.");
      setLoading(false);
    }
  };

  const handleAdminLogin = (username: string, password: string) => {
    setAuthError("");
    setLoading(true);

    // Simple admin credentials check (for demo purposes)
    if (username === "admin" && password === "admin123") {
      setIsAdmin(true);
      setCurrentView("admin-dashboard");
      setLoading(false);
    } else {
      setAuthError("Invalid admin credentials");
      setLoading(false);
    }
  };

  const handleAdminLogout = () => {
    setIsAdmin(false);
    setCurrentView("login");
    setAuthError("");
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
      setAccessToken("");
      setOwnerDetails({
        shopName: "",
        shopAddress: "",
        shopPhone: "",
        shopEmail: "",
        paymentUPI: "",
        paymentInfo: "",
        paymentQRCode: "",
      });
      setBrandSettings({ logo: "", brandColor: "#3b82f6" });
      setCurrentView("login");
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  const handleSaveOwnerDetails = async (details: OwnerDetails) => {
    setOwnerDetails(details);
    
    // Update invoice data with new owner details
    setInvoiceData((prev) => ({
      ...prev,
      shopName: details.shopName,
      shopAddress: details.shopAddress,
      shopPhone: details.shopPhone,
      shopEmail: details.shopEmail,
      paymentUPI: details.paymentUPI,
      paymentInfo: details.paymentInfo,
      paymentQRCode: details.paymentQRCode,
    }));

    // Save to server
    if (accessToken) {
      try {
        const businessDetails = {
          ...details,
          ...brandSettings,
        };

        await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-53d1d424/user/details`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ businessDetails }),
          }
        );
      } catch (error) {
        console.error("Error saving owner details:", error);
      }
    }
  };

  const handleBrandUpdate = async (logo: string, brandColor: string) => {
    const brandData = { logo, brandColor };
    setBrandSettings(brandData);

    // Save to server
    if (accessToken) {
      try {
        const businessDetails = {
          ...ownerDetails,
          ...brandData,
        };

        await fetch(
          `https://${projectId}.supabase.co/functions/v1/make-server-53d1d424/user/details`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${accessToken}`,
            },
            body: JSON.stringify({ businessDetails }),
          }
        );
      } catch (error) {
        console.error("Error saving brand settings:", error);
      }
    }
  };

  // Generate next invoice number (user-specific)
  const getNextInvoiceNumber = () => {
    if (!user) return "INV-001";
    
    const key = `${LAST_INVOICE_NUMBER_KEY}_${user.id}`;
    const lastNumber = localStorage.getItem(key);
    if (lastNumber) {
      const match = lastNumber.match(/(\d+)$/);
      if (match) {
        const nextNum = parseInt(match[1]) + 1;
        return `INV-${String(nextNum).padStart(3, "0")}`;
      }
    }
    return "INV-001";
  };

  const [invoiceData, setInvoiceData] = useState<InvoiceData>(() => ({
    invoiceNumber: "INV-001",
    date: new Date().toISOString().split("T")[0],
    shopName: "",
    shopAddress: "",
    shopPhone: "",
    shopEmail: "",
    paymentUPI: "",
    paymentInfo: "",
    paymentQRCode: "",
    customerName: "",
    customerAddress: "",
    customerPhone: "",
    items: [],
    taxRate: 0,
    notes: "",
  }));

  // Save invoice number when creating a new invoice
  const handlePreview = () => {
    if (user) {
      const key = `${LAST_INVOICE_NUMBER_KEY}_${user.id}`;
      localStorage.setItem(key, invoiceData.invoiceNumber);
    }
    setCurrentView("preview");
  };

  // Create new invoice
  const handleNewInvoice = () => {
    setCurrentView("form");
    setInvoiceData({
      invoiceNumber: getNextInvoiceNumber(),
      date: new Date().toISOString().split("T")[0],
      shopName: ownerDetails.shopName,
      shopAddress: ownerDetails.shopAddress,
      shopPhone: ownerDetails.shopPhone,
      shopEmail: ownerDetails.shopEmail,
      paymentUPI: ownerDetails.paymentUPI,
      paymentInfo: ownerDetails.paymentInfo,
      paymentQRCode: ownerDetails.paymentQRCode,
      customerName: "",
      customerAddress: "",
      customerPhone: "",
      items: [],
      taxRate: 0,
      notes: "",
    });
  };

  // Open existing invoice
  const handleOpenInvoice = (invoice: InvoiceData) => {
    setInvoiceData(invoice);
    setCurrentView("preview");
  };

  // Save and close invoice
  const handleSaveAndClose = () => {
    setCurrentView("dashboard");
  };

  // Show loading screen while checking session
  if (loading && currentView === "login") {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  // Show login/signup screens if not authenticated
  if (currentView === "login") {
    return (
      <div>
        <Login
          onLogin={handleLogin}
          onSignupClick={() => setCurrentView("signup")}
          onQuickSignup={handleSignup}
          error={authError}
          loading={loading}
        />
        {/* Admin Portal Button */}
        <div className="fixed bottom-4 right-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentView("admin-login")}
            className="shadow-lg"
          >
            <Shield className="w-4 h-4 mr-2" />
            Admin Portal
          </Button>
        </div>
      </div>
    );
  }

  if (currentView === "admin-login") {
    return (
      <div>
        <AdminLogin
          onAdminLogin={handleAdminLogin}
          error={authError}
          loading={loading}
        />
        {/* Back to User Login Button */}
        <div className="fixed bottom-4 left-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setCurrentView("login");
              setAuthError("");
            }}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to User Login
          </Button>
        </div>
      </div>
    );
  }

  if (currentView === "admin-dashboard") {
    return <AdminDashboard onLogout={handleAdminLogout} />;
  }

  if (currentView === "signup") {
    return (
      <Signup
        onSignup={handleSignup}
        onLoginClick={() => {
          setCurrentView("login");
          setAuthError("");
        }}
        error={authError}
        loading={loading}
      />
    );
  }

  // Main app (authenticated)
  return (
    <div className="min-h-screen bg-gray-50">
      {currentView === "dashboard" ? (
        <Dashboard
          onCreateNew={handleNewInvoice}
          onOpenInvoice={handleOpenInvoice}
          ownerDetails={ownerDetails}
          onSaveOwnerDetails={handleSaveOwnerDetails}
          logo={brandSettings.logo}
          brandColor={brandSettings.brandColor}
          onBrandUpdate={handleBrandUpdate}
          onLogout={handleLogout}
          user={user}
        />
      ) : currentView === "preview" ? (
        <InvoicePreview
          invoiceData={invoiceData}
          onBack={() => setCurrentView("form")}
          onSaveAndClose={handleSaveAndClose}
          logo={brandSettings.logo}
          brandColor={brandSettings.brandColor}
          userId={user?.id}
        />
      ) : (
        <>
          {/* Header - Fixed at top */}
          <div className="sticky top-0 z-20 bg-white border-b p-4 flex justify-between items-center">
            <div className="flex items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentView("dashboard")}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to Dashboard
              </Button>
            </div>
            <OwnerSettings
              ownerDetails={ownerDetails}
              onSave={handleSaveOwnerDetails}
              logo={brandSettings.logo}
              brandColor={brandSettings.brandColor}
              onBrandUpdate={handleBrandUpdate}
            />
          </div>
          
          <InvoiceForm
            invoiceData={invoiceData}
            onChange={setInvoiceData}
            onPreview={handlePreview}
            onCancel={() => setCurrentView("dashboard")}
            user={user}
          />
        </>
      )}
    </div>
  );
}