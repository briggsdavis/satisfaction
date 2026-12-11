import { useAuthActions } from "@convex-dev/auth/react"
import { Authenticated, AuthLoading, Unauthenticated, useQuery } from "convex/react"
import { useEffect } from "react"
import { Route, Routes } from "react-router"
import { api } from "../../convex/_generated/api"
import { AdminLayout } from "./layout"
import { Login } from "./login"
import { AboutAdmin } from "./pages/about"
import { AccessAdmin } from "./pages/access"
import { ContactAdmin } from "./pages/contact"
import { Dashboard } from "./pages/dashboard"
import { ProjectEditor, ServiceEditor } from "./pages/editors"
import { FaqAdmin } from "./pages/faq"
import { HomepageAdmin } from "./pages/homepage"
import { LeadsAdmin } from "./pages/leads"
import { LogosAdmin } from "./pages/logos"
import { ProjectsAdmin } from "./pages/projects"
import { ServicesAdmin } from "./pages/services"
import { TimelineAdmin } from "./pages/timeline"
import { WheelAdmin } from "./pages/wheel"

const Loading = () => (
  <div className="flex min-h-screen items-center justify-center bg-black text-xs tracking-[0.2em] text-white/40 uppercase">
    Loading…
  </div>
)

const Gate = ({ children }: { children: React.ReactNode }) => {
  const me = useQuery(api.access.me)
  const { signOut } = useAuthActions()
  useEffect(() => {
    if (me === null) void signOut()
  }, [me, signOut])
  return me ? children : <Loading />
}

export const Admin = () => (
  <>
    <AuthLoading>
      <Loading />
    </AuthLoading>
    <Unauthenticated>
      <Login />
    </Unauthenticated>
    <Authenticated>
      <Gate>
        <Routes>
          {/* Full-screen WYSIWYG editors: the real public page inside <EditMode>. */}
          <Route path="services/:id" element={<ServiceEditor />} />
          <Route path="projects/:id" element={<ProjectEditor />} />
          <Route element={<AdminLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="leads" element={<LeadsAdmin />} />
            <Route path="homepage" element={<HomepageAdmin />} />
            <Route path="logos" element={<LogosAdmin />} />
            <Route path="about" element={<AboutAdmin />} />
            <Route path="wheel" element={<WheelAdmin />} />
            <Route path="timeline" element={<TimelineAdmin />} />
            <Route path="services" element={<ServicesAdmin />} />
            <Route path="projects" element={<ProjectsAdmin />} />
            <Route path="faq" element={<FaqAdmin />} />
            <Route path="contact" element={<ContactAdmin />} />
            <Route path="access" element={<AccessAdmin />} />
          </Route>
        </Routes>
      </Gate>
    </Authenticated>
  </>
)
