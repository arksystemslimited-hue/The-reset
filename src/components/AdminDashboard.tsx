import React, { useState, useEffect } from 'react';
import {
  Users,
  Eye,
  TrendingUp,
  Banknote,
  Download,
  Search,
  CheckCircle2,
  Mail,
  Send,
  LogOut,
  ArrowLeft,
  Loader2,
  RefreshCw,
  FileText,
  Plus,
  Edit3,
  Trash2,
  Archive,
  Check,
  X,
  MessageSquare,
  ShieldCheck,
  Compass,
  Filter,
  ExternalLink,
  Clock,
  AlertTriangle,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { logout } from '../services/firebaseAuth';
import { ArticleItem, ArticleSubmission, AdminAuditLogEntry, CommunityItem } from '../types/companion';
import {
  getAllArticles,
  getMemberSubmissions,
  reviewSubmission,
  deleteArticle,
  saveArticle,
  getAuditLogs,
} from '../services/articleService';
import { getCommunities, archiveCommunity } from '../services/communityService';
import { ArticleEditorModal } from './ArticleEditorModal';
import { ManageCommunityModal } from './ManageCommunityModal';

interface AdminDashboardProps {
  currentUser: User | null;
  onNavigateHome: () => void;
  onAuthSuccess: (user: User, token: string) => void;
  onAuthLogout: () => void;
}

interface Metrics {
  totalViews: number;
  totalRegistrations: number;
  conversionRate: number;
  estimatedRevenue: number;
  emailConnected: boolean;
  organizerEmail: string;
  savedAt: string | null;
  lastRegistration: string | null;
}

interface Registration {
  id: string;
  name: string;
  email: string;
  phone: string;
  createdAt: string;
  emailDispatched: boolean;
}

const AUTHORIZED_ADMIN_EMAIL = 'thereset.startwiser@gmail.com';

type DashboardTab = 'overview' | 'articles' | 'submissions' | 'communities' | 'audit_logs';

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  onNavigateHome,
  onAuthSuccess,
  onAuthLogout,
}) => {
  const currentAdminEmail = currentUser?.email || AUTHORIZED_ADMIN_EMAIL;

  const isAuthorizedAdmin = Boolean(
    (currentUser && currentUser.email && currentUser.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()) ||
    (typeof window !== 'undefined' && (
      sessionStorage.getItem('thereset_admin_authenticated') === 'true' ||
      localStorage.getItem('thereset_admin_authenticated') === 'true'
    ))
  );

  useEffect(() => {
    if (!isAuthorizedAdmin) {
      onNavigateHome();
    }
  }, [isAuthorizedAdmin, onNavigateHome]);

  if (!isAuthorizedAdmin) {
    return null;
  }

  const [activeTab, setActiveTab] = useState<DashboardTab>('overview');
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');

  // CMS State
  const [articles, setArticles] = useState<ArticleItem[]>([]);
  const [articleFilter, setArticleFilter] = useState<'all' | 'published' | 'draft' | 'archived'>('all');
  const [articleSearch, setArticleSearch] = useState('');
  const [editingArticle, setEditingArticle] = useState<ArticleItem | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);

  // Submissions State
  const [submissions, setSubmissions] = useState<ArticleSubmission[]>([]);
  const [reviewModalSub, setReviewModalSub] = useState<ArticleSubmission | null>(null);
  const [reviewerNoteInput, setReviewerNoteInput] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);

  // Communities State
  const [communities, setCommunities] = useState<CommunityItem[]>([]);
  const [editingCommunity, setEditingCommunity] = useState<CommunityItem | null>(null);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogEntry[]>([]);

  // Test Email State
  const [testEmail, setTestEmail] = useState(AUTHORIZED_ADMIN_EMAIL);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; msg: string } | null>(null);
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  useEffect(() => {
    loadAllDashboardData();
  }, []);

  const loadAllDashboardData = async () => {
    setIsLoading(true);
    try {
      // 1. Load registrations & metrics
      let loadedRegistrations: Registration[] = [];
      let loadedMetrics: Metrics | null = null;
      try {
        const [metricsRes, regRes] = await Promise.all([
          fetch('/api/admin/metrics').catch(() => null),
          fetch('/api/admin/registrations').catch(() => null),
        ]);
        if (metricsRes?.ok) loadedMetrics = await metricsRes.json().catch(() => null);
        if (regRes?.ok) {
          const regData = await regRes.json().catch(() => null);
          loadedRegistrations = regData?.registrations || [];
        }
      } catch {}

      if (loadedRegistrations.length === 0) {
        try {
          const local = JSON.parse(localStorage.getItem('the_reset_registrations') || '[]');
          if (Array.isArray(local) && local.length > 0) {
            loadedRegistrations = local
              .map((item: any, idx: number) => ({
                id: item.id || `local_${idx}`,
                name: item.name || '',
                email: item.email || '',
                phone: item.phone || '',
                createdAt: item.timestamp || item.createdAt || new Date().toISOString(),
                emailDispatched: !!item.emailDispatched,
              }))
              .reverse();
          }
        } catch {}
      }

      if (!loadedMetrics) {
        const localViews = parseInt(localStorage.getItem('the_reset_views') || '1', 10);
        const regCount = loadedRegistrations.length;
        const totalViews = Math.max(localViews, regCount);
        const conversionRate = totalViews > 0 ? Number(((regCount / totalViews) * 100).toFixed(1)) : 0;
        loadedMetrics = {
          totalViews,
          totalRegistrations: regCount,
          conversionRate,
          estimatedRevenue: regCount * 1000,
          emailConnected: true,
          organizerEmail: AUTHORIZED_ADMIN_EMAIL,
          savedAt: null,
          lastRegistration: loadedRegistrations[0]?.createdAt || null,
        };
      }
      setMetrics(loadedMetrics);
      setRegistrations(loadedRegistrations);

      // 2. Load articles, submissions, communities, audit logs
      const [artList, subList, commList, logList] = await Promise.all([
        getAllArticles(),
        getMemberSubmissions(),
        getCommunities(),
        getAuditLogs(),
      ]);
      setArticles(artList);
      setSubmissions(subList);
      setCommunities(commList);
      setAuditLogs(logList);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('thereset_admin_authenticated');
      sessionStorage.removeItem('thereset_admin_email');
      localStorage.removeItem('thereset_admin_authenticated');
    }
    await logout();
    onAuthLogout();
    onNavigateHome();
  };

  const handleExportCsv = () => {
    window.location.href = '/api/admin/export-csv';
  };

  const handleSendTestEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmail) return;
    setIsSendingTest(true);
    setTestResult(null);

    try {
      const res = await fetch('/api/admin/test-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ toEmail: testEmail }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setTestResult({ success: true, msg: `Test dispatched to ${testEmail}` });
      } else {
        setTestResult({ success: false, msg: data.error || 'Failed to dispatch test email.' });
      }
    } catch {
      setTestResult({ success: false, msg: 'Network error communicating with email server.' });
    } finally {
      setIsSendingTest(false);
    }
  };

  // CMS Article Handlers
  const handleToggleArticlePublish = async (art: ArticleItem) => {
    const nextStatus = art.status === 'published' ? 'draft' : 'published';
    const updated = await saveArticle({ ...art, status: nextStatus }, currentAdminEmail);
    setArticles((prev) => prev.map((a) => (a.id === updated.id ? updated : a)));
    setActionNotice(`Article "${updated.title}" is now ${nextStatus}.`);
    setTimeout(() => setActionNotice(null), 3000);
  };

  const handleDeleteArticleDirect = async (id: string) => {
    if (window.confirm('Are you sure you want to delete this article? This action cannot be undone.')) {
      await deleteArticle(id, currentAdminEmail);
      setArticles((prev) => prev.filter((a) => a.id !== id));
      setActionNotice('Article removed from system.');
      setTimeout(() => setActionNotice(null), 3000);
    }
  };

  // Submissions Review Handlers
  const handleReviewDecision = async (decision: 'approved' | 'changes_requested' | 'rejected') => {
    if (!reviewModalSub) return;
    setIsReviewing(true);
    try {
      const updated = await reviewSubmission(
        reviewModalSub.id,
        decision,
        reviewerNoteInput,
        currentAdminEmail
      );
      if (updated) {
        setSubmissions((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
        // If approved, refresh articles list to reflect newly published piece
        if (decision === 'approved') {
          const fresh = await getAllArticles();
          setArticles(fresh);
        }
        setActionNotice(`Submission marked as ${decision.replace('_', ' ')}.`);
        setTimeout(() => setActionNotice(null), 3500);
        setReviewModalSub(null);
        setReviewerNoteInput('');
      }
    } finally {
      setIsReviewing(false);
    }
  };

  // Filtered lists
  const filteredRegistrations = registrations.filter(
    (r) =>
      r.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.phone.includes(searchTerm)
  );

  const filteredArticles = articles.filter((a) => {
    const matchesFilter = articleFilter === 'all' || a.status === articleFilter;
    const matchesSearch =
      a.title.toLowerCase().includes(articleSearch.toLowerCase()) ||
      a.category.toLowerCase().includes(articleSearch.toLowerCase()) ||
      a.slug.toLowerCase().includes(articleSearch.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const pendingSubmissionsCount = submissions.filter((s) => s.status === 'pending_review').length;

  return (
    <div className="min-h-screen bg-[#FAF9F6] text-stone-900 pb-20">
      {/* Top Bar */}
      <header className="bg-[#193B2B] text-white border-b border-emerald-950 sticky top-0 z-30 shadow-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onNavigateHome}
              className="p-1.5 rounded-lg text-emerald-200 hover:text-white hover:bg-emerald-900/60 transition-colors cursor-pointer"
              title="Return to public website"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-lg tracking-tight">The Reset</span>
              <span className="text-[10px] font-semibold tracking-wider uppercase bg-[#A3E635] text-[#193B2B] px-2 py-0.5 rounded font-mono">
                Admin CMS
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline-block text-xs text-emerald-200/80 font-mono">
              {currentAdminEmail}
            </span>
            <button
              onClick={handleLogout}
              className="px-3 py-1.5 bg-emerald-900/60 hover:bg-emerald-800 text-xs font-semibold rounded-lg text-emerald-100 hover:text-white transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Log Out</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-1 overflow-x-auto text-xs font-semibold border-t border-emerald-900/50">
          <button
            onClick={() => setActiveTab('overview')}
            className={`py-3 px-4 border-b-2 transition-all whitespace-nowrap cursor-pointer ${
              activeTab === 'overview'
                ? 'border-[#A3E635] text-white font-bold'
                : 'border-transparent text-emerald-200/70 hover:text-white'
            }`}
          >
            Overview &amp; Registrations
          </button>
          <button
            onClick={() => setActiveTab('articles')}
            className={`py-3 px-4 border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'articles'
                ? 'border-[#A3E635] text-white font-bold'
                : 'border-transparent text-emerald-200/70 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Editorial CMS ({articles.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('submissions')}
            className={`py-3 px-4 border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'submissions'
                ? 'border-[#A3E635] text-white font-bold'
                : 'border-transparent text-emerald-200/70 hover:text-white'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Submissions Queue</span>
            {pendingSubmissionsCount > 0 && (
              <span className="ml-1 bg-[#A3E635] text-[#193B2B] text-[10px] font-bold px-1.5 py-0.2 rounded-full font-mono">
                {pendingSubmissionsCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('communities')}
            className={`py-3 px-4 border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'communities'
                ? 'border-[#A3E635] text-white font-bold'
                : 'border-transparent text-emerald-200/70 hover:text-white'
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            <span>Circles &amp; Groups ({communities.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('audit_logs')}
            className={`py-3 px-4 border-b-2 transition-all whitespace-nowrap flex items-center gap-1.5 cursor-pointer ${
              activeTab === 'audit_logs'
                ? 'border-[#A3E635] text-white font-bold'
                : 'border-transparent text-emerald-200/70 hover:text-white'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Security &amp; Audit Logs</span>
          </button>
        </div>
      </header>

      {/* Global Action Notification Toast */}
      {actionNotice && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-4">
          <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl text-xs font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionNotice}</span>
          </div>
        </div>
      )}

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        {/* ========================================================= */}
        {/* TAB 1: OVERVIEW & REGISTRATIONS                           */}
        {/* ========================================================= */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* KPI Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                  Total Registrations
                </span>
                <p className="font-display text-3xl font-bold text-stone-900 tabular-nums">
                  {metrics?.totalRegistrations ?? 0}
                </p>
                <span className="text-xs text-stone-500 mt-1 block">Paid Participant Entries</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                  Estimated Revenue
                </span>
                <p className="font-display text-3xl font-bold text-[#193B2B] tabular-nums">
                  KSh {metrics?.estimatedRevenue?.toLocaleString() ?? 0}
                </p>
                <span className="text-xs text-stone-500 mt-1 block">Based on KSh 1,000 / spot</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                  Conversion Rate
                </span>
                <p className="font-display text-3xl font-bold text-stone-900 tabular-nums">
                  {metrics?.conversionRate ?? 0}%
                </p>
                <span className="text-xs text-stone-500 mt-1 block">{metrics?.totalViews ?? 0} total visitors</span>
              </div>
              <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
                <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                  Active Content
                </span>
                <p className="font-display text-3xl font-bold text-stone-900 tabular-nums">
                  {articles.filter((a) => a.status === 'published').length}
                </p>
                <span className="text-xs text-stone-500 mt-1 block">Published Insights Articles</span>
              </div>
            </div>

            {/* Registration Table Container */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-display text-lg font-bold text-stone-900">
                    Participant Registrations
                  </h3>
                  <p className="text-xs text-stone-500">
                    Showing {filteredRegistrations.length} of {registrations.length} total participants
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                    <input
                      type="text"
                      placeholder="Search name, email, phone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-stone-300 w-48 sm:w-64 focus:outline-none focus:border-[#193B2B]"
                    />
                  </div>
                  <button
                    onClick={handleExportCsv}
                    className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Export CSV</span>
                  </button>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto border border-stone-200 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#FAF9F6] text-stone-600 font-semibold uppercase tracking-wider text-[10px] border-b border-stone-200">
                    <tr>
                      <th className="py-3 px-4">Participant</th>
                      <th className="py-3 px-4">Email</th>
                      <th className="py-3 px-4">WhatsApp / Phone</th>
                      <th className="py-3 px-4">Registration Date</th>
                      <th className="py-3 px-4 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-stone-100">
                    {filteredRegistrations.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-stone-400">
                          No registrations found matching your query.
                        </td>
                      </tr>
                    ) : (
                      filteredRegistrations.map((reg) => (
                        <tr key={reg.id} className="hover:bg-stone-50/70 transition-colors">
                          <td className="py-3 px-4 font-semibold text-stone-900">{reg.name}</td>
                          <td className="py-3 px-4 text-stone-600 font-mono text-[11px]">{reg.email}</td>
                          <td className="py-3 px-4 text-stone-600 font-mono text-[11px]">{reg.phone || '—'}</td>
                          <td className="py-3 px-4 text-stone-500 font-mono text-[11px]">
                            {new Date(reg.createdAt).toLocaleDateString('en-GB', {
                              day: '2-digit',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </td>
                          <td className="py-3 px-4 text-center">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              <span>Confirmed</span>
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Email Test Card */}
            <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-xs">
              <h3 className="font-display text-base font-bold text-stone-900 mb-1">
                SMTP Dispatch Diagnostics
              </h3>
              <p className="text-xs text-stone-500 mb-4">
                Test outbound email delivery directly through the server&apos;s configured Gmail SMTP credentials.
              </p>
              <form onSubmit={handleSendTestEmail} className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  required
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  placeholder="recipient@example.com"
                  className="px-4 py-2 text-xs rounded-lg border border-stone-300 flex-1 focus:outline-none focus:border-[#193B2B]"
                />
                <button
                  type="submit"
                  disabled={isSendingTest}
                  className="px-5 py-2 bg-[#193B2B] text-white text-xs font-semibold rounded-lg hover:bg-[#13241C] transition-colors flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
                >
                  {isSendingTest ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5 text-[#A3E635]" />}
                  <span>Dispatch Test Email</span>
                </button>
              </form>
              {testResult && (
                <p className={`text-xs mt-3 ${testResult.success ? 'text-emerald-700' : 'text-rose-700'}`}>
                  {testResult.msg}
                </p>
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 2: EDITORIAL CMS (ARTICLES)                           */}
        {/* ========================================================= */}
        {activeTab === 'articles' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <div>
                <h3 className="font-display text-xl font-bold text-stone-900">
                  Editorial Articles Management
                </h3>
                <p className="text-xs text-stone-500">
                  Draft, edit, preview, and publish curated guides directly to The Reset public Insights section.
                </p>
              </div>
              <button
                onClick={() => {
                  setEditingArticle(null);
                  setIsEditorOpen(true);
                }}
                className="px-4 py-2.5 bg-[#193B2B] hover:bg-[#13241C] text-white text-xs font-bold uppercase tracking-wider rounded-xl shadow-xs flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4 text-[#A3E635]" />
                <span>Compose New Article</span>
              </button>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-1 bg-stone-200/80 p-1 rounded-xl text-xs font-semibold w-full sm:w-auto">
                <button
                  onClick={() => setArticleFilter('all')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    articleFilter === 'all' ? 'bg-white text-stone-900 shadow-2xs font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  All ({articles.length})
                </button>
                <button
                  onClick={() => setArticleFilter('published')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    articleFilter === 'published' ? 'bg-white text-stone-900 shadow-2xs font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Published ({articles.filter((a) => a.status === 'published').length})
                </button>
                <button
                  onClick={() => setArticleFilter('draft')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    articleFilter === 'draft' ? 'bg-white text-stone-900 shadow-2xs font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Drafts ({articles.filter((a) => a.status === 'draft').length})
                </button>
                <button
                  onClick={() => setArticleFilter('archived')}
                  className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                    articleFilter === 'archived' ? 'bg-white text-stone-900 shadow-2xs font-bold' : 'text-stone-600 hover:text-stone-900'
                  }`}
                >
                  Archived ({articles.filter((a) => a.status === 'archived').length})
                </button>
              </div>

              <div className="relative w-full sm:w-72">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search articles by title or category..."
                  value={articleSearch}
                  onChange={(e) => setArticleSearch(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-stone-300 bg-white focus:outline-none focus:border-[#193B2B]"
                />
              </div>
            </div>

            {/* Articles Table */}
            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] text-stone-600 font-semibold uppercase tracking-wider text-[10px] border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">Title &amp; Excerpt</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Read Time</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Updated</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {filteredArticles.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-10 text-center text-stone-400">
                        No articles match the current filter.
                      </td>
                    </tr>
                  ) : (
                    filteredArticles.map((art) => (
                      <tr key={art.id} className="hover:bg-stone-50/70 transition-colors">
                        <td className="py-3.5 px-4 max-w-sm">
                          <p className="font-bold text-stone-900 text-sm">{art.title}</p>
                          <p className="text-stone-500 text-[11px] truncate mt-0.5">{art.summary}</p>
                          <p className="font-mono text-[10px] text-stone-400 mt-1">/insights/{art.slug}</p>
                        </td>
                        <td className="py-3.5 px-4 text-stone-600 font-medium">
                          {art.category}
                        </td>
                        <td className="py-3.5 px-4 text-stone-500 tabular-nums">
                          {art.readingTimeMinutes} min
                        </td>
                        <td className="py-3.5 px-4">
                          <span
                            className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider ${
                              art.status === 'published'
                                ? 'bg-emerald-100 text-emerald-800'
                                : art.status === 'draft'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-stone-100 text-stone-600'
                            }`}
                          >
                            {art.status}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 text-stone-500 font-mono text-[11px]">
                          {art.updatedDate || art.publishedDate}
                        </td>
                        <td className="py-3.5 px-4 text-right space-x-1 whitespace-nowrap">
                          <button
                            onClick={() => {
                              setEditingArticle(art);
                              setIsEditorOpen(true);
                            }}
                            className="p-1.5 text-stone-600 hover:text-[#193B2B] hover:bg-stone-100 rounded-md transition-colors cursor-pointer"
                            title="Edit article"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleToggleArticlePublish(art)}
                            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
                              art.status === 'published'
                                ? 'text-amber-600 hover:bg-amber-50'
                                : 'text-emerald-700 hover:bg-emerald-50'
                            }`}
                            title={art.status === 'published' ? 'Unpublish to draft' : 'Publish to live site'}
                          >
                            {art.status === 'published' ? <Archive className="w-3.5 h-3.5" /> : <Check className="w-3.5 h-3.5" />}
                          </button>
                          <button
                            onClick={() => handleDeleteArticleDirect(art.id)}
                            className="p-1.5 text-stone-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors cursor-pointer"
                            title="Delete article"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 3: SUBMISSIONS QUEUE (MODERATION)                     */}
        {/* ========================================================= */}
        {activeTab === 'submissions' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <h3 className="font-display text-xl font-bold text-stone-900">
                Member Article Submissions Queue
              </h3>
              <p className="text-xs text-stone-500">
                Review, approve, request revisions, or decline member contributions. Approved articles automatically publish to The Reset Insights.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4">
              {submissions.length === 0 ? (
                <div className="bg-white p-12 text-center rounded-2xl border border-stone-200">
                  <MessageSquare className="w-10 h-10 text-stone-300 mx-auto mb-2" />
                  <p className="text-sm font-semibold text-stone-700">No member submissions currently in queue</p>
                  <p className="text-xs text-stone-500 mt-1">
                    When participants submit articles through My Reset, they will appear here for editorial review.
                  </p>
                </div>
              ) : (
                submissions.map((sub) => (
                  <div
                    key={sub.id}
                    className="bg-white p-6 rounded-2xl border border-stone-200 shadow-xs hover:border-stone-300 transition-all space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-100 pb-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-stone-500 mb-1">
                          <span className="font-semibold text-[#193B2B]">{sub.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>Submitted by <strong>{sub.authorName}</strong> ({sub.authorEmail})</span>
                          <span aria-hidden="true">·</span>
                          <span className="font-mono text-[11px]">
                            {new Date(sub.createdAt).toLocaleDateString('en-GB')}
                          </span>
                        </div>
                        <h4 className="font-display text-lg font-bold text-stone-900">{sub.title}</h4>
                      </div>
                      <span
                        className={`inline-block px-2.5 py-1 rounded text-[11px] font-semibold uppercase tracking-wider shrink-0 ${
                          sub.status === 'approved'
                            ? 'bg-emerald-100 text-emerald-800'
                            : sub.status === 'changes_requested'
                            ? 'bg-amber-100 text-amber-800'
                            : sub.status === 'rejected'
                            ? 'bg-rose-100 text-rose-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {sub.status.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-stone-600 leading-relaxed font-serif italic">
                      &ldquo;{sub.summary}&rdquo;
                    </p>

                    {/* Preview Content Snip */}
                    <div className="p-4 bg-stone-50 rounded-xl text-xs text-stone-700 max-h-40 overflow-y-auto leading-relaxed border border-stone-200/60 font-mono">
                      {sub.content}
                    </div>

                    {sub.reviewerNotes && (
                      <div className="p-3 bg-amber-50/70 rounded-lg text-xs text-amber-900 border border-amber-200/60">
                        <span className="font-bold">Editor Notes: </span>
                        <span>{sub.reviewerNotes}</span>
                      </div>
                    )}

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => {
                          setReviewModalSub(sub);
                          setReviewerNoteInput(sub.reviewerNotes || '');
                        }}
                        className="px-4 py-2 bg-[#193B2B] text-white text-xs font-semibold rounded-lg hover:bg-[#13241C] transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-[#A3E635]" />
                        <span>Review &amp; Moderate</span>
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 4: CIRCLES & GROUPS OVERSIGHT                         */}
        {/* ========================================================= */}
        {activeTab === 'communities' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <h3 className="font-display text-xl font-bold text-stone-900">
                Community Circles &amp; Groups Oversight
              </h3>
              <p className="text-xs text-stone-500">
                Oversee curated and user-proposed accountability circles, manage guidelines, and monitor memberships.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {communities.map((comm) => (
                <div
                  key={comm.id}
                  className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs text-stone-500">
                      <span className="font-semibold text-[#193B2B]">{comm.category}</span>
                      <span className="font-mono text-[11px]">{comm.memberCount} members</span>
                    </div>
                    <h4 className="font-display text-base font-bold text-stone-900">{comm.name}</h4>
                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">{comm.description}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {(comm.focusTags || []).map((t) => (
                        <span key={t} className="text-[10px] bg-stone-100 text-stone-600 px-2 py-0.5 rounded font-medium">
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-100 flex items-center justify-between text-xs">
                    <span className="text-stone-400 capitalize text-[11px]">Visibility: {comm.visibility || 'open'}</span>
                    <button
                      onClick={() => setEditingCommunity(comm)}
                      className="px-3 py-1.5 bg-stone-100 hover:bg-stone-200 text-stone-800 font-semibold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Manage Circle</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ========================================================= */}
        {/* TAB 5: SECURITY & AUDIT LOGS                              */}
        {/* ========================================================= */}
        {activeTab === 'audit_logs' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-stone-200 shadow-xs">
              <h3 className="font-display text-xl font-bold text-stone-900">
                Administrative Audit Log
              </h3>
              <p className="text-xs text-stone-500">
                Immutable record of administrative actions, content releases, and circle mutations. Access tokens and credentials are never logged.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-stone-200 overflow-hidden shadow-xs">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#FAF9F6] text-stone-600 font-semibold uppercase tracking-wider text-[10px] border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">Timestamp</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Actor</th>
                    <th className="py-3 px-4">Target ID</th>
                    <th className="py-3 px-4">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {auditLogs.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-stone-400">
                        No audit logs recorded yet.
                      </td>
                    </tr>
                  ) : (
                    auditLogs.map((log) => (
                      <tr key={log.id} className="hover:bg-stone-50/70 transition-colors">
                        <td className="py-3 px-4 font-mono text-[11px] text-stone-500 whitespace-nowrap">
                          {new Date(log.timestamp).toLocaleString()}
                        </td>
                        <td className="py-3 px-4 font-bold text-stone-900 font-mono text-[11px]">
                          {log.action}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-stone-600">
                          {log.actorEmail}
                        </td>
                        <td className="py-3 px-4 font-mono text-[11px] text-stone-500">
                          {log.targetId}
                        </td>
                        <td className="py-3 px-4 text-stone-700 max-w-md truncate">
                          {log.details}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Article Editor Modal */}
      {isEditorOpen && (
        <ArticleEditorModal
          article={editingArticle}
          actorEmail={currentAdminEmail}
          onClose={() => {
            setIsEditorOpen(false);
            setEditingArticle(null);
          }}
          onSaved={(saved) => {
            setArticles((prev) => {
              const exists = prev.some((a) => a.id === saved.id);
              return exists ? prev.map((a) => (a.id === saved.id ? saved : a)) : [saved, ...prev];
            });
            setActionNotice(`Saved article "${saved.title}".`);
            setTimeout(() => setActionNotice(null), 3000);
          }}
          onDeleted={(id) => {
            setArticles((prev) => prev.filter((a) => a.id !== id));
          }}
        />
      )}

      {/* Circle Manager Modal */}
      {editingCommunity && (
        <ManageCommunityModal
          community={editingCommunity}
          userId="admin_override"
          onClose={() => setEditingCommunity(null)}
          onUpdated={(updated) => {
            setCommunities((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
            setActionNotice(`Updated circle "${updated.name}".`);
            setTimeout(() => setActionNotice(null), 3000);
          }}
          onArchived={(id) => {
            setCommunities((prev) => prev.filter((c) => c.id !== id));
          }}
        />
      )}

      {/* Submissions Review Decision Modal */}
      {reviewModalSub && (
        <div className="fixed inset-0 z-50 bg-stone-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-stone-200 p-6 shadow-2xl w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3">
              <h3 className="font-display text-lg font-bold text-stone-900">
                Moderate Article Submission
              </h3>
              <button
                onClick={() => setReviewModalSub(null)}
                className="p-1.5 text-stone-400 hover:text-stone-700 rounded-lg cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div>
              <p className="text-xs text-stone-500">Reviewing Article:</p>
              <p className="font-bold text-stone-900 text-sm mt-0.5">{reviewModalSub.title}</p>
              <p className="text-xs text-stone-600 mt-1">Author: {reviewModalSub.authorName} ({reviewModalSub.authorEmail})</p>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-stone-700 mb-1">
                Editorial Reviewer Feedback Note (Visible to Author)
              </label>
              <textarea
                rows={4}
                value={reviewerNoteInput}
                onChange={(e) => setReviewerNoteInput(e.target.value)}
                placeholder="Constructive feedback or changes requested before publishing..."
                className="w-full p-3 rounded-lg border border-stone-300 text-xs focus:outline-none focus:border-[#193B2B]"
              />
            </div>

            <div className="pt-2 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleReviewDecision('rejected')}
                disabled={isReviewing}
                className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Decline
              </button>
              <button
                type="button"
                onClick={() => handleReviewDecision('changes_requested')}
                disabled={isReviewing}
                className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Request Changes
              </button>
              <button
                type="button"
                onClick={() => handleReviewDecision('approved')}
                disabled={isReviewing}
                className="px-4 py-1.5 bg-[#193B2B] hover:bg-[#13241C] text-white text-xs font-bold tracking-wider uppercase rounded-lg cursor-pointer flex items-center gap-1.5"
              >
                <Check className="w-3.5 h-3.5 text-[#A3E635]" />
                <span>Approve &amp; Publish</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
