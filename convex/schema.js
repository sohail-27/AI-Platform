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


    posts: defineTable({
        title: v.string(),
        content: v.string(), // Rich text content(JSON string or HTML)
        status: v.union(v.literal("draft"), v.literal("published")),

        //Author Relationship
        authorId: v.id("users"),

        //Content Metadata
        tags: v.array(v.string()),
        category: v.optional(v.string()), // Single category
        featuredImage: v.optional(v.string()), // ImageKit URL

        //Timestamps
        createdAt: v.number(),
        updatedAt: v.number(),
        publishedAt: v.optional(v.number()),
        scheduledFor: v.optional(v.number()), // For scheduled publishing

        //Analytics
        viewCount: v.number(),
        likeCount: v.number(),
    })
        .index("by_author", ["authorId"]) //index for author lookup
        .index("by_status", ["status"]) //index for status lookup
        .index("by_published", ["status", "publishedAt"]) //index for published posts
        .index("by_author_status", ["authorId", "status"]) //index for author and status lookup
        .searchIndex("search_content", { searchField: "title" }), // post search by title

    comments: defineTable({
        postId: v.id("posts"),
        authorId: v.optional(v.id("users")), // optional for anonymous comments
        authorName: v.optional(v.string()), // For anonymous or display name
        authorEmail: v.optional(v.string()), // for anonymous comments

        content: v.string(),
        status: v.union(
            v.literal("approved"),
            v.literal("pending"),
            v.literal("rejected")
        ),

        createdAt: v.number(),
    })
        .index("by_post", ["postId"]) //index for post lookup
        .index("by_post_status", ["postId", "status"]) //index for post and status lookup
        .index("by_author", ["authorId"]), //index for author lookup

    likes: defineTable({
        postId: v.id("posts"),
        userId: v.optional(v.id("users")), // optional for anonymous likes
        createdAt: v.number(),
    })
        .index("by_post", ["postId"]) //index for post lookup
        .index("by_user", ["userId"]) //index for user lookup
        .index("by_post_user", ["postId", "userId"]), //Prevents duplicate likes

    follows: defineTable({
        followerId: v.id("users"),
        followingId: v.id("users"),
        createdAt: v.number(),
    })
        .index("by_follower", ["followerId"]) //index for follower lookup
        .index("by_following", ["followingId"]) //index for following lookup
        .index("by_relationship", ["followerId", "followingId"]), //Prevents duplicate follows

    dailyStats: defineTable({
        postId: v.id("posts"),
        date: v.string(), // YYYY-MM-DD format for easy querying
        views: v.number(),
        createdAt: v.number(),
        updatedAt: v.number(),
    })
        .index("by_post", ["postId"]) //index for post lookup
        .index("by_date", ["date"]) //index for date lookup
        .index("by_post_date", ["postId", "date"]), // unique constraint

})