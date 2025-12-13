import { ShipmentStatus, type InventoryItem, type Shipment } from "./types";

export const APP_NAME = "LogiChain AI";

export const MOCK_INVENTORY: InventoryItem[] = [
  {
    id: "inv-001",
    name: "Industrial Pallets",
    sku: "PAL-IND-001",
    quantity: 120,
    unitPrice: 18.5,
    category: "Packaging",
    location: "Warehouse A",
    lastUpdated: new Date().toISOString().split("T")[0],
  },
  {
    id: "inv-002",
    name: "Cardboard Boxes (Large)",
    sku: "BOX-L-010",
    quantity: 42,
    unitPrice: 2.25,
    category: "Packaging",
    location: "Warehouse B",
    lastUpdated: new Date().toISOString().split("T")[0],
  },
  {
    id: "inv-003",
    name: "Stretch Wrap Rolls",
    sku: "WRAP-STR-005",
    quantity: 260,
    unitPrice: 9.95,
    category: "Packaging",
    location: "Warehouse A",
    lastUpdated: new Date().toISOString().split("T")[0],
  },
  {
    id: "inv-004",
    name: "Forklift Batteries",
    sku: "BAT-FL-220",
    quantity: 8,
    unitPrice: 780,
    category: "Equipment",
    location: "Service Bay",
    lastUpdated: new Date().toISOString().split("T")[0],
  },
];

const daysFromNow = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
};

export const MOCK_SHIPMENTS: Shipment[] = [
  {
    id: "shp-001",
    trackingId: "LC-TRK-10492",
    origin: "Lagos, NG",
    destination: "Abuja, NG",
    status: ShipmentStatus.IN_TRANSIT,
    estimatedDelivery: daysFromNow(2),
    items: ["Industrial Pallets", "Stretch Wrap Rolls"],
  },
  {
    id: "shp-002",
    trackingId: "LC-TRK-20411",
    origin: "Accra, GH",
    destination: "Lagos, NG",
    status: ShipmentStatus.PENDING,
    estimatedDelivery: daysFromNow(5),
    items: ["Cardboard Boxes (Large)"],
  },
  {
    id: "shp-003",
    trackingId: "LC-TRK-88901",
    origin: "Port Harcourt, NG",
    destination: "Kano, NG",
    status: ShipmentStatus.DELAYED,
    estimatedDelivery: daysFromNow(7),
    items: ["Forklift Batteries"],
  },
];
