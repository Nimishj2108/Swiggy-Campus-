import React, { useState } from 'react';
import {
  ArrowLeft,
  BellRing,
  CheckCircle2,
  Flame,
  MessageCircle,
  Plus,
  Send,
  ThumbsUp,
  Ticket,
  Users,
  X,
} from 'lucide-react';
import { AppState, PersonaProfile, ScreenId } from '../types';
import { audioEngine, VOICE_LINES } from '../lib/audio';

interface CommunityPost {
  id: string;
  author: string;
  initials: string;
  avatarColor: string;
  hostel: string;
  mealSlot: 'Breakfast' | 'Lunch' | 'Dinner';
  dish: string;
  message: string;
  timeAgo: string;
  votes: number;
  replies: number;
  hasVoted?: boolean;
}

const TRIGGER_OPTIONS = [
  'Lauki',
  'Tinda',
  'Watery Dal',
  'Aloo Gobhi',
  'Kadhi',
  'Khichdi',
  'Upma',
  'Baingan',
];

const INITIAL_POSTS: CommunityPost[] = [
  {
    id: 'cp-1',
    author: 'Rohan Verma',
    initials: 'RV',
    avatarColor: '#FF5200',
    hostel: 'Ramanujan Hostel',
    mealSlot: 'Lunch',
    dish: 'Lauki',
    message:
      'Again Lauki + watery yellow dal today at Block B mess. Almost half the corridor walked out to Punjabi Angithi already.',
    timeAgo: '6m ago',
    votes: 18,
    replies: 7,
  },
  {
    id: 'cp-2',
    author: 'Ananya Sharma',
    initials: 'AS',
    avatarColor: '#3868D9',
    hostel: 'Aryabhatta Hostel',
    mealSlot: 'Lunch',
    dish: 'Watery Dal',
    message:
      'Dal tadka is basically haldi water today. Anyone joining the 1:00 PM Main Gate Campus Drop from Biryani Blues?',
    timeAgo: '14m ago',
    votes: 12,
    replies: 5,
  },
  {
    id: 'cp-3',
    author: 'Kabir Mehta',
    initials: 'KM',
    avatarColor: '#1BA672',
    hostel: 'CV Raman Hostel',
    mealSlot: 'Breakfast',
    dish: 'Upma',
    message:
      'Cold upma finished before 8:40 AM. Good thing Brunch Break ₹75 OFF is active right now for spots within 5 km.',
    timeAgo: '42m ago',
    votes: 24,
    replies: 9,
  },
  {
    id: 'cp-4',
    author: 'Priya Nair',
    initials: 'PN',
    avatarColor: '#7C3AED',
    hostel: 'Ramanujan Hostel',
    mealSlot: 'Dinner',
    dish: 'Tinda',
    message:
      'Mess notice board says Tinda & dry roti tonight. Saving my Escape ticket strictly for this one!',
    timeAgo: '1h ago',
    votes: 31,
    replies: 11,
  },
];

interface CommunityScreenProps {
  state: AppState;
  persona: PersonaProfile;
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onActivateEscapeFromCommunity: (dish: string) => void;
}

