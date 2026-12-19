![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black) ![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white) 

# VaultSpace — Secure Multi-Tenant Workspace Management

VaultSpace is a security-focused workspace management platform designed to enable team collaboration while enforcing strict tenant isolation and database-level authorization.

Unlike applications that rely solely on frontend permission checks, VaultSpace leverages PostgreSQL Row-Level Security (RLS), role-based access control, database triggers and controlled RPC functions to protect workspace resources.

## Key Features

- User authentication and password recovery using Supabase Auth.
- Multi-tenant workspace creation and management.
- Project and task management with a Kanban-style interface.
- Role-based access control with Owner, Admin and Member roles.
- Database-level tenant isolation using PostgreSQL RLS.
- Secure team membership and task assignment operations.
- Automatic workspace ownership assignment using database triggers.
- Cascading deletion and membership cleanup for data integrity.
- Responsive, minimal dashboard interface.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, JavaScript, CSS |
| Build Tool | Vite |
| Backend | Supabase |
| Database | PostgreSQL |
| Authentication | Supabase Auth, JWT |
| Authorization | RLS, RBAC, PostgreSQL RPC |
| Version Control | Git, GitHub |

## System Architecture

```text
                    ┌──────────────────────────┐
                    │     React Frontend       │
                    │  Dashboard | Auth | UI   │
                    └────────────┬─────────────┘
                                 │
                    ┌────────────▼─────────────┐
                    │   Supabase Client SDK    │
                    └──────┬─────────────┬─────┘
                           │             │
              ┌────────────▼────┐   ┌────▼─────────────┐
              │  Supabase Auth  │   │  PostgREST API   │
              │  JWT & Sessions │   │  CRUD & RPC      │
              └─────────────────┘   └────┬─────────────┘
                                         │
                    ┌────────────────────▼─────────────┐
                    │       PostgreSQL Database        │
                    │                                  │
                    │  ┌────────────────────────────┐  │
                    │  │    Row-Level Security      │  │
                    │  │  Tenant Isolation & RBAC   │  │
                    │  └────────────────────────────┘  │
                    │                                  │
                    │  ┌────────────────────────────┐  │
                    │  │    Secure RPC Functions    │  │
                    │  │  Membership & Assignment   │  │
                    │  └────────────────────────────┘  │
                    │                                  │
                    │  ┌────────────────────────────┐  │
                    │  │     Database Triggers      │  │
                    │  │    Ownership Assignment    │  │
                    │  └────────────────────────────┘  │
                    │                                  │
                    │  ┌────────────────────────────┐  │
                    │  │     Relational Tables      │  │
                    │  │                            │  │
                    │  │  workspaces                │  │
                    │  │  workspace_members         │  │
                    │  │  projects                  │  │
                    │  │  tasks                     │  │
                    │  └────────────────────────────┘  │
                    └──────────────────────────────────┘
```

### Request Lifecycle

1. Users authenticate through Supabase Auth and receive a JWT.
2. The React frontend communicates with Supabase using its client SDK.
3. Authenticated CRUD and RPC requests are routed through PostgREST.
4. PostgreSQL evaluates RLS policies and applicable RPC authorization checks.
5. Authorized operations are executed on the database.
6. Results are returned to the frontend.

### Architectural Highlights

- **Multi-tenancy:** Each workspace acts as an independent tenant.
- **Database-level authorization:** Access is enforced independently of frontend permission checks.
- **Role-based access control:** Owner, Admin and Member permissions.
- **Transactional consistency:** Automated ownership assignment through database triggers.
- **Data integrity:** Foreign keys, constraints and cascading deletion.
- **Backend-as-a-Service:** Supabase eliminates the need for a separately managed application server.


## Database Design

The application uses four primary tables:

- **workspaces:** Stores workspace information and ownership.
- **workspace_members:** Maintains user memberships and workspace-specific roles.
- **projects:** Stores projects belonging to individual workspaces.
- **tasks:** Stores project tasks, assignments and completion status.

The relational structure uses foreign keys, composite primary keys, indexes and cascading deletion to maintain data integrity.

## Security Architecture

### Multi-Tenant Isolation

Each workspace acts as an independent tenant. PostgreSQL RLS policies restrict access to resources based on authenticated user identity and workspace membership.

### Role-Based Access Control

| Permission | Owner | Admin | Member |
|---|---|---|---|
| View workspace resources | Yes | Yes | Yes |
| Manage projects | Yes | Yes | No |
| Create tasks | Yes | Yes | Yes |
| Manage all tasks | Yes | Yes | No |
| Update assigned tasks | Yes | Yes | Yes |
| Assign tasks | Yes | Yes | No |
| Add regular members | Yes | Yes | No |
| Modify member roles | Yes | No | No |
| Manage workspace settings | Yes | No | No |

### Secure RPC Functions

Sensitive operations are handled through PostgreSQL functions that validate caller permissions before modifying database records.

- `add_workspace_member`
- `get_workspace_members`
- `remove_workspace_member`
- `change_member_role`
- `assign_task`

### Automated Ownership Assignment

A database trigger automatically creates an owner membership whenever a workspace is created, ensuring that workspace creation and ownership assignment occur within the same transaction.

### Security Threats Addressed

VaultSpace is designed to mitigate:

- Cross-tenant data leakage.
- Insecure Direct Object References (IDOR).
- Unauthorized CRUD operations.
- Horizontal and vertical privilege escalation.
- Unauthorized task assignment.
- Resource ownership manipulation.

Authorization is enforced at the database level rather than relying exclusively on frontend controls.

## Getting Started

Clone the repository:

```bash
git clone <https://github.com/Akshita-cyber/VaultSpace>
cd vaultspace
```

Install dependencies:

```bash
npm install
```

Create a `.env.local` file:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

Configure a Supabase project with the required database schema, policies, triggers and RPC functions.

Start the development server:

```bash
npm run dev
```

## Future Enhancements

- Database-level audit logging.
- Automated authorization and tenant isolation tests.
- Database query performance benchmarking.
- Real-time collaboration.
- Secure email-based workspace invitations.
- Resource recovery and soft deletion.



## Motivation

VaultSpace was built to explore how secure multi-tenant applications can enforce authorization directly at the database layer, rather than relying solely on application-level access checks.
