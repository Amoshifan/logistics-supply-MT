import {
  useState,
  type Dispatch,
  type FC,
  type FormEvent,
  type SetStateAction,
} from "react";
import type { InventoryItem } from "../types";
import { Search, Plus, Edit2, Trash2 } from "lucide-react";

interface InventoryProps {
  items: InventoryItem[];
  setItems: Dispatch<SetStateAction<InventoryItem[]>>;
}

const Inventory: FC<InventoryProps> = ({ items, setItems }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [newItem, setNewItem] = useState<Partial<InventoryItem>>({
    name: "",
    sku: "",
    quantity: 0,
    unitPrice: 0,
    location: "",
    category: "",
  });

  const categoryOptions = Array.from(
    new Set([
      "Packaging",
      "Equipment",
      "Supplies",
      "Materials",
      "General",
      ...items.map((i) => i.category).filter(Boolean),
    ])
  );

  const locationOptions = Array.from(
    new Set([
      "Warehouse A",
      "Warehouse B",
      "Warehouse C",
      "Dock",
      ...items.map((i) => i.location).filter(Boolean),
    ])
  );

  const skuOptions = Array.from(
    new Set(items.map((i) => i.sku).filter(Boolean))
  );

  const filteredItems = items.filter(
    (item) =>
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.sku.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddItem = (e: FormEvent) => {
    e.preventDefault();
    if (!newItem.name || !newItem.sku) return;

    if (modalMode === "edit" && editingId) {
      setItems((prev) =>
        prev.map((i) =>
          i.id === editingId
            ? {
                ...i,
                name: newItem.name || "Unknown",
                sku: newItem.sku || "N/A",
                quantity: Number(newItem.quantity) || 0,
                unitPrice: Number(newItem.unitPrice) || 0,
                category: newItem.category || "General",
                location: newItem.location || "Warehouse A",
                lastUpdated: new Date().toISOString().split("T")[0],
              }
            : i
        )
      );
    } else {
      const item: InventoryItem = {
        id: Math.random().toString(36).substring(2, 11),
        name: newItem.name || "Unknown",
        sku: newItem.sku || "N/A",
        quantity: Number(newItem.quantity) || 0,
        unitPrice: Number(newItem.unitPrice) || 0,
        category: newItem.category || "General",
        location: newItem.location || "Warehouse A",
        lastUpdated: new Date().toISOString().split("T")[0],
      };

      setItems((prev) => [...prev, item]);
    }

    setIsModalOpen(false);
    setModalMode("add");
    setEditingId(null);
    setNewItem({
      name: "",
      sku: "",
      quantity: 0,
      unitPrice: 0,
      location: "",
      category: "",
    });
  };

  const handleEditOpen = (item: InventoryItem) => {
    setModalMode("edit");
    setEditingId(item.id);
    setNewItem({
      name: item.name,
      sku: item.sku,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      location: item.location,
      category: item.category,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setModalMode("add");
    setEditingId(null);
    setNewItem({
      name: "",
      sku: "",
      quantity: 0,
      unitPrice: 0,
      location: "",
      category: "",
    });
  };

  const handleDelete = (id: string) => {
    if (window.confirm("Are you sure you want to delete this item?")) {
      setItems((prev) => prev.filter((i) => i.id !== id));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-2xl font-bold text-slate-800">
          Inventory Management
        </h2>
        <div className="flex gap-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400"
              size={18}
            />
            <input
              type="text"
              placeholder="Search SKU or Name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              setModalMode("add");
              setEditingId(null);
              setNewItem({
                name: "",
                sku: "",
                quantity: 0,
                unitPrice: 0,
                location: "",
                category: "",
              });
              setIsModalOpen(true);
            }}
            className="flex items-center gap-2 bg-primary text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Plus size={18} /> Add Item
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="p-4 font-semibold text-slate-600">Name</th>
                <th className="p-4 font-semibold text-slate-600">SKU</th>
                <th className="p-4 font-semibold text-slate-600">Category</th>
                <th className="p-4 font-semibold text-slate-600">Quantity</th>
                <th className="p-4 font-semibold text-slate-600">Price</th>
                <th className="p-4 font-semibold text-slate-600">Location</th>
                <th className="p-4 font-semibold text-slate-600 text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.length > 0 ? (
                filteredItems.map((item) => (
                  <tr
                    key={item.id}
                    className="border-b border-slate-50 hover:bg-slate-50 transition-colors"
                  >
                    <td className="p-4 font-medium text-slate-800">
                      {item.name}
                    </td>
                    <td className="p-4 text-slate-500 font-mono text-sm">
                      {item.sku}
                    </td>
                    <td className="p-4 text-slate-600">
                      <span className="px-2 py-1 bg-slate-100 rounded-full text-xs">
                        {item.category}
                      </span>
                    </td>
                    <td className="p-4">
                      <span
                        className={`font-semibold ${
                          item.quantity < 20 ? "text-red-500" : "text-slate-700"
                        }`}
                      >
                        {item.quantity}
                      </span>
                    </td>
                    <td className="p-4 text-slate-600">
                      ${item.unitPrice.toFixed(2)}
                    </td>
                    <td className="p-4 text-slate-600">{item.location}</td>
                    <td className="p-4 text-right">
                      <button
                        type="button"
                        className="text-slate-400 hover:text-primary mr-3"
                        onClick={() => handleEditOpen(item)}
                        aria-label={`Edit ${item.name}`}
                        title={`Edit ${item.name}`}
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        type="button"
                        className="text-slate-400 hover:text-red-500"
                        onClick={() => handleDelete(item.id)}
                        aria-label={`Delete ${item.name}`}
                        title={`Delete ${item.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="p-8 text-center text-slate-400">
                    No items found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Item Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md p-6">
            <h3 className="text-lg font-bold mb-4">
              {modalMode === "edit"
                ? "Edit Inventory Item"
                : "Add New Inventory Item"}
            </h3>
            <form onSubmit={handleAddItem} className="space-y-4">
              <div>
                <label
                  htmlFor="inventory-item-name"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Item Name
                </label>
                <input
                  id="inventory-item-name"
                  required
                  type="text"
                  className="w-full p-2 border rounded-lg"
                  value={newItem.name}
                  onChange={(e) =>
                    setNewItem({ ...newItem, name: e.target.value })
                  }
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inventory-item-sku"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    SKU
                  </label>
                  <input
                    id="inventory-item-sku"
                    required
                    type="text"
                    className="w-full p-2 border rounded-lg"
                    list="inventory-item-sku-options"
                    value={newItem.sku}
                    onChange={(e) =>
                      setNewItem({ ...newItem, sku: e.target.value })
                    }
                  />
                  <datalist id="inventory-item-sku-options">
                    {skuOptions.map((sku) => (
                      <option key={sku} value={sku} />
                    ))}
                  </datalist>
                </div>
                <div>
                  <label
                    htmlFor="inventory-item-category"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Category
                  </label>
                  <select
                    id="inventory-item-category"
                    className="w-full p-2 border rounded-lg"
                    value={newItem.category || ""}
                    onChange={(e) =>
                      setNewItem({ ...newItem, category: e.target.value })
                    }
                  >
                    <option value="" disabled>
                      Select category
                    </option>
                    {categoryOptions.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="inventory-item-quantity"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Quantity
                  </label>
                  <input
                    id="inventory-item-quantity"
                    required
                    type="number"
                    className="w-full p-2 border rounded-lg"
                    value={newItem.quantity}
                    onChange={(e) =>
                      setNewItem({
                        ...newItem,
                        quantity: Number(e.target.value),
                      })
                    }
                  />
                </div>
                <div>
                  <label
                    htmlFor="inventory-item-unit-price"
                    className="block text-sm font-medium text-slate-700 mb-1"
                  >
                    Unit Price ($)
                  </label>
                  <input
                    id="inventory-item-unit-price"
                    required
                    type="number"
                    className="w-full p-2 border rounded-lg"
                    value={newItem.unitPrice}
                    onChange={(e) =>
                      setNewItem({
                        ...newItem,
                        unitPrice: Number(e.target.value),
                      })
                    }
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor="inventory-item-location"
                  className="block text-sm font-medium text-slate-700 mb-1"
                >
                  Location
                </label>
                <select
                  id="inventory-item-location"
                  required
                  className="w-full p-2 border rounded-lg"
                  value={newItem.location || ""}
                  onChange={(e) =>
                    setNewItem({ ...newItem, location: e.target.value })
                  }
                >
                  <option value="" disabled>
                    Select location
                  </option>
                  {locationOptions.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex gap-3 mt-6">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="flex-1 py-2 text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2 bg-primary text-white rounded-lg hover:bg-blue-700"
                >
                  {modalMode === "edit" ? "Save Changes" : "Add Item"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;
