FitGenius Mobile - Workout Management Update

Included:
- Workouts tab with authenticated workout-plan listing
- Create workout plan form
- View plan exercises and add exercises
- Start workout session using the existing backend endpoint
- Resume an active workout
- Log completed sets with weight (kg) and reps
- Complete workout and save it to history
- View workout history
- Loading, error, retry, empty and pull-to-refresh states
- Existing Home, Progress and authentication flows retained

Install:
1. Replace your existing FitGenius-AI/mobile folder with this mobile folder.
2. Open PowerShell in the mobile folder and run: npm install
3. Keep the backend running in a separate terminal with: npm run dev
4. Run: npx expo start --clear
5. Open the Workouts tab in Expo Go.

The .env file uses the current physical-device API URL:
http://10.121.115.222:5000/api/v1
If your PC's LAN IP changes, update EXPO_PUBLIC_API_URL in mobile/.env.

Backend contracts were checked against the supplied server source:
- GET/POST /workouts
- GET /workouts/:id
- POST /workouts/:workoutPlanId/exercises
- POST /workout-sessions
- GET /workout-sessions/active
- GET /workout-sessions
- POST /workout-sessions/:sessionId/exercises/:sessionExerciseId/sets
- PATCH /workout-sessions/:sessionId/complete
