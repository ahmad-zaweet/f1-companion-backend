import {
  Prisma,
  PrismaClient,
  Role,
  Status,
  Type,
  RaceFastestLap,
} from '@prisma/client';
import * as fs from 'fs';
import * as process from 'process';
import * as argon2 from 'argon2';
import { faker } from '@faker-js/faker';

const prisma = new PrismaClient();

const fakerUser = (): Prisma.UserCreateInput => {
  const firstName = faker.person.firstName();
  const lastName = faker.person.lastName();
  const name = faker.person.fullName({
    firstName: firstName,
    lastName: lastName,
  });
  const username = faker.internet.displayName({
    firstName: firstName,
    lastName: lastName,
  });
  const password = faker.internet.password({ length: 12 });

  return {
    name: name,
    username: username,
    password: password,
    role: 'USER',
  };
};

const createCompetitionsDataFromJSON = async (jsonFilePath: string) => {
  const competitionsData = await JSON.parse(
    <string>(<unknown>fs.readFileSync(jsonFilePath)),
  );

  return prisma.competition.createMany({
    data: competitionsData['competitions'],
    skipDuplicates: true,
  });
};

const createTeamsDataFromJSON = async (jsonFilePath: string) => {
  const teamsData = await JSON.parse(
    <string>(<unknown>fs.readFileSync(jsonFilePath)),
  );

  return prisma.team.createMany({
    data: teamsData['teams'],
    skipDuplicates: true,
  });
};

const createCircuitsDataFromJSON = async (jsonFilePath: string) => {
  const circuitsData = JSON.parse(
    <string>(<unknown>fs.readFileSync(jsonFilePath)),
  );

  return prisma.circuit.createMany({
    data: circuitsData['circuits'],
    skipDuplicates: true,
  });
};

const createNationalitiesDataFromJSON = async (jsonFilePath: string) => {
  const nationalitiesData = await JSON.parse(
    <string>(<unknown>fs.readFileSync(jsonFilePath)),
  );

  return prisma.nationality.createMany({
    data: nationalitiesData,
    skipDuplicates: true,
  });
};

const createCountriesDataFromJSON = async (jsonFilePath: string) => {
  const countriesData = await JSON.parse(
    <string>(<unknown>fs.readFileSync(jsonFilePath)),
  );

  return prisma.country.createMany({
    data: countriesData,
    skipDuplicates: true,
  });
};

const createDriversDataFromJSON = async (jsonFilePath: string) => {
  const driversData = await JSON.parse(
    <string>(<unknown>fs.readFileSync(jsonFilePath)),
  );

  driversData.drivers.forEach((v: any) => delete v.teams);

  return prisma.driver.createMany({
    data: driversData.drivers,
    skipDuplicates: true,
  });
};

const createRacesDataFromJSON = async (jsonFilePath: string) => {
  const racesData = await JSON.parse(
    fs.readFileSync(jsonFilePath) as unknown as string,
  );
  const racesFastestLaps: RaceFastestLap[] = [];

  const updatedRacesData = racesData.races.map((race: any) => {
    race.competitionID = race.competition.id;
    delete race.competition;

    race.circuitID = race.circuit.id;
    delete race.circuit;

    delete race.timezone;

    switch (race.status) {
      case 'Completed':
        race.status = Status.COMPLETED;
        break;

      case 'Scheduled':
        race.status = Status.SCHEDULED;
        break;

      case 'Live':
        race.status = Status.LIVE;
        break;

      case 'Cancelled':
        race.status = Status.CANCELLED;
        break;

      case 'Postponed':
        race.status = Status.POSTPONED;
        break;
    }

    switch (race.type) {
      case '1st Practice':
        race.type = Type.FIRST_FREE_PRACTICE;
        break;

      case '2nd Practice':
        race.type = Type.SECOND_FREE_PRACTICE;
        break;

      case '3rd Practice':
        race.type = Type.THIRD_FREE_PRACTICE;
        break;

      case 'Race':
        race.type = Type.RACE;
        break;

      case '1st Qualifying':
        race.type = Type.FIRST_QUALIFYING;
        break;

      case '2nd Qualifying':
        race.type = Type.SECOND_QUALIFYING;
        break;

      case '3rd Qualifying':
        race.type = Type.THIRD_QUALIFYING;
        break;

      case 'Sprint':
        race.type = Type.SPRINT;
        break;

      case '1st Sprint Shootout':
        race.type = Type.FIRST_SPRINT_SHOOTOUT;
        break;

      case '2nd Sprint Shootout':
        race.type = Type.SECOND_SPRINT_SHOOTOUT;
        break;

      case '3rd Sprint Shootout':
        race.type = Type.THIRD_SPRINT_SHOOTOUT;
        break;
    }

    if (race.fastest_lap.time && race.fastest_lap.driver.id) {
      racesFastestLaps.push({
        raceID: race.id,
        driverID: race.fastest_lap.driver.id,
        time: race.fastest_lap.time,
      });
    }

    delete race.fastest_lap;

    if (!race.distance) delete race.distance;
    else {
      race.distance = race.distance.replace(/[^0-9.]+/g, '');
    }

    return race;
  });

  await prisma.race.createMany({
    data: updatedRacesData,
    skipDuplicates: true,
  });
  return prisma.raceFastestLap.createMany({
    data: racesFastestLaps,
  });
};

