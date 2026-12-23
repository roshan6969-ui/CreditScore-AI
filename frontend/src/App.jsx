
import { useState } from "react";
import "./App.css";

const API_URL = "http://localhost:5000/api/auth";

function App() {
  const [isLogin, setIsLogin] = useState(true);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const [user, setUser] = useState(() => {
    try {
      const token = localStorage.getItem("token");
      const savedUser = localStorage.getItem("user");
      return token && savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  // Financial profile
  const [income, setIncome] = useState("");
  const [employment, setEmployment] = useState("");
  const [existingLoans, setExistingLoans] = useState("");
  const [expenses, setExpenses] = useState("");
  const [paymentHistory, setPaymentHistory] = useState("");

  const [creditScore, setCreditScore] = useState(null);
  const [loanEligibility, setLoanEligibility] = useState(null);
  const [recommendations, setRecommendations] = useState([]);

  // Authentication
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    setLoading(true);

    try {
      const endpoint = isLogin ? "/login" : "/register";

      const response = await fetch(`${API_URL}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(
          isLogin
            ? { email, password }
            : {
                full_name: fullName,
                email,
                password,
              }
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong");
      }

      if (isLogin) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));

        setUser(data.user);
        setMessage("Login successful!");
      } else {
        setMessage("Registration successful! Please login.");
        setIsLogin(true);
        setPassword("");
      }
    } catch (error) {
      setMessage(error.message || "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
    setEmail("");
    setPassword("");
    setMessage("");
    setCreditScore(null);
    setLoanEligibility(null);
    setRecommendations([]);
  };

  // Calculate score and recommendations
  const calculateScore = (e) => {
    e.preventDefault();

    const monthlyIncome = Number(income);
    const loans = Number(existingLoans);
    const monthlyExpenses = Number(expenses);

    if (
      monthlyIncome <= 0 ||
      loans < 0 ||
      monthlyExpenses < 0 ||
      monthlyExpenses > monthlyIncome
    ) {
      alert("Please enter valid financial details.");
      return;
    }

    let score = 650;

    // Employment stability
    if (employment === "Salaried") {
      score += 50;
    } else if (employment === "Self-employed") {
      score += 30;
    }

    // Payment history
    if (paymentHistory === "Excellent") {
      score += 100;
    } else if (paymentHistory === "Good") {
      score += 60;
    } else if (paymentHistory === "Average") {
      score += 20;
    } else if (paymentHistory === "Poor") {
      score -= 100;
    }

    // Debt ratio
    const debtRatio = loans / (monthlyIncome * 12);

    if (debtRatio < 0.2) {
      score += 30;
    } else if (debtRatio > 0.6) {
      score -= 40;
    }

    // Expense ratio
    const expenseRatio = monthlyExpenses / monthlyIncome;

    if (expenseRatio < 0.4) {
      score += 30;
    } else if (expenseRatio > 0.7) {
      score -= 40;
    }

    score = Math.max(300, Math.min(900, score));

    // Illustrative loan eligibility
    const surplus = monthlyIncome - monthlyExpenses;

    const eligibility =
      surplus > 0 ? Math.round(surplus * 12 * 2) : 0;

    // Personalized recommendations
    const tips = [];

    if (paymentHistory === "Poor") {
      tips.push({
        title: "Improve your payment history",
        description:
          "Pay all loan EMIs and credit card bills before their due dates. Set reminders or automatic payments to avoid missed payments.",
        priority: "High",
      });
    } else if (paymentHistory === "Average") {
      tips.push({
        title: "Build a consistent payment record",
        description:
          "Make every EMI and credit card payment on time. Avoid late payments to gradually build a stronger repayment record.",
        priority: "High",
      });
    } else {
      tips.push({
        title: "Maintain timely payments",
        description:
          "Continue paying your EMIs and credit card bills on time. A consistent repayment record is important for credit health.",
        priority: "Medium",
      });
    }

    if (debtRatio > 0.6) {
      tips.push({
        title: "Reduce outstanding debt",
        description:
          "Your outstanding loan amount is high relative to your annual income. Focus on reducing existing debt and avoid unnecessary new loans.",
        priority: "High",
      });
    } else if (debtRatio > 0.2) {
      tips.push({
        title: "Manage your existing loans",
        description:
          "Review your current loan obligations and plan repayments carefully. Avoid borrowing more than you can comfortably repay.",
        priority: "Medium",
      });
    } else {
      tips.push({
        title: "Keep your debt manageable",
        description:
          "Your outstanding loan amount is relatively low compared with your annual income. Continue managing repayments responsibly.",
        priority: "Low",
      });
    }

    if (expenseRatio > 0.7) {
      tips.push({
        title: "Control monthly expenses",
        description:
          "A large portion of your income goes towards expenses. Review discretionary spending and create a monthly budget to increase savings.",
        priority: "High",
      });
    } else if (expenseRatio > 0.4) {
      tips.push({
        title: "Increase monthly savings",
        description:
          "Try to reduce non-essential spending and maintain an emergency fund for unexpected expenses.",
        priority: "Medium",
      });
    } else {
      tips.push({
        title: "Maintain healthy spending habits",
        description:
          "Your reported monthly expenses are relatively low compared with income. Continue budgeting and building savings.",
        priority: "Low",
      });
    }

    if (employment === "Unemployed") {
      tips.push({
        title: "Plan your financial commitments",
        description:
          "Avoid taking on new debt without a reliable repayment plan. Prioritize essential expenses and maintain an emergency reserve.",
        priority: "High",
      });
    }

    tips.push({
      title: "Review your credit report",
      description:
        "Check your credit report periodically for incorrect information, unfamiliar accounts and repayment records. Raise disputes with the relevant credit bureau if you find errors.",
      priority: "Medium",
    });

    setCreditScore(score);
    setLoanEligibility(eligibility);
    setRecommendations(tips);
  };

  // Score category
  const getScoreCategory = () => {
    if (creditScore >= 750) return "Excellent Credit Health";
    if (creditScore >= 600) return "Good Credit Health";
    if (creditScore >= 450) return "Fair Credit Health";
    return "Low Credit Health";
  };

  // Speedometer needle position
  const needleAngle =
    creditScore !== null
      ? -90 + ((creditScore - 300) / 600) * 180
      : -90;

  // Dashboard
  if (user) {
    return (
      <div className="dashboard">
        <nav className="navbar">
          <h2>CreditScore AI</h2>
          <button onClick={handleLogout}>Logout</button>
        </nav>

        <main className="welcome">
          <span className="tag">YOUR FINANCIAL COMPANION</span>

          <h1>Welcome, {user.full_name}!</h1>

          <p>
            Manage your credit profile and understand
            your financial health.
          </p>

          <div className="dashboard-grid">
            <div className="dashboard-card">
              <h3>Credit Score</h3>
              <h2>
                {creditScore !== null
                  ? creditScore
                  : "Not calculated"}
              </h2>
              <p>Estimated score</p>
            </div>

            <div className="dashboard-card">
              <h3>Loan Eligibility</h3>
              <h2>
                {loanEligibility !== null
                  ? `₹${loanEligibility.toLocaleString("en-IN")}`
                  : "Not evaluated"}
              </h2>
              <p>Illustrative estimate</p>
            </div>

            <div className="dashboard-card">
              <h3>Credit Profile</h3>
              <p>
                {creditScore !== null
                  ? "Profile evaluated"
                  : "Complete your financial profile"}
              </p>
            </div>
          </div>

          <section className="profile-section">
            <h2>Complete Your Financial Profile</h2>

            <p>
              Enter your financial information to get
              an estimated credit score and personalized
              improvement suggestions.
            </p>

            <form onSubmit={calculateScore}>
              <div className="form-group">
                <label>Monthly Income (₹)</label>
                <input
                  type="number"
                  min="1"
                  value={income}
                  onChange={(e) => setIncome(e.target.value)}
                  placeholder="Enter monthly income"
                  required
                />
              </div>

              <div className="form-group">
                <label>Employment Status</label>
                <select
                  value={employment}
                  onChange={(e) => setEmployment(e.target.value)}
                  required
                >
                  <option value="">Select employment</option>
                  <option value="Salaried">Salaried</option>
                  <option value="Self-employed">Self-employed</option>
                  <option value="Unemployed">Unemployed</option>
                </select>
              </div>

              <div className="form-group">
                <label>Existing Loan Amount (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={existingLoans}
                  onChange={(e) => setExistingLoans(e.target.value)}
                  placeholder="Enter outstanding loan amount"
                  required
                />
              </div>

              <div className="form-group">
                <label>Monthly Expenses (₹)</label>
                <input
                  type="number"
                  min="0"
                  value={expenses}
                  onChange={(e) => setExpenses(e.target.value)}
                  placeholder="Enter monthly expenses"
                  required
                />
              </div>

              <div className="form-group">
                <label>Payment History</label>
                <select
                  value={paymentHistory}
                  onChange={(e) => setPaymentHistory(e.target.value)}
                  required
                >
                  <option value="">Select payment history</option>
                  <option value="Excellent">Excellent</option>
                  <option value="Good">Good</option>
                  <option value="Average">Average</option>
                  <option value="Poor">Poor</option>
                </select>
              </div>

              <button type="submit" className="submit-btn">
                Calculate Credit Score
              </button>
            </form>

            {creditScore !== null && (
              <>
                {/* Speedometer result */}
                <div className="result-card">
                  <h2>Your Estimated Credit Score</h2>

                  <div className="score-meter">
                    <svg
                      className="speedometer"
                      viewBox="0 0 300 180"
                      role="img"
                      aria-label={`Estimated credit score ${creditScore} out of 900`}
                    >
                      {/* Red zone */}
                      <path
                        d="M 30 150 A 120 120 0 0 1 65.15 65.15"
                        stroke="#ef4444"
                        strokeWidth="20"
                        fill="none"
                        strokeLinecap="round"
                      />

                      {/* Orange zone */}
                      <path
                        d="M 65.15 65.15 A 120 120 0 0 1 150 30"
                        stroke="#f97316"
                        strokeWidth="20"
                        fill="none"
                        strokeLinecap="round"
                      />

                      {/* Yellow zone */}
                      <path
                        d="M 150 30 A 120 120 0 0 1 234.85 65.15"
                        stroke="#eab308"
                        strokeWidth="20"
                        fill="none"
                        strokeLinecap="round"
                      />

                      {/* Green zone */}
                      <path
                        d="M 234.85 65.15 A 120 120 0 0 1 270 150"
                        stroke="#22c55e"
                        strokeWidth="20"
                        fill="none"
                        strokeLinecap="round"
                      />

                      {/* Needle */}
                      <line
                        x1="150"
                        y1="150"
                        x2="150"
                        y2="48"
                        stroke="#172554"
                        strokeWidth="5"
                        strokeLinecap="round"
                        transform={`rotate(${needleAngle} 150 150)`}
                      />

                      {/* Needle centre */}
                      <circle
                        cx="150"
                        cy="150"
                        r="10"
                        fill="#172554"
                      />

                      {/* End labels */}
                      <text
                        x="25"
                        y="172"
                        fontSize="11"
                        fill="#64748b"
                      >
                        300
                      </text>

                      <text
                        x="250"
                        y="172"
                        fontSize="11"
                        fill="#64748b"
                      >
                        900
                      </text>
                    </svg>

                    <div className="speedometer-score">
                      <h1>{creditScore}</h1>
                      <span>out of 900</span>
                    </div>
                  </div>

                  <h3>{getScoreCategory()}</h3>

                  <p>
                    Estimated Loan Eligibility: ₹
                    {loanEligibility.toLocaleString("en-IN")}
                  </p>

                  <p className="disclaimer">
                    This is an educational estimate generated
                    by a simplified rule-based model. It is
                    not an official CIBIL or credit bureau
                    score. Actual credit scores and loan
                    approvals depend on bureau data and
                    lender assessment.
                  </p>
                </div>

                {/* Credit Improvement Advisor */}
                <section className="advisor-section">
                  <span className="tag">
                    PERSONALIZED GUIDANCE
                  </span>

                  <h2>Credit Improvement Advisor</h2>

                  <p>
                    Based on the financial details you entered,
                    here are some practical steps to improve
                    your credit health.
                  </p>

                  <div className="recommendation-list">
                    {recommendations.map((tip, index) => (
                      <div
                        className="recommendation-card"
                        key={index}
                      >
                        <div className="recommendation-header">
                          <h3>
                            {index + 1}. {tip.title}
                          </h3>

                          <span
                            className={`priority ${tip.priority.toLowerCase()}`}
                          >
                            {tip.priority} Priority
                          </span>
                        </div>

                        <p>{tip.description}</p>
                      </div>
                    ))}
                  </div>

                  <p className="advisor-note">
                    Recommendations are generated using
                    predefined financial rules. They are
                    educational guidance and do not guarantee
                    an increase in your credit score.
                  </p>
                </section>
              </>
            )}
          </section>
        </main>
      </div>
    );
  }

  // Login and registration
  return (
    <div className="app-container">
      <div className="auth-card">
        <div className="brand">
          <div className="brand-icon">C</div>
          <h2>CreditScore AI</h2>
        </div>

        <div className="auth-heading">
          <span className="tag">
            SMARTER FINANCIAL DECISIONS
          </span>

          <h1>
            {isLogin ? "Welcome Back!" : "Create Account"}
          </h1>

          <p>
            {isLogin
              ? "Sign in to access your credit dashboard."
              : "Create your account to get started."}
          </p>
        </div>

        <form onSubmit={handleSubmit}>
          {!isLogin && (
            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          )}

          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              minLength={6}
              required
            />
          </div>

          {message && (
            <p className="message">{message}</p>
          )}

          <button
            className="submit-btn"
            type="submit"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
              ? "Sign In"
              : "Create Account"}
          </button>
        </form>

        <div className="switch-auth">
          {isLogin
            ? "Don't have an account?"
            : "Already have an account?"}

          <button
            type="button"
            onClick={() => {
              setIsLogin(!isLogin);
              setMessage("");
            }}
          >
            {isLogin ? "Sign Up" : "Sign In"}
          </button>
        </div>

        <p className="footer-text">
          © 2026 CreditScore AI. All rights reserved.
        </p>
      </div>
    </div>
  );
}

export default App;
