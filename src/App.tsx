import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { StatsOverview } from './components/StatsOverview';
import { ApplicantTable } from './components/ApplicantTable';
import { ApplicantDetailModal } from './components/ApplicantDetailModal';
import { InterviewScheduleModal } from './components/InterviewScheduleModal';
import { RequestInfoModal } from './components/RequestInfoModal';
import { InterviewCalendarView } from './components/InterviewCalendarView';
import { EmailAutomationView } from './components/EmailAutomationView';
import { InquiriesView } from './components/InquiriesView';
import { RecentActivityFeed } from './components/RecentActivityFeed';
import { NewApplicantModal } from './components/NewApplicantModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { LoginView } from './components/LoginView';
import { MembersRosterView } from './components/MembersRosterView';
import { AnalyticsView } from './components/AnalyticsView';
import { SettingsView } from './components/SettingsView';
import { getStoredSession, clearSession } from './lib/auth';
import {
  fetchMembershipApplications,
  fetchActivityLogs,
  fetchEmailLogs,
  fetchContactMessages,
  fetchBookRequests,
  updateApplicationStatus,
  scheduleInterview,
  requestAdditionalInfo,
  addAdminNote,
  sendInterviewReminder,
  createNewCandidate,
  sendTestEmail,
  deleteCandidateApplication,
} from './lib/base44Client';
import {
  MembershipApplication,
  DashboardStats,
  InterviewSchedule,
  ActivityLog,
  EmailLog,
  ContactMessage,
  BookRequest,
  AuthUser,
} from './types';
import { Users, Calendar, Mail, RefreshCw, CheckCircle2, Clock, Sparkles } from 'lucide-react';

