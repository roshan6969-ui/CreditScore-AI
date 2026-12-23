# CreditScore AI 💳

An educational credit score estimation and improvement platform built using React, Node.js, Express and PostgreSQL.

## 📌 About the Project

CreditScore AI helps users understand their financial health through an estimated credit score, loan eligibility estimation and personalized credit improvement recommendations.

## ✨ Features

- User registration and login
- Secure password hashing
- Financial profile assessment
- Estimated credit score calculation (300–900)
- Speedometer-style credit score visualization
- Estimated loan eligibility
- Personalized Credit Improvement Advisor
- High, Medium and Low priority recommendations

## 🛠️ Tech Stack

*Frontend*
- React.js
- Vite
- CSS

*Backend*
- Node.js
- Express.js
- REST API
- JWT Authentication
- bcryptjs

*Database*
- PostgreSQL

*Tools*
- Visual Studio Code
- Git and GitHub

## ⚙️ Run Locally

### 1. Clone the repository

bash
git clone https://github.com/roshan6969-ui/CreditScore-AI.git
cd CreditScore-AI


### 2. Start the backend

bash
cd backend
npm install


Configure your .env file with your database credentials and JWT secret.

bash
npm run dev


### 3. Start the frontend

Open another terminal:

bash
cd frontend
npm install
npm run dev


Open the local Vite URL shown in your terminal.

## 📊 Credit Score Calculation

The application uses a simplified rule-based model based on:
- Employment status
- Payment history
- Existing loan amount
- Monthly income
- Monthly expenses

## ⚠️ Disclaimer

The calculated score and loan eligibility are educational estimates only. They are not official CIBIL or credit bureau scores, financial advice, or guarantees of loan approval.

## 👨‍💻 Author

*Roshan Talaviya*

GitHub: [roshan6969-ui](https://github.com/roshan6969-ui)
