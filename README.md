# QT Mini Admin Backend

This is the backend for the QT mini admin panel take-home test.

## Features

- SQLite data store (file \`data/database.sqlite\`)

- User CRUD: create, list, get, update, delete

- Roles & statuses validation

- SHA-384 hashing of user email + RSA signature stored per user

- \`/users/export\` endpoint returns all users serialized in Protobuf

- \`/users/public-key\` exposes the public key for client-side signature verification

## Setup

1. Install dependencies

```bash

cd be

npm install

```

2. Start server

```bash

npm run dev

```

# or

```bash

npm start

```

## Endpoints

POST /users — create user. Body: { "email": "a@b.com", "role": "user", "status": "active" }

GET /users — list users (returns email + signature fields)

GET /users/:id — get user

PATCH /users/:id — update user (if email changed, will re-hash/sign)

DELETE /users/:id — delete user

GET /users/export — returns protobuf data for all users (application/x-protobuf)

GET /users/public-key — returns PEM-format public key (text/plain)


## Protobuf & Signature

### ⚙️ Understanding Protocol Buffers (Protobuf)

Normally, the backend sends data in **JSON** format, for example:
`   { "id": 1, "email": "user@example.com" }   `

However, for this project, we are required to also send the same data using a special, **compressed binary format** called **Protocol Buffers (protobuf)**.

**Protobuf** is essentially a faster and smaller alternative to JSON.It helps transfer data more efficiently between systems and is often used in high-performance applications.

In our project:

*   The **backend** exposes a route /users/export that sends all users encoded in **protobuf format**.
    
*   The **frontend** fetches this binary data, **decodes** it back into readable objects, and then displays the users in a table.
    

In simple terms:✅ **Backend** = converts users → protobuf → sends✅ **Frontend** = receives protobuf → decodes → displays

That’s the purpose of using **protobuf** in this project.

### 🔐 Understanding Digital Signatures

The **digital signature** part focuses on **security** and **data integrity** — making sure the users shown in the admin panel were genuinely created by the backend and haven’t been modified elsewhere.

Here’s the process:

1.  hash = SHA-384(email)
    
2.  The backend then **signs** this hash using a **private key** (like a secret pen).This creates a **digital signature**, which acts as proof that the data came from the backend.
    
3.  The signature is stored together with the user record.
    
4.  When the frontend retrieves users (via protobuf), it also gets these signatures.
    
5.  Using the **public key** (the verification pen), the frontend **verifies** that each signature is valid.
    

If verification succeeds ✅→ The user is displayed in the table.

If verification fails ❌→ The user is ignored (since it may have been tampered with).

In short:**The digital signature acts like a stamp of authenticity**, ensuring that only users created by the backend are trusted and displayed on the admin panel.

