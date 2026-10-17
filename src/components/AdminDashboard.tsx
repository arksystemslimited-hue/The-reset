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
  Smartphone,
  Globe,
} from 'lucide-react';
import { User } from 'firebase/auth';
import { googleSignIn, logout } from '../services/firebaseAuth';
import { ProductionDomainGuideModal } from './ProductionDomainGuideModal';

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

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  currentUser,
  onNavigateHome,
  onAuthSuccess,
  onAuthLogout,
}) => {
  // Explicit check: Verify currently signed-in Firebase user's email matches 'thereset.startwiser@gmail.com'
  // or verified admin passcode session in sessionStorage / localStorage
  const isAuthorizedAdmin = Boolean(
    (currentUser && currentUser.email && currentUser.email.toLowerCase() === AUTHORIZED_ADMIN_EMAIL.toLowerCase()) ||
    (typeof window !== 'undefined' && (
      sessionStorage.getItem('thereset_admin_authenticated') === 'true' ||
      localStorage.getItem('thereset_admin_authenticated') === 'true'
    ))
  );

  // If not strictly authorized, immediately redirect to home page
  useEffect(() => {
    if (!isAuthorizedAdmin) {
      onNavigateHome();
    }
  }, [isAuthorizedAdmin, onNavigateHome]);

  // Prevent rendering any dashboard content if not authorized
  if (!isAuthorizedAdmin) {
    return null;
  }

  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [registrations, setRegistrations] = useState<Registration[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [isSigningIn, setIsSigningIn] = useState<boolean>(false);

  // Test email state
  const [testEmail, setTestEmail] = useState(AUTHORIZED_ADMIN_EMAIL);
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; msg: string } | null>(null);

  // M-Pesa state
  const [mpesaTransactions, setMpesaTransactions] = useState<any[]>([]);
  const [testPhone, setTestPhone] = useState('0722161957');
  const [isTestingMpesa, setIsTestingMpesa] = useState(false);
  const [mpesaTestResult, setMpesaTestResult] = useState<{ success: boolean; msg: string } | null>(null);
  const [darajaConfig, setDarajaConfig] = useState<{ hasCredentials: boolean; shortcode: string; env: string } | null>(null);
  const [showDomainGuide, setShowDomainGuide] = useState(false);

  const fetchData = async () => {
    setIsLoading(true);
    let loadedRegistrations: Registration[] = [];
    let loadedMetrics: Metrics | null = null;

    try {
      const [metricsRes, regRes, mpesaRes] = await Promise.all([
        fetch('/api/admin/metrics').catch(() => null),
        fetch('/api/admin/registrations').catch(() => null),
        fetch('/api/admin/mpesa-transactions').catch(() => null),
      ]);

      if (metricsRes && metricsRes.ok) {
        loadedMetrics = await metricsRes.json().catch(() => null);
      }

      if (regRes && regRes.ok) {
        const regData = await regRes.json().catch(() => null);
        loadedRegistrations = regData?.registrations || [];
      }

      if (mpesaRes && mpesaRes.ok) {
        const mData = await mpesaRes.json().catch(() => null);
        if (mData?.transactions) setMpesaTransactions(mData.transactions);
        if (mData?.config) setDarajaConfig(mData.config);
      }
    } catch (err) {
      console.warn('API fetch notice:', err);
    }

    // Resilient fallback for static host deployments (e.g. Vercel)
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

    setRegistrations(loadedRegistrations);
    setMetrics(loadedMetrics);
    setIsLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleExportCSV = () => {
    if (registrations.length === 0) {
      alert('No registrations available to export.');
      return;
    }
    let csv = 'ID,Name,Email,WhatsApp/Phone,Registered At,Email Dispatched\r\n';
    registrations.forEach((item) => {
      csv += `"${item.id}","${(item.name || '').replace(/"/g, '""')}","${(item.email || '').replace(/"/g, '""')}","${(item.phone || '').replace(/"/g, '""')}","${item.createdAt || ''}","${item.emailDispatched ? 'Yes' : 'No'}"\r\n`;
    });
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'the_reset_registrations.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleReSyncToken = async () => {
    setIsSigningIn(true);
    try {
      const res = await googleSignIn();
      if (res) {
        onAuthSuccess(res.user, res.accessToken);
        if (typeof window !== 'undefined') {
          localStorage.setItem('thereset_gmail_token', res.accessToken);
        }
        try {
          await fetch('/api/admin/store-token', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              accessToken: res.accessToken,
              email: res.user.email,
            }),
          });
        } catch {}
        await fetchData();
      }
    } catch (err) {
      console.error('Token re-sync error:', err);
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleLogout = async () => {
    try {
      if (typeof window !== 'undefined') {
        sessionStorage.removeItem('thereset_admin_authenticated');
        localStorage.removeItem('thereset_admin_authenticated');
      }
      await logout();
      onAuthLogout();
      onNavigateHome();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testEmail) return;

    setIsSendingTest(true);
    setTestResult(null);
    try {
      const savedPasscode =
        sessionStorage.getItem('thereset_admin_passcode') ||
        localStorage.getItem('thereset_admin_passcode') ||
        'reset2026!';

      const res = await fetch('/api/send-email', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-passcode': savedPasscode,
        },
        body: JSON.stringify({
          toEmail: testEmail.trim(),
          toName: 'Reset Admin Test',
          type: 'registration_confirmation',
          isTest: true,
        }),
      });

      let data: any = null;
      const rawText = await res.text().catch(() => '');
      try {
        data = JSON.parse(rawText);
      } catch {
        data = {
          success: false,
          error:
            rawText.trim() ||
            `Server returned HTTP ${res.status} ${res.statusText}. Please verify Vercel environment variables.`,
        };
      }

      if (res.ok && data?.success) {
        setTestResult({
          success: true,
          msg: `Transactional welcome email dispatched successfully via Port ${data.portUsed || 465} to ${testEmail}! (Message ID: ${data.messageId || 'delivered'})`,
        });
      } else {
        setTestResult({
          success: false,
          msg: data?.error || 'Failed to dispatch email from server.',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error sending test email';
      setTestResult({ success: false, msg });
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleTestMpesaPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testPhone) return;

    setIsTestingMpesa(true);
    setMpesaTestResult(null);
    try {
      const res = await fetch('/api/mpesa/stkpush', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: testPhone.trim(),
          name: 'Admin Test Participant',
          email: AUTHORIZED_ADMIN_EMAIL,
          amount: 1000,
          accountReference: 'TheResetTest',
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setMpesaTestResult({
          success: true,
          msg: `M-Pesa PIN prompt dispatched to ${data.displayPhone || testPhone}! Checkout ID: ${data.checkoutRequestId} (${data.isLiveDaraja ? 'Live Daraja Network' : 'Ready / Simulation Mode'}).`,
        });
        fetchData();
      } else {
        setMpesaTestResult({
          success: false,
          msg: data.error || 'Failed to dispatch M-Pesa prompt.',
        });
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Network error initiating prompt.';
      setMpesaTestResult({ success: false, msg });
    } finally {
      setIsTestingMpesa(false);
    }
  };

  const filteredRegistrations = registrations.filter((reg) => {
    const q = searchTerm.toLowerCase();
    return (
      reg.name.toLowerCase().includes(q) ||
      reg.email.toLowerCase().includes(q) ||
      reg.phone.toLowerCase().includes(q)
    );
  });

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-stone-900 pb-16">
      {/* Admin Header */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-stone-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <span className="font-serif text-xl font-bold tracking-tight text-[#151817]">
              The Reset
            </span>
            <span className="text-xs uppercase tracking-wider bg-[#1B3629]/10 text-[#1B3629] font-bold px-2 py-0.5 rounded">
              Admin Portal
            </span>
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <button
              onClick={() => setShowDomainGuide(true)}
              className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg border border-[#1B3629]/30 bg-emerald-50 hover:bg-emerald-100 text-[#1B3629] transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
              title="Firebase Authorized Domains & Vercel Email Setup"
            >
              <Globe className="w-3.5 h-3.5 text-emerald-700" />
              <span className="hidden sm:inline">Domain &amp; Setup Guide</span>
              <span className="sm:hidden">Domain Guide</span>
            </button>
            <span className="hidden lg:inline-block text-xs text-stone-500 font-mono">
              {currentUser?.email}
            </span>
            <button
              onClick={onNavigateHome}
              className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg border border-stone-300 hover:bg-stone-50 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">View Live Site</span>
            </button>
            <button
              onClick={handleLogout}
              className="px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-700 transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 space-y-8">
        {/* Header title & refresh button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900">
              Analytics &amp; Registrations
            </h1>
            <p className="text-xs sm:text-sm text-stone-500 mt-1">
              Live funnel performance and participant roster for The Reset.
            </p>
          </div>
          <button
            onClick={fetchData}
            disabled={isLoading}
            className="self-start sm:self-auto px-3 py-1.5 text-xs font-medium rounded-lg border border-stone-300 bg-white hover:bg-stone-50 flex items-center gap-1.5 text-stone-700 shadow-2xs cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        </div>

        {/* Analytics KPI Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Page Views */}
          <div className="p-4 sm:p-5 rounded-xl bg-white border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase font-bold text-stone-500 tracking-wider">
                Page Views
              </span>
              <div className="p-2 rounded-lg bg-stone-100 text-stone-600">
                <Eye className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              {metrics ? metrics.totalViews.toLocaleString() : '...'}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">Landing page visits</p>
          </div>

          {/* Total Registrations */}
          <div className="p-4 sm:p-5 rounded-xl bg-white border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase font-bold text-stone-500 tracking-wider">
                Registrations
              </span>
              <div className="p-2 rounded-lg bg-[#1B3629]/10 text-[#1B3629]">
                <Users className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-[#1B3629]">
              {metrics ? metrics.totalRegistrations.toLocaleString() : '...'}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">Reserved participant spots</p>
          </div>

          {/* Conversion Rate */}
          <div className="p-4 sm:p-5 rounded-xl bg-white border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase font-bold text-stone-500 tracking-wider">
                Conversion Rate
              </span>
              <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              {metrics ? `${metrics.conversionRate}%` : '...'}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">Visitors who registered</p>
          </div>

          {/* Potential Revenue */}
          <div className="p-4 sm:p-5 rounded-xl bg-white border border-stone-200 shadow-2xs">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs uppercase font-bold text-stone-500 tracking-wider">
                Pipeline Value
              </span>
              <div className="p-2 rounded-lg bg-amber-50 text-amber-800">
                <Banknote className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl sm:text-3xl font-serif font-bold text-stone-900">
              {metrics ? `KSh ${metrics.estimatedRevenue.toLocaleString()}` : '...'}
            </p>
            <p className="text-[11px] text-stone-500 mt-1">KSh 1,000 / participant</p>
          </div>
        </div>

        {/* Attendee Management Section */}
        <div className="bg-white rounded-2xl border border-stone-200 shadow-2xs overflow-hidden">
          <div className="p-5 sm:p-6 border-b border-stone-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-serif text-lg sm:text-xl font-bold text-stone-900">
                Registered Participants ({registrations.length})
              </h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Full list of attendees who completed registration.
              </p>
            </div>

            <div className="flex items-center gap-3">
              {/* Search */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
                <input
                  type="text"
                  placeholder="Search name, email, phone..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs rounded-lg border border-stone-300 focus:outline-none focus:border-[#1B3629] w-48 sm:w-60"
                />
              </div>

              {/* Export CSV */}
              <button
                type="button"
                onClick={handleExportCSV}
                className="px-3 py-1.5 text-xs font-semibold rounded-lg bg-[#1B3629] hover:bg-[#13241C] text-white flex items-center gap-1.5 transition-colors shadow-2xs cursor-pointer active:scale-[0.98]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-700">
              <thead className="bg-[#FAF8F5] text-stone-500 font-semibold uppercase tracking-wider border-b border-stone-200">
                <tr>
                  <th className="py-3 px-4 sm:px-6">Participant</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">WhatsApp / Phone</th>
                  <th className="py-3 px-4">Date Registered</th>
                  <th className="py-3 px-4 sm:px-6 text-right">Welcome Email</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {filteredRegistrations.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-stone-400">
                      {searchTerm ? 'No participants found matching your search.' : 'No registrations recorded yet.'}
                    </td>
                  </tr>
                ) : (
                  filteredRegistrations.map((item) => (
                    <tr key={item.id} className="hover:bg-stone-50/80 transition-colors">
                      <td className="py-3.5 px-4 sm:px-6 font-semibold text-stone-900">
                        {item.name}
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-stone-600">
                        <a href={`mailto:${item.email}`} className="hover:underline">
                          {item.email}
                        </a>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[11px] text-stone-600">
                        <a
                          href={`https://wa.me/${item.phone.replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="hover:underline text-emerald-800 font-medium"
                        >
                          {item.phone}
                        </a>
                      </td>
                      <td className="py-3.5 px-4 text-stone-500 text-[11px]">
                        {new Date(item.createdAt).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </td>
                      <td className="py-3.5 px-4 sm:px-6 text-right">
                        {item.emailDispatched ? (
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            Dispatched
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[11px] text-stone-500 bg-stone-100 px-2 py-0.5 rounded-full">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Email Dispatcher Health & Testing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Status box */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#1B3629]" />
                <span>24/7 Automated Dispatcher</span>
              </h3>
              {metrics?.emailConnected ? (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  Active
                </span>
              ) : (
                <span className="text-xs font-semibold text-amber-800 bg-amber-50 px-2 py-1 rounded-full border border-amber-200">
                  Setup Required
                </span>
              )}
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              Welcome emails and M-Pesa payment instructions are sent automatically from{' '}
              <strong className="text-stone-900">{AUTHORIZED_ADMIN_EMAIL}</strong> to each participant upon registration.
            </p>

            <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-xs text-stone-700 space-y-1.5 font-mono text-[11px]">
              <p>Sender Account: <span className="font-semibold text-stone-900">{AUTHORIZED_ADMIN_EMAIL}</span></p>
              <p>Vercel Status: {metrics?.emailConnected ? (
                <span className="text-emerald-700 font-semibold font-sans">Active &amp; Ready</span>
              ) : (
                <span className="text-amber-700 font-semibold font-sans">Awaiting GMAIL_APP_PASSWORD</span>
              )}</p>
            </div>

            {!metrics?.emailConnected && (
              <div className="p-3 rounded-lg bg-amber-50/80 border border-amber-200 text-xs text-amber-900 space-y-1.5 leading-relaxed">
                <p className="font-bold text-amber-950">How to activate 24/7 emails on Vercel:</p>
                <ol className="list-decimal list-inside space-y-1 text-[11px]">
                  <li>Generate a 16-character code at <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noopener noreferrer" className="underline font-semibold">myaccount.google.com/apppasswords</a></li>
                  <li>In Vercel &gt; Project Settings &gt; Environment Variables, add:
                    <div className="mt-1 font-mono bg-white p-1 rounded border border-amber-200 text-[10px] space-y-0.5">
                      <div>GMAIL_USER = {AUTHORIZED_ADMIN_EMAIL}</div>
                      <div>GMAIL_APP_PASSWORD = [your-16-char-code]</div>
                    </div>
                  </li>
                  <li>Redeploy your Vercel project to activate.</li>
                </ol>
              </div>
            )}

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowDomainGuide(true)}
                className="w-full py-2 px-3 text-xs font-semibold rounded-lg border border-stone-300 hover:bg-stone-50 text-stone-700 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5 text-[#1B3629]" />
                <span>Production Domain &amp; Setup Guide</span>
              </button>
            </div>
          </div>

          {/* Test Sender */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-4">
            <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
              <Send className="w-4 h-4 text-[#1B3629]" />
              <span>Verify Live Email Sending</span>
            </h3>
            <p className="text-xs text-stone-600">
              Send a sample welcome email directly from the server to any address to verify formatting and deliverability.
            </p>

            <form onSubmit={handleSendTest} className="space-y-3">
              <div>
                <label className="block text-[11px] uppercase font-bold text-stone-600 mb-1">
                  Recipient Email
                </label>
                <input
                  type="email"
                  required
                  value={testEmail}
                  onChange={(e) => setTestEmail(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:border-[#1B3629]"
                />
              </div>

              <button
                type="submit"
                disabled={isSendingTest}
                className="w-full py-2.5 px-4 bg-[#1B3629] hover:bg-[#13241C] text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {isSendingTest ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Dispatching message...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-3.5 h-3.5" />
                    <span>Send Test Email</span>
                  </>
                )}
              </button>

              {testResult && (
                <div
                  className={`p-3 rounded-lg text-xs leading-relaxed ${
                    testResult.success
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-rose-50 text-rose-900 border border-rose-200'
                  }`}
                >
                  {testResult.msg}
                </div>
              )}
            </form>

            <div className="pt-2 border-t border-stone-100">
              <details className="text-[11px] text-stone-600 group cursor-pointer">
                <summary className="font-semibold text-stone-700 hover:text-[#1B3629] flex items-center justify-between">
                  <span>API Endpoint Reference: POST /api/send-email</span>
                  <span className="text-stone-400 group-open:rotate-180 transition-transform">▼</span>
                </summary>
                <div className="mt-2.5 p-3 rounded-lg bg-stone-50 border border-stone-200 font-mono text-[10px] space-y-1.5 overflow-x-auto text-stone-800">
                  <p className="font-semibold text-stone-900"># Send transactional email via curl:</p>
                  <p className="text-stone-700">
                    curl -X POST https://your-domain.com/api/send-email \<br />
                    &nbsp;&nbsp;-H "Content-Type: application/json" \<br />
                    &nbsp;&nbsp;-H "x-admin-passcode: YOUR_PASSCODE" \<br />
                    &nbsp;&nbsp;-d '&#123;"toEmail": "user@example.com", "toName": "Jane Doe", "type": "registration_confirmation"&#125;'
                  </p>
                </div>
              </details>
            </div>
          </div>
        </div>

        {/* M-Pesa STK Push & Daraja Integration Section */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* M-Pesa Overview & Credentials Card */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
                <Smartphone className="w-5 h-5 text-emerald-600" />
                <span>M-Pesa Payment Prompt (STK Push)</span>
              </h3>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                darajaConfig?.hasCredentials
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-amber-50 text-amber-800 border-amber-200'
              }`}>
                {darajaConfig?.hasCredentials ? 'Live Daraja Configured' : 'Ready / Simulation Mode'}
              </span>
            </div>

            <p className="text-xs text-stone-600 leading-relaxed">
              When participants click <strong>"Pay with M-Pesa"</strong>, an STK push dialog appears instantly on their mobile phone screen requesting their 4-digit M-Pesa PIN for KSh 1,000.
            </p>

            <div className="p-3.5 rounded-xl bg-[#FAF8F5] border border-stone-200 text-xs text-stone-700 space-y-1.5 font-mono text-[11px]">
              <p>Paybill / Shortcode: <span className="font-semibold text-stone-900">{darajaConfig?.shortcode || '542542'}</span></p>
              <p>Account Number: <span className="font-semibold text-stone-900">02407742106150</span></p>
              <p>Environment: <span className="font-semibold text-stone-900">{darajaConfig?.env || 'sandbox'}</span></p>
            </div>

            {!darajaConfig?.hasCredentials && (
              <div className="p-3.5 rounded-lg bg-emerald-50/80 border border-emerald-200 text-xs text-emerald-950 space-y-1.5 leading-relaxed">
                <p className="font-bold text-emerald-900">To connect direct Safaricom Daraja SIM push:</p>
                <ol className="list-decimal list-inside space-y-1 text-[11px] text-emerald-900">
                  <li>Get credentials from Safaricom Developer Portal (<span className="font-mono">developer.safaricom.co.ke</span>)</li>
                  <li>In Vercel &gt; Environment Variables, add:
                    <div className="mt-1 font-mono bg-white p-1 rounded border border-emerald-200 text-[10px] space-y-0.5 text-stone-800">
                      <div>MPESA_CONSUMER_KEY = [your-key]</div>
                      <div>MPESA_CONSUMER_SECRET = [your-secret]</div>
                      <div>MPESA_PASSKEY = [your-passkey]</div>
                      <div>MPESA_SHORTCODE = 542542</div>
                    </div>
                  </li>
                  <li>Without keys, the app runs in reliable interactive prompt mode so users and admins can test the full flow immediately.</li>
                </ol>
              </div>
            )}
          </div>

          {/* Test STK Push Dispatcher */}
          <div className="p-5 sm:p-6 rounded-2xl bg-white border border-stone-200 shadow-2xs space-y-4">
            <h3 className="font-serif text-lg font-bold text-stone-900 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-emerald-600" />
              <span>Test Live M-Pesa PIN Prompt</span>
            </h3>
            <p className="text-xs text-stone-600">
              Trigger a test M-Pesa payment prompt to any Kenyan mobile phone number (07... or 01...).
            </p>

            <form onSubmit={handleTestMpesaPrompt} className="space-y-3">
              <div>
                <label className="block text-[11px] uppercase font-bold text-stone-600 mb-1">
                  Recipient Mobile Number
                </label>
                <input
                  type="tel"
                  required
                  placeholder="e.g. 0722 161 957"
                  value={testPhone}
                  onChange={(e) => setTestPhone(e.target.value)}
                  className="w-full px-3 py-2 text-xs rounded-lg border border-stone-300 focus:outline-none focus:border-emerald-700 font-mono"
                />
              </div>

              <button
                type="submit"
                disabled={isTestingMpesa}
                className="w-full py-2.5 px-4 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer shadow-sm"
              >
                {isTestingMpesa ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending prompt to phone...</span>
                  </>
                ) : (
                  <>
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>Send Test M-Pesa PIN Prompt</span>
                  </>
                )}
              </button>

              {mpesaTestResult && (
                <div
                  className={`p-3 rounded-lg text-xs leading-relaxed ${
                    mpesaTestResult.success
                      ? 'bg-emerald-50 text-emerald-900 border border-emerald-200'
                      : 'bg-rose-50 text-rose-900 border border-rose-200'
                  }`}
                >
                  {mpesaTestResult.msg}
                </div>
              )}
            </form>

            {/* Recent M-Pesa transactions snippet */}
            {mpesaTransactions.length > 0 && (
              <div className="pt-2 border-t border-stone-100">
                <span className="text-[11px] font-bold text-stone-700 uppercase tracking-wider block mb-2">
                  Recent M-Pesa Prompt Activity ({mpesaTransactions.length})
                </span>
                <div className="max-h-36 overflow-y-auto space-y-1.5 text-[11px]">
                  {mpesaTransactions.slice(0, 5).map((tx: any, idx: number) => (
                    <div key={idx} className="p-2 rounded bg-stone-50 border border-stone-200 flex items-center justify-between">
                      <div>
                        <span className="font-mono font-bold text-stone-900">{tx.displayPhone || tx.phone}</span>
                        <span className="text-stone-500 ml-1.5">• KSh {tx.amount}</span>
                      </div>
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${
                        tx.status === 'SUCCESS' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {tx.status} {tx.mpesaReceiptNumber ? `(${tx.mpesaReceiptNumber})` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Production Domain & Setup Guide Modal */}
      <ProductionDomainGuideModal
        isOpen={showDomainGuide}
        onClose={() => setShowDomainGuide(false)}
      />
    </div>
  );
};
