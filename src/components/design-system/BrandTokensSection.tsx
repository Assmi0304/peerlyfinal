import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '../ui/Card';
import { PeerlyLogo } from '../branding/PeerlyLogo';
import { THEME_COLORS } from '../../lib/constants/theme';

export const BrandTokensSection: React.FC = () => {
  return (
    <>
      {/* 1. BRAND & WORDMARK */}
      <section id="brand" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>1.</span> Brand &amp; Wordmarks
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">{'<PeerlyLogo />'}</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card variant="default" className="flex flex-col justify-between">
            <CardHeader>
              <CardTitle>Wordmark Scale</CardTitle>
              <CardDescription>
                The official lowercase cursive handwritten brand identity of Peerly. Cursive is strictly reserved for the brand wordmark.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-2">
              <div className="flex items-baseline justify-between border-b border-[#141920] pb-4">
                <span className="text-xs font-mono text-[#8E97A4]">xs (18px)</span>
                <PeerlyLogo variant="xs" />
              </div>
              <div className="flex items-baseline justify-between border-b border-[#141920] pb-4">
                <span className="text-xs font-mono text-[#8E97A4]">sm (20px)</span>
                <PeerlyLogo variant="sm" />
              </div>
              <div className="flex items-baseline justify-between border-b border-[#141920] pb-4">
                <span className="text-xs font-mono text-[#8E97A4]">md / default (26px)</span>
                <PeerlyLogo variant="md" showDot />
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-xs font-mono text-[#8E97A4]">lg (48px)</span>
                <PeerlyLogo variant="lg" showDot />
              </div>
            </CardContent>
          </Card>

          <Card variant="default">
            <CardHeader>
              <CardTitle>Brand Rules &amp; Attributes</CardTitle>
              <CardDescription>Essential brand representation guidelines.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-xs font-mono text-[#A7ADB5]">
              <div className="p-3.5 rounded-xl bg-[#11151A] border border-[#1A1F26]">
                <div className="text-white font-semibold mb-1">Cursive Isolation</div>
                <p className="text-[#8E97A4]">
                  The handwritten cursive identity is exclusively used for the wordmark. All product UI headings and body copy utilize modern sans-serif typography.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#11151A] border border-[#1A1F26]">
                <div className="text-white font-semibold mb-1">Live Dot Indicator</div>
                <p className="text-[#8E97A4]">
                  The optional electric blue dot represents the verified active student network heartbeat.
                </p>
              </div>
              <div className="p-3.5 rounded-xl bg-[#11151A] border border-[#1A1F26]">
                <div className="text-white font-semibold mb-1">Primary Color</div>
                <p className="text-[#8E97A4]">
                  Electric Blue (<code className="text-[#60A5FA]">#2563FF</code> / <code className="text-[#60A5FA]">#3B82FF</code>).
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* 2. COLOR TOKENS */}
      <section id="colors" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>2.</span> Semantic Color Tokens
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">THEME_COLORS</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3">
          {Object.entries(THEME_COLORS).map(([name, hex]) => (
            <div key={name} className="p-3 rounded-xl bg-[#0B0D10] border border-[#1A1F26] flex flex-col gap-2">
              <div
                className="w-full h-12 rounded-lg border border-white/10"
                style={{ backgroundColor: hex }}
              />
              <div>
                <div className="text-xs font-semibold text-white capitalize truncate">{name}</div>
                <div className="text-[10px] font-mono text-[#8E97A4] truncate">{hex}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. TYPOGRAPHY */}
      <section id="typography" className="scroll-mt-24">
        <div className="border-b border-[#1A1F26] pb-3 mb-6 flex items-center justify-between">
          <h2 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
            <span>3.</span> Typography Hierarchy
          </h2>
          <span className="text-xs font-mono text-[#8E97A4]">Inter / Sans-serif</span>
        </div>

        <Card variant="default">
          <CardContent className="space-y-6 pt-3">
            <div className="border-b border-[#141920] pb-4">
              <span className="text-[10px] font-mono text-[#8E97A4] block mb-1">Display (48px - 64px / Bold)</span>
              <div className="text-4xl sm:text-5xl font-bold tracking-tight text-white">
                Find your people. Build together.
              </div>
            </div>

            <div className="border-b border-[#141920] pb-4">
              <span className="text-[10px] font-mono text-[#8E97A4] block mb-1">Heading 1 (32px - 36px / Semibold)</span>
              <div className="text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                Verified College Peer Network
              </div>
            </div>

            <div className="border-b border-[#141920] pb-4">
              <span className="text-[10px] font-mono text-[#8E97A4] block mb-1">Heading 2 (24px / Semibold)</span>
              <div className="text-xl sm:text-2xl font-semibold tracking-tight text-white">
                AI Squad Compatibility Engine
              </div>
            </div>

            <div className="border-b border-[#141920] pb-4">
              <span className="text-[10px] font-mono text-[#8E97A4] block mb-1">Heading 3 (18px / Semibold)</span>
              <div className="text-lg font-semibold tracking-tight text-white">
                Full-Stack Systems Architecture
              </div>
            </div>

            <div className="border-b border-[#141920] pb-4">
              <span className="text-[10px] font-mono text-[#8E97A4] block mb-1">Body Text (14px - 16px / Regular / 1.6 line-height)</span>
              <p className="text-sm sm:text-base text-[#A7ADB5] leading-relaxed max-w-2xl">
                Peerly connects verified college developers, designers, and innovators. Assemble high-caliber hackathon teams and build real software.
              </p>
            </div>

            <div>
              <span className="text-[10px] font-mono text-[#8E97A4] block mb-1">Code &amp; Labels (12px / Monospace / Uppercase Tracking)</span>
              <div className="text-xs font-mono uppercase tracking-widest text-[#60A5FA]">
                STATUS: ACTIVE • ROLL: 2023CSB1042 • COMPATIBILITY: 96%
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </>
  );
};
