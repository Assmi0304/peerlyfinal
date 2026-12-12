import React, { useState } from 'react';
import { Code2, Plus, X, Search, Check, Sparkles, Award } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';

const VALID_SKILL_LEVELS = ['Beginner', 'Intermediate', 'Advanced'] as const;
export type SkillLevel = typeof VALID_SKILL_LEVELS[number];

export const isSkillLevel = (val: string): val is SkillLevel => {
  return (VALID_SKILL_LEVELS as readonly string[]).includes(val);
};

export interface SelectedSkillItem {
  name: string;
  category: string;
  level: SkillLevel;
}

export interface StepSkillsProficiencyProps {
  selectedSkills: SelectedSkillItem[];
  onChange: (skills: SelectedSkillItem[]) => void;
  error?: string;
}

interface SkillCategoryDef {
  category: string;
  skills: string[];
}

const SKILL_CATEGORIES: SkillCategoryDef[] = [
  {
    category: 'Languages',
    skills: ['TypeScript', 'JavaScript', 'Python', 'Go', 'Rust', 'C++', 'Java', 'SQL', 'Solidity', 'Kotlin'],
  },
  {
    category: 'Frameworks & Web',
    skills: ['React', 'Next.js', 'Node.js', 'Express', 'Tailwind CSS', 'FastAPI', 'GraphQL', 'Django', 'Vue.js'],
  },
  {
    category: 'AI / Machine Learning',
    skills: ['PyTorch', 'TensorFlow', 'Computer Vision', 'NLP', 'LangChain', 'Scikit-Learn', 'HuggingFace', 'OpenCV'],
  },
  {
    category: 'Design & Creative',
    skills: ['Figma', 'UI/UX Design', 'Design Systems', 'Prototyping', '3D Modeling', 'Motion Graphics', 'User Research'],
  },
  {
    category: 'Cloud, Systems & DevOps',
    skills: ['Docker', 'Kubernetes', 'PostgreSQL', 'Redis', 'AWS', 'Linux', 'Git', 'CI/CD', 'Microservices', 'gRPC'],
  },
  {
    category: 'Hardware & IoT',
    skills: ['Embedded C', 'Arduino', 'Raspberry Pi', 'FPGA', 'PCB Design', 'Robotics', 'ROS'],
  },
];

