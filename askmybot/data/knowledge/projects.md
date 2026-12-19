# Flagship Projects

## Kairos — Field Intelligence Platform for Oil Spill Detection (SIH 2026, NTRO)
- Repository: https://github.com/imChinmoy/Kairos
- Backend Stack: Node.js, Express, TypeScript, MongoDB, Mongoose, JWT, Zod, Jest, Supertest, Swagger/OpenAPI
- Mobile Stack: Flutter, Riverpod, GoRouter, Dio, Hive, flutter_map, FCM
- Problem & Scope: Offline-capable field intelligence platform for oil spill detection built for Smart India Hackathon (SIH) 2026 (NTRO).
- Backend API Gateway: Designed 28 REST endpoints covering authentication, inspections, evidence uploads, and offline sync. Secured with JWT access and refresh tokens, 3 middleware layers (authentication, role authorization, rate limiting), Zod request validation, and audit logging.
- Data Integrity & Offline Sync: Modeled 9 MongoDB collections with Mongoose and enforced idempotency keys so retried offline uploads never create duplicate records.
- Testing & Docs: Verified auth and authorization flows with 17 Jest and Supertest test cases; documented all endpoints with Swagger/OpenAPI.
- Offline-First Flutter Client: Built an 8-module Flutter client featuring a Hive offline sync queue that replays 4 request types (POST, PUT, PATCH, file upload) with retry tracking and idempotency keys when connectivity returns.

## OrderUp — Canteen Management App with Payments & Real-Time Orders
- Repository: https://github.com/imChinmoy/OrderUp
- Stack: Flutter, Dart, Riverpod, GoRouter, Hive, Node.js, Express, MongoDB, Socket.IO, Razorpay, SendGrid, Helmet
- Architecture: 25 REST endpoints (Node.js, Express, MongoDB) paired with an 11-module, 115-Dart-file Flutter client structured with clean data, domain, and presentation layers.
- Roles & Security: Supports 2 user roles (student and admin) protected with JWT, admin-only routes, Helmet security headers, and SendGrid email workflows.
- Payments & Real-Time Updates: Integrated Razorpay checkout with server-side payment verification and 3 Socket.IO events tracking 5 order statuses in real time.
- Mobile Features: QR-based order verification using qr_flutter and mobile_scanner, Hive local persistence, and geolocator location features.

## Ixia — AI Coding Agent for the Terminal
- Repository: https://github.com/imChinmoy/Ixia
- Stack: TypeScript, Node.js, pnpm monorepo, Groq, Vitest
- Architecture: Architected a 12-package pnpm monorepo separating agent, planner, LLM, tools, context, and verification layers.
- LLM Layer: Built a provider-agnostic LLM streaming layer connected to Groq.
- Agent Loop & Safety: Implemented a controlled agent loop with iteration limits, AbortSignal cancellation, and a schema-validated tool registry. Explicitly excluded `.env` files and credentials from LLM context to protect secrets.
- Quality: Covered across packages with 40 Vitest test files.

## Irys — Offline Emergency Communication App
- Repository: https://github.com/imChinmoy/Irys
- Stack: Kotlin, Jetpack Compose, MVVM, Hilt, Room, Bluetooth Low Energy (BLE)
- Scope: Native Android app (98 Kotlin files, 9 feature modules) enabling offline emergency messaging over Bluetooth Low Energy with a 4-characteristic GATT service.
- Reliability: Built using MVVM, Hilt dependency injection, and Room persistence supporting 4 message priority levels, a 24-hour message TTL, and 35 unit tests.
