import { useState } from "react";
import { Plus, Package } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { getMasterItems, MasterItem } from "./MasterItemsList";
import { InvoiceItem } from "./InvoiceForm";

interface QuickAddItemsProps {
  onAddItems: (items: InvoiceItem[]) => void;
  user?: { id: string; email: string } | null;
}

export function QuickAddItems({ onAddItems, user }: QuickAddItemsProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Map<string, number>>(
    new Map()
  );
  const masterItems = getMasterItems(user);

  const handleQuantityChange = (itemId: string, quantity: number) => {
    const newSelected = new Map(selectedItems);
    if (quantity > 0) {
      newSelected.set(itemId, quantity);
    } else {
      newSelected.delete(itemId);
    }
    setSelectedItems(newSelected);
  };

  const handleAddSelected = () => {
    const itemsToAdd: InvoiceItem[] = [];

    selectedItems.forEach((quantity, masterItemId) => {
      const masterItem = masterItems.find((item) => item.id === masterItemId);
      if (masterItem) {
        itemsToAdd.push({
          id: Date.now().toString() + Math.random(),
          description: masterItem.name,
          quantity: quantity,
          price: masterItem.price,
        });
      }
    });

    if (itemsToAdd.length > 0) {
      onAddItems(itemsToAdd);
      setSelectedItems(new Map());
      setIsOpen(false);
    }
  };

  const handleQuickAdd = (masterItem: MasterItem) => {
    const newItem: InvoiceItem = {
      id: Date.now().toString() + Math.random(),
      description: masterItem.name,
      quantity: 1,
      price: masterItem.price,
    };
    onAddItems([newItem]);
  };

  const totalSelected = selectedItems.size;

  if (masterItems.length === 0) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Package className="w-4 h-4 mr-2" />
          Quick Add
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Quick Add Items from Master List</DialogTitle>
          <DialogDescription>
            Click "+" to quickly add one, or enter quantities to add multiple items at once.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* Items List */}
          <div className="space-y-2">
            {masterItems.map((item) => {
              const quantity = selectedItems.get(item.id) || 0;
              return (
                <div
                  key={item.id}
                  className="flex items-center gap-3 p-3 bg-white border rounded-lg hover:shadow-sm transition-shadow"
                >
                  <div className="flex-1">
                    <h4 className="font-semibold">{item.name}</h4>
                    {item.description && (
                      <p className="text-sm text-gray-600">{item.description}</p>
                    )}
                    <p className="text-sm font-bold text-green-600 mt-1">
                      ₹{item.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          handleQuantityChange(item.id, Math.max(0, quantity - 1))
                        }
                        className="h-8 w-8 p-0"
                        disabled={quantity === 0}
                      >
                        -
                      </Button>
                      <input
                        type="number"
                        min="0"
                        value={quantity || ""}
                        onChange={(e) =>
                          handleQuantityChange(
                            item.id,
                            parseInt(e.target.value) || 0
                          )
                        }
                        className="w-16 h-8 text-center border rounded px-1"
                        placeholder="0"
                      />
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleQuantityChange(item.id, quantity + 1)}
                        className="h-8 w-8 p-0"
                      >
                        +
                      </Button>
                    </div>

                    <Button
                      size="sm"
                      onClick={() => handleQuickAdd(item)}
                      className="h-8"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Add Selected Button */}
          {totalSelected > 0 && (
            <div className="sticky bottom-0 bg-white pt-4 border-t">
              <Button onClick={handleAddSelected} className="w-full" size="lg">
                Add {totalSelected} Selected Item{totalSelected > 1 ? "s" : ""}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}