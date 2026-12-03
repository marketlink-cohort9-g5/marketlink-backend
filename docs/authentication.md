# MarketLink Authentication API Documentation

**Project:** MarketLink  
**Team:** TechCrush Cohort 9, Group 5  
**Module:** Authentication  
**Version:** 1.0 — Development

## Base URL

http://localhost:5000/api/v1

## Technology Stack

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose
- Joi
- bcrypt
- JSON Web Token
- Resend
- Express Rate Limit

## Authentication Endpoints

| Method | Endpoint | Authorization |
|---|---|---|
| POST | /auth/request-otp | None |
| POST | /auth/resend-otp | None |
| POST | /auth/verify-otp | None |
| POST | /auth/register | Registration token |
| POST | /auth/login | None |
| GET | /auth/me | Access token |
| POST | /auth/switch-role | Access token |

## 1. Request OTP

**POST /auth/request-otp**

Accepts either an email address or Nigerian phone number. Generates a six-digit verification code valid for five minutes.

Request body:

```json
{
    "phoneNumber": "+2348012345678"
}
```

Alternatively:

```json
{
    "email": "test@example.com"
}
```

Success status: 200 OK.

## 2. Resend OTP

**POST /auth/resend-otp**

Accepts the same request body as the request OTP endpoint. A 60-second cooldown applies.

Success status: 200 OK.

## 3. Verify OTP

**POST /auth/verify-otp**

Validates the submitted verification code and returns a registration token.

```json
{
    "phoneNumber": "+2348012345678",
    "otp": "123456"
}
```

An email address can be supplied instead of a phone number.

Success status: 200 OK.

## 4. Register User

**POST /auth/register**

Requires a valid registration token in the Authorization header using the Bearer scheme.

```json
{
    "fullName": "MarketLink Test User",
    "role": "retailer",
    "pin": "1234"
}
```

Supported registration roles are retailer and wholesaler.

Success status: 201 Created.

## 5. Login User

**POST /auth/login**

Authenticates an existing user using their verified email address or phone number and PIN.

```json
{
    "phoneNumber": "+2348012345678",
    "pin": "1234"
}
```

Success status: 200 OK.

The response contains an access token and user information.

## 6. Get User Profile

**GET /auth/me**

Requires a valid Bearer access token. Returns authenticated user information without exposing the PIN hash.

Request body: None.

Success status: 200 OK.

## 7. Switch Role

**POST /auth/switch-role**

Requires a valid Bearer access token.

```json
{
    "role": "wholesaler"
}
```

Users can only switch between roles already assigned to their accounts.

Success status: 200 OK.

## Security Controls

- HMAC-SHA256 OTP hashing.
- Five-minute OTP expiration.
- OTP resend cooldown and verification attempt limits.
- bcrypt PIN hashing with 12 salt rounds.
- Separate JWT secrets for registration and access tokens.
- Ten-minute registration token validity.
- One-hour access token validity.
- Registration token reuse protection.
- IP-based and account-level login attempt protection.
- Role-based access control.
- Request validation using Joi.

## HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Account created |
| 400 | Invalid request or verification details |
| 401 | Invalid credentials or token |
| 403 | Insufficient permissions |
| 409 | Duplicate account or consumed registration token |
| 429 | Request or attempt limit exceeded |
| 500 | Internal server error |

## Current Limitations

- Phone OTP delivery is simulated through mock SMS for local development.
- Resend email delivery is subject to development sending-domain restrictions.
- The API currently runs locally.
- Business onboarding and wholesaler verification are separate modules.
- Production-grade distributed rate limiting, account recovery and session revocation require further development.

## Testing

The API is tested using Postman, Git Bash curl commands and individual utility test scripts. The Postman collection is available in the backend repository's docs directory.