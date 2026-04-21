import { Controller, Post, Body } from '@nestjs/common';
import { AuthService } from './auth.service';
import { loginDto, SignUpDto } from './dto/create-auth.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) { }

  @Post('register')
  register(@Body() dto: SignUpDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  login(@Body() dto: loginDto) {
    return this.authService.Login(dto);
  }

}
