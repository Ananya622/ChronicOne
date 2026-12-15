<div align="center">

# 🩺 ChronicOne

### Build consistency. Track progress. Recover with confidence.

A chronic condition habit and health tracker that brings daily routines, health records, mood and progress together in one place.

We have also deployed FrontEnd and Backend seprately
FrontEnd Link=>https://chronicone-2.onrender.com
Backend Link=>https://chronicone-backend.onrender.com

[![Live Demo](https://img.shields.io/badge/Live_Demo-Visit_App-2ea44f?style=for-the-badge)](https://chronicone.onrender.com)
[![Repository](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/Ananya622/ChronicOne)

![React](https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-339933?style=flat-square&logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB_Atlas-47A248?style=flat-square&logo=mongodb&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white)

[Overview](#-overview) •
[Features](#-features) •
[How It Works](#-how-it-works) •
[Tech Stack](#️-tech-stack) •
[Getting Started](#-getting-started) •
[Roadmap](#-roadmap)

</div>

---

## 📌 Overview

Living with a chronic condition often means juggling several daily routines, keeping track of health information and staying consistent over the long term.

**ChronicOne** makes this simpler. Users choose their condition during onboarding, get a personalized dashboard, log daily habits, maintain health records and follow their consistency on a visual progress calendar.

---

## ✨ Features

| Feature | What it offers |
|---|---|
| 🔐 **Authentication** | Registration, login and profile management, secured with JWT |
| 🧭 **Condition-Based Onboarding** | A habit and dashboard experience adapted to the selected condition and preferences |
| 📊 **Personalized Dashboard** | Daily activities, habit completion and quick navigation in one view |
| ✅ **Habit Tracking** | Medication, exercise, diet and more, with streaks and grace days |
| 🗓️ **Progress Heatmap** | Calendar-style view that reveals patterns in daily consistency |
| 📋 **Health Records** | Organized health measurements and biomarker readings |
| 😊 **Mood & Notes** | Daily mood, wellness entries and personal notes |
| ⚙️ **Profile & Preferences** | Account, reminder and display settings |

### Flexible Habit Logging

Progress is rarely all or nothing, so each habit can be recorded at one of four levels:

| Status | Meaning |
|:---:|---|
| 🟢 **FULL** | Habit completed |
| 🟡 **PARTIAL** | Habit partially completed |
| 🟠 **LOW** | Minimal completion |
| 🔴 **MISSED** | Habit not completed |

> **Grace days** support users when they miss a routine.

---

## 🔄 How It Works

```mermaid
flowchart LR
    A[Register / Log in] --> B[Select condition]
    B --> C[Personalized dashboard]
    C --> D[Log habits]
    C --> E[Record health data and mood]
    D --> F[Streaks and heatmap]
```

## 📸 Screenshots

| Dashboard | Habit Tracking |
|:---:|:---:|
| <img width="1918" height="901" alt="image" src="https://github.com/user-attachments/assets/5bb4b642-332c-409d-9fee-faae3bd7d7e9" />
| <img width="1447" height="866" alt="image" src="https://github.com/user-attachments/assets/10f8279f-337c-4f3b-ad42-5fc28d0b48ef" />
|

| Progress Calendar | Health Records |
|:---:|:---:|
| <img width="1912" height="902" alt="image" src="https://github.com/user-attachments/assets/3725cbbc-26cd-4da6-a124-2cad42b0bd63" />
| <img width="1178" height="872" alt="image" src="https://github.com/user-attachments/assets/ff5aa64b-8def-40e0-9c49-135b04bc0386" />
| <img width="1911" height="916" alt="image" src="https://github.com/user-attachments/assets/4d51dca8-8765-47fc-aa2d-b01279f13f3f" />

 |

| Login | Sign Up |
|:---:|:---:|
|<img width="842" height="790" alt="image" src="https://github.com/user-attachments/assets/65632469-c753-4b45-a65e-ef6c3d7c77ad" />
| <img width="767" height="830" alt="image" src="https://github.com/user-attachments/assets/17d02da1-074f-46a0-9330-24ea301d356b" />
|<img width="1197" height="796" alt="image" src="https://github.com/user-attachments/assets/da14f971-57cc-4d0a-94d8-5f556db324c5" />


| Condition Selection | Mood Tracking |
|:---:|:---:|
| <img width="972" height="825" alt="image" src="https://github.com/user-attachments/assets/1e9649dc-481a-41cf-88de-99df43273428" />
| <img width="950" height="693" alt="image" src="https://github.com/user-attachments/assets/f94de69a-fa64-416e-b034-edc9afde851e" />
|<img width="657" height="260" alt="image" src="https://github.com/user-attachments/assets/f1b38851-b88b-4ad7-9d39-1920d55f7a36" />


| Profile |
|:---:|
| <img width="1565" height="882" alt="image" src="https://github.com/user-attachments/assets/6b5a47e9-2ae7-4182-9b32-f88fba574f3b" />
|<img width="1270" height="873" alt="image" src="https://github.com/user-attachments/assets/ea487aa1-7bdd-4ba1-a394-76bedef2cf61" />



---

## 🛠️ Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React.js, Vite, HTML, CSS, JavaScript |
| **Backend** | Node.js, Express.js |
| **Database** | MongoDB Atlas with Mongoose |
| **Authentication** | JSON Web Tokens (JWT) |
| **Hosting** | Render |
| **Version Control** | Git, GitHub |

### Architecture

```mermaid
flowchart LR
    UI[React Frontend] <-->|REST API| API[Express.js Server]
    API <-->|Mongoose| DB[(MongoDB Atlas)]
```

JWT-based authentication protects user-specific resources.

---

## 🚀 Getting Started

### Prerequisites

- Node.js and npm
- Git
- A MongoDB Atlas account or MongoDB connection string

### Installation

```bash
# Clone the repository
git clone https://github.com/Ananya622/ChronicOne.git
cd ChronicOne

# Install backend dependencies
npm install

# Install frontend dependencies
cd fe
npm install
cd ..
```

### Environment Variables

Create a `.env` file where the server configuration expects it (root or backend directory):

```env
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_secure_jwt_secret
PORT=5000
```

> ⚠️ Never commit your `.env` file to version control.

### Run Locally

```bash
# Start the application (from the project root)
npm start

# Start the Vite development server, if running the frontend separately
cd fe
npm run dev
```

Then open the local URL shown in your terminal.

---

## 📁 Project Structure

```text
ChronicOne/
├── ce1/                  # Legacy frontend files
├── ce2/                  # Backend application
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   └── server.js
├── fe/                   # React + Vite frontend
│   ├── public/
│   ├── src/
│   └── package.json
├── .gitignore
├── package.json
└── README.md
```

---

## 🔐 Security & Privacy

- Protected resources require JWT authentication
- Sensitive configuration is kept in environment variables
- User-specific data is handled through the backend
- Database credentials are not stored in the public repository

---

## 🔮 Roadmap

- [ ] Automated medication and habit notifications
- [ ] Deeper health analytics and progress insights
- [ ] Additional visualizations and reports
- [ ] Expanded personalization for more chronic conditions
- [ ] Caregiver and healthcare provider collaboration

---

## ⚠️ Disclaimer

ChronicOne is intended for informational and organizational purposes only. It is not a medical diagnostic tool and does not replace professional medical advice, diagnosis or treatment.

⭐ If you find this project interesting, consider giving the repository a star!
