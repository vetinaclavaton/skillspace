# SkillSpace functional update

This package contains the existing SkillSpace project with targeted functionality updates. The existing page layout, component styling, and color palette have been retained.

## Updated files

- `backend/routes/marketplace.js`
  - Public Explore services and projects are read across accounts (excluding the logged-in user's own listings).
  - Service create/edit/delete, availability toggle, and rating aggregates.
  - Project applications, owner accept/reject, single accepted applicant, and project completion.
  - Service request create/list/status workflow.
  - Review submission for completed service requests and projects.
  - Image upload remains supported through Multer (JPG, PNG, WEBP, GIF, up to 5 MB).
- `frontend/src/pages/ExplorePage.jsx`
  - Functional Services, Freelancers, and Projects tabs.
  - Search, category, peso budget, availability, and rating filters.
  - Service request and project application forms.
  - Removed the old Latest listings label.
- `frontend/src/pages/MyServicesPage.jsx`
  - View, edit, delete, availability toggle, review summary, and in-page delete confirmation.
  - Supports uploaded image files and image URLs.
- `frontend/src/pages/MyRequestsPage.jsx`
  - Received project applications, own applications, and service requests.
  - Accept/reject, start work, mark completed, and submit ratings.
- `frontend/src/pages/DashboardPage.jsx`
  - Live statistics and actual active services, requests, and projects.
- `frontend/src/components/DashboardLayout.jsx`
  - Removed the top-header logout action while retaining the sidebar logout confirmation.
  - Added first-login Terms and Conditions acceptance, saved per account in this browser.

## Database compatibility

No schema migration is required for the tables and columns supplied in the user's screenshots/CSV. The implementation uses the existing `projects`, `services`, `service_requests`, `project_applications`, `profiles`, and `reviews` structures.

## Setup

1. Keep your existing local `backend/.env` file. It is intentionally not included in this ZIP.
2. Open a terminal in `skillspace/backend` and run `npm install`, then `npm run dev`.
3. Open another terminal in `skillspace/frontend` and run `npm install`, then `npm run dev`.
4. Keep MySQL running and confirm `backend/.env` points to the `skillspace_db` database.

## Notes

- Currency is displayed as Philippine pesos (PHP/₱).
- Terms acceptance is stored in browser localStorage per account. It is not a server-side legal-consent record because the supplied database schema has no terms-acceptance column/table.
- The uploaded source ZIP contained a local `.env`; that file and all `node_modules` folders were excluded from this updated ZIP for security and portability. Your original `.env` stays on your computer and should not be replaced.
- Frontend JSX/JS syntax and backend JavaScript syntax were checked. A production Vite build could not be completed in this environment because the uploaded `node_modules` lacked the platform-specific Rolldown native binding; reinstall dependencies locally using `npm install` if you encounter the same issue.
