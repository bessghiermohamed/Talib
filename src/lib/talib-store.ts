import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'

// ============= Types =============

export interface UserProfile {
  id: string
  name: string
  email: string
  username?: string
  serialNumber?: string
  role: 'student' | 'supervisor' | 'owner'
  isOwner: boolean
  avatarUrl?: string
  department?: string
  year?: number
  groupId?: string
  groupName?: string
  studentId?: string
}

export interface SupervisionScope {
  id: string
  supervisorId: string
  scopeType: 'department' | 'year' | 'semester' | 'group' | 'subject'
  department?: string
  year?: number
  semester?: number
  groupId?: string
  subjectId?: string
  subjectName?: string
  groupName?: string
}

export type View =
  | 'login'
  | 'register'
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
  | 'supervisor_dashboard'
  | 'supervisor_scopes'
  | 'supervisor_content'
  | 'supervisor_people'
  | 'supervisor_reports'

interface TalibState {
  currentView: View
  selectedSubjectId: string | null
  selectedLectureId: string | null
  isDarkMode: boolean
  isAdmin: boolean
  paintRunning: boolean
  studentId: string

  // Auth state
  currentUser: UserProfile | null
  scopes: SupervisionScope[]
  selectedScopeId: string | null

  // Computed
  isSupervisor: boolean

  // Actions
  setView: (view: View) => void
  selectSubject: (id: string) => void
  selectLecture: (id: string) => void
  toggleDarkMode: () => void
  setAdmin: (v: boolean) => void
  setPaintRunning: (v: boolean) => void
  goBack: () => void
  login: (user: UserProfile, scopes: SupervisionScope[]) => void
  logout: () => void
  setSelectedScopeId: (id: string | null) => void
}

/** Admin mode is a privileged area — only owner accounts may enter it. */
function canUseAdminMode(user: UserProfile | null): boolean {
  return Boolean(user && (user.isOwner === true || user.role === 'owner'))
}

export const useTalibStore = create<TalibState>()(
  persist(
    (set, get) => ({
      currentView: 'login',
      selectedSubjectId: null,
      selectedLectureId: null,
      isDarkMode: false,
      isAdmin: false,
      paintRunning: false,
      studentId: '',

      // Auth state
      currentUser: null,
      scopes: [],
      selectedScopeId: null,

      // Computed
      isSupervisor: false,

      // Actions
      setView: (view) =>
        set({
          currentView: view,
          selectedSubjectId:
            view === 'course-detail' ? get().selectedSubjectId : view === 'home' ? null : get().selectedSubjectId,
        }),
      selectSubject: (id) => set({ selectedSubjectId: id, currentView: 'course-detail' }),
      selectLecture: (id) => set({ selectedLectureId: id, currentView: 'lecture-detail' }),
      toggleDarkMode: () => set((s) => ({ isDarkMode: !s.isDarkMode })),
      // Fix: previously ANY logged-in user could flip this toggle and reach
      // the full admin dashboard. Now the store enforces the owner role.
      setAdmin: (v) => {
        const user = get().currentUser
        if (v && !canUseAdminMode(user)) return
        set({ isAdmin: v, currentView: v ? 'admin' : 'home' })
      },
      setPaintRunning: (v) => set({ paintRunning: v }),
      goBack: () => {
        const { currentView } = get()
        if (currentView === 'lecture-detail') set({ currentView: 'course-detail', selectedLectureId: null })
        else if (currentView === 'course-detail') set({ currentView: 'courses', selectedSubjectId: null })
        else if (['admin-subjects', 'admin-lectures', 'admin-announcements', 'admin-schedule', 'admin-exams', 'admin-assignments'].includes(currentView)) set({ currentView: 'admin' })
        else if (['supervisor_content', 'supervisor_people', 'supervisor_reports'].includes(currentView)) set({ currentView: 'supervisor_scopes' })
        else if (currentView === 'supervisor_scopes') set({ currentView: 'profile' })
        else if (currentView === 'register') set({ currentView: 'login' })
        else set({ currentView: 'home' })
      },
      login: (user, scopes) => {
        const isSupervisor = user.role === 'supervisor' || user.role === 'owner'
        const autoScopeId = scopes.length === 1 ? scopes[0].id : null
        set({
          currentUser: user,
          scopes,
          selectedScopeId: autoScopeId,
          isSupervisor,
          currentView: 'home',
        })
      },
      logout: () => {
        set({
          currentUser: null,
          scopes: [],
          selectedScopeId: null,
          isSupervisor: false,
          isAdmin: false,
          currentView: 'login',
          selectedSubjectId: null,
          selectedLectureId: null,
        })
      },
      setSelectedScopeId: (id) => set({ selectedScopeId: id }),
    }),
    {
      // Fix: the auth session previously lived only in memory — every page
      // refresh silently logged the user out. The session and preferences
      // are now persisted to localStorage and rehydrated on load.
      name: 'talib-session',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        currentUser: state.currentUser,
        scopes: state.scopes,
        selectedScopeId: state.selectedScopeId,
        isDarkMode: state.isDarkMode,
        isAdmin: state.isAdmin,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state) return
        // Safety net: never keep an admin session alive for a non-owner
        // account (also cleans up sessions persisted before the role gate).
        if (state.isAdmin && !canUseAdminMode(state.currentUser)) {
          state.isAdmin = false
        }
        // Always land on a sane view after a refresh
        state.currentView = state.currentUser ? 'home' : 'login'
        state.paintRunning = false
      },
    }
  )
)
