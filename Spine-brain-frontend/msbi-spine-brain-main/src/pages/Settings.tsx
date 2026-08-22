import React, { useState } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { apiClient } from '../api/client';

const subViewTitles: Record<string, { title: string; subtitle: string }> = {
  'organization': { title: 'Practice Organization Profile', subtitle: 'Practice identity, main medical campus details, and business settings.' },
  'clinics': { title: 'Clinic Practice Locations Directory', subtitle: 'Roseville, Edina, and St. Paul practice addresses and facility specs.' },
  'providers': { title: 'Physician & Provider Roster Settings', subtitle: 'Active surgeons, neurosurgeons, NPI numbers, and clinic assignments.' },
  'kpis': { title: 'Operational Alert & KPI Threshold Settings', subtitle: 'Max target CPA, minimum call answer rates, and warning alerts.' },
  'notifications': { title: 'System Notification Preferences', subtitle: 'SMS lead alerts, contract expiration warnings, and weekly email digests.' },
  'api-keys': { title: 'Master Enterprise API Keys & Webhooks', subtitle: 'Master REST API keys, webhook signing secrets, and developer integration.' },
};

export const Settings: React.FC = () => {
  const { subview } = useParams<{ subview?: string }>();
  const [apiKey, setApiKey] = useState<string>('msbi_live_key_99482938472938472938');

  const activeSubViewKey = subview || 'organization';
  const meta = subViewTitles[activeSubViewKey] || subViewTitles['organization'];

  const { data: orgData } = useQuery({
    queryKey: ['organization'],
    queryFn: async () => {
      const res = await apiClient<{ success: boolean; data: any }>('/settings/organization');
      return res.data;
    }
  });

  const { data: clinics = [] } = useQuery({
    queryKey: ['clinics'],
    queryFn: async () => {
      const res = await apiClient<{ success: boolean; data: any[] }>('/settings/clinics');
      return res.data;
    }
  });

  const { data: providers = [] } = useQuery({
    queryKey: ['providers'],
    queryFn: async () => {
      const res = await apiClient<{ success: boolean; data: any[] }>('/settings/providers');
      return res.data;
    }
  });

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Universal Fixed Top Header */}
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-3 border-b border-border-subtle pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-headline-lg text-lg sm:text-xl md:text-2xl text-primary font-bold leading-tight">
              {meta.title}
            </h1>
            
          </div>
          <p className="font-body-md text-on-surface-variant text-xs mt-1">
            {meta.subtitle}
          </p>
        </div>
      </div>

      {/* Render Dedicated Submenu Content View */}
      {activeSubViewKey === 'clinics' ? (
        /* Clinics Manager View */
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <h2 className="font-headline-sm text-sm sm:text-base font-bold text-primary border-b border-border-subtle pb-3">
            MSBI Clinic Practice Locations
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 text-xs">
            {clinics.map((clinic, i) => (
              <div key={i} className="p-3.5 border border-border-subtle rounded-xl bg-surface-muted space-y-2">
                <span className="font-bold text-primary text-xs sm:text-sm">{clinic.name}</span>
                <p className="text-on-surface-variant">{clinic.address || 'Address not set'}</p>
                <p className="font-bold text-secondary">Physicians: {clinic.providers?.map((p: any) => p.name).join(', ') || 'N/A'}</p>
              </div>
            ))}
            {clinics.length === 0 && (
              <div className="p-3.5 border border-border-subtle rounded-xl bg-surface-muted space-y-2 col-span-3 text-center">
                <p className="text-on-surface-variant">No clinics configured yet.</p>
              </div>
            )}
          </div>
        </div>
      ) : activeSubViewKey === 'providers' ? (
        /* Providers Physician Roster */
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          <h2 className="font-headline-sm text-sm sm:text-base font-bold text-primary border-b border-border-subtle pb-3">
            Physician & Provider Roster Settings
          </h2>
          <div className="space-y-3 text-xs">
            {providers.map((p, i) => (
              <div key={i} className="p-3.5 border border-border-subtle rounded-xl flex flex-col sm:flex-row sm:justify-between sm:items-center gap-2 bg-surface-muted">
                <div>
                  <p className="font-bold text-primary text-xs sm:text-sm">{p.name}</p>
                  <p className="text-[11px] text-on-surface-variant">{p.specialty || 'Specialty N/A'} • NPI: {p.npi || 'N/A'}</p>
                </div>
                <span className="bg-primary-container text-on-primary-container font-bold px-2.5 py-0.5 rounded-full text-[10px] self-start sm:self-auto">
                  Active
                </span>
              </div>
            ))}
            {providers.length === 0 && (
              <div className="p-3.5 border border-border-subtle rounded-xl flex justify-center items-center bg-surface-muted">
                 <p className="text-on-surface-variant">No providers configured yet.</p>
              </div>
            )}
          </div>
        </div>
      ) : activeSubViewKey === 'kpis' ? (
        /* KPI Alert Threshold Settings */
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <h2 className="font-headline-sm text-sm sm:text-base font-bold text-primary border-b border-border-subtle pb-3">
            Operational Alert & KPI Threshold Settings
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-xs">
            <div>
              <label className="block font-bold text-on-surface-variant uppercase mb-1">Max Target CPA ($)</label>
              <input type="number" defaultValue="55.00" className="w-full border border-border-subtle rounded-xl p-2.5 bg-surface-muted text-on-surface font-mono font-bold" />
            </div>
            <div>
              <label className="block font-bold text-on-surface-variant uppercase mb-1">Min Call Answer Rate Warning (%)</label>
              <input type="number" defaultValue="85.0" className="w-full border border-border-subtle rounded-xl p-2.5 bg-surface-muted text-on-surface font-mono font-bold" />
            </div>
          </div>
        </div>
      ) : activeSubViewKey === 'notifications' ? (
        /* Notification Preferences View */
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 shadow-sm space-y-3">
          <h2 className="font-headline-sm text-sm sm:text-base font-bold text-primary border-b border-border-subtle pb-3">
            System Notification Preferences
          </h2>
          <div className="space-y-3 text-xs">
            {[
              { title: 'Inbound Patient Lead SMS Alert', desc: 'Instant text when new high-value consult form arrives' },
              { title: 'Vendor Contract Expiration Warning', desc: 'Email alert 30 days prior to renewal date' },
              { title: 'Weekly Performance Digest', desc: 'Automated executive ROI summary email every Monday' },
            ].map((n, i) => (
              <div key={i} className="flex justify-between items-center p-3 border border-border-subtle rounded-xl">
                <div>
                  <p className="font-bold text-primary text-xs sm:text-sm">{n.title}</p>
                  <p className="text-[11px] text-on-surface-variant">{n.desc}</p>
                </div>
                <input type="checkbox" defaultChecked className="rounded text-primary focus:ring-primary h-4 w-4 cursor-pointer shrink-0 ml-2" />
              </div>
            ))}
          </div>
        </div>
      ) : activeSubViewKey === 'api-keys' ? (
        /* Master API Keys Manager */
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <h2 className="font-headline-sm text-sm sm:text-base font-bold text-primary border-b border-border-subtle pb-3">
            Custom Master API Keys & Webhook Secret
          </h2>
          <div className="space-y-3 text-xs">
            <div>
              <label className="block font-bold uppercase text-on-surface-variant mb-1">Enterprise Master API Key</label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  readOnly
                  value={apiKey}
                  className="flex-1 bg-surface-muted border border-border-subtle rounded-xl p-2.5 font-data-mono text-xs font-bold text-primary"
                />
                <button
                  onClick={() => setApiKey(`msbi_live_key_${Math.random().toString(36).substring(2, 15)}`)}
                  className="btn-primary-vibrant font-bold px-4 py-2 rounded-xl text-xs cursor-pointer whitespace-nowrap self-start sm:self-auto"
                >
                  Regenerate Key
                </button>
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* Organization Profile Settings */
        <div className="bg-surface-container-lowest border border-border-subtle rounded-2xl p-4 sm:p-5 shadow-sm space-y-4">
          <h2 className="font-headline-sm text-sm sm:text-base font-bold text-primary border-b border-border-subtle pb-3">
            Practice Profile Settings
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 text-xs">
            <div>
              <label className="block text-on-surface-variant font-bold uppercase mb-1">Organization Name</label>
              <input
                type="text"
                readOnly
                value={orgData?.name || "Midwest Spine & Brain Institute (MSBI)"}
                className="w-full bg-surface-muted border border-border-subtle rounded-xl p-2.5 font-bold text-primary"
              />
            </div>

            <div>
              <label className="block text-on-surface-variant font-bold uppercase mb-1">Currency & Timezone</label>
              <input
                type="text"
                readOnly
                value={`${orgData?.currency || 'USD'} • ${orgData?.timezone || 'UTC'}`}
                className="w-full bg-surface-muted border border-border-subtle rounded-xl p-2.5 font-medium text-on-surface"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
