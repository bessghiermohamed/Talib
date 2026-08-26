'use client'
import { useTalibStore } from '@/lib/talib-store'
import { PaintEffect } from '@/components/talib/PaintEffect'
import { Header } from '@/components/talib/Header'
import { BottomNav } from '@/components/talib/BottomNav'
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

export default function TalibPage() {
  const { currentView, isDarkMode, isAdmin } = useTalibStore()

  const renderView = () => {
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
      default: return <HomeView />
    }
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