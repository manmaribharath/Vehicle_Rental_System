import {
  AlertTriangle,
  Bike,
  BookOpen,
  CheckCircle2,
  Edit2,
  LayoutDashboard,
  Package,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { useBikes } from "../hooks/useBikes";
import { useBookings } from "../hooks/useBookings";
import type { BikeModel, BookingStatus } from "../types";

type Tab = "inventory" | "bookings";
type ModalMode = "add" | "edit";

const CATEGORIES = ["Electric", "Commuter", "Cruiser", "Sport", "Scooter"];
const PLACEHOLDER_IMAGE = "/assets/generated/bike-hero.dim_800x500.jpg";

const BLANK_FORM = {
  name: "",
  image: "",
  dailyRate: 500,
  totalStock: 5,
  category: "Commuter",
  description: "",
  features: [""],
};

const STATUS_STYLES: Record<BookingStatus, string> = {
  confirmed: "bg-primary/20 text-primary",
  active: "bg-primary/20 text-primary",
  pending: "bg-accent/20 text-accent",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-destructive/20 text-destructive",
};

function truncatePrincipal(id: string): string {
  if (!id || id.length <= 10) return id;
  return `${id.slice(0, 5)}…${id.slice(-5)}`;
}

function formatDuration(d: string): string {
  if (d === "12h") return "12 Hours";
  if (d === "24h") return "24 Hours";
  return "Multi-day";
}

interface Toast {
  id: string;
  type: "success" | "error";
  message: string;
}

function useToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (type: "success" | "error", message: string) => {
    const id = Date.now().toString();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id: string) =>
    setToasts((prev) => prev.filter((t) => t.id !== id));

  return { toasts, addToast, removeToast };
}

