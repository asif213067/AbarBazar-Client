# AbarBazar — Frontend

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-61DAFB?style=flat&logo=react)](https://react.dev/)
[![TanStack Query](https://img.shields.io/badge/TanStack_Query-5.108.3-FF4154?style=flat&logo=react-query)](https://tanstack.com/query)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.3-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![Better Auth](https://img.shields.io/badge/Better_Auth-1.7.26-orange?style=flat)](https://www.better-auth.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)

**AbarBazar** is a modern, full-stack community marketplace for buying and selling pre-owned products in Bangladesh. Built with Next.js, React, TypeScript, Tailwind CSS, and Better Auth, the platform connects buyers and sellers through a secure, user-friendly marketplace experience.

With product discovery, seller management, secure checkout integrations, administrative moderation, notifications, and an AI-powered shopping assistant, AbarBazar makes giving good things another life easier.

**Give Good Things Another Life.**

---

## Project Links

- **Live Website:** [AbarBazar](https://abarbazar-by-asif.vercel.app/)
- **Backend API:** [AbarBazar Server](https://abarbazar-server.onrender.com/)
- **Client Repository:** [AbarBazar Client](https://github.com/asif213067/AbarBazar-Client)
- **Server Repository:** [AbarBazar Server Repository](https://github.com/asif213067/AbarBazar-Server)

---

## Table of Contents

- [Project Overview](#project-overview)
- [Key Features](#key-features)
  - [Buyer Experience](#buyer-experience)
  - [Seller Experience](#seller-experience)
  - [Admin Experience](#admin-experience)
  - [AI Shopping Assistant](#ai-shopping-assistant)
  - [Authentication and Security](#authentication-and-security)
  - [Payments and Orders](#payments-and-orders)
- [Technology Stack](#technology-stack)
- [Project Architecture](#project-architecture)
- [Installation and Setup](#installation-and-setup)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Application Routes](#application-routes)
- [Backend Integration and API Communication](#backend-integration-and-api-communication)
- [Authentication and User Roles](#authentication-and-user-roles)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)
- [Author](#author)
- [License](#license)

---

## Project Overview

AbarBazar is designed to make Bangladesh's second-hand product marketplace more accessible, organized, and trustworthy.

The platform provides dedicated experiences for buyers, sellers, and administrators.

- **Buyers** can explore pre-owned products, search and filter listings, view product details, manage wishlists, place orders, complete payments, track purchases, submit reviews, and receive notifications.
- **Sellers** can apply for seller access, manage product listings, upload product images, monitor listing moderation, manage orders, update fulfillment status, and track marketplace performance.
- **Administrators** can manage users, approve seller applications, moderate listings, manage categories, monitor orders and payments, review refund requests, moderate reviews, and analyze marketplace activity.

AbarBazar also integrates an AI-powered shopping assistant to help users discover products and get marketplace-related information.

---

## Key Features

### Buyer Experience

- **Modern Marketplace Homepage:** Responsive landing page featuring product categories, featured listings, recently added products, platform benefits, and marketplace navigation.
- **Browse Listings:** Explore available pre-owned products with search, category filtering, price range, product condition, location, sorting, and pagination.
- **Product Details:** View detailed product information, multiple product images, seller information, pricing, condition, and related marketplace information.
- **Wishlist Management:** Save interesting products and manage a personalized wishlist.
- **Order Placement:** Place orders with delivery information and server-validated product pricing.
- **Order Management:** View purchase history, monitor order statuses, and manage eligible order cancellations.
- **Payment Management:** Complete checkout through supported payment gateways and view payment results.
- **Reviews and Ratings:** Submit reviews for eligible completed purchases and manage personal reviews.
- **Notifications:** Receive updates about orders, payments, listing activity, and other marketplace events.
- **Profile Management:** Manage personal account information and profile details.

### Seller Experience

- **Seller Application:** Apply for seller access through the marketplace's seller application workflow.
- **Seller Dashboard:** Monitor listing activity, orders, and marketplace performance.
- **Product Listing Management:** Create, edit, view, and manage personal product listings.
- **Image Upload:** Upload product images through the integrated ImgBB upload workflow.
- **Listing Moderation:** Track listing approval, rejection, and publication status.
- **Order Management:** View incoming orders and manage eligible fulfillment actions.
- **Order Fulfillment:** Update order status and manage the delivery process.
- **Sales Analytics:** View seller-specific marketplace statistics and performance information.
- **Notifications:** Receive listing moderation, order, and payment-related updates.

### Admin Experience

- **Admin Dashboard:** Monitor marketplace activity through centralized statistics and analytics.
- **User Management:** View users, manage account status, and control administrative permissions.
- **Seller Application Management:** Review, approve, or reject seller applications.
- **Category Management:** Create, edit, activate, deactivate, and manage product categories.
- **Listing Moderation:** Review submitted listings and approve or reject products before publication.
- **Listing Management:** Inspect and edit marketplace listings.
- **Order Management:** Monitor marketplace orders and their statuses.
- **Payment Management:** Review payment records and transaction information.
- **Refund Request Management:** Review buyer refund requests and record administrative approval or rejection decisions.
- **Review Moderation:** Inspect and manage marketplace reviews.
- **Analytics:** Monitor revenue, orders, listings, categories, and seller activity through aggregated reports.
- **Notifications:** Receive administrative updates about marketplace activities and moderation events.

### AI Shopping Assistant

AbarBazar includes an AI-powered shopping assistant integrated into the marketplace interface.

- **Gemini Integration:** Uses Google's Gemini API through the backend.
- **Product Discovery:** Helps users discover relevant marketplace listings.
- **Marketplace Guidance:** Answers questions about using the platform, buying, selling, and marketplace features.
- **Context-Aware Responses:** Uses available approved marketplace listings as the source of product information.
- **Floating Chat Interface:** Accessible through a persistent assistant button.
- **Backend API Protection:** AI credentials remain on the server rather than being exposed in the frontend.

The assistant is designed to provide helpful marketplace guidance without inventing product availability, pricing, or seller information.

### Authentication and Security

- **Better Auth Integration:** Secure authentication and session management.
- **Email and Password Authentication:** User registration and login.
- **Google OAuth:** Google-based authentication support.
- **Role-Based Access Control:** Separate access permissions for buyers, sellers, and administrators.
- **Seller Approval Workflow:** Seller permissions depend on administrative approval.
- **Protected Dashboard Routes:** Role-based dashboard access.
- **Account Management:** Support for account status and access restrictions.
- **Backend Authorization:** Protected operations are validated by the Express backend.

### Payments and Orders

- **SSLCommerz Integration:** Supports Bangladesh-focused payment checkout.
- **Stripe Integration:** Additional payment gateway integration using Stripe Checkout.
- **Payment Result Pages:** Dedicated payment success and failure experiences.
- **Order Status Management:** Supports pending, confirmed, shipped, delivered, cancelled, and refunded order states.
- **Payment Status Management:** Tracks unpaid, paid, failed, and refunded payment states.
- **Secure Order Processing:** Product prices and order information are validated on the backend.
- **Duplicate Purchase Protection:** Server-side reservation and database safeguards help prevent multiple buyers from purchasing the same listing.
- **Refund Requests:** Buyers can submit eligible refund requests for administrative review. The current refund workflow records internal/demo decisions and does not itself transfer money back to a bank account or card.

---

## Technology Stack

| Category          | Technology          | Purpose                               |
| ----------------- | ------------------- | ------------------------------------- |
| Framework         | Next.js 16          | Application framework and App Router  |
| UI Library        | React 19            | Component-based user interfaces       |
| Language          | TypeScript          | Static typing and maintainability     |
| Styling           | Tailwind CSS v4     | Responsive styling and design system  |
| UI Components     | shadcn/ui (Base UI) | Reusable interface components         |
| Icons             | Lucide React        | Consistent interface icons            |
| Authentication    | Better Auth         | Authentication and session management |
| Data Fetching     | TanStack Query      | Server-state management and caching   |
| Forms             | React Hook Form     | Form handling                         |
| Validation        | Zod                 | Schema-based validation               |
| HTTP Client       | Axios               | Backend API communication             |
| Charts            | Recharts            | Dashboard analytics visualization     |
| Notifications     | Sonner              | Toast notifications                   |
| Animation         | Motion              | UI animations and transitions         |
| Image Integration | ImgBB / ImageKit    | Product image handling                |
| AI Integration    | Google Gemini       | AI shopping assistant                 |
| Payments          | SSLCommerz / Stripe | Checkout integrations                 |

---

## Project Architecture

The frontend follows a modular Next.js App Router architecture.

The application separates page rendering, reusable components, API communication, authentication, data fetching, and shared utilities to keep the codebase maintainable.

### Main Architecture Areas

| Directory            | Responsibility                                        |
| -------------------- | ----------------------------------------------------- |
| `src/app/`           | App Router pages, layouts, and route-level components |
| `src/components/`    | Reusable UI and feature-specific components           |
| `src/components/ui/` | Shared UI primitives and shadcn components            |
| `src/hooks/`         | Reusable React hooks                                  |
| `src/lib/`           | API clients, authentication clients, and utilities    |
| `src/providers/`     | Application-level providers                           |
| `src/services/`      | Centralized backend API service modules               |
| `src/types/`         | Shared TypeScript types and interfaces                |

### Architectural Principles

- Modular and reusable component design.
- Separation of UI components and business-related API communication.
- Centralized API integration.
- Consistent form validation.
- Reusable authentication and authorization handling.
- Centralized server-state management.
- Responsive design across desktop, tablet, and mobile devices.

---

## Installation and Setup

### Prerequisites

- **Node.js:** A compatible modern Node.js version.
- **Package Manager:** npm.
- **Git:** For cloning the repository.
- **AbarBazar Backend:** The Express backend should be running locally or accessible through the deployed API.
- **MongoDB:** The backend requires a configured MongoDB database.

### 1. Clone the Repository

```bash
git clone https://github.com/asif213067/AbarBazar-Client.git

cd AbarBazar-Client
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root and configure the required public frontend variables.

See the [Environment Variables](#environment-variables) section below.

### 4. Start the Development Server

```bash
npm run dev
```

The frontend will be available at:

[**http://localhost:3000**](http://localhost:3000)

### 5. Connect the Backend

Make sure the backend is running and that the frontend API URL and authentication URL point to the correct backend address.

Backend repository:

[https://github.com/asif213067/AbarBazar-Server](https://github.com/asif213067/AbarBazar-Server)

---

## Environment Variables

The frontend uses public environment variables for API communication, authentication, image configuration, and contact form integration.

Create a `.env` file in the frontend root directory.

```env
# Application URLs
NEXT_PUBLIC_SITE_URL=http://localhost:3000
NEXT_PUBLIC_SERVER_BASE_URL=http://localhost:5000

# Better Auth
NEXT_PUBLIC_BETTER_AUTH_URL=http://localhost:5000

# ImageKit Public Configuration
NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY=
NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT=

# EmailJS Contact Form Configuration
NEXT_PUBLIC_EMAILJS_SERVICE_ID=
NEXT_PUBLIC_EMAILJS_TEMPLATE_ID=
NEXT_PUBLIC_EMAILJS_PUBLIC_KEY=
```

### Important Notes

- Never commit environment files containing credentials or sensitive configuration.
- Only use public environment variables in the frontend.
- Backend secrets, including MongoDB credentials, Gemini API keys, Stripe secret keys, SSLCommerz credentials, and ImgBB API keys, must remain on the backend.
- Configure the corresponding production environment variables in Vercel.
- Keep the frontend and backend URLs synchronized across local and production environments.

---

## Available Scripts

The following are the primary Next.js development and production commands:

| Command         | Purpose                               |
| --------------- | ------------------------------------- |
| `npm run dev`   | Starts the development server         |
| `npm run build` | Creates an optimized production build |
| `npm run start` | Starts the production server          |
| `npm run lint`  | Runs ESLint checks                    |

Run these commands from the frontend project directory.

---

## Application Routes

AbarBazar uses Next.js App Router for public pages, authentication pages, payment pages, and protected dashboards.

### Public Pages

| Route              | Description                            |
| ------------------ | -------------------------------------- |
| `/`                | Marketplace homepage                   |
| `/listings`        | Browse and search marketplace listings |
| `/listings/[id]`   | Individual product details             |
| `/category/[slug]` | Category-based product browsing        |
| `/about`           | About AbarBazar                        |
| `/contact`         | Contact form                           |
| `/payment/success` | Payment success and verification page  |
| `/payment/failed`  | Payment failure or cancellation page   |

### Authentication Pages

| Route       | Description       |
| ----------- | ----------------- |
| `/login`    | User login        |
| `/register` | User registration |

### Buyer Dashboard

| Route                            | Description              |
| -------------------------------- | ------------------------ |
| `/dashboard/buyer`               | Buyer dashboard overview |
| `/dashboard/buyer/orders`        | Buyer order management   |
| `/dashboard/buyer/wishlist`      | Saved products           |
| `/dashboard/buyer/reviews`       | Buyer reviews            |
| `/dashboard/buyer/notifications` | Buyer notifications      |
| `/dashboard/buyer/settings`      | Account settings         |
| `/dashboard/buyer/become-seller` | Seller application       |

### Seller Dashboard

| Route                             | Description               |
| --------------------------------- | ------------------------- |
| `/dashboard/seller`               | Seller dashboard overview |
| `/dashboard/seller/listings`      | Seller product listings   |
| `/dashboard/seller/orders`        | Seller order management   |
| `/dashboard/seller/notifications` | Seller notifications      |
| `/dashboard/seller/settings`      | Seller account settings   |

### Admin Dashboard

| Route                            | Description                       |
| -------------------------------- | --------------------------------- |
| `/dashboard/admin`               | Administrative overview           |
| `/dashboard/admin/users`         | User management                   |
| `/dashboard/admin/sellers`       | Seller application management     |
| `/dashboard/admin/categories`    | Category management               |
| `/dashboard/admin/listings`      | Listing moderation and management |
| `/dashboard/admin/orders`        | Order management                  |
| `/dashboard/admin/payments`      | Payment management                |
| `/dashboard/admin/refunds`       | Refund request management         |
| `/dashboard/admin/reviews`       | Review moderation                 |
| `/dashboard/admin/analytics`     | Marketplace analytics             |
| `/dashboard/admin/notifications` | Administrative notifications      |

*Note: Dashboard route availability depends on the implemented application route structure.*

---

## Backend Integration and API Communication

The frontend communicates with the AbarBazar Express backend through centralized API service modules.

### API Communication

- The backend base URL is configured using `NEXT_PUBLIC_SERVER_BASE_URL`.
- Axios is used for HTTP communication.
- Authentication sessions are integrated with Better Auth.
- Protected requests use the application's configured authentication mechanism.
- Backend responses are managed through reusable service and query layers.

### Main Backend Modules

| Module         | Responsibility                                         |
| -------------- | ------------------------------------------------------ |
| Authentication | Registration, login, and session management            |
| Users          | User profiles and administrative user management       |
| Sellers        | Seller applications and approval workflows             |
| Categories     | Marketplace category management                        |
| Listings       | Product creation, browsing, moderation, and management |
| Orders         | Purchase and order fulfillment                         |
| Payments       | SSLCommerz and Stripe checkout                         |
| Refunds        | Internal refund request and review workflow            |
| Wishlist       | Saved products                                         |
| Reviews        | Product reviews and moderation                         |
| Notifications  | Marketplace activity notifications                     |
| Analytics      | Aggregated marketplace statistics                      |
| AI Assistant   | Gemini-powered marketplace assistance                  |
| Media          | Product image uploads                                  |

### Data Fetching and State Management

TanStack Query is used to manage server state, caching, background synchronization, and query invalidation.

The service layer keeps backend requests separate from UI components, improving maintainability and consistency.

---

## Authentication and User Roles

AbarBazar implements role-based access control with three primary roles.

### Buyer

- Browse marketplace listings.
- Purchase available products.
- Manage orders and payments.
- Save products to a wishlist.
- Submit eligible product reviews.
- Manage personal profile information.

### Seller

- Apply for seller access.
- Create and manage product listings after approval.
- Monitor listing moderation.
- Manage incoming orders.
- Update eligible order statuses.
- Monitor seller dashboard statistics.

### Administrator

- Manage platform users.
- Approve or reject seller applications.
- Moderate product listings.
- Manage marketplace categories.
- Monitor orders and payments.
- Review refund requests.
- Moderate customer reviews.
- Access marketplace analytics.

Seller access is subject to the administrative approval workflow.

---

## Deployment

The AbarBazar frontend is deployed using **Vercel**, while the Express backend is hosted on **Render**.

### Frontend Deployment — Vercel

1. Push the frontend repository to GitHub.
2. Open the [Vercel Dashboard](https://vercel.com/).
3. Import the AbarBazar Client repository.
4. Configure the project settings.
5. Add the required frontend environment variables.
6. Deploy the application.

**Production Frontend:**

[https://abarbazar-by-asif.vercel.app/](https://abarbazar-by-asif.vercel.app/)

### Backend Deployment — Render

The backend is deployed separately through Render.

**Production Backend:**

[https://abarbazar-server.onrender.com/](https://abarbazar-server.onrender.com/)

### Production Configuration Checklist

- Configure the production frontend URL.
- Configure the backend API URL.
- Configure Better Auth's production URL and trusted origins.
- Verify backend CORS configuration.
- Configure MongoDB Atlas connectivity.
- Add the required backend environment variables in Render.
- Configure Google OAuth redirect URLs if Google authentication is enabled.
- Configure payment gateway credentials and webhook URLs.
- Verify production authentication and checkout functionality.

---

## Troubleshooting

### 1. Backend API Connection Failed

**Possible Cause:** The frontend API base URL is incorrect or the backend is unavailable.

**Solution:**

- Verify `NEXT_PUBLIC_SERVER_BASE_URL`.
- Confirm that the backend is running.
- Check the backend deployment status.

### 2. Authentication or Session Errors

**Possible Cause:** Incorrect Better Auth URLs or trusted-origin configuration.

**Solution:**

- Verify `NEXT_PUBLIC_BETTER_AUTH_URL`.
- Confirm the backend `BETTER_AUTH_URL` and `CLIENT_URL`.
- Check backend CORS and trusted-origin configuration.

### 3. Product Image Upload Failed

**Possible Cause:** Missing or invalid ImgBB API configuration or an unsupported image file.

**Solution:**

- Verify the backend ImgBB API configuration.
- Confirm the image file meets the application's supported formats and size limits.
- Check the backend media upload response.

### 4. Payment Initialization Failed

**Possible Cause:** Incorrect gateway configuration or backend payment initialization errors.

**Solution:**

- Verify the backend payment environment variables.
- Confirm the payment gateway is configured for the intended environment.
- Inspect backend logs for gateway errors.
- Verify webhook configuration for Stripe.

### 5. Production Environment Changes Not Applied

**Possible Cause:** Environment variables were changed without a new deployment.

**Solution:**

- Verify the environment variables in Vercel.
- Redeploy the frontend after configuration changes.
- Restart the local development server after changing `.env`.

---

## Author

**Asif Hosen**
Full-Stack Developer

- **Portfolio:** [asif-hosen.vercel.app](https://asif-hosen.vercel.app/)
- **GitHub:** [github.com/asif213067](https://github.com/asif213067)
- **LinkedIn:** [linkedin.com/in/asif-hosen](https://www.linkedin.com/in/asif-hosen/)

---

## License

This project was developed for educational and portfolio demonstration purposes as a full-stack marketplace application.

---

**AbarBazar — Give Good Things Another Life.**
