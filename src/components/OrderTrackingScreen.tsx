import React from 'react';
import { ArrowLeft, CheckCircle2, QrCode, RotateCcw, Star } from 'lucide-react';
import { OrderRecord, ScreenId } from '../types';
import { formatRupees } from '../lib/engine';
import { audioEngine } from '../lib/audio';
import { SwiggyBuddy } from './SwiggyBuddy';

const STAGES = [
  'Order confirmed',
  'Restaurant preparing',
  'Delivery partner assigned',
  'Orders consolidated',
  'On the way',
  'Arriving at campus',
  'Ready for collection',
  'Collected',
];

interface OrderTrackingScreenProps {
  order: OrderRecord | null;
  escapesLeft: number;
  onBack: () => void;
  onNavigate: (s: ScreenId) => void;
  onAdvanceStage: (orderId: string) => void;
  onConfirmCollection: (orderId: string) => void;
  onCancelOrder: (orderId: string) => void;
  onRateOrder: (orderId: string, rating: number) => void;
}

export const OrderTrackingScreen: React.FC<OrderTrackingScreenProps> = ({
  order,
  escapesLeft,
  onBack,
  onNavigate,
  onAdvanceStage,
  onConfirmCollection,
  onCancelOrder,
  onRateOrder,
}) => {
  if (!order) {
    return (
      <div className="min-h-full bg-[#F2F2F5] p-6 flex flex-col items-center justify-center text-center">
        <p className="font-display font-extrabold text-[16px] text-[#161616]">No active order</p>
        <button type="button" onClick={() => onNavigate('campus-home')} className="mt-4 px-4 py-2 rounded-xl bg-[#FC8019] text-white font-bold text-[12px]">
          Back to Campus+
        </button>
      </div>
    );
  }

  const pct = order.status === 'cancelled' ? 0 : Math.min(100, Math.round(((order.stageIndex + 1) / 8) * 100));
  const scooterX = 48 + (Math.min(7, order.stageIndex) / 7) * 218;

  return (
    <div className="min-h-full bg-[#F2F2F5] pb-24 animate-screen-in">
      <div className="sticky top-0 z-20 bg-white px-4 py-3 border-b border-[#E9E9EB] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button type="button" onClick={onBack} className="w-8 h-8 rounded-full bg-[#F2F2F5] flex items-center justify-center" aria-label="Back">
            <ArrowLeft className="w-4 h-4 text-[#161616]" />
          </button>
          <div>
            <h1 className="font-display font-extrabold text-[14px] text-[#161616]">{order.id}</h1>
            <p className="text-[11px] text-[#686B78]">{order.restaurantName}</p>
          </div>
        </div>
        <span className="font-mono text-[11px] font-bold text-[#1BA672] tabular-nums">
          {formatRupees(order.totalPaidPaise, true)}
        </span>
      </div>

      <div className="p-4 space-y-3.5">
        {/* Status Banner */}
        <div
          className={`rounded-2xl p-4 text-white ${
            order.status === 'cancelled'
              ? 'bg-[#686B78]'
              : order.status === 'collected'
              ? 'bg-[#1BA672]'
              : 'bg-gradient-to-r from-[#FC8019] to-[#FF5200]'
          }`}
        >
          <p className="text-[11px] font-bold opacity-90">
            {order.status === 'cancelled' ? 'Order Cancelled' : STAGES[Math.min(7, order.stageIndex)]}
          </p>
          <h2 className="font-display font-extrabold text-[19px] mt-0.5 leading-tight">
            {order.status === 'cancelled'
              ? 'Mess Escape ticket restored'
              : order.status === 'collected'
              ? 'Enjoy your meal!'
              : order.stageIndex >= 6
              ? 'Ready at DTU Main Gate!'
              : `Arriving in ${Math.max(2, (6 - order.stageIndex) * 4)} mins`}
          </h2>
          <p className="text-[11px] opacity-90 mt-1">
            {order.collectionPoint} · Escapes remaining: {escapesLeft}/5
          </p>
        </div>

        {/* Animated Campus Route Map */}
        {order.status !== 'cancelled' && (
          <div className="bg-white rounded-2xl p-3 border border-[#E9E9EB]">
            <svg viewBox="0 0 320 120" className="w-full h-[120px] rounded-xl bg-[#F4F6F9]">
              <path d="M 35 80 Q 115 35 190 70 T 285 62" stroke="#DFE3EA" strokeWidth="6" fill="none" />
              <path
                d="M 35 80 Q 115 35 190 70 T 285 62"
                stroke="#1BA672"
                strokeWidth="3"
                strokeDasharray="6 4"
                fill="none"
                className="animate-route-dash"
              />
              <circle cx="35" cy="80" r="8" fill="#FC8019" />
              <text x="35" y="102" fontSize="8" fontWeight="700" fill="#161616" textAnchor="middle">Kitchen</text>
              <circle cx="285" cy="62" r="8" fill="#1BA672" />
              <text x="285" y="84" fontSize="8" fontWeight="700" fill="#161616" textAnchor="middle">DTU Gate</text>

              <g style={{ transform: `translate(${scooterX - 24}px, ${order.stageIndex < 4 ? 32 : 42}px)`, transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)' }}>
                <circle cx="24" cy="24" r="18" fill="#FFF2E7" stroke="#FC8019" strokeWidth="2" />
              </g>
            </svg>
            <div className="flex items-center justify-between mt-2 px-1">
              <SwiggyBuddy mood={order.status === 'collected' ? 'celebrating' : 'riding_scooter'} size={52} showShadow={false} />
              <div className="flex-1 mx-3">
                <div className="h-2 rounded-full bg-[#F2F2F5] overflow-hidden">
                  <div className="h-full bg-[#1BA672] transition-all duration-500" style={{ width: `${pct}%` }} />
                </div>
                <p className="text-[10px] text-[#686B78] mt-1 tabular-nums">
                  Stage {Math.min(8, order.stageIndex + 1)} of 8 · {order.itemsSummary}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* QR Code for Campus Drop Collection */}
        {order.status !== 'cancelled' && (
          <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-xl bg-[#161616] text-white flex items-center justify-center shrink-0">
              <QrCode className="w-11 h-11" />
            </div>
            <div>
              <p className="font-mono text-[12px] font-extrabold text-[#161616]">{order.qrCode}</p>
              <p className="text-[11px] text-[#686B78] mt-0.5">Show at {order.collectionPoint} to collect.</p>
            </div>
          </div>
        )}

        {/* Interactive Stage Controls for Demo */}
        {order.status !== 'collected' && order.status !== 'cancelled' && (
          <div className="bg-white rounded-2xl p-3.5 border border-[#E9E9EB] space-y-2">
            <p className="text-[11px] font-bold text-[#686B78]">Live Simulation Controls</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('scooter');
                  onAdvanceStage(order.id);
                }}
                className="h-10 rounded-xl bg-[#FC8019] text-white font-display font-bold text-[12px]"
              >
                Next stage →
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.play('celebrate');
                  onConfirmCollection(order.id);
                }}
                className="h-10 rounded-xl bg-[#1BA672] text-white font-display font-bold text-[12px] flex items-center justify-center gap-1"
              >
                <CheckCircle2 className="w-3.5 h-3.5" /> Confirm Pickup
              </button>
            </div>
            <button
              type="button"
              onClick={() => {
                audioEngine.play('error');
                onCancelOrder(order.id);
              }}
              className="w-full py-2 text-[11px] font-bold text-[#686B78] flex items-center justify-center gap-1 hover:text-[#FF5200]"
            >
              <RotateCcw className="w-3 h-3" /> Simulate cancellation (test ticket restore)
            </button>
          </div>
        )}

        {/* Feedback Rating after collection */}
        {order.status === 'collected' && (
          <div className="bg-white rounded-2xl p-4 border border-[#E9E9EB] text-center">
            <p className="font-display font-bold text-[13px] text-[#161616]">Rate your meal</p>
            <div className="flex justify-center gap-2 mt-2">
              {[1, 2, 3, 4, 5].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    audioEngine.play('food_pop');
                    onRateOrder(order.id, s);
                  }}
                  className="p-1 active:scale-110"
                  aria-label={`Rate ${s} stars`}
                >
                  <Star
                    className={`w-6 h-6 ${
                      (order.userRating || 0) >= s ? 'fill-[#FC8019] text-[#FC8019]' : 'text-[#D1D3DB]'
                    }`}
                  />
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onNavigate('savings')}
              className="mt-3 w-full h-10 rounded-xl bg-[#161616] text-white font-display font-bold text-[12px]"
            >
              View updated savings
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
