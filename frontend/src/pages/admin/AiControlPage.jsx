import React, { useEffect, useState } from 'react';
import { Cpu, ShieldCheck, Trash2 } from 'lucide-react';
import { adminService } from '../../services/adminService';
import { useToast } from '../../hooks/useToast';
import { Button } from '../../components/common/Button';
import { ModeBadge } from '../../components/common/ModeBadge';
import { formatDateTime } from '../../utils/formatters';

export function AiControlPage() {
  const { addToast } = useToast();
  const [config, setConfig] = useState(null);
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [modelInput, setModelInput] = useState('llama-3.3-70b-versatile');
  const [saving, setSaving] = useState(false);

  const load = async () => {
    try {
      const data = await adminService.getAiConfig();
      setConfig(data);
      setModelInput(data.groq_model || 'llama-3.3-70b-versatile');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSaveKey = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const updated = await adminService.updateAiConfig({
        groq_api_key: apiKeyInput.trim() || undefined,
        groq_model: modelInput.trim(),
      });
      setConfig(updated);
      setApiKeyInput('');
      addToast('Groq AI configuration saved & audit logged', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleGlobal = async () => {
    if (!config) return;
    setSaving(true);
    try {
      const updated = await adminService.updateAiConfig({
        ai_enabled: !config.ai_enabled,
      });
      setConfig(updated);
      addToast(
        updated.ai_enabled
          ? 'Shared Groq AI Agent ENABLED for all sellers'
          : 'Shared Groq AI Agent DISABLED globally',
        'success'
      );
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleClearKey = async () => {
    if (!window.confirm('Clear stored Groq API key? This will also disable AI globally.')) return;
    setSaving(true);
    try {
      const updated = await adminService.updateAiConfig({ clear_api_key: true });
      setConfig(updated);
      addToast('Groq API key cleared and AI disabled', 'success');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h2 className="text-xl font-bold text-zinc-900">Admin AI Control (Shared Groq Agent)</h2>
        <p className="text-xs text-zinc-500 mt-0.5">
          Manage the single backend Groq API key and global enable/disable switch. Raw keys are never displayed after save, and every change writes an audit log.
        </p>
      </div>

      {config && (
        <div className="bg-white border border-zinc-200/80 rounded-2xl p-6 shadow-subtle space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-200/70">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F4F4F5] border border-zinc-200 flex items-center justify-center text-zinc-800">
                <Cpu className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-zinc-900">Global AI Agent Status</h3>
                  <ModeBadge mode={config.ai_enabled ? 'LIVE' : 'DISABLED'} />
                </div>
                <p className="text-xs text-zinc-500 mt-0.5">
                  Key: {config.groq_configured ? `Configured (${config.groq_key_masked})` : 'Not configured'} • Updated {formatDateTime(config.updated_at)}
                </p>
              </div>
            </div>

            <Button
              variant={config.ai_enabled ? 'danger' : 'primary'}
              size="sm"
              disabled={saving}
              onClick={handleToggleGlobal}
            >
              {config.ai_enabled ? 'Disable AI Globally' : 'Enable AI Globally'}
            </Button>
          </div>

          <form onSubmit={handleSaveKey} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">
                Groq API Key (Leave blank to keep existing key)
              </label>
              <input
                type="password"
                value={apiKeyInput}
                onChange={(e) => setApiKeyInput(e.target.value)}
                placeholder={config.groq_configured ? '•••••••••••••••• (configured)' : 'gsk_...'}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-700 mb-1">Groq Model ID</label>
              <input
                value={modelInput}
                onChange={(e) => setModelInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FAFAFA] border border-zinc-200 text-sm focus:outline-none focus:bg-white focus:border-zinc-900"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
              {config.groq_configured ? (
                <Button variant="danger" size="sm" onClick={handleClearKey} disabled={saving}>
                  <Trash2 className="w-3.5 h-3.5" /> Clear Stored Key
                </Button>
              ) : (
                <span />
              )}
              <Button type="submit" size="sm" disabled={saving}>
                <ShieldCheck className="w-4 h-4" /> Save Groq Settings
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
