# NotificationService - Ticketify Platform

## Overview
The NotificationService is a microservice responsible for managing and sending email notifications to users in the Ticketify ticketing platform. It follows the same architectural pattern as the UserService.

## Features
- **Email Templates Management**: Pre-configured templates for different notification types
- **Template Variables**: Dynamic content rendering with variable substitution
- **Attachment Support**: QR codes, PDFs, and other file attachments
- **Batch Operations**: Send emails to multiple recipients efficiently
- **Status Tracking**: Monitor email delivery status and retry failed emails
- **API-First Design**: RESTful API matching the provided specification

## Technology Stack
- **Java 17**
- **Spring Boot 3.5.5**
- **Spring Data JPA**
- **MySQL Database**
- **Lombok**
- **ModelMapper**
- **Jakarta Mail** (for email sending)

## Project Structure
```
com.ticketify.notification
├── config/              # Configuration classes (ModelMapper, etc.)
├── constant/            # Enums (TemplateType, NotificationStatus, Priority, etc.)
├── controller/          # REST Controllers
├── dto/
│   ├── request/        # Request DTOs
│   └── response/       # Response DTOs
├── entity/             # JPA Entities
├── exception/          # Custom exceptions
├── mapper/             # Object mappers
├── repository/         # JPA Repositories
└── service/
    └── impl/           # Service implementations
```

## Database Schema
The service uses the following main tables:
- `email_templates` - Email template storage
- `email_notifications` - Notification tracking
- `email_batch_jobs` - Batch operation tracking

Refer to `Server/SQL/notification_service_database.sql` for complete schema.

## API Endpoints

### Email Notifications
- `POST /api/notifications/emails/welcome` - Send welcome email
- `POST /api/notifications/emails/order-confirmation` - Send order confirmation
- `POST /api/notifications/emails/payment-success` - Send payment success with e-ticket
- `POST /api/notifications/emails/event-reminder` - Send event reminder (24H or 1H)
- `POST /api/notifications/emails/event-cancelled` - Send event cancellation
- `POST /api/notifications/emails/event-cancelled/batch` - Batch send cancellations

### Response Format
All endpoints return a standardized `BaseResponse`:
```json
{
  "status": "100",
  "description": "success",
  "data": { ... }
}
```

## Configuration

### Environment Variables
Configure the following environment variables for security:

**Database:**
- `DB_HOST` - Database host (default: localhost)
- `DB_PORT` - Database port (default: 3306)
- `DB_NAME` - Database name (default: notification_service)
- `DB_USERNAME` - Database username
- `DB_PASSWORD` - Database password
- `DB_USE_SSL` - Use SSL for DB connection (default: true)

**Email (for future SMTP integration):**
- `MAIL_HOST` - SMTP server host
- `MAIL_PORT` - SMTP server port
- `MAIL_USERNAME` - Email account username
- `MAIL_PASSWORD` - Email account password

**Server:**
- `SERVER_PORT` - Server port (default: 8004)
- `LOG_LEVEL` - Logging level (default: INFO)

## Setup Instructions

### 1. Database Setup
```bash
# Run the SQL script
mysql -u root -p < Server/SQL/notification_service_database.sql
```

### 2. Configure Environment Variables
Create environment variables or update `application.properties`:
```properties
DB_USERNAME=your_username
DB_PASSWORD=your_password
MAIL_USERNAME=your_email@gmail.com
MAIL_PASSWORD=your_app_password
```

### 3. Build and Run
```bash
cd NotificationService
mvn clean install
mvn spring-boot:run
```

The service will start on port 8004 by default.

## Template Types

The service supports the following notification templates:

1. **WELCOME** - New user registration
2. **ORDER_CONFIRMATION** - Order placed successfully
3. **PAYMENT_SUCCESS** - Payment completed with e-ticket
4. **EVENT_REMINDER** - Reminder before event (24H or 1H)
5. **EVENT_CANCELLED** - Event cancellation with refund info
6. **PAYMENT_FAILED** - Payment processing failed
7. **REFUND_SUCCESS** - Refund processed
8. **EVENT_UPDATED** - Event details changed
9. And more...

## Template Variables

Templates support dynamic variable substitution using `{{variableName}}` syntax:
- `{{customerName}}` - Customer's name
- `{{eventTitle}}` - Event title
- `{{orderNumber}}` - Order number
- `{{qrCodeUrl}}` - QR code URL
- And more based on template type

## Example Request

### Send Welcome Email
```bash
curl -X POST http://localhost:8004/api/notifications/emails/welcome \
  -H "Content-Type: application/json" \
  -d '{
    "userId": "USER123",
    "recipientEmail": "user@example.com",
    "variables": {
      "customerName": "John Doe"
    }
  }'
```

## Security Improvements Implemented

1. ✅ **Environment Variables** - All sensitive data externalized
2. ✅ **SSL Configuration** - Database SSL support enabled
3. ✅ **Password Protection** - No hardcoded credentials
4. ✅ **Validation** - Request validation using Jakarta Validation
5. ✅ **Proper Logging Levels** - SQL logging disabled in production by default

## Future Enhancements

- [ ] Actual email sending via SMTP
- [ ] Email scheduling/queueing system
- [ ] Email retry mechanism
- [ ] Template management API
- [ ] Analytics and reporting
- [ ] User preference management
- [ ] A/B testing for templates
- [ ] Webhook support for email events

## API Documentation
For complete API documentation, refer to:
- `notification-api-html.html` - Full API specification

## Testing
```bash
# Run tests
mvn test
```

## License
Part of the Ticketify Platform
