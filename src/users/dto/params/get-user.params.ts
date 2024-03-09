import { IsNotEmpty, IsUUID } from 'class-validator';

export class GetUserParams {
  @IsUUID(4)
  @IsNotEmpty()
  userID: string;
}
