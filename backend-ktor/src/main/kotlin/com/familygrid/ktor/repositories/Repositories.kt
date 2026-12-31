package com.familygrid.ktor.repositories

import com.familygrid.ktor.db.*
import com.familygrid.ktor.models.*
import org.jetbrains.exposed.sql.*
import org.jetbrains.exposed.sql.SqlExpressionBuilder.eq
import org.jetbrains.exposed.sql.transactions.transaction
import java.math.BigDecimal
import java.time.Instant
import java.time.LocalDate
import java.util.UUID

class UserRepository {
    fun findAll(): List<UserDto> = transaction {
        UsersTable.selectAll().map {
            UserDto(it[UsersTable.id].toString(), it[UsersTable.email], it[UsersTable.fullName], it[UsersTable.isActive], it[UsersTable.createdAt].toString())
        }
    }

    fun findById(id: UUID): UserDto? = transaction {
        UsersTable.selectAll().where { UsersTable.id eq id }.singleOrNull()?.let {
            UserDto(it[UsersTable.id].toString(), it[UsersTable.email], it[UsersTable.fullName], it[UsersTable.isActive], it[UsersTable.createdAt].toString())
        }
    }

    fun create(req: CreateUserRequest): UserDto = transaction {
        val id = UUID.randomUUID()
        val now = Instant.now()
        UsersTable.insert {
            it[UsersTable.id] = id
            it[email] = req.email.trim().lowercase()
            it[passwordHash] = req.passwordHash
            it[fullName] = req.fullName.trim()
            it[isActive] = true
            it[createdAt] = now
            it[updatedAt] = now
        }
        UserDto(id.toString(), req.email.trim().lowercase(), req.fullName.trim(), true, now.toString())
    }

    fun delete(id: UUID): Boolean = transaction { UsersTable.deleteWhere { UsersTable.id eq id } > 0 }
}

class FamilyMemberRepository {
    fun findAll(): List<FamilyMemberDto> = transaction {
        FamilyMembersTable.selectAll().map {
            FamilyMemberDto(it[FamilyMembersTable.id].toString(), it[FamilyMembersTable.ownerUserId].toString(), it[FamilyMembersTable.fullName], it[FamilyMembersTable.relationship], it[FamilyMembersTable.dateOfBirth]?.toString(), it[FamilyMembersTable.avatarUrl])
        }
    }

    fun create(req: CreateFamilyMemberRequest): FamilyMemberDto = transaction {
        val id = UUID.randomUUID()
        FamilyMembersTable.insert {
            it[FamilyMembersTable.id] = id
            it[ownerUserId] = UUID.fromString(req.ownerUserId)
            it[fullName] = req.fullName.trim()
            it[relationship] = req.relationship.trim()
            it[dateOfBirth] = req.dateOfBirth?.let(LocalDate::parse)
            it[avatarUrl] = req.avatarUrl
        }
        FamilyMemberDto(id.toString(), req.ownerUserId, req.fullName.trim(), req.relationship.trim(), req.dateOfBirth, req.avatarUrl)
    }

    fun update(id: UUID, req: UpdateFamilyMemberRequest): FamilyMemberDto? = transaction {
        val existing = FamilyMembersTable.selectAll().where { FamilyMembersTable.id eq id }.singleOrNull() ?: return@transaction null
        FamilyMembersTable.update({ FamilyMembersTable.id eq id }) {
            it[fullName] = req.fullName.trim()
            it[relationship] = req.relationship.trim()
            it[dateOfBirth] = req.dateOfBirth?.let(LocalDate::parse)
            it[avatarUrl] = req.avatarUrl
            it[updatedAt] = Instant.now()
        }
        FamilyMemberDto(id.toString(), existing[FamilyMembersTable.ownerUserId].toString(), req.fullName.trim(), req.relationship.trim(), req.dateOfBirth, req.avatarUrl)
    }

    fun delete(id: UUID): Boolean = transaction { FamilyMembersTable.deleteWhere { FamilyMembersTable.id eq id } > 0 }
}

class MeasurementRepository {
    fun findAll(): List<MeasurementDto> = transaction {
        MeasurementsTable.selectAll().map {
            MeasurementDto(it[MeasurementsTable.id].toString(), it[MeasurementsTable.familyMemberId].toString(), it[MeasurementsTable.category], it[MeasurementsTable.value].toDouble(), it[MeasurementsTable.unit], it[MeasurementsTable.measuredAt].toString())
        }
    }

