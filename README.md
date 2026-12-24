# AI-Campaign-Mail-Sender-Email-Automation-Platform
Developed a full-stack email automation platform for sending personalized bulk emails using CSV uploads. Implemented email validation, duplicate removal, PDF attachments, and JWT authentication. Integrated Gmail SMTP and Nodemailer for automated email delivery using React.js, Node.js, Express.js, and MongoDB.

## Project structure

The React dashboard lives in `client/` and the Express API lives in `server/`. The root `package.json` contains scripts to install dependencies and start both apps.

```text
.
├── client/
│   ├── index.html              # Browser entry point
│   ├── src/
│   │   ├── main.jsx            # Mounts the React app
│   │   ├── App.jsx             # Page routing
│   │   ├── index.css           # Global styles
│   │   ├── components/
│   │   │   ├── ai/             # AI content generator
│   │   │   ├── common/         # Shared badges, modals and cards
│   │   │   ├── email/          # Email composer and template editor
│   │   │   ├── layout/         # Navigation and protected routes
│   │   │   └── leads/          # CSV import, lead forms and views
│   │   ├── context/            # Authentication and theme state
│   │   ├── pages/              # Dashboard, campaigns, reports and other screens
│   │   └── services/api.js     # HTTP client for the Express API
│   ├── vite.config.js          # Development server and API proxy
│   ├── tailwind.config.js      # Tailwind CSS configuration
│   ├── vercel.json             # Frontend deployment settings
│   └── package.json            # Frontend scripts and dependencies
├── server/
│   ├── server.js               # Starts Express and registers API routes
│   ├── config/db.js            # MongoDB connection
│   ├── routes/                 # Maps HTTP requests to controllers
│   ├── middleware/             # Authentication and error handling
│   ├── controllers/            # Request handlers for each feature
│   ├── models/                 # Mongoose schemas for campaigns, leads and more
│   ├── services/
│   │   ├── aiService.js        # AI integration
│   │   ├── csvService.js       # CSV processing
│   │   ├── emailValidationService.js
│   │   ├── leadDiscoveryService.js
│   │   └── mailerService.js    # Email delivery and scheduled campaigns
│   ├── utils/seeder.js         # Populates the database with sample data
│   └── package.json            # Backend scripts and dependencies
├── package.json                # Shared setup and startup scripts
├── Dockerfile                  # Container build instructions
└── render.yaml                 # Render deployment settings
```

To trace a campaign request, start with [Campaigns.jsx](client/src/pages/Campaigns.jsx). Follow the endpoint through [campaignRoutes.js](server/routes/campaignRoutes.js) to [campaignController.js](server/controllers/campaignController.js). The [Campaign model](server/models/Campaign.js) defines the fields stored in MongoDB.
