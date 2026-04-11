![Formula 1® Companion Cover Image](assets/repo-cover.png)

# F1® Companion Backend API

[![pipeline status](https://gitlab.com/AhmadZaweet/f1-companion-backend/badges/main/pipeline.svg)](https://gitlab.com/AhmadZaweet/f1-companion-backend/-/commits/main)
[![coverage report](https://gitlab.com/AhmadZaweet/f1-companion-backend/badges/main/coverage.svg)](https://gitlab.com/AhmadZaweet/f1-companion-backend/-/commits/main)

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
- [Getting Started](#-getting-started)
  - [Prerequisites](#-prerequisites)
  - [Local Development Setup](#-local-development-setup)
  - [Running with Docker](#-running-with-docker)
- [Environment Variables](#-environment-variables)
- [Available Scripts](#️-available-scripts)
- [Testing](#-testing)
- [API Documentation](#-api-documentation)
- [Contributing](#-contributing)
- [License](#-license)
- [Acknowledgments](#-acknowledgments)

---

## 📖 Overview

This repository contains the source code for the **F1® Companion Backend API**, a robust and scalable server-side application designed to power a comprehensive Formula 1® data platform. Built with modern technologies like NestJS and Prisma, this API serves as the backbone for any F1-related frontend application, providing detailed and structured data about the exhilarating world of Formula 1.

The project is architected in a modular fashion, ensuring a clean separation of concerns and making it easy to extend and maintain. From historical race data to real-time standings, this API is the perfect starting point for building a rich and engaging experience for F1 enthusiasts.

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
├── data/
│   └── seed-data/            # JSON files for database seeding
├── prisma/
│   ├── schema/               # Prisma schema files for each model
│   ├── migrations/           # Database migration history
│   └── seed.ts               # Database seeding script
├── src/
│   ├── main.ts               # Application entry point
│   ├── app.module.ts         # Root application module
│   ├── auth/                 # Authentication module (login, roles, guards)
│   ├── circuits/             # Circuits API module
│   ├── drivers/              # Drivers API module
│   ├── races/                # Races API module
│   ├── teams/                # Teams API module
│   └── ...                   # Other modules (competitions, standings, etc.)
├── test/
│   └── app.e2e-spec.ts       # End-to-end tests for the API
├── .env.local.example        # Example environment file
├── docker-compose.yml        # Docker Compose configuration
├── Dockerfile                # Docker build definition
├── run-with-docker-compose.sh # Docker helper script for Linux/macOS
├── run-with-docker-compose.ps1# Docker helper script for Windows
├── package.json              # Project dependencies and scripts
└── tsconfig.json             # TypeScript configuration
```

## 🚀 Getting Started

You can run this project locally for development or use Docker for a more isolated and production-like environment.

### 📦 Prerequisites

Ensure you have the following tools installed on your system.

| Tool      | Purpose                              | Recommended Version |
| --------- | ------------------------------------ | ------------------- |
| `Node.js` | JavaScript runtime                   | `20.x` (LTS)        |
| `npm`     | Node package manager                 | `10.x` or later     |
| `git`     | Version control                      | latest              |
| `Docker`  | Containerization platform (optional) | latest              |
| `MariaDB` | Relational database (for local dev)  | `lts` or later      |

### 🖥️ Local Development Setup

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
   Create a `.env` file in the project root by copying the example file. Then, fill in your specific configuration.

   ```bash
   cp .env.local.example .env
   ```

   See the [Environment Variables](#-environment-variables) section for details on what to configure.

4. **Run Database Migrations**
   Apply the database schema to your local database instance.

   ```bash
   npx prisma migrate dev
   ```

5. **Seed the Database**
   Populate the database with the initial F1 data.

   ```bash
   npm run prisma:seed
   ```

6. **Run the Application**
   Start the application in development mode with file watching enabled.
   ```bash
   npm run start:dev
   ```
   The application will be available at `http://localhost:3000`.

### 🐳 Running with Docker

The recommended way to run the application is with Docker Compose, using the provided helper scripts for a better logging experience.

1.  **Set Up Environment Variables**
    Create a `.env.local` file in the project root. This file is loaded by Docker Compose.

    ```bash
    cp .env.local.example .env.local
    ```

    Update `.env.local` with your desired configuration, ensuring the `DATABASE_URL` points to the Docker database service.

    ```ini
    DATABASE_URL="mysql://f1-companion:password@db:3306/f1-companion"
    ```

2.  **Run with Helper Scripts (Recommended)**
    These scripts wrap `docker compose up` and provide timestamped logs.

    **For Linux/macOS:**

    ```bash
    chmod +x run-with-docker-compose.sh
    ./run-with-docker-compose.sh
    ```

    **For Windows (PowerShell):**

    ```powershell
    # You may need to bypass the execution policy for the current process
    Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
    .\run-with-docker-compose.ps1
    ```

3.  **Run Manually**
    If you prefer, you can run Docker Compose directly.

    ```bash
    # Build and run in detached mode
    docker compose up --build -d
    ```

4.  **Viewing Logs**
    If you used the manual command, you can view logs with:

    ```bash
    docker compose logs -f
    ```

5.  **Stopping the Application**
    To stop and remove the containers:
    ```bash
    docker compose down
    ```

## ⚙️ Environment Variables

The application requires the following environment variables to be set in a `.env` file (for local development) or `.env.local` (for Docker).

| Variable         | Description                                                                 | Example                          |
| ---------------- | --------------------------------------------------------------------------- | -------------------------------- |
| `DATABASE_URL`   | The connection string for the MariaDB/MySQL database.                       | `mysql://USER:PASS@HOST:PORT/DB` |
| `API_SECRET`     | A secret key used for signing session IDs and other security-related tasks. | `a-very-long-and-random-secret`  |
| `ADMIN_USERNAME` | The username for the initial admin account created during seeding.          | `admin`                          |
| `ADMIN_PASSWORD` | The password for the initial admin account.                                 | `supersecret`                    |
| `ADMIN_ROLE`     | The role for the initial admin account (must be `ADMIN` or `USER`).         | `ADMIN`                          |

## ✔️ Available Scripts

This project includes a variety of scripts to help with development, testing, and deployment.

| Command               | Description                                     |
| --------------------- | ----------------------------------------------- |
| `npm run build`       | Build the application for production.           |
| `npm run format`      | Format the codebase using Biome.             |
| `npm run start:dev`   | Start in development mode with hot-reloading.   |
| `npm run start:prod`  | Start the built application in production mode. |
| `npm run lint`        | Lint the codebase using Biome.                 |
| `npm run test`        | Run all unit tests.                             |
| `npm run test:e2e`    | Run all end-to-end tests.                       |
| `npm run test:cov`    | Generate a test coverage report.                |
| `npm run prisma:seed` | Seed the database with initial F1 data.         |
| `npx prisma migrate`  | Create and apply database schema migrations.    |
| `npx prisma studio`   | Open the Prisma Studio GUI to view/edit data.   |

## 🧪 Testing

This project uses Jest for both unit and end-to-end (e2e) tests.

```bash
# Run unit tests
npm run test

# Run e2e tests (requires a running database)
npm run test:e2e

# Get a test coverage report
npm run test:cov
```

The CI pipeline enforces a minimum **50% coverage threshold** across statements, branches, functions, and lines. Pull requests that drop coverage below this threshold will fail the pipeline.

## 📄 API Documentation

Once the application is running, you can access the interactive Swagger UI documentation at:

**[http://localhost:3000/docs](http://localhost:3000/docs)**

This documentation provides detailed information about all available endpoints, including request parameters, response schemas, and authentication requirements.

## 🤝 Contributing

Contributions are welcome! Please follow these steps to contribute:

1. **Fork the repository.**
2. **Create a new feature branch:** `git checkout -b feature/your-feature-name`
3. **Make your changes.**
4. **Commit your changes:** `git commit -m 'Add some feature'`
5. **Push to the branch:** `git push origin feature/your-feature-name`
6. **Submit a merge request.**

Please make sure to update tests as appropriate and follow the existing code style.

## 📜 License

This project is licensed under the **LGPL-3.0-or-later**. See the [LICENSE](LICENSE) file for the full license text.

## 🙌 Acknowledgments

- [NestJS](https://nestjs.com/) - A progressive Node.js framework.
- [Prisma](https://www.prisma.io/) - Next-generation ORM for Node.js and TypeScript.
- [Passport.js](http://www.passportjs.org/) - Simple, unobtrusive authentication for Node.js.
- **Formula 1®**: All F1 trademarks and copyrights belong to Formula One Licensing BV. This project is for educational purposes and is not affiliated with the official Formula 1 organization.
