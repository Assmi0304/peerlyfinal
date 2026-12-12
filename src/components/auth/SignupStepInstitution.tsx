import React, { useState } from 'react';
import { School, Search, CheckCircle2, ArrowRight, ShieldCheck, MapPin } from 'lucide-react';
import { College, University } from '../../types';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { cn } from '../../lib/utils/cn';

export interface SignupStepInstitutionProps {
  colleges: College[];
  universities: University[];
  selectedCollegeId: string;
  onSelectCollege: (collegeId: string) => void;
  onNext: () => void;
}

export const SignupStepInstitution: React.FC<SignupStepInstitutionProps> = ({
  colleges,
  universities,
  selectedCollegeId,
  onSelectCollege,
  onNext,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredColleges = colleges.filter((c) => {
    const query = searchQuery.toLowerCase();
    const univ = universities.find((u) => u.id === c.universityId);
    return (
      c.name.toLowerCase().includes(query) ||
      c.shortName.toLowerCase().includes(query) ||
      c.city.toLowerCase().includes(query) ||
      (univ && univ.name.toLowerCase().includes(query)) ||
      (univ && univ.shortName.toLowerCase().includes(query))
    );
  });

  const selectedCollege = colleges.find((c) => c.id === selectedCollegeId);
  const selectedUniv = selectedCollege ? universities.find((u) => u.id === selectedCollege.universityId) : null;

  return (
    <div className="space-y-6" id="signup-step-institution">
      <div>
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#11151A] border border-[#1A1F26] text-xs font-mono text-[#3B82FF] mb-2">
          <School className="w-3.5 h-3.5" />
          <span>STEP 01: CAMPUS RESTRICTION</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
          Select your college or institution
        </h2>
        <p className="text-xs sm:text-sm text-[#A7ADB5] mt-1 font-light leading-relaxed">
          Peerly is a college-exclusive network. Select your campus to connect with verified peers within your academic ecosystem.
        </p>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8E97A4]" aria-hidden="true" />
        <input
          type="text"
          aria-label="Search participating colleges or universities"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by college name, city, or university (e.g. PSIT, IITK, AKTU)..."
          className="w-full pl-10 pr-4 py-2.5 bg-[#11151A] border border-[#1A1F26] rounded-xl text-sm text-white placeholder:text-[#8E97A4] focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF] transition-all"
        />
      </div>

      {/* College Selection Cards */}
      <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1" role="group" aria-label="Participating colleges">
        {filteredColleges.length === 0 ? (
          <div className="text-center py-8 p-4 rounded-xl bg-[#11151A] border border-[#1A1F26] text-xs text-[#A7ADB5]">
            No participating institutions found matching &ldquo;{searchQuery}&rdquo;.
            <p className="text-[11px] text-[#8E97A4] mt-1">
              Peerly expands to new campuses continuously. Try searching for &ldquo;PSIT&rdquo; or &ldquo;IITK&rdquo;.
            </p>
          </div>
        ) : (
          filteredColleges.map((college) => {
            const isSelected = selectedCollegeId === college.id;
            const univ = universities.find((u) => u.id === college.universityId);

            return (
              <button
                key={college.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => onSelectCollege(college.id)}
                className={cn(
                  'w-full p-4 rounded-xl border transition-all duration-200 cursor-pointer flex items-start justify-between gap-3 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]',
                  isSelected
                    ? 'bg-[#2563FF]/10 border-[#2563FF] shadow-sm shadow-[#2563FF]/20'
                    : 'bg-[#11151A] border-[#1A1F26] hover:border-[#2563FF]/40'
                )}
                id={`college-option-${college.id}`}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-white">{college.name}</span>
                    {isSelected && <CheckCircle2 className="w-4 h-4 text-[#60A5FA] shrink-0" aria-hidden="true" />}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A7ADB5]">
                    <span className="flex items-center gap-1 text-[11px] font-mono text-[#8E97A4]">
                      <MapPin className="w-3 h-3 text-[#8E97A4]" aria-hidden="true" />
                      {college.city}, {college.state}
                    </span>
                    <span aria-hidden="true">•</span>
                    <span className="text-[11px] font-mono text-[#60A5FA]">
                      {univ ? univ.shortName : 'Autonomous'}
                    </span>
                  </div>
                </div>

                <Badge variant={isSelected ? 'blue' : 'neutral'} size="sm">
                  {college.shortName}
                </Badge>
              </button>
            );
          })
        )}
      </div>

      {/* Selected College Mapping Summary */}
      {selectedCollege && (
        <div className="p-4 rounded-xl bg-[#0B0D10] border border-[#1A1F26] flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="text-xs space-y-1">
            <div className="text-white font-semibold">Institutional Mapping Confirmed:</div>
            <p className="text-[#A7ADB5]">
              Campus: <strong className="text-white">{selectedCollege.name}</strong>
              {selectedUniv && (
                <> (Affiliated: <strong className="text-white">{selectedUniv.name}</strong>)</>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Next Step Action */}
      <div className="pt-4 flex justify-end">
        <Button
          variant="primary"
          size="md"
          disabled={!selectedCollegeId}
          onClick={onNext}
          icon={<ArrowRight className="w-4 h-4" />}
          iconPosition="right"
          id="btn-next-step-1"
        >
          Continue to Identity Verification
        </Button>
      </div>
    </div>
  );
};