    fun create(req: CreateMeasurementRequest): MeasurementDto = transaction {
        val id = UUID.randomUUID()
        val date = req.measuredAt?.let(LocalDate::parse) ?: LocalDate.now()
        MeasurementsTable.insert {
            it[MeasurementsTable.id] = id
            it[familyMemberId] = UUID.fromString(req.familyMemberId)
            it[category] = req.category.trim()
            it[value] = BigDecimal.valueOf(req.value)
            it[unit] = req.unit.trim()
            it[measuredAt] = date
        }
        MeasurementDto(id.toString(), req.familyMemberId, req.category.trim(), req.value, req.unit.trim(), date.toString())
    }

    fun update(id: UUID, req: UpdateMeasurementRequest): MeasurementDto? = transaction {
        val existing = MeasurementsTable.selectAll().where { MeasurementsTable.id eq id }.singleOrNull() ?: return@transaction null
        val date = req.measuredAt?.let(LocalDate::parse) ?: existing[MeasurementsTable.measuredAt]
        MeasurementsTable.update({ MeasurementsTable.id eq id }) {
            it[category] = req.category.trim()
            it[value] = BigDecimal.valueOf(req.value)
            it[unit] = req.unit.trim()
            it[measuredAt] = date
            it[updatedAt] = Instant.now()
        }
        MeasurementDto(id.toString(), existing[MeasurementsTable.familyMemberId].toString(), req.category.trim(), req.value, req.unit.trim(), date.toString())
    }

    fun delete(id: UUID): Boolean = transaction { MeasurementsTable.deleteWhere { MeasurementsTable.id eq id } > 0 }
}

class BrandRepository {
    fun findAll(): List<BrandDto> = transaction {
        BrandsTable.selectAll().map {
            BrandDto(it[BrandsTable.id].toString(), it[BrandsTable.name], it[BrandsTable.websiteUrl], it[BrandsTable.category])
        }
    }

    fun create(req: CreateBrandRequest): BrandDto = transaction {
        val id = UUID.randomUUID()
        BrandsTable.insert {
            it[BrandsTable.id] = id
            it[name] = req.name.trim()
            it[websiteUrl] = req.websiteUrl
            it[category] = req.category
        }
        BrandDto(id.toString(), req.name.trim(), req.websiteUrl, req.category)
    }

    fun update(id: UUID, req: UpdateBrandRequest): BrandDto? = transaction {
        BrandsTable.selectAll().where { BrandsTable.id eq id }.singleOrNull() ?: return@transaction null
        BrandsTable.update({ BrandsTable.id eq id }) {
            it[name] = req.name.trim()
            it[websiteUrl] = req.websiteUrl?.trim()?.ifEmpty { null }
            it[category] = req.category?.trim()?.ifEmpty { null }
            it[updatedAt] = Instant.now()
        }
        BrandDto(id.toString(), req.name.trim(), req.websiteUrl?.trim()?.ifEmpty { null }, req.category?.trim()?.ifEmpty { null })
    }

    fun delete(id: UUID): Boolean = transaction { BrandsTable.deleteWhere { BrandsTable.id eq id } > 0 }
}

class SizeRepository {
    fun findAll(): List<SizeDto> = transaction {
        SizesTable.selectAll().map {
            SizeDto(it[SizesTable.id].toString(), it[SizesTable.familyMemberId].toString(), it[SizesTable.brandId]?.toString(), it[SizesTable.itemType], it[SizesTable.sizeLabel], it[SizesTable.fitFeedback])
        }
    }

    fun create(req: CreateSizeRequest): SizeDto = transaction {
        val id = UUID.randomUUID()
        SizesTable.insert {
            it[SizesTable.id] = id
            it[familyMemberId] = UUID.fromString(req.familyMemberId)
            it[brandId] = req.brandId?.let(UUID::fromString)
            it[itemType] = req.itemType.trim()
            it[sizeLabel] = req.sizeLabel.trim()
            it[fitFeedback] = req.fitFeedback
        }
        SizeDto(id.toString(), req.familyMemberId, req.brandId, req.itemType.trim(), req.sizeLabel.trim(), req.fitFeedback)
    }

    fun update(id: UUID, req: UpdateSizeRequest): SizeDto? = transaction {
        val existing = SizesTable.selectAll().where { SizesTable.id eq id }.singleOrNull() ?: return@transaction null
        SizesTable.update({ SizesTable.id eq id }) {
            it[brandId] = req.brandId?.let(UUID::fromString)
            it[itemType] = req.itemType.trim()
            it[sizeLabel] = req.sizeLabel.trim()
            it[fitFeedback] = req.fitFeedback
            it[updatedAt] = Instant.now()
        }
        SizeDto(id.toString(), existing[SizesTable.familyMemberId].toString(), req.brandId, req.itemType.trim(), req.sizeLabel.trim(), req.fitFeedback)
    }

