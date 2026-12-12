import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Medal, 
  Award, 
  Sparkles, 
  TrendingUp, 
  ShieldCheck, 
  CheckCircle2,
  Crown
} from 'lucide-react';
import { Container } from '../components/ui/Container';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Avatar } from '../components/ui/Avatar';
import { Button } from '../components/ui/Button';
import { leaderboardService } from '../services/leaderboardService';
import { AppRoute, LeaderboardEntry } from '../types';

interface LeaderboardPageProps {
  onNavigate: (route: AppRoute) => void;
}

export function LeaderboardPage({ onNavigate }: LeaderboardPageProps) {
  const [rankings, setRankings] = useState<LeaderboardEntry[]>([]);

  useEffect(() => {
    async function loadRankings() {
      const data = await leaderboardService.getAllRankings();
      setRankings(data);
    }
    loadRankings();
  }, []);

  const getTierColor = (tier: string) => {
    switch (tier) {
      case 'Diamond':
        return 'text-cyan-400 border-cyan-500/30 bg-cyan-500/10';
      case 'Platinum':
        return 'text-[#3B82FF] border-[#2563FF]/30 bg-[#2563FF]/10';
      case 'Gold':
        return 'text-amber-400 border-amber-500/30 bg-amber-500/10';
      default:
        return 'text-slate-400 border-slate-500/30 bg-slate-500/10';
    }
  };

  return (
    <div className="py-8 sm:py-12 bg-[#000000] text-white">
      <Container>
        {/* Header */}
        <div className="pb-8 border-b border-[#1A1F26]">
          <div className="flex items-center gap-2 mb-2">
            <span className="px-2.5 py-0.5 rounded-full bg-[#2563FF]/10 text-[#3B82FF] text-xs font-mono border border-[#2563FF]/20 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              CAMPUS REPUTATION INDEX
            </span>
            <span className="text-xs font-mono text-[#8E97A4]">FALL 2026 SEMESTER</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Campus Collaboration Leaderboard
          </h1>
          <p className="text-sm sm:text-base text-[#A7ADB5] mt-1 max-w-2xl">
            Ranked by verified peer endorsements, hackathon victories, open-source repositories, and cross-disciplinary collaborations.
          </p>
        </div>

        {/* Podium Top 3 */}
        {rankings && rankings.length >= 3 && rankings[0] && rankings[1] && rankings[2] && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8 pb-4">
            {/* Rank 2 */}
            <Card variant="default" className="p-6 border-[#1A1F26] flex flex-col items-center text-center relative order-2 md:order-1">
              <div className="w-8 h-8 rounded-full bg-slate-400/10 border border-slate-400/30 flex items-center justify-center text-slate-300 font-mono font-bold text-sm mb-3">
                #2
              </div>
              <Avatar
                name={rankings[1].name || 'Peer'}
                seed={rankings[1].avatarSeed}
                size="lg"
              />
              <h3 className="font-bold text-white text-base mt-3">{rankings[1].name || 'Peer'}</h3>
              <p className="text-xs font-mono text-[#8E97A4] mt-0.5">{rankings[1].branch}</p>
              <div className="mt-3 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#000000] border border-[#1A1F26] text-white">
                {rankings[1].reputationScore} PTS
              </div>
              <div className="flex gap-1.5 mt-3">
                {(rankings[1].topSkills || []).slice(0, 3).map((s) => (
                  <Badge key={s} variant="tech" size="sm">{s}</Badge>
                ))}
              </div>
            </Card>

            {/* Rank 1 (Featured Center) */}
            <Card variant="ai" className="p-7 flex flex-col items-center text-center relative order-1 md:order-2 ring-2 ring-[#2563FF]/40">
              <div className="absolute -top-3 px-3 py-0.5 rounded-full bg-[#2563FF] text-white text-xs font-mono font-bold flex items-center gap-1 shadow-lg">
                <Crown className="w-3.5 h-3.5" /> #1 TOP PEER
              </div>
              <Avatar
                name={rankings[0].name || 'Peer'}
                seed={rankings[0].avatarSeed}
                size="xl"
                className="mt-2"
              />
              <h3 className="font-bold text-white text-lg mt-3">{rankings[0].name || 'Peer'}</h3>
              <p className="text-xs font-mono text-[#3B82FF] mt-0.5">{rankings[0].branch}</p>
              <div className="mt-3 px-4 py-1.5 rounded-full text-sm font-mono font-bold bg-[#000000] border border-[#2563FF]/40 text-[#3B82FF]">
                {rankings[0].reputationScore} REPUTATION PTS
              </div>
              <div className="flex gap-1.5 mt-3">
                {(rankings[0].topSkills || []).slice(0, 3).map((s) => (
                  <Badge key={s} variant="primary" size="sm">{s}</Badge>
                ))}
              </div>
            </Card>

            {/* Rank 3 */}
            <Card variant="default" className="p-6 border-[#1A1F26] flex flex-col items-center text-center relative order-3">
              <div className="w-8 h-8 rounded-full bg-amber-700/10 border border-amber-600/30 flex items-center justify-center text-amber-500 font-mono font-bold text-sm mb-3">
                #3
              </div>
              <Avatar
                name={rankings[2].name || 'Peer'}
                seed={rankings[2].avatarSeed}
                size="lg"
              />
              <h3 className="font-bold text-white text-base mt-3">{rankings[2].name || 'Peer'}</h3>
              <p className="text-xs font-mono text-[#8E97A4] mt-0.5">{rankings[2].branch}</p>
              <div className="mt-3 px-3 py-1 rounded-full text-xs font-mono font-bold bg-[#000000] border border-[#1A1F26] text-white">
                {rankings[2].reputationScore} PTS
              </div>
              <div className="flex gap-1.5 mt-3">
                {(rankings[2].topSkills || []).slice(0, 3).map((s) => (
                  <Badge key={s} variant="tech" size="sm">{s}</Badge>
                ))}
              </div>
            </Card>
          </div>
        )}

        {/* Full Table */}
        <div className="mt-8 rounded-xl border border-[#1A1F26] bg-[#0B0D10] overflow-hidden">
          <div className="p-4 border-b border-[#1A1F26] flex items-center justify-between">
            <h2 className="text-sm font-bold text-white tracking-tight uppercase font-mono text-[#8E97A4]">
              Complete Campus Standings
            </h2>
            <span className="text-xs font-mono text-[#8E97A4]">Ranked by Verified Points</span>
          </div>

          <div className="divide-y divide-[#1A1F26]">
            {rankings.map((entry) => (
              <div
                key={entry.studentId}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#11151A] transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="w-8 font-mono text-sm font-bold text-[#8E97A4]">
                    #{entry.rank}
                  </div>
                  <Avatar
                    name={entry.name}
                    seed={entry.avatarSeed}
                    size="md"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-semibold text-white text-sm sm:text-base">{entry.name}</h4>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${getTierColor(entry.tier)}`}>
                        {entry.tier}
                      </span>
                    </div>
                    <div className="text-xs font-mono text-[#8E97A4] mt-0.5">
                      {entry.branch} • {entry.endorsements} endorsements
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-6 font-mono text-xs">
                  <div className="text-center sm:text-right">
                    <div className="text-[#8E97A4]">COLLABORATIONS</div>
                    <div className="text-white font-bold">{entry.collaborationsCompleted}</div>
                  </div>
                  <div className="text-center sm:text-right">
                    <div className="text-[#8E97A4]">HACKATHON WINS</div>
                    <div className="text-amber-400 font-bold">{entry.hackathonWins}</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[#8E97A4]">SCORE</div>
                    <div className="text-[#3B82FF] font-bold text-sm sm:text-base">{entry.reputationScore}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
