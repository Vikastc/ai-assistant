# Two-Persona AI Chat Application

This is a **full-stack AI chat application** that lets you talk to two distinct personas:

- **Hitesh Chaudhary** – Energetic, practical, and fun.
- **Piyush Garg** – Collaborative, supportive, and knowledgeable.

The backend uses **OpenAI's GPT model** and the frontend is a modern, minimalist chat UI built with vanilla HTML, CSS, and JavaScript.

---

## 📌 How It Works

- The AI personas are **fine-tuned with style guidelines** derived from real transcripts of **Hitesh Chaudhary** and **Piyush Garg**.
- These transcripts were originally **YouTube videos** of the respective creators.
- The transcripts were generated using **OpenAI's Whisper** (speech-to-text) model.
- The AI responds in **Hinglish** (Hindi in English alphabets), **never** using Devanagari script.

---

## 🚀 Features

- Two distinct personas with saved chat history.
- Modern dark-mode UI.
- Clear button to reset conversation per persona.
- Syntax-highlighted code blocks with a copy button.
- Typing indicator while waiting for AI response.
- Persistent chat history using browser localStorage.

---

## 🗂 Project Structure

```

project/
│── backend/
│   ├── index.js           # Node.js backend (Express + OpenAI API)
│   ├── package.json       # Backend dependencies
│   ├── Hitesh-Sir-transcript.txt
│   ├── Piyush-Garg-transcript.txt
│
│── frontend/
│   ├── index.html         # Chat UI
│
└── README.md

```

---

## 🛠 Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/yourusername/two-persona-ai-chat.git
cd two-persona-ai-chat
```

### 2️⃣ Backend Setup

1. Navigate to backend folder:

   ```bash
   cd backend
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a `.env` file:

   ```env
   OPENAI_API_KEY=your_openai_api_key_here
   PORT=3000
   ```

4. Make sure you have:

   - `Hitesh-Sir-transcript.txt`
   - `Piyush-Garg-transcript.txt`

   _(These files contain the Whisper-generated transcripts from their YouTube videos.)_

5. Start the backend server:

   ```bash
   node index.js
   ```

   The server should run at `http://localhost:3000`.

---

### 3️⃣ Frontend Setup

1. Open `frontend/index.html` in your browser directly
   OR
   Serve it locally (recommended):

   ```bash
   npx serve frontend
   ```

2. Ensure your backend is running before starting the frontend.

---

## 🎯 Usage

- Select a persona (**Hitesh Chaudhary** or **Piyush Garg**).
- Type your message in Hinglish and hit **Enter** or click **Send**.
- The AI will respond in Hinglish, maintaining the selected persona’s tone.
- Switch between personas anytime — each has its own saved conversation history.
- Click **Clear** to reset chat history for that persona.

---

## 📜 Credits

- **Hitesh Chaudhary** – [Website](https://hiteshchoudhary.com/) | [LinkedIn](https://in.linkedin.com/in/hiteshchoudhary) | [Twitter/X](https://x.com/Hiteshdotcom)
- **Piyush Garg** – [Website](https://www.piyushgarg.dev/) | [LinkedIn](https://in.linkedin.com/in/piyushgarg195) | [Twitter/X](https://x.com/piyushgarg_dev)
- Transcripts generated via **[OpenAI Whisper](https://openai.com/research/whisper)**.
- Powered by **[OpenAI API](https://platform.openai.com/)**.

---

## 📄 License

This project is open-source. Please ensure any public deployment respects the rights of the mentioned creators and follows OpenAI’s usage policies.

## 🖼 Screenshots

### 💬 Chat UI – Persona
![ Chat UI](./screenshots/screenshot_1.png)