export function Admin() {
  const { bikes, addBike, updateBike, removeBike } = useBikes();
  const { allBookings, returnBike } = useBookings();
  const { toasts, addToast, removeToast } = useToast();

  const [tab, setTab] = useState<Tab>("inventory");
  const [form, setForm] = useState(BLANK_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formMode, setFormMode] = useState<ModalMode>("add");
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [returnConfirmId, setReturnConfirmId] = useState<string | null>(null);

  const activeBookings = allBookings.filter(
    (b) =>
      b.status === "confirmed" ||
      b.status === "active" ||
      b.status === "pending",
  );
  const totalBookings = allBookings.length;
  const availableBikes = bikes.reduce((s, b) => s + b.availableStock, 0);

  const filteredBikes = bikes.filter((b) =>
    b.name.toLowerCase().includes(search.toLowerCase()),
  );

  const openAddForm = () => {
    setForm(BLANK_FORM);
    setEditingId(null);
    setFormMode("add");
    setShowForm(true);
  };

  const openEditForm = (bike: BikeModel) => {
    setForm({
      name: bike.name,
      image: bike.image,
      dailyRate: bike.dailyRate,
      totalStock: bike.totalStock,
      category: bike.category,
      description: bike.description,
      features: bike.features.length > 0 ? bike.features : [""],
    });
    setEditingId(bike.id);
    setFormMode("edit");
    setShowForm(true);
  };

  const handleSaveBike = () => {
    if (!form.name.trim() || !form.description.trim()) return;
    const bikeData = {
      ...form,
      image: form.image.trim() || PLACEHOLDER_IMAGE,
      features: form.features.filter((f) => f.trim() !== ""),
    };

    if (formMode === "edit" && editingId) {
      updateBike(editingId, bikeData);
      addToast("success", `"${form.name}" updated successfully.`);
    } else {
      addBike(bikeData);
      addToast("success", `"${form.name}" added to inventory.`);
    }
    setShowForm(false);
    setForm(BLANK_FORM);
    setEditingId(null);
  };

  const handleDeleteConfirmed = () => {
    const bike = bikes.find((b) => b.id === confirmDeleteId);
    if (confirmDeleteId) {
      removeBike(confirmDeleteId);
      addToast("success", `"${bike?.name ?? "Bike"}" removed from inventory.`);
      setConfirmDeleteId(null);
    }
  };

  const handleReturnConfirmed = () => {
    if (returnConfirmId) {
      returnBike(returnConfirmId);
      addToast("success", "Bike returned to stock successfully.");
      setReturnConfirmId(null);
    }
  };

  const STATS = [
    {
      label: "Total Bikes",
      value: bikes.length,
      icon: Package,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Available Bikes",
      value: availableBikes,
      icon: Bike,
      color: "text-primary",
      bg: "bg-primary/10",
    },
    {
      label: "Active Bookings",
      value: activeBookings.length,
      icon: BookOpen,
      color: "text-accent",
      bg: "bg-accent/10",
    },
    {
      label: "Total Bookings",
      value: totalBookings,
      icon: LayoutDashboard,
      color: "text-accent",
      bg: "bg-accent/10",
    },
  ];

  const bikeToDelete = confirmDeleteId
    ? bikes.find((b) => b.id === confirmDeleteId)
    : null;
  const bookingToReturn = returnConfirmId
    ? allBookings.find((b) => b.id === returnConfirmId)
    : null;

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
      {/* Toast notifications */}
      <div className="fixed top-4 right-4 z-[60] space-y-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-2.5 px-4 py-3 rounded-lg border text-sm font-medium shadow-elevated animate-slide-up max-w-xs ${
              toast.type === "success"
                ? "bg-card border-primary/40 text-foreground"
                : "bg-card border-destructive/40 text-foreground"
            }`}
            data-ocid="admin-toast"
          >
            {toast.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
            )}
            <span className="flex-1">{toast.message}</span>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="text-muted-foreground hover:text-foreground ml-1"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display font-bold text-2xl text-foreground">
            Admin Dashboard
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Manage inventory and active bookings
          </p>
        </div>
        {tab === "inventory" && (
          <button
            type="button"
            onClick={openAddForm}
            className="btn-primary flex items-center gap-1.5 text-sm"
            data-ocid="add-bike-btn"
          >
            <Plus className="h-4 w-4" /> Add Bike
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {STATS.map(({ label, value, icon: Icon, color, bg }) => (
          <div
            key={label}
            className="card-elevated p-4 flex items-center gap-3"
          >
            <div className={`${bg} rounded-md p-2 flex-shrink-0`}>
              <Icon className={`h-5 w-5 ${color}`} />
            </div>
            <div className="min-w-0">
              <p className={`font-bold text-2xl ${color}`}>{value}</p>
              <p className="text-xs text-muted-foreground truncate">{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-border">
        {(["inventory", "bookings"] as const).map((t) => (
          <button
            type="button"
            key={t}
            onClick={() => setTab(t)}
            className={`px-4 py-2.5 text-sm font-medium capitalize transition-smooth border-b-2 -mb-px ${
              tab === t
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
            data-ocid={`admin-tab-${t}`}
          >
            {t === "inventory" ? "Bike Inventory" : "Active Bookings"}
          </button>
        ))}
      </div>

      {/* Inventory Tab */}
      {tab === "inventory" && (
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Search bikes by name…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="input-field text-sm max-w-xs"
            data-ocid="admin-bike-search"
          />

          {filteredBikes.length === 0 ? (
            <div
              className="text-center py-16 border border-dashed border-border rounded-lg space-y-3"
              data-ocid="admin-inventory-empty"
            >
              <Package className="h-12 w-12 text-muted-foreground mx-auto opacity-30" />
              <p className="text-foreground font-medium">No bikes yet</p>
              <p className="text-muted-foreground text-sm max-w-xs mx-auto">
                Your inventory is empty. Add your first bike to make it
                available for customers to browse and book.
              </p>
              <button
                type="button"
                onClick={openAddForm}
                className="btn-primary inline-flex items-center gap-2 text-sm"
                data-ocid="empty-add-bike-btn"
              >
                <Plus className="h-4 w-4" /> Add First Bike
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/40 text-left">
                    {[
                      "Name",
                      "Daily Rate",
                      "Total Stock",
                      "Available Stock",
                      "Actions",
                    ].map((h) => (
                      <th
                        key={h}
                        className="py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredBikes.map((bike: BikeModel) => (
                    <tr
                      key={bike.id}
                      className="border-b border-border last:border-0 hover:bg-secondary/20 transition-smooth"
                      data-ocid={`admin-bike-row-${bike.id}`}
                    >
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <img
                            src={bike.image}
                            alt={bike.name}
                            className="h-9 w-12 object-cover rounded border border-border flex-shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                PLACEHOLDER_IMAGE;
                            }}
                          />
                          <div className="min-w-0">
                            <p className="font-medium text-foreground text-xs leading-tight truncate max-w-[140px]">
                              {bike.name}
                            </p>
                            <p className="text-[10px] text-muted-foreground">
                              {bike.category}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4 font-mono text-xs text-primary font-bold">
                        ₹{bike.dailyRate}/day
                      </td>
                      <td className="py-3 px-4 text-xs text-muted-foreground text-right pr-8">
                        {bike.totalStock}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-block font-bold text-sm px-2 py-0.5 rounded ${
                            bike.availableStock > 2
                              ? "bg-primary/15 text-primary"
                              : bike.availableStock > 0
                                ? "bg-accent/15 text-accent"
                                : "bg-destructive/15 text-destructive"
                          }`}
                        >
                          {bike.availableStock}
                        </span>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openEditForm(bike)}
                            title="Edit bike"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary/25 transition-smooth text-xs font-medium"
                            data-ocid={`edit-bike-${bike.id}`}
                          >
                            <Edit2 className="h-3.5 w-3.5" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(bike.id)}
                            title="Delete bike"
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-accent/10 text-accent hover:bg-accent/25 transition-smooth text-xs font-medium"
                            data-ocid={`delete-bike-${bike.id}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Bookings Tab */}
      {tab === "bookings" && (
        <div className="space-y-3">
          {allBookings.length === 0 ? (
            <div
              className="text-center py-16 border border-dashed border-border rounded-lg"
              data-ocid="admin-bookings-empty"
            >
              <BookOpen className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-40" />
              <p className="text-muted-foreground text-sm">No bookings yet.</p>
              <p className="text-xs text-muted-foreground/60 mt-1">
                Bookings will appear here once customers check out.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-lg border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/40 text-left">
                    {[
                      "Bike Model",
                      "User",
                      "Duration",
                      "Delivery Address",
                      "Status",
                      "Action",
                    ].map((h) => (
                      <th
                        key={h}
                        className="py-3 px-4 text-xs font-semibold text-muted-foreground uppercase tracking-wider"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {allBookings.map((booking) => {
                    const addr = booking.deliveryAddress;
                    const addrLine = addr
                      ? `${addr.street}, ${addr.city}`
                      : "—";
                    const isActive =
                      booking.status === "confirmed" ||
                      booking.status === "active" ||
                      booking.status === "pending";
                    return (
                      <tr
                        key={booking.id}
                        className="border-b border-border last:border-0 hover:bg-secondary/20 transition-smooth"
                        data-ocid={`admin-booking-row-${booking.id}`}
                      >
                        <td className="py-3 px-4">
                          <p className="text-xs font-medium text-foreground">
                            {booking.bikeName}
                          </p>
                          <p className="text-[10px] text-muted-foreground font-mono">
                            {booking.id}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-xs font-mono text-muted-foreground">
                          {booking.userId
                            ? truncatePrincipal(booking.userId)
                            : "Guest"}
                        </td>
                        <td className="py-3 px-4 text-xs text-foreground">
                          {formatDuration(booking.duration)}
                        </td>
                        <td className="py-3 px-4 max-w-[160px]">
                          <p className="text-xs text-foreground truncate">
                            {addrLine}
                          </p>
                          {addr?.pincode && (
                            <p className="text-[10px] text-muted-foreground">
                              {addr.pincode}
                            </p>
                          )}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={`px-2 py-0.5 rounded text-xs font-semibold capitalize ${STATUS_STYLES[booking.status]}`}
                          >
                            {booking.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          {isActive && (
                            <button
                              type="button"
                              onClick={() => setReturnConfirmId(booking.id)}
                              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary/25 transition-smooth text-xs font-medium"
                              data-ocid={`admin-return-${booking.id}`}
                            >
                              <RotateCcw className="h-3 w-3" /> Return Bike
                            </button>
                          )}
                          {!isActive && (
                            <span className="text-xs text-muted-foreground/50 flex items-center gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              {booking.status === "completed"
                                ? "Returned"
                                : "Closed"}
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Add / Edit Bike Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          data-ocid="bike-form-modal"
        >
          <div className="bg-card border border-border rounded-xl w-full max-w-lg p-5 space-y-4 animate-slide-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {formMode === "add" ? (
                  <Plus className="h-4 w-4 text-primary" />
                ) : (
                  <Edit2 className="h-4 w-4 text-primary" />
                )}
                <h2 className="font-display font-semibold text-foreground text-sm">
                  {formMode === "add"
                    ? "Add New Bike Model"
                    : "Edit Bike Model"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="p-1 text-muted-foreground hover:text-foreground transition-smooth"
                aria-label="Close form"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label
                  htmlFor="bike-name"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Bike Name *
                </label>
                <input
                  id="bike-name"
                  type="text"
                  placeholder="e.g. Royal Enfield Classic 350"
                  value={form.name}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, name: e.target.value }))
                  }
                  className="input-field text-sm w-full"
                  data-ocid="bike-form-name"
                />
              </div>
              <div>
                <label
                  htmlFor="bike-rate"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Daily Rate (₹) *
                </label>
                <input
                  id="bike-rate"
                  type="number"
                  min={1}
                  value={form.dailyRate}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      dailyRate: Number(e.target.value),
                    }))
                  }
                  className="input-field text-sm w-full"
                  data-ocid="bike-form-rate"
                />
              </div>
              <div>
                <label
                  htmlFor="bike-stock"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Total Stock *
                </label>
                <input
                  id="bike-stock"
                  type="number"
                  min={1}
                  value={form.totalStock}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      totalStock: Number(e.target.value),
                    }))
                  }
                  className="input-field text-sm w-full"
                  data-ocid="bike-form-stock"
                />
              </div>
              <div>
                <label
                  htmlFor="bike-category"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Category
                </label>
                <select
                  id="bike-category"
                  value={form.category}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, category: e.target.value }))
                  }
                  className="input-field text-sm w-full"
                  data-ocid="bike-form-category"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor="bike-image"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Image URL{" "}
                  <span className="text-muted-foreground/60">
                    (leave blank for default)
                  </span>
                </label>
                <input
                  id="bike-image"
                  type="text"
                  placeholder="https://example.com/bike.jpg"
                  value={form.image}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, image: e.target.value }))
                  }
                  className="input-field text-sm w-full"
                  data-ocid="bike-form-image"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="bike-description"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Description *
                </label>
                <textarea
                  id="bike-description"
                  placeholder="Brief description of the bike…"
                  value={form.description}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, description: e.target.value }))
                  }
                  className="input-field text-sm w-full h-20 resize-none"
                  data-ocid="bike-form-description"
                />
              </div>
              <div className="sm:col-span-2">
                <label
                  htmlFor="bike-features"
                  className="text-xs text-muted-foreground mb-1 block"
                >
                  Features{" "}
                  <span className="text-muted-foreground/60">
                    (one per line)
                  </span>
                </label>
                <textarea
                  id="bike-features"
                  value={form.features.join("\n")}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      features: e.target.value.split("\n"),
                    }))
                  }
                  placeholder={"150km Range\nFast Charge\nConnected App"}
                  className="input-field text-sm w-full h-16 resize-none"
                  data-ocid="bike-form-features"
                />
              </div>
            </div>
            <div className="flex gap-3 pt-1">
              <button
                type="button"
                disabled={!form.name.trim() || !form.description.trim()}
                onClick={handleSaveBike}
                className="btn-primary text-sm disabled:opacity-40 flex-1"
                data-ocid="submit-bike-form"
              >
                {formMode === "add" ? "Add Bike Model" : "Save Changes"}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn-secondary text-sm"
                data-ocid="cancel-bike-form"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDeleteId && bikeToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          data-ocid="delete-confirm-modal"
        >
          <div className="bg-card border border-border rounded-lg w-full max-w-sm p-5 space-y-4 animate-slide-up">
            <div className="flex items-start gap-3">
              <div className="bg-accent/15 rounded-full p-2 flex-shrink-0">
                <AlertTriangle className="h-5 w-5 text-accent" />
              </div>
              <div>
                <h2 className="font-display font-bold text-foreground">
                  Delete Bike?
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Remove{" "}
                  <span className="text-foreground font-medium">
                    {bikeToDelete.name}
                  </span>{" "}
                  from inventory? This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleDeleteConfirmed}
                className="flex-1 px-4 py-2 rounded-md bg-accent text-accent-foreground text-sm font-semibold hover:bg-accent/90 transition-smooth"
                data-ocid="confirm-delete-bike"
              >
                Delete
              </button>
              <button
                type="button"
                onClick={() => setConfirmDeleteId(null)}
                className="flex-1 btn-secondary text-sm"
                data-ocid="cancel-delete-bike"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Return Confirmation Modal */}
      {returnConfirmId && bookingToReturn && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          data-ocid="return-confirm-modal"
        >
          <div className="bg-card border border-border rounded-lg w-full max-w-sm p-5 space-y-4 animate-slide-up">
            <div className="flex items-start gap-3">
              <div className="bg-primary/15 rounded-full p-2 flex-shrink-0">
                <RotateCcw className="h-5 w-5 text-primary" />
              </div>
              <div>
                <h2 className="font-display font-bold text-foreground">
                  Return Bike?
                </h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Mark booking{" "}
                  <span className="text-foreground font-mono text-xs">
                    {bookingToReturn.id}
                  </span>{" "}
                  as completed and return{" "}
                  <span className="text-foreground font-medium">
                    {bookingToReturn.bikeName}
                  </span>{" "}
                  to stock?
                </p>
              </div>
              <button
                type="button"
                onClick={() => setReturnConfirmId(null)}
                className="ml-auto p-1 text-muted-foreground hover:text-foreground transition-smooth"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={handleReturnConfirmed}
                className="flex-1 btn-primary text-sm"
                data-ocid="confirm-return-bike"
              >
                Confirm Return
              </button>
              <button
                type="button"
                onClick={() => setReturnConfirmId(null)}
                className="flex-1 btn-secondary text-sm"
                data-ocid="cancel-return-bike"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
