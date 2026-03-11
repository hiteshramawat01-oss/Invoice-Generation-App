import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Progress } from "./ui/progress";
import { Upload, Store, CreditCard, CheckCircle2, ArrowRight, ArrowLeft } from "lucide-react";
import { OwnerDetails } from "./OwnerSettings";

interface OnboardingProps {
  onComplete: (details: OwnerDetails & { brandColor: string; logo: string }) => void;
}

export function Onboarding({ onComplete }: OnboardingProps) {
  const [step, setStep] = useState(1);
  const totalSteps = 4;

  const [formData, setFormData] = useState({
    shopName: "",
    shopAddress: "",
    shopPhone: "",
    shopEmail: "",
    paymentUPI: "",
    paymentInfo: "",
    brandColor: "#3b82f6",
    logo: "",
    paymentQRCode: "", // New field for uploaded QR code
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  const updateField = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
    // Clear error when user starts typing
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
      if (!formData.shopName.trim()) {
        newErrors.shopName = "Shop name is required";
      }
      if (!formData.shopEmail.trim()) {
        newErrors.shopEmail = "Email is required";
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
        handleComplete();
      }
    }
  };

  const handleBack = () => {
    if (step > 1) {
      setStep(step - 1);
    }
  };

  const handleComplete = () => {
    onComplete(formData);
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

        {/* Step 1: Business Info */}
        {step === 1 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4">
                <Store className="w-8 h-8 text-blue-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Welcome to Invoice Generator</h2>
              <p className="text-gray-600">Let's set up your business profile</p>
            </div>

            <div className="space-y-4">
              <div>
                <Label htmlFor="onboard-shopName">Business Name *</Label>
                <Input
                  id="onboard-shopName"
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
                <Label htmlFor="onboard-shopEmail">Email Address *</Label>
                <Input
                  id="onboard-shopEmail"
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
                <Label htmlFor="onboard-shopPhone">Phone Number *</Label>
                <Input
                  id="onboard-shopPhone"
                  type="tel"
                  value={formData.shopPhone}
                  onChange={(e) => updateField("shopPhone", e.target.value)}
                  placeholder="+1 234 567 8900"
                  className={errors.shopPhone ? "border-red-500" : ""}
                />
                {errors.shopPhone && (
                  <p className="text-red-500 text-sm mt-1">{errors.shopPhone}</p>
                )}
              </div>

              <div>
                <Label htmlFor="onboard-shopAddress">Business Address</Label>
                <Input
                  id="onboard-shopAddress"
                  value={formData.shopAddress}
                  onChange={(e) => updateField("shopAddress", e.target.value)}
                  placeholder="123 Main St, City, State, ZIP"
                />
              </div>
            </div>
          </div>
        )}

        {/* Step 2: Branding */}
        {step === 2 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
                <Upload className="w-8 h-8 text-purple-600" />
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
                <Label htmlFor="onboard-paymentUPI">UPI ID *</Label>
                <Input
                  id="onboard-paymentUPI"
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
                      <p className="text-xs text-center text-gray-600">
                        Your uploaded QR code will be used instead of generating one
                      </p>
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
                <Label htmlFor="onboard-paymentInfo">Additional Payment Details (Optional)</Label>
                <Input
                  id="onboard-paymentInfo"
                  value={formData.paymentInfo}
                  onChange={(e) => updateField("paymentInfo", e.target.value)}
                  placeholder="Bank account, payment terms, etc."
                />
                <p className="text-xs text-gray-500 mt-2">
                  This will be displayed on your invoices
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Completion */}
        {step === 4 && (
          <div className="space-y-6">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <CheckCircle2 className="w-8 h-8 text-green-600" />
              </div>
              <h2 className="text-2xl font-bold mb-2">All Set! 🎉</h2>
              <p className="text-gray-600">Review your information before we get started</p>
            </div>

            <Card className="p-4 bg-gray-50 space-y-3">
              <div>
                <p className="text-sm text-gray-600">Business Name</p>
                <p className="font-semibold">{formData.shopName}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Email</p>
                <p className="font-semibold">{formData.shopEmail}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Phone</p>
                <p className="font-semibold">{formData.shopPhone}</p>
              </div>
              {formData.shopAddress && (
                <div>
                  <p className="text-sm text-gray-600">Address</p>
                  <p className="font-semibold">{formData.shopAddress}</p>
                </div>
              )}
              <div>
                <p className="text-sm text-gray-600">UPI ID</p>
                <p className="font-semibold">{formData.paymentUPI}</p>
              </div>
              {formData.paymentQRCode && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Payment QR Code</p>
                  <img src={formData.paymentQRCode} alt="QR Code" className="max-h-20 object-contain" />
                </div>
              )}
              {formData.logo && (
                <div>
                  <p className="text-sm text-gray-600 mb-2">Logo</p>
                  <img src={formData.logo} alt="Logo" className="max-h-16 object-contain" />
                </div>
              )}
              <div>
                <p className="text-sm text-gray-600">Brand Color</p>
                <div className="flex items-center gap-2">
                  <div
                    className="w-8 h-8 rounded border"
                    style={{ backgroundColor: formData.brandColor }}
                  />
                  <p className="font-semibold">{formData.brandColor}</p>
                </div>
              </div>
            </Card>

            <p className="text-sm text-center text-gray-600">
              You can always update these settings later from the app
            </p>
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-3 mt-8">
          {step > 1 && (
            <Button variant="outline" onClick={handleBack} className="flex-1">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          )}
          <Button onClick={handleNext} className="flex-1">
            {step === totalSteps ? (
              <>
                <CheckCircle2 className="w-4 h-4 mr-2" />
                Get Started
              </>
            ) : (
              <>
                Next
                <ArrowRight className="w-4 h-4 ml-2" />
              </>
            )}
          </Button>
        </div>

        {/* Skip Option (only on steps 2 and optional fields) */}
        {step === 2 && (
          <div className="text-center mt-4">
            <button
              onClick={() => setStep(step + 1)}
              className="text-sm text-gray-500 hover:text-gray-700"
            >
              Skip for now
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}