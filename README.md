![Formula 1® Companion Cover Image](assets/repo-cover.png)

# F1 Companion Backend API

![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![NestJS](https://img.shields.io/badge/nestjs-%23E0234E.svg?style=for-the-badge&logo=nestjs&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-3982CE?style=for-the-badge&logo=Prisma&logoColor=white)
![Swagger](https://img.shields.io/badge/-Swagger-%23Clojure?style=for-the-badge&logo=swagger&logoColor=white)
![MariaDB](https://img.shields.io/badge/MariaDB-003545?style=for-the-badge&logo=mariadb&logoColor=white)
![Jest](https://img.shields.io/badge/-jest-%23C21325?style=for-the-badge&logo=jest&logoColor=white)

## Table of Contents

- [Overview](#-overview)
- [Key Objectives](#-key-objectives)
- [Project Structure](#-project-structure)
- [Features & Methodology](#️features-methodology)
- [Prerequisites](#-prerequisites)
- [How to Run](#-how-to-run)
- [Scripts](#scripts)
- [Testing](#-testing)
- [API Documentation](#-api-documentation)
- [References](#references)
- [License](#license)

---

## 📖 Overview

This repository contains the source code for the **F1® Companion Backend API**,
a robust and scalable server-side application designed to power a comprehensive
Formula 1® data platform. Built with modern technologies like NestJS and Prisma,
this API serves as the backbone for any F1-related frontend application,
providing detailed and structured data about the exhilarating world of Formula 1.

The project is architected in a modular fashion, ensuring a clean separation of
concerns and making it easy to extend and maintain. From historical race data to
real-time standings, this API is the perfect starting point for building a rich
and engaging experience for F1 enthusiasts.

## 🎯 Key Objectives

- **Provide a Robust API**: Deliver a high-performance, reliable, and scalable RESTful API for F1 data.
- **Ensure Data Integrity**: Utilize Prisma and a well-defined schema to maintain data consistency and accuracy.
- **Implement Secure Authentication**: Secure endpoints with a robust authentication and authorization system using Passport.js.
- **Promote Code Quality**: Adhere to best practices with TypeScript, ESLint, and Prettier to ensure maintainable and readable code.
- **Deliver Clear Documentation**: Automatically generate interactive API documentation using Swagger (OpenAPI) for ease of use.

## 📂 Project Structure

The project follows a standard NestJS convention, with a clear separation of modules for different API resources.

```text
f1-companion-backend/
├── prisma/
│   ├── schema.prisma         # Main Prisma schema file
│   ├── seed.ts               # Database seeding script
│   └── migrations/           # Database migration history
├── src/
│   ├── main.ts               # Application entry point
│   ├── app.module.ts         # Root application module
│   ├── auth/                 # Authentication module (login, roles, guards)
│   ├── circuits/             # Circuits API module
│   ├── drivers/              # Drivers API module
│   ├── races/                # Races API module
│   ├── teams/                # Teams API module
│   └── ...                   # Other modules (competitions, standings, etc.)
├── data/
│   └── seed-data/            # JSON files for database seeding
├── test/
│   └── app.e2e-spec.ts       # End-to-end tests for the API
├── package.json              # Project dependencies and scripts
└── tsconfig.json             # TypeScript configuration
```

## 🛠️ Features & Methodology

This project is built with a focus on modern backend development practices and tools.

1. **Backend Framework**:
   - **NestJS**: A progressive Node.js framework that provides a modular architecture, dependency injection, and a robust set of features for building scalable applications.

2. **Database & ORM**:
   - **Prisma**: A next-generation ORM that ensures type-safe database access, easy migrations, and a declarative schema.
   - **MySQL**: The chosen relational database for storing F1 data.
   - **Seeding**: The database is populated with initial data using a custom seed script that reads from JSON files in the `data/seed-data` directory.

3. **Authentication & Authorization**:
   - **Passport.js**: A flexible and modular authentication middleware for Node.js.
   - **Session-based Authentication**: Manages user sessions for persistent logins.
   - **Role-based Access Control (RBAC)**: Guards are used to restrict access to certain endpoints based on user roles (e.g., ADMIN, USER).

4. **API & Data Validation**:
   - **RESTful API Design**: The API is designed following REST principles, with clear and consistent endpoints.
   - **DTOs (Data Transfer Objects)**: `class-validator` and `class-transformer` are used to define the shape of request and response data, ensuring type safety and validating incoming requests.

5. **API Documentation**:
   - **Swagger (OpenAPI)**: Interactive API documentation is automatically generated from the code, providing a clear and easy-to-use interface for exploring the API endpoints.

## 📦 Prerequisites

Ensure you have the following software installed on your local development machine.

| Tool      | Purpose                  |
| --------- | ------------------------ |
| `Node.js` | JavaScript runtime (20+) |
| `npm`     | Package manager          |
| `git`     | Version control          |
| `MySQL`   | Relational database      |

## 🚀 How to Run

Follow these steps to get the application running on your local machine.

1. **Clone the Repository**

   ```bash
   git clone https://github.com/your-github-username/f1-companion-backend.git
   cd f1-companion-backend
   ```

2. **Install Dependencies**

   ```bash
   npm install
   ```

3. **Set Up Environment Variables**
   Create a `.env` file in the root of the project and add your database connection string and a secret for session management.

   ```env
   DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DATABASE"
   API_SECRET="your-super-secret-key"
   ```

   Replace the placeholder values with your actual database credentials.

4. **Run Database Migrations**
   Apply the database schema to your database using Prisma Migrate.

   ```bash
   npx prisma migrate dev
   ```

5. **Seed the Database**
   Populate the database with the initial F1 data.

   ```bash
   npm run prisma:seed
   ```

6. **Run the Application**
   You can run the application in several modes:

   ```bash
   # Development mode with file watching
   npm run start:dev

   # Production mode
   npm run start:prod
   ```

   The application will start on `http://localhost:3000`.

## ⚙️ Scripts

| Command               | Description                               |
| --------------------- | ----------------------------------------- |
| `npm run start`       | Start in standard mode                    |
| `npm run start:dev`   | Start in development mode with hot-reload |
| `npm run start:prod`  | Start in production mode                  |
| `npm run build`       | Build the application                     |
| `npm run test`        | Run unit tests                            |
| `npm run test:e2e`    | Run end-to-end tests                      |
| `npm run prisma:seed` | Seed database with F1 data                |
| `npx prisma studio`   | Open Prisma Studio GUI                    |

## 🧪 Testing

This project uses Jest for both unit and end-to-end (e2e) tests.

```bash
# Run unit tests
npm run test

# Run e2e tests
npm run test:e2e

# Get a test coverage report
npm run test:cov
```

## 📄 API Documentation

Once the application is running, you can access the interactive Swagger UI documentation at:

**[http://localhost:3000/docs](http://localhost:3000/docs)**

This documentation provides detailed information about all available endpoints,
including request parameters, response schemas, and authentication requirements.

## Acknowledgments

- [NestJS](https://nestjs.com/) - Progressive Node.js framework
- [Prisma](https://www.prisma.io/) - Next-generation ORM
- [Passport.js](http://www.passportjs.org/) - Authentication middleware
- Formula 1® - All F1 trademarks and copyrights belong to Formula One Licensing BV

## License

This project is licensed under the LGPL-3.0-or-later License. See the
[LICENSE](LICENSE) file for details.
