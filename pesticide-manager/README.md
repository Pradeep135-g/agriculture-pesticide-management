# Pesticide Manager

Pesticide Manager foundation built with Next.js, TypeScript, Tailwind CSS, PostgreSQL, Prisma, and Auth.js.

## Design reference map

The design folder remains unchanged:

- `landing` - public landing screen
- `create_account` - account and farm registration
- `login` - password/OTP and Google sign-in
- `home_dashboard` - authenticated Home dashboard
- `add_your_first_field` - first-field onboarding
- `spray_planner` - Plan setup
- `spray_result` - compliant spray calculation result
- `spray_result_blocked` - blocked spray calculation result
- `product_library` - registered product library
- `log_application` - application record form
- `locked_record` - immutable application record detail

## Routes

- `/` - landing
- `/login` - authentication shell
- `/register` - registration shell
- `/home` - Home foundation
- `/plan` - Plan foundation
- `/records` - Records foundation

Only shared navigation and foundations are implemented; individual screens are intentionally not built yet.

## Local setup

1. Copy `.env.example` to `.env`.
2. Set `DATABASE_URL` and `AUTH_SECRET`.
3. Run `npm install`.
4. Run `npx prisma generate`.
5. Run `npm run dev`.
