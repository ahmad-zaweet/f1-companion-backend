import { PartialType } from '@nestjs/swagger';
import { CreateCircuitBodyDto } from './create-circuit.body.dto';

export class UpdateCircuitDto extends PartialType(CreateCircuitBodyDto) {}