    fun delete(id: UUID): Boolean = transaction { SizesTable.deleteWhere { SizesTable.id eq id } > 0 }
}

class PurchaseRepository {
    fun findAll(): List<PurchaseDto> = transaction {
        PurchasesTable.selectAll().map {
            PurchaseDto(it[PurchasesTable.id].toString(), it[PurchasesTable.familyMemberId].toString(), it[PurchasesTable.brandId]?.toString(), it[PurchasesTable.sizeId]?.toString(), it[PurchasesTable.itemName], it[PurchasesTable.price].toDouble(), it[PurchasesTable.currency], it[PurchasesTable.storeName], it[PurchasesTable.purchasedAt].toString())
        }
    }

    fun create(req: CreatePurchaseRequest): PurchaseDto = transaction {
        val id = UUID.randomUUID()
        val date = req.purchasedAt?.let(LocalDate::parse) ?: LocalDate.now()
        PurchasesTable.insert {
            it[PurchasesTable.id] = id
            it[familyMemberId] = UUID.fromString(req.familyMemberId)
            it[brandId] = req.brandId?.let(UUID::fromString)
            it[sizeId] = req.sizeId?.let(UUID::fromString)
            it[itemName] = req.itemName.trim()
            it[price] = BigDecimal.valueOf(req.price)
            it[currency] = req.currency.uppercase()
            it[storeName] = req.storeName
            it[purchasedAt] = date
        }
        PurchaseDto(id.toString(), req.familyMemberId, req.brandId, req.sizeId, req.itemName.trim(), req.price, req.currency.uppercase(), req.storeName, date.toString())
    }

    fun update(id: UUID, req: UpdatePurchaseRequest): PurchaseDto? = transaction {
        val existing = PurchasesTable.selectAll().where { PurchasesTable.id eq id }.singleOrNull() ?: return@transaction null
        val date = req.purchasedAt?.let(LocalDate::parse) ?: existing[PurchasesTable.purchasedAt]
        PurchasesTable.update({ PurchasesTable.id eq id }) {
            it[brandId] = req.brandId?.let(UUID::fromString)
            it[sizeId] = req.sizeId?.let(UUID::fromString)
            it[itemName] = req.itemName.trim()
            it[price] = BigDecimal.valueOf(req.price)
            it[currency] = req.currency.uppercase()
            it[storeName] = req.storeName?.trim()?.ifEmpty { null }
            it[purchasedAt] = date
            it[updatedAt] = Instant.now()
        }
        PurchaseDto(id.toString(), existing[PurchasesTable.familyMemberId].toString(), req.brandId, req.sizeId, req.itemName.trim(), req.price, req.currency.uppercase(), req.storeName?.trim()?.ifEmpty { null }, date.toString())
    }

    fun delete(id: UUID): Boolean = transaction { PurchasesTable.deleteWhere { PurchasesTable.id eq id } > 0 }
}

class NoteRepository {
    fun findAll(): List<NoteDto> = transaction {
        NotesTable.selectAll().map {
            NoteDto(it[NotesTable.id].toString(), it[NotesTable.authorUserId].toString(), it[NotesTable.familyMemberId]?.toString(), it[NotesTable.title], it[NotesTable.body])
        }
    }

    fun create(req: CreateNoteRequest): NoteDto = transaction {
        val id = UUID.randomUUID()
        NotesTable.insert {
            it[NotesTable.id] = id
            it[authorUserId] = UUID.fromString(req.authorUserId)
            it[familyMemberId] = req.familyMemberId?.let(UUID::fromString)
            it[title] = req.title.trim()
            it[body] = req.body
        }
        NoteDto(id.toString(), req.authorUserId, req.familyMemberId, req.title.trim(), req.body)
    }

    fun update(id: UUID, req: UpdateNoteRequest): NoteDto? = transaction {
        val existing = NotesTable.selectAll().where { NotesTable.id eq id }.singleOrNull() ?: return@transaction null
        NotesTable.update({ NotesTable.id eq id }) {
            it[familyMemberId] = req.familyMemberId?.let(UUID::fromString)
            it[title] = req.title.trim()
            it[body] = req.body
            it[updatedAt] = Instant.now()
        }
        NoteDto(id.toString(), existing[NotesTable.authorUserId].toString(), req.familyMemberId, req.title.trim(), req.body)
    }

    fun delete(id: UUID): Boolean = transaction { NotesTable.deleteWhere { NotesTable.id eq id } > 0 }
}
