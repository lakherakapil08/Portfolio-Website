import { useEffect, useState } from 'react';
import { Download, Lock, Plus, RotateCcw, Save, Trash2, Upload, X } from 'lucide-react';
import type { PortfolioData } from '../data/defaultPortfolio';
import { sanitizePortfolio } from '../data/defaultPortfolio';

interface HiddenEditorModalProps {
  isOpen: boolean;
  data: PortfolioData;
  onClose: () => void;
  onSaveData: (updated: PortfolioData) => void;
}

type EditorTab =
  | 'profile'
  | 'experience'
  | 'projects'
  | 'skills'
  | 'activities'
  | 'journey'
  | 'json';

export function HiddenEditorModal({
  isOpen,
  data,
  onClose,
  onSaveData
}: HiddenEditorModalProps) {
  const [token, setToken] = useState<string | null>(null);
  const [authConfigured, setAuthConfigured] = useState<boolean | null>(null);
  const [usingEnvPasscode, setUsingEnvPasscode] = useState(false);

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  const [activeTab, setActiveTab] = useState<EditorTab>('profile');
  const [draft, setDraft] = useState<PortfolioData>(() => structuredClone(data));
  const [rawJson, setRawJson] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [saveBusy, setSaveBusy] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setDraft(structuredClone(data));
    setRawJson(JSON.stringify(data, null, 2));
    setAuthError('');
    setStatusMessage('');

    fetch('/api/admin/status')
      .then((res) => res.json())
      .then((info: { configured?: boolean; usingEnvPasscode?: boolean }) => {
        setAuthConfigured(Boolean(info.configured));
        setUsingEnvPasscode(Boolean(info.usingEnvPasscode));
      })
      .catch(() => {
        setAuthConfigured(true);
      });
  }, [isOpen, data]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleClaim = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (passcode.length < 6) {
      setAuthError('Passcode must be at least 6 characters.');
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError('Passcodes do not match.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/claim', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode })
      });
      const body = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !body.token) {
        setAuthError(body.error || 'Could not claim passcode.');
      } else {
        setToken(body.token);
        setAuthConfigured(true);
        setPasscode('');
        setConfirmPasscode('');
      }
    } catch {
      setAuthError('Network error while setting passcode.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    if (!passcode.trim()) {
      setAuthError('Enter your passcode.');
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ passcode })
      });
      const body = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !body.token) {
        setAuthError(body.error || 'Verification failed.');
      } else {
        setToken(body.token);
        setPasscode('');
      }
    } catch {
      setAuthError('Network error during verification.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSave = async () => {
    if (!token) return;
    setSaveBusy(true);
    setStatusMessage('');

    let payloadToSave = draft;
    if (activeTab === 'json') {
      try {
        payloadToSave = sanitizePortfolio(JSON.parse(rawJson));
        setDraft(payloadToSave);
      } catch {
        setStatusMessage('Invalid JSON syntax. Please fix before saving.');
        setSaveBusy(false);
        return;
      }
    }

    try {
      const res = await fetch('/api/portfolio', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payloadToSave)
      });
      if (res.status === 401) {
        setToken(null);
        setAuthError('Session expired. Please re-enter passcode.');
        setSaveBusy(false);
        return;
      }
      const saved = (await res.json()) as PortfolioData;
      onSaveData(saved);
      setRawJson(JSON.stringify(saved, null, 2));
      setStatusMessage('Saved and published live.');
    } catch {
      setStatusMessage('Failed to save changes.');
    } finally {
      setSaveBusy(false);
    }
  };

  const handleReset = async () => {
    if (!token) return;
    setSaveBusy(true);
    try {
      const res = await fetch('/api/portfolio/reset', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }
      });
      if (!res.ok) {
        setStatusMessage('Failed to reset defaults.');
        return;
      }
      const resetData = (await res.json()) as PortfolioData;
      setDraft(structuredClone(resetData));
      setRawJson(JSON.stringify(resetData, null, 2));
      onSaveData(resetData);
      setStatusMessage('Restored default portfolio data.');
    } finally {
      setSaveBusy(false);
    }
  };

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'kapil-portfolio-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = sanitizePortfolio(JSON.parse(text));
      setDraft(parsed);
      setRawJson(JSON.stringify(parsed, null, 2));
      setStatusMessage('Imported JSON into draft. Click Save Changes to publish.');
    } catch {
      setStatusMessage('Could not parse uploaded JSON file.');
    }
    e.target.value = '';
  };

  const lockAndClose = () => {
    setToken(null);
    setPasscode('');
    setConfirmPasscode('');
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Private Data Workbench"
    >
      <div className="bg-white rounded-2xl border border-[#E4E4E7] shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-[#E4E4E7] flex items-center justify-between gap-4 bg-[#F8F9FA]">
          <div className="flex items-center gap-2.5">
            <Lock className="w-4 h-4 text-[#2563EB]" />
            <h2 className="font-display text-base font-bold text-[#111827]">
              {token ? 'Live Data Workbench' : 'Verification Required'}
            </h2>
          </div>
          <button
            type="button"
            onClick={lockAndClose}
            className="p-1.5 rounded-lg text-[#52525B] hover:text-[#111827] hover:bg-[#E4E4E7]/50"
            aria-label="Close workbench"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Auth Gate */}
        {!token ? (
          <div className="p-6 sm:p-8 max-w-md mx-auto w-full">
            {authConfigured === null ? (
              <p className="text-sm text-[#52525B]">Checking configuration...</p>
            ) : !authConfigured ? (
              <form onSubmit={handleClaim} className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#111827] mb-1">
                    Set Private Editing Passcode
                  </h3>
                  <p className="text-sm text-[#52525B]">
                    Claim this one-time setup to secure live editing access. Once set, only your passcode unlocks this panel.
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Passcode (min 6 characters)
                  </label>
                  <input
                    type="password"
                    autoFocus
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D4D4D8] text-sm focus:outline-none focus:border-[#2563EB]"
                    placeholder="Enter new passcode"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Confirm Passcode
                  </label>
                  <input
                    type="password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D4D4D8] text-sm focus:outline-none focus:border-[#2563EB]"
                    placeholder="Re-enter passcode"
                  />
                </div>
                {authError && <p className="text-xs text-[#DC2626]">{authError}</p>}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  {authBusy ? 'Securing...' : 'Save Passcode & Unlock'}
                </button>
              </form>
            ) : (
              <form onSubmit={handleVerify} className="space-y-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-[#111827] mb-1">
                    Enter Editing Passcode
                  </h3>
                  <p className="text-sm text-[#52525B]">
                    {usingEnvPasscode
                      ? 'Verified against server secret.'
                      : 'Enter your private passcode to edit live portfolio records.'}
                  </p>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                    Passcode
                  </label>
                  <input
                    type="password"
                    autoFocus
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className="w-full px-3.5 py-2 rounded-lg border border-[#D4D4D8] text-sm focus:outline-none focus:border-[#2563EB]"
                    placeholder="Enter passcode"
                  />
                </div>
                {authError && <p className="text-xs text-[#DC2626]">{authError}</p>}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-medium hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  {authBusy ? 'Verifying...' : 'Unlock Editor'}
                </button>
              </form>
            )}
          </div>
        ) : (
          <>
            {/* Authenticated Tab Bar */}
            <div className="px-6 py-2.5 border-b border-[#E4E4E7] flex flex-wrap items-center gap-1 bg-white">
              {(
                [
                  ['profile', 'Profile & Metrics'],
                  ['experience', 'Experience'],
                  ['projects', 'Projects'],
                  ['skills', 'Skills & Edu'],
                  ['activities', 'Activities'],
                  ['journey', 'Journey Game'],
                  ['json', 'Raw JSON']
                ] as [EditorTab, string][]
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => {
                    if (key === 'json') {
                      setRawJson(JSON.stringify(draft, null, 2));
                    } else if (activeTab === 'json') {
                      try {
                        setDraft(sanitizePortfolio(JSON.parse(rawJson)));
                      } catch {
                        // Keep existing draft if raw JSON isn't valid yet
                      }
                    }
                    setActiveTab(key);
                  }}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
                    activeTab === key
                      ? 'bg-[#2563EB] text-white'
                      : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#111827]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Editor Body */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {activeTab === 'profile' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Field
                      label="Full Name"
                      value={draft.profile.name}
                      onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, name: v } })}
                    />
                    <Field
                      label="Role & Location Kicker"
                      value={draft.profile.roleKicker}
                      onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, roleKicker: v } })}
                    />
                    <Field
                      label="Hero Headline"
                      value={draft.profile.headline}
                      onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, headline: v } })}
                    />
                    <Field
                      label="Location"
                      value={draft.profile.location}
                      onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, location: v } })}
                    />
                    <Field
                      label="Phone"
                      value={draft.profile.phone}
                      onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, phone: v } })}
                    />
                    <Field
                      label="Email"
                      value={draft.profile.email}
                      onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, email: v } })}
                    />
                    <Field
                      label="LinkedIn URL"
                      value={draft.profile.linkedinUrl}
                      onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, linkedinUrl: v } })}
                    />
                    <Field
                      label="Hero Image URL"
                      value={draft.profile.heroImageUrl}
                      onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, heroImageUrl: v } })}
                    />
                  </div>
                  <TextAreaField
                    label="Professional Summary"
                    value={draft.profile.summary}
                    onChange={(v) => setDraft({ ...draft, profile: { ...draft.profile, summary: v } })}
                  />

                  <div className="pt-4 border-t border-[#E4E4E7] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#111827]">Hero Impact Metrics</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            metrics: [
                              ...draft.metrics,
                              { id: `m-${Date.now()}`, value: '10+', label: 'New Metric', context: '' }
                            ]
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB]"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Metric
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {draft.metrics.map((m, idx) => (
                        <div key={m.id} className="p-3.5 rounded-xl border border-[#E4E4E7] space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-mono text-[#71717A]">Metric #{idx + 1}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  metrics: draft.metrics.filter((_, i) => i !== idx)
                                })
                              }
                              className="text-xs text-[#DC2626]"
                            >
                              Remove
                            </button>
                          </div>
                          <Field
                            label="Value"
                            value={m.value}
                            onChange={(v) => {
                              const next = [...draft.metrics];
                              next[idx] = { ...m, value: v };
                              setDraft({ ...draft, metrics: next });
                            }}
                          />
                          <Field
                            label="Label"
                            value={m.label}
                            onChange={(v) => {
                              const next = [...draft.metrics];
                              next[idx] = { ...m, label: v };
                              setDraft({ ...draft, metrics: next });
                            }}
                          />
                          <Field
                            label="Context"
                            value={m.context}
                            onChange={(v) => {
                              const next = [...draft.metrics];
                              next[idx] = { ...m, context: v };
                              setDraft({ ...draft, metrics: next });
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'experience' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          experience: [
                            ...draft.experience,
                            {
                              id: `exp-${Date.now()}`,
                              role: 'New Role',
                              organization: 'Organization',
                              location: 'Location',
                              period: '2026',
                              highlights: ['Key responsibility']
                            }
                          ]
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Experience
                    </button>
                  </div>
                  {draft.experience.map((exp, idx) => (
                    <div key={exp.id} className="p-4 rounded-xl border border-[#E4E4E7] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-[#71717A]">Role #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              experience: draft.experience.filter((_, i) => i !== idx)
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs text-[#DC2626]"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <Field
                          label="Role"
                          value={exp.role}
                          onChange={(v) => {
                            const next = [...draft.experience];
                            next[idx] = { ...exp, role: v };
                            setDraft({ ...draft, experience: next });
                          }}
                        />
                        <Field
                          label="Organization"
                          value={exp.organization}
                          onChange={(v) => {
                            const next = [...draft.experience];
                            next[idx] = { ...exp, organization: v };
                            setDraft({ ...draft, experience: next });
                          }}
                        />
                        <Field
                          label="Location"
                          value={exp.location}
                          onChange={(v) => {
                            const next = [...draft.experience];
                            next[idx] = { ...exp, location: v };
                            setDraft({ ...draft, experience: next });
                          }}
                        />
                        <Field
                          label="Period"
                          value={exp.period}
                          onChange={(v) => {
                            const next = [...draft.experience];
                            next[idx] = { ...exp, period: v };
                            setDraft({ ...draft, experience: next });
                          }}
                        />
                      </div>
                      <TextAreaField
                        label="Highlights (one per line)"
                        value={exp.highlights.join('\n')}
                        onChange={(v) => {
                          const next = [...draft.experience];
                          next[idx] = {
                            ...exp,
                            highlights: v.split('\n').map((s) => s.trim()).filter(Boolean)
                          };
                          setDraft({ ...draft, experience: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'projects' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          projects: [
                            ...draft.projects,
                            {
                              id: `proj-${Date.now()}`,
                              title: 'New Hardware / Software Project',
                              date: '2026',
                              category: 'Embedded & IoT',
                              summary: 'Brief summary',
                              details: 'Detailed engineering breakdown',
                              technologies: ['ESP32'],
                              imageUrl: '',
                              featured: false
                            }
                          ]
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Project
                    </button>
                  </div>
                  {draft.projects.map((proj, idx) => (
                    <div key={proj.id} className="p-4 rounded-xl border border-[#E4E4E7] space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono text-[#71717A]">Project #{idx + 1}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              projects: draft.projects.filter((_, i) => i !== idx)
                            })
                          }
                          className="inline-flex items-center gap-1 text-xs text-[#DC2626]"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Delete
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Field
                          label="Title"
                          value={proj.title}
                          onChange={(v) => {
                            const next = [...draft.projects];
                            next[idx] = { ...proj, title: v };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                        <Field
                          label="Date"
                          value={proj.date}
                          onChange={(v) => {
                            const next = [...draft.projects];
                            next[idx] = { ...proj, date: v };
                            setDraft({ ...draft, projects: next });
                          }}
                        />
                        <div>
                          <label className="block text-xs font-medium text-[#3F3F46] mb-1">
                            Category
                          </label>
                          <select
                            value={proj.category}
                            onChange={(e) => {
                              const next = [...draft.projects];
                              next[idx] = {
                                ...proj,
                                category: e.target.value as PortfolioData['projects'][number]['category']
                              };
                              setDraft({ ...draft, projects: next });
                            }}
                            className="w-full px-3 py-2 rounded-lg border border-[#D4D4D8] text-sm bg-white"
                          >
                            <option value="Embedded & IoT">Embedded & IoT</option>
                            <option value="Full-Stack">Full-Stack</option>
                            <option value="Optical & Comms">Optical & Comms</option>
                          </select>
                        </div>
                      </div>
                      <Field
                        label="Technologies (comma-separated)"
                        value={proj.technologies.join(', ')}
                        onChange={(v) => {
                          const next = [...draft.projects];
                          next[idx] = {
                            ...proj,
                            technologies: v.split(',').map((s) => s.trim()).filter(Boolean)
                          };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                      <Field
                        label="Image URL"
                        value={proj.imageUrl}
                        onChange={(v) => {
                          const next = [...draft.projects];
                          next[idx] = { ...proj, imageUrl: v };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                      <TextAreaField
                        label="Card Summary"
                        value={proj.summary}
                        onChange={(v) => {
                          const next = [...draft.projects];
                          next[idx] = { ...proj, summary: v };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                      <TextAreaField
                        label="Modal Technical Details"
                        value={proj.details}
                        onChange={(v) => {
                          const next = [...draft.projects];
                          next[idx] = { ...proj, details: v };
                          setDraft({ ...draft, projects: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'skills' && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#111827]">Skill Categories</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            skills: [
                              ...draft.skills,
                              { id: `sk-${Date.now()}`, category: 'New Category', items: ['Item 1'] }
                            ]
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB]"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Category
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {draft.skills.map((sk, idx) => (
                        <div key={sk.id} className="p-3.5 rounded-xl border border-[#E4E4E7] space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-mono text-[#71717A]">Group #{idx + 1}</span>
                            <button
                              type="button"
                              onClick={() =>
                                setDraft({
                                  ...draft,
                                  skills: draft.skills.filter((_, i) => i !== idx)
                                })
                              }
                              className="text-xs text-[#DC2626]"
                            >
                              Remove
                            </button>
                          </div>
                          <Field
                            label="Category Name"
                            value={sk.category}
                            onChange={(v) => {
                              const next = [...draft.skills];
                              next[idx] = { ...sk, category: v };
                              setDraft({ ...draft, skills: next });
                            }}
                          />
                          <Field
                            label="Items (comma-separated)"
                            value={sk.items.join(', ')}
                            onChange={(v) => {
                              const next = [...draft.skills];
                              next[idx] = {
                                ...sk,
                                items: v.split(',').map((s) => s.trim()).filter(Boolean)
                              };
                              setDraft({ ...draft, skills: next });
                            }}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-4 border-t border-[#E4E4E7] space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-[#111827]">Education</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            education: [
                              ...draft.education,
                              {
                                id: `edu-${Date.now()}`,
                                degree: 'Degree',
                                institution: 'Institution',
                                location: 'Location',
                                period: '2026',
                                score: 'Score'
                              }
                            ]
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB]"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Education
                      </button>
                    </div>
                    {draft.education.map((edu, idx) => (
                      <div key={edu.id} className="p-3.5 rounded-xl border border-[#E4E4E7] space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-xs font-mono text-[#71717A]">Education #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                education: draft.education.filter((_, i) => i !== idx)
                              })
                            }
                            className="text-xs text-[#DC2626]"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Field
                            label="Degree"
                            value={edu.degree}
                            onChange={(v) => {
                              const next = [...draft.education];
                              next[idx] = { ...edu, degree: v };
                              setDraft({ ...draft, education: next });
                            }}
                          />
                          <Field
                            label="Institution"
                            value={edu.institution}
                            onChange={(v) => {
                              const next = [...draft.education];
                              next[idx] = { ...edu, institution: v };
                              setDraft({ ...draft, education: next });
                            }}
                          />
                          <Field
                            label="Period"
                            value={edu.period}
                            onChange={(v) => {
                              const next = [...draft.education];
                              next[idx] = { ...edu, period: v };
                              setDraft({ ...draft, education: next });
                            }}
                          />
                          <Field
                            label="Score / CGPA"
                            value={edu.score}
                            onChange={(v) => {
                              const next = [...draft.education];
                              next[idx] = { ...edu, score: v };
                              setDraft({ ...draft, education: next });
                            }}
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTab === 'activities' && (
                <div className="space-y-6">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-bold text-[#111827]">Hackathons</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            hackathons: [
                              ...draft.hackathons,
                              { id: `hack-${Date.now()}`, title: 'Hackathon', year: '2026', description: '' }
                            ]
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB]"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Hackathon
                      </button>
                    </div>
                    {draft.hackathons.map((h, idx) => (
                      <div key={h.id} className="p-3.5 rounded-xl border border-[#E4E4E7] space-y-2">
                        <div className="flex justify-between">
                          <span className="text-xs font-mono text-[#71717A]">Hackathon #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                hackathons: draft.hackathons.filter((_, i) => i !== idx)
                              })
                            }
                            className="text-xs text-[#DC2626]"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Field
                            label="Title"
                            value={h.title}
                            onChange={(v) => {
                              const next = [...draft.hackathons];
                              next[idx] = { ...h, title: v };
                              setDraft({ ...draft, hackathons: next });
                            }}
                          />
                          <Field
                            label="Year / Date"
                            value={h.year}
                            onChange={(v) => {
                              const next = [...draft.hackathons];
                              next[idx] = { ...h, year: v };
                              setDraft({ ...draft, hackathons: next });
                            }}
                          />
                        </div>
                        <Field
                          label="Description"
                          value={h.description}
                          onChange={(v) => {
                            const next = [...draft.hackathons];
                            next[idx] = { ...h, description: v };
                            setDraft({ ...draft, hackathons: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#E4E4E7] space-y-3">
                    <div className="flex justify-between items-center">
                      <h3 className="text-sm font-bold text-[#111827]">Events & Workshops</h3>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            events: [
                              ...draft.events,
                              { id: `ev-${Date.now()}`, title: 'Event', date: '2026', description: '' }
                            ]
                          })
                        }
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2563EB]"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add Event
                      </button>
                    </div>
                    {draft.events.map((ev, idx) => (
                      <div key={ev.id} className="p-3.5 rounded-xl border border-[#E4E4E7] space-y-2">
                        <div className="flex justify-between">
                          <span className="text-xs font-mono text-[#71717A]">Event #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setDraft({
                                ...draft,
                                events: draft.events.filter((_, i) => i !== idx)
                              })
                            }
                            className="text-xs text-[#DC2626]"
                          >
                            Remove
                          </button>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <Field
                            label="Title"
                            value={ev.title}
                            onChange={(v) => {
                              const next = [...draft.events];
                              next[idx] = { ...ev, title: v };
                              setDraft({ ...draft, events: next });
                            }}
                          />
                          <Field
                            label="Date"
                            value={ev.date}
                            onChange={(v) => {
                              const next = [...draft.events];
                              next[idx] = { ...ev, date: v };
                              setDraft({ ...draft, events: next });
                            }}
                          />
                        </div>
                        <Field
                          label="Description"
                          value={ev.description}
                          onChange={(v) => {
                            const next = [...draft.events];
                            next[idx] = { ...ev, description: v };
                            setDraft({ ...draft, events: next });
                          }}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-[#E4E4E7] space-y-3">
                    <TextAreaField
                      label="Extracurriculars (one per line)"
                      value={draft.extracurriculars.join('\n')}
                      onChange={(v) =>
                        setDraft({
                          ...draft,
                          extracurriculars: v.split('\n').map((s) => s.trim()).filter(Boolean)
                        })
                      }
                    />
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <Field
                        label="Languages (comma-separated)"
                        value={draft.languages.join(', ')}
                        onChange={(v) =>
                          setDraft({
                            ...draft,
                            languages: v.split(',').map((s) => s.trim()).filter(Boolean)
                          })
                        }
                      />
                      <Field
                        label="Hobbies (comma-separated)"
                        value={draft.hobbies.join(', ')}
                        onChange={(v) =>
                          setDraft({
                            ...draft,
                            hobbies: v.split(',').map((s) => s.trim()).filter(Boolean)
                          })
                        }
                      />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === 'journey' && (
                <div className="space-y-4">
                  <div className="flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          journeyMilestones: [
                            ...draft.journeyMilestones,
                            {
                              id: `stage-${Date.now()}`,
                              stageNumber: draft.journeyMilestones.length + 1,
                              era: '2026',
                              title: 'New Milestone',
                              subtitle: 'Subtitle',
                              location: 'India',
                              nodeType: 'circuit',
                              hardwareBadge: 'ESP32',
                              story: 'Milestone story',
                              highlights: ['Achievement 1'],
                              xpReward: 150
                            }
                          ]
                        })
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-medium"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Milestone Stage
                    </button>
                  </div>
                  {draft.journeyMilestones.map((ms, idx) => (
                    <div key={ms.id} className="p-4 rounded-xl border border-[#E4E4E7] space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-mono text-[#71717A]">Stage #{ms.stageNumber}</span>
                        <button
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              journeyMilestones: draft.journeyMilestones
                                .filter((_, i) => i !== idx)
                                .map((item, i) => ({ ...item, stageNumber: i + 1 }))
                            })
                          }
                          className="text-xs text-[#DC2626]"
                        >
                          Remove
                        </button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Field
                          label="Era"
                          value={ms.era}
                          onChange={(v) => {
                            const next = [...draft.journeyMilestones];
                            next[idx] = { ...ms, era: v };
                            setDraft({ ...draft, journeyMilestones: next });
                          }}
                        />
                        <Field
                          label="Title"
                          value={ms.title}
                          onChange={(v) => {
                            const next = [...draft.journeyMilestones];
                            next[idx] = { ...ms, title: v };
                            setDraft({ ...draft, journeyMilestones: next });
                          }}
                        />
                        <Field
                          label="Hardware Badge"
                          value={ms.hardwareBadge}
                          onChange={(v) => {
                            const next = [...draft.journeyMilestones];
                            next[idx] = { ...ms, hardwareBadge: v };
                            setDraft({ ...draft, journeyMilestones: next });
                          }}
                        />
                        <Field
                          label="Subtitle"
                          value={ms.subtitle}
                          onChange={(v) => {
                            const next = [...draft.journeyMilestones];
                            next[idx] = { ...ms, subtitle: v };
                            setDraft({ ...draft, journeyMilestones: next });
                          }}
                        />
                        <Field
                          label="Location"
                          value={ms.location}
                          onChange={(v) => {
                            const next = [...draft.journeyMilestones];
                            next[idx] = { ...ms, location: v };
                            setDraft({ ...draft, journeyMilestones: next });
                          }}
                        />
                        <Field
                          label="XP Reward"
                          value={String(ms.xpReward)}
                          onChange={(v) => {
                            const num = Number.parseInt(v, 10);
                            const next = [...draft.journeyMilestones];
                            next[idx] = { ...ms, xpReward: Number.isFinite(num) ? num : 100 };
                            setDraft({ ...draft, journeyMilestones: next });
                          }}
                        />
                      </div>
                      <TextAreaField
                        label="Story"
                        value={ms.story}
                        onChange={(v) => {
                          const next = [...draft.journeyMilestones];
                          next[idx] = { ...ms, story: v };
                          setDraft({ ...draft, journeyMilestones: next });
                        }}
                      />
                      <TextAreaField
                        label="Highlights (one per line)"
                        value={ms.highlights.join('\n')}
                        onChange={(v) => {
                          const next = [...draft.journeyMilestones];
                          next[idx] = {
                            ...ms,
                            highlights: v.split('\n').map((s) => s.trim()).filter(Boolean)
                          };
                          setDraft({ ...draft, journeyMilestones: next });
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'json' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={handleExport}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4D4D8] text-xs font-medium text-[#111827] hover:bg-[#F4F4F5]"
                    >
                      <Download className="w-3.5 h-3.5" /> Export JSON
                    </button>
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#D4D4D8] text-xs font-medium text-[#111827] hover:bg-[#F4F4F5] cursor-pointer">
                      <Upload className="w-3.5 h-3.5" /> Import JSON
                      <input type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
                    </label>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#FCA5A5] text-xs font-medium text-[#DC2626] hover:bg-[#FEF2F2]"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Reset Defaults
                    </button>
                  </div>
                  <textarea
                    value={rawJson}
                    onChange={(e) => setRawJson(e.target.value)}
                    rows={16}
                    className="w-full font-mono text-xs p-3.5 rounded-xl border border-[#D4D4D8] bg-[#F8F9FA] focus:outline-none focus:border-[#2563EB]"
                  />
                </div>
              )}
            </div>

            {/* Footer Action Bar */}
            <div className="px-6 py-3.5 border-t border-[#E4E4E7] bg-[#F8F9FA] flex flex-wrap items-center justify-between gap-4">
              <div className="text-xs font-medium text-[#2563EB]">{statusMessage}</div>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={lockAndClose}
                  className="px-4 py-2 rounded-lg border border-[#D4D4D8] bg-white text-xs font-medium text-[#111827] hover:bg-[#F4F4F5]"
                >
                  Lock & Close
                </button>
                <button
                  type="button"
                  disabled={saveBusy}
                  onClick={handleSave}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#2563EB] text-white text-xs font-medium hover:bg-[#1D4ED8] disabled:opacity-50"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>{saveBusy ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function Field({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#3F3F46] mb-1">{label}</label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-1.5 rounded-lg border border-[#D4D4D8] text-sm text-[#111827] bg-white focus:outline-none focus:border-[#2563EB]"
      />
    </div>
  );
}

function TextAreaField({
  label,
  value,
  onChange
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-[#3F3F46] mb-1">{label}</label>
      <textarea
        rows={3}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-1.5 rounded-lg border border-[#D4D4D8] text-sm text-[#111827] bg-white focus:outline-none focus:border-[#2563EB]"
      />
    </div>
  );
}
