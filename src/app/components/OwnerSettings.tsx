import { Settings, X, Upload } from "lucide-react";
import { useState } from "react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./ui/dialog";

export interface OwnerDetails {
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  shopEmail: string;
  paymentUPI: string;
  paymentInfo: string;
  paymentQRCode?: string;
}

interface OwnerSettingsProps {
  ownerDetails: OwnerDetails;
  onSave: (details: OwnerDetails) => void;
  logo?: string;
  brandColor?: string;
  onBrandUpdate?: (logo: string, brandColor: string) => void;
}

export function OwnerSettings({ ownerDetails, onSave, logo = "", brandColor = "#3b82f6", onBrandUpdate }: OwnerSettingsProps) {
  const [open, setOpen] = useState(false);
  const [details, setDetails] = useState<OwnerDetails>(ownerDetails);
  const [currentLogo, setCurrentLogo] = useState(logo);
  const [currentBrandColor, setCurrentBrandColor] = useState(brandColor);

  const handleSave = () => {
    onSave(details);
    if (onBrandUpdate) {
      onBrandUpdate(currentLogo, currentBrandColor);
    }
    setOpen(false);
  };

  const updateField = (field: keyof OwnerDetails, value: string) => {
    setDetails({ ...details, [field]: value });
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCurrentLogo(reader.result as string);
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

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          <Settings className="w-4 h-4" />
          Shop Settings
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Shop Owner Details</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <Card className="p-4">
            <h3 className="font-semibold mb-3 text-sm">Business Information</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="settings-shopName">Shop Name *</Label>
                <Input
                  id="settings-shopName"
                  value={details.shopName}
                  onChange={(e) => updateField("shopName", e.target.value)}
                  placeholder="My Store"
                />
              </div>
              <div>
                <Label htmlFor="settings-shopAddress">Address</Label>
                <Input
                  id="settings-shopAddress"
                  value={details.shopAddress}
                  onChange={(e) => updateField("shopAddress", e.target.value)}
                  placeholder="123 Main St, City, State"
                />
              </div>
              <div>
                <Label htmlFor="settings-shopPhone">Phone</Label>
                <Input
                  id="settings-shopPhone"
                  type="tel"
                  value={details.shopPhone}
                  onChange={(e) => updateField("shopPhone", e.target.value)}
                  placeholder="+1 234 567 8900"
                />
              </div>
              <div>
                <Label htmlFor="settings-shopEmail">Email</Label>
                <Input
                  id="settings-shopEmail"
                  type="email"
                  value={details.shopEmail}
                  onChange={(e) => updateField("shopEmail", e.target.value)}
                  placeholder="shop@example.com"
                />
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="font-semibold mb-3 text-sm">Branding</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="settings-logo">Business Logo</Label>
                <div className="mt-2">
                  {currentLogo ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center border-2 border-dashed rounded-lg p-4">
                        <img
                          src={currentLogo}
                          alt="Logo preview"
                          className="max-h-20 object-contain"
                        />
                      </div>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => setCurrentLogo("")}
                        size="sm"
                      >
                        Remove Logo
                      </Button>
                    </div>
                  ) : (
                    <label
                      htmlFor="settings-logo"
                      className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <Upload className="w-6 h-6 text-gray-400 mb-1" />
                      <span className="text-xs text-gray-600">Click to upload</span>
                      <input
                        id="settings-logo"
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
                <Label htmlFor="settings-brandColor">Brand Color</Label>
                <div className="flex gap-2 items-center mt-2">
                  <input
                    id="settings-brandColor"
                    type="color"
                    value={currentBrandColor}
                    onChange={(e) => setCurrentBrandColor(e.target.value)}
                    className="h-10 w-16 rounded border cursor-pointer"
                  />
                  <Input
                    value={currentBrandColor}
                    onChange={(e) => setCurrentBrandColor(e.target.value)}
                    placeholder="#3b82f6"
                    className="flex-1"
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card className="p-4">
            <h3 className="font-semibold mb-3 text-sm">Payment Information</h3>
            <div className="space-y-3">
              <div>
                <Label htmlFor="settings-paymentUPI">UPI ID / Payment Link</Label>
                <Input
                  id="settings-paymentUPI"
                  value={details.paymentUPI}
                  onChange={(e) => updateField("paymentUPI", e.target.value)}
                  placeholder="yourname@upi or payment link"
                />
                <p className="text-xs text-gray-500 mt-1">
                  This will generate a QR code on invoices
                </p>
              </div>
              <div>
                <Label htmlFor="settings-paymentInfo">Additional Payment Info</Label>
                <Input
                  id="settings-paymentInfo"
                  value={details.paymentInfo}
                  onChange={(e) => updateField("paymentInfo", e.target.value)}
                  placeholder="Bank details, payment terms, etc."
                />
              </div>
              <div>
                <Label htmlFor="settings-paymentQRCode">Payment QR Code</Label>
                <div className="mt-2">
                  {details.paymentQRCode ? (
                    <div className="space-y-3">
                      <div className="flex items-center justify-center border-2 border-dashed rounded-lg p-4">
                        <img
                          src={details.paymentQRCode}
                          alt="QR Code preview"
                          className="max-h-20 object-contain"
                        />
                      </div>
                      <Button
                        variant="outline"
                        className="w-full"
                        onClick={() => updateField("paymentQRCode", "")}
                        size="sm"
                      >
                        Remove QR Code
                      </Button>
                    </div>
                  ) : (
                    <label
                      htmlFor="settings-paymentQRCode"
                      className="flex flex-col items-center justify-center border-2 border-dashed rounded-lg p-6 cursor-pointer hover:bg-gray-50 transition-colors"
                    >
                      <Upload className="w-6 h-6 text-gray-400 mb-1" />
                      <span className="text-xs text-gray-600">Click to upload</span>
                      <input
                        id="settings-paymentQRCode"
                        type="file"
                        accept="image/*"
                        onChange={handleQRCodeUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </div>

        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setOpen(false)} className="flex-1">
            Cancel
          </Button>
          <Button onClick={handleSave} className="flex-1">
            Save Details
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}