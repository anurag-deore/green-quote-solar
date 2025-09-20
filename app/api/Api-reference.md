API Reference
=============

This document provides a brief reference for the API endpoints in the Green Quote Solar application.

### Authentication

#### POST /api/auth/register

*   **Description:** Registers a new user account.
    
*   **Request Body:** Expects user details like name, email, and password.
    
*   **Response:** Returns the newly created user object or a success message.
    

#### GET | POST /api/auth/\*

*   **Description:** Handled by NextAuth.js for all authentication-related operations. This includes sign-in, sign-out, session management, and OAuth callbacks.
    
*   **Endpoints:**
    
    *   /api/auth/signin: Initiates the sign-in process.
        
    *   /api/auth/signout: Signs the user out.
        
    *   /api/auth/session: Retrieves the current user session.
        
    *   /api/auth/providers: Gets the list of configured authentication providers.
        
    *   /api/auth/callback/\[provider\]: Handles the callback from an OAuth provider.
        

### Quotes

#### GET /api/quotes

*   **Description:** Fetches quotes for the currently authenticated user.
    
*   **Authentication:** Required.
    
*   **Response:** An array of quote objects belonging to the user.
    

#### POST /api/quotes

*   **Description:** Creates a new quote request.
    
*   **Authentication:** Required.
    
*   **Request Body:** Contains details needed to generate a quote, such as address, energy consumption, and roof details.
    
*   **Response:** The newly created quote object.
    

### Admin

#### GET /api/admin/quotes

*   **Description:** Fetches all user quote requests for administrative review.
    
*   **Authentication:** Required (Admin role).
    
*   **Response:** An array of all quote objects in the system.
    

### Health Check

#### GET /api/health

*   **Description:** A simple health check endpoint to verify that the API is running.
    
*   **Response:** Returns a status of 200 OK with a simple JSON message like { "status": "ok" }
