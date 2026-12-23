# AI-Powered Code Explainer

An AI-powered full-stack application that explains source code in plain English using a Large Language Model (LLM). It helps developers understand code, identify key components, estimate time and space complexity, discover potential issues, and review AI-suggested optimizations.

## Features

- **Multi-language support:** Submit code in PHP, JavaScript, Python, Java, TypeScript, SQL, and other languages.
- **AI-powered explanations:** Get clear, easy-to-understand explanations.
- **Key component analysis:** Identify important functions, classes, loops, and variables.
- **Complexity estimation:** Get estimated time and space complexity.
- **Potential issue detection:** Highlight possible problems in the submitted code.
- **Optimized code suggestions:** Receive AI-generated optimization suggestions when appropriate.
- **Snippet history:** Save and revisit previous code explanations.
- **Code editor:** Monaco Editor with syntax highlighting.

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React.js, Vite |
| Code Editor | Monaco Editor |
| Backend | PHP 8.3+, Laravel 13 |
| Database | MySQL |
| AI Integration | Groq API |
| HTTP Client | Laravel HTTP Client |
| Icons | Lucide React |

## Architecture

The application follows a React frontend and Laravel REST API architecture.

1. The user submits source code and selects a programming language.
2. React sends the code and language to the Laravel API.
3. Laravel validates the incoming request.
4. `CodeExplanationService` sends the source code to the Groq API.
5. The LLM returns a structured JSON explanation.
6. Laravel validates the response and stores the explanation in MySQL.
7. The API returns the explanation to the frontend.
8. The frontend displays the results and updates snippet history.

The Groq API key is stored on the backend and is never exposed to the browser.

## Project Structure

```text
AI-Powered-Code-Explainer/
├── backend/
│   ├── app/
│   │   ├── Http/Controllers/
│   │   ├── Models/
│   │   └── Services/
│   ├── config/
│   ├── database/
│   ├── routes/
│   ├── .env.example
│   └── composer.json
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── styles.css
│   ├── .env.example
│   └── package.json
│
├── .gitignore
└── README.md
```

## Installation and Setup

### Prerequisites

- PHP 8.3 or higher
- Composer
- Node.js and npm
- MySQL
- Groq API key

### 1. Clone the repository

```bash
git clone https://github.com/mishraashish2021/AI-Powered-Code-Explainer.git
cd AI-Powered-Code-Explainer
```

### 2. Backend setup

```bash
cd backend
composer install
cp .env.example .env
php artisan key:generate
```

Configure the database and Groq credentials in `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=ai_code_explainer
DB_USERNAME=root
DB_PASSWORD=

GROQ_API_KEY=your_groq_api_key
GROQ_BASE_URL=https://api.groq.com/openai/v1
GROQ_MODEL=openai/gpt-oss-120b
```

Create the MySQL database, then run:

```bash
php artisan migrate
php artisan serve
```

Backend API will be available at:

`http://127.0.0.1:8000`

### 3. Frontend setup

Open another terminal:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Configure `frontend/.env`:

```env
VITE_API_BASE_URL=http://127.0.0.1:8000/api
```

Frontend will be available at:

`http://localhost:5173`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/explanations` | Submit code and generate an explanation |
| GET | `/api/explanations` | Retrieve the latest saved explanations |

### Example request

```json
{
  "language": "php",
  "code": "<?php echo 10 + 20;"
}
```

### Explanation response

The API returns structured information including:

- Summary
- Key components
- Estimated time complexity
- Estimated space complexity
- Potential issues
- Optimized code (when available)
- Optimization notes

## AI Accuracy and Hallucination Handling

LLM-generated explanations may contain inaccuracies. The application uses several safeguards:

- System prompts instruct the model to explain only behavior supported by the supplied source code.
- The model is asked to return structured JSON.
- Laravel validates the response structure before returning it.
- Missing or uncertain complexity information can be reported as `Unknown`.
- Optimization suggestions are treated as recommendations, not guaranteed equivalent implementations.
- Users should review and test generated code before using it in production.

## Limitations and Future Improvements

- Language-specific AST parsing and annotations.
- Side-by-side original and optimized code comparison.
- Automated tests to verify optimization equivalence.
- Authentication and user-specific snippet history.
- API rate limiting and token/cost controls.
- Secret redaction before sending code to an external LLM.
- Queue-based processing for larger code submissions.
- Improved observability and data retention controls.

## AI Provider

This project currently uses the Groq API through Laravel's HTTP client. The model and API configuration are managed through backend environment variables.

## Disclaimer

AI-generated explanations, complexity estimates, and optimization suggestions may not always be accurate. Always review and test generated code before using it in a production environment.

## Application Screenshots

### 1. Application Dashboard
The main interface where users select a programming language and submit source code.

![Application Dashboard](screenshots/dashboard.png)

### 2. AI Code Explanation
Displays the AI-generated explanation and identifies important code components.

![AI Code Explanation](screenshots/explanation.png)

### 3. Complexity Analysis
Shows estimated time complexity, space complexity, and potential issues.

![Complexity Analysis](screenshots/complexity-analysis.png)

### 4. Code Optimization and Diff Comparison
Compares the original source code with the AI-suggested optimized version.

![Code Diff Comparison](screenshots/code-diff.png)