const createTeamsStandingsDataFromJSON = async (jsonFilePath: string) => {
  const teamsStandingsData = await JSON.parse(
    fs.readFileSync(jsonFilePath) as unknown as string,
  );

  const teamsStandings = teamsStandingsData.teamsStandings.map(
    (standing: any) => {
      return {
        teamID: standing.team.id,
        points: standing.points,
        season: standing.season,
      };
    },
  );

  await prisma.teamStandings.createMany({
    data: teamsStandings,
  });
};

const createDriversStandingsDataFromJSON = async (jsonFilePath: string) => {
  const driversStandingsData = await JSON.parse(
    fs.readFileSync(jsonFilePath) as unknown as string,
  );

  await prisma.driverStandings.createMany({
    data: driversStandingsData.driversStandings,
    skipDuplicates: true,
  });
};

const createTeamsDriverLineupsDataFromJSON = async (jsonFilePath: string) => {
  const teamsDriverLineupsData = await JSON.parse(
    fs.readFileSync(jsonFilePath) as unknown as string,
  );

  await prisma.teamDriversLineup.createMany({
    data: teamsDriverLineupsData.teamsDriverLineups,
    skipDuplicates: true,
  });
};

async function main() {
  const adminData = JSON.parse(process.env.ADMIN_ACCOUNT!);
  await prisma.user.upsert({
    where: {
      username: <string>adminData.username,
    },
    update: {},
    create: {
      name: adminData.username.match(/[A-Z][a-z]+/g).join(' '),
      username: <string>adminData.username,
      password: await argon2.hash(<string>adminData.password),
      role: <Role>adminData.role,
    },
  });

  const users = [];
  const fakerRounds = 10;
  for (let i = 0; i < fakerRounds; i++) {
    const { name, username, password, role } = fakerUser();

    users.push({
      name: name,
      username: username,
      password: password,
    });

    const hashedPassword = await argon2.hash(password);
    await prisma.user.create({
      data: {
        name,
        username,
        password: hashedPassword,
        role,
      },
    });
    const usersData = {
      users: users,
    };

    fs.writeFileSync(
      'data/users-data.json',
      JSON.stringify(usersData, null, 4),
    );

    await createNationalitiesDataFromJSON(
      './data/seed-data/nationalities.json',
    );
    await createCountriesDataFromJSON('./data/seed-data/countries.json');

    await createCircuitsDataFromJSON('./data/seed-data/f1-circuits.json');

    await createTeamsDataFromJSON('./data/seed-data/f1-teams.json');

    await createCompetitionsDataFromJSON(
      './data/seed-data/f1-competitions.json',
    );
    await createDriversDataFromJSON('./data/seed-data/f1-2023-drivers.json');
  }

  await createRacesDataFromJSON('./data/seed-data/f1-2023-races.json');

  await createTeamsStandingsDataFromJSON(
    './data/seed-data/f1-2023-teams-standings.json',
  );

  await createDriversStandingsDataFromJSON(
    './data/seed-data/f1-2023-drivers-standings.json',
  );

  await createTeamsDriverLineupsDataFromJSON(
    './data/seed-data/f1-2023-teams-drivers-lineups.json',
  );
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    process.exit(1);
  });
