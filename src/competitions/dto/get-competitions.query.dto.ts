import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger"
import { Prisma } from "@prisma/client"
import {
  IsBoolean,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
} from "class-validator"
import { BaseGetEntitiesDto } from "../../base-dto/base-get-entities.dto"

const columnsNames =
  Prisma.dmmf.datamodel.models
    .find((model) => model.name === "Competition")
    ?.fields.map((field) => field.name) ?? []

export class GetCompetitionsDto extends BaseGetEntitiesDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: "The country to filter by",
    example: "Australia",
    required: false,
  })
  country?: string

  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @ApiProperty({
    description: "The city to filter by",
    example: "Melbourne",
    required: false,
  })
  city?: string

  @ApiPropertyOptional({
    name: "sortBy",
    enum: columnsNames,
    default: columnsNames[columnsNames.indexOf("id")],
    description:
      "Determines the sorting order of the response based on specified column names. Defaults to sorting by the `id` column.",
  })
  @IsOptional()
  @IsIn(columnsNames)
  sortBy?: string

  @ApiPropertyOptional({
    description: "Whether to include the circuit for each competition.",
    example: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  includeCircuit?: boolean = false

  @ApiPropertyOptional({
    description: "Whether to include the races for each competition.",
    example: false,
    default: false,
  })
  @IsBoolean()
  @IsOptional()
  includeRaces?: boolean = false
}
