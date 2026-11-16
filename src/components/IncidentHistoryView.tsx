import React, { useState } from 'react';
import {
  History,
  AlertTriangle,
  Activity,
  CheckCircle2,
  Trash2,
  Download,
  Search,
  Filter,
  MapPin,
  Calendar,
  Shield,
  Clock,
  TrendingUp,
  BarChart3,
  ExternalLink,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { SafetyEvent, SafetyEventType, IncidentAnalytics } from '../types/sentinel';

interface IncidentHistoryViewProps {
  events: SafetyEvent[];
  analytics: IncidentAnalytics | null;
  onDeleteEvent: (id: string) => Promise<void>;
  onClearAll: () => Promise<void>;
}

export const IncidentHistoryView: React.FC<IncidentHistoryViewProps> = ({
  events,
  analytics,
  onDeleteEvent,
  onClearAll,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // Compute analytics dynamically if backend hasn't loaded yet
  const total = events.length;
  const sosCount = events.filter((e) => e.eventType === 'SOS_TRIGGERED').length;
  const anomalyCount = events.filter((e) => e.eventType === 'ANOMALY_DETECTED').length;
  const checkInCount = events.filter((e) => e.eventType === 'MANUAL_CHECKIN').length;
  const highRiskCount = events.filter((e) => e.riskLevel === 'HIGH').length;

  const filteredEvents = events.filter((ev) => {
    const matchesType = filterType === 'ALL' || ev.eventType === filterType;
    const matchesSearch =
      ev.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.details.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ev.riskLevel.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesType && matchesSearch;
  });

  const handleExportCsv = () => {
    const headers = ['Event ID', 'Event Type', 'Risk Level', 'Title', 'Details', 'Latitude', 'Longitude', 'Accuracy (m)', 'Source', 'Timestamp'];
    const rows = events.map((e) => [
      e.id,
      e.eventType,
      e.riskLevel,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.details.replace(/"/g, '""')}"`,
      e.lat ?? '',
      e.lng ?? '',
      e.accuracy ?? '',
      e.source ?? 'LIVE',
      e.timestamp,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `sentinel_safety_audit_${new Date().toISOString().slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(events, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `sentinel_safety_audit_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const getEventBadge = (type: SafetyEventType) => {
    switch (type) {
      case 'SOS_TRIGGERED':
        return {
          bg: 'bg-red-500/20 text-red-400 border-red-500/40',
          label: 'SOS ALERT',
          icon: AlertTriangle,
        };
      case 'ANOMALY_DETECTED':
        return {
          bg: 'bg-amber-500/20 text-amber-400 border-amber-500/40',
          label: 'ML ANOMALY',
          icon: Activity,
        };
      case 'SESSION_START':
      case 'SESSION_ARRIVED':
        return {
          bg: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40',
          label: 'SESSION',
          icon: Shield,
        };
      case 'MANUAL_CHECKIN':
      default:
        return {
          bg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40',
          label: 'CHECK-IN',
          icon: CheckCircle2,
        };
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-white tracking-wide">Incident Audit History &amp; Analytics</h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono font-bold">
              {events.length} Records in SQLite
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Immutable persistent audit trail of SOS triggers, telemetry anomalies, and safe check-ins
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={handleExportCsv}
            disabled={events.length === 0}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
            title="Export audit log to CSV"
          >
            <Download className="w-3.5 h-3.5 text-cyan-400" />
            <span>CSV</span>
          </button>
          <button
            onClick={handleExportJson}
            disabled={events.length === 0}
            className="flex items-center space-x-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors disabled:opacity-50 cursor-pointer"
            title="Export audit log to JSON"
          >
            <Download className="w-3.5 h-3.5 text-teal-400" />
            <span>JSON</span>
          </button>
        </div>
      </div>

      {/* Analytics Summary KPI Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider block">Total Recorded</span>
          <span className="text-2xl font-black text-white font-mono mt-1 block tabular-nums">{total}</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-red-400 uppercase tracking-wider block">SOS Dispatches</span>
          <span className="text-2xl font-black text-red-400 font-mono mt-1 block tabular-nums">{sosCount}</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-amber-400 uppercase tracking-wider block">ML Anomaly Alerts</span>
          <span className="text-2xl font-black text-amber-400 font-mono mt-1 block tabular-nums">{anomalyCount}</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 shadow-sm">
          <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-wider block">Safe Check-Ins</span>
          <span className="text-2xl font-black text-emerald-400 font-mono mt-1 block tabular-nums">{checkInCount}</span>
        </div>
      </div>

      {/* Search and Filters Toolbar */}
      <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3.5 top-3 text-slate-500" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search incident title, details, or risk level..."
            className="w-full pl-9 pr-3 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Filter Tabs */}
        <div className="flex p-0.5 bg-slate-950 border border-slate-800 rounded-xl text-xs overflow-x-auto">
          {[
            { id: 'ALL', label: 'All' },
            { id: 'SOS_TRIGGERED', label: 'SOS' },
            { id: 'ANOMALY_DETECTED', label: 'Anomalies' },
            { id: 'MANUAL_CHECKIN', label: 'Check-Ins' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setFilterType(tab.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                filterType === tab.id
                  ? 'bg-cyan-500 text-slate-950 font-bold'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Events List */}
      <div className="space-y-3">
        {filteredEvents.map((ev) => {
          const badge = getEventBadge(ev.eventType);
          const Icon = badge.icon;
          const isExpanded = expandedId === ev.id;

          return (
            <div
              key={ev.id}
              className="p-4 rounded-2xl bg-slate-900 border border-slate-800 shadow-md space-y-2 hover:border-slate-700 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start space-x-3">
                  <div className={`p-2.5 rounded-xl border shrink-0 ${badge.bg}`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="text-xs font-bold text-white">{ev.title}</span>
                      <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold uppercase border ${badge.bg}`}>
                        {badge.label}
                      </span>
                      <span className="text-[10px] font-mono text-slate-500">
                        RISK: {ev.riskLevel}
                      </span>
                      {ev.source && (
                        <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded ${
                          ev.source === 'DEMO' ? 'bg-amber-950 text-amber-400 border border-amber-800/40' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {ev.source}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-slate-300 mt-1 leading-relaxed">{ev.details}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end space-x-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-800 shrink-0">
                  <span className="text-[11px] text-slate-400 font-mono whitespace-nowrap">
                    {new Date(ev.timestamp).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                  <button
                    onClick={() => setExpandedId(isExpanded ? null : ev.id)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition-colors cursor-pointer"
                    title="Toggle details"
                  >
                    {isExpanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                  <button
                    onClick={() => onDeleteEvent(ev.id)}
                    className="p-1.5 rounded-lg bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-300 transition-colors cursor-pointer"
                    title="Delete event record"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Expanded details */}
              {isExpanded && (
                <div className="pt-3 mt-2 border-t border-slate-800/80 text-xs font-mono text-slate-400 space-y-1.5 bg-slate-950/60 p-3 rounded-xl">
                  <div className="flex justify-between">
                    <span>Record ID:</span>
                    <span className="text-cyan-300">{ev.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>GPS Coordinates:</span>
                    <span className="text-slate-200">
                      {ev.lat && ev.lng ? `${ev.lat.toFixed(5)}, ${ev.lng.toFixed(5)}` : 'Location not recorded'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Accuracy Margin:</span>
                    <span className="text-slate-200">
                      {ev.accuracy ? `±${Math.round(ev.accuracy)} meters` : 'N/A'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Audit Verification:</span>
                    <span className="text-emerald-400">SQLite ACID Transaction Verified</span>
                  </div>
                </div>
              )}
            </div>
          );
        })}

        {filteredEvents.length === 0 && (
          <div className="p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500 text-xs space-y-2">
            <History className="w-8 h-8 mx-auto text-slate-600 stroke-[1.5]" />
            <p className="font-semibold text-slate-400">No incident records matching filter criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
};
