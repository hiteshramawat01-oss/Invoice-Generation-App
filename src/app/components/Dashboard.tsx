import { useState, useEffect } from "react";
import { Plus, FileText, Trash2, Eye, LogOut } from "lucide-react";
import { Button } from "./ui/button";
import { InvoiceData } from "./InvoiceForm";
import { OwnerSettings, OwnerDetails } from "./OwnerSettings";
import { MasterItemsList } from "./MasterItemsList";

interface DashboardProps {
  onCreateNew: () => void;
  onOpenInvoice: (invoice: InvoiceData) => void;
  ownerDetails: OwnerDetails;
  onSaveOwnerDetails: (details: OwnerDetails) => void;
  logo: string;
  brandColor: string;
  onBrandUpdate: (logo: string, brandColor: string) => void;
  onLogout: () => void;
  user: { id: string; email: string } | null;
}

export function Dashboard({
  onCreateNew,
  onOpenInvoice,
  ownerDetails,
  onSaveOwnerDetails,
  logo,
  brandColor,
  onBrandUpdate,
  onLogout,
  user,
}: DashboardProps) {
  const [savedInvoices, setSavedInvoices] = useState<InvoiceData[]>([]);

  // Load saved invoices from localStorage (user-specific)
  useEffect(() => {
    if (user) {
      const SAVED_INVOICES_KEY = `saved_invoices_${user.id}`;
      const saved = localStorage.getItem(SAVED_INVOICES_KEY);
      if (saved) {
        try {
          const invoices = JSON.parse(saved);
          // Sort by date, newest first
          invoices.sort((a: InvoiceData, b: InvoiceData) => {
            return new Date(b.date).getTime() - new Date(a.date).getTime();
          });
          setSavedInvoices(invoices);
        } catch (error) {
          console.error("Error loading invoices:", error);
        }
      }
    }
  }, [user]);

  const handleDeleteInvoice = (invoiceNumber: string) => {
    if (user) {
      const SAVED_INVOICES_KEY = `saved_invoices_${user.id}`;
      const updated = savedInvoices.filter(
        (inv) => inv.invoiceNumber !== invoiceNumber
      );
      setSavedInvoices(updated);
      localStorage.setItem(SAVED_INVOICES_KEY, JSON.stringify(updated));
    }
  };

  const calculateTotal = (invoice: InvoiceData) => {
    const subtotal = invoice.items.reduce(
      (sum, item) => sum + item.quantity * item.price,
      0
    );
    const tax = subtotal * (invoice.taxRate / 100);
    return subtotal + tax;
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Invoice Dashboard</h1>
            <p className="text-xs md:text-sm text-gray-600 mt-1">
              Manage and create invoices for {ownerDetails.shopName || "your business"}
            </p>
          </div>
          <div className="flex flex-wrap gap-2 w-full md:w-auto">
            <MasterItemsList user={user} />
            <OwnerSettings
              ownerDetails={ownerDetails}
              onSave={onSaveOwnerDetails}
              logo={logo}
              brandColor={brandColor}
              onBrandUpdate={onBrandUpdate}
            />
            <Button variant="outline" onClick={onLogout} size="sm">
              <LogOut className="w-4 h-4 mr-2" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Create New Button */}
        <Button
          onClick={onCreateNew}
          size="lg"
          className="w-full md:w-auto mb-8"
        >
          <Plus className="w-5 h-5 mr-2" />
          Create New Invoice
        </Button>

        {/* Saved Invoices */}
        <div>
          <h2 className="text-xl font-semibold mb-4">
            Saved Invoices ({savedInvoices.length})
          </h2>

          {savedInvoices.length === 0 ? (
            <div className="bg-white rounded-lg border-2 border-dashed border-gray-300 p-12 text-center">
              <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                No saved invoices yet
              </h3>
              <p className="text-gray-600 mb-4">
                Create your first invoice to get started
              </p>
              <Button onClick={onCreateNew}>
                <Plus className="w-4 h-4 mr-2" />
                Create Invoice
              </Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {savedInvoices.map((invoice) => (
                <div
                  key={invoice.invoiceNumber}
                  className="bg-white rounded-lg border p-4 hover:shadow-md transition-shadow"
                >
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h3 className="font-semibold text-lg">
                        {invoice.invoiceNumber}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {new Date(invoice.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onOpenInvoice(invoice)}
                        className="h-8 w-8 p-0"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDeleteInvoice(invoice.invoiceNumber)}
                        className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-2 mb-3">
                    <div>
                      <p className="text-xs text-gray-500">Customer</p>
                      <p className="text-sm font-medium">
                        {invoice.customerName}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Items</p>
                      <p className="text-sm">{invoice.items.length} items</p>
                    </div>
                  </div>
                  <div className="border-t pt-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total</span>
                      <span className="text-lg font-bold">
                        ₹{calculateTotal(invoice).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}