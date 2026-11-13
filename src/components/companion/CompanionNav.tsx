import React from 'react';
import {
  Home,
  Target,
  Users,
  User,
  ArrowLeft,
  Sparkles,
} from 'lucide-react';
import { UserProfileData } from '../../types/companion';

interface CompanionNavProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
  profile: UserProfileData;
  onBackToPublic: () => void;
  onSignOut: () => void;
}

export const CompanionNav: React.FC<CompanionNavProps> = ({
  activeTab,
  onTabChange,
  profile,
  onBackToPublic,
}) => {
  // 4 Primary navigation items
  const tabs = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'plan', label: 'My Plan', icon: Target },
    { id: 'community', label: 'Community', icon: Users },
    { id: 'profile', label: 'Profile', icon: User },
  ];

  const enrolmentLabel = profile.membershipStatus
    ? profile.membershipStatus === 'annual_member'
      ? 'Annual Member'
      : profile.membershipStatus === 'pending_payment'
      ? 'Verification Pending'
      : profile.membershipStatus === 'membership_expired'
      ? 'Free Community Access'
      : 'Community Participant'
    : profile.enrolmentStatus
    ? profile.enrolmentStatus === 'FREE_MEMBER'
      ? 'Community Participant'
      : profile.enrolmentStatus === 'ENROLLED_TEAM'
      ? 'Team Member'
      : profile.enrolmentStatus === 'FACILITATOR'
      ? 'Facilitator'
      : 'Annual Member'
    : profile.track === 'team'
    ? 'Team'
    : 'Community Participant';

  return (
    <>
      {/* Top Header Bar */}
      <header className="sticky top-0 z-40 bg-[#F7F2EA]/95 backdrop-blur-md border-b border-[#542F3A]/10 px-4 sm:px-6 lg:px-8 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          {/* Brand Left */}
          <div className="flex items-center gap-3">
            <button
              onClick={onBackToPublic}
              type="button"
              className="px-2.5 py-1.5 rounded-xl border border-[#542F3A]/15 bg-white hover:bg-[#F7F2EA] text-[#292725] text-xs flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
              title="Return to Public Website"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline font-medium">Overview</span>
            </button>

            <div className="h-4 w-px bg-stone-300 hidden sm:block" />

            <div className="flex items-center gap-2.5">
              <img
                src="/assets/aistudio/Luxury_Phoenix_Reset_Emblem_46546196.png"
                alt="The Reset logo"
                className="w-7 h-7 sm:w-8 sm:h-8 object-contain rounded-full shadow-2xs"
              />
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-display font-bold text-base sm:text-lg text-[#542F3A] tracking-tight">
                    The Reset
                  </span>
                  <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-md bg-[#542F3A] text-[#F7F2EA] tracking-wider">
                    {enrolmentLabel}
                  </span>
                </div>
                <p className="text-[11px] text-[#292725]/60 hidden sm:block font-sans">
                  Your growth, in motion.
                </p>
              </div>
            </div>
          </div>

          {/* Desktop Tab Links */}
          <nav className="hidden md:flex items-center gap-1 bg-[#542F3A]/5 p-1 rounded-2xl border border-[#542F3A]/10">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => onTabChange(tab.id)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold tracking-wide transition-all flex items-center gap-2 cursor-pointer ${
                    isActive
                      ? 'bg-[#542F3A] text-white shadow-xs'
                      : 'text-[#292725]/75 hover:text-[#542F3A] hover:bg-[#542F3A]/10'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[#C96B4B]' : 'text-stone-500'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Profile Quick Access Right */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onTabChange('profile')}
              type="button"
              className="flex items-center gap-2 p-1.5 rounded-xl hover:bg-[#542F3A]/5 transition-colors cursor-pointer text-left"
              title="View Profile & Settings"
            >
              <div className="w-8 h-8 rounded-full bg-[#542F3A] text-[#F7F2EA] text-xs font-bold flex items-center justify-center border border-[#C96B4B]/30">
                {profile.displayName?.charAt(0) || profile.email?.charAt(0) || 'U'}
              </div>
              <div className="hidden sm:block text-left">
                <span className="block text-xs font-semibold text-[#292725] max-w-[120px] truncate leading-tight font-sans">
                  {profile.displayName || profile.email.split('@')[0]}
                </span>
                <span className="block text-[10px] text-[#292725]/60 leading-tight">
                  {enrolmentLabel}
                </span>
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Navigation Bar (4-item compact, >= 48px touch target) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[#F7F2EA]/98 backdrop-blur-lg border-t border-[#542F3A]/10 py-1.5 px-3 grid grid-cols-4 gap-1 shadow-lg">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onTabChange(tab.id)}
              className={`flex flex-col items-center justify-center min-h-[48px] rounded-xl transition-all cursor-pointer ${
                isActive
                  ? 'text-[#542F3A] bg-[#542F3A]/10 font-semibold'
                  : 'text-[#292725]/60 hover:text-[#542F3A]'
              }`}
            >
              <Icon className={`w-5 h-5 ${isActive ? 'text-[#C96B4B]' : 'text-[#292725]/50'}`} />
              <span className={`text-[10px] mt-0.5 tracking-tight ${isActive ? 'font-bold text-[#542F3A]' : 'font-medium'}`}>
                {tab.label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
};
