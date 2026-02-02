1. Login sometimes fails even with correct credentials

Location:
backend/routes/auth.js — around line 29

What was wrong:
bcrypt.compare() is an asynchronous function, but it was called without await. This caused the password validation to behave unpredictably.

How I fixed it:
Added await before bcrypt.compare() so the comparison completes before checking the result.

Why this fix is correct:
Awaiting the promise ensures that password validation always runs correctly before login succeeds or fails.

2. Check-in form does not submit properly

Location:

frontend/pages/CheckIn.jsx — around line 58

backend/routes/checkin.js — around line 32

What was wrong:

The form submission caused a page reload because e.preventDefault() was missing.

Backend validation errors returned HTTP 200, causing the frontend to treat errors as successful responses.

How I fixed it:

Added e.preventDefault() in the submit handler.

Changed backend responses to return proper error status codes like 400 and 403.

Why this fix is correct:
Preventing page reload ensures smooth form submission, and correct HTTP status codes allow the frontend to handle errors properly.

3. Dashboard shows incorrect data for some users

Location:
frontend/pages/Dashboard.jsx — around line 15

What was wrong:
The dashboard API endpoint was chosen using a hardcoded user ID (user.id === 1) instead of the user’s role.

How I fixed it:
Replaced the hardcoded ID check with role-based logic using user.role.

Why this fix is correct:
Dashboard data is role-dependent, and using user.role ensures the correct API is called for managers and employees.

4. Attendance history page crashes on load

Location:
frontend/pages/History.jsx — around line 7

What was wrong:
The checkins state was initialized as null, but .reduce() was called on it during render, causing a runtime error.

How I fixed it:
Initialized checkins as an empty array and added safe guards for calculations.

Why this fix is correct:
Ensures the component renders safely before data is loaded, preventing crashes.

5. API returns wrong status codes in certain scenarios

Location:
backend/routes/checkin.js — around line 30

What was wrong:
Validation errors returned HTTP 200, which is incorrect for failed requests.

How I fixed it:
Updated responses to return appropriate status codes such as 400, 403, and 404.

Why this fix is correct:
Correct status codes improve API reliability and allow frontend error handling to work correctly.

6. Location data is not being saved correctly

Location:

frontend/pages/CheckIn.jsx — around line 66

backend/routes/checkin.js — around line 28

What was wrong:
Latitude and longitude could be missing or undefined when submitting a check-in.

How I fixed it:

Added frontend validation to ensure location exists before submitting.

Added backend validation to reject requests without location data.

Why this fix is correct:
Guarantees that every check-in has valid location data stored.

7. React component performance issues and incorrect updates

Location:
frontend/components/ActivityList.jsx — around line 18

What was wrong:
A setInterval was created in useEffect but never cleared, causing memory leaks and unnecessary re-renders.

How I fixed it:
Added a cleanup function to clear the interval when the component unmounts.

Why this fix is correct:
Prevents memory leaks and improves performance by stopping unnecessary updates.