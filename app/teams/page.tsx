'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { api } from '@/lib/api';
import { transformBackendTeam } from '@/lib/transformers';
import { Team, Player } from '@/lib/types';
import { Search, Users, CheckCircle2, Clock, XCircle, Shield, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Breadcrumb from '@/components/ui/Breadcrumb';
import PageHeader from '@/components/ui/PageHeader';
import TeamLogoAvatar from '@/components/ui/TeamLogoAvatar';
import StatusBadge from '@/components/ui/StatusBadge';
import { useRegistrationStatus } from '@/hooks/useRegistrationStatus';

export default function TeamsPage() {
  const { isOpen } = useRegistrationStatus();
  const [teams, setTeams] = useState<Team[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  const loadTeams = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    try {
      const res = await api.public.getTeams();
      if (!res?.success || !Array.isArray(res.data)) {
        throw new Error('The public teams API returned an invalid response.');
      }
      setTeams(res.data.map(transformBackendTeam));
    } catch (err) {
      console.error('Failed to query public teams:', err);
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTeams();
  }, [loadTeams]);

  const filteredTeams = (teams || []).filter((team) => {
    if (!team) return false;
    const q = searchQuery.toLowerCase();
    const matchesSearch =
      (team.name || '').toLowerCase().includes(q) ||
      (team.tag || '').toLowerCase().includes(q) ||
      (team.university || '').toLowerCase().includes(q) ||
      (team.degreeProgram || '').toLowerCase().includes(q) ||
      (team.captain?.name || '').toLowerCase().includes(q);

    const statusLower = (team.status || 'pending').toLowerCase();
    const matchesStatus = statusFilter === 'all' || statusLower === statusFilter.toLowerCase();
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="pt-28 pb-24 bg-military-black min-h-screen">
      <div className="absolute inset-0 tactical-grid-bg opacity-15 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        <Breadcrumb crumbs={[{ label: 'HOME', href: '/' }, { label: 'DEPLOYED SQUADS' }]} />

        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-gunmetal mb-10">
          <PageHeader
            badge="ROSTER REGISTRY"
            titleStart="REGISTERED"
            titleHighlight="SQUADS"
            description="Collegiate tactical rosters verified under CST LAN Challenge regulations."
            className="mb-0"
          />

          {isOpen && (
            <Button href="/register" variant="cyan" size="md">
              REGISTER YOUR SQUAD
            </Button>
          )}
        </div>

        <div className="bg-card/70 border border-gunmetal p-4 mb-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="relative w-full md:w-96">
            <Search className="w-4 h-4 text-mutedText absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search by team, tag, or university..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-surface border border-gunmetal pl-10 pr-4 py-2 text-xs font-mono text-tacticalWhite placeholder-mutedText/60 focus:outline-none focus:border-sand"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0">
            {(['all', 'approved', 'pending', 'rejected'] as const).map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`px-3 py-1.5 text-xs font-mono uppercase font-bold tracking-wider transition-colors border ${
                  statusFilter === filter
                    ? 'bg-olive text-black font-bold border-olive-light/60 shadow-sm'
                    : 'bg-surface text-mutedText border-gunmetal hover:text-tacticalWhite'
                }`}
              >
                {filter} {filter === 'all' ? `(${teams.length})` : `(${teams.filter(t => t.status === filter).length})`}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 border border-dashed border-gunmetal bg-surface/30 p-8" role="status">
            <p className="text-xs font-mono text-mutedText">LOADING REGISTERED SQUADS...</p>
          </div>
        ) : loadError ? (
          <div className="text-center py-20 border border-dashed border-gunmetal bg-surface/30 p-8" role="alert">
            <Shield className="w-12 h-12 text-mutedText mx-auto mb-3 opacity-40" />
            <h3 className="font-display font-bold text-lg text-tacticalWhite uppercase">
              Unable to Load Squads
            </h3>
            <p className="text-xs font-mono text-mutedText mt-1 mb-6">
              The database-backed team list could not be reached. Please try again.
            </p>
            <Button onClick={() => void loadTeams()} variant="ghost" size="sm">
              RETRY
            </Button>
          </div>
        ) : filteredTeams.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-gunmetal bg-surface/30 p-8">
            <Shield className="w-12 h-12 text-mutedText mx-auto mb-3 opacity-40" />
            <h3 className="font-display font-bold text-lg text-tacticalWhite uppercase">
              {searchQuery || statusFilter !== 'all' ? 'No Squads Found' : 'No Squads Registered Yet'}
            </h3>
            <p className="text-xs font-mono text-mutedText mt-1 mb-6">
              {searchQuery || statusFilter !== 'all'
                ? 'No registered squads match your search criteria.'
                : 'Official team registrations are open for all Uva Wellassa University faculties.'}
            </p>
            {searchQuery || statusFilter !== 'all' ? (
              <Button onClick={() => { setSearchQuery(''); setStatusFilter('all'); }} variant="ghost" size="sm">
                CLEAR FILTERS
              </Button>
            ) : isOpen ? (
              <Button href="/register" variant="cyan" size="sm">
                REGISTER YOUR SQUAD
              </Button>
            ) : null}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeams.map((team) => (
              <div
                key={team.id}
                onClick={() => setSelectedTeam(team)}
                className="relative bg-card/80 border border-gunmetal p-6 backdrop-blur-md transition-all duration-300 hover:border-sand hover:-translate-y-1 cursor-pointer group"
              >
                <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-sand opacity-40 group-hover:opacity-100" />

                <div className="flex items-center gap-4 mb-4">
                  <TeamLogoAvatar src={team.logo} name={team.name} size="lg" />
                  <div className="min-w-0 flex-1">
                    <span className="text-[11px] font-mono text-sand tracking-wider font-bold">
                      [{team.tag}]
                    </span>
                    <h3 className="font-display font-black text-lg text-tacticalWhite uppercase tracking-wider truncate group-hover:text-sand transition-colors">
                      {team.name}
                    </h3>
                  </div>
                </div>

                <p className="text-xs font-mono text-mutedText line-clamp-1 mb-4">
                  {team.degreeProgram || team.faculty || team.university || 'Uva Wellassa University'}
                </p>

                <div className="grid grid-cols-3 gap-2 py-3 border-y border-gunmetal text-center font-mono text-xs mb-4">
                  <div>
                    <span className="text-[10px] text-mutedText block">MATCHES</span>
                    <span className="font-bold text-tacticalWhite">{team.matchesPlayed || 0}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-mutedText block">W / L</span>
                    <span className="font-bold text-sand">{team.wins || 0} - {team.losses || 0}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-mutedText block">PTS</span>
                    <span className="font-bold text-olive-light">{team.points || 0}</span>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-mutedText text-[11px]">APPROVAL:</span>
                  <StatusBadge status={team.status} />
                </div>

                <div className="mt-3 text-[10px] font-mono text-center text-sand/70 group-hover:text-sand transition-colors">
                  [ CLICK TO VIEW 5-MAN ROSTER ]
                </div>
              </div>
            ))}
          </div>
        )}

      </div>

      {selectedTeam && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-military-black/85 backdrop-blur-md">
          <div className="relative bg-card border border-gunmetal max-w-2xl w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 shadow-2xl">
            <button
              onClick={() => setSelectedTeam(null)}
              className="absolute top-4 right-4 p-2 text-mutedText hover:text-tacticalWhite border border-gunmetal bg-surface"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-4 border-b border-gunmetal pb-6 mb-6">
              <TeamLogoAvatar src={selectedTeam.logo} name={selectedTeam.name} size="xl" />
              <div>
                <span className="text-xs font-mono text-sand uppercase tracking-widest font-bold flex items-center gap-2">
                  <span>[{selectedTeam.tag}]</span>
                  <span>•</span>
                  <StatusBadge status={selectedTeam.status} />
                </span>
                <h2 className="font-display font-black text-2xl text-tacticalWhite uppercase tracking-wider">
                  {selectedTeam.name}
                </h2>
                <p className="text-xs font-mono text-mutedText mt-0.5">
                  {selectedTeam.degreeProgram || selectedTeam.faculty || selectedTeam.university}
                </p>
              </div>
            </div>

            <div className="bg-surface/80 border border-gunmetal p-4 mb-6 text-xs font-mono space-y-2">
              <div className="text-sand font-bold uppercase mb-2 flex items-center gap-2">
                <Shield className="w-3.5 h-3.5 text-sand" /> SQUAD LEADER &amp; COHORT DATA
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-mutedText">
                <div>DEGREE: <span className="text-tacticalWhite font-medium">{selectedTeam.degreeProgram || selectedTeam.faculty || 'Computer Science & Tech'}</span></div>
                <div>INSTITUTION: <span className="text-sand font-bold">{selectedTeam.university || 'Uva Wellassa University'}</span></div>
                <div>LEADER: <span className="text-tacticalWhite font-medium">{selectedTeam.captain?.name || '—'}</span></div>
              </div>
            </div>

            <div className="mb-6">
              <h3 className="font-display font-bold text-sm text-tacticalWhite uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>5 SQUAD OPERATIVES</span>
                <span className="text-xs font-mono text-sand">ACTIVE LINEUP</span>
              </h3>

              <div className="space-y-2">
                {(selectedTeam.players || []).map((player, idx) => {
                  const isLeader = idx === 0 || player.role === 'Team Leader';
                  return (
                    <div
                      key={player.id || idx}
                      className="flex flex-col sm:flex-row sm:items-center justify-between bg-surface/50 border border-gunmetal p-3 text-xs font-mono gap-2"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-sand font-bold w-4">0{idx + 1}</span>
                        <div>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-tacticalWhite font-bold">{player.name || player.ign}</span>
                            {isLeader && (
                              <span className="text-[9px] px-1.5 py-0.2 bg-olive/30 border border-olive text-sand uppercase font-bold">
                                LEADER
                              </span>
                            )}
                            <span className="text-[10px] px-1.5 py-0.2 bg-card border border-gunmetal text-sand font-bold">
                              Year {player.year || '1'}
                            </span>
                          </div>
                          <span className="text-sand text-[11px] block mt-0.5">
                            In Game Name: <strong className="text-tacticalWhite">{player.gamingName || player.ign || '—'}</strong>
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 text-mutedText text-[11px]">
                        <span className="px-2 py-0.5 bg-card border border-gunmetal text-sand uppercase">
                          {isLeader ? 'Leader' : (player.role || 'Operative')}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="pt-4 border-t border-gunmetal flex justify-end">
              <Button onClick={() => setSelectedTeam(null)} variant="ghost" size="sm">
                CLOSE DOSSIER
              </Button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

