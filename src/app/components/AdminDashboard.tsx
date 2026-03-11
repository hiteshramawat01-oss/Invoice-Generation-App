import { useState, useEffect } from "react";
import { Users, Package, LogOut, Trash2, Edit2 } from "lucide-react";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { MasterItem } from "./MasterItemsList";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "./ui/dialog";

interface AdminUser {
  id: string;
  email: string;
  invoiceCount: number;
}

interface AdminDashboardProps {
  onLogout: () => void;
}

export function AdminDashboard({ onLogout }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = useState<"users" | "items">("items");
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [masterItems, setMasterItems] = useState<MasterItem[]>([]);
  const [isEditingItem, setIsEditingItem] = useState(false);
  const [editingItem, setEditingItem] = useState<MasterItem | null>(null);
  const [itemForm, setItemForm] = useState({
    name: "",
    price: "",
    description: "",
  });

  const GLOBAL_MASTER_ITEMS_KEY = "master_items_global";

  // Load all users and master items from localStorage
  useEffect(() => {
    loadUsers();
    loadMasterItems();
  }, []);

  const loadMasterItems = () => {
    const saved = localStorage.getItem(GLOBAL_MASTER_ITEMS_KEY);
    if (saved) {
      try {
        setMasterItems(JSON.parse(saved));
      } catch (error) {
        console.error("Error loading master items:", error);
        setMasterItems([]);
      }
    }
  };

  const loadUsers = () => {
    const allUsers: AdminUser[] = [];
    
    // Get all keys from localStorage
    const keys = Object.keys(localStorage);
    
    // Find all unique user IDs
    const userIds = new Set<string>();
    keys.forEach((key) => {
      if (key.startsWith("saved_invoices_")) {
        const userId = key.replace("saved_invoices_", "");
        userIds.add(userId);
      } else if (key.startsWith("user_")) {
        const userId = key.replace("user_", "");
        userIds.add(userId);
      }
    });

    // Get user details
    userIds.forEach((userId) => {
      const invoicesKey = `saved_invoices_${userId}`;
      const userDetailsKey = `user_${userId}`;
      
      let email = "Unknown";
      const userDetails = localStorage.getItem(userDetailsKey);
      if (userDetails) {
        try {
          const parsed = JSON.parse(userDetails);
          email = parsed.email || "Unknown";
        } catch (e) {
          // ignore
        }
      }

      let invoiceCount = 0;
      const invoices = localStorage.getItem(invoicesKey);
      if (invoices) {
        try {
          invoiceCount = JSON.parse(invoices).length;
        } catch (e) {
          // ignore
        }
      }

      allUsers.push({
        id: userId,
        email,
        invoiceCount,
      });
    });

    setUsers(allUsers);
  };

  const handleAddItem = () => {
    if (!itemForm.name || !itemForm.price) return;

    const newItem: MasterItem = {
      id: Date.now().toString(),
      name: itemForm.name,
      price: parseFloat(itemForm.price),
      description: itemForm.description,
    };

    const updated = [...masterItems, newItem];
    saveMasterItems(updated);
    setItemForm({ name: "", price: "", description: "" });
  };

  const handleEditItem = (item: MasterItem) => {
    setEditingItem(item);
    setItemForm({
      name: item.name,
      price: item.price.toString(),
      description: item.description || "",
    });
    setIsEditingItem(true);
  };

  const handleUpdateItem = () => {
    if (!editingItem || !itemForm.name || !itemForm.price) return;

    const updated = masterItems.map((item) =>
      item.id === editingItem.id
        ? {
            ...item,
            name: itemForm.name,
            price: parseFloat(itemForm.price),
            description: itemForm.description,
          }
        : item
    );

    saveMasterItems(updated);
    setIsEditingItem(false);
    setEditingItem(null);
    setItemForm({ name: "", price: "", description: "" });
  };

  const handleDeleteItem = (itemId: string) => {
    if (confirm("Are you sure you want to delete this item?")) {
      const updated = masterItems.filter((item) => item.id !== itemId);
      saveMasterItems(updated);
    }
  };

  const saveMasterItems = (items: MasterItem[]) => {
    localStorage.setItem(GLOBAL_MASTER_ITEMS_KEY, JSON.stringify(items));
    setMasterItems(items);
    loadUsers(); // Refresh user counts
  };

  const handleDeleteUser = (userId: string) => {
    if (confirm("Are you sure you want to delete this user and all their data?")) {
      // Delete all user data
      localStorage.removeItem(`saved_invoices_${userId}`);
      localStorage.removeItem(`master_items_${userId}`);
      localStorage.removeItem(`user_${userId}`);
      localStorage.removeItem(`owner_details_${userId}`);
      localStorage.removeItem(`brand_color_${userId}`);
      localStorage.removeItem(`logo_${userId}`);
      
      loadUsers();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold">Admin Dashboard</h1>
            <p className="text-sm text-gray-600 mt-1">
              Manage users and master item lists
            </p>
          </div>
          <Button variant="outline" onClick={onLogout} size="sm">
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 py-4">
        <div className="flex gap-2 mb-6">
          <Button
            variant={activeTab === "users" ? "default" : "outline"}
            onClick={() => setActiveTab("users")}
          >
            <Users className="w-4 h-4 mr-2" />
            Users ({users.length})
          </Button>
          <Button
            variant={activeTab === "items" ? "default" : "outline"}
            onClick={() => setActiveTab("items")}
          >
            <Package className="w-4 h-4 mr-2" />
            Master Items
          </Button>
        </div>

        {/* Users Tab */}
        {activeTab === "users" && (
          <div className="space-y-4">
            <Card className="p-6">
              <h2 className="text-lg font-semibold mb-4">All Users</h2>
              {users.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No users found</p>
              ) : (
                <div className="space-y-3">
                  {users.map((user) => (
                    <div
                      key={user.id}
                      className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                    >
                      <div className="flex-1">
                        <p className="font-medium">{user.email}</p>
                        <p className="text-sm text-gray-600">
                          {user.invoiceCount} invoices
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDeleteUser(user.id)}
                        >
                          <Trash2 className="w-4 h-4 text-red-500" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
        )}

        {/* Master Items Tab */}
        {activeTab === "items" && (
          <div className="space-y-4">
            <Card className="p-6">
              <div className="flex justify-between items-center mb-4">
                <div>
                  <h2 className="text-lg font-semibold">
                    Master Items
                  </h2>
                  <p className="text-sm text-gray-600 mt-1">
                    Manage the global master items list shared by all users
                  </p>
                </div>
                <Button
                  variant="outline"
                  onClick={() => {
                    setActiveTab("users");
                  }}
                >
                  Back to Users
                </Button>
              </div>

              {/* Add New Item Form */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <h3 className="font-medium mb-3">Add New Item</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <Label>Item Name</Label>
                    <Input
                      value={itemForm.name}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, name: e.target.value })
                      }
                      placeholder="Product name"
                    />
                  </div>
                  <div>
                    <Label>Price (₹)</Label>
                    <Input
                      type="number"
                      step="0.01"
                      value={itemForm.price}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, price: e.target.value })
                      }
                      placeholder="0.00"
                    />
                  </div>
                  <div>
                    <Label>Description (Optional)</Label>
                    <Input
                      value={itemForm.description}
                      onChange={(e) =>
                        setItemForm({ ...itemForm, description: e.target.value })
                      }
                      placeholder="Item description"
                    />
                  </div>
                </div>
                <Button className="mt-3" onClick={handleAddItem}>
                  Add Item
                </Button>
              </div>

              {/* Items List */}
              <div className="space-y-2">
                <h3 className="font-medium mb-2">
                  Current Items ({masterItems.length})
                </h3>
                {masterItems.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">
                    No master items found for this user
                  </p>
                ) : (
                  <div className="space-y-2">
                    {masterItems.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
                      >
                        <div className="flex-1">
                          <p className="font-medium">{item.name}</p>
                          <p className="text-sm text-gray-600">
                            ₹{item.price.toFixed(2)}
                            {item.description && ` • ${item.description}`}
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditItem(item)}
                          >
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteItem(item.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Card>
          </div>
        )}
      </div>

      {/* Edit Item Dialog */}
      <Dialog open={isEditingItem} onOpenChange={setIsEditingItem}>
        <DialogContent aria-describedby="edit-item-description">
          <DialogHeader>
            <DialogTitle>Edit Item</DialogTitle>
            <DialogDescription id="edit-item-description">
              Update the item details below
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Item Name</Label>
              <Input
                value={itemForm.name}
                onChange={(e) =>
                  setItemForm({ ...itemForm, name: e.target.value })
                }
                placeholder="Product name"
              />
            </div>
            <div>
              <Label>Price (₹)</Label>
              <Input
                type="number"
                step="0.01"
                value={itemForm.price}
                onChange={(e) =>
                  setItemForm({ ...itemForm, price: e.target.value })
                }
                placeholder="0.00"
              />
            </div>
            <div>
              <Label>Description (Optional)</Label>
              <Input
                value={itemForm.description}
                onChange={(e) =>
                  setItemForm({ ...itemForm, description: e.target.value })
                }
                placeholder="Item description"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={handleUpdateItem} className="flex-1">
                Update Item
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditingItem(false);
                  setEditingItem(null);
                  setItemForm({ name: "", price: "", description: "" });
                }}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}