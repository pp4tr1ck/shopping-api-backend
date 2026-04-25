import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CreateUserDto } from './dto/create-user.dto';
import { LoginUserDto } from './dto/login-user.dto';
import { JwtAuthGuard } from './jwt-auth.guard';
import { UserService } from './user.service';

@ApiTags('users')
@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @ApiOperation({ summary: 'Register a new user' })
  @ApiBody({ type: CreateUserDto })
  @Post()
  create(@Body() body: CreateUserDto) {
    return this.userService.create(body);
  }

  @ApiOperation({ summary: 'Login and receive JWT access token' })
  @ApiBody({ type: LoginUserDto })
  @Post('login')
  login(@Body() body: LoginUserDto) {
    return this.userService.login(body);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Check protected token access' })
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  profile() {
    return { message: 'You can access this route because token is valid' };
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'List users' })
  @UseGuards(JwtAuthGuard)
  @Get()
  findAll(@Query() query: { name?: string; email?: string }) {
    return this.userService.findAll(query);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get user by id' })
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.userService.findOne(id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Delete user by id' })
  @UseGuards(JwtAuthGuard)
  @Delete(':id')
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.userService.remove(id);
  }

  @ApiBearerAuth()
  @ApiOperation({ summary: 'Update user by id' })
  @UseGuards(JwtAuthGuard)
  @Patch(':id')
  update(@Param('id', ParseIntPipe) id: number, @Body() body: any) {
    return this.userService.update(id, body);
  }
}
