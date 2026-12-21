import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Link2,
  PartyPopper,
  QrCode,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
  Vote,
} from 'lucide-react';
import {
  buildDemoGuests,
  DEPOSIT_PER_HEAD,
  EXTRA_DRINK_PER_PERSON,
  PARTY_OCCASIONS,
  PARTY_PACKAGES,
  PARTY_RULES,
  PARTY_VENUES,
  PartyGuest,
  PartyOccasion,
  PartyPackage,
  PartyVenue,
} from '../data/partyModeData';
import { audioEngine } from '../lib/audio';
import { SafeFoodImage, VegIcon } from './SharedUI';

interface PartyModeFlowProps {
  onExit: () => void;
  onCompleteParty?: (pointsEarned: number, venueName: string) => void;
}

type SplitMode = 'equal' | 'own' | 'host_treats';

const STEP_LABELS = ['Plan', 'Choose', 'Invite', 'Lock', 'Check in', 'Split'];

/** Deterministic pseudo-QR SVG pattern so no external QR library is needed */
const DemoQrSvg: React.FC<{ seed: string }> = ({ seed }) => {
  const size = 15;
  const hash = seed.split('').reduce((acc, ch) => acc + ch.charCodeAt(0) * 31, 7);
  const cells: Array<{ x: number; y: number }> = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const inTL = x < 4 && y < 4;
      const inTR = x >= size - 4 && y < 4;
      const inBL = x < 4 && y >= size - 4;
      if (inTL || inTR || inBL) {
        const lx = inTR ? x - (size - 4) : x;
        const ly = inBL ? y - (size - 4) : y;
        const border = lx === 0 || lx === 3 || ly === 0 || ly === 3;
        const core = lx >= 1 && lx <= 2 && ly >= 1 && ly <= 2 && !(lx === 1 && ly === 2 && false);
        if (border || (lx === 1 && ly === 1) || (lx === 2 && ly === 2) || core) {
          if (border || (lx >= 1 && lx <= 2 && ly >= 1 && ly <= 2 && lx === ly)) {
            cells.push({ x, y });
          } else if ((lx === 1 && ly === 2) || (lx === 2 && ly === 1)) {
            cells.push({ x, y });
          }
        }
        continue;
      }
      if (((x * 17 + y * 29 + hash) % 11) < 5) {
        cells.push({ x, y });
      }
    }
  }
  return (
    <svg
      viewBox={`0 0 ${size} ${size}`}
      className="w-36 h-36 mx-auto bg-white p-2 rounded-xl border border-[#E9E9EB]"
      role="img"
      aria-label="Demo Party Check-in QR Code"
    >
      {cells.map((c) => (
        <rect
          key={`${c.x}-${c.y}`}
          x={c.x}
          y={c.y}
          width={0.92}
          height={0.92}
          rx={0.14}
          fill="#161616"
        />
      ))}
    </svg>
  );
};

