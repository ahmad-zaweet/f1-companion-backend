import { PaginatedResponseDto } from "@/common/dto/paginated-response.dto"

export interface PaginateParams {
  skip?: number
  take?: number
}

export async function paginate<TSource, TResult>(
  params: PaginateParams & {
    findMany: () => Promise<TSource[]>
    count: () => Promise<number>
  },
  mapFn: (item: TSource) => TResult,
): Promise<PaginatedResponseDto<TResult>> {
  const { skip, take, findMany, count } = params

  const [data, total] = await Promise.all([findMany(), count()])

  return {
    data: data.map(mapFn),
    total,
    skip: skip ?? 0,
    take: take ?? total,
  }
}
