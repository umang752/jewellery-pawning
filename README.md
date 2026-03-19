# Jewelry Pawn Shop - Hybrid App (Web, Android, iOS) 💎

A premium, cross-platform hybrid application for a jewelry pawn shop. It features a complete system for evaluating jewelry, calculating loan amounts, and tracking loans. Built with an ultra-modern glassmorphism UI.

## Tech Stack
* **Frontend:** React, Vite, Capacitor, Vanilla CSS (Premium Glassmorphism Design)
* **Backend:** Node.js, Express, MongoDB (Mongoose)

## Project Structure
* `backend/` - Node.js Express server to handle all API operations and MongoDB integration.
* `frontend/` - Capacitor-powered React frontend app that compiles to Web, Android, and iOS natively.

---

## 🚀 How to Run

### 1. Start the Backend API (MongoDB Required)
To start the backend, ensure you have MongoDB running on your machine on port 27017, or update the MongoDB URI in `backend/server.js` to point to your MongoDB Atlas cluster.
```bash
cd backend
npm install
node server.js
```
*The server will start on http://localhost:5000*

### 2. Start the Frontend (Web Mode)
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
*This will launch the premium web interface.*

### 3. Build for Android / iOS
Thanks to Capacitor, this app translates its web core perfectly to native mobile platforms.

**Android:**
```bash
cd frontend
npm run build
npx cap add android
npx cap open android
```
*(This will open Android Studio to build and deploy the APK).*

**iOS:**
```bash
cd frontend
npm run build
npx cap add ios
npx cap open ios
```
*(This will open Xcode to build and deploy the iOS app).*

## Features
* **Jewelry Evaluation:** Analyze metal type, purity %, and jewelry weight.
* **Customer Intake:** Capture customer info, loan amount, and dynamically adjust default 3% interest rates.
* **Dashboard Overview:** Track overall metrics (Vault value, precise total gold/silver weight in grams), and monitor the last 5 entries in real-time.
* **Cross-Platform:** One premium codebase for Web, Android, and iOS using native Capacitor integrations.

## 🤝 Contributing

This project is an open-source initiative (in the spirit of Open Magento). Everyone is welcome to contribute, suggest features, and use it freely! Please feel free to open an issue or submit a pull request.

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details. This permissive license ensures that the software is free to use, modify, distribute, and commercialize.
