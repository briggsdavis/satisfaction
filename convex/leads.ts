import { ConvexError, v } from "convex/values"
import { mutation, type QueryCtx } from "./_generated/server"
import { adminMutation, adminQuery } from "./lib/auth"
import { leadKind } from "./model"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const MAX_FIELDS = 20
const MAX_LENGTH = 5000

/** Public form endpoint. `fields.hp_x7` is a honeypot: filled means likely bot, so the lead goes to spam. */
export const submit = mutation({
  args: {
    kind: leadKind,
    name: v.string(),
    email: v.string(),
    fields: v.record(v.string(), v.string()),
  },
  returns: v.null(),
  handler: async (ctx, { kind, name, email, fields }) => {
    const { hp_x7, website, ...rest } = fields
    const spam = Boolean(hp_x7 || website)
    name = name.trim()
    email = email.trim().toLowerCase()
    const entries = Object.entries(rest)
      .map(([key, value]) => [key, value.trim()] as const)
      .filter(([, value]) => value)
    if (!name || name.length > 200) throw new ConvexError("Please enter your name.")
    if (!EMAIL.test(email) || email.length > 320)
      throw new ConvexError("Please enter a valid email.")
    if (
      entries.length > MAX_FIELDS ||
      entries.some(([k, val]) => k.length > 64 || val.length > MAX_LENGTH)
    )
      throw new ConvexError("That message is too long.")
    await ctx.db.insert("leads", {
      kind,
      name,
      email,
      fields: Object.fromEntries(entries),
      read: false,
      spam,
    })
    return null
  },
})

const LIMIT = 200

const byFolder = async (ctx: QueryCtx, spam: boolean, read?: boolean) => {
  const values = spam ? [true] : [false, undefined]
  const groups = await Promise.all(
    values.map((value) =>
      ctx.db
        .query("leads")
        .withIndex("by_spam_and_read", (q) =>
          read === undefined ? q.eq("spam", value) : q.eq("spam", value).eq("read", read),
        )
        .order("desc")
        .take(LIMIT),
    ),
  )
  return groups
    .flat()
    .sort((a, b) => b._creationTime - a._creationTime)
    .slice(0, LIMIT)
}

export const list = adminQuery({
  args: { spam: v.boolean() },
  handler: async (ctx, { spam }) => await byFolder(ctx, spam),
})

export const unread = adminQuery({
  args: {},
  returns: v.number(),
  handler: async (ctx) => (await byFolder(ctx, false, false)).length,
})

export const spamCount = adminQuery({
  args: {},
  returns: v.number(),
  handler: async (ctx) => (await byFolder(ctx, true)).length,
})

export const setSpam = adminMutation({
  args: { id: v.id("leads"), spam: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, spam }) => {
    await ctx.db.patch("leads", id, { spam })
    return null
  },
})

export const setRead = adminMutation({
  args: { id: v.id("leads"), read: v.boolean() },
  returns: v.null(),
  handler: async (ctx, { id, read }) => {
    await ctx.db.patch("leads", id, { read })
    return null
  },
})

export const remove = adminMutation({
  args: { id: v.id("leads") },
  returns: v.null(),
  handler: async (ctx, { id }) => {
    await ctx.db.delete("leads", id)
    return null
  },
})
