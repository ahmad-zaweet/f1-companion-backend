import { registerAs } from "@nestjs/config"

export default registerAs("swagger", () => ({
  title: "F1® Companion Backend API",
  description:
    "The F1® Companion Backend API, built with NestJS framework and leveraging Prisma for ORM, " +
    "is designed to power the F1® Companion website, a comprehensive platform for Formula 1® enthusiasts." +
    "This API provides data on F1® races, including detailed schedules, driver profiles, " +
    "constructor information, current standings and circuits information. " +
    "Our API serves as your gateway to the thrilling world of Formula 1®.",
  version: "1.0.0",
  authTag: {
    name: "Auth",
    description:
      "Manage all authentication and authorization operations within the API. It includes endpoints for user registration, user login, and security measures to ensure that API access is restricted to authorized users only. It is crucial for managing access control and securing user data.",
  },
  circuitsTag: {
    name: "Circuits",
    description:
      "Manage circuits, including creating, updating, retrieving, and deleting circuits records. It provides endpoints for various operations related to circuits, ensuring that users can interact with circuits data effectively.",
  },
  competitionsTag: {
    name: "Competitions",
    description:
      "Manage competitions including creating, updating, retrieving and deleting competitions records. It provides endpoints for various operations related to competitions, ensuring that users can interact with competitions data effectively.",
  },
  driversStandingsTag: {
    name: "Drivers Standings",
    description:
      "Manage driver standings, including creating, updating, retrieving, and deleting driver standings records. It provides endpoints for various operations related to driver standings, ensuring that users can interact with driver standings data effectively.",
  },
  teamsStandingsTag: {
    name: "Teams Standings",
    description:
      "Manage team standings, including creating, updating, retrieving, and deleting team standings records. It provides endpoints for various operations related to team standings, ensuring that users can interact with team standings data effectively.",
  },
  teamsDriversLineupsTag: {
    name: "Teams Drivers Lineups",
    description:
      "Manage teams drivers lineups, including creating, updating, retrieving, and deleting team standings records. It provides endpoints for various operations related to teams drivers lineups, ensuring that users can interact with teams drivers lineups data effectively.",
  },
  analyticsTag: {
    name: "Analytics",
    description:
      "Provides complex analytics and data aggregations, including driver career summaries, season overviews, and head-to-head comparisons. It leverages historical data to offer deep insights into Formula 1® performance.",
  },
  usersTag: {
    name: "Users",
    description:
      "Manage users, including creating, updating, retrieving and deleting users. It provides endpoints for various operation related operations related to users, ensuring that user data are properly managed.",
  },
}))
