import React, { useState } from 'react';
import {
  UserPlus,
  Phone,
  MoreVertical,
  Star,
  Edit2,
  Trash2,
  MessageSquare,
  Share2,
} from 'lucide-react';
import { EmergencyContact } from '../types/sentinel';
import { Button } from './ui/Button';
import { Sheet } from './ui/Sheet';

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
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [menuContact, setMenuContact] = useState<EmergencyContact | null>(null);

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [relationship, setRelationship] = useState('Family');
  const [isPreferred, setIsPreferred] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sortedContacts = React.useMemo(() => {
    return [...contacts].sort((a, b) => {
      if (a.isPreferred && !b.isPreferred) return -1;
      if (!a.isPreferred && b.isPreferred) return 1;
      return (a.priority || 99) - (b.priority || 99);
    });
  }, [contacts]);

  const openNew = () => {
    setEditingId(null);
    setName('');
    setPhone('');
    setRelationship('Family');
    setIsPreferred(contacts.length === 0);
    setError(null);
    setFormOpen(true);
  };

  const openEdit = (c: EmergencyContact) => {
    setMenuContact(null);
    setEditingId(c.id);
    setName(c.name);
    setPhone(c.phone);
    setRelationship(c.relationship);
    setIsPreferred(Boolean(c.isPreferred));
    setError(null);
    setFormOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) {
      setError('Name and phone number are required.');
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      if (editingId) {
        await onUpdateContact(editingId, {
          name: name.trim(),
          phone: phone.trim(),
          relationship,
          isPreferred,
        });
      } else {
        await onAddContact({
          name: name.trim(),
          phone: phone.trim(),
          relationship,
          priority: contacts.length + 1,
          notifySms: true,
          notifyWhatsapp: true,
          isPreferred,
        });
      }
      setFormOpen(false);
    } catch (err: any) {
      setError(err.message || 'Could not save contact.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5 max-w-2xl mx-auto">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-[22px] leading-[28px] font-bold text-ink tracking-tight">
            Emergency Contacts
          </h1>
          <p className="text-[14px] text-ink-2 mt-0.5">
            Primary contact is pinned first for quick calling.
          </p>
        </div>
        <Button variant="primary" onClick={openNew}>
          <UserPlus className="w-4 h-4" />
          <span>Add</span>
        </Button>
      </div>

      {sortedContacts.length === 0 ? (
        <div className="bg-surface border border-border rounded-[16px] p-6 text-center space-y-3">
          <p className="text-[15px] text-ink-2">
            No emergency contacts saved yet. Add someone you trust so SOS alerts can reach them.
          </p>
          <Button variant="primary" onClick={openNew}>
            Add first contact
          </Button>
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-[16px] divide-y divide-border overflow-hidden">
          {sortedContacts.map((contact) => (
            <div
              key={contact.id}
              className="px-4 py-3.5 flex items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-accent/15 text-accent font-bold text-[14px] flex items-center justify-center shrink-0">
                  {contact.name.slice(0, 2).toUpperCase()}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[15px] font-semibold text-ink truncate">
                      {contact.name}
                    </span>
                    {contact.isPreferred && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[8px] bg-accent/15 text-accent text-[11px] font-semibold shrink-0">
                        <Star className="w-3 h-3 fill-current" />
                        Primary
                      </span>
                    )}
                  </div>
                  <div className="text-[13px] text-ink-3 truncate">
                    {contact.relationship} · {contact.phone}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <a
                  href={`tel:${contact.phone}`}
                  aria-label={`Call ${contact.name}`}
                  className="min-w-[44px] min-h-[44px] rounded-[12px] bg-raised border border-border text-accent flex items-center justify-center"
                >
                  <Phone className="w-4 h-4" />
                </a>
                <button
                  type="button"
                  aria-label={`More actions for ${contact.name}`}
                  onClick={() => setMenuContact(contact)}
                  className="min-w-[44px] min-h-[44px] rounded-[12px] text-ink-3 hover:text-ink hover:bg-raised flex items-center justify-center cursor-pointer"
                >
                  <MoreVertical className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Row Action Menu Sheet */}
      <Sheet
        isOpen={Boolean(menuContact)}
        onClose={() => setMenuContact(null)}
        title={menuContact?.name}
        subtitle={menuContact?.phone}
      >
        {menuContact && (
          <div className="space-y-2">
            {!menuContact.isPreferred && (
              <Button
                variant="secondary"
                fullWidth
                onClick={async () => {
                  await onUpdateContact(menuContact.id, { isPreferred: true });
                  setMenuContact(null);
                }}
              >
                <Star className="w-4 h-4 text-accent" />
                <span>Set as primary contact</span>
              </Button>
            )}
            <a
              href={`sms:${menuContact.phone}`}
              className="w-full min-h-[48px] px-4 rounded-[12px] bg-raised border border-border text-ink font-semibold text-[15px] flex items-center justify-center gap-2"
            >
              <MessageSquare className="w-4 h-4 text-accent" />
              <span>Send SMS</span>
            </a>
            <a
              href={`https://wa.me/${(() => {
                const digits = menuContact.phone.replace(/[^0-9]/g, '');
                return digits.length === 10 ? `91${digits}` : digits;
              })()}?text=${encodeURIComponent(
                'Sentinel AI Safety Check: Testing my emergency contact message.'
              )}`}
              target="_blank"
              rel="noreferrer"
              className="w-full min-h-[48px] px-4 rounded-[12px] bg-raised border border-border text-ink font-semibold text-[15px] flex items-center justify-center gap-2"
            >
              <Share2 className="w-4 h-4 text-risk-low" />
              <span>Message on WhatsApp</span>
            </a>
            <Button variant="secondary" fullWidth onClick={() => openEdit(menuContact)}>
              <Edit2 className="w-4 h-4" />
              <span>Edit contact</span>
            </Button>
            <Button
              variant="outline"
              fullWidth
              className="text-risk-high border-risk-high/40"
              onClick={async () => {
                await onDeleteContact(menuContact.id);
                setMenuContact(null);
              }}
            >
              <Trash2 className="w-4 h-4" />
              <span>Delete contact</span>
            </Button>
          </div>
        )}
      </Sheet>

      {/* Add / Edit Contact Sheet */}
      <Sheet
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        title={editingId ? 'Edit contact' : 'Add emergency contact'}
      >
        <form onSubmit={handleSave} className="space-y-4">
          {error && (
            <div className="p-3 rounded-[12px] bg-risk-high/15 text-risk-high text-[13px] font-medium">
              {error}
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[13px] font-semibold text-ink-2 block">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Priya Sharma"
              required
              className="w-full min-h-[48px] px-3.5 bg-bg border border-border rounded-[12px] text-[15px] text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-semibold text-ink-2 block">
              Phone number
            </label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 98765 43210"
              required
              className="w-full min-h-[48px] px-3.5 bg-bg border border-border rounded-[12px] text-[15px] text-ink focus:outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-[13px] font-semibold text-ink-2 block">
              Relationship
            </label>
            <select
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="w-full min-h-[48px] px-3.5 bg-bg border border-border rounded-[12px] text-[15px] text-ink focus:outline-none focus:border-accent"
            >
              <option value="Family">Family</option>
              <option value="Sister">Sister</option>
              <option value="Mother">Mother</option>
              <option value="Father">Father</option>
              <option value="Friend">Friend</option>
              <option value="Partner">Partner</option>
              <option value="Colleague">Colleague</option>
            </select>
          </div>

          <label className="flex items-center gap-3 min-h-[44px] cursor-pointer">
            <input
              type="checkbox"
              checked={isPreferred}
              onChange={(e) => setIsPreferred(e.target.checked)}
              className="w-5 h-5 rounded accent-accent"
            />
            <span className="text-[14px] text-ink">
              Make primary contact (pinned first)
            </span>
          </label>

          <Button type="submit" variant="primary" size="lg" fullWidth disabled={submitting}>
            {submitting ? 'Saving…' : 'Save contact'}
          </Button>
        </form>
      </Sheet>
    </div>
  );
};
