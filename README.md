# Lost and Found Inventory System

A comprehensive full-stack web application for managing lost and found items with automated status tracking, claims management, and audit trail functionality.

## Tech Stack

### Frontend
- **Angular 20** with standalone components
- **Angular Material** for UI components
- **TypeScript** for type safety
- **RxJS** for reactive programming
- **Signals** for state management

### Backend
- **NestJS** (Node.js/TypeScript framework)
- **TypeORM** for database ORM
- **PostgreSQL** for data persistence
- **JWT** for authentication
- **bcrypt** for password hashing
- **Multer** for file uploads
- **Schedule** for automated tasks

### DevOps
- **Docker** and **Docker Compose** for containerization
- **Nginx** for frontend serving
- **PostgreSQL 16** Alpine

## Features

### Core Functionality
1. **Item Management**
   - Create found items with comprehensive details
   - Upload multiple images per item
   - Track turnover person and campus location
   - Automatic 6-month deadline calculation
   - Status tracking (Active, Claimed, Unclaimed, Donated)

2. **Claims Management**
   - Process claims with claimant information
   - Update item status upon claiming
   - Capture claim date and contact details

3. **User Management**
   - Three user roles: Admin, Staff, Viewer
   - Secure authentication with JWT
   - Role-based authorization
   - User activity tracking

4. **Audit Trail**
   - Complete history of all item changes
   - User action logging
   - IP address and user agent tracking
   - Searchable audit logs

5. **Automated Tasks**
   - Daily scheduled job to mark overdue items as unclaimed
   - Manual trigger endpoint for immediate execution

6. **UI Features**
   - Responsive Material Design
   - Item list with filtering by campus and status
   - Search functionality
   - Image gallery
   - Real-time form validation

## Project Structure

```
angular-lost-and-found-inventory/
├── frontend/                    # Angular application
│   ├── src/
│   │   ├── app/
│   │   │   ├── core/           # Core services, models, guards
│   │   │   ├── features/       # Feature modules
│   │   │   └── shared/         # Shared components
│   │   └── environments/       # Environment configs
│   ├── Dockerfile
│   └── nginx.conf
├── backend/                     # NestJS application
│   ├── src/
│   │   ├── auth/               # Authentication module
│   │   ├── users/              # User management
│   │   ├── items/              # Items module
│   │   ├── campuses/           # Campus management
│   │   └── audit/              # Audit logging
│   ├── Dockerfile
│   └── .env
├── database/                    # Database scripts
│   ├── schema.sql              # Database schema
│   └── seed.sql                # Seed data
└── docker-compose.yml          # Docker orchestration
```

## Prerequisites

- **Node.js** 22.x or higher
- **npm** 10.x or higher
- **Docker** and **Docker Compose** (for containerized deployment)
- **PostgreSQL** 16.x (if running locally without Docker)
- **Angular CLI** 20.x

## Installation and Setup

### Option 1: Docker Deployment (Recommended)

1. **Clone the repository**
   ```bash
   cd /Users/nick/WebAppProjects/angular-lost-and-found-inventory
   ```

2. **Configure environment variables**

   Backend environment is already configured in `backend/.env`. Update if needed:
   ```bash
   # Database
   DB_HOST=postgres
   DB_PORT=5432
   DB_USERNAME=postgres
   DB_PASSWORD=postgres
   DB_DATABASE=lostandfound

   # JWT
   JWT_SECRET=your-production-secret-key
   JWT_EXPIRATION=24h
   ```

3. **Update database seed passwords**

   Before first run, update `database/seed.sql` with proper bcrypt hashed passwords:
   ```bash
   # Generate password hashes using bcrypt
   # For production, replace placeholder hashes with actual bcrypt hashes
   ```

4. **Build and start all services**
   ```bash
   docker-compose up --build
   ```

   This will start:
   - PostgreSQL database on port 5432
   - NestJS backend on port 3000
   - Angular frontend on port 4200 (via Nginx on port 80)

5. **Access the application**
   - Frontend: http://localhost:4200
   - Backend API: http://localhost:3000/api
   - Database: localhost:5432

6. **Default credentials** (change immediately in production):
   ```
   Admin: admin@lostandfound.com / Admin123!
   Staff: staff@lostandfound.com / Staff123!
   Viewer: viewer@lostandfound.com / Viewer123!
   ```

### Option 2: Local Development

#### Backend Setup

1. **Navigate to backend directory**
   ```bash
   cd backend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up PostgreSQL database**
   ```bash
   # Create database
   createdb lostandfound

   # Run schema
   psql -d lostandfound -f ../database/schema.sql

   # Run seeds
   psql -d lostandfound -f ../database/seed.sql
   ```

4. **Configure environment**
   ```bash
   cp .env.example .env
   # Edit .env with your local database credentials
   ```

5. **Start backend**
   ```bash
   npm run start:dev
   ```

#### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start development server**
   ```bash
   npm start
   # or
   ng serve
   ```

4. **Access application**
   - Open http://localhost:4200

## API Documentation

### Authentication Endpoints

#### POST /api/auth/login
Login with credentials
```json
Request:
{
  "email": "admin@lostandfound.com",
  "password": "Admin123!"
}

Response:
{
  "access_token": "jwt_token_here",
  "user": {
    "id": "uuid",
    "email": "admin@lostandfound.com",
    "fullName": "System Administrator",
    "role": "admin"
  }
}
```

#### POST /api/auth/validate
Validate JWT token (requires Bearer token)

### Items Endpoints

#### GET /api/items
Get all items with optional filtering
- Query params: `campusId`, `status`

#### GET /api/items/:id
Get item by ID

#### POST /api/items
Create new item (Admin, Staff only)
- Supports multipart/form-data for image uploads
- Max 10 images, 5MB each

#### PATCH /api/items/:id
Update item (Admin, Staff only)

#### POST /api/items/:id/claim
Claim an item (Admin, Staff only)
```json
{
  "claimedByName": "John Doe",
  "claimedByContact": "+1234567890"
}
```

#### DELETE /api/items/:id
Delete item (Admin only)

### Campuses Endpoints

#### GET /api/campuses
Get all active campuses (public)

#### POST /api/campuses
Create campus (Admin only)

#### PATCH /api/campuses/:id
Update campus (Admin only)

#### DELETE /api/campuses/:id
Delete campus (Admin only)

### Users Endpoints

#### GET /api/users
Get all users (Admin only)

#### POST /api/users
Create user (Admin only)

#### PATCH /api/users/:id
Update user (Admin only)

#### DELETE /api/users/:id
Delete user (Admin only)

## Database Schema

### Key Tables

1. **users** - User accounts and authentication
2. **campuses** - Campus locations
3. **item_statuses** - Item status reference
4. **items** - Lost and found items
5. **item_images** - Item photos
6. **audit_logs** - Complete audit trail

See `database/schema.sql` for complete schema with constraints, indexes, and triggers.

## Automated Tasks

### Unclaimed Items Job

Runs daily at midnight (configurable in `backend/src/items/tasks/items.tasks.ts`):
- Checks for items past their deadline
- Marks them as "unclaimed"
- Adds remark with timestamp
- Logs action in audit trail

## Security Features

- JWT-based authentication
- Bcrypt password hashing (10 rounds)
- Role-based access control (RBAC)
- HTTP-only token storage
- CORS configuration
- Input validation with class-validator
- SQL injection protection via TypeORM
- XSS protection headers
- Rate limiting (configurable)

## Development Commands

### Backend
```bash
npm run start         # Start production
npm run start:dev     # Start development with watch
npm run build         # Build for production
npm run test          # Run tests
npm run lint          # Run linter
```

### Frontend
```bash
npm start             # Start development server
npm run build         # Build for production
npm run build:prod    # Build with production config
npm test              # Run unit tests
npm run lint          # Run linter
```

### Docker
```bash
docker-compose up              # Start all services
docker-compose up --build      # Rebuild and start
docker-compose down            # Stop all services
docker-compose logs -f         # Follow logs
docker-compose ps              # List running services
```

## Production Deployment Checklist

- [ ] Change default passwords in `database/seed.sql`
- [ ] Update `JWT_SECRET` in backend environment
- [ ] Set `NODE_ENV=production`
- [ ] Configure proper CORS origins
- [ ] Set up SSL/TLS certificates
- [ ] Configure proper database backups
- [ ] Set up log aggregation
- [ ] Configure monitoring and alerts
- [ ] Review and test all security settings
- [ ] Set up CDN for static assets
- [ ] Configure rate limiting
- [ ] Set up proper error tracking

## Troubleshooting

### Database Connection Issues
```bash
# Check if PostgreSQL is running
docker-compose ps

# View database logs
docker-compose logs postgres

# Access database directly
docker-compose exec postgres psql -U postgres -d lostandfound
```

### Backend Issues
```bash
# View backend logs
docker-compose logs backend

# Restart backend only
docker-compose restart backend
```

### Frontend Issues
```bash
# Clear build cache
rm -rf frontend/node_modules/.cache

# Rebuild frontend
docker-compose up --build frontend
```

## License

This project is proprietary. All rights reserved.

## Support

For issues and questions, please contact the development team.
