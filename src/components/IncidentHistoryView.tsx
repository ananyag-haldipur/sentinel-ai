import React, { useState } from 'react';
import {
  MoreVertical,
  Download,
  Trash2,
  CheckCircle2,
  AlertTriangle,
  Activity,
} from 'lucide-react';
import { SafetyEvent, IncidentAnalytics } from '../types/sentinel';
import { Chip } from './ui/Chip';
import { Sheet } from './ui/Sheet';
import { Button } from './ui/Button';

interface IncidentHistoryViewProps {
  events: SafetyEvent[];
  analytics: IncidentAnalytics | null;
  onDeleteEvent: (id: string) => Promise<void>;
  onClearAll: () => Promise<void>;
}

export const IncidentHistoryView: React.FC<IncidentHistoryViewProps> = ({
  events,
  onDeleteEvent,
  onClearAll,
}) => {
  const [filterType, setFilterType] = useState<string>('ALL');
  const [overflowOpen, setOverflowOpen] = useState(false);

  const filteredEvents = events.filter((ev) => {
    if (filterType === 'ALL') return true;
    return ev.eventType === filterType;
  });

  // Group timeline by day
  const groupedByDay = React.useMemo(() => {
    const groups: Record<string, SafetyEvent[]> = {};
    for (const ev of filteredEvents) {
      const dateKey = new Date(ev.timestamp).toLocaleDateString(undefined, {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
      if (!groups[dateKey]) groups[dateKey] = [];
      groups[dateKey].push(ev);
    }
    return Object.entries(groups);
  }, [filteredEvents]);

  const handleExportCsv = () => {
    const headers = ['ID', 'Type', 'Risk', 'Title', 'Details', 'Timestamp'];
    const rows = events.map((e) => [
      e.id,
      e.eventType,
      e.riskLevel,
      `"${e.title.replace(/"/g, '""')}"`,
      `"${e.details.replace(/"/g, '""')}"`,
      e.timestamp,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sentinel-history.csv';
    a.click();
    URL.revokeObjectURL(url);
    setOverflowOpen(false);
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(events, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sentinel-history.json';
    a.click();
    URL.revokeObjectURL(url);
    setOverflowOpen(false);
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] leading-[28px] font-bold text-ink tracking-tight">
            History
          </h1>
          <p className="text-[14px] text-ink-2 mt-0.5">
            {events.length} recorded event{events.length === 1 ? '' : 's'}
          </p>
        </div>
        <button
          type="button"
          aria-label="Export and history options"
          onClick={() => setOverflowOpen(true)}
          className="min-w-[44px] min-h-[44px] rounded-[12px] bg-surface border border-border text-ink-2 hover:text-ink flex items-center justify-center cursor-pointer"
        >
          <MoreVertical className="w-5 h-5" />
        </button>
      </div>

      {/* Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto scrollbar-none pb-1">
        <Chip active={filterType === 'ALL'} onClick={() => setFilterType('ALL')}>
          All
        </Chip>
        <Chip
          active={filterType === 'SOS_TRIGGERED'}
          onClick={() => setFilterType('SOS_TRIGGERED')}
        >
          SOS
        </Chip>
        <Chip
          active={filterType === 'MANUAL_CHECKIN'}
          onClick={() => setFilterType('MANUAL_CHECKIN')}
        >
          Check-ins
        </Chip>
        <Chip
          active={filterType === 'ANOMALY_DETECTED'}
          onClick={() => setFilterType('ANOMALY_DETECTED')}
        >
          Alerts
        </Chip>
      </div>

      {/* Timeline Grouped by Day */}
      {groupedByDay.length === 0 ? (
        <div className="bg-surface border border-border rounded-[16px] p-6 text-center text-[14px] text-ink-3">
          No events match this filter.
        </div>
      ) : (
        <div className="space-y-5">
          {groupedByDay.map(([day, dayEvents]) => (
            <div key={day} className="space-y-2">
              <div className="text-[13px] font-semibold text-ink-3 px-1">
                {day}
              </div>
              <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
                {dayEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="px-4 py-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0">
                      {ev.eventType === 'SOS_TRIGGERED' ? (
                        <AlertTriangle className="w-4 h-4 text-sos shrink-0 mt-1" />
                      ) : ev.eventType === 'ANOMALY_DETECTED' ? (
                        <Activity className="w-4 h-4 text-risk-mod shrink-0 mt-1" />
                      ) : (
                        <CheckCircle2 className="w-4 h-4 text-risk-low shrink-0 mt-1" />
                      )}
                      <div className="min-w-0">
                        <div className="text-[15px] font-semibold text-ink">
                          {ev.title}
                        </div>
                        <div className="text-[13px] text-ink-2 mt-0.5">
                          {ev.details}
                        </div>
                        <div className="text-[12px] text-ink-3 mt-1 tabular-nums">
                          {new Date(ev.timestamp).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      aria-label="Delete event"
                      onClick={() => onDeleteEvent(ev.id)}
                      className="min-w-[36px] min-h-[36px] rounded-[10px] text-ink-3 hover:text-risk-high flex items-center justify-center shrink-0 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Overflow Menu Sheet */}
      <Sheet
        isOpen={overflowOpen}
        onClose={() => setOverflowOpen(false)}
        title="History options"
      >
        <div className="space-y-2.5">
          <Button variant="secondary" fullWidth onClick={handleExportCsv}>
            <Download className="w-4 h-4 text-accent" />
            <span>Export as CSV</span>
          </Button>
          <Button variant="secondary" fullWidth onClick={handleExportJson}>
            <Download className="w-4 h-4 text-accent" />
            <span>Export as JSON</span>
          </Button>
          <Button
            variant="outline"
            fullWidth
            className="text-risk-high border-risk-high/40"
            onClick={async () => {
              await onClearAll();
              setOverflowOpen(false);
            }}
          >
            <Trash2 className="w-4 h-4" />
            <span>Clear all history</span>
          </Button>
        </div>
      </Sheet>
    </div>
  );
};
