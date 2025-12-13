import { useState, type FC } from "react";
import type { Shipment } from "../types";
import { ShipmentStatus } from "../types";
import {
  Truck,
  MapPin,
  Calendar,
  ExternalLink,
  AlertTriangle,
  CheckCircle,
  Clock,
} from "lucide-react";
import { analyzeRiskWithSearch } from "../Services/LogisticsServices";

interface ShipmentsProps {
  shipments: Shipment[];
}

const Shipments: FC<ShipmentsProps> = ({ shipments }) => {
  const [riskAnalysis, setRiskAnalysis] = useState<string | null>(null);
  const [analyzingId, setAnalyzingId] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const getStatusColor = (status: ShipmentStatus) => {
    switch (status) {
      case ShipmentStatus.DELIVERED:
        return "bg-emerald-100 text-emerald-700 border-emerald-200";
      case ShipmentStatus.IN_TRANSIT:
        return "bg-blue-100 text-blue-700 border-blue-200";
      case ShipmentStatus.DELAYED:
        return "bg-red-100 text-red-700 border-red-200";
      case ShipmentStatus.PENDING:
        return "bg-amber-100 text-amber-700 border-amber-200";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200";
    }
  };

  const getStatusIcon = (status: ShipmentStatus) => {
    switch (status) {
      case ShipmentStatus.DELIVERED:
        return CheckCircle;
      case ShipmentStatus.DELAYED:
        return AlertTriangle;
      case ShipmentStatus.IN_TRANSIT:
        return Truck;
      default:
        return Clock;
    }
  };

  const handleAnalyzeRisk = async (
    id: string,
    origin: string,
    destination: string
  ) => {
    setAnalyzingId(id);
    setRiskAnalysis(null);
    try {
      const analysis = await analyzeRiskWithSearch(origin, destination);
      setRiskAnalysis(analysis);
    } catch (e) {
      setRiskAnalysis("Failed to analyze risk. Please try again later.");
    } finally {
      setAnalyzingId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-slate-800">Shipment Tracking</h2>
        <span className="bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
          {
            shipments.filter((s) => s.status === ShipmentStatus.IN_TRANSIT)
              .length
          }{" "}
          Active
        </span>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {shipments.map((shipment) => {
          const StatusIcon = getStatusIcon(shipment.status);
          const isExpanded = expandedId === shipment.id;

          return (
            <div
              key={shipment.id}
              className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden transition-all hover:shadow-md"
            >
              <div className="p-6">
                <div className="flex flex-col md:flex-row justify-between md:items-center gap-4 mb-6">
                  <div className="flex items-center gap-4">
                    <div
                      className={`p-3 rounded-full ${getStatusColor(
                        shipment.status
                      )} bg-opacity-20`}
                    >
                      <StatusIcon size={24} />
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-lg font-bold text-slate-800">
                          {shipment.trackingId}
                        </h3>
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-bold border ${getStatusColor(
                            shipment.status
                          )}`}
                        >
                          {shipment.status}
                        </span>
                      </div>
                      <p className="text-slate-500 text-sm flex items-center gap-2">
                        <MapPin size={14} /> {shipment.origin}{" "}
                        <span className="text-slate-300">→</span>{" "}
                        {shipment.destination}
                      </p>
                    </div>
                  </div>
                  <div className="text-left md:text-right">
                    <p className="text-sm text-slate-500 mb-1">
                      Estimated Delivery
                    </p>
                    <p className="text-lg font-semibold text-slate-800 flex items-center md:justify-end gap-2">
                      <Calendar size={18} className="text-slate-400" />
                      {new Date(
                        shipment.estimatedDelivery
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 mb-4">
                  {shipment.items.map((item) => (
                    <span
                      key={`${shipment.id}-${item}`}
                      className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-sm font-medium"
                    >
                      {item}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedId(isExpanded ? null : shipment.id)
                    }
                    className="text-slate-500 hover:text-primary text-sm font-medium flex items-center gap-2 transition-colors focus:outline-none"
                  >
                    {isExpanded ? "Hide Details" : "View Details"}
                  </button>

                  {shipment.status === ShipmentStatus.IN_TRANSIT && (
                    <button
                      type="button"
                      onClick={() =>
                        handleAnalyzeRisk(
                          shipment.id,
                          shipment.origin,
                          shipment.destination
                        )
                      }
                      disabled={analyzingId === shipment.id}
                      className="flex items-center gap-2 text-sm bg-indigo-50 text-indigo-700 px-4 py-2 rounded-lg hover:bg-indigo-100 transition-colors disabled:opacity-50"
                    >
                      {analyzingId === shipment.id ? (
                        <>Processing...</>
                      ) : (
                        <>
                          Analyze Risk{" "}
                          <span className="text-xs bg-indigo-200 px-1.5 rounded">
                            AI
                          </span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              {/* Details Expansion */}
              {isExpanded && (
                <div className="bg-slate-50 p-6 border-t border-slate-100 animate-fade-in">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
                    <div>
                      <p className="font-semibold text-slate-700 mb-2">
                        Carrier Information
                      </p>
                      <p className="text-slate-600">
                        LogiTrans Global Logistics
                      </p>
                      <p className="text-slate-600">Service: Express Freight</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700 mb-2">
                        Package Details
                      </p>
                      <p className="text-slate-600">Weight: 450kg</p>
                      <p className="text-slate-600">Dimensions: 2x2x1.5m</p>
                    </div>
                    <div>
                      <p className="font-semibold text-slate-700 mb-2">
                        Updates
                      </p>
                      <p className="text-slate-600">
                        Latest scan: {shipment.origin} Distribution Center
                      </p>
                      <p className="text-slate-600 mt-1">Status: On Schedule</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* AI Risk Analysis Modal */}
      {riskAnalysis && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-indigo-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold flex items-center gap-2 text-indigo-900">
                <span className="p-2 bg-indigo-100 rounded-lg">
                  <AlertTriangle size={20} className="text-indigo-600" />
                </span>
                Route Risk Analysis
              </h3>
              <button
                type="button"
                onClick={() => setRiskAnalysis(null)}
                className="text-slate-400 hover:text-slate-600"
                aria-label="Close risk analysis"
                title="Close risk analysis"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-5 rounded-xl text-slate-700 text-sm leading-relaxed border border-slate-100 max-h-[60vh] overflow-y-auto">
              {riskAnalysis}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setRiskAnalysis(null)}
                className="px-6 py-2 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-colors font-medium shadow-lg shadow-indigo-200"
              >
                Acknowledge
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Shipments;