export const PartyModeFlow: React.FC<PartyModeFlowProps> = ({
  onExit,
  onCompleteParty,
}) => {
  const [step, setStep] = useState<number>(1);

  // Step 1: Plan
  const [occasion, setOccasion] = useState<PartyOccasion>('Birthday');
  const [date, setDate] = useState<string>('2026-12-26');
  const [time, setTime] = useState<string>('19:30');
  const [groupSize, setGroupSize] = useState<number>(8);
  const [budgetPerHead, setBudgetPerHead] = useState<number>(380);
  const [vegOnly, setVegOnly] = useState<boolean>(false);
  const [planError, setPlanError] = useState<string>('');

  // Step 2: Choose
  const [selectedVenueId, setSelectedVenueId] = useState<string>(PARTY_VENUES[0].id);
  const [selectedPkgId, setSelectedPkgId] = useState<PartyPackage['id']>('birthday');

  // Step 3: Invite & Vote
  const [shareLink, setShareLink] = useState<string>('');
  const [copiedLink, setCopiedLink] = useState<boolean>(false);
  const [votes, setVotes] = useState<Record<string, number>>({
    [PARTY_VENUES[0].id]: 4,
    [PARTY_VENUES[1].id]: 2,
    [PARTY_VENUES[2].id]: 1,
  });
  const [userVotedVenueId, setUserVotedVenueId] = useState<string | null>(PARTY_VENUES[0].id);

  // Guests shared across Steps 3, 4, 6
  const [guests, setGuests] = useState<PartyGuest[]>(() => buildDemoGuests(8, 349));

  // Step 4: Lock
  const [hostAgreedToCover, setHostAgreedToCover] = useState<boolean>(false);
  const [rulesExpanded, setRulesExpanded] = useState<boolean>(true);
  const [tableConfirmed, setTableConfirmed] = useState<boolean>(false);
  const [lockMessage, setLockMessage] = useState<string>('');

  // Step 5: Check-in
  const [checkedIn, setCheckedIn] = useState<boolean>(false);
  const [dessertUnlocked, setDessertUnlocked] = useState<boolean>(false);

  // Step 6: Split
  const [splitMode, setSplitMode] = useState<SplitMode>('equal');
  const [includeExtras, setIncludeExtras] = useState<boolean>(true);
  const [partyRewardClaimed, setPartyRewardClaimed] = useState<boolean>(false);

  const selectedPkg = useMemo(
    () => PARTY_PACKAGES.find((p) => p.id === selectedPkgId) || PARTY_PACKAGES[1],
    [selectedPkgId]
  );

  // Sync guest list size when groupSize changes
  const handleGroupSizeChange = (val: number) => {
    const clamped = Math.max(4, Math.min(40, val));
    setGroupSize(clamped);
    setTableConfirmed(false);
    setLockMessage('');
    // Auto-recommend package matching group size
    const rec = PARTY_PACKAGES.find((p) => clamped >= p.minGuests && clamped <= p.maxGuests);
    const nextPkg = rec || PARTY_PACKAGES[1];
    setSelectedPkgId(nextPkg.id);
    setGuests(buildDemoGuests(clamped, nextPkg.pricePerHead));
  };

  // Filtered venues for Step 2 (up to 3 venues)
  const filteredVenues = useMemo(
    () =>
      PARTY_VENUES.filter(
        (v) =>
          v.minGuests <= groupSize &&
          v.maxGuests >= groupSize &&
          v.basePricePerHead <= budgetPerHead &&
          (!vegOnly || v.isVegOnly)
      ).slice(0, 3),
    [groupSize, budgetPerHead, vegOnly]
  );

  const selectedVenue: PartyVenue =
    PARTY_VENUES.find((v) => v.id === selectedVenueId) || filteredVenues[0] || PARTY_VENUES[0];

  // Derived lock counts
  const paidCount = guests.filter((g) => g.depositPaid).length;
  const minHeadcount = selectedPkg.minGuests;
  const headcountMet = paidCount >= minHeadcount;
  const depositsCollected = paidCount * DEPOSIT_PER_HEAD;

  // Derived split math (transparent taxes shown upfront — included in package price for clean story reconciliation)
  const baseSubtotal = groupSize * selectedPkg.pricePerHead;
  const extraDrinkCount = includeExtras ? guests.filter((g) => g.hadExtraDrink).length : 0;
  const extrasTotal = extraDrinkCount * EXTRA_DRINK_PER_PERSON;
  const totalGstIncluded = Math.round(((baseSubtotal + extrasTotal) * 5) / 105);
  const platformFee = 0; // Waived for Campus+ Party Mode demo
  const netBillDue = Math.max(0, baseSubtotal + extrasTotal - depositsCollected);

  const splitRows = useMemo(() => {
    const ownSum = guests.reduce((s, g) => s + g.ownItemPrice, 0);
    return guests.map((g) => {
      const extra = includeExtras && g.hadExtraDrink ? EXTRA_DRINK_PER_PERSON : 0;
      const dep = g.depositPaid ? DEPOSIT_PER_HEAD : 0;
      let baseShare = selectedPkg.pricePerHead;
      if (splitMode === 'own') {
        baseShare = g.ownItemPrice;
      } else if (splitMode === 'host_treats') {
        baseShare = g.role === 'host' ? ownSum : 0;
      }
      const grossShare =
        splitMode === 'host_treats'
          ? g.role === 'host'
            ? baseSubtotal + extrasTotal
            : 0
          : baseShare + extra;
      const amountDue = Math.max(0, grossShare - dep);
      return {
        ...g,
        baseShare: splitMode === 'host_treats' ? (g.role === 'host' ? baseSubtotal : 0) : baseShare,
        extra: splitMode === 'host_treats' ? (g.role === 'host' ? extrasTotal : 0) : extra,
        depositApplied: dep,
        amountDue,
      };
    });
  }, [guests, includeExtras, splitMode, selectedPkg.pricePerHead, baseSubtotal, extrasTotal]);

  const paidSplitCount = splitRows.filter((r) => r.splitPaid).length;
  const totalCollectedSplit = splitRows
    .filter((r) => r.splitPaid)
    .reduce((s, r) => s + r.amountDue, 0);
  const pendingSplitTotal = splitRows
    .filter((r) => !r.splitPaid)
    .reduce((s, r) => s + r.amountDue, 0);

  const bookingCode = useMemo(() => {
    const tag = selectedVenue.name.replace(/[^A-Z]/gi, '').slice(0, 3).toUpperCase() || 'DTU';
    return `PM-${tag}-${groupSize}${selectedPkg.pricePerHead % 100}`;
  }, [selectedVenue.name, groupSize, selectedPkg.pricePerHead]);

  const formatTime12h = (t: string) => {
    const [hhStr, mmStr] = t.split(':');
    const hh = Number(hhStr);
    if (Number.isNaN(hh)) return t;
    const ampm = hh >= 12 ? 'PM' : 'AM';
    const h12 = hh % 12 === 0 ? 12 : hh % 12;
    return `${h12}:${mmStr || '00'} ${ampm}`;
  };

  const handleNext = () => {
    if (step === 1) {
      if (!date || !time) {
        setPlanError('Please choose both a date and time for the party.');
        return;
      }
      if (Number.isNaN(groupSize) || groupSize < 4 || groupSize > 40) {
        setPlanError('Party Mode supports groups between 4 and 40 students.');
        return;
      }
      if (budgetPerHead < 199) {
        setPlanError('Minimum package budget starts at ₹199 per head.');
        return;
      }
      setPlanError('');
    }
    if (step === 2 && filteredVenues.length === 0) {
      return;
    }
    if (step === 4 && !tableConfirmed) {
      if (!headcountMet) {
        setLockMessage(`Need at least ${minHeadcount} paid deposits to lock the table (${paidCount} of ${minHeadcount} paid).`);
        return;
      }
      setTableConfirmed(true);
      setLockMessage('');
      audioEngine.play('verify_success');
    }
    audioEngine.play('tap');
    setStep((s) => Math.min(6, s + 1));
  };

  const handleBack = () => {
    if (step === 1) {
      onExit();
      return;
    }
    setStep((s) => Math.max(1, s - 1));
  };

  const handleGenerateShareLink = () => {
    const slug = `${occasion.toLowerCase().replace(/\s+/g, '-')}-${groupSize}-${selectedVenue.id.slice(-4)}`;
    const link = `https://campus.swiggy.demo/party/${slug}`;
    setShareLink(link);
    navigator.clipboard?.writeText(link).catch(() => {});
    setCopiedLink(true);
    audioEngine.play('coupon');
    window.setTimeout(() => setCopiedLink(false), 1800);
  };

  const handleVote = (venueId: string) => {
    audioEngine.play('tap');
    setVotes((prev) => {
      const next = { ...prev };
      if (userVotedVenueId && userVotedVenueId !== venueId) {
        next[userVotedVenueId] = Math.max(0, (next[userVotedVenueId] || 1) - 1);
      }
      if (userVotedVenueId !== venueId) {
        next[venueId] = (next[venueId] || 0) + 1;
      }
      return next;
    });
    setUserVotedVenueId(venueId);
    setSelectedVenueId(venueId);
  };

  const toggleGuestDeposit = (guestId: string) => {
    audioEngine.play('tap');
    setGuests((prev) =>
      prev.map((g) => (g.id === guestId ? { ...g, depositPaid: !g.depositPaid } : g))
    );
    setTableConfirmed(false);
    setLockMessage('');
  };

  const markAllDepositsPaid = () => {
    audioEngine.play('celebrate');
    setGuests((prev) => prev.map((g) => ({ ...g, depositPaid: true })));
    setLockMessage('');
  };

  const toggleGuestRsvp = (guestId: string) => {
    const order: PartyGuest['rsvp'][] = ['going', 'maybe', 'pending'];
    setGuests((prev) =>
      prev.map((g) => {
        if (g.id !== guestId) return g;
        const nextIdx = (order.indexOf(g.rsvp) + 1) % order.length;
        return { ...g, rsvp: order[nextIdx] };
      })
    );
  };

  const toggleGuestExtra = (guestId: string) => {
    setGuests((prev) =>
      prev.map((g) => (g.id === guestId ? { ...g, hadExtraDrink: !g.hadExtraDrink } : g))
    );
  };

  const toggleGuestSplitPaid = (guestId: string) => {
    audioEngine.play('tap');
    setGuests((prev) =>
      prev.map((g) => (g.id === guestId ? { ...g, splitPaid: !g.splitPaid } : g))
    );
  };

  const handleSettleAllSplits = () => {
    audioEngine.play('celebrate');
    setGuests((prev) => prev.map((g) => ({ ...g, splitPaid: true })));
    if (!partyRewardClaimed) {
      setPartyRewardClaimed(true);
      onCompleteParty?.(40, selectedVenue.name);
    }
  };

  const progressPct = Math.round((step / 6) * 100);

  return (
    <div className="space-y-4">
      {/* Top Progress Header */}
      <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-[#E8FAF3] text-[#0eaf79] flex items-center justify-center shrink-0">
              <PartyPopper className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="font-display font-extrabold text-[14px] text-[#02060c] truncate">
                Party Mode · Step {step} of 6: {STEP_LABELS[step - 1]}
              </p>
              <p className="text-[10.5px] text-[#686b78]">
                Concept demo · Mock data &amp; mock payments only
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onExit}
            className="text-[11px] font-bold text-[#686b78] hover:text-[#02060c] shrink-0 px-2 py-1 rounded-lg bg-[#f0f0f5]"
          >
            Exit
          </button>
        </div>

        {/* Step Bar */}
        <div className="space-y-1.5">
          <div className="h-1.5 rounded-full bg-[#f0f0f5] overflow-hidden">
            <div
              className="h-full rounded-full bg-[#0eaf79] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <div className="grid grid-cols-6 gap-1 text-center">
            {STEP_LABELS.map((lbl, idx) => {
              const sNum = idx + 1;
              const isActive = sNum === step;
              const isDone = sNum < step;
              return (
                <button
                  key={lbl}
                  type="button"
                  onClick={() => {
                    if (sNum <= step || (step === 1 && !planError)) setStep(sNum);
                  }}
                  className={`text-[9.5px] font-bold truncate py-0.5 rounded transition-colors ${
                    isActive
                      ? 'text-[#0eaf79] bg-[#E8FAF3]'
                      : isDone
                      ? 'text-[#0a9667]'
                      : 'text-[#93959F]'
                  }`}
                >
                  {sNum}. {lbl}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* STEP 1: PLAN */}
      {step === 1 && (
        <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-4">
          <div>
            <p className="font-display font-extrabold text-[15px] text-[#161616]">
              1. Plan your party
            </p>
            <p className="text-[11.5px] text-[#686B78]">
              Pick occasion, date, headcount (4–40) and budget per head.
            </p>
          </div>

          <div className="space-y-1.5">
            <label className="text-[11.5px] font-bold text-[#161616]">Occasion</label>
            <div className="flex flex-wrap gap-1.5">
              {PARTY_OCCASIONS.map((occ) => (
                <button
                  key={occ}
                  type="button"
                  onClick={() => {
                    audioEngine.play('tap');
                    setOccasion(occ);
                  }}
                  className={`px-3 py-1.5 rounded-xl text-[11.5px] font-bold border transition-colors ${
                    occasion === occ
                      ? 'bg-[#0eaf79] border-[#0eaf79] text-white'
                      : 'bg-[#F8F8FA] border-[#e2e2e7] text-[#02060c]'
                  }`}
                >
                  {occ}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <label className="space-y-1">
              <span className="text-[11px] font-bold text-[#161616] flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5 text-[#FC8019]" /> Date
              </span>
              <input
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setPlanError('');
                }}
                className="w-full h-10 rounded-xl border border-[#E9E9EB] bg-[#FAFAFC] px-2.5 text-[12px] font-semibold text-[#161616]"
              />
            </label>
            <label className="space-y-1">
              <span className="text-[11px] font-bold text-[#161616] flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-[#FC8019]" /> Time
              </span>
              <input
                type="time"
                value={time}
                onChange={(e) => {
                  setTime(e.target.value);
                  setPlanError('');
                }}
                className="w-full h-10 rounded-xl border border-[#E9E9EB] bg-[#FAFAFC] px-2.5 text-[12px] font-semibold text-[#161616]"
              />
            </label>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-[#161616] flex items-center gap-1">
                <Users className="w-3.5 h-3.5 text-[#FC8019]" /> Group size (4–40)
              </span>
              <span className="font-mono font-extrabold text-[#FC8019] tabular-nums">
                {groupSize} students
              </span>
            </div>
            <input
              type="range"
              min={4}
              max={40}
              value={groupSize}
              onChange={(e) => handleGroupSizeChange(Number(e.target.value))}
              className="w-full accent-[#FC8019]"
              aria-label="Group size"
            />
            <div className="flex justify-between text-[10px] text-[#93959F] font-mono">
              <span>4 (Chill)</span>
              <span>8 (Birthday)</span>
              <span>20+ (Farewell/Fest)</span>
              <span>40</span>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-[11.5px]">
              <span className="font-bold text-[#161616]">Budget per head</span>
              <span className="font-mono font-extrabold text-[#1BA672] tabular-nums">
                ₹{budgetPerHead}
              </span>
            </div>
            <input
              type="range"
              min={200}
              max={600}
              step={10}
              value={budgetPerHead}
              onChange={(e) => {
                setBudgetPerHead(Number(e.target.value));
                setPlanError('');
              }}
              className="w-full accent-[#1BA672]"
              aria-label="Budget per head"
            />
          </div>

          <button
            type="button"
            onClick={() => setVegOnly((v) => !v)}
            className={`w-full rounded-xl border p-3 flex items-center justify-between text-left transition-colors ${
              vegOnly ? 'border-[#1BA672] bg-[#E8F7F0]' : 'border-[#E9E9EB] bg-[#FAFAFC]'
            }`}
          >
            <span className="flex items-center gap-2 text-[12px] font-bold text-[#161616]">
              <VegIcon isVeg /> Veg-only restaurants &amp; menu
            </span>
            <span
              className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                vegOnly ? 'bg-[#1BA672] text-white' : 'bg-[#E9E9EB] text-[#686B78]'
              }`}
            >
              {vegOnly ? 'ON' : 'OFF'}
            </span>
          </button>

          {planError && (
            <div className="rounded-xl bg-[#FEF2F2] border border-[#EF4444]/30 px-3 py-2 text-[11.5px] font-semibold text-[#B91C1C] flex items-center gap-1.5">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{planError}</span>
            </div>
          )}
        </div>
      )}

      {/* STEP 2: CHOOSE */}
      {step === 2 && (
        <div className="space-y-3.5">
          {/* Packages */}
          <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-2.5">
            <div>
              <p className="font-display font-extrabold text-[15px] text-[#161616]">
                2. Choose a party package
              </p>
              <p className="text-[11px] text-[#686B78]">
                Fixed per-head pricing · No alcohol in any student package.
              </p>
            </div>
            <div className="space-y-2">
              {PARTY_PACKAGES.map((pkg) => {
                const active = pkg.id === selectedPkgId;
                const fitsCount = groupSize >= pkg.minGuests && groupSize <= pkg.maxGuests;
                return (
                  <button
                    key={pkg.id}
                    type="button"
                    onClick={() => {
                      audioEngine.play('tap');
                      setSelectedPkgId(pkg.id);
                      setTableConfirmed(false);
                    }}
                    className={`w-full rounded-xl border p-3 text-left transition-all ${
                      active
                        ? 'border-[#FC8019] bg-[#FFF8F1] ring-1 ring-[#FC8019]/25'
                        : 'border-[#E9E9EB] bg-white hover:border-[#D0D3DA]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-display font-extrabold text-[13.5px] text-[#161616] flex items-center gap-1.5">
                          <span>{pkg.name}</span>
                          <span className="text-[10.5px] font-mono text-[#686B78] font-bold">
                            {pkg.minGuests}–{pkg.maxGuests} ppl
                          </span>
                          {fitsCount && (
                            <span className="px-1.5 py-0.5 rounded bg-[#E8F7F0] text-[#15803D] text-[9.5px] font-bold">
                              Best fit
                            </span>
                          )}
                        </p>
                        <p className="text-[11px] text-[#686B78]">{pkg.tagline}</p>
                      </div>
                      <span className="font-mono font-extrabold text-[14px] text-[#FC8019] tabular-nums shrink-0">
                        ₹{pkg.pricePerHead}/hd
                      </span>
                    </div>
                    <ul className="mt-2 grid grid-cols-1 gap-1 text-[10.5px] text-[#4A5060]">
                      {pkg.inclusions.map((inc) => (
                        <li key={inc} className="flex items-center gap-1.5">
                          <Check className="w-3 h-3 text-[#1BA672] shrink-0" />
                          <span>{inc}</span>
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Filtered Venues */}
          <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="font-display font-extrabold text-[14px] text-[#161616]">
                Matching venues ({filteredVenues.length})
              </p>
              <span className="text-[10.5px] text-[#686B78]">
                {groupSize} ppl · ≤₹{budgetPerHead} · {vegOnly ? 'Pure Veg' : 'All'}
              </span>
            </div>

            {filteredVenues.length === 0 ? (
              <div className="rounded-xl bg-[#FFF8F1] border border-[#FC8019]/30 p-4 text-center space-y-2">
                <p className="font-display font-bold text-[13px] text-[#161616]">
                  No venues match this exact filter
                </p>
                <p className="text-[11px] text-[#686B78]">
                  Try raising your budget per head or switching off Veg-only.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBudgetPerHead(400);
                    setVegOnly(false);
                  }}
                  className="px-3 py-1.5 rounded-lg bg-[#FC8019] text-white text-[11.5px] font-bold"
                >
                  Relax filters
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                {filteredVenues.map((v) => {
                  const active = v.id === selectedVenue.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => {
                        audioEngine.play('tap');
                        setSelectedVenueId(v.id);
                      }}
                      className={`w-full rounded-xl border overflow-hidden text-left transition-all ${
                        active ? 'border-[#FC8019] ring-1 ring-[#FC8019]/30' : 'border-[#E9E9EB]'
                      }`}
                    >
                      <div className="relative h-24 bg-[#F2F2F5]">
                        <SafeFoodImage src={v.image} alt={v.name} />
                        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent flex items-end justify-between">
                          <div>
                            <p className="font-display font-extrabold text-[13.5px] text-white leading-tight">
                              {v.name}
                            </p>
                            <p className="text-[10px] text-white/85">{v.cuisine}</p>
                          </div>
                          <span className="px-1.5 py-0.5 rounded bg-[#1BA672] text-white text-[10px] font-bold flex items-center gap-0.5 tabular-nums">
                            <Star className="w-2.5 h-2.5 fill-white" /> {v.rating}
                          </span>
                        </div>
                      </div>
                      <div className="p-2.5 space-y-1">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="flex items-center gap-1.5 text-[#161616] font-semibold">
                            <VegIcon isVeg={v.isVegOnly} /> {v.minGuests}–{v.maxGuests} seats · {v.distanceKm} km
                          </span>
                          <span className="font-mono font-bold text-[#FC8019]">
                            from ₹{v.basePricePerHead}
                          </span>
                        </div>
                        <p className="text-[10.5px] font-semibold text-[#15803D]">
                          {v.quietHourPerk}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* STEP 3: INVITE */}
      {step === 3 && (
        <div className="space-y-3.5">
          {/* Share link card */}
          <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-2.5">
            <p className="font-display font-extrabold text-[15px] text-[#161616]">
              3. Invite &amp; vote together
            </p>
            <p className="text-[11.5px] text-[#686B78]">
              One link replaces 80 WhatsApp messages. Friends RSVP and vote on up to 3 venues.
            </p>
            <button
              type="button"
              onClick={handleGenerateShareLink}
              className="w-full h-10 rounded-xl bg-[#161616] text-white font-display font-bold text-[12px] flex items-center justify-center gap-1.5"
            >
              {copiedLink ? <Check className="w-4 h-4 text-[#6EE7B7]" /> : <Link2 className="w-4 h-4 text-[#FC8019]" />}
              {copiedLink ? 'Demo link copied!' : shareLink ? 'Copy party invite link' : 'Generate demo invite link'}
            </button>
            {shareLink && (
              <div className="rounded-xl bg-[#F8F9FB] border border-[#E9E9EB] px-3 py-2 flex items-center justify-between gap-2">
                <span className="text-[10.5px] font-mono text-[#4A5060] truncate">{shareLink}</span>
                <Copy className="w-3.5 h-3.5 text-[#686B78] shrink-0" />
              </div>
            )}
          </div>

          {/* Vote across up to 3 venues */}
          <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-2.5">
            <p className="font-display font-extrabold text-[13.5px] text-[#161616] flex items-center gap-1.5">
              <Vote className="w-4 h-4 text-[#FC8019]" /> Vote venue (tap to cast your vote)
            </p>
            {(() => {
              const totalVotes = Math.max(1, Object.values(votes).reduce((a, b) => a + b, 0));
              return PARTY_VENUES.slice(0, 3).map((v) => {
                const vCount = votes[v.id] || 0;
                const pct = Math.round((vCount / totalVotes) * 100);
                const isMine = userVotedVenueId === v.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => handleVote(v.id)}
                    className={`w-full rounded-xl border p-2.5 text-left space-y-1.5 transition-colors ${
                      isMine ? 'border-[#FC8019] bg-[#FFF8F1]' : 'border-[#E9E9EB]'
                    }`}
                  >
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="font-bold text-[#161616]">{v.name}</span>
                      <span className="font-mono font-bold text-[#FC8019] tabular-nums">
                        {vCount} votes ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#F2F2F5] overflow-hidden">
                      <div className="h-full rounded-full bg-[#FC8019]" style={{ width: `${pct}%` }} />
                    </div>
                  </button>
                );
              });
            })()}
          </div>

          {/* RSVP list */}
          <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-2">
            <div className="flex items-center justify-between">
              <p className="font-display font-extrabold text-[13.5px] text-[#161616]">
                RSVP list ({guests.filter((g) => g.rsvp === 'going').length} going)
              </p>
              <span className="text-[10px] text-[#686B78]">Tap status to toggle</span>
            </div>
            <div className="divide-y divide-[#F2F2F5] max-h-52 overflow-y-auto">
              {guests.map((g) => (
                <div key={g.id} className="py-2 flex items-center justify-between text-[12px]">
                  <span className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#FFF2E7] text-[#FF5200] font-bold text-[10px] flex items-center justify-center">
                      {g.initials}
                    </span>
                    <span className="font-semibold text-[#161616]">{g.name}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleGuestRsvp(g.id)}
                    className={`px-2 py-0.5 rounded-md text-[10px] font-bold capitalize ${
                      g.rsvp === 'going'
                        ? 'bg-[#E8F7F0] text-[#15803D]'
                        : g.rsvp === 'maybe'
                        ? 'bg-[#FFF7ED] text-[#C2410C]'
                        : 'bg-[#F2F2F5] text-[#686B78]'
                    }`}
                  >
                    {g.rsvp}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* STEP 4: LOCK */}
      {step === 4 && (
        <div className="space-y-3.5">
          {/* Upfront rules BEFORE payment */}
          <div className="bg-[#FFF8F1] rounded-2xl p-4 border border-[#FC8019]/35 space-y-2">
            <button
              type="button"
              onClick={() => setRulesExpanded((v) => !v)}
              className="w-full flex items-center justify-between text-left"
            >
              <span className="font-display font-extrabold text-[13px] text-[#161616] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#FC8019]" /> Rules before you pay
              </span>
              <span className="text-[10.5px] font-bold text-[#FC8019]">
                {rulesExpanded ? 'Hide' : 'Show'}
              </span>
            </button>
            {rulesExpanded && (
              <ul className="space-y-1.5 text-[11px] text-[#4A5060] leading-snug pt-1">
                {PARTY_RULES.map((rule) => (
                  <li key={rule} className="flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#1BA672] shrink-0 mt-0.5" />
                    <span>{rule}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Deposit counter */}
          <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <p className="font-display font-extrabold text-[15px] text-[#161616]">
                  4. Lock table with ₹{DEPOSIT_PER_HEAD} deposit
                </p>
                <p className="text-[11px] text-[#686B78]">
                  Adjusted in the final bill · Min {minHeadcount} paid needed to lock.
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="font-mono font-extrabold text-[18px] text-[#FC8019] tabular-nums leading-none">
                  {paidCount} of {groupSize}
                </p>
                <p className="text-[10px] font-bold text-[#686B78]">paid</p>
              </div>
            </div>

            <div className="h-2 rounded-full bg-[#F2F2F5] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  headcountMet ? 'bg-[#1BA672]' : 'bg-[#FC8019]'
                }`}
                style={{ width: `${Math.round((paidCount / groupSize) * 100)}%` }}
              />
            </div>

            <div className="flex items-center justify-between text-[11.5px] bg-[#F8F9FB] rounded-xl px-3 py-2">
              <span className="text-[#686B78]">Mock deposit held</span>
              <span className="font-mono font-extrabold text-[#161616] tabular-nums">
                ₹{depositsCollected.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Guest deposit toggles */}
            <div className="divide-y divide-[#F2F2F5] max-h-48 overflow-y-auto">
              {guests.map((g) => (
                <div key={g.id} className="py-2 flex items-center justify-between text-[12px]">
                  <span className="font-semibold text-[#161616]">{g.name}</span>
                  <button
                    type="button"
                    onClick={() => toggleGuestDeposit(g.id)}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-colors ${
                      g.depositPaid
                        ? 'bg-[#E8F7F0] text-[#15803D]'
                        : 'bg-[#FEF3C7] text-[#B45309]'
                    }`}
                  >
                    {g.depositPaid ? `₹${DEPOSIT_PER_HEAD} Paid` : 'Pending · Pay'}
                  </button>
                </div>
              ))}
            </div>

            <label className="flex items-start gap-2 rounded-xl border border-[#E9E9EB] p-2.5 text-[11px] text-[#4A5060] cursor-pointer">
              <input
                type="checkbox"
                checked={hostAgreedToCover}
                onChange={(e) => setHostAgreedToCover(e.target.checked)}
                className="mt-0.5 accent-[#FC8019]"
              />
              <span>
                Optional: As host, I agree to cover a friend&apos;s unpaid share only if they miss payment.
              </span>
            </label>

            {paidCount < groupSize && (
              <button
                type="button"
                onClick={markAllDepositsPaid}
                className="w-full py-2 rounded-xl border border-[#1BA672] text-[#15803D] font-bold text-[11.5px] bg-[#F4FAF7]"
              >
                Simulate remaining {groupSize - paidCount} friends paying ₹{DEPOSIT_PER_HEAD}
              </button>
            )}

            {lockMessage && (
              <p className="text-[11px] font-semibold text-[#B91C1C] flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" /> {lockMessage}
              </p>
            )}

            <div
              className={`rounded-xl px-3 py-2 text-[11.5px] font-bold flex items-center gap-1.5 ${
                headcountMet
                  ? 'bg-[#E8F7F0] text-[#15803D]'
                  : 'bg-[#FEF3C7] text-[#B45309]'
              }`}
            >
              {headcountMet ? (
                <>
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Minimum headcount ({minHeadcount}) met — ready to lock {selectedVenue.name}!</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Waiting on {minHeadcount - paidCount} more mock deposit(s) to confirm table.</span>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* STEP 5: CHECK IN */}
      {step === 5 && (
        <div className="bg-white rounded-2xl p-5 border border-[#E9E9EB] space-y-4 text-center">
          <div>
            <p className="text-[11px] font-bold text-[#FC8019]">{occasion} Party Pass</p>
            <h3 className="font-display font-extrabold text-[18px] text-[#161616]">
              {selectedVenue.name}
            </h3>
            <p className="text-[11.5px] text-[#686B78]">{selectedVenue.area}</p>
          </div>

          <DemoQrSvg seed={bookingCode} />

          <div className="inline-block px-3 py-1 rounded-lg bg-[#F2F2F5] font-mono font-extrabold text-[12px] text-[#161616] tracking-wider">
            {bookingCode}
          </div>

          <div className="grid grid-cols-2 gap-2 text-left text-[11.5px]">
            <div className="rounded-xl bg-[#F8F9FB] p-2.5 border border-[#E9E9EB]">
              <p className="text-[#686B78] text-[10px]">Date &amp; Time</p>
              <p className="font-bold text-[#161616]">{date} · {formatTime12h(time)}</p>
            </div>
            <div className="rounded-xl bg-[#F8F9FB] p-2.5 border border-[#E9E9EB]">
              <p className="text-[#686B78] text-[10px]">Headcount</p>
              <p className="font-bold text-[#161616]">{groupSize} students ({paidCount} paid)</p>
            </div>
            <div className="rounded-xl bg-[#F8F9FB] p-2.5 border border-[#E9E9EB]">
              <p className="text-[#686B78] text-[10px]">Package</p>
              <p className="font-bold text-[#161616]">{selectedPkg.name} (₹{selectedPkg.pricePerHead}/hd)</p>
            </div>
            <div className="rounded-xl bg-[#F8F9FB] p-2.5 border border-[#E9E9EB]">
              <p className="text-[#686B78] text-[10px]">Deposit Held</p>
              <p className="font-mono font-bold text-[#15803D]">₹{depositsCollected}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.play('celebrate');
              setCheckedIn(true);
              setDessertUnlocked(true);
            }}
            className={`w-full h-11 rounded-xl font-display font-extrabold text-[12.5px] flex items-center justify-center gap-1.5 ${
              checkedIn
                ? 'bg-[#E8F7F0] text-[#15803D] border border-[#1BA672]/40'
                : 'bg-[#161616] text-white'
            }`}
          >
            <QrCode className="w-4 h-4" />
            {checkedIn ? 'Checked in! Table active' : 'Simulate QR Scan at Venue'}
          </button>

          {dessertUnlocked && (
            <div className="rounded-xl bg-[#FFF2E7] border border-[#FC8019]/30 p-3 text-[11.5px] text-[#9A3412] font-semibold flex items-center justify-center gap-1.5">
              <Sparkles className="w-4 h-4 text-[#FC8019] shrink-0" />
              Restaurant added a complimentary dessert platter!
            </div>
          )}
        </div>
      )}

      {/* STEP 6: SPLIT */}
      {step === 6 && (
        <div className="space-y-3.5">
          <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] space-y-3">
            <div>
              <p className="font-display font-extrabold text-[15px] text-[#161616]">
                6. Split the bill live
              </p>
              <p className="text-[11px] text-[#686B78]">
                Deposits adjusted automatically · Taxes shown upfront · Mock payments only.
              </p>
            </div>

            {/* Split mode switcher */}
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#F2F2F5]">
              {(
                [
                  { id: 'equal', label: 'Equal' },
                  { id: 'own', label: 'Own items' },
                  { id: 'host_treats', label: 'Host treats' },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    audioEngine.play('tap');
                    setSplitMode(m.id);
                  }}
                  className={`py-2 rounded-lg text-[11px] font-bold transition-colors ${
                    splitMode === m.id ? 'bg-white text-[#161616] shadow-xs' : 'text-[#686B78]'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIncludeExtras((v) => !v)}
              className="w-full rounded-xl bg-[#F8F9FB] border border-[#E9E9EB] px-3 py-2 flex items-center justify-between text-[11.5px]"
            >
              <span className="font-semibold text-[#161616]">
                Extra drinks (₹{EXTRA_DRINK_PER_PERSON} × {guests.filter((g) => g.hadExtraDrink).length} friends)
              </span>
              <span className={`font-bold ${includeExtras ? 'text-[#FC8019]' : 'text-[#93959F]'}`}>
                {includeExtras ? 'Included' : 'Off'}
              </span>
            </button>

            {/* Transparent Bill Breakdown */}
            <div className="rounded-xl bg-[#16181F] text-white p-3.5 space-y-1.5 text-[11.5px] tabular-nums">
              <div className="flex justify-between text-white/80">
                <span>Package ({groupSize} × ₹{selectedPkg.pricePerHead})</span>
                <span className="font-mono">₹{baseSubtotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-white/80">
                <span>Extras ({extraDrinkCount} mocktails/drinks)</span>
                <span className="font-mono">₹{extrasTotal.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between text-white/65 text-[10.5px]">
                <span>Taxes (5% GST incl. in prices) · Fee</span>
                <span className="font-mono">₹{totalGstIncluded} incl. · ₹{platformFee}</span>
              </div>
              <div className="flex justify-between text-[#6EE7B7]">
                <span>Deposits already paid ({paidCount} × ₹{DEPOSIT_PER_HEAD})</span>
                <span className="font-mono">−₹{depositsCollected.toLocaleString('en-IN')}</span>
              </div>
              <div className="pt-1.5 mt-1 border-t border-white/15 flex justify-between font-extrabold text-[14px]">
                <span>Net amount due</span>
                <span className="font-mono text-[#FDBA74]">₹{netBillDue.toLocaleString('en-IN')}</span>
              </div>
            </div>

            {/* Per-person live breakdown */}
            <div className="divide-y divide-[#F2F2F5] max-h-60 overflow-y-auto">
              {splitRows.map((row) => (
                <div key={row.id} className="py-2.5 flex items-center justify-between gap-2 text-[11.5px]">
                  <div className="min-w-0">
                    <p className="font-bold text-[#161616] truncate">{row.name}</p>
                    <p className="text-[10px] text-[#686B78] tabular-nums">
                      Share ₹{row.baseShare}
                      {row.extra > 0 && ` + ₹${row.extra} extras`}
                      {row.depositApplied > 0 && ` − ₹${row.depositApplied} dep`}
                    </p>
                    {includeExtras && splitMode !== 'host_treats' && (
                      <button
                        type="button"
                        onClick={() => toggleGuestExtra(row.id)}
                        className="text-[9.5px] font-bold text-[#FC8019] hover:underline mt-0.5"
                      >
                        {row.hadExtraDrink ? 'Remove extra drink' : '+ Add ₹60 drink'}
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="font-mono font-extrabold text-[#161616] tabular-nums">
                      ₹{row.amountDue}
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleGuestSplitPaid(row.id)}
                      className={`px-2 py-1 rounded-lg text-[10px] font-bold ${
                        row.splitPaid
                          ? 'bg-[#E8F7F0] text-[#15803D]'
                          : 'bg-[#FEF3C7] text-[#B45309]'
                      }`}
                    >
                      {row.splitPaid ? 'Paid' : 'Pending'}
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex items-center justify-between text-[11px] bg-[#F8F9FB] rounded-xl px-3 py-2 tabular-nums">
              <span className="text-[#686B78]">
                {paidSplitCount}/{groupSize} settled · ₹{totalCollectedSplit} paid
              </span>
              <span className="font-bold text-[#C2410C]">
                ₹{pendingSplitTotal} pending
              </span>
            </div>

            <button
              type="button"
              onClick={handleSettleAllSplits}
              className="w-full h-11 rounded-xl bg-[#0eaf79] hover:bg-[#0a9667] text-white font-display font-extrabold text-[13px] transition-colors"
            >
              {partyRewardClaimed
                ? 'All Paid · +40 Campus Points Awarded!'
                : 'Mark All Paid & Earn +40 Campus Points (Mock)'}
            </button>
          </div>
        </div>
      )}

      {/* Footer Back / Next Nav */}
      <div className="flex items-center gap-2.5 pt-1">
        <button
          type="button"
          onClick={handleBack}
          className="h-11 px-4 rounded-xl border border-[#e2e2e7] bg-white text-[#02060c] font-display font-bold text-[12.5px] inline-flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" /> {step === 1 ? 'Dineout' : 'Back'}
        </button>
        {step < 6 ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={step === 2 && filteredVenues.length === 0}
            className="flex-1 h-11 rounded-xl bg-[#0eaf79] hover:bg-[#0a9667] disabled:opacity-40 text-white font-display font-extrabold text-[13px] inline-flex items-center justify-center gap-1.5"
          >
            <span>
              {step === 4
                ? headcountMet
                  ? 'Confirm Table & Get QR'
                  : `Need ${minHeadcount - paidCount} more deposit(s)`
                : `Next: ${STEP_LABELS[step]}`}
            </span>
            <ArrowRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onExit}
            className="flex-1 h-11 rounded-xl bg-[#161616] text-white font-display font-extrabold text-[13px]"
          >
            Done · Back to Dineout
          </button>
        )}
      </div>
    </div>
  );
};
