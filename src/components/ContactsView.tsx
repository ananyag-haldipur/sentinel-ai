import React, { useState } from 'react';
import {
  Users,
  UserPlus,
  Trash2,
  Edit2,
  Phone,
  MessageSquare,
  AlertCircle,
  CheckCircle2,
  Shield,
  Star,
  Share2,
  Check,
  X,
} from 'lucide-react';
import { EmergencyContact } from '../types/sentinel';

interface ContactsViewProps {
  contacts: EmergencyContact[];
  onAddContact: (contact: {
    name: string;
    phone: string;
    relationship: string;
    priority: number;
    notifySms: boolean;
    notifyWhatsapp: boolean;
    isPreferred?: boolean;
  }) => Promise<void>;
  onUpdateContact: (id: string, contact: Partial<EmergencyContact>) => Promise<void>;
  onDeleteContact: (id: string) => Promise<void>;
}

export const ContactsView: React.FC<ContactsViewProps> = ({
  contacts,
  onAddContact,
  onUpdateContact,
  onDeleteContact,
}) => {
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Family');
  const [priority, setPriority] = useState(1);
  const [notifySms, setNotifySms] = useState(true);
  const [notifyWhatsapp, setNotifyWhatsapp] = useState(true);
  const [isPreferred, setIsPreferred] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const resetForm = () => {
    setName('');
    setPhone('');
    setRelationship('Family');
    setPriority(contacts.length + 1);
    setNotifySms(true);
    setNotifyWhatsapp(true);
    setIsPreferred(contacts.length === 0);
    setIsAdding(false);
    setEditingId(null);
    setError(null);
  };

  const handleStartEdit = (contact: EmergencyContact) => {
    setEditingId(contact.id);
    setName(contact.name);
    setPhone(contact.phone);
    setRelationship(contact.relationship);
    setPriority(contact.priority);
    setNotifySms(contact.notifySms);
    setNotifyWhatsapp(contact.notifyWhatsapp);
    setIsPreferred(Boolean(contact.isPreferred));
    setIsAdding(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!name.trim()) {
      setError('Contact name is required.');
      return;
    }

    const cleanPhone = phone.trim();
    if (!cleanPhone || cleanPhone.length < 8) {
      setError('Please provide a valid phone number (e.g. +91 98765 43210).');
      return;
    }

    setSubmitting(true);
    try {
      if (editingId) {
        await onUpdateContact(editingId, {
          name: name.trim(),
          phone: cleanPhone,
          relationship,
          priority: Number(priority),
          notifySms,
          notifyWhatsapp,
          isPreferred,
        });
        setSuccess('Emergency contact updated successfully in database.');
      } else {
        await onAddContact({
          name: name.trim(),
          phone: cleanPhone,
          relationship,
          priority: Number(priority),
          notifySms,
          notifyWhatsapp,
          isPreferred,
        });
        setSuccess('New emergency contact saved persistently to database.');
      }
      resetForm();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Operation failed');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async (id: string) => {
    try {
      await onDeleteContact(id);
      setDeleteConfirmId(null);
      setSuccess('Contact removed from emergency circle.');
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.message || 'Failed to delete contact');
    }
  };

  const getInitials = (contactName: string) => {
    const parts = contactName.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return contactName.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold text-white tracking-wide">Emergency Contacts Network</h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-800 font-mono font-bold">
              {contacts.length} Configured
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Designated responders who receive automated SOS dispatch payloads and live GPS coordinates
          </p>
        </div>

        {!isAdding && (
          <button
            onClick={() => {
              resetForm();
              setIsAdding(true);
            }}
            className="flex items-center space-x-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-teal-500 hover:from-cyan-400 hover:to-teal-400 text-slate-950 font-bold text-xs shadow-md shadow-cyan-500/20 transition-all cursor-pointer self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Emergency Contact</span>
          </button>
        )}
      </div>

      {/* Notifications */}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-500/40 text-red-300 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          <span>{success}</span>
        </div>
      )}

      {/* Add / Edit Form Modal / Card */}
      {isAdding && (
        <div className="p-6 rounded-2xl bg-slate-900 border border-cyan-500/40 shadow-2xl space-y-4 animate-in fade-in">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <h2 className="text-sm font-bold text-white flex items-center space-x-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <span>{editingId ? 'Edit Emergency Contact' : 'Register New Emergency Contact'}</span>
            </h2>
            <button
              onClick={resetForm}
              className="text-xs text-slate-400 hover:text-white"
            >
              Cancel
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Contact Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Priya Sharma"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Phone Number (Mobile) *</label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98765 43210"
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Relationship</label>
                <select
                  value={relationship}
                  onChange={(e) => setRelationship(e.target.value)}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value="Sister">Sister</option>
                  <option value="Mother">Mother</option>
                  <option value="Father">Father</option>
                  <option value="Brother">Brother</option>
                  <option value="Friend">Friend / Colleague</option>
                  <option value="Spouse">Spouse / Partner</option>
                  <option value="Roommate">Roommate</option>
                  <option value="Other">Other Trusted Contact</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">Notification Priority</label>
                <select
                  value={priority}
                  onChange={(e) => setPriority(Number(e.target.value))}
                  className="w-full px-3.5 py-2 bg-slate-950 border border-slate-800 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-500"
                >
                  <option value={1}>Priority 1 (Primary Immediate Dispatch)</option>
                  <option value={2}>Priority 2 (Secondary Backup)</option>
                  <option value={3}>Priority 3 (Tertiary)</option>
                </select>
              </div>
            </div>

            {/* Notification Checkboxes & Preferred */}
            <div className="flex flex-wrap items-center gap-6 pt-2">
              <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPreferred}
                  onChange={(e) => setIsPreferred(e.target.checked)}
                  className="w-4 h-4 rounded text-amber-500 bg-slate-950 border-slate-800 focus:ring-amber-500"
                />
                <span>Set as Preferred Primary Responder</span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifySms}
                  onChange={(e) => setNotifySms(e.target.checked)}
                  className="w-4 h-4 rounded text-cyan-500 bg-slate-950 border-slate-800 focus:ring-cyan-500"
                />
                <span>Enable Automated SMS Intent</span>
              </label>

              <label className="flex items-center space-x-2 text-xs text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={notifyWhatsapp}
                  onChange={(e) => setNotifyWhatsapp(e.target.checked)}
                  className="w-4 h-4 rounded text-teal-500 bg-slate-950 border-slate-800 focus:ring-teal-500"
                />
                <span>Enable WhatsApp Sharing Intent</span>
              </label>
            </div>

            <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
              <button
                type="button"
                onClick={resetForm}
                className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-semibold hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-5 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold shadow-md shadow-cyan-500/20 disabled:opacity-50 cursor-pointer"
              >
                {submitting ? 'Saving...' : editingId ? 'Update Contact' : 'Save Contact'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contacts List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {contacts.map((contact) => (
          <div
            key={contact.id}
            className={`p-5 rounded-2xl bg-slate-900 border shadow-lg flex flex-col justify-between transition-colors ${
              contact.isPreferred ? 'border-cyan-500/50 bg-gradient-to-b from-cyan-950/20 to-slate-900' : 'border-slate-800 hover:border-slate-700'
            }`}
          >
            <div>
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  {/* Initials Avatar */}
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-900 to-slate-800 border border-cyan-500/40 text-cyan-300 flex items-center justify-center font-bold text-xs tracking-wider shrink-0">
                    {getInitials(contact.name)}
                  </div>
                  <div>
                    <div className="flex items-center space-x-1.5">
                      <h3 className="text-sm font-bold text-white">{contact.name}</h3>
                      {contact.isPreferred && (
                        <span className="p-0.5 rounded text-amber-400" title="Preferred Primary Contact">
                          <Star className="w-3.5 h-3.5 fill-amber-400" />
                        </span>
                      )}
                    </div>
                    <div className="text-xs text-slate-400">
                      <span>{contact.relationship}</span>
                      <span className="mx-1.5 text-slate-600">·</span>
                      <span className="font-mono text-[11px] text-slate-500">Priority #{contact.priority}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-1">
                  <button
                    onClick={() => handleStartEdit(contact)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white cursor-pointer"
                    title="Edit contact"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(contact.id)}
                    className="p-2 rounded-lg bg-slate-800 hover:bg-red-950 text-slate-400 hover:text-red-300 cursor-pointer"
                    title="Delete contact"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="mt-3.5 p-3 rounded-xl bg-slate-950 border border-slate-850 font-mono text-xs text-slate-200">
                {contact.phone}
              </div>
            </div>

            {/* Direct Action Dial Bar */}
            <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-[11px] text-slate-500">Instant Alert Test:</span>
              <div className="flex items-center space-x-2">
                <a
                  href={`tel:${contact.phone}`}
                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 font-semibold"
                >
                  <Phone className="w-3 h-3" />
                  <span>Call</span>
                </a>
                <a
                  href={`sms:${contact.phone}?body=Sentinel%20AI%20Alert%20Test`}
                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-teal-300 font-semibold"
                >
                  <MessageSquare className="w-3 h-3" />
                  <span>SMS</span>
                </a>
                <a
                  href={`https://api.whatsapp.com/send?phone=${contact.phone.replace(/[^0-9]/g, '')}&text=Sentinel%20AI%20Alert%20Test`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center space-x-1 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-emerald-300 font-semibold"
                >
                  <Share2 className="w-3 h-3" />
                  <span>WA</span>
                </a>
              </div>
            </div>

            {/* Inline Delete Confirmation Dialog */}
            {deleteConfirmId === contact.id && (
              <div className="mt-3 p-3 rounded-xl bg-red-950/80 border border-red-500/50 text-xs text-red-200 space-y-2">
                <div>Remove <strong>{contact.name}</strong> from emergency responders?</div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => confirmDelete(contact.id)}
                    className="px-3 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold cursor-pointer"
                  >
                    Confirm Delete
                  </button>
                  <button
                    onClick={() => setDeleteConfirmId(null)}
                    className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>

      {contacts.length === 0 && !isAdding && (
        <div className="p-12 rounded-2xl bg-slate-900 border border-slate-800 text-center text-slate-500 text-xs space-y-3">
          <Users className="w-10 h-10 mx-auto text-slate-600 stroke-[1.5]" />
          <div>
            <h3 className="text-sm font-bold text-slate-200">No Emergency Contacts Registered</h3>
            <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
              Configure your primary responders (family, friends, or roommates) who receive instant GPS alerts when SOS triggers.
            </p>
          </div>
          <button
            onClick={() => setIsAdding(true)}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer shadow-md shadow-cyan-500/20"
          >
            Add First Contact
          </button>
        </div>
      )}
    </div>
  );
};
