# SmartLeads API Documentation

Base Endpoint: `/api`

## Authentication

### `POST /auth/register`
Initializes a new user identity.
- **Payload**: `{ name, email, password, role }`

### `POST /auth/login`
Authenticates user and returns JWT payload.
- **Payload**: `{ email, password }`

## Leads Intelligence

### `GET /leads`
Retrieves paginated intelligence records. Supports filtering and search.
- **Query Params**: `status`, `source`, `search`, `sortBy`, `order`, `page`, `limit`

### `POST /leads`
Registers a new lead record.
- **Permissions**: Admin or Sales.

### `GET /leads/:id`
Retrieves full telemetry for a specific record.

### `PUT /leads/:id`
Modifies record attributes.
- **Permissions**: Admin or Record Owner.

### `DELETE /leads/:id`
Scrubs record from the database.
- **Permissions**: Admin only.

### `GET /leads/export`
Exfiltrates filtered intelligence as CSV.

### `GET /leads/:id/activities`
Retrieves chronological interaction logs for a lead.

## AI Integration

### `POST /ai/score-lead`
Processes lead record through the neural engine to assign an intent score.
- **Payload**: `{ leadData }`
