export type ProgrammeTrack = 'individual' | 'team';

export type GoalCategory =
  | 'Personal growth'
  | 'Financial well-being'
  | 'Health and well-being'
  | 'Work or education'
  | 'Relationships and family'
  | 'Community or leadership'
  | 'Other';

export type GoalPrivacy = 'private' | 'circle' | 'team';
export type GoalStatus = 'active' | 'paused' | 'completed' | 'archived';
export type PriorityStatus = 'not_started' | 'in_progress' | 'needs_support' | 'completed';

export type UserLifecycleStatus =
  | 'registered'
  | 'community_participant'
  | 'pending_payment'
  | 'annual_member'
  | 'membership_expired';

export type EnrolmentStatus =
  | 'FREE_MEMBER'
  | 'ENROLLED_INDIVIDUAL'
  | 'ENROLLED_TEAM'
  | 'FACILITATOR';

export interface ProgrammeEntitlement {
  thirtyDayResetRemaining: number;
  myResetTier: 'introductory' | 'annual_member';
  specialistDiscountEligible: boolean;
}

export interface PaymentTransaction {
  txId: string;
  participantId: string;
  email: string;
  displayName?: string;
  amount: number;
  currency: 'KES';
  method: 'mpesa_paybill';
  mpesaReference: string;
  status: 'pending_payment' | 'verified' | 'rejected';
  type: 'upgrade' | 'renewal';
  notes?: string;
  createdAt: string;
  verifiedAt?: string | null;
  verifiedBy?: string | null;
}

export interface UserActivityStats {
  goalsCount: number;
  activeGoalsCount: number;
  completedActionsCount: number;
  totalActionsCount: number;
  reviewsCount: number;
  hasFinancialPlan?: boolean;
  hasHealthPlan?: boolean;
  updatedAt: string;
}

export interface UserProfileData {
  userId: string;
  displayName: string;
  email: string;
  track: ProgrammeTrack;
  cohort: string;
  membershipStatus?: UserLifecycleStatus;
  communityAccessActive?: boolean;
  interestArea?: string;
  membershipStartDate?: string | null;
  membershipExpiryDate?: string | null;
  pendingPaymentRef?: string | null;
  entitlements?: ProgrammeEntitlement;
  enrolmentStatus?: EnrolmentStatus;
  bio?: string;
  interests?: string[];
  communityIds?: string[];
  teamId?: string;
  onboardingComplete: boolean;
  reminderDays?: string[];
  reminderTime?: string;
  reminderFrequency?: 'daily' | 'weekdays' | 'weekly';
  emailReminders?: boolean;
  whatsappReminders?: boolean;
  whatsappPhone?: string;
  lastActiveAt?: string;
  activityStats?: UserActivityStats;
  createdAt: string;
  updatedAt: string;
}

export interface GoalMilestone {
  id: string;
  title: string;
  dueDate: string;
  completed: boolean;
}

export interface PersonalGoalItem {
  id: string;
  userId: string;
  category: GoalCategory;
  title: string;
  whyItMatters?: string;
  outcome90Days: string;
  milestones?: GoalMilestone[];
  privacy: GoalPrivacy;
  status: GoalStatus;
  progress: number; // 0 to 100
  createdAt: string;
  updatedAt: string;
}

