# DistroPro - Distribution Management System

A professional web application for managing distribution business operations.

## Features
- **Multi-Company Support**: Manage multiple suppliers.
- **Inventory Tracking**: Stock levels, low-stock alerts, and pricing.
- **Sales & Performance**: Track salesman performance and commissions.
- **Shop Credit Management**: Monitor shop limits and partial payments.
- **Advanced Reports**: Daily, weekly, and monthly insights.

## Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [SQLite3](https://sqlite.org/) (Built into the project)

## Setup Instructions

### 1. Backend Setup
1. Open a terminal in the project root.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   The backend will run on `http://localhost:5000`.

### 2. Frontend Setup
1. Simply open `public/index.html` in any modern web browser.
2. Alternatively, use a static file server if available (e.g., Live Server in VS Code).

## Technology Stack
- **Frontend**: Vanilla HTML5, CSS3 (Modern Glassmorphism), ES Modules.
- **Backend**: Node.js, Express.js.
- **Database**: SQLite3.
- **Visualization**: Chart.js.
- **Icons**: Lucide.

## Customization
- To use **MySQL** instead of SQLite, update `server/db.js` with your MySQL connection details and change the `sqlite3` driver to `mysql2`.
- UI themes can be adjusted in `public/css/styles.css` via the `:root` variables.
