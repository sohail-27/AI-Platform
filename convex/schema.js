import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
    users: defineTable({
        name: v.string(),
        email: v.string(),
        tokenIdentifier: v.string(), //clerk user id for authentication
        imageUrl: v.optional(v.string()), // Profile picture - optional
        username: v.optional(v.string()), //unique username for public - optional

        //Activity timestamp
        createdAt: v.number(),
        lastActive: v.number(),
    })
        .index("by_token", ["tokenIdentifier"])
        .index("by_username", ["username"]) //username lookup for public profile
        .index("by_email", ["email"])//email lookup
        .searchIndex("search_name", { searchField: "name" }) // user search by name
        .searchIndex("search_email", { searchField: "email" }), // user search by email
})  