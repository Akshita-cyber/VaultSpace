# VaultSpace

**A secure multi-tenant workspace management application powered by PostgreSQL Row-Level Security (RLS).**

![React](https://img.shields.io/badge/React-Frontend-61DAFB?logo=react&logoColor=black) ![Supabase](https://img.shields.io/badge/Supabase-Backend-3ECF8E?logo=supabase&logoColor=white) ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-4169E1?logo=postgresql&logoColor=white) ![Status](https://img.shields.io/badge/Status-In%20Development-orange)

## Overview

VaultSpace is a workspace management application designed around secure tenant isolation. Users can create workspaces, and the underlying database supports workspace memberships, projects and tasks.

The central goal is to enforce authorization at the database level rather than relying solely on frontend restrictions. Even when an authenticated user manipulates an API request or knows another workspace's UUID, access must satisfy the relevant PostgreSQL RLS policies.

## Features and development status

- [x] Email-based authentication with Supabase Auth
- [x] Workspace creation and listing
- [x] Automatic owner membership using a PostgreSQL trigger
- [x] Normalized relational database schema and indexes
- [x] Workspace-level RLS policies
- [ ] Project and task RLS policy implementation and verification (policies designed)
- [ ] Cross-tenant authorization testing
- [ ] Role-based access control (owner, admin, member)
- [ ] Workspace invitations and membership management
- [ ] Project and task management interface
- [ ] Audit logging and deployment

## Tech stack

| Technology | Purpose |
| --- | --- |
| React | User interface |
| Vite | Frontend development and build tooling |
| JavaScript | Application logic |
| Supabase Auth | Authentication and session management |
| Supabase Data API | Database access through the JavaScript client |
| PostgreSQL | Relational storage, constraints, triggers and RLS |

## System architecture

```mermaid
flowchart TD
    U[User] --> R[React application]
    R --> A[Supabase Auth]
    A -->|Authenticated session / JWT| R
    R -->|Authenticated requests| D[Supabase Data API]
    D --> P[PostgreSQL]
    P --> S[Row-Level Security policies]
    S --> T[Authorized rows]
```

Supabase provides authentication and database API access. PostgreSQL enforces authorization using the authenticated identity exposed through `auth.uid()`. The frontend is not the security boundary.

## Database design

```mermaid
erDiagram
    AUTH_USERS ||--o{ WORKSPACES : owns
    AUTH_USERS ||--o{ WORKSPACE_MEMBERS : joins
    WORKSPACES ||--o{ WORKSPACE_MEMBERS : contains
    WORKSPACES ||--o{ PROJECTS : contains
    PROJECTS ||--o{ TASKS : contains
    AUTH_USERS ||--o{ TASKS : creates
    AUTH_USERS o|--o{ TASKS : assigned
```

| Table | Purpose | Key fields |
| --- | --- | --- |
| `auth.users` | Supabase-managed user identities | `id` |
| `workspaces` | Tenant boundary | `id`, `name`, `owner_id` |
| `workspace_members` | User-to-workspace membership | `workspace_id`, `user_id`, `role` |
| `projects` | Projects within a workspace | `id`, `workspace_id`, `name`, `description` |
| `tasks` | Tasks within a project | `id`, `project_id`, `title`, `created_by`, `assigned_to`, `status` |

The membership table models a many-to-many relationship between users and workspaces. Its composite primary key `(workspace_id, user_id)` prevents duplicate memberships. Foreign keys maintain referential integrity, while indexes support membership and resource lookups.

## Security model

### Row-Level Security

RLS is enabled on all four application tables. Policies determine which rows authenticated users may read or modify. Without an applicable policy, access is denied by default, subject to PostgreSQL role privileges and RLS bypass rules.

- `USING` determines which existing rows are visible or eligible for modification.
- `WITH CHECK` validates newly inserted or updated rows.
- `auth.uid()` identifies the authenticated user instead of trusting a user ID supplied by the frontend.

The workspace SELECT policy checks membership. The project and task policy design extends that check through the resource hierarchy:

```text
Task → Project → Workspace → Workspace membership → Authenticated user
```

For example, the proposed project INSERT policy checks whether the caller belongs to the target workspace:

```sql
CREATE POLICY "Members can create workspace projects"
ON public.projects
FOR INSERT TO authenticated
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM public.workspace_members wm
        WHERE wm.workspace_id = projects.workspace_id
          AND wm.user_id = (SELECT auth.uid())
    )
);
```

### Atomic workspace creation

An `AFTER INSERT` trigger automatically adds the workspace creator to `workspace_members` with the `owner` role. Both writes occur in the same database transaction, avoiding orphaned workspaces if membership creation fails.

The trigger function uses `SECURITY DEFINER` to execute with its owner's privileges for this controlled operation. Its search path is restricted and direct execution privileges are revoked from client roles. Ownership authorization itself is enforced by RLS, not by `SECURITY DEFINER`.

### Authorization testing plan

Use two authenticated test accounts with separate workspaces. Execute requests through the normal Supabase client, not an elevated SQL Editor session.

| Test | Expected result |
| --- | --- |
| Read own workspace | Allowed |
| Read unrelated workspace by UUID | Empty result |
| Insert project into unrelated workspace | RLS violation |
| Read tasks in unrelated workspace | Empty result |
| Update or delete unrelated resources | No rows affected |
| Move a project into an unauthorized workspace | RLS violation |
| Insert unauthorized membership or admin role | RLS violation |

These are expected outcomes, not a claim that all tests have passed.

## Getting started

### Prerequisites

- Node.js compatible with the project's Vite version and npm
- A Supabase project with email authentication enabled
- Git

### Local setup

Clone this repository using its GitHub clone URL, then enter the project directory.

```bash
cd vaultspace
npm install
```

Create a `.env.local` file in the project root:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key
```

Configure the Supabase database with the workspace, membership, project and task tables, indexes, RLS policies, grants and workspace-owner trigger. Database setup must currently be performed separately; a version-controlled migration workflow is a planned improvement.

Start the development server:

```bash
npm run dev
```

Open the local URL printed by Vite (typically `http://localhost:5173`). Sign up or log in, then create a workspace.

Never expose a Supabase secret or service-role key in frontend code. Keep local environment files out of version control.

## Project structure

```text
vaultspace/
├── src/
│   ├── components/
│   │   ├── Auth.jsx
│   │   ├── Auth.css
│   │   └── Dashboard.jsx
│   ├── lib/
│   │   └── supabaseClient.js
│   └── App.jsx
├── .env.local          # Local configuration; not committed
├── .gitignore
├── package.json
└── README.md
```

## Current limitations and roadmap

VaultSpace is under active development. The initial authorization model focuses on workspace membership rather than fine-grained role permissions. Before production use, project and task policies must be verified, role escalation prevented, task creator and assignee changes constrained, and cross-workspace resource transfers explicitly controlled.

Future improvements include secure invitations, role-based permissions, automated authorization regression tests, version-controlled SQL migrations, audit logs and deployment.

## Learning objectives

VaultSpace explores practical multi-tenant architecture, relational database normalization, JWT-based authentication, database-enforced authorization, transactional consistency, and prevention of broken object-level authorization (BOLA).