export const StepSkillsProficiency: React.FC<StepSkillsProficiencyProps> = ({
  selectedSkills,
  onChange,
  error,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [customSkillInput, setCustomSkillInput] = useState('');

  const isSelected = (skillName: string) => {
    return selectedSkills.some((s) => s.name.toLowerCase() === skillName.toLowerCase());
  };

  const handleToggleSkill = (skillName: string, category: string) => {
    if (isSelected(skillName)) {
      onChange(selectedSkills.filter((s) => s.name.toLowerCase() !== skillName.toLowerCase()));
    } else {
      onChange([...selectedSkills, { name: skillName, category, level: 'Intermediate' }]);
    }
  };

  const handleUpdateLevel = (skillName: string, level: 'Beginner' | 'Intermediate' | 'Advanced') => {
    onChange(
      selectedSkills.map((s) => (s.name.toLowerCase() === skillName.toLowerCase() ? { ...s, level } : s))
    );
  };

  const handleAddCustomSkill = () => {
    const trimmed = customSkillInput.trim();
    if (trimmed && !isSelected(trimmed)) {
      onChange([...selectedSkills, { name: trimmed, category: 'Custom', level: 'Intermediate' }]);
      setCustomSkillInput('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddCustomSkill();
    }
  };

  // Filter skills by search query and category
  const filteredCategories = SKILL_CATEGORIES.map((cat) => {
    if (activeCategory !== 'All' && cat.category !== activeCategory) {
      return null;
    }
    const matchingSkills = cat.skills.filter((skill) =>
      skill.toLowerCase().includes(searchQuery.toLowerCase().trim())
    );
    return matchingSkills.length > 0 ? { ...cat, skills: matchingSkills } : null;
  }).filter(Boolean) as SkillCategoryDef[];

  return (
    <div className="space-y-6">
      <div className="border-b border-[#1A1F26] pb-4">
        <h3 className="text-xl font-bold text-white flex items-center gap-2">
          <Code2 className="w-5 h-5 text-[#2563FF]" />
          Skills & Technical Proficiencies
        </h3>
        <p className="text-sm text-[#A7ADB5] mt-1">
          Select at least 3 skills and configure your proficiency level. These drive Peerly's AI team matching algorithms.
        </p>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-medium">
          {error}
        </div>
      )}

      {/* Selected Skills Review Box */}
      <div className="p-4 rounded-xl bg-[#090B0E] border border-[#1A1F26]">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs font-mono uppercase tracking-wider text-[#A7ADB5]">
            Selected Stack ({selectedSkills.length} selected)
          </span>
          <span className="text-xs text-[#8E97A4]">Click level badge to adjust</span>
        </div>

        {selectedSkills.length === 0 ? (
          <div className="text-center py-6 text-xs text-[#8E97A4]">
            No skills selected yet. Click any skill tag below or type a custom tag to add.
          </div>
        ) : (
          <div className="flex flex-wrap gap-2.5">
            {selectedSkills.map((item) => (
              <div
                key={item.name}
                className="inline-flex items-center gap-2 pl-3 pr-1.5 py-1 rounded-lg bg-[#11151A] border border-[#2563FF]/30 text-white text-xs"
              >
                <span className="font-medium text-white">{item.name}</span>
                {/* Level Toggle Dropdown */}
                <select
                  aria-label={`${item.name} proficiency level`}
                  value={item.level}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (isSkillLevel(val)) {
                      handleUpdateLevel(item.name, val);
                    }
                  }}
                  className="bg-[#0B0D10] text-[11px] font-mono text-[#38BDF8] border border-[#1A1F26] rounded px-1.5 py-0.5 focus:outline-none focus:border-[#2563FF] focus-visible:ring-2 focus-visible:ring-[#2563FF]"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
                <button
                  type="button"
                  aria-label={`Remove ${item.name}`}
                  onClick={() => handleToggleSkill(item.name, item.category)}
                  className="p-1 text-[#8E97A4] hover:text-white rounded transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF]"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Search & Custom Add Input */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8E97A4] absolute left-3.5 top-1/2 -translate-y-1/2" aria-hidden="true" />
          <input
            type="text"
            aria-label="Search skills"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search skills (e.g. React, PyTorch, Figma)..."
            className="w-full h-11 pl-10 pr-4 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded-xl text-sm text-white placeholder-[#8E97A4]"
          />
        </div>

        <div className="flex gap-2">
          <input
            type="text"
            aria-label="Add custom skill tag"
            value={customSkillInput}
            onChange={(e) => setCustomSkillInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Add custom skill tag..."
            className="w-48 h-11 px-3 bg-[#0B0D10] border border-[#1A1F26] focus:border-[#2563FF] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] rounded-xl text-sm text-white placeholder-[#8E97A4]"
          />
          <Button
            type="button"
            variant="outline"
            size="md"
            icon={<Plus className="w-4 h-4" />}
            onClick={handleAddCustomSkill}
            disabled={!customSkillInput.trim()}
          >
            Add
          </Button>
        </div>
      </div>

      {/* Category Pills Filter */}
      <div className="flex flex-wrap gap-1.5 pb-2" role="group" aria-label="Skill categories">
        {['All', ...SKILL_CATEGORIES.map((c) => c.category)].map((cat) => (
          <button
            key={cat}
            type="button"
            aria-pressed={activeCategory === cat}
            onClick={() => setActiveCategory(cat)}
            className={`px-3 py-1 rounded-full text-xs font-mono transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] ${
              activeCategory === cat
                ? 'bg-[#2563FF] text-white font-semibold'
                : 'bg-[#0B0D10] text-[#A7ADB5] hover:text-white border border-[#1A1F26]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Skill Categories Grid */}
      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
        {filteredCategories.map((catGroup) => (
          <div key={catGroup.category} className="space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#8E97A4]">
              {catGroup.category}
            </h4>
            <div className="flex flex-wrap gap-2">
              {catGroup.skills.map((skill) => {
                const active = isSelected(skill);
                return (
                  <button
                    key={skill}
                    type="button"
                    aria-pressed={active}
                    onClick={() => handleToggleSkill(skill, catGroup.category)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all flex items-center gap-1.5 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563FF] ${
                      active
                        ? 'bg-[#2563FF]/20 border-[#2563FF] text-white shadow-sm'
                        : 'bg-[#0B0D10] border-[#1A1F26] text-[#A7ADB5] hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {active ? <Check className="w-3.5 h-3.5 text-[#38BDF8]" aria-hidden="true" /> : <Plus className="w-3 h-3 text-[#8E97A4]" aria-hidden="true" />}
                    {skill}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
