import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Query,
  UseGuards,
  UseInterceptors,
  UploadedFiles,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { ItemsService } from './items.service';
import { CreateItemDto } from './dto/create-item.dto';
import { ClaimItemDto } from './dto/claim-item.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User, UserRole } from '../users/entities/user.entity';
import { extname } from 'path';
import { v4 as uuidv4 } from 'uuid';

@Controller('items')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ItemsController {
  constructor(private readonly itemsService: ItemsService) {}

  @Post()
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  @UseInterceptors(
    FilesInterceptor('images', 10, {
      storage: diskStorage({
        destination: './uploads/items',
        filename: (req, file, cb) => {
          const uniqueName = `${uuidv4()}${extname(file.originalname)}`;
          cb(null, uniqueName);
        },
      }),
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|gif)$/)) {
          return cb(new Error('Only image files are allowed'), false);
        }
        cb(null, true);
      },
    }),
  )
  create(
    @Body() createItemDto: CreateItemDto,
    @CurrentUser() user: User,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    return this.itemsService.create(createItemDto, user);
  }

  @Get()
  findAll(
    @Query('campusId') campusId?: string,
    @Query('status') status?: string,
  ) {
    return this.itemsService.findAll(campusId, status);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.itemsService.findOne(id);
  }

  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  update(
    @Param('id') id: string,
    @Body() updateItemDto: Partial<CreateItemDto>,
    @CurrentUser() user: User,
  ) {
    return this.itemsService.update(id, updateItemDto, user);
  }

  @Post(':id/claim')
  @Roles(UserRole.ADMIN, UserRole.STAFF)
  claim(
    @Param('id') id: string,
    @Body() claimItemDto: ClaimItemDto,
    @CurrentUser() user: User,
  ) {
    return this.itemsService.claim(id, claimItemDto, user);
  }

  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string, @CurrentUser() user: User) {
    return this.itemsService.remove(id, user);
  }
}
