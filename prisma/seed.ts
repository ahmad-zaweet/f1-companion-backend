/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */

import "dotenv/config"
import { faker } from "@faker-js/faker"
import { PrismaMariaDb } from "@prisma/adapter-mariadb"
import * as argon2 from "argon2"
import * as fs from "fs"
import * as path from "path"
import * as process from "process"
import {
  Prisma,
  PrismaClient,
  RaceFastestLap,
  Role,
  Status,
  Type,
} from "@/generated/prisma/client"

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST,
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  connectionLimit: 5,
})

const prisma = new PrismaClient({ adapter })

const readJsonFile = <T>(filePath: string): T => {
  const absolutePath = path.resolve(filePath)
  const fileContent = fs.readFileSync(absolutePath, "utf-8")
  return JSON.parse(fileContent) as T
}

const fakerUser = (): Prisma.UserCreateInput => {
  const firstName = faker.person.firstName()
  const lastName = faker.person.lastName()
  const name = faker.person.fullName({ firstName, lastName })
  const username = faker.internet.displayName({ firstName, lastName })
  const password = faker.internet.password({ length: 12 })

  return {
    name,
    username,
    password,
    role: "USER",
  }
}

const createCompetitions = async (filePath: string) => {
  const { competitions } = readJsonFile<{
    competitions: Prisma.CompetitionCreateManyInput[]
  }>(filePath)
  return prisma.competition.createMany({
    data: competitions,
    skipDuplicates: true,
  })
}

const createTeams = async (filePath: string) => {
  const { teams } = readJsonFile<{ teams: Prisma.TeamCreateManyInput[] }>(
    filePath,
  )
  return prisma.team.createMany({ data: teams, skipDuplicates: true })
}

const createCircuits = async (filePath: string) => {
  const { circuits } = readJsonFile<{
    circuits: Prisma.CircuitCreateManyInput[]
  }>(filePath)
  return prisma.circuit.createMany({ data: circuits, skipDuplicates: true })
}

const createNationalities = async (filePath: string) => {
  const nationalities =
    readJsonFile<Prisma.NationalityCreateManyInput[]>(filePath)
  return prisma.nationality.createMany({
    data: nationalities,
    skipDuplicates: true,
  })
}

const createCountries = async (filePath: string) => {
  const countries = readJsonFile<Prisma.CountryCreateManyInput[]>(filePath)
  return prisma.country.createMany({ data: countries, skipDuplicates: true })
}

const createDrivers = async (filePath: string) => {
  const { drivers } = readJsonFile<{
    drivers: { teams?: any[] }[]
  }>(filePath)
  drivers.forEach((d) => delete d.teams)
  await prisma.driver.createMany({
    data: drivers as Prisma.DriverCreateManyInput[],
    skipDuplicates: true,
  })
}

const createRaces = async (filePath: string) => {
  const { races } = readJsonFile<{ races: any[] }>(filePath)
  const racesFastestLaps: RaceFastestLap[] = []

  const updatedRacesData = races.map((race) => {
    race.competitionID = race.competition.id
    delete race.competition
    race.circuitID = race.circuit.id
    delete race.circuit
    delete race.timezone

    const statusMap: Record<string, Status> = {
      Completed: Status.COMPLETED,
      Scheduled: Status.SCHEDULED,
      Live: Status.LIVE,
      Cancelled: Status.CANCELLED,
      Postponed: Status.POSTPONED,
    }
    race.status = statusMap[race.status] || race.status

    const typeMap: Record<string, Type> = {
      "1st Practice": Type.FIRST_FREE_PRACTICE,
      "2nd Practice": Type.SECOND_FREE_PRACTICE,
      "3rd Practice": Type.THIRD_FREE_PRACTICE,
      Race: Type.RACE,
      "1st Qualifying": Type.FIRST_QUALIFYING,
      "2nd Qualifying": Type.SECOND_QUALIFYING,
      "3rd Qualifying": Type.THIRD_QUALIFYING,
      Sprint: Type.SPRINT,
      "1st Sprint Shootout": Type.FIRST_SPRINT_SHOOTOUT,
      "2nd Sprint Shootout": Type.SECOND_SPRINT_SHOOTOUT,
      "3rd Sprint Shootout": Type.THIRD_SPRINT_SHOOTOUT,
    }
    race.type = typeMap[race.type] || race.type

    if (race.fastest_lap?.time && race.fastest_lap?.driver?.id) {
      racesFastestLaps.push({
        raceID: race.id,
        driverID: race.fastest_lap.driver.id,
        time: race.fastest_lap.time,
      })
    }
    delete race.fastest_lap

    if (race.distance) {
      race.distance = race.distance.replace(/[^0-9.]+/g, "")
    } else {
      delete race.distance
    }

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return race
  })

  await prisma.race.createMany({
    data: updatedRacesData,
    skipDuplicates: true,
  })

  return prisma.raceFastestLap.createMany({
    data: racesFastestLaps,
    skipDuplicates: true,
  })
}

