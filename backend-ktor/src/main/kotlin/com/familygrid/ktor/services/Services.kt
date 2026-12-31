package com.familygrid.ktor.services

import com.familygrid.ktor.models.*
import com.familygrid.ktor.repositories.*
import java.util.UUID

class NotFoundException(message: String) : RuntimeException(message)

class FamilyGridService(
    private val users: UserRepository = UserRepository(),
    private val members: FamilyMemberRepository = FamilyMemberRepository(),
    private val measurements: MeasurementRepository = MeasurementRepository(),
    private val brands: BrandRepository = BrandRepository(),
    private val sizes: SizeRepository = SizeRepository(),
    private val purchases: PurchaseRepository = PurchaseRepository(),
    private val notes: NoteRepository = NoteRepository(),
) {
    fun listUsers() = users.findAll()
    fun getUser(id: UUID) = users.findById(id) ?: throw NotFoundException("User not found: $id")
    fun createUser(req: CreateUserRequest) = users.create(req)
    fun deleteUser(id: UUID) { if (!users.delete(id)) throw NotFoundException("User not found: $id") }

    fun listMembers() = members.findAll()
    fun createMember(req: CreateFamilyMemberRequest) = members.create(req)
    fun updateMember(id: UUID, req: UpdateFamilyMemberRequest) = members.update(id, req) ?: throw NotFoundException("Family member not found: $id")
    fun deleteMember(id: UUID) { if (!members.delete(id)) throw NotFoundException("Family member not found: $id") }

    fun listMeasurements() = measurements.findAll()
    fun createMeasurement(req: CreateMeasurementRequest) = measurements.create(req)
    fun updateMeasurement(id: UUID, req: UpdateMeasurementRequest) = measurements.update(id, req) ?: throw NotFoundException("Measurement not found: $id")
    fun deleteMeasurement(id: UUID) { if (!measurements.delete(id)) throw NotFoundException("Measurement not found: $id") }

    fun listBrands() = brands.findAll()
    fun createBrand(req: CreateBrandRequest) = brands.create(req)
    fun updateBrand(id: UUID, req: UpdateBrandRequest) = brands.update(id, req) ?: throw NotFoundException("Brand not found: $id")
    fun deleteBrand(id: UUID) { if (!brands.delete(id)) throw NotFoundException("Brand not found: $id") }

    fun listSizes() = sizes.findAll()
    fun createSize(req: CreateSizeRequest) = sizes.create(req)
    fun updateSize(id: UUID, req: UpdateSizeRequest) = sizes.update(id, req) ?: throw NotFoundException("Size not found: $id")
    fun deleteSize(id: UUID) { if (!sizes.delete(id)) throw NotFoundException("Size not found: $id") }

    fun listPurchases() = purchases.findAll()
    fun createPurchase(req: CreatePurchaseRequest) = purchases.create(req)
    fun updatePurchase(id: UUID, req: UpdatePurchaseRequest) = purchases.update(id, req) ?: throw NotFoundException("Purchase not found: $id")
    fun deletePurchase(id: UUID) { if (!purchases.delete(id)) throw NotFoundException("Purchase not found: $id") }

    fun listNotes() = notes.findAll()
    fun createNote(req: CreateNoteRequest) = notes.create(req)
    fun updateNote(id: UUID, req: UpdateNoteRequest) = notes.update(id, req) ?: throw NotFoundException("Note not found: $id")
    fun deleteNote(id: UUID) { if (!notes.delete(id)) throw NotFoundException("Note not found: $id") }
}
