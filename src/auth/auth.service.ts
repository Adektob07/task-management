import { ConflictException, Injectable, InternalServerErrorException, NotFoundException, UnauthorizedException } from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { InjectRepository } from '@nestjs/typeorm';
import { User } from './user.entity';
import { Repository } from 'typeorm';
import { AuthCredentialsDto } from './dto/auth.credentials.dto';
import * as bcrypt from 'bcrypt';
import { jwtPayload } from './jwt-payload';

@Injectable()
export class AuthService{
    constructor(
        @InjectRepository(User)
        private userRepository: Repository<User>,
        private jwtService: JwtService
       ) {}

       async signup(authCredentialsDto: AuthCredentialsDto): Promise<void> {
            const { username, password } = authCredentialsDto;

            const hashPword = await bcrypt.hash(password, 12)

            const newUser = new User();
            newUser.username = username;
            newUser.password = hashPword;

            try{
                await newUser.save();
            } catch (err) {
                if (err.sqlState === '23000') {
                    throw new ConflictException('Username already exist')
                } else {
                    throw new InternalServerErrorException();
                }
            }
       }

       async signIn(authCredentialsDto: AuthCredentialsDto): Promise<{ accessToken: string }>{
            const { username, password } = authCredentialsDto;

            const user = await this.userRepository.findOneBy({ username });
            if (!user) {
                throw new UnauthorizedException('Invalid Credentials');
            }

            const matchPassword = await bcrypt.compare(password, user.password);

            if(!matchPassword) {
                throw new UnauthorizedException('Invalid Credentials');
            }

            const payload: jwtPayload = { username };
            const accessToken = this.jwtService.sign(payload);

            return { accessToken };
       }
}