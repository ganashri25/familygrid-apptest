package com.familygrid.ktor.models

import kotlinx.serialization.Serializable

@Serializable
data class ApiError(
    val error: String,
    val message: String,
    val status: Int,
)

@Serializable
data class HealthResponse(
    val service: String = "familygrid-ktor-backend",
    val status: String = "ok",
    val timestamp: String,
)

@Serializable
data class CreateUserRequest(val email: String, val passwordHash: String, val fullName: String)
@Serializable
data class UserDto(val id: String, val email: String, val fullName: String, val isActive: Boolean, val createdAt: String)

@Serializable
data class CreateFamilyMemberRequest(val ownerUserId: String, val fullName: String, val relationship: String, val dateOfBirth: String? = null, val avatarUrl: String? = null)
@Serializable
data class UpdateFamilyMemberRequest(val fullName: String, val relationship: String, val dateOfBirth: String? = null, val avatarUrl: String? = null)
@Serializable
data class FamilyMemberDto(val id: String, val ownerUserId: String, val fullName: String, val relationship: String, val dateOfBirth: String? = null, val avatarUrl: String? = null)

@Serializable
data class CreateMeasurementRequest(val familyMemberId: String, val category: String, val value: Double, val unit: String, val measuredAt: String? = null)
@Serializable
data class UpdateMeasurementRequest(val category: String, val value: Double, val unit: String, val measuredAt: String? = null)
@Serializable
data class MeasurementDto(val id: String, val familyMemberId: String, val category: String, val value: Double, val unit: String, val measuredAt: String)

@Serializable
data class CreateBrandRequest(val name: String, val websiteUrl: String? = null, val category: String? = null)
@Serializable
data class UpdateBrandRequest(val name: String, val websiteUrl: String? = null, val category: String? = null)
@Serializable
data class BrandDto(val id: String, val name: String, val websiteUrl: String? = null, val category: String? = null)

@Serializable
data class CreateSizeRequest(val familyMemberId: String, val brandId: String? = null, val itemType: String, val sizeLabel: String, val fitFeedback: String = "just_right")
@Serializable
data class UpdateSizeRequest(val brandId: String? = null, val itemType: String, val sizeLabel: String, val fitFeedback: String = "just_right")
@Serializable
data class SizeDto(val id: String, val familyMemberId: String, val brandId: String? = null, val itemType: String, val sizeLabel: String, val fitFeedback: String)

@Serializable
data class CreatePurchaseRequest(val familyMemberId: String, val brandId: String? = null, val sizeId: String? = null, val itemName: String, val price: Double, val currency: String = "USD", val storeName: String? = null, val purchasedAt: String? = null)
@Serializable
data class UpdatePurchaseRequest(val brandId: String? = null, val sizeId: String? = null, val itemName: String, val price: Double, val currency: String = "USD", val storeName: String? = null, val purchasedAt: String? = null)
@Serializable
data class PurchaseDto(val id: String, val familyMemberId: String, val brandId: String? = null, val sizeId: String? = null, val itemName: String, val price: Double, val currency: String, val storeName: String? = null, val purchasedAt: String)

@Serializable
data class CreateNoteRequest(val authorUserId: String, val familyMemberId: String? = null, val title: String, val body: String)
@Serializable
data class UpdateNoteRequest(val familyMemberId: String? = null, val title: String, val body: String)
@Serializable
data class NoteDto(val id: String, val authorUserId: String, val familyMemberId: String? = null, val title: String, val body: String)
