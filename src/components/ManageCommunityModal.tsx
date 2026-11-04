import React, { useState } from 'react';
import {
  X,
  Save,
  Archive,
  Users,
  Shield,
  AlertTriangle,
  Sparkles,
  Lock,
  Globe,
  Tag,
  Calendar,
} from 'lucide-react';
import { CommunityCategory, CommunityItem, CommunityVisibility } from '../types/companion';
import { updateCommunity, archiveCommunity } from '../services/communityService';
import { recordAuditLog } from '../services/articleService';

interface ManageCommunityModalProps {
  community: CommunityItem;
  userId: string;
  onClose: () => void;
  onUpdated: (updated: CommunityItem) => void;
  onArchived?: (id: string) => void;
}

const CATEGORIES: CommunityCategory[] = [
  'Growth Circle',
  'Builders & Entrepreneurs',
  'Leadership & Impact',
  'Life Beyond Work',
  'Well-Being & Health',
  'Financial Freedom',
];

export const ManageCommunityModal: React.FC<ManageCommunityModalProps> = ({
  community,
  userId,
  onClose,
  onUpdated,
  onArchived,
}) => {
  const [name, setName] = useState(community.name);
  const [category, setCategory] = useState<CommunityCategory>(community.category);
  const [description, setDescription] = useState(community.description);
  const [focusTags, setFocusTags] = useState((community.focusTags || []).join(', '));
  const [meetingCadence, setMeetingCadence] = useState(community.meetingCadence || '');
  const [coverImage, setCoverImage] = useState(community.coverImage || '');
  const [visibility, setVisibility] = useState<CommunityVisibility>(community.visibility || 'open');
  const [rulesText, setRulesText] = useState((community.rules || []).join('\n'));

  const [saving, setSaving] = useState(false);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Community name is required.');
      return;
    }
    if (!description.trim()) {
      setError('Community description is required.');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const tags = focusTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const rules = rulesText
        .split('\n')
        .map((r) => r.trim())
        .filter(Boolean);

      const updated = await updateCommunity(
        community.id,
        {
          name: name.trim(),
          category,
          description: description.trim(),
          focusTags: tags,
          meetingCadence: meetingCadence.trim() || undefined,
          coverImage: coverImage.trim() || undefined,
          visibility,
          rules,
        },
        userId
      );

      if (updated) {
        await recordAuditLog('update_community', community.id, `Updated circle: "${name}"`);
        onUpdated(updated);
        onClose();
      }
    } catch (err: any) {
      setError(err?.message || 'Failed to update community.');
    } finally {
      setSaving(false);
    }
  };

  const handleArchive = async () => {
    setSaving(true);
    try {
      await archiveCommunity(community.id, userId);
      await recordAuditLog('archive_community', community.id, `Archived circle: "${community.name}"`);
      if (onArchived) onArchived(community.id);
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Failed to archive community.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl border border-stone-200 shadow-2xl w-full max-w-2xl max-h-[92vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="px-6 py-4 border-b border-stone-200 flex items-center justify-between bg-[#F7F2EA]">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#542F3A]">
              Circle Owner &amp; Moderator Controls
            </span>
            <h2 className="font-serif text-xl font-bold text-[#542F3A]">
              Manage {community.name}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-100 rounded-lg cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {error && (
          <div className="px-6 py-3 bg-rose-50 border-b border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-6 space-y-4 text-xs">
          <div>
            <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
              Circle Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-sm focus:outline-hidden focus:border-[#C96B4B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as CommunityCategory)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                Joining Policy / Visibility
              </label>
              <select
                value={visibility}
                onChange={(e) => setVisibility(e.target.value as CommunityVisibility)}
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
              >
                <option value="open">Open (Instant Join for All Members)</option>
                <option value="request">By Request (Moderator Approval)</option>
                <option value="private">Private (Invite Only)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
              Description &amp; Purpose
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs focus:outline-hidden focus:border-[#C96B4B]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                Focus Tags (Comma-separated)
              </label>
              <input
                type="text"
                value={focusTags}
                onChange={(e) => setFocusTags(e.target.value)}
                placeholder="Weekly Sprints, Strategy, Peer Support"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
              />
            </div>
            <div>
              <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
                Meeting Cadence
              </label>
              <input
                type="text"
                value={meetingCadence}
                onChange={(e) => setMeetingCadence(e.target.value)}
                placeholder="Tuesdays @ 19:00 WAT"
                className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
              Cover Image URL
            </label>
            <input
              type="url"
              value={coverImage}
              onChange={(e) => setCoverImage(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
            />
          </div>

          <div>
            <label className="block font-bold uppercase tracking-wider text-stone-700 mb-1">
              Circle Norms &amp; Community Guidelines (One per line)
            </label>
            <textarea
              rows={3}
              value={rulesText}
              onChange={(e) => setRulesText(e.target.value)}
              placeholder="Show up with vulnerability.&#10;Protect peer confidentiality.&#10;Celebrate consistency over heroics."
              className="w-full px-3 py-2 rounded-lg border border-stone-300 text-xs"
            />
          </div>

          <div className="pt-4 border-t border-stone-200 flex flex-wrap items-center justify-between gap-3">
            <div>
              {confirmArchive ? (
                <div className="flex items-center gap-2">
                  <span className="text-rose-600 font-semibold text-[11px]">Archive this circle?</span>
                  <button
                    type="button"
                    onClick={handleArchive}
                    disabled={saving}
                    className="px-2.5 py-1 bg-rose-600 text-white rounded text-[11px] font-semibold cursor-pointer"
                  >
                    Confirm Archive
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmArchive(false)}
                    className="text-stone-500 text-[11px] hover:text-stone-800 cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setConfirmArchive(true)}
                  className="text-stone-500 hover:text-rose-600 text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Archive className="w-3.5 h-3.5" />
                  <span>Archive Circle</span>
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-stone-300 rounded-lg text-stone-700 hover:bg-stone-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 bg-[#C96B4B] hover:bg-[#B05537] text-white rounded-lg font-bold tracking-wider uppercase flex items-center gap-1.5 cursor-pointer disabled:opacity-60 shadow-xs"
              >
                <Save className="w-3.5 h-3.5 text-white" />
                <span>Save Changes</span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