export const CommunityScreen: React.FC<CommunityScreenProps> = ({
  state,
  persona,
  onBack,
  onNavigate,
  onActivateEscapeFromCommunity,
}) => {
  const [triggers, setTriggers] = useState<string[]>(['Lauki', 'Watery Dal', 'Tinda']);
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_POSTS);
  const [filter, setFilter] = useState<'all' | 'triggered'>('all');
  const [toastAlert, setToastAlert] = useState<{ dish: string; count: number } | null>(null);
  const [composerOpen, setComposerOpen] = useState(false);
  const [draftDish, setDraftDish] = useState('Lauki');
  const [draftHostel, setDraftHostel] = useState('Ramanujan Hostel');
  const [draftNote, setDraftNote] = useState('');

  const escapesLeft = state.escapeTickets.filter((t) => t.status !== 'redeemed').length;

  const triggeredPosts = posts.filter((p) =>
    triggers.some((t) => t.toLowerCase() === p.dish.toLowerCase())
  );
  const topTrigger = [...triggeredPosts].sort((a, b) => b.votes - a.votes)[0] || null;

  const visiblePosts = filter === 'triggered' ? triggeredPosts : posts;

  const toggleTrigger = (dish: string) => {
    audioEngine.unlock();
    audioEngine.play('tap');
    setTriggers((prev) =>
      prev.includes(dish) ? prev.filter((d) => d !== dish) : [...prev, dish]
    );
  };

  const fireTriggerNotification = (dish: string, count: number) => {
    audioEngine.unlock();
    audioEngine.play('notify_alert');
    setToastAlert({ dish, count });
    audioEngine.speak(
      state.voiceSettings.language === 'hinglish'
        ? `Community alert! ${count} students ne mess mein ${dish} report kiya hai. Mess Escape activate karein?`
        : `Community alert! ${count} students flagged ${dish} at the mess. Ready to activate your Mess Escape?`,
      'disappointed'
    );
    window.setTimeout(() => {
      setToastAlert((cur) => (cur?.dish === dish ? null : cur));
    }, 6500);
  };

  const handleVote = (postId: string) => {
    audioEngine.unlock();
    audioEngine.play('food_pop');
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, hasVoted: !p.hasVoted, votes: p.hasVoted ? p.votes - 1 : p.votes + 1 }
          : p
      )
    );
  };

  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    const note = draftNote.trim() || `${draftDish} served again at ${draftHostel} — anyone activating Escape?`;
    const newPost: CommunityPost = {
      id: `cp-${Date.now()}`,
      author: persona.name,
      initials: persona.name.slice(0, 2).toUpperCase(),
      avatarColor: '#FC8019',
      hostel: draftHostel,
      mealSlot: state.demoHour < 11 ? 'Breakfast' : state.demoHour < 16 ? 'Lunch' : 'Dinner',
      dish: draftDish,
      message: note,
      timeAgo: 'Just now',
      votes: 1,
      replies: 0,
      hasVoted: true,
    };
    setPosts((prev) => [newPost, ...prev]);
    setDraftNote('');
    setComposerOpen(false);

    if (triggers.includes(draftDish)) {
      fireTriggerNotification(draftDish, 1);
    } else {
      audioEngine.unlock();
      audioEngine.play('food_pop');
    }
  };

  const handleActivateEscape = (dish: string) => {
    audioEngine.unlock();
    audioEngine.play('ticket_tear');
    audioEngine.speak(VOICE_LINES.escape_activated[state.voiceSettings.language], 'jumping_out');
    onActivateEscapeFromCommunity(dish);
  };

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-24 animate-screen-in relative">
      {/* Live In-App Community Trigger Notification Toast */}
      {toastAlert && (
        <div className="sticky top-14 z-30 mx-3 mt-2 rounded-2xl bg-[#161616] text-white p-3 shadow-xl border border-[#FC8019]/60 animate-sheet-up">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#FC8019] flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-display font-extrabold text-[12px] text-[#FDBA74]">
                Mess Escape Trigger Alert
              </p>
              <p className="text-[11px] text-white/90 leading-snug mt-0.5">
                Community is buzzing: <strong>{toastAlert.count} students flagged {toastAlert.dish}</strong>. Activate your Mess Escape now!
              </p>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleActivateEscape(toastAlert.dish)}
                  className="px-3 py-1.5 rounded-lg bg-[#FC8019] text-white font-display font-extrabold text-[10.5px]"
                >
                  Activate Mess Escape
                </button>
                <button
                  type="button"
                  onClick={() => setToastAlert(null)}
                  className="px-2 py-1 text-[10.5px] text-white/70 font-semibold"
                >
                  Dismiss
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Top Header */}
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center active:scale-95"
            aria-label="Back"
          >
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-[15px] text-[#161616] flex items-center gap-1.5">
              Campus Community
              <span className="w-2 h-2 rounded-full bg-[#1BA672] animate-pulse" />
            </h1>
            <p className="text-[11px] text-[#686B78]">DTU Hostels · Live Mess Buzz</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setComposerOpen(true)}
          className="h-8 px-2.5 rounded-lg bg-[#FFF2E7] border border-[#FC8019]/35 text-[#FF5200] font-display font-bold text-[11px] flex items-center gap-1 active:scale-95"
        >
          <Plus className="w-3.5 h-3.5" />
          Report Meal
        </button>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Highlighted Community Trigger Banner */}
        {topTrigger && (
          <div className="rounded-2xl bg-gradient-to-br from-[#FF5200] to-[#FC8019] p-4 text-white shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded-full">
                <Flame className="w-3 h-3" /> Trending Trigger
              </span>
              <span className="text-[11px] font-mono font-bold tabular-nums text-white/95">
                {topTrigger.votes} students agreed
              </span>
            </div>
            <h2 className="font-display font-extrabold text-[17px] leading-snug mt-2">
              “{topTrigger.dish}” is trending in {topTrigger.hostel}
            </h2>
            <p className="text-[11.5px] text-white/90 mt-1 leading-snug">
              Matches your Mess Escape trigger list. We’ll notify you whenever campus buzz heats up so you can escape early.
            </p>
            <div className="mt-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleActivateEscape(topTrigger.dish)}
                className="flex-1 h-10 rounded-xl bg-white text-[#FF5200] font-display font-extrabold text-[12px] flex items-center justify-center gap-1.5 shadow-sm active:scale-[0.98]"
              >
                <Ticket className="w-3.5 h-3.5" />
                Activate Escape ({escapesLeft}/5 left)
              </button>
              <button
                type="button"
                onClick={() => fireTriggerNotification(topTrigger.dish, topTrigger.votes)}
                className="h-10 px-3 rounded-xl bg-[#161616]/25 hover:bg-[#161616]/35 border border-white/25 text-white font-display font-bold text-[11px] flex items-center gap-1 shrink-0"
                title="Preview trigger notification"
              >
                <BellRing className="w-3.5 h-3.5" />
                Notify Me
              </button>
            </div>
          </div>
        )}

        {/* My Escape Trigger Dishes Selector */}
        <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB]">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-display font-extrabold text-[13px] text-[#161616] flex items-center gap-1.5">
              <BellRing className="w-3.5 h-3.5 text-[#FC8019]" />
              My Mess Escape Triggers
            </h3>
            <span className="text-[10px] font-bold text-[#1BA672]">
              {triggers.length} active
            </span>
          </div>
          <p className="text-[11px] text-[#686B78] mb-2.5 leading-snug">
            Tap dishes you want to escape. When hostel students report them here, we notify you right away.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {TRIGGER_OPTIONS.map((dish) => {
              const selected = triggers.includes(dish);
              return (
                <button
                  key={dish}
                  type="button"
                  onClick={() => toggleTrigger(dish)}
                  className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold border transition-colors ${
                    selected
                      ? 'bg-[#FFF2E7] border-[#FC8019] text-[#FF5200]'
                      : 'bg-[#F8F8FA] border-[#E9E9EB] text-[#686B78] hover:text-[#161616]'
                  }`}
                >
                  {selected ? '✓ ' : '+ '}
                  {dish}
                </button>
              );
            })}
          </div>
        </div>

        {/* Feed Filter Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E9E9EB]">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                filter === 'all' ? 'bg-[#161616] text-white' : 'text-[#686B78]'
              }`}
            >
              All Buzz ({posts.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('triggered')}
              className={`px-3 py-1 rounded-lg text-[11px] font-bold transition-colors ${
                filter === 'triggered' ? 'bg-[#FC8019] text-white' : 'text-[#686B78]'
              }`}
            >
              My Triggers ({triggeredPosts.length})
            </button>
          </div>
          <span className="text-[10.5px] font-semibold text-[#686B78] flex items-center gap-1">
            <Users className="w-3 h-3 text-[#1BA672]" /> 142 online
          </span>
        </div>

        {/* Student Community Feed */}
        <div className="space-y-2.5">
          {visiblePosts.length === 0 ? (
            <div className="bg-white rounded-2xl p-5 text-center border border-[#E9E9EB]">
              <CheckCircle2 className="w-6 h-6 text-[#1BA672] mx-auto mb-1.5" />
              <p className="font-display font-bold text-[13px] text-[#161616]">
                No trigger dishes reported yet!
              </p>
              <p className="text-[11px] text-[#686B78] mt-0.5">
                Looks safe at the mess today — save your Escape pass.
              </p>
            </div>
          ) : (
            visiblePosts.map((post) => {
              const isTrigger = triggers.some(
                (t) => t.toLowerCase() === post.dish.toLowerCase()
              );
              return (
                <div
                  key={post.id}
                  className={`bg-white rounded-2xl p-3.5 border transition-colors ${
                    isTrigger ? 'border-[#FC8019]/55 shadow-[0_2px_10px_rgba(252,128,25,0.08)]' : 'border-[#E9E9EB]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className="w-8 h-8 rounded-full text-white font-display font-extrabold text-[11px] flex items-center justify-center shrink-0"
                        style={{ backgroundColor: post.avatarColor }}
                      >
                        {post.initials}
                      </div>
                      <div className="min-w-0">
                        <p className="font-display font-bold text-[12.5px] text-[#161616] truncate">
                          {post.author}
                        </p>
                        <p className="text-[10.5px] text-[#686B78] truncate">
                          {post.hostel} · {post.mealSlot} · {post.timeAgo}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-md shrink-0 ${
                        isTrigger
                          ? 'bg-[#FFF2E7] text-[#FF5200] border border-[#FC8019]/35'
                          : 'bg-[#F2F2F5] text-[#686B78]'
                      }`}
                    >
                      {post.dish}
                    </span>
                  </div>

                  <p className="text-[12px] text-[#282C3F] mt-2 leading-relaxed">
                    {post.message}
                  </p>

                  <div className="mt-2.5 pt-2.5 border-t border-[#F2F2F5] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleVote(post.id)}
                        className={`flex items-center gap-1 text-[11px] font-bold transition-colors ${
                          post.hasVoted ? 'text-[#FC8019]' : 'text-[#686B78] hover:text-[#161616]'
                        }`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        <span className="tabular-nums">Same ({post.votes})</span>
                      </button>
                      <span className="flex items-center gap-1 text-[11px] text-[#686B78] font-semibold">
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{post.replies}</span>
                      </span>
                    </div>

                    {isTrigger ? (
                      <button
                        type="button"
                        onClick={() => handleActivateEscape(post.dish)}
                        className="px-2.5 py-1 rounded-lg bg-[#FC8019] text-white font-display font-extrabold text-[10.5px] active:scale-95"
                      >
                        Escape Now →
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onNavigate('beyond-gate')}
                        className="text-[11px] font-bold text-[#1BA672]"
                      >
                        See 5 km spots
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Report a Meal Composer Sheet */}
      {composerOpen && (
        <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center bg-black/50 p-3">
          <form
            onSubmit={handleSubmitPost}
            className="w-full max-w-[365px] bg-white rounded-2xl p-4 shadow-2xl animate-sheet-up space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-extrabold text-[15px] text-[#161616]">
                Report Today’s Mess Meal
              </h3>
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="w-7 h-7 rounded-full bg-[#F2F2F5] flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4 text-[#686B78]" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <label className="text-[11px] font-bold text-[#686B78] space-y-1">
                <span>Dish served</span>
                <select
                  value={draftDish}
                  onChange={(e) => setDraftDish(e.target.value)}
                  className="w-full h-9 rounded-lg border border-[#E9E9EB] bg-[#F8F8FA] px-2 text-[12px] text-[#161616] font-semibold"
                >
                  {TRIGGER_OPTIONS.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              </label>
              <label className="text-[11px] font-bold text-[#686B78] space-y-1">
                <span>Hostel</span>
                <select
                  value={draftHostel}
                  onChange={(e) => setDraftHostel(e.target.value)}
                  className="w-full h-9 rounded-lg border border-[#E9E9EB] bg-[#F8F8FA] px-2 text-[12px] text-[#161616] font-semibold"
                >
                  <option>Ramanujan Hostel</option>
                  <option>Aryabhatta Hostel</option>
                  <option>CV Raman Hostel</option>
                  <option>HJB Hostel</option>
                </select>
              </label>
            </div>

            <label className="block text-[11px] font-bold text-[#686B78] space-y-1">
              <span>Quick note for your hostel</span>
              <textarea
                rows={3}
                value={draftNote}
                onChange={(e) => setDraftNote(e.target.value)}
                placeholder="e.g. Dal is watery today, anyone joining Main Gate drop?"
                className="w-full rounded-xl border border-[#E9E9EB] bg-[#F8F8FA] p-2.5 text-[12px] text-[#161616] focus:outline-none focus:border-[#FC8019]"
              />
            </label>

            <button
              type="submit"
              className="w-full h-11 rounded-xl bg-[#FC8019] text-white font-display font-extrabold text-[13px] flex items-center justify-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              Post & Notify Matching Students
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