export interface PersonalActionItem {
  id: string;
  userId: string;
  goalId?: string;
  goalTitle?: string;
  title: string;
  dueDate: string;
  completed: boolean;
  completedAt?: string;
  isNextStep: boolean;
  size: 'standard' | 'micro' | 'revised';
  supportNote?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WeeklyReviewData {
  id: string;
  userId: string;
  weekNumber: number;
  intended: string;
  completed: string;
  proudOf: string;
  gotInTheWay: string;
  learned: string;
  needsToChange: string;
  topActions: string;
  isDraft: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface FinancialPlanData {
  monthlyIncomeBaseline?: string;
  essentialExpenses?: string;
  savingsGoalAmount?: string;
  emergencyFundStatus?: string;
  debtRepaymentPlan?: string;
  ninetyDayPriorities?: string;
  weeklyHabitCommitment?: string;
  updatedAt: string;
}

export interface HealthPlanData {
  sleepTargetHours?: string;
  physicalActivityRoutine?: string;
  nutritionHabits?: string;
  stressRecoveryProtocol?: string;
  preventiveHealthActions?: string;
  supportPartner?: string;
  updatedAt: string;
}

export interface TeamData {
  id: string;
  name: string;
  cohortCode: string;
  cohortName: string;
  ownerId: string;
  memberNames: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TeamPriorityItem {
  id: string;
  teamId: string;
  title: string;
  intendedOutcome: string;
  ownerName: string;
  ownerId?: string;
  supportingMembers?: string;
  dueDate: string;
  milestones?: string;
  status: PriorityStatus;
  lastUpdate: string;
  nextReviewDate: string;
}

export interface CharterRevision {
  authorName: string;
  timestamp: string;
  summary: string;
}

export interface TeamCharterData {
  id: string;
  teamId: string;
  purpose: string;
  sharedPriorities: string;
  lessonsLearned: string;
  startStopContinue: {
    start: string;
    stop: string;
    continue: string;
    change: string;
  };
  workingNorms: string;
  progressMeasures: string;
  reviewSchedule: string;
  continuityRecovery: string;
  lastModifiedBy: string;
  updatedAt: string;
  version: number;
  revisions?: CharterRevision[];
}

export interface AccountabilityCirclePost {
  id: string;
  teamId: string;
  userId: string;
  userName: string;
  commitmentText: string;
  checkInStatus: 'on_track' | 'needs_support' | 'accomplished';
  encouragements: { fromName: string; text: string; timestamp: string }[];
  updatedAt: string;
}

export type CommunityCategory =
  | 'Growth Circle'
  | 'Builders & Entrepreneurs'
  | 'Leadership & Impact'
  | 'Life Beyond Work'
  | 'Well-Being & Health'
  | 'Financial Freedom';

export type CommunityVisibility = 'open' | 'request' | 'private';

export interface CommunityItem {
  id: string;
  name: string;
  category: CommunityCategory;
  description: string;
  memberCount: number;
  isMember?: boolean;
  createdBy?: string;
  createdByUserId?: string;
  focusTags: string[];
  meetingCadence?: string;
  coverImage?: string;
  visibility?: CommunityVisibility;
  rules?: string[];
  isProposed?: boolean;
  moderatorIds?: string[];
  status?: 'active' | 'archived';
  createdAt: string;
}

export interface CommunityProposal {
  id: string;
  name: string;
  category: CommunityCategory;
  rationale: string;
  proposedByUserId: string;
  proposedByName: string;
  supportCount: number;
  status: 'pending' | 'active';
  createdAt: string;
}

export type GatheringType = 'virtual' | 'in_person';
export type GatheringStatus = 'draft' | 'published' | 'cancelled';

export interface GatheringItem {
  id: string;
  title: string;
  shortSummary?: string;
  type: GatheringType;
  date: string; // YYYY-MM-DD
  time: string; // e.g. "18:00 - 19:30"
  timezone: string; // e.g. "WAT (UTC+1)" or "GMT"
  location: string; // Physical venue or Zoom / Google Meet room description
  virtualLink?: string;
  description: string;
  coverImage?: string;
  hostName: string;
  hostRole: string;
  category: CommunityCategory | 'General Cohort';
  maxCapacity?: number;
  attendeeCount: number;
  status: GatheringStatus;
  tags: string[];
  isUserRsvpd?: boolean;
  isWaitlisted?: boolean;
  createdAt: string;
}

export interface GatheringRSVP {
  id: string;
  gatheringId: string;
  userId: string;
  userName: string;
  userEmail: string;
  status: 'confirmed' | 'waitlist' | 'cancelled';
  rsvpAt: string;
}

export type ResourceType = 'watch' | 'listen' | 'read' | 'explore';

export interface CommonsResourceItem {
  id: string;
  title: string;
  type: ResourceType;
  sourceUrl: string;
  authorOrCreator?: string;
  shortDescription: string;
  recommendation: string; // Member recommendation note
  tags: string[];
  category: CommunityCategory | 'General Growth';
  communityId?: string; // Optional community association
  coverImage?: string;
  submittedByUserId: string;
  submittedByName: string;
  savedCount: number;
  isBookmarked?: boolean;
  createdAt: string;
}

export interface CommonsCollection {
  id: string;
  title: string;
  description: string;
  category: string;
  coverImage?: string;
  resourceIds: string[];
  createdBy: string;
  isOfficial?: boolean;
  itemCount: number;
}

export type ArticleStatus = 'draft' | 'published' | 'archived';

export interface ArticleItem {
  id: string;
  slug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  category: 'Reflection' | 'Habits' | 'Financial Well-Being' | 'Health & Vitality' | 'Planning' | 'Community' | 'Leadership';
  readingTimeMinutes: number;
  publishedDate: string;
  updatedDate: string;
  author: {
    name: string;
    role: string;
    avatarUrl?: string;
    uid?: string;
  };
  keywords: string[];
  keyTakeaways: string[];
  contentSections: {
    heading: string;
    subheading?: string;
    paragraphs: string[];
    callout?: string;
    listItems?: string[];
  }[];
  markdownContent?: string;
  status: ArticleStatus;
  relatedSlugs?: string[];
  createdAt: string;
  updatedAt: string;
}

export type SubmissionStatus = 'draft' | 'pending_review' | 'changes_requested' | 'approved' | 'rejected';

export interface ArticleSubmission {
  id: string;
  userId: string;
  authorName: string;
  authorEmail: string;
  title: string;
  summary: string;
  category: string;
  content: string; // full markdown or essay body
  keyTakeaways: string[];
  status: SubmissionStatus;
  reviewerNotes?: string | null;
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  publishedArticleSlug?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAuditLogEntry {
  id: string;
  action: string;
  actorEmail: string;
  targetId: string;
  details: string;
  timestamp: string;
}


