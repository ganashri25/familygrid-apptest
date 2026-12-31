package com.familygrid.backend.domain

import jakarta.persistence.*
import java.math.BigDecimal
import java.time.Instant
import java.time.LocalDate
import java.util.UUID

@MappedSuperclass
abstract class AuditedEntity(
    @Column(name = "created_at", nullable = false, updatable = false)
    var createdAt: Instant = Instant.now(),

    @Column(name = "updated_at", nullable = false)
    var updatedAt: Instant = Instant.now(),
) {
    @PreUpdate
    fun onUpdate() {
        updatedAt = Instant.now()
    }
}

@Entity
@Table(name = "users")
class User(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null,

    @Column(nullable = false, unique = true, length = 255)
    var email: String,

    @Column(name = "password_hash", nullable = false, length = 255)
    var passwordHash: String,

    @Column(name = "full_name", nullable = false, length = 120)
    var fullName: String,

    @Column(name = "is_active", nullable = false)
    var isActive: Boolean = true,
) : AuditedEntity()

@Entity
@Table(name = "family_members")
class FamilyMember(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "owner_user_id", nullable = false)
    var owner: User,

    @Column(name = "full_name", nullable = false, length = 120)
    var fullName: String,

    @Column(nullable = false, length = 50)
    var relationship: String,

    @Column(name = "date_of_birth")
    var dateOfBirth: LocalDate? = null,

    @Column(name = "avatar_url")
    var avatarUrl: String? = null,
) : AuditedEntity()

@Entity
@Table(name = "measurements")
class Measurement(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "family_member_id", nullable = false)
    var familyMember: FamilyMember,

    @Column(nullable = false, length = 50)
    var category: String,

    @Column(nullable = false, precision = 8, scale = 2)
    var value: BigDecimal,

    @Column(nullable = false, length = 16)
    var unit: String,

    @Column(name = "measured_at", nullable = false)
    var measuredAt: LocalDate = LocalDate.now(),
) : AuditedEntity()

@Entity
@Table(name = "brands")
class Brand(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null,

    @Column(nullable = false, unique = true, length = 120)
    var name: String,

    @Column(name = "website_url")
    var websiteUrl: String? = null,

    @Column(length = 60)
    var category: String? = null,
) : AuditedEntity()

@Entity
@Table(name = "sizes")
class Size(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "family_member_id", nullable = false)
    var familyMember: FamilyMember,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "brand_id")
    var brand: Brand? = null,

    @Column(name = "item_type", nullable = false, length = 60)
    var itemType: String,

    @Column(name = "size_label", nullable = false, length = 32)
    var sizeLabel: String,

    @Column(name = "fit_feedback", length = 32)
    var fitFeedback: String = "just_right",
) : AuditedEntity()

@Entity
@Table(name = "purchases")
class Purchase(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "family_member_id", nullable = false)
    var familyMember: FamilyMember,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "brand_id")
    var brand: Brand? = null,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "size_id")
    var size: Size? = null,

    @Column(name = "item_name", nullable = false, length = 160)
    var itemName: String,

    @Column(nullable = false, precision = 10, scale = 2)
    var price: BigDecimal,

    @Column(nullable = false, length = 3)
    var currency: String = "USD",

    @Column(name = "store_name", length = 120)
    var storeName: String? = null,

    @Column(name = "purchased_at", nullable = false)
    var purchasedAt: LocalDate = LocalDate.now(),
) : AuditedEntity()

@Entity
@Table(name = "notes")
class Note(
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    var id: UUID? = null,

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "author_user_id", nullable = false)
    var author: User,

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "family_member_id")
    var familyMember: FamilyMember? = null,

    @Column(nullable = false, length = 160)
    var title: String,

    @Column(nullable = false)
    var body: String,
) : AuditedEntity()
