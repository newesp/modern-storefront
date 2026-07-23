# Modern Storefront 🛒

A modern, responsive e-commerce storefront built with the latest frontend technologies and a serverless backend.

This project was recently migrated from a legacy React (CRA) + Express architecture to a completely modern stack using Vite, React 19, and Supabase.

## 🚀 Tech Stack

- **Frontend Framework**: [React 19](https://react.dev/)
- **Build Tool**: [Vite](https://vitejs.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **UI Component Library**: [Mantine UI v7](https://mantine.dev/)
- **Styling**: Emotion & CSS Modules
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Backend as a Service (BaaS)**: [Supabase](https://supabase.com/) (Auth, Database, Edge Functions)
- **Deployment**: [Vercel](https://vercel.com/)

## ✨ Key Features

- **Authentication**: Seamless login and signup using Supabase Auth (including Google OAuth and Magic Links).
- **Product Catalog**: Dynamic product browsing with detailed product views and responsive layout grids.
- **Shopping Cart**: LocalStorage-backed cart drawer for persistent shopping sessions.
- **Checkout Flow**: Streamlined mock checkout process to simulate real-world e-commerce interactions.
- **Order History**: Dedicated dashboard for customers to track their order status, download digital products, and cancel pending orders.
- **Admin Dashboard**: Comprehensive management interface for administrators to manage product inventory and update customer order statuses.
- **Theme**: Beautiful light/dark mode support powered by Mantine UI.

## 🛠️ Getting Started

### Prerequisites

Make sure you have [Node.js](https://nodejs.org/) (v18+) and npm installed.

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/newesp/modern-storefront.git
   cd modern-storefront
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Setup environment variables:
   Copy `.env.example` to `.env` and fill in your Supabase configuration keys.
   ```bash
   cp .env.example .env
   ```
   You will need a Supabase project with the appropriate tables (`products`, `orders`, `order_items`) and Row Level Security (RLS) policies configured.

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser to `http://localhost:5173`.

## 📦 Build for Production

To build the app for production:

```bash
npm run build
```

The compiled assets will be output to the `dist/` directory.

## 📜 License

This project is licensed under the MIT License - see the LICENSE file for details.
