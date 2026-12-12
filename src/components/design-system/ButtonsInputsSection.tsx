import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Textarea } from '../ui/Textarea';
import { Select } from '../ui/Select';
import { SearchInput } from '../ui/SearchInput';
import { Send, Mail, User } from 'lucide-react';

interface ButtonsInputsSectionProps {
  buttonLoading: boolean;
  onSimulateLoading: () => void;
  searchValue: string;
  onSearchChange: (value: string) => void;
}

export const ButtonsInputsSection: React.FC<ButtonsInputsSectionProps> = ({
  buttonLoading,
  onSimulateLoading,
  searchValue,
  onSearchChange,
}) => {
  return (
    <>
      {/* 4. BUTTON SYSTEM */}
      <section id="buttons" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>4.</span> Button System
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<Button />'}</span>
        </div>

        <div className="space-y-6">
          <Card variant="default">
            <CardHeader>
              <CardTitle>Variants</CardTitle>
              <CardDescription>Primary electric blue, secondary dark surface, outline, ghost, destructive, and white.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3 pt-2">
              <Button variant="primary">Primary CTA</Button>
              <Button variant="secondary">Secondary Surface</Button>
              <Button variant="outline">Outline</Button>
              <Button variant="ghost">Ghost Button</Button>
              <Button variant="destructive">Destructive</Button>
              <Button variant="white">High Contrast</Button>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card variant="default">
              <CardHeader>
                <CardTitle>Sizes (sm, md, lg)</CardTitle>
                <CardDescription>Scaled padding, min-heights, and font sizes.</CardDescription>
              </CardHeader>
              <CardContent className="flex items-center gap-3 pt-2">
                <Button size="sm">Small (32px)</Button>
                <Button size="md">Medium (40px)</Button>
                <Button size="lg">Large (48px)</Button>
              </CardContent>
            </Card>

            <Card variant="default">
              <CardHeader>
                <CardTitle>States &amp; Icons</CardTitle>
                <CardDescription>Loading, disabled, and icon placements.</CardDescription>
              </CardHeader>
              <CardContent className="flex flex-wrap items-center gap-3 pt-2">
                <Button
                  variant="primary"
                  isLoading={buttonLoading}
                  onClick={onSimulateLoading}
                >
                  {buttonLoading ? 'Processing...' : 'Click to Load'}
                </Button>
                <Button variant="secondary" disabled>
                  Disabled
                </Button>
                <Button
                  variant="primary"
                  icon={<Send className="w-3.5 h-3.5" />}
                  iconPosition="right"
                >
                  Send Invite
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* 5. INPUT SYSTEM */}
      <section id="inputs" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>5.</span> Input &amp; Form System
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<Input /> <Textarea /> <Select /> <SearchInput />'}</span>
        </div>

        <Card variant="default">
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
            <Input
              label="Full Name"
              placeholder="e.g. Aarav Sharma"
              helperText="Your real name as verified on institutional records"
              leftIcon={<User className="w-4 h-4" />}
            />

            <Input
              label="Institutional Email"
              placeholder="student@iitd.ac.in"
              leftIcon={<Mail className="w-4 h-4" />}
              errorText="Invalid college domain. Use your .edu / .ac.in email"
              defaultValue="aarav@gmail.com"
            />

            <SearchInput
              aria-label="Search peers by skill, branch, or project"
              placeholder="Search peers by skill, branch, or project..."
              shortcutHint="⌘K"
              value={searchValue}
              onChange={(e) => onSearchChange(e.target.value)}
              onClear={() => onSearchChange('')}
            />

            <Select
              label="Year of Study"
              placeholder="Select current academic year"
              options={[
                { value: '1st', label: '1st Year (Freshman)' },
                { value: '2nd', label: '2nd Year (Sophomore)' },
                { value: '3rd', label: '3rd Year (Junior)' },
                { value: '4th', label: '4th Year (Senior)' },
                { value: 'pg', label: 'Postgraduate / Masters' },
              ]}
              defaultValue="3rd"
            />

            <div className="md:col-span-2">
              <Textarea
                label="Project Pitch / Bio"
                placeholder="Describe your skillset, hackathon ambitions, or what you want to build..."
                maxLength={250}
                defaultValue="Building an autonomous agent coordination platform using Go and Rust. Looking for frontend React designers."
              />
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  );
};
