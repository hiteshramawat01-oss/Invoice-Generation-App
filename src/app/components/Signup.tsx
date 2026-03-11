import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Progress } from "./ui/progress";
import { Upload, Store, CreditCard, UserPlus, ArrowRight, ArrowLeft, AlertCircle, Eye, EyeOff } from "lucide-react";

interface SignupProps {
  onSignup: (email: string, password: string, businessDetails: any) => Promise<void>;
  onLoginClick: () => void;
  error?: string;
  loading?: boolean;
}

export function Signup({ onSignup, onLoginClick, error, loading }: SignupProps) {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    email: "",
    password: "",
    confirmPassword: "",
    shopName: "",
    shopAddress: "",
    shopPhone: "",
    shopEmail: "",
    paymentUPI: "",
    paymentInfo: "",
    brandColor: "#3b82f6",
    logo: "",
    paymentQRCode: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const updateField = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    if (errors[field]) {
      setErrors({ ...errors, [field]: "" });
    }
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateField("logo", reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleQRCodeUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateField("paymentQRCode", reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const validateStep = (currentStep: number): boolean => {
    const newErrors: Record<string, string> = {};

    if (currentStep === 1) {
      if (!formData.email.trim()) {
        newErrors.email = "Email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
        newErrors.email = "Please enter a valid email";
      }

      if (!formData.password) {
        newErrors.password = "Password is required";
      } else if (formData.password.length < 6) {
        newErrors.password = "Password must be at least 6 characters";
      }

      if (!formData.confirmPassword) {
        newErrors.confirmPassword = "Please confirm your password";
      } else if (formData.password !== formData.confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match";
      }
    }

    if (currentStep === 2) {
      if (!formData.shopName.trim()) {
        newErrors.shopName = "Shop name is required";
      }
      if (!formData.shopEmail.trim()) {
        newErrors.shopEmail = "Business email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.shopEmail)) {
        newErrors.shopEmail = "Please enter a valid email";
      }
      if (!formData.shopPhone.trim()) {
        newErrors.shopPhone = "Phone number is required";
      }
    }

    if (currentStep === 3) {
      if (!formData.paymentUPI.trim()) {
        newErrors.paymentUPI = "UPI ID is required for payment QR code";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      if (step < totalSteps) {
        setStep(step + 1);
      } else {
        handleSubmit();
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleSubmit = async () => {
    const businessDetails = {
      shopName: formData.shopName,
      shopAddress: formData.shopAddress,
      shopPhone: formData.shopPhone,
      shopEmail: formData.shopEmail,
      paymentUPI: formData.paymentUPI,
      paymentInfo: formData.paymentInfo,
      paymentQRCode: formData.paymentQRCode,
      brandColor: formData.brandColor,
      logo: formData.logo,
    };

    await onSignup(formData.email, formData.password, businessDetails);
  };

  const progressPercentage = (step / totalSteps) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg p-6 md:p-8">
        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex justify-between text-sm text-gray-600 mb-2">
            <span>Step {step} of {totalSteps}</span>
            <span>{Math.round(progressPercentage)}%</span>
          </div>
          <Progress value={progressPercentage} />
        </div>

        {/* Global Error */}
        {error && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-start gap-2">
            <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        {/* Step 1: Account Creation */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <UserPlus className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Create Your Account</h2>
              <p className="text-gray-600">Sign up to start creating invoices</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="email">Email Address *</Label>
                <Input
                  id="email"
                  type="email"
                  value={formData.email}
                  onChange={(e) => updateField("email", e.target.value)}
                  placeholder="your@email.com"
                  className={errors.email ? "border-red-500" : ""}
                  autoComplete="email"
                />
                {errors.email && (
                  <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                )}
              </div>

              <div>
                <Label htmlFor="password">Password *</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) => updateField("password", e.target.value)}
                    placeholder="At least 6 characters"
                    className={errors.password ? "border-red-500 pr-10" : "pr-10"}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.password && (
                  <p className="text-red-500 text-sm mt-1">{errors.password}</p>
                )}
              </div>

              <div>
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <div className="relative">
                  <Input
                    id="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    value={formData.confirmPassword}
                    onChange={(e) => updateField("confirmPassword", e.target.value)}
                    placeholder="Re-enter your password"
                    className={errors.confirmPassword ? "border-red-500 pr-10" : "pr-10"}
                    autoComplete="new-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {errors.confirmPassword && (
                  <p className="text-red-500 text-sm mt-1">{errors.confirmPassword}</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Business Info */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
                <Store className="w-8 h-8 text-purple-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Business Information</h2>
              <p className="text-gray-600">Tell us about your business</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="shopName">Business Name *</Label>
                <Input
                  id="shopName"
                  value={formData.shopName}
                  onChange={(e) => updateField("shopName", e.target.value)}
                  placeholder="My Awesome Store"
                  className={errors.shopName ? "border-red-500" : ""}
                />
                {errors.shopName && (
                  <p className="text-red-500 text-sm mt-1">{errors.shopName}</p>
                )}
              </div>

              <div>
                <Label htmlFor="shopEmail">Business Email *</Label>
                <Input
                  id="shopEmail"
                  type="email"
                  value={formData.shopEmail}
                  onChange={(e) => updateField("shopEmail", e.target.value)}
                  placeholder="shop@example.com"
                  className={errors.shopEmail ? "border-red-500" : ""}
                />
                {errors.shopEmail && (
                  <p className="text-red-500 text-sm mt-1">{errors.shopEmail}</p>
                )}
              </div>

              <div>
                <Label htmlFor="shopPhone">Phone Number *</Label>
                <Input
                  id="shopPhone"
                  type="tel"
                  value={formData.shopPhone}
                  onChange={(e) => updateField("shopPhone", e.target.value)}
                  placeholder="+91 98765 43210"
                  className={errors.shopPhone ? "border-red-500" : ""}
                />
                {errors.shopPhone && (
                  <p className="text-red-500 text-sm mt-1">{errors.shopPhone}</p>
                )}
              </div>

              <div>
                <Label htmlFor="shopAddress">Business Address</Label>
                <Input
                  id="shopAddress"
                  value={formData.shopAddress}
                  onChange={(e) => updateField("shopAddress", e.target.value)}
                  placeholder="123 Main St, City, State, PIN"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Payment Setup */}
        {step === 3 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <CreditCard className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Payment Information</h2>
              <p className="text-gray-600">Set up how customers can pay you</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="paymentUPI">UPI ID *</Label>
                <Input
                  id="paymentUPI"
                  value={formData.paymentUPI}
                  onChange={(e) => updateField("paymentUPI", e.target.value)}
                  placeholder="yourname@upi"
                  className={errors.paymentUPI ? "border-red-500" : ""}
                />
                {errors.paymentUPI && (
                  <p className="text-red-500 text-sm mt-1">{errors.paymentUPI}</p>
                )}
                <p className="text-xs text-gray-500 mt-2">
                  We'll generate a QR code on your invoices for easy payment
                </p>
              </div>

              {/* Divider */}
              <div className="relative py-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-gray-300"></div>
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-gray-500">OR</span>
                </div>
              </div>

              {/* QR Code Upload */}
              <div>
                <Label htmlFor="qr-upload">Upload Your Payment QR Code (Optional)</Label>
                <p className="text-xs text-gray-500 mb-2">
                  Already have a QR code from GPay, PhonePe, or Paytm? Upload it here
                </p>
                <div className="mt-2">
                  {formData.paymentQRCode ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center border-2 border-dashed border-green-300 rounded-lg p-4 bg-green-50">
                        <img
                          src={formData.paymentQRCode}
                          alt="QR Code preview"
                          className="max-h-40 object-contain"
                        />
                      </div>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => updateField("paymentQRCode", "")}
                      >
                        Remove QR Code
                      </Button>
                    </div>
                  ) : (
                    <label
                      htmlFor="qr-upload"
                      className="flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-600">Click to upload QR code</span>
                      <span className="text-xs text-gray-400 mt-1">PNG or JPG recommended</span>
                      <input
                        id="qr-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleQRCodeUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="paymentInfo">Additional Payment Details (Optional)</Label>
                <Input
                  id="paymentInfo"
                  value={formData.paymentInfo}
                  onChange={(e) => updateField("paymentInfo", e.target.value)}
                  placeholder="Bank account, payment terms, etc."
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Branding */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-indigo-100 rounded-full mb-4">
                <Upload className="w-8 h-8 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Brand Your Invoices</h2>
              <p className="text-gray-600">Add your logo and choose your brand color</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="logo-upload">Business Logo (Optional)</Label>
                <div className="mt-2">
                  {formData.logo ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center border-2 border-dashed rounded-lg p-4">
                        <img
                          src={formData.logo}
                          alt="Logo preview"
                          className="max-h-32 object-contain"
                        />
                      </div>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => updateField("logo", "")}
                      >
                        Remove Logo
                      </Button>
                    </div>
                  ) : (
                    <label
                      htmlFor="logo-upload"
                      className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-8 cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <Upload className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-sm text-gray-600">Click to upload logo</span>
                      <span className="text-xs text-gray-400 mt-1">PNG, JPG up to 5MB</span>
                      <input
                        id="logo-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              <div>
                <Label htmlFor="brandColor">Brand Color</Label>
                <div className="flex gap-3 items-center mt-2">
                  <input
                    id="brandColor"
                    type="color"
                    value={formData.brandColor}
                    onChange={(e) => updateField("brandColor", e.target.value)}
                    className="h-12 w-20 rounded border cursor-pointer"
                  />
                  <Input
                    value={formData.brandColor}
                    onChange={(e) => updateField("brandColor", e.target.value)}
                    placeholder="#3b82f6"
                    className="flex-1"
                  />
                </div>
                <p className="text-xs text-gray-500 mt-2">
                  This color will be used as an accent on your invoices
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 mt-8">
          {step > 1 && (
            <Button variant="outline" onClick={handleBack} className="flex-1" disabled={loading}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          )}
          <Button onClick={handleNext} className="flex-1" disabled={loading}>
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                Creating account...
              </>
            ) : step === totalSteps ? (
              <>
                <UserPlus className="w-4 h-4 mr-2" />
                Create Account
              </>
            ) : (
              <>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>

        {/* Skip Option for optional steps */}
        {step === 4 && (
          <div className="text-center mt-4">
            <button
              onClick={() => setStep(step + 1)}
              className="text-sm text-gray-500 hover:text-gray-700"
              disabled={loading}
            >
              Skip branding for now
            </button>
          </div>
        )}

        {/* Login Link */}
        {step === 1 && (
          <div className="text-center mt-6">
            <p className="text-sm text-gray-600">
              Already have an account?{" "}
              <button
                onClick={onLoginClick}
                className="text-blue-600 hover:text-blue-700 font-semibold"
                disabled={loading}
              >
                Sign In
              </button>
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
