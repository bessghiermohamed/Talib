import { create } from 'zustand'

export type View =
  | 'home'
  | 'courses'
  | 'course-detail'
  | 'lecture-detail'
  | 'assignments'
  | 'schedule'
  | 'exams'
  | 'grades'
  | 'group'
  | 'announcements'
  | 'profile'
  | 'admin'
  | 'admin-subjects'
  | 'admin-lectures'
  | 'admin-announcements'
  | 'admin-schedule'
  | 'admin-exams'
  | 'admin-assignments'

interface TalibState {
  currentView: View
  selectedSubjectId: string | null
  selectedLectureId: string | null
  isDarkMode: boolean
  isAdmin: boolean
  paintRunning: boolean
  studentId: string

  setView: (view: View) => void
  selectSubject: (id: string) => void
  selectLecture: (id: string) => void
  toggleDarkMode: () => void
  setAdmin: (v: boolean) => void
  setPaintRunning: (v: boolean) => void
  goBack: () => void
}

export const useTalibStore = create<TalibState>((set, get) => ({
  currentView: 'home',
  selectedSubjectId: null,
  selectedLectureId: null,
  isDarkMode: false,
  isAdmin: false,
  paintRunning: false,
  studentId: '',

  setView: (view) => set({ currentView: view, selectedSubjectId: view === 'course-detail' ? get().selectedSubjectId : view === 'home' ? null : get().selectedSubjectId }),
  selectSubject: (id) => set({ selectedSubjectId: id, currentView: 'course-detail' }),
  selectLecture: (id) => set({ selectedLectureId: id, currentView: 'lecture-detail' }),
  toggleDarkMode: () => set((s) => ({ isDarkMode: !s.isDarkMode })),
  setAdmin: (v) => set({ isAdmin: v, currentView: v ? 'admin' : 'home' }),
  setPaintRunning: (v) => set({ paintRunning: v }),
  goBack: () => {
    const { currentView } = get()
    if (currentView === 'lecture-detail') set({ currentView: 'course-detail', selectedLectureId: null })
    else if (currentView === 'course-detail') set({ currentView: 'courses', selectedSubjectId: null })
    else if (['admin-subjects', 'admin-lectures', 'admin-announcements', 'admin-schedule', 'admin-exams', 'admin-assignments'].includes(currentView)) set({ currentView: 'admin' })
    else set({ currentView: 'home' })
  },
}))
