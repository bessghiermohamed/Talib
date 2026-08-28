'use client'
import { useTalibStore } from '@/lib/talib-store'
import { PaintEffect } from '@/components/talib/PaintEffect'
import { Header } from '@/components/talib/Header'
import { BottomNav } from '@/components/talib/BottomNav'
import { LoginView } from '@/components/talib/views/LoginView'
import { RegisterView } from '@/components/talib/views/RegisterView'
import { HomeView } from '@/components/talib/views/HomeView'
import { CoursesView } from '@/components/talib/views/CoursesView'
import { CourseDetailView } from '@/components/talib/views/CourseDetailView'
import { LectureDetailView } from '@/components/talib/views/LectureDetailView'
import { ScheduleView } from '@/components/talib/views/ScheduleView'
import { AssignmentsView } from '@/components/talib/views/AssignmentsView'
import { ExamsView } from '@/components/talib/views/ExamsView'
import { GradesView } from '@/components/talib/views/GradesView'
import { GroupView } from '@/components/talib/views/GroupView'
import { AnnouncementsView } from '@/components/talib/views/AnnouncementsView'
import { ProfileView } from '@/components/talib/views/ProfileView'
import { AdminDashboard } from '@/components/talib/admin/AdminDashboard'
import { AdminSubjects, AdminAnnouncements, AdminLectures, AdminSchedule, AdminExams, AdminAssignments } from '@/components/talib/admin/AdminSections'
import { SupervisorScopesView } from '@/components/talib/views/SupervisorScopesView'
import { SupervisorContentView } from '@/components/talib/views/SupervisorContentView'
import { SupervisorPeopleView } from '@/components/talib/views/SupervisorPeopleView'
import { SupervisorReportsView } from '@/components/talib/views/SupervisorReportsView'

export default function TalibPage() {
  const { currentView, isDarkMode, isAdmin, currentUser } = useTalibStore()

  const isPreAuth = !currentUser

  const renderView = () => {
    // Pre-auth views
    if (isPreAuth) {
      switch (currentView) {
        case 'register': return <RegisterView />
        case 'login':
        default: return <LoginView />
      }
    }

    // Admin views
    if (isAdmin) {
      switch (currentView) {
        case 'admin-subjects': return <AdminSubjects />
        case 'admin-lectures': return <AdminLectures />
        case 'admin-announcements': return <AdminAnnouncements />
        case 'admin-schedule': return <AdminSchedule />
        case 'admin-exams': return <AdminExams />
        case 'admin-assignments': return <AdminAssignments />
        default: return <AdminDashboard />
      }
    }

    // Authenticated views
    switch (currentView) {
      case 'courses': return <CoursesView />
      case 'course-detail': return <CourseDetailView />
      case 'lecture-detail': return <LectureDetailView />
      case 'assignments': return <AssignmentsView />
      case 'schedule': return <ScheduleView />
      case 'exams': return <ExamsView />
      case 'grades': return <GradesView />
      case 'group': return <GroupView />
      case 'announcements': return <AnnouncementsView />
      case 'profile': return <ProfileView />
      case 'supervisor_scopes': return <SupervisorScopesView />
      case 'supervisor_content': return <SupervisorContentView />
      case 'supervisor_people': return <SupervisorPeopleView />
      case 'supervisor_reports': return <SupervisorReportsView />
      case 'home':
      default: return <HomeView />
    }
  }

  // Pre-auth: no header, no bottom nav
  if (isPreAuth && (currentView === 'login' || currentView === 'register')) {
    return (
      <div className={isDarkMode ? 'dark' : ''}>
        <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-[var(--font-cairo)] transition-colors duration-300 pb-6">
          <PaintEffect />
          {renderView()}
        </div>
      </div>
    )
  }

  return (
    <div className={isDarkMode ? 'dark' : ''}>
      <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] font-[var(--font-cairo)] transition-colors duration-300 pb-[100px]">
        <PaintEffect />
        <Header />
        {renderView()}
        {!isAdmin && <BottomNav />}
      </div>
    </div>
  )
}