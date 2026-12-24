# AI-Based OPD Automation System

A comprehensive system for automating Outpatient Department (OPD) operations with AI assistance.

## Features

- Patient Management
  - Registration and profile management
  - Medical history tracking
  - Queue management
- Appointment System
  - Online scheduling
  - Real-time queue updates
  - Automated reminders
- Doctor Management
  - Profile management
  - Schedule management
  - Specialization tracking
- Medical Records
  - Digital record keeping
  - AI-assisted diagnosis
  - Treatment recommendations
- AI Integration
  - Medical image analysis
  - Natural language processing for medical notes
  - Predictive analytics

## Tech Stack

### Backend
- Python FastAPI
- PostgreSQL
- SQLAlchemy ORM
- TensorFlow/PyTorch for AI models
- JWT Authentication

### Frontend
- React.js
- Material-UI
- Redux for state management
- Axios for API calls

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 14+
- PostgreSQL
- npm or yarn

### Backend Setup

1. Create a virtual environment:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create a `.env` file in the backend directory with the following variables:
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/opd_db
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```
<!-- 
4. Initialize the database:
```bash
python -m app.core.database
``` -->

5. Run the backend server:
```bash
uvicorn app.main:app --reload

python -m app.main
```

### Frontend Setup

1. Install dependencies:
```bash
cd frontend
export NVM_DIR="$([ -z "${XDG_CONFIG_HOME-}" ] && printf %s "${HOME}/.nvm" || printf %s "${XDG_CONFIG_HOME}/nvm")"
npm install
```

2. Start the development server:
```bash
npm start
```

## API Documentation

Once the backend server is running, you can access the API documentation at:
- Swagger UI: http://localhost:8000/docs
- ReDoc: http://localhost:8000/redoc

## Project Structure

```
.
├── backend/
│   ├── app/
│   │   ├── api/          # API routes
│   │   │   ├── core/         # Core functionality
│   │   │   ├── models/       # Database models
│   │   │   ├── services/     # Business logic
│   │   │   └── utils/        # Utility functions
│   │   ├── requirements.txt
│   │   └── .env.example
│   ├── frontend/
│   │   ├── src/
│   │   │   ├── components/   # Reusable components
│   │   │   ├── pages/        # Page components
│   │   │   ├── services/     # API services
│   │   │   └── utils/        # Utility functions
│   │   └── package.json
│   └── README.md
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Database Migration Documentation

### Overview
This project uses SQLAlchemy with Alembic for database migrations. The system follows a modular approach with separate model files for better organization and maintainability.

### Directory Structure
```
backend/
├── alembic/              # Migration scripts
├── app/
│   ├── models/          # Database models
│   │   ├── base.py     # Base model with common fields
│   │   ├── user.py     # User-related models
│   │   ├── patient.py  # Patient-related models
│   │   ├── doctor.py   # Doctor-related models
│   │   └── ...         # Other model files
│   ├── db/             # Database configuration
│   └── core/           # Core configuration
```

### Setup and Installation

1. Install required packages:
```bash
pip install alembic sqlalchemy psycopg2-binary python-dotenv
```

2. Create a `.env` file in the backend directory:
```env
# Database settings
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_SERVER=localhost
POSTGRES_PORT=5432
POSTGRES_DB=healthcare_db

# Security
SECRET_KEY=your-secret-key-here
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30

# Logging
LOG_LEVEL=INFO
LOG_FORMAT=%(asctime)s - %(name)s - %(levelname)s - %(message)s
```

### Database Migration Commands

1. Initialize Alembic:
```bash
alembic init alembic
```

2. Create a new migration:
```bash
alembic revision --autogenerate -m "Description of changes"
```

3. Apply migrations:
```bash
alembic upgrade head
```

4. Rollback migrations:
```bash
# Rollback one step
alembic downgrade -1

# Rollback to specific version
alembic downgrade <version>
```

5. Check current migration status:
```bash
alembic current
```

6. View migration history:
```bash
alembic history
```

### Best Practices

1. **Model Organization**
   - Keep models in separate files based on domain
   - Use base model for common fields
   - Implement proper relationships and constraints

2. **Migration Guidelines**
   - Always create migrations for schema changes
   - Test migrations in development before production
   - Keep migration files small and focused
   - Document complex migrations

3. **Database Design**
   - Use appropriate data types
   - Implement proper indexing
   - Set up foreign key constraints
   - Use soft deletion where appropriate

4. **Security**
   - Never commit sensitive data
   - Use environment variables for credentials
   - Implement proper access controls
   - Encrypt sensitive data

5. **Performance**
   - Use appropriate indexes
   - Implement query optimization
   - Monitor database performance
   - Use connection pooling

### Common Issues and Solutions

1. **Migration Conflicts**
   - Resolve conflicts by reviewing migration files
   - Use `alembic merge` for branch conflicts
   - Test migrations in development first

2. **Database Connection Issues**
   - Check connection string
   - Verify database credentials
   - Ensure database server is running
   - Check network connectivity

3. **Performance Issues**
   - Review query execution plans
   - Add appropriate indexes
   - Optimize database schema
   - Monitor resource usage

### Development Workflow

1. Create a new feature branch
2. Make model changes
3. Generate migration
4. Test migration
5. Commit changes
6. Create pull request
7. Review and merge

### Production Deployment

1. Backup database
2. Test migrations in staging
3. Schedule maintenance window
4. Apply migrations
5. Verify application
6. Monitor performance

### Monitoring and Maintenance

1. Regular backups
2. Performance monitoring
3. Log analysis
4. Security audits
5. Schema optimization
6. Index maintenance

### Additional Resources

- [SQLAlchemy Documentation](https://docs.sqlalchemy.org/)
- [Alembic Documentation](https://alembic.sqlalchemy.org/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Database Design Best Practices](https://www.postgresql.org/docs/current/ddl-basics.html)

### Support

For issues or questions:
1. Check the documentation
2. Review migration history
3. Check logs
4. Contact development team 