import { useMutation, useQuery } from "convex/react"
import { Trash2 } from "lucide-react"
import { useState } from "react"
import { api } from "../../../convex/_generated/api"
import { errorMessage } from "../../lib/hooks"
import { Page, label } from "../ui"

type Role = "super" | "admin"

const ROLE_LABEL: Record<Role, string> = { super: "Super admin", admin: "Admin" }
const field =
  "w-full border-b border-ink/25 bg-transparent pb-2 text-sm text-ink transition-colors outline-none placeholder:text-ink/30 focus:border-ink/60"

export const AccessAdmin = () => {
  const me = useQuery(api.access.me)
  const rows = useQuery(api.access.list)
  const add = useMutation(api.access.add)
  const remove = useMutation(api.access.remove)
  const [email, setEmail] = useState("")
  const [role, setRole] = useState<Role>("admin")
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState("")

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true)
    setError("")
    try {
      await fn()
      return true
    } catch (cause) {
      setError(errorMessage(cause))
      return false
    } finally {
      setBusy(false)
    }
  }

  if (me === undefined || rows === undefined) return null
  if (!me || me.role === "admin") {
    return <p className="text-sm text-ink/60">You don't have access to this page.</p>
  }

  return (
    <Page
      title="Access"
      description="Approve an email so that person can create an admin account. Super admins can also approve other admins."
    >
      <form
        className="mb-10 flex flex-wrap items-end gap-6"
        onSubmit={async (e) => {
          e.preventDefault()
          if (await run(() => add({ email, role }))) setEmail("")
        }}
      >
        <label className="min-w-56 flex-1">
          <span className={`mb-2 ${label}`}>Email</span>
          <input
            type="email"
            required
            placeholder="name@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={field}
          />
        </label>
        <label>
          <span className={`mb-2 ${label}`}>Role</span>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as Role)}
            className={`${field} bg-paper`}
          >
            <option value="admin">Admin</option>
            <option value="super">Super admin</option>
          </select>
        </label>
        <button
          type="submit"
          disabled={busy || !email}
          className="bg-ink px-5 py-2.5 text-xs font-bold tracking-[0.2em] text-paper uppercase transition-opacity hover:opacity-85 disabled:opacity-40"
        >
          Add access
        </button>
        {error && <p className="w-full text-sm text-red-500">{error}</p>}
      </form>

      {rows.length === 0 ? (
        <p className="border border-dashed border-ink/25 p-8 text-center text-sm text-ink/50">
          {me.role === "master" ? "No one has access yet." : "You haven't added anyone yet."}
        </p>
      ) : (
        <ul className="divide-y divide-ink/10 border-y border-ink/15">
          {rows.map((row) => (
            <li key={row._id} className="flex items-center gap-4 py-4">
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">{row.email}</p>
                {me.role === "master" && (
                  <p className="truncate text-xs text-ink/45">Added by {row.addedBy}</p>
                )}
              </div>
              <span
                className={`px-2 py-1 text-2xs font-bold tracking-[0.2em] uppercase ${
                  row.role === "super" ? "bg-ink text-paper" : "border border-ink/25 text-ink/60"
                }`}
              >
                {ROLE_LABEL[row.role]}
              </span>
              {row.canRemove ? (
                <button
                  type="button"
                  aria-label="Remove access"
                  title="Remove access"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm(`Remove access for ${row.email}? They'll be signed out.`)) {
                      void run(() => remove({ id: row._id }))
                    }
                  }}
                  className="flex size-8 items-center justify-center text-ink/45 transition-colors hover:text-red-500 disabled:opacity-40"
                >
                  <Trash2 size={14} />
                </button>
              ) : (
                <span className="size-8" />
              )}
            </li>
          ))}
        </ul>
      )}
    </Page>
  )
}