const createTeamsStandings = async (filePath: string) => {
  const { teamsStandings } = readJsonFile<{ teamsStandings: any[] }>(filePath)
  const standings = teamsStandings.map((s) => ({
    teamID: s.team.id,
    points: s.points,
    season: s.season,
  }))
  await prisma.teamStandings.createMany({
    data: standings,
    skipDuplicates: true,
  })
}

const createDriversStandings = async (filePath: string) => {
  const { driversStandings } = readJsonFile<{
    driversStandings: Prisma.DriverStandingsCreateManyInput[]
  }>(filePath)
  await prisma.driverStandings.createMany({
    data: driversStandings,
    skipDuplicates: true,
  })
}

const createTeamsDriverLineups = async (filePath: string) => {
  const { teamsDriverLineups } = readJsonFile<{
    teamsDriverLineups: Prisma.TeamDriversLineupCreateManyInput[]
  }>(filePath)
  await prisma.teamDriversLineup.createMany({
    data: teamsDriverLineups,
    skipDuplicates: true,
  })
}

const createAdminUser = async () => {
  const { ADMIN_USERNAME, ADMIN_PASSWORD } = process.env

  if (!ADMIN_USERNAME || !ADMIN_PASSWORD) {
    console.warn(
      "⚠️ Admin credentials are not fully set in environment variables (ADMIN_USERNAME, ADMIN_PASSWORD). Skipping admin creation.",
    )
    return
  }

  const name = ADMIN_USERNAME.match(/[A-Z][a-z]+/g)?.join(" ") || ADMIN_USERNAME

  await prisma.user.upsert({
    where: { username: ADMIN_USERNAME },
    update: {},
    create: {
      name,
      username: ADMIN_USERNAME,
      password: await argon2.hash(ADMIN_PASSWORD),
      role: Role.ADMIN,
    },
  })
}

const createFakeUsers = async (shouldWriteToFile: boolean) => {
  const users = []
  const fakerRounds = 10
  for (let i = 0; i < fakerRounds; i++) {
    const { name, username, password, role } = fakerUser()

    users.push({ name, username, password })

    const hashedPassword = await argon2.hash(password)
    await prisma.user.create({
      data: {
        name,
        username,
        password: hashedPassword,
        role: role as Role,
      },
    })
  }

  if (shouldWriteToFile) {
    const usersData = { users }
    fs.writeFileSync("data/users-data.json", JSON.stringify(usersData, null, 4))
  }
}

const seedStaticData = async () => {
  await createNationalities("./data/seed-data/nationalities.json")
  await createCountries("./data/seed-data/countries.json")
  await createCircuits("./data/seed-data/f1-circuits.json")
  await createTeams("./data/seed-data/f1-teams.json")
  await createCompetitions("./data/seed-data/f1-competitions.json")
  await createDrivers("./data/seed-data/f1-2024-drivers.json")
  await createDrivers("./data/seed-data/f1-2023-drivers.json")
  await createDrivers("./data/seed-data/f1-2022-drivers.json")
  await createRaces("./data/seed-data/f1-2022-races.json")
  await createRaces("./data/seed-data/f1-2023-races.json")
  await createRaces("./data/seed-data/f1-2024-races.json")
  await createTeamsStandings("./data/seed-data/f1-2022-teams-standings.json")
  await createTeamsStandings("./data/seed-data/f1-2023-teams-standings.json")
  await createTeamsStandings("./data/seed-data/f1-2024-teams-standings.json")
  await createDriversStandings(
    "./data/seed-data/f1-2022-drivers-standings.json",
  )
  await createDriversStandings(
    "./data/seed-data/f1-2023-drivers-standings.json",
  )
  await createDriversStandings(
    "./data/seed-data/f1-2024-drivers-standings.json",
  )
  await createTeamsDriverLineups(
    "./data/seed-data/f1-2022-teams-drivers-lineups.json",
  )
  await createTeamsDriverLineups(
    "./data/seed-data/f1-2023-teams-drivers-lineups.json",
  )
  await createTeamsDriverLineups(
    "./data/seed-data/f1-2024-teams-drivers-lineups.json",
  )
}

async function main() {
  const args = process.argv.slice(2)
  const shouldWriteUserData = !args.includes("--no-write-user-data")

  await createAdminUser()
  await createFakeUsers(shouldWriteUserData)
  await seedStaticData()
}

main()
  .then(async () => {
    await prisma.$disconnect()
    console.log("🌱 Database seeding completed successfully.")
  })
  .catch(async (e) => {
    console.error("❌ An error occurred during database seeding:", e)
    await prisma.$disconnect()
    process.exit(1)
  })
