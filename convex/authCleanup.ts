import { internalMutation } from "./_generated/server"

/**
 * Removes auth rows left behind when a user is deleted from the `users`
 * table directly (e.g. in the dashboard). Without this, the orphaned
 * `authAccounts` row keeps the email "taken" and sign-up fails.
 *   npx convex run authCleanup:removeOrphans
 */
export const removeOrphans = internalMutation({
  args: {},
  handler: async (ctx) => {
    let accounts = 0
    let sessions = 0
    for (const account of await ctx.db.query("authAccounts").collect()) {
      if (await ctx.db.get(account.userId)) continue
      for (const code of await ctx.db
        .query("authVerificationCodes")
        .withIndex("accountId", (q) => q.eq("accountId", account._id))
        .collect())
        await ctx.db.delete(code._id)
      await ctx.db.delete(account._id)
      accounts++
    }
    for (const session of await ctx.db.query("authSessions").collect()) {
      if (await ctx.db.get(session.userId)) continue
      for (const token of await ctx.db
        .query("authRefreshTokens")
        .withIndex("sessionId", (q) => q.eq("sessionId", session._id))
        .collect())
        await ctx.db.delete(token._id)
      await ctx.db.delete(session._id)
      sessions++
    }
    return { accounts, sessions }
  },
})
