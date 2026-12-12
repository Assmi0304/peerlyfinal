import React from 'react';
import { Plus, ThumbsUp } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface ProfileSkillsTabProps {
  skills: string[];
  endorsedSkills: Record<string, number>;
  userEndorsed: Record<string, boolean>;
  newSkillInput: string;
  onNewSkillInputChange: (value: string) => void;
  onAddSkill: () => void;
  onEndorseSkill: (skill: string) => void;
}

export const ProfileSkillsTab: React.FC<ProfileSkillsTabProps> = ({
  skills,
  endorsedSkills,
  userEndorsed,
  newSkillInput,
  onNewSkillInputChange,
  onAddSkill,
  onEndorseSkill,
}) => {
  return (
    <div className="mt-6 space-y-6">
      <Card variant="default" className="p-6 border-[#1A1F26]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <h3 className="text-lg font-bold text-white">Verified Stack &amp; Peer Endorsements</h3>
            <p className="text-xs text-[#A7ADB5] mt-0.5">
              Endorse skills to vouch for peers. High endorsement counts boost AI recommendation matching.
            </p>
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              aria-label="Add skill tag"
              value={newSkillInput}
              onChange={(e) => onNewSkillInputChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onAddSkill()}
              placeholder="Add skill tag..."
              className="w-44 h-9 px-3 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded-lg text-xs text-white placeholder-[#8E97A4]"
            />
            <Button
              variant="outline"
              size="sm"
              icon={<Plus className="w-3.5 h-3.5" />}
              onClick={onAddSkill}
              disabled={!newSkillInput.trim()}
            >
              Add
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
          {skills.map((skill) => {
            const count = endorsedSkills[skill] || 0;
            const isEndorsed = userEndorsed[skill] || false;

            return (
              <div
                key={skill}
                className="p-3.5 rounded-xl bg-[#090B0E] border border-[#1A1F26] flex items-center justify-between gap-3 hover:border-white/20 transition-all"
              >
                <div>
                  <div className="text-sm font-semibold text-white">{skill}</div>
                  <span className="text-[11px] font-mono text-[#8E97A4]">
                    {count} {count === 1 ? 'endorsement' : 'endorsements'}
                  </span>
                </div>

                <button
                  type="button"
                  aria-pressed={isEndorsed}
                  onClick={() => onEndorseSkill(skill)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono transition-all flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] ${
                    isEndorsed
                      ? 'bg-[#2563FF] text-white shadow-sm font-bold'
                      : 'bg-[#11151A] hover:bg-white/10 text-[#A7ADB5] hover:text-white border border-[#1A1F26]'
                  }`}
                >
                  <ThumbsUp className="w-3.5 h-3.5" aria-hidden="true" />
                  {isEndorsed ? 'Endorsed' : 'Endorse'}
                </button>
              </div>
            );
          })}
        </div>
      </Card>
    </div>
  );
};
