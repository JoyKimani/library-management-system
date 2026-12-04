import {
  ConflictException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { BookingStatus, Prisma } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { CreateBookingDto } from "./dto/create-booking.dto";

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: number, dto: CreateBookingDto) {
    if (dto.endTime <= dto.startTime) {
      throw new ConflictException("Booking end time must be later than start time.");
    }

    const date = new Date(`${dto.date}T00:00:00.000Z`);
    try {
      return await this.prisma.$transaction(
        async (transaction) => {
          const space = await transaction.space.findUnique({
            where: { id: dto.spaceId },
            select: { id: true },
          });
          if (!space) throw new NotFoundException("Space not found.");

          const conflict = await transaction.booking.findFirst({
            where: {
              spaceId: dto.spaceId,
              date,
              status: { not: BookingStatus.CANCELLED },
              startTime: { lt: dto.endTime },
              endTime: { gt: dto.startTime },
            },
          });
          if (conflict) {
            throw new ConflictException("This space is already booked during that time.");
          }

          return transaction.booking.create({
            data: {
              userId,
              spaceId: dto.spaceId,
              date,
              startTime: dto.startTime,
              endTime: dto.endTime,
            },
            include: { space: true },
          });
        },
        { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
      );
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2034") {
        throw new ConflictException("This space was booked concurrently. Please choose another time.");
      }
      throw error;
    }
  }

  findAll() {
    return this.prisma.booking.findMany({
      include: {
        space: true,
        user: { select: { id: true, email: true } },
      },
      orderBy: [{ date: "asc" }, { startTime: "asc" }],
    });
  }
}
