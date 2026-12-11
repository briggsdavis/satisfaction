import { customCtx, customMutation, customQuery } from "convex-helpers/server/customFunctions"
import { mutation, query, type QueryCtx } from "../_generated/server"
import { requireAccess } from "../access"

export const requireAdmin = async (ctx: QueryCtx) => (await requireAccess(ctx)).user._id

const admin = customCtx(async (ctx: QueryCtx) => ({ userId: await requireAdmin(ctx) }))

export const adminQuery = customQuery(query, admin)
export const adminMutation = customMutation(mutation, admin)