export default function App() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => getStoredSession());
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [activeStatusFilter, setActiveStatusFilter] = useState<string>('all');

  const [applications, setApplications] = useState<MembershipApplication[]>([]);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [emailLogs, setEmailLogs] = useState<EmailLog[]>([]);
  const [contactMessages, setContactMessages] = useState<ContactMessage[]>([]);
  const [bookRequests, setBookRequests] = useState<BookRequest[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [selectedApplicant, setSelectedApplicant] = useState<MembershipApplication | null>(null);
  const [scheduleModalApplicant, setScheduleModalApplicant] = useState<MembershipApplication | null>(null);
  const [requestInfoApplicant, setRequestInfoApplicant] = useState<MembershipApplication | null>(null);
  const [deleteConfirmApplicant, setDeleteConfirmApplicant] = useState<MembershipApplication | null>(null);
  const [isNewApplicantModalOpen, setIsNewApplicantModalOpen] = useState<boolean>(false);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  const handleLogout = () => {
    clearSession();
    setCurrentUser(null);
    showToast('Logged out successfully');
  };

  // Synchronize data from Base44
  const refreshAllData = useCallback(async (showIndicator = false) => {
    if (showIndicator) setIsRefreshing(true);
    try {
      const [appsRes, actRes, emailRes, msgRes, bookRes] = await Promise.all([
        fetchMembershipApplications().catch(() => []),
        fetchActivityLogs().catch(() => []),
        fetchEmailLogs().catch(() => []),
        fetchContactMessages().catch(() => []),
        fetchBookRequests().catch(() => []),
      ]);

      if (Array.isArray(appsRes)) setApplications(appsRes);
      if (Array.isArray(actRes)) setActivityLogs(actRes);
      if (Array.isArray(emailRes)) setEmailLogs(emailRes);
      if (Array.isArray(msgRes)) setContactMessages(msgRes);
      if (Array.isArray(bookRes)) setBookRequests(bookRes);

      if (showIndicator) showToast('Synchronized with Base44 database successfully');
    } catch (err) {
      console.error('Error refreshing Base44 data:', err);
    } finally {
      setIsLoading(false);
      if (showIndicator) setIsRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (currentUser) {
      refreshAllData(false);
      // Poll every 20 seconds for real-time sync with public website submissions
      const interval = setInterval(() => {
        refreshAllData(false);
      }, 20000);
      return () => clearInterval(interval);
    }
  }, [currentUser, refreshAllData]);

  // Compute Dashboard Stats
  const stats: DashboardStats = useMemo(() => {
    const total = applications.length;
    const pending = applications.filter((a) => a.status === 'pending').length;
    const approved = applications.filter((a) => a.status === 'approved').length;
    const rejected = applications.filter((a) => a.status === 'rejected').length;
    const scheduled_interviews = applications.filter((a) => a.status === 'orientation_scheduled').length;
    const reviewing = applications.filter((a) => a.status === 'reviewing').length;

    return { total, pending, approved, rejected, scheduled_interviews, reviewing };
  }, [applications]);

  // Handler: Update application status directly in Base44
  const handleUpdateStatus = async (appId: string, status: MembershipApplication['status']) => {
    try {
      const res = await updateApplicationStatus(appId, status);
      if (res.success) {
        if (status === 'approved' || status === 'rejected') {
          if (res.emailSent) {
            if (res.redirectedTo) {
              showToast(`Application ${status.toUpperCase()} in Base44 & email sent to ${res.redirectedTo} (Resend Test Mode)`);
            } else {
              showToast(`Application ${status.toUpperCase()} in Base44 & email successfully sent via Resend!`);
            }
          } else {
            showToast(`Status updated to ${status.toUpperCase()} in Base44, but email sending failed: ${res.emailError || 'Resend error'}`);
          }
        } else {
          showToast(`Updated candidate status to ${status.toUpperCase()} in Base44`);
        }
        refreshAllData();
        if (selectedApplicant && selectedApplicant.id === appId) {
          setSelectedApplicant((prev) => (prev ? { ...prev, status } : null));
        }
      } else {
        showToast(`Failed to update status in Base44: ${res.error || 'Base44 error'}`);
      }
    } catch (err) {
      showToast('Failed to update status in Base44');
    }
  };

  // Handler: Delete Application
  const handleDeleteApplication = async (appId: string) => {
    // Optimistically remove from state immediately so UI updates instantaneously
    setApplications((prev) => prev.filter((a) => a.id !== appId));
    if (selectedApplicant && selectedApplicant.id === appId) {
      setSelectedApplicant(null);
    }

    try {
      const res = await deleteCandidateApplication(appId);
      if (res.success) {
        showToast('Application deleted successfully');
      } else {
        showToast(`Failed to delete application: ${res.error || 'Error'}`);
      }
    } catch (err) {
      showToast('Error deleting application');
    } finally {
      refreshAllData();
    }
  };

  // Handler: Schedule Interview & Approve
  const handleScheduleSubmit = async (appId: string, schedule: InterviewSchedule) => {
    try {
      const res = await scheduleInterview(appId, schedule);
      if (res.success) {
        if (res.emailSent) {
          if (res.redirectedTo) {
            showToast(`Interview scheduled in Base44 & email delivered to ${res.redirectedTo} (Resend Test Mode)`);
          } else {
            showToast('Interview scheduled in Base44 & invitation email successfully sent via Resend!');
          }
        } else {
          showToast(`Interview scheduled in Base44, but email sending failed: ${res.emailError || 'Resend error'}`);
        }
        refreshAllData();
        setScheduleModalApplicant(null);
        if (selectedApplicant && selectedApplicant.id === appId) {
          setSelectedApplicant((prev) =>
            prev
              ? {
                  ...prev,
                  status: 'orientation_scheduled',
                  interview_schedule: schedule,
                }
              : null
          );
        }
      } else {
        showToast(`Failed to schedule interview: ${res.error || 'Base44 error'}`);
      }
    } catch (err) {
      showToast('Error scheduling interview');
    }
  };

  // Handler: Request Additional Information
  const handleRequestInfoSubmit = async (appId: string, requestDetails: string) => {
    try {
      const res = await requestAdditionalInfo(appId, requestDetails);
      if (res.success) {
        if (res.emailSent) {
          if (res.redirectedTo) {
            showToast(`Request saved in Base44 & email delivered to ${res.redirectedTo} (Resend Test Mode)`);
          } else {
            showToast('Request saved in Base44 & information request email sent via Resend!');
          }
        } else {
          showToast(`Request saved in Base44, but email sending failed: ${res.emailError || 'Resend error'}`);
        }
        refreshAllData();
        setRequestInfoApplicant(null);
      } else {
        showToast(`Failed to request information: ${res.error || 'Base44 error'}`);
      }
    } catch (err) {
      showToast('Error sending information request');
    }
  };

  // Handler: Add Internal Note
  const handleAddNote = async (appId: string, noteText: string) => {
    try {
      const res = await addAdminNote(appId, noteText, 'Rafael Balaña (Membership Chair)');
      if (res.success) {
        showToast('Admin internal note saved to Base44 record');
        refreshAllData();
      }
    } catch (err) {
      showToast('Failed to save note');
    }
  };

  // Handler: Send 24h Reminder
  const handleSendReminder = async (appId: string) => {
    try {
      const res = await sendInterviewReminder(appId);
      if (res.success) {
        showToast('24-Hour interview reminder email dispatched via Resend!');
        refreshAllData();
      } else {
        showToast(`Failed to send reminder: ${res.error || 'Error'}`);
      }
    } catch (err) {
      showToast('Failed to send reminder');
    }
  };

  // Handler: Register New Candidate
  const handleCreateCandidate = async (appData: Partial<MembershipApplication>) => {
    try {
      const res = await createNewCandidate(appData);
      if (res.success) {
        showToast('New candidate record saved to Base44');
        refreshAllData();
      } else {
        showToast(`Failed to save candidate: ${res.error || 'Error'}`);
      }
    } catch (err) {
      showToast('Error creating candidate profile');
    }
  };

  // Handler: Test Email Send
  const handleSendTestEmail = async (recipientEmail: string, templateType: string) => {
    try {
      const res = await sendTestEmail(recipientEmail, templateType);
      if (res.success) {
        if (res.redirectedTo) {
          showToast(`Test email (${templateType}) sent to ${res.redirectedTo} (Resend Test Mode)`);
        } else {
          showToast(`Test email (${templateType}) sent to ${recipientEmail} via Resend!`);
        }
        refreshAllData();
      } else {
        showToast(`Resend test email failed: ${res.error || 'Unknown error'}`);
      }
    } catch (err) {
      showToast('Failed to dispatch test email');
    }
  };

  // ROUTE PROTECTION: Render LoginView if user is unauthenticated
  if (!currentUser) {
    return <LoginView onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex flex-col selection:bg-[#D4A62A] selection:text-black font-sans">
      
      {/* Toast Notification Banner */}
      {toastMessage && (
        <div className="fixed top-24 right-6 z-50 bg-[#141414] border border-[#D4A62A]/50 text-[#D4A62A] px-4 py-3 rounded-xl shadow-2xl flex items-center space-x-2 text-xs font-semibold animate-bounce">
          <Sparkles className="w-4 h-4 text-[#D4A62A]" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Main Navigation Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isRefreshing={isRefreshing}
        onRefresh={() => refreshAllData(true)}
        pendingCount={stats.pending}
        scheduledCount={stats.scheduled_interviews}
        currentUser={currentUser}
        onLogout={handleLogout}
      />

      {/* Primary Page Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <div className="w-12 h-12 rounded-full border-2 border-[#D4A62A] border-t-transparent animate-spin" />
            <p className="text-xs uppercase tracking-widest font-semibold text-gray-400">
              Synchronizing with Base44 Database...
            </p>
          </div>
        ) : (
          <>
            {/* Top KPI Stat Cards */}
            <StatsOverview
              stats={stats}
              activeFilter={activeStatusFilter}
              onSelectFilter={(f) => {
                setActiveStatusFilter(f);
                setActiveTab('applications');
              }}
            />

            {/* TAB 1: DASHBOARD VIEW */}
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                
                {/* Executive Welcome Hero Card */}
                <div className="bg-[#141414] border border-white/5 p-6 sm:p-8 rounded-2xl shadow-2xl relative overflow-hidden">
                  <div className="absolute -right-10 -bottom-10 w-64 h-64 bg-[#D4A62A]/5 rounded-full blur-3xl pointer-events-none" />
                  
                  <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
                    <div>
                      <div className="inline-flex items-center space-x-2 bg-[#D4A62A]/10 border border-[#D4A62A]/30 px-3 py-1 rounded-full text-[11px] uppercase tracking-wider font-semibold text-[#D4A62A] mb-3">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#D4A62A]" />
                        <span>Base44 Backend Connected & Synchronized</span>
                      </div>
                      <h1 className="text-2xl sm:text-3xl font-serif font-light text-white tracking-tight italic">
                        Rotary Club of Makati <span className="text-[#D4A62A] not-italic font-semibold">Admin Portal</span>
                      </h1>
                      <p className="text-xs text-gray-400 mt-2 max-w-2xl leading-relaxed">
                        Welcome, <strong>Rafael Balaña</strong> (Membership Committee Chair). Manage all incoming membership candidate submissions, schedule interviews with Past Presidents, and trigger automated brand emails seamlessly connected with Base44.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 shrink-0">
                      <button
                        onClick={() => setIsNewApplicantModalOpen(true)}
                        className="bg-[#D4A62A] hover:bg-amber-500 text-black px-5 py-2.5 rounded-full font-bold text-xs uppercase tracking-wider transition-all shadow-md active:scale-95"
                      >
                        + Add Candidate Record
                      </button>
                      <button
                        onClick={() => setActiveTab('applications')}
                        className="bg-transparent hover:bg-white/5 text-gray-300 border border-white/10 px-5 py-2.5 rounded-full text-xs font-semibold uppercase tracking-wider transition-all"
                      >
                        Review All ({applications.length})
                      </button>
                    </div>
                  </div>
                </div>

                {/* Grid: Applicant Table & Activity Feed */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-serif font-semibold text-[#D4A62A] tracking-tight">
                        Recent Membership Submissions
                      </h2>
                      <button
                        onClick={() => setActiveTab('applications')}
                        className="text-xs text-[#D4A62A] hover:underline font-bold uppercase tracking-wider"
                      >
                        View Full List →
                      </button>
                    </div>

                    <ApplicantTable
                      applications={applications.slice(0, 5)}
                      onSelectApplicant={(app) => setSelectedApplicant(app)}
                      onOpenScheduleModal={(app) => setScheduleModalApplicant(app)}
                      onOpenRequestInfoModal={(app) => setRequestInfoApplicant(app)}
                      onReject={(app) => handleUpdateStatus(app.id, 'rejected')}
                      onArchive={(app) => handleUpdateStatus(app.id, 'archived')}
                      onNewApplicationClick={() => setIsNewApplicantModalOpen(true)}
                      activeStatusFilter={activeStatusFilter}
                      setActiveStatusFilter={setActiveStatusFilter}
                    />
                  </div>

                  <div className="space-y-4">
                    <RecentActivityFeed activityLogs={activityLogs} />
                  </div>
                </div>

              </div>
            )}

            {/* TAB 2: APPLICANTS MANAGEMENT */}
            {activeTab === 'applications' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-2xl font-serif font-light text-white tracking-tight italic">
                      Membership Candidate <span className="text-[#D4A62A] not-italic font-semibold">Directory</span>
                    </h2>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Review applications, inspect uploaded CV documents, add admin notes, and update statuses in Base44
                    </p>
                  </div>
                </div>

                <ApplicantTable
                  applications={applications}
                  onSelectApplicant={(app) => setSelectedApplicant(app)}
                  onOpenScheduleModal={(app) => setScheduleModalApplicant(app)}
                  onOpenRequestInfoModal={(app) => setRequestInfoApplicant(app)}
                  onReject={(app) => handleUpdateStatus(app.id, 'rejected')}
                  onArchive={(app) => handleUpdateStatus(app.id, 'archived')}
                  onDelete={(app) => setDeleteConfirmApplicant(app)}
                  onNewApplicationClick={() => setIsNewApplicantModalOpen(true)}
                  activeStatusFilter={activeStatusFilter}
                  setActiveStatusFilter={setActiveStatusFilter}
                />
              </div>
            )}

            {/* TAB 3: INTERVIEW CALENDAR */}
            {activeTab === 'interviews' && (
              <InterviewCalendarView
                applications={applications}
                onSelectApplicant={(app) => setSelectedApplicant(app)}
                onSendReminder={handleSendReminder}
              />
            )}

            {/* TAB 4: MEMBERS ROSTER */}
            {activeTab === 'members' && (
              <MembersRosterView
                approvedApplications={applications.filter((a) => a.status === 'approved')}
              />
            )}

            {/* TAB 5: ANALYTICS */}
            {activeTab === 'analytics' && (
              <AnalyticsView applications={applications} stats={stats} />
            )}

            {/* TAB 6: EMAIL AUTOMATION */}
            {activeTab === 'emails' && (
              <EmailAutomationView
                emailLogs={emailLogs}
                applications={applications}
                onSendTestEmail={handleSendTestEmail}
              />
            )}

            {/* TAB 7: CLUB MESSAGES & REQUESTS */}
            {activeTab === 'inquiries' && (
              <InquiriesView
                contactMessages={contactMessages}
                bookRequests={bookRequests}
              />
            )}

            {/* TAB 8: SYSTEM SETTINGS */}
            {activeTab === 'settings' && (
              <SettingsView currentUser={currentUser} />
            )}

            {/* TAB 9: AUDIT TRAIL */}
            {activeTab === 'activity' && (
              <RecentActivityFeed activityLogs={activityLogs} />
            )}
          </>
        )}

      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-[#141414] py-6 text-center text-[11px] text-gray-500 uppercase tracking-widest">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <div>
            <span className="font-semibold text-gray-400">Rotary Club of Makati</span> • District 3830 • Philippines
          </div>
          <div className="text-[#D4A62A] font-mono">
            Base44 REST API Active • Service Above Self
          </div>
        </div>
      </footer>

      {/* MODALS */}
      {selectedApplicant && (
        <ApplicantDetailModal
          applicant={selectedApplicant}
          onClose={() => setSelectedApplicant(null)}
          onApprove={(app) => {
            setSelectedApplicant(null);
            setScheduleModalApplicant(app);
          }}
          onOpenScheduleModal={(app) => {
            setSelectedApplicant(null);
            setScheduleModalApplicant(app);
          }}
          onOpenRequestInfoModal={(app) => {
            setSelectedApplicant(null);
            setRequestInfoApplicant(app);
          }}
          onReject={(app) => {
            handleUpdateStatus(app.id, 'rejected');
            setSelectedApplicant(null);
          }}
          onArchive={(app) => {
            handleUpdateStatus(app.id, 'archived');
            setSelectedApplicant(null);
          }}
          onDelete={(app) => {
            setDeleteConfirmApplicant(app);
          }}
          onAddNote={handleAddNote}
          onSendReminder={handleSendReminder}
        />
      )}

      {scheduleModalApplicant && (
        <InterviewScheduleModal
          applicant={scheduleModalApplicant}
          onClose={() => setScheduleModalApplicant(null)}
          onSubmit={handleScheduleSubmit}
        />
      )}

      {requestInfoApplicant && (
        <RequestInfoModal
          applicant={requestInfoApplicant}
          onClose={() => setRequestInfoApplicant(null)}
          onSubmit={handleRequestInfoSubmit}
        />
      )}

      {deleteConfirmApplicant && (
        <DeleteConfirmModal
          applicant={deleteConfirmApplicant}
          onClose={() => setDeleteConfirmApplicant(null)}
          onConfirm={(appId) => handleDeleteApplication(appId)}
        />
      )}

      {isNewApplicantModalOpen && (
        <NewApplicantModal
          onClose={() => setIsNewApplicantModalOpen(false)}
          onSubmit={handleCreateCandidate}
        />
      )}

    </div>
  );
}
