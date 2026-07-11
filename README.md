# Monopoly Brain

Monopoly Brain is a React Native app built with Expo Router for tracking Monopoly game money, player balances, transfers, and payment-based top-ups.

# Website View
- GitHub: https://github.com/not-uzual/Monopoly-Brain
- Deployed Link: https://monopoly-brain.vercel.app/

## What it does

- Create and manage a Monopoly game room
- Track player balances during gameplay
- Handle transfers, bank pay, bank collect, and split payments
- Buy in-game money through Razorpay in a standalone Android build

## Backend

The app uses a Node.js and Express backend with Socket.IO and Razorpay.

- Backend URL: https://monopoly-brain-backend.onrender.com/
- Backend source: https://github.com/devsGear/Monopoly-Brain-Backend

The backend is responsible for:

- Creating Razorpay orders
- Verifying Razorpay payments on the server
- Redirecting back into the app after payment success or failure
- Managing Socket.IO game rooms and live game events

## Payment flow

1. The app creates a Razorpay order through the backend.
2. Razorpay checkout opens in a standalone build.
3. The user pays.
4. The backend verifies the payment signature.
5. The backend redirects the app with a deep link.
6. The app returns to the running game and updates the balance.

## Environment variables

Frontend:

- `EXPO_PUBLIC_BACKEND_URL`
- `EXPO_PUBLIC_RAZORPAY_KEY_ID`

Backend:

- `RAZORPAY_KEY_ID`
- `RAZORPAY_KEY_SECRET`

## Notes

- This app is intended for development builds, preview builds, and production APK/AAB builds.
- It does not target Expo Go for the payment flow.

