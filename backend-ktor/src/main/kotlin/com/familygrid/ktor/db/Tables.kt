package com.familygrid.ktor.db

import org.jetbrains.exposed.sql.Table
import org.jetbrains.exposed.sql.javatime.date
import org.jetbrains.exposed.sql.javatime.timestamp
import java.time.Instant

object UsersTable : Table("users") {
    val id = uuid("id").autoGenerate()
    val email = varchar("email", 255).uniqueIndex()
    val passwordHash = varchar("password_hash", 255)
    val fullName = varchar("full_name", 120)
    val isActive = bool("is_active").default(true)
    val createdAt = timestamp("created_at").clientDefault { Instant.now() }
    val updatedAt = timestamp("updated_at").clientDefault { Instant.now() }
    override val primaryKey = PrimaryKey(id)
}

object FamilyMembersTable : Table("family_members") {
    val id = uuid("id").autoGenerate()
    val ownerUserId = uuid("owner_user_id").references(UsersTable.id)
    val fullName = varchar("full_name", 120)
    val relationship = varchar("relationship", 50)
    val dateOfBirth = date("date_of_birth").nullable()
    val avatarUrl = text("avatar_url").nullable()
    val createdAt = timestamp("created_at").clientDefault { Instant.now() }
    val updatedAt = timestamp("updated_at").clientDefault { Instant.now() }
    override val primaryKey = PrimaryKey(id)
}

object MeasurementsTable : Table("measurements") {
    val id = uuid("id").autoGenerate()
    val familyMemberId = uuid("family_member_id").references(FamilyMembersTable.id)
    val category = varchar("category", 50)
    val value = decimal("value", 8, 2)
    val unit = varchar("unit", 16)
    val measuredAt = date("measured_at")
    val createdAt = timestamp("created_at").clientDefault { Instant.now() }
    val updatedAt = timestamp("updated_at").clientDefault { Instant.now() }
    override val primaryKey = PrimaryKey(id)
}

object BrandsTable : Table("brands") {
    val id = uuid("id").autoGenerate()
    val name = varchar("name", 120).uniqueIndex()
    val websiteUrl = text("website_url").nullable()
    val category = varchar("category", 60).nullable()
    val createdAt = timestamp("created_at").clientDefault { Instant.now() }
    val updatedAt = timestamp("updated_at").clientDefault { Instant.now() }
    override val primaryKey = PrimaryKey(id)
}

object SizesTable : Table("sizes") {
    val id = uuid("id").autoGenerate()
    val familyMemberId = uuid("family_member_id").references(FamilyMembersTable.id)
    val brandId = uuid("brand_id").references(BrandsTable.id).nullable()
    val itemType = varchar("item_type", 60)
    val sizeLabel = varchar("size_label", 32)
    val fitFeedback = varchar("fit_feedback", 32).default("just_right")
    val createdAt = timestamp("created_at").clientDefault { Instant.now() }
    val updatedAt = timestamp("updated_at").clientDefault { Instant.now() }
    override val primaryKey = PrimaryKey(id)
}

object PurchasesTable : Table("purchases") {
    val id = uuid("id").autoGenerate()
    val familyMemberId = uuid("family_member_id").references(FamilyMembersTable.id)
    val brandId = uuid("brand_id").references(BrandsTable.id).nullable()
    val sizeId = uuid("size_id").references(SizesTable.id).nullable()
    val itemName = varchar("item_name", 160)
    val price = decimal("price", 10, 2)
    val currency = char("currency", 3).default("USD")
    val storeName = varchar("store_name", 120).nullable()
    val purchasedAt = date("purchased_at")
    val createdAt = timestamp("created_at").clientDefault { Instant.now() }
    val updatedAt = timestamp("updated_at").clientDefault { Instant.now() }
    override val primaryKey = PrimaryKey(id)
}

object NotesTable : Table("notes") {
    val id = uuid("id").autoGenerate()
    val authorUserId = uuid("author_user_id").references(UsersTable.id)
    val familyMemberId = uuid("family_member_id").references(FamilyMembersTable.id).nullable()
    val title = varchar("title", 160)
    val body = text("body")
    val createdAt = timestamp("created_at").clientDefault { Instant.now() }
    val updatedAt = timestamp("updated_at").clientDefault { Instant.now() }
    override val primaryKey = PrimaryKey(id)
}
