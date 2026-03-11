import { Plus, Trash2 } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Card } from "./ui/card";
import { getMasterItems } from "./MasterItemsList";
import { useState, useEffect } from "react";
import { QuickAddItems } from "./QuickAddItems";

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  price: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  date: string;
  shopName: string;
  shopAddress: string;
  shopPhone: string;
  shopEmail: string;
  paymentUPI: string;
  paymentInfo: string;
  paymentQRCode?: string;
  customerName: string;
  customerAddress: string;
  customerPhone: string;
  items: InvoiceItem[];
  taxRate: number;
  notes: string;
}

interface InvoiceFormProps {
  invoiceData: InvoiceData;
  onChange: (data: InvoiceData) => void;
  onPreview: () => void;
  onCancel?: () => void;
  user?: { id: string; email: string } | null;
}

export function InvoiceForm({ invoiceData, onChange, onPreview, onCancel, user }: InvoiceFormProps) {
  const [masterItems, setMasterItems] = useState(getMasterItems(user));

  // Reload master items when component receives focus (in case they were updated)
  useEffect(() => {
    const handleFocus = () => {
      setMasterItems(getMasterItems(user));
    };
    window.addEventListener("focus", handleFocus);
    return () => window.removeEventListener("focus", handleFocus);
  }, []);

  const updateField = (field: keyof InvoiceData, value: any) => {
    onChange({ ...invoiceData, [field]: value });
  };

  const addItem = () => {
    const newItem: InvoiceItem = {
      id: Date.now().toString(),
      description: "",
      quantity: 1,
      price: 0,
    };
    onChange({ ...invoiceData, items: [...invoiceData.items, newItem] });
  };

  const removeItem = (id: string) => {
    onChange({
      ...invoiceData,
      items: invoiceData.items.filter((item) => item.id !== id),
    });
  };

  const updateItem = (id: string, field: keyof InvoiceItem, value: any) => {
    onChange({
      ...invoiceData,
      items: invoiceData.items.map((item) =>
        item.id === id ? { ...item, [field]: value } : item
      ),
    });
  };

  // Handle selecting a master item
  const handleSelectMasterItem = (itemId: string, masterItemId: string) => {
    const masterItem = masterItems.find((item) => item.id === masterItemId);
    if (masterItem) {
      onChange({
        ...invoiceData,
        items: invoiceData.items.map((item) =>
          item.id === itemId
            ? {
                ...item,
                description: masterItem.name,
                price: masterItem.price,
              }
            : item
        ),
      });
    }
  };

  // Handle adding multiple items at once
  const handleAddMultipleItems = (newItems: InvoiceItem[]) => {
    // Filter out items that already exist in the invoice (check by description, case-insensitive)
    const existingDescriptions = invoiceData.items.map(item => 
      item.description.toLowerCase().trim()
    );
    
    const uniqueNewItems = newItems.filter(newItem => {
      const isDuplicate = existingDescriptions.includes(
        newItem.description.toLowerCase().trim()
      );
      return !isDuplicate;
    });

    if (uniqueNewItems.length === 0) {
      alert("All selected items already exist in this invoice.");
      return;
    }

    if (uniqueNewItems.length < newItems.length) {
      const duplicateCount = newItems.length - uniqueNewItems.length;
      alert(`${duplicateCount} duplicate item(s) were skipped. Adding ${uniqueNewItems.length} new item(s).`);
    }

    onChange({
      ...invoiceData,
      items: [...invoiceData.items, ...uniqueNewItems],
    });
  };

  const subtotal = invoiceData.items.reduce(
    (sum, item) => sum + item.quantity * item.price,
    0
  );
  const tax = subtotal * (invoiceData.taxRate / 100);
  const total = subtotal + tax;

  return (
    <div className="w-full max-w-2xl mx-auto p-4 pb-24">
      {/* Customer Info */}
      <Card className="p-4 mb-4">
        <h2 className="font-semibold mb-3">Bill To</h2>
        <div className="space-y-3">
          <div>
            <Label htmlFor="customerName">Customer Name</Label>
            <Input
              id="customerName"
              value={invoiceData.customerName}
              onChange={(e) => updateField("customerName", e.target.value)}
              placeholder="John Doe"
            />
          </div>
          <div>
            <Label htmlFor="customerPhone">Phone</Label>
            <Input
              id="customerPhone"
              type="tel"
              value={invoiceData.customerPhone}
              onChange={(e) => updateField("customerPhone", e.target.value)}
              placeholder="+1 234 567 8901"
            />
          </div>
          <div>
            <Label htmlFor="customerAddress">Address (Optional)</Label>
            <Input
              id="customerAddress"
              value={invoiceData.customerAddress}
              onChange={(e) => updateField("customerAddress", e.target.value)}
              placeholder="456 Oak Ave, City"
            />
          </div>
        </div>
      </Card>

      {/* Items */}
      <Card className="p-4 mb-4">
        <div className="flex justify-between items-center mb-3">
          <h2 className="font-semibold">Items</h2>
          <div className="flex gap-2">
            {masterItems.length > 0 && (
              <QuickAddItems onAddItems={handleAddMultipleItems} user={user} />
            )}
            <Button size="sm" onClick={addItem}>
              <Plus className="w-4 h-4 mr-1" />
              Add Item
            </Button>
          </div>
        </div>

        <div className="space-y-3">
          {invoiceData.items.map((item, index) => (
            <div key={item.id} className="border rounded-lg p-3 space-y-2">
              <div className="flex justify-between items-start">
                <Label className="text-sm">Item {index + 1}</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => removeItem(item.id)}
                  className="h-6 w-6 p-0"
                >
                  <Trash2 className="w-4 h-4 text-red-500" />
                </Button>
              </div>
              
              {/* Quick Select from Master Items */}
              {masterItems.length > 0 && (
                <div>
                  <Label className="text-xs text-gray-600">
                    Quick Select
                  </Label>
                  <select
                    className="w-full p-2 border rounded text-sm"
                    value=""
                    onChange={(e) => handleSelectMasterItem(item.id, e.target.value)}
                  >
                    <option value="">-- Select from saved items --</option>
                    {masterItems.map((masterItem) => (
                      <option key={masterItem.id} value={masterItem.id}>
                        {masterItem.name} - ₹{masterItem.price.toFixed(2)}
                      </option>
                    ))}
                  </select>
                </div>
              )}
              
              <div>
                <Label className="text-xs">Item Name</Label>
                <Input
                  value={item.description}
                  onChange={(e) => updateItem(item.id, "description", e.target.value)}
                  placeholder="Item description"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <Label className="text-xs">Quantity</Label>
                  <Input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      updateItem(item.id, "quantity", parseInt(e.target.value) || 1)
                    }
                  />
                </div>
                <div>
                  <Label className="text-xs">Price</Label>
                  <Input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.price}
                    onChange={(e) =>
                      updateItem(item.id, "price", parseFloat(e.target.value) || 0)
                    }
                  />
                </div>
              </div>
              <div className="text-sm text-right font-semibold">
                Total: ₹{(item.quantity * item.price).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        {invoiceData.items.length === 0 && (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-3">No items added yet</p>
            <Button variant="outline" onClick={addItem}>
              <Plus className="w-4 h-4 mr-2" />
              Add First Item
            </Button>
          </div>
        )}
      </Card>

      {/* Tax and Notes */}
      {invoiceData.items.length > 0 && (
        <Card className="p-4 mb-4">
          <div className="space-y-3">
            <div>
              <Label htmlFor="taxRate">Tax Rate (%) - Optional</Label>
              <Input
                id="taxRate"
                type="number"
                min="0"
                step="0.01"
                value={invoiceData.taxRate}
                onChange={(e) => updateField("taxRate", parseFloat(e.target.value) || 0)}
                placeholder="0"
              />
            </div>
            <div>
              <Label htmlFor="notes">Notes - Optional</Label>
              <Input
                id="notes"
                value={invoiceData.notes}
                onChange={(e) => updateField("notes", e.target.value)}
                placeholder="Additional notes or terms"
              />
            </div>
          </div>
        </Card>
      )}

      {/* Summary */}
      {invoiceData.items.length > 0 && (
        <Card className="p-4 mb-4 bg-gray-50">
          <h2 className="font-semibold mb-3">Summary</h2>
          <div className="space-y-2">
            <div className="flex justify-between">
              <span>Subtotal:</span>
              <span>₹{subtotal.toFixed(2)}</span>
            </div>
            {invoiceData.taxRate > 0 && (
              <div className="flex justify-between">
                <span>Tax ({invoiceData.taxRate}%):</span>
                <span>₹{tax.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between font-bold text-lg border-t pt-2">
              <span>Total:</span>
              <span>₹{total.toFixed(2)}</span>
            </div>
          </div>
        </Card>
      )}

      {/* Preview Button - Fixed at bottom */}
      {invoiceData.items.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t">
          <Button 
            className="w-full max-w-2xl mx-auto" 
            size="lg" 
            onClick={onPreview}
          >
            Preview Invoice
          </Button>
          {onCancel && (
            <Button 
              className="w-full max-w-2xl mx-auto mt-2" 
              size="lg" 
              variant="outline"
              onClick={onCancel}
            >
              Cancel
            </Button>
          )}
        </div>
      )}
    </div>
  );
}