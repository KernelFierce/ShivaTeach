# CLAUDE.md - AI Assistant Guide for TutorHub v2.0

This document provides comprehensive guidance for AI assistants working on the TutorHub v2.0 codebase. It covers architecture, conventions, workflows, and important patterns to follow.

## Table of Contents

1. [Project Overview](#project-overview)
2. [Tech Stack & Architecture](#tech-stack--architecture)
3. [Directory Structure](#directory-structure)
4. [Data Model & Multi-Tenancy](#data-model--multi-tenancy)
5. [Authentication & Authorization](#authentication--authorization)
6. [Development Workflows](#development-workflows)
7. [Key Conventions & Best Practices](#key-conventions--best-practices)
8. [Common Tasks & Patterns](#common-tasks--patterns)
9. [Important Files Reference](#important-files-reference)
10. [AI Integration (Genkit)](#ai-integration-genkit)
11. [Testing & Debugging](#testing--debugging)
12. [Deployment](#deployment)

---

## Project Overview

**TutorHub v2.0** is a multi-tenant SaaS platform for tutoring organizations, designed to solve common pain points in scheduling, billing, communication, and academic management for tutors, students, and parents.

### Mission
Build a premier platform that scales from solo tutors to large tutoring organizations with:
- Intelligent automation for scheduling, invoicing, and communication
- Role-based access control with granular permissions
- Real-time data synchronization
- AI-powered features (smart scheduling, summaries)
- Clean, intuitive UIs tailored to each user role

### Current Status
- **Sprint 0-4**: Complete (Foundation, Admin, Teacher, Student/Parent, SuperAdmin features)
- All dashboards connected to live Firestore data
- Multi-role architecture fully implemented
- AI features integrated via Genkit
- Google Calendar/Meet integration in progress

### Target Users
1. **SuperAdmin** - Platform owner managing all tenants
2. **OrganizationAdmin** - Tutoring business owner
3. **Admin** - Organization employee with management permissions
4. **Teacher** - Tutors managing schedules and lessons
5. **Student** - Learners accessing materials and submitting work
6. **Parent** - Guardians monitoring progress and managing payments

---

## Tech Stack & Architecture

### Frontend
- **Framework**: Next.js 15 (React 18)
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 3.4
- **UI Components**: ShadCN UI (Radix UI primitives)
- **Icons**: Lucide React
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts

### Backend & Infrastructure
- **Database**: Google Cloud Firestore (NoSQL, real-time)
- **Authentication**: Firebase Authentication (email/password, Google OAuth)
- **File Storage**: Firebase Storage
- **Hosting**: Firebase App Hosting (serverless)
- **AI**: Genkit (Google Gemini models)

### Development Tools
- **Package Manager**: npm
- **Component Development**: Ladle (Storybook alternative)
- **Type Checking**: TypeScript strict mode
- **Build Tool**: Next.js build system

### Architectural Patterns
1. **Multi-Tenancy**: All data partitioned by `tenantId` (organization ID)
2. **Real-Time Data**: Firestore snapshot listeners for live updates
3. **Role-Based Access Control (RBAC)**: User profiles with `roles` array and `permissions` object
4. **Server Components**: Next.js App Router with React Server Components
5. **Client-Side State**: React Context for Firebase auth and user profiles

---

## Directory Structure

```
ShivaTeach/
├── .idx/                     # IDX workspace configuration
├── .ladle/                   # Ladle (component dev) config
├── .storybook/              # Storybook config (legacy)
├── .vscode/                 # VS Code settings
├── docs/                    # Project documentation
│   ├── blueprint.md         # Project blueprint & sprint plan
│   ├── project_plan.md      # Feature roadmap & changelog
│   └── design-system.md     # Color palette & typography
├── src/
│   ├── ai/                  # Genkit AI flows & configuration
│   │   ├── flows/           # AI flow definitions
│   │   ├── genkit.ts        # Genkit configuration
│   │   └── dev.ts           # Genkit development server
│   ├── app/                 # Next.js App Router pages
│   │   ├── api/             # API routes (auth callbacks)
│   │   ├── dashboard/       # Protected dashboard routes
│   │   │   ├── admin/       # Admin dashboard
│   │   │   ├── teacher/     # Teacher dashboard & tools
│   │   │   ├── student/     # Student dashboard
│   │   │   ├── parent/      # Parent portal
│   │   │   ├── superadmin/  # SuperAdmin platform management
│   │   │   ├── users/       # User management (CRUD)
│   │   │   ├── courses/     # Course management
│   │   │   ├── leads/       # Lead management
│   │   │   ├── schedule/    # Scheduling interface
│   │   │   ├── financials/  # Billing & invoicing
│   │   │   ├── analytics/   # Analytics dashboard
│   │   │   ├── settings/    # Organization settings
│   │   │   └── profile/     # User profile
│   │   ├── login/           # Login page
│   │   ├── seed/            # Database seeding utility
│   │   ├── layout.tsx       # Root layout
│   │   ├── page.tsx         # Landing/login page
│   │   └── globals.css      # Global styles & CSS variables
│   ├── components/          # React components
│   │   ├── layout/          # Layout components
│   │   ├── schedule/        # Scheduling components
│   │   └── ui/              # ShadCN UI components
│   ├── config/              # Application configuration
│   │   └── nav.ts           # Navigation configuration (role-based)
│   ├── firebase/            # Firebase integration
│   │   ├── config.ts        # Firebase project configuration
│   │   ├── init.ts          # Firebase initialization
│   │   ├── index.ts         # Firebase exports
│   │   ├── provider.tsx     # Firebase auth provider (server)
│   │   ├── client-provider.tsx  # Client-side provider
│   │   ├── user-profile-provider.tsx  # User profile context
│   │   ├── errors.ts        # Error handling
│   │   └── firestore/       # Firestore helpers
│   ├── hooks/               # React hooks
│   │   ├── use-mobile.tsx   # Mobile detection
│   │   └── use-toast.tsx    # Toast notifications
│   ├── lib/                 # Utility libraries
│   │   ├── utils.ts         # Utility functions (cn, etc.)
│   │   ├── seed.ts          # Database seeding script
│   │   ├── google.ts        # Google API integration
│   │   └── firebase-importer.ts  # Firebase admin helpers
│   ├── stories/             # Component stories (Ladle)
│   └── types/               # TypeScript type definitions
│       ├── user-profile.ts  # User & role types
│       └── tenant-user.ts   # Tenant-specific user types
├── components.json          # ShadCN component configuration
├── package.json             # Dependencies & scripts
├── tsconfig.json            # TypeScript configuration
├── next.config.js           # Next.js configuration
├── postcss.config.mjs       # PostCSS configuration
├── tailwind.config.ts       # Tailwind CSS configuration
├── firestore.rules          # Firestore security rules
├── apphosting.yaml          # Firebase App Hosting config
└── .gitignore               # Git ignore patterns
```

---

## Data Model & Multi-Tenancy

### Multi-Tenant Architecture

All tenant data is partitioned under `/tenants/{tenantId}/` in Firestore. This ensures strict data isolation between organizations.

**Global Collections:**
- `/users/{uid}` - User authentication profiles (cross-tenant)
- `/tenants/{tenantId}` - Organization/tenant metadata

**Tenant-Scoped Collections:**
All paths below are under `/tenants/{tenantId}/`

- `/users/{userId}` - Tenant-specific user profiles
- `/courses/{courseId}` - Courses offered by the organization
- `/subjects/{subjectId}` - Subject categories
- `/leads/{leadId}` - Prospective students
- `/invoices/{invoiceId}` - Billing invoices
- `/payments/{paymentId}` - Payment records
- `/settings/billing` - Organization billing policies
- `/users/{userId}/sessionsAsStudent/{sessionId}` - Per-user student sessions
- `/users/{userId}/sessionsAsTeacher/{sessionId}` - Per-user teacher sessions
- `/users/{userId}/assignments/{assignmentId}` - Per-user assignments
- `/users/{userId}/conversations/{conversationId}` - Per-user messages
- `/teachers/{teacherId}/availability` - Teacher weekly availability

### Key Data Security Pattern

**Per-User Subcollections**: Sensitive data like sessions and assignments are stored in per-user subcollections to prevent unauthorized queries. Users can only query their own data.

**Example:**
```
/tenants/{tenantId}/users/{studentId}/sessionsAsStudent/{sessionId}
/tenants/{tenantId}/users/{teacherId}/sessionsAsTeacher/{sessionId}
```

This prevents a user from listing all sessions in the system via a collection group query.

---

## Authentication & Authorization

### User Profile Structure

```typescript
export interface UserProfile {
  uid: string;                    // Firebase Auth UID
  displayName: string;
  email: string;
  roles: UserRole[];              // Array of roles (supports multi-role)
  activeRole: UserRole;           // Currently active role
  activeTenantId: string | null;  // Current tenant context
  permissions: UserPermissions;   // Computed permissions
  assignedStudentIds: string[];   // For Teachers/Parents
  assignedTeacherIds: string[];   // For Students
  tenantId?: string;              // Primary tenant
}

export type UserRole =
  | 'SuperAdmin'
  | 'OrganizationAdmin'
  | 'Admin'
  | 'Teacher'
  | 'Student'
  | 'Parent';

export interface UserPermissions {
  canManageUsers: boolean;
  canManageSchedules: boolean;
  canViewFinancials: boolean;
}
```

### Multi-Role Support

Users can have multiple roles (e.g., a Teacher who is also an OrganizationAdmin). The application:
1. Displays navigation items for all roles
2. Uses `activeRole` for context-specific operations
3. Computes permissions based on all assigned roles

### Protected Routes

All routes under `/dashboard` are protected. Authentication is handled by:
- **Server-side**: `src/app/dashboard/auth-layout.tsx` checks Firebase auth
- **Client-side**: `src/firebase/user-profile-provider.tsx` provides user context

### Role-Based Navigation

Navigation is dynamically generated based on user roles. See `src/config/nav.ts` for the navigation configuration with permission checks.

---

## Development Workflows

### Initial Setup

```bash
# Install dependencies
npm install

# Run development server (port 9002)
npm run dev

# Run Genkit development server (AI flows)
npm run genkit:dev

# Type checking
npm run typecheck

# Component development (Ladle)
npm run ladle
```

### Database Seeding

**CRITICAL**: Before testing, seed the database with sample data.

1. Navigate to `http://localhost:9002/seed`
2. Click "Seed Database" button
3. This populates all collections with comprehensive test data

**Seed Script Location**: `src/lib/seed.ts`

**What it seeds**:
- Organizations/tenants
- Users (all roles)
- Courses & subjects
- Sessions (with per-user subcollections)
- Assignments
- Invoices & payments
- Leads
- Teacher availability
- Conversations

### Common Development Tasks

#### Adding a New Page

1. Create page in `src/app/dashboard/{role}/page.tsx`
2. Use Server Components by default
3. Mark `"use client"` only if using hooks/interactivity
4. Fetch data from Firestore using snapshot listeners
5. Add route to `src/config/nav.ts` if needed

#### Adding a New Component

1. Create in `src/components/{category}/component-name.tsx`
2. Use kebab-case for file names
3. Use PascalCase for component names
4. Export as default or named export
5. Add to Ladle stories if reusable

#### Working with Firestore

**Always use real-time listeners**:

```typescript
"use client";
import { useEffect, useState } from 'react';
import { db } from '@/firebase';
import { collection, onSnapshot } from 'firebase/firestore';

export default function MyComponent() {
  const [data, setData] = useState([]);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, `tenants/${tenantId}/collection`),
      (snapshot) => {
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setData(items);
      }
    );

    return () => unsubscribe();
  }, [tenantId]);

  return <div>{/* Render data */}</div>;
}
```

**NEVER use mock data**. Always connect to live Firestore.

---

## Key Conventions & Best Practices

### TypeScript

- **Strict mode enabled**: All code must be type-safe
- **Avoid `any`**: Use proper types or `unknown`
- **Path aliases**: Use `@/` for imports from `src/`
- **Type definitions**: Store in `src/types/`

### File Naming

- **Pages**: `page.tsx`, `layout.tsx`, `route.ts`
- **Components**: `component-name.tsx` (kebab-case)
- **Utilities**: `utils.ts`, `seed.ts` (descriptive)
- **Types**: `user-profile.ts` (kebab-case)

### Component Patterns

1. **Server Components by default** (Next.js 15 App Router)
2. **Client Components** when needed:
   - State management
   - Event handlers
   - Browser APIs
   - Firestore real-time listeners
3. **Mark with `"use client"` at top of file**

### Styling

- **Tailwind classes**: Use for all styling
- **CSS variables**: Defined in `src/app/globals.css`
- **cn() utility**: Merge classes with `cn()` from `lib/utils.ts`
- **ShadCN components**: Prefer existing components in `components/ui/`

### Data Fetching

- **Real-time listeners**: Use `onSnapshot` for Firestore
- **No static data**: All data from Firestore
- **Tenant isolation**: Always include `tenantId` in queries
- **Error handling**: Wrap in try/catch, show toast on errors

### User Feedback

- **Toasts**: Use `useToast()` hook for all mutations
- **Loading states**: Show spinners/skeletons during data fetch
- **Error messages**: Clear, actionable error messages
- **Success confirmations**: Toast on successful create/update/delete

### Security

- **Client-side validation**: Use Zod schemas with React Hook Form
- **Firestore rules**: Currently open for dev (MUST be hardened for production)
- **Per-user subcollections**: For sensitive data (sessions, assignments)
- **Auth checks**: All dashboard routes require authentication

---

## Common Tasks & Patterns

### Adding a New User Role Feature

1. **Define permissions** in `src/types/user-profile.ts`
2. **Add navigation items** in `src/config/nav.ts`
3. **Create dashboard page** in `src/app/dashboard/{role}/page.tsx`
4. **Update seed script** to include role in test users
5. **Add Firestore security rules** for role-based access

### Creating a CRUD Interface

Example: User Management (`src/app/dashboard/users/page.tsx`)

1. **List View**: Fetch collection with `onSnapshot`
2. **Add Dialog**: Form with React Hook Form + Zod
3. **Edit Dialog**: Pre-populate form with existing data
4. **Delete**: Confirm dialog, then Firestore delete
5. **Toasts**: Success/error feedback for all operations

Pattern:
```typescript
// Firestore write with toast feedback
try {
  await addDoc(collection(db, `tenants/${tenantId}/users`), userData);
  toast({ title: "Success", description: "User created" });
} catch (error) {
  toast({
    title: "Error",
    description: error.message,
    variant: "destructive"
  });
}
```

### Implementing Real-Time UI Updates

1. **Use `onSnapshot`** instead of `getDocs`
2. **Store data in state**: `useState` for snapshot data
3. **Cleanup**: Return unsubscribe function in `useEffect`
4. **Loading states**: Show while initial data loads

### Working with Forms

Pattern using ShadCN Form + React Hook Form:

```typescript
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";

const formSchema = z.object({
  name: z.string().min(1, "Required"),
  email: z.string().email()
});

function MyForm() {
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "" }
  });

  const onSubmit = async (values) => {
    // Handle Firestore write
  };

  return <Form {...form}>...</Form>;
}
```

### Handling File Uploads (Firebase Storage)

Pattern from `src/app/dashboard/student/submit-assignment-dialog.tsx`:

```typescript
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { storage } from "@/firebase";

async function uploadFile(file: File, path: string) {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return url;
}
```

---

## Important Files Reference

### Configuration Files

| File | Purpose |
|------|---------|
| `package.json` | Dependencies, scripts, project metadata |
| `tsconfig.json` | TypeScript compiler options, path aliases |
| `next.config.js` | Next.js config (image domains, build settings) |
| `tailwind.config.ts` | Tailwind CSS configuration |
| `components.json` | ShadCN component configuration |
| `firestore.rules` | Firestore security rules (currently open) |
| `apphosting.yaml` | Firebase App Hosting deployment config |

### Core Application Files

| File | Purpose |
|------|---------|
| `src/app/layout.tsx` | Root layout with Firebase providers |
| `src/app/page.tsx` | Landing/login page |
| `src/app/dashboard/auth-layout.tsx` | Protected route wrapper |
| `src/firebase/config.ts` | Firebase project credentials |
| `src/firebase/init.ts` | Firebase SDK initialization |
| `src/firebase/user-profile-provider.tsx` | User context provider |
| `src/config/nav.ts` | Navigation configuration |
| `src/lib/utils.ts` | Utility functions (cn, etc.) |
| `src/lib/seed.ts` | Database seeding script |

### Documentation Files

| File | Purpose |
|------|---------|
| `README.md` | Project overview, sprint status, changelog |
| `docs/blueprint.md` | Detailed project plan with sprint breakdown |
| `docs/project_plan.md` | Feature roadmap & strategic planning |
| `docs/design-system.md` | Color palette & typography guide |

---

## AI Integration (Genkit)

### Overview

TutorHub uses **Genkit** (Google's AI framework) with **Gemini models** for intelligent features.

### Genkit Configuration

- **Config**: `src/ai/genkit.ts`
- **Dev Server**: `src/ai/dev.ts`
- **Flows**: `src/ai/flows/`

### Available AI Flows

1. **Text Summarization** (`summarize-text-flow.ts`)
   - Summarizes student progress, session notes, etc.
   - Integrated in admin dashboard

2. **Smart Scheduling** (`smart-schedule-flow.ts`)
   - Analyzes teacher availability
   - Suggests optimal session times based on natural language requests
   - Integrated in student dashboard

### Running Genkit Dev Server

```bash
npm run genkit:dev
# or with auto-reload
npm run genkit:watch
```

### Creating a New Genkit Flow

1. Create file in `src/ai/flows/my-flow.ts`
2. Define flow with `defineFlow()`
3. Export flow from `src/ai/genkit.ts`
4. Test in Genkit Dev UI
5. Integrate into application UI

Pattern:
```typescript
import { defineFlow } from 'genkit';
import { geminiPro } from '@genkit-ai/googleai';

export const myFlow = defineFlow({
  name: 'myFlow',
  inputSchema: z.object({ input: z.string() }),
  outputSchema: z.object({ output: z.string() })
}, async (input) => {
  const result = await geminiPro.generate(input.input);
  return { output: result.text };
});
```

---

## Testing & Debugging

### Development Tools

- **Next.js Dev Server**: `http://localhost:9002`
- **Genkit Dev UI**: Launched with `npm run genkit:dev`
- **Ladle (Component Dev)**: `npm run ladle`
- **Browser DevTools**: React DevTools, Firebase Emulator Suite (optional)

### Debugging Tips

1. **Check Firestore data**: Use Firebase Console
2. **Verify authentication**: Check `user` context in React DevTools
3. **Check permissions**: Log `user.permissions` object
4. **Firestore errors**: Check browser console for permission denied errors
5. **Real-time updates not working**: Verify `onSnapshot` cleanup
6. **Build errors**: Run `npm run typecheck`

### Common Issues

**Issue**: "Permission denied" in Firestore
**Fix**: Firestore rules are currently open. Check `tenantId` in query path.

**Issue**: Page shows no data
**Fix**: Ensure database is seeded via `/seed` page.

**Issue**: User redirected to login after logging in
**Fix**: Check `user-profile-provider.tsx` is wrapping dashboard.

**Issue**: Navigation not showing for role
**Fix**: Verify role is in user's `roles` array in Firestore.

---

## Deployment

### Firebase App Hosting

The application is configured for deployment to Firebase App Hosting.

**Configuration**: `apphosting.yaml`

### Pre-Deployment Checklist

- [ ] Harden Firestore security rules (CRITICAL)
- [ ] Add Firebase Storage security rules
- [ ] Remove development-only routes (`/seed`)
- [ ] Set up environment variables
- [ ] Configure production Firebase project
- [ ] Test all role-based access controls
- [ ] Verify Google OAuth credentials
- [ ] Enable Firebase Analytics (optional)
- [ ] Set up error monitoring (Sentry, etc.)

### Build & Deploy

```bash
# Type check
npm run typecheck

# Production build
npm run build

# Deploy to Firebase
# (Use Firebase CLI or CI/CD pipeline)
```

### Environment Variables

Create `.env.local` for local development:

```
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
# etc.
```

**Note**: Firebase config is currently in `src/firebase/config.ts` (should be moved to env vars for production).

---

## Development Principles for AI Assistants

### DO:
- ✅ Always connect to live Firestore data
- ✅ Use real-time listeners (`onSnapshot`)
- ✅ Follow existing patterns and file structure
- ✅ Provide user feedback with toasts
- ✅ Handle errors gracefully
- ✅ Use TypeScript types strictly
- ✅ Respect multi-tenant architecture
- ✅ Follow role-based access patterns
- ✅ Test with seeded database
- ✅ Keep components simple and focused

### DON'T:
- ❌ Use mock or static data
- ❌ Skip error handling
- ❌ Ignore TypeScript errors
- ❌ Hard-code tenant IDs
- ❌ Create global queries (use per-user subcollections)
- ❌ Skip user feedback (loading, success, error states)
- ❌ Modify existing working patterns without reason
- ❌ Add dependencies without discussion
- ❌ Commit sensitive credentials
- ❌ Deploy without hardening security rules

---

## Quick Reference

### Key Commands

```bash
npm run dev          # Start Next.js dev server (port 9002)
npm run genkit:dev   # Start Genkit AI dev server
npm run build        # Production build
npm run typecheck    # TypeScript type checking
npm run ladle        # Component development
```

### Key Imports

```typescript
// Firebase
import { db, auth, storage } from '@/firebase';
import { collection, doc, onSnapshot, addDoc, updateDoc, deleteDoc } from 'firebase/firestore';

// UI Components
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';

// User Context
import { useUserProfile } from '@/firebase/user-profile-provider';

// Utilities
import { cn } from '@/lib/utils';
```

### Firestore Path Pattern

```typescript
// Tenant-scoped collection
const path = `tenants/${tenantId}/collection`;

// Per-user subcollection
const path = `tenants/${tenantId}/users/${userId}/subcollection`;
```

---

## Support & Resources

- **Project Documentation**: `/docs` folder
- **Component Demos**: Run `npm run ladle`
- **AI Flows**: Run `npm run genkit:dev`
- **Firebase Console**: [https://console.firebase.google.com](https://console.firebase.google.com)
- **Next.js Docs**: [https://nextjs.org/docs](https://nextjs.org/docs)
- **ShadCN UI**: [https://ui.shadcn.com](https://ui.shadcn.com)
- **Genkit Docs**: [https://firebase.google.com/docs/genkit](https://firebase.google.com/docs/genkit)

---

**Last Updated**: 2025-12-06
**Version**: 2.0
**Status**: Active Development (Sprint 4 Complete)
