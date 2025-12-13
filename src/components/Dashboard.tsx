import React from "react";
import { InventoryItem, Shipment, ShipmentStatus } from "../types";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { TrendingUp, AlertTriangle, Box, Truck } from "lucide-react";

interface DashboardProps {
  inventory: InventoryItem[];
  shipments: Shipment[];
}

const StatCard: React.FC<{
  title: string;
  value: string | number;
  icon: React.ElementType;
  color: string;
  trend?: string;
}> = ({ title, value, icon: Icon, color, trend }) => (
  <div className="bg-white rounded-xl shadow-sm p-6 border border-slate-100 flex items-start justify-between">
    <div>
      <p className="text-sm font-medium text-slate-500 mb-1">{title}</p>
      <h3 className="text-2xl font-bold text-slate-800">{value}</h3>
      {trend && (
        <p className="text-xs text-emerald-600 mt-2 flex items-center">
          <TrendingUp size={12} className="mr-1" /> {trend}
        </p>
      )}
    </div>
    <div className={`p-3 rounded-lg ${color}`}>
      <Icon className="text-white" size={24} />
    </div>
  </div>
);

const COLORS = ["#10b981", "#f59e0b", "#3b82f6", "#ef4444"];
const LEGEND_DOT_COLORS = [
  "bg-emerald-500",
  "bg-amber-500",
  "bg-blue-500",
  "bg-red-500",
];

const Dashboard: React.FC<DashboardProps> = ({ inventory, shipments }) => {
  // Calculated Metrics
  const totalInventoryValue = inventory.reduce(
    (acc, item) => acc + item.quantity * item.unitPrice,
    0
  );
  const lowStockCount = inventory.filter((i) => i.quantity < 50).length;
  const activeShipments = shipments.filter(
    (s) => s.status === ShipmentStatus.IN_TRANSIT
  ).length;
  const pendingShipments = shipments.filter(
    (s) => s.status === ShipmentStatus.PENDING
  ).length;

  // Chart Data Preparation
  const stockByLocation = React.useMemo(() => {
    const data: Record<string, number> = {};
    inventory.forEach((item) => {
      data[item.location] = (data[item.location] || 0) + item.quantity;
    });
    return Object.keys(data).map((loc) => ({ name: loc, value: data[loc] }));
  }, [inventory]);

  const shipmentStatusData = React.useMemo(() => {
    const counts = {
      [ShipmentStatus.DELIVERED]: 0,
      [ShipmentStatus.IN_TRANSIT]: 0,
      [ShipmentStatus.PENDING]: 0,
      [ShipmentStatus.DELAYED]: 0,
    };
    shipments.forEach((s) => {
      if (counts[s.status] !== undefined) counts[s.status]++;
    });
    return Object.keys(counts).map((status) => ({
      name: status,
      value: counts[status as ShipmentStatus],
    }));
  }, [shipments]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-slate-800">
          Operational Overview
        </h2>
        <span className="text-sm text-slate-500">
          Last updated: {new Date().toLocaleTimeString()}
        </span>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Inventory Value"
          value={`$${totalInventoryValue.toLocaleString()}`}
          icon={Box}
          color="bg-blue-500"
          trend="+5.2% from last month"
        />
        <StatCard
          title="Active Shipments"
          value={activeShipments}
          icon={Truck}
          color="bg-emerald-500"
        />
        <StatCard
          title="Pending Orders"
          value={pendingShipments}
          icon={TrendingUp}
          color="bg-indigo-500"
        />
        <StatCard
          title="Low Stock Alerts"
          value={lowStockCount}
          icon={AlertTriangle}
          color="bg-amber-500"
          trend="Action required"
        />
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        {/* Inventory Distribution */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Inventory by Location
          </h3>
          <div className="h-64">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
              minHeight={1}
            >
              <BarChart data={stockByLocation}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} />
                <YAxis axisLine={false} tickLine={false} />
                <Tooltip />
                <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Shipment Status */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-100">
          <h3 className="text-lg font-semibold text-slate-800 mb-4">
            Shipment Status
          </h3>
          <div className="h-64">
            <ResponsiveContainer
              width="100%"
              height="100%"
              minWidth={0}
              minHeight={1}
            >
              <PieChart>
                <Pie
                  data={shipmentStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {shipmentStatusData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex justify-center gap-4 mt-2">
            {shipmentStatusData.map((entry, index) => (
              <div
                key={entry.name}
                className="flex items-center text-xs text-slate-500"
              >
                <div
                  className={`w-2 h-2 rounded-full mr-2 ${
                    LEGEND_DOT_COLORS[index % LEGEND_DOT_COLORS.length]
                  }`}
                />
                {entry.name}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
