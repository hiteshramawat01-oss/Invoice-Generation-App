import { useState, useEffect } from "react";
import { Plus, Trash2, Edit2, Save, X, Package } from "lucide-react";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "./ui/dialog";
import { Input } from "./ui/input";
import { Label } from "./ui/label";

export interface MasterItem {
  id: string;
  name: string;
  price: number;
  description?: string;
}

interface MasterItemsListProps {
  user: { id: string; email: string } | null;
}

export function MasterItemsList({ user }: MasterItemsListProps) {
  const [items, setItems] = useState<MasterItem[]>([]);
  const [isOpen, setIsOpen] = useState(false);

  // Single global storage key for all users
  const GLOBAL_MASTER_ITEMS_KEY = "master_items_global";

  // Load items from localStorage (read-only for regular users)
  useEffect(() => {
    const saved = localStorage.getItem(GLOBAL_MASTER_ITEMS_KEY);
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (error) {
        console.error("Error loading master items:", error);
      }
    }
  }, [user]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Package className="w-4 h-4 mr-2" />
          Master Items
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" aria-describedby="master-items-description">
        <DialogHeader>
          <DialogTitle>Master Items List</DialogTitle>
          <DialogDescription id="master-items-description">
            View master items available for invoicing. Contact admin to add new items.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Items List */}
          <div>
            <h3 className="font-semibold mb-3">
              Available Items ({items.length})
            </h3>
            {items.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <Package className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                <p>No items available. Contact admin to add items.</p>
              </div>
            ) : (
              <div className="space-y-2">
                {items.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between p-3 bg-white border rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-semibold">{item.name}</h4>
                        <span className="text-sm font-bold text-green-600">
                          ₹{item.price.toFixed(2)}
                        </span>
                      </div>
                      {item.description && (
                        <p className="text-sm text-gray-600 mt-1">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Export function to get master items
export function getMasterItems(user?: { id: string; email: string } | null): MasterItem[] {
  // Always use the global master items key
  const GLOBAL_MASTER_ITEMS_KEY = "master_items_global";
  
  const saved = localStorage.getItem(GLOBAL_MASTER_ITEMS_KEY);
  if (saved) {
    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error("Error loading master items:", error);
    }
  }
  return [];
}