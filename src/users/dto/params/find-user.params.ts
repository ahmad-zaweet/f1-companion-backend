import { IsNotEmpty, IsString } from 'class-validator';

export class FindUserParams {
  @IsString()
  @IsNotEmpty()
  username: string;
}
