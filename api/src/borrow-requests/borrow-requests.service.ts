import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BorrowStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBorrowRequestDto } from "./dto/create-borrow-request.dto";
import { UpdateBorrowRequestDto } from "./dto/update-borrow-request.dto";
import { calculateFine } from "./fine-calculator";

const LOAN_PERIOD_DAYS = 14;
const FINE_RATE_PER_DAY = 1;

@Injectable()
export class BorrowRequestsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBorrowRequestDto) {
    if (dto.bookId !== undefined && dto.bookIds !== undefined) {
      throw new BadRequestException("Provide bookId or bookIds, not both.");
    }

    const bookIds = dto.bookIds ?? (dto.bookId === undefined ? [] : [dto.bookId]);
    if (bookIds.length === 0) {
      throw new BadRequestException("At least one book ID is required.");
    }

    return this.prisma.$transaction(async (transaction) => {
      const books = await transaction.book.findMany({
        where: { id: { in: bookIds } },
        select: { id: true },
      });
      if (books.length !== bookIds.length) {
        throw new NotFoundException("One or more requested books could not be found.");
      }

      return Promise.all(
        bookIds.map((bookId) =>
          transaction.borrowRequest.create({
            data: { userId, bookId },
            include: { book: true },
          }),
        ),
      );
    });
  }

  findMine(userId: number) {
    return this.prisma.borrowRequest.findMany({
      where: { userId },
      include: { book: true },
      orderBy: { requestedAt: "desc" },
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      include: { book: true, user: { select: { id: true, email: true } } },
      orderBy: { requestedAt: "desc" },
    });
  }

  async update(id: number, dto: UpdateBorrowRequestDto) {
    return this.prisma.$transaction(async (transaction) => {
      const request = await transaction.borrowRequest.findUnique({ where: { id } });
      if (!request) throw new NotFoundException("Borrow request not found.");

      if (dto.status === BorrowStatus.APPROVED) {
        if (request.status !== BorrowStatus.PENDING) {
          throw new ConflictException("Only pending requests can be approved.");
        }

        const inventoryUpdate = await transaction.book.updateMany({
          where: { id: request.bookId, availableCopies: { gt: 0 } },
          data: { availableCopies: { decrement: 1 } },
        });
        if (inventoryUpdate.count !== 1) {
          throw new ConflictException("No copies of this book are currently available.");
        }

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + LOAN_PERIOD_DAYS);
        const update = await transaction.borrowRequest.updateMany({
          where: { id, status: BorrowStatus.PENDING },
          data: { status: BorrowStatus.APPROVED, dueDate },
        });
        if (update.count !== 1) {
          throw new ConflictException("This borrow request has already been updated.");
        }
      } else if (dto.status === BorrowStatus.REJECTED) {
        if (request.status !== BorrowStatus.PENDING) {
          throw new ConflictException("Only pending requests can be rejected.");
        }
        const update = await transaction.borrowRequest.updateMany({
          where: { id, status: BorrowStatus.PENDING },
          data: { status: BorrowStatus.REJECTED },
        });
        if (update.count !== 1) {
          throw new ConflictException("This borrow request has already been updated.");
        }
      } else if (dto.status === BorrowStatus.RETURNED) {
        if (request.status !== BorrowStatus.APPROVED || !request.dueDate) {
          throw new ConflictException("Only approved requests with a due date can be returned.");
        }

        const returnedAt = new Date();
        const fineAmount = new Prisma.Decimal(
          calculateFine(request.dueDate, returnedAt, FINE_RATE_PER_DAY),
        );
        const update = await transaction.borrowRequest.updateMany({
          where: { id, status: BorrowStatus.APPROVED },
          data: { status: BorrowStatus.RETURNED, returnedAt, fineAmount },
        });
        if (update.count !== 1) {
          throw new ConflictException("This borrow request has already been updated.");
        }
        await transaction.book.update({
          where: { id: request.bookId },
          data: { availableCopies: { increment: 1 } },
        });
      } else {
        throw new BadRequestException("Unsupported borrow request status transition.");
      }

      return transaction.borrowRequest.findUniqueOrThrow({
        where: { id },
        include: { book: true, user: { select: { id: true, email: true } } },
      });
    });
  }
}
