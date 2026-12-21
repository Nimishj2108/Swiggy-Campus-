import React from 'react';
import { Headphones, Play, Sparkles, X } from 'lucide-react';
import { STORY_IMAGES } from '../story/storyConfig';
import { SwiggyBuddy } from './SwiggyBuddy';

interface StoryInviteModalProps {
  onStartStory: () => void;
  onDismiss: () => void;
}

export const StoryInviteModal: React.FC<StoryInviteModalProps> = ({
  onStartStory,
  onDismiss,
}) => {
  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#02060c]/72 backdrop-blur-sm p-4 sm:p-6 animate-screen-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-invite-title"
    >
      <div className="relative w-full max-w-[680px] rounded-[24px] overflow-hidden bg-white text-[#02060c] shadow-[0_32px_90px_rgba(2,6,12,0.45)] border border-[#e2e2e7]">
        {/* Top Visual Banner with new Swiggy orange/green palette */}
        <div className="relative h-[200px] sm:h-[235px] overflow-hidden">
          <img
            src={STORY_IMAGES.campusGateDusk}
            alt="DTU campus gate at golden hour"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#02060c] via-[#02060c]/45 to-[#ff5200]/25" />

          <span className="absolute top-4 left-5 inline-flex items-center gap-1.5 px-3 py-1 rounded-[10px] bg-[#ff5200] text-white text-[12px] font-bold shadow-sm">
            <Sparkles className="w-3.5 h-3.5" /> Swiggy Food for Thought 2.0
          </span>

          <button
            type="button"
            onClick={onDismiss}
            className="absolute top-4 right-4 w-10 h-10 rounded-full bg-black/50 hover:bg-black/75 border border-white/20 text-white flex items-center justify-center transition-colors"
            aria-label="Close invitation"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 flex items-end justify-between gap-4">
            <div className="flex items-center gap-2 text-[13px] font-semibold text-white">
              <Headphones className="w-4 h-4 text-[#0eaf79]" />
              <span>Narrated Story Mode</span>
              <span aria-hidden="true" className="text-white/40">·</span>
              <span className="text-white/85 font-mono tabular-nums">6+ Chapters · ~2 min</span>
            </div>
            <div className="hidden sm:block shrink-0 -mb-2">
              <SwiggyBuddy mood="waving" size={76} showShadow={false} />
            </div>
          </div>
        </div>

        {/* Main Invitation Body */}
        <div className="px-6 sm:px-9 pb-8 pt-6 space-y-5 bg-white">
          <div className="space-y-2.5">
            <h2
              id="story-invite-title"
              className="font-display font-extrabold text-[26px] sm:text-[34px] leading-[1.12] tracking-tight text-[#02060c]"
              style={{ textWrap: 'balance' }}
            >
              View the{' '}
              <span className="text-[#ff5200]">story mode</span> first
            </h2>
            <p className="text-[15px] sm:text-[16px] text-[#02060c]/85 leading-[1.45] max-w-[54ch]">
              We want you to try in Story Mode. It&apos;s narrated — a guided, interactive format to walk through the entire idea before exploring the prototype.
            </p>
            <p className="text-[13px] text-[#686b78] leading-[1.45]">
              Includes voiceover narration, ambient music, live product interactions, and Riya&apos;s Birthday Party Mode chapter. When it finishes, you return right to the main app.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
            <button
              type="button"
              onClick={onStartStory}
              className="flex-1 h-12 px-6 rounded-[12px] bg-[#ff5200] hover:bg-[#e64a00] text-white font-display font-bold text-[15px] flex items-center justify-center gap-2 transition-colors shadow-md whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>View the story mode first</span>
            </button>
            <button
              type="button"
              onClick={onDismiss}
              className="h-12 px-5 rounded-[12px] border border-[#e2e2e7] bg-[#f0f0f5] text-[#02060c] hover:bg-[#e2e2e7] font-display font-bold text-[14px] transition-colors whitespace-nowrap"
            >
              Skip to prototype
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
