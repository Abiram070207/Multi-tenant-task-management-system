# RMC Hospital ERP - Frontend

Modern React-based frontend for the RMC Hospital ERP system.

## Tech Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **React Router v6** - Routing
- **TanStack Query (React Query)** - Data fetching and caching
- **TanStack Table** - Table functionality
- **Bootstrap 5** - UI components and styling
- **React Bootstrap** - React Bootstrap components
- **Formik** - Form management
- **React Hot Toast** - Notifications
- **Axios** - HTTP client
- **date-fns** - Date utilities
- **lodash** - Utility functions

## Getting Started

### Prerequisites

- Node.js 16+ and npm
- Backend server running on `http://localhost:8080`

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:3000`

### Build for Production

```bash
npm run build
```

## Project Structure

```
src/
├── components/          # Reusable components
│   ├── Layout.jsx      # Main layout with sidebar
│   └── DataTable.jsx   # Reusable data table
├── context/            # React context providers
│   └── AuthContext.jsx # Authentication context
├── pages/              # Page components
│   ├── admin/          # Admin module pages
│   ├── frontdesk/      # Front desk module pages
│   ├── doctor/         # Doctor module pages
│   ├── billing/        # Billing module pages
│   ├── pharmacy/       # Pharmacy module pages
│   ├── laboratory/     # Laboratory module pages
│   └── discharge/      # Discharge module pages
├── services/           # API service layer
│   ├── api.js         # Axios configuration
│   └── index.js       # Service functions
├── App.jsx            # Main app component with routing
├── main.jsx           # Entry point
└── index.css          # Global styles
```

## User Roles

The application supports 5 user roles with different access levels:

1. **ADMIN** - Full system access
2. **FRONTDESK** - Patient registration, visit management
3. **DOCTOR** - Consultation, prescriptions, lab recommendations
4. **BILLING** - Bill creation, payment collection, lab management
5. **PHARMACY** - Medicine inventory, prescription dispensing

## Default Credentials

```
Username: admin
Password: password
```

## Features by Module

### Front Desk
- Patient Registration with auto-generated UHID
- Patient Search (real-time)
- OPD Visit Marking with token generation
- Admission Marking with IP number generation
- Visit Archives with filters
- Admitted Patients management

### Doctor
- Dashboard with today's visits
- Patient consultation
- Electronic Prescription
- Lab test recommendations
- Consultation notes
- Patient history view

### Billing
- Bill creation from recommendations
- Payment collection
- Bill verification
- Revenue tracking

### Pharmacy
- Medicine inventory management
- Stock tracking
- Prescription dispensing
- Low stock alerts

### Laboratory
- Pending tests management
- Result entry
- Completed tests history
- Test status tracking

### Admin
- User management
- Role-based access control
- System configuration

## API Configuration

The frontend proxies API requests to the backend through Vite:

```javascript
// vite.config.js
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:8080',
      changeOrigin: true,
    }
  }
}
```

## Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:8080/api
```

## Development

### Running in Development

```bash
npm run dev
```

### Building for Production

```bash
npm run build
npm run preview
```

### Code Style

- ESLint and Prettier configuration can be added as needed
- Components follow functional component pattern with hooks
- CSS uses Bootstrap utility classes with custom styles in `index.css`

## State Management

- **Local State**: `useState` for component-specific state
- **Server State**: TanStack Query for API data caching
- **Auth State**: React Context for authentication
- **Form State**: Formik for form handling

## Key Dependencies

```json
{
  "react": "^18.2.0",
  "react-router-dom": "^6.20.0",
  "@tanstack/react-query": "^5.0.0",
  "@tanstack/react-table": "^8.0.0",
  "bootstrap": "^5.3.0",
  "react-bootstrap": "^2.9.0",
  "formik": "^2.4.0",
  "react-hot-toast": "^2.4.0",
  "axios": "^1.6.0"
}
```

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## License

Proprietary - RMC Hospital

## Support

For issues or questions, contact the development team.
