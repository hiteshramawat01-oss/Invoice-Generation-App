import { ArrowLeft, Printer, Save, Download } from "lucide-react";
import { Button } from "./ui/button";
import { InvoiceData } from "./InvoiceForm";
import { QRCodeSVG } from "qrcode.react";
import html2pdf from "html2pdf.js";

interface InvoicePreviewProps {
  invoiceData: InvoiceData;
  onBack: () => void;
  onSaveAndClose?: () => void;
  logo?: string;
  brandColor?: string;
  userId?: string;
}

export function InvoicePreview({ invoiceData, onBack, onSaveAndClose, logo, brandColor = "#3b82f6", userId }: InvoicePreviewProps) {
  const handlePrint = () => {
    window.print();
  };

  const handleSaveAndClose = () => {
    // Save invoice to localStorage (user-specific)
    if (userId) {
      const SAVED_INVOICES_KEY = `saved_invoices_${userId}`;
      const saved = localStorage.getItem(SAVED_INVOICES_KEY);
      let invoices: InvoiceData[] = [];
      
      if (saved) {
        try {
          invoices = JSON.parse(saved);
        } catch (error) {
          console.error("Error loading invoices:", error);
        }
      }
      
      // Check if invoice already exists (update) or new (add)
      const existingIndex = invoices.findIndex(
        (inv) => inv.invoiceNumber === invoiceData.invoiceNumber
      );
      
      if (existingIndex >= 0) {
        // Update existing invoice
        invoices[existingIndex] = invoiceData;
      } else {
        // Add new invoice
        invoices.push(invoiceData);
      }
      
      localStorage.setItem(SAVED_INVOICES_KEY, JSON.stringify(invoices));
    }
    
    // Call the callback to close
    if (onSaveAndClose) {
      onSaveAndClose();
    }
  };

  const handleDownload = () => {
    const element = document.getElementById("invoice-preview");
    if (!element) return;

    // Create a clone to avoid modifying the original
    const clone = element.cloneNode(true) as HTMLElement;
    
    // Convert all oklch colors to hex by reading computed styles
    const convertOklchColors = (el: HTMLElement) => {
      const computedStyle = window.getComputedStyle(el);
      
      // Get all color properties that might use oklch
      const colorProps = ['color', 'backgroundColor', 'borderColor', 'borderTopColor', 
                          'borderBottomColor', 'borderLeftColor', 'borderRightColor'];
      
      colorProps.forEach(prop => {
        const value = computedStyle.getPropertyValue(prop);
        if (value && value.includes('oklch')) {
          // Convert computed color to rgb format by creating a temporary element
          const temp = document.createElement('div');
          temp.style.color = value;
          document.body.appendChild(temp);
          const rgb = window.getComputedStyle(temp).color;
          document.body.removeChild(temp);
          
          // Apply the converted color
          (el as any).style[prop] = rgb;
        } else if (value) {
          // Apply the computed value directly
          (el as any).style[prop] = value;
        }
      });
      
      // Recursively process children
      Array.from(el.children).forEach(child => {
        if (child instanceof HTMLElement) {
          convertOklchColors(child);
        }
      });
    };
    
    // Convert colors in the clone
    convertOklchColors(clone);
    
    // Add clone temporarily to body for rendering
    clone.style.position = 'absolute';
    clone.style.left = '-9999px';
    document.body.appendChild(clone);
    
    // Generate PDF from the clone
    html2pdf(clone, {
      margin: 10,
      filename: `Invoice_${invoiceData.invoiceNumber}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).then(() => {
      // Remove the clone after PDF generation
      document.body.removeChild(clone);
    }).catch((error: Error) => {
      console.error("Error generating PDF:", error);
      document.body.removeChild(clone);
      alert("Error generating PDF. Please try using the Print button instead.");
    });
  };

  const subtotal = invoiceData.items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );
  const tax = subtotal * (invoiceData.taxRate / 100);
  const total = subtotal + tax;

  // Generate UPI payment string
  const generateUPIString = () => {
    if (!invoiceData.paymentUPI) return "";
    
    // Format: upi://pay?pa=UPI_ID&pn=NAME&am=AMOUNT&cu=INR&tn=INVOICE_NUMBER
    const params = new URLSearchParams({
      pa: invoiceData.paymentUPI,
      pn: invoiceData.shopName || "Shop",
      am: total.toFixed(2),
      cu: "INR",
      tn: `Invoice ${invoiceData.invoiceNumber}`,
    });
    return `upi://pay?${params.toString()}`;
  };

  return (
    <div className="w-full">
      {/* Print Styles */}
      <style>{`
        @media print {
          @page {
            size: A4;
            margin: 0;
          }
          
          body {
            margin: 0;
            padding: 0;
          }
          
          .print-container {
            width: 210mm;
            min-height: 297mm;
            padding: 15mm 12mm;
            margin: 0;
            box-sizing: border-box;
          }
          
          .print-header {
            margin-bottom: 8mm;
          }
          
          .print-section {
            page-break-inside: avoid;
          }
          
          .print-table {
            font-size: 10pt;
          }
          
          .print-compact {
            margin-bottom: 6mm;
          }
        }
      `}</style>

      {/* Action Buttons - Hidden when printing */}
      <div className="print:hidden sticky top-0 bg-white border-b z-10 p-4 flex gap-2">
        <Button variant="outline" onClick={onBack} className="flex-1">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Edit
        </Button>
        {onSaveAndClose && (
          <Button variant="outline" onClick={handleSaveAndClose} className="flex-1">
            <Save className="w-4 h-4 mr-2" />
            Save & Close
          </Button>
        )}
        <Button onClick={handlePrint} className="flex-1">
          <Printer className="w-4 h-4 mr-2" />
          Print
        </Button>
        
      </div>

      {/* Invoice Content */}
      <div className="max-w-4xl mx-auto p-6 md:p-8 bg-white print-container" id="invoice-preview">
        {/* OPTION 2: Banner Style Layout */}
        <div className="mb-6 print-header print-section">
          {/* Top Row: Logo, Invoice Details, Empty Space */}
          <div className="flex justify-between items-center mb-4 print:mb-3 pb-3 print:pb-2 border-b-2" style={{ borderColor: brandColor }}>
            <div className="flex items-center gap-4 print:gap-3">
              {logo && (
                <img src={logo} alt="Business Logo" className="h-[52px] object-contain" />
              )}
              <div className="border-l-2 pl-4 print:pl-3" style={{ borderColor: brandColor }}>
                <h1 className="text-2xl print:text-xl font-bold" style={{ color: brandColor }}>INVOICE</h1>
              </div>
            </div>
            
            <div className="flex gap-6 print:gap-4">
              <div className="text-right">
                <p className="text-xs text-gray-600">Invoice #</p>
                <p className="font-semibold text-sm">{invoiceData.invoiceNumber}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-600">Date</p>
                <p className="font-semibold text-sm">
                  {invoiceData.date
                    ? new Date(invoiceData.date).toLocaleDateString()
                    : ""}
                </p>
              </div>
            </div>
          </div>

          {/* Bottom Row: FROM and BILL TO */}
          <div className="grid grid-cols-2 gap-8 print:gap-6 pt-2">
            {/* FROM */}
            <div>
              <h3 className="font-semibold mb-1.5 text-gray-600 text-xs">FROM</h3>
              <div className="space-y-0.5">
                <p className="font-semibold text-sm print:text-xs">{invoiceData.shopName}</p>
                <p className="text-xs print:text-[10px] text-gray-700">{invoiceData.shopAddress}</p>
                <p className="text-xs print:text-[10px] text-gray-700">{invoiceData.shopPhone}</p>
                {invoiceData.shopEmail && (
                  <p className="text-xs print:text-[10px] text-gray-700">{invoiceData.shopEmail}</p>
                )}
              </div>
            </div>

            {/* BILL TO */}
            <div>
              <h3 className="font-semibold mb-1.5 text-gray-600 text-xs">BILL TO</h3>
              <div className="space-y-0.5">
                <p className="font-semibold text-sm print:text-xs">{invoiceData.customerName}</p>
                <p className="text-xs print:text-[10px] text-gray-700">{invoiceData.customerAddress}</p>
                <p className="text-xs print:text-[10px] text-gray-700">{invoiceData.customerPhone}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Items Table */}
        <div className="mb-6 print-compact overflow-x-auto print-section">
          <table className="w-full print-table">
            <thead>
              <tr className="border-b-2 border-gray-900">
                <th className="text-left py-2 print:py-1.5 font-semibold text-sm print:text-xs">Item</th>
                <th className="text-center py-2 print:py-1.5 font-semibold text-sm print:text-xs w-16">Qty</th>
                <th className="text-right py-2 print:py-1.5 font-semibold text-sm print:text-xs w-24">Price</th>
                <th className="text-right py-2 print:py-1.5 font-semibold text-sm print:text-xs w-28">Total</th>
              </tr>
            </thead>
            <tbody>
              {invoiceData.items.map((item) => (
                <tr key={item.id} className="border-b">
                  <td className="py-2 print:py-1.5 text-sm print:text-xs">{item.description}</td>
                  <td className="text-center py-2 print:py-1.5 text-sm print:text-xs">{item.quantity}</td>
                  <td className="text-right py-2 print:py-1.5 text-sm print:text-xs">₹{item.price.toFixed(2)}</td>
                  <td className="text-right py-2 print:py-1.5 text-sm print:text-xs">
                    ₹{(item.quantity * item.price).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals and Payment QR Code */}
        <div className="flex flex-col md:flex-row justify-between gap-4 mb-6">
          {/* QR Code Section */}
          {(invoiceData.paymentQRCode || invoiceData.paymentUPI) && (
            <div className="flex flex-col items-center md:items-start">
              <h3 className="font-semibold mb-2 text-xs text-gray-600">SCAN TO PAY</h3>
              <div className="bg-white p-2 border-2 rounded-lg shadow-sm" style={{ borderColor: brandColor }}>
                {invoiceData.paymentQRCode ? (
                  // Use uploaded QR code image
                  <img
                    src={invoiceData.paymentQRCode}
                    alt="Payment QR Code"
                    className="w-32 h-32 object-contain"
                  />
                ) : (
                  // Generate QR code from UPI ID
                  <QRCodeSVG
                    value={generateUPIString()}
                    size={128}
                    level="H"
                    includeMargin={true}
                    fgColor="#000000"
                    bgColor="#ffffff"
                  />
                )}
              </div>
              <div className="mt-1.5 text-center md:text-left">
                <p className="text-xs font-semibold text-gray-700">
                  {invoiceData.paymentUPI}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  ₹{total.toFixed(2)}
                </p>
              </div>
            </div>
          )}

          {/* Totals Section */}
          <div className="flex-1 flex justify-end">
            <div className="w-full md:w-56 space-y-1.5">
              <div className="flex justify-between py-1.5 text-sm">
                <span>Subtotal:</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-1.5 text-sm">
                <span>Tax ({invoiceData.taxRate}%):</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between py-2 border-t-2 font-bold text-base" style={{ borderColor: brandColor }}>
                <span>Total:</span>
                <span style={{ color: brandColor }}>₹{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Payment Info */}
        {invoiceData.paymentInfo && (
          <div className="mb-4 print:mb-3 print-section">
            <h3 className="font-semibold mb-1 text-xs text-gray-600">PAYMENT INFORMATION</h3>
            <p className="text-sm print:text-xs">{invoiceData.paymentInfo}</p>
          </div>
        )}

        {/* Notes */}
        {invoiceData.notes && (
          <div className="mb-4 print:mb-3 print-section">
            <h3 className="font-semibold mb-1 text-xs text-gray-600">NOTES</h3>
            <p className="text-sm print:text-xs">{invoiceData.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="text-center text-xs print:text-[10px] text-gray-600 pt-4 print:pt-3 border-t print-section">
          <p>Thank you for your business!</p>
        </div>
      </div>
    </div>
  );
}