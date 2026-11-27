SHEGAON EATS & STAYS — GITHUB PAGES READY PACKAGE
=================================================

IMAGE FIXES IN THIS PACKAGE
- All homepage hero, category, street-food gallery and stay-section images now use files stored inside assets/.
- External image hotlinks have been removed from the homepage and stylesheet.
- All 60 listing cards have unique image paths.
- All local image paths referenced by HTML/CSS/JavaScript were checked against the files in this package.
- The assets/v2, assets/illustrative and assets/food folders are preserved.

GITHUB PAGES PUBLISHING
1. Extract this ZIP.
2. Open the extracted folder named Shegaon_Eats_Stays_Frontend.
3. Upload the CONTENTS of that folder to the root of your GitHub repository (index.html, CSS/JS files, assets folder, etc.).
4. Keep the assets folder and its subfolders in the same structure. Do not move image files out of assets.
5. Commit the changes and wait for GitHub Pages to redeploy.
6. Open the published site and hard-refresh it if an older cached version appears.

SUPABASE — PRESERVED
- supabase-config.js has been kept unchanged.
- details.html continues to load the Supabase JS v2 library, supabase-config.js, places.js and details.js.
- Reviews and customer reports in the place-details flow use Supabase when the required tables, policies and complaint-media bucket are configured.
- apply-admin.html continues to use the existing Supabase RPC flow for invitation applications.
- Do not replace the publishable/anon key with a service_role key. Never put a service_role key in frontend code.

IMPORTANT BACKEND LIMITATIONS
- The public business-submission form (business.js) currently saves to browser localStorage, not to Supabase. Requests will not automatically appear on a different device.
- The admin dashboard (admin.js) currently uses browser localStorage and a demo client-side login. It is not production-grade authentication and must not be treated as secure for a public launch.
- The invite application page calls the existing submit_admin_application RPC. Its Supabase function and related database setup must already exist in the project.
- Before relying on admin tools for real customer data, move admin authentication and business requests to a secure server-side/Supabase Auth + RLS workflow.

LOCAL TEST
1. Open this folder in VS Code.
2. Run index.html with Live Server.
3. Test category filters, listing cards and View details links.
4. In View details, test reviews and reports against the configured Supabase project.

LISTING INFORMATION
Public listing details, phone numbers and addresses can change. Confirm details with the business before relying on them. See LISTING_VERIFICATION.txt and VERIFICATION_AND_PHOTO_STATUS.txt for the included source and photo notes.
