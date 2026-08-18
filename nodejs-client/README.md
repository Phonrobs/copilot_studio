# Copilot Studio CLI Chat

This is a Node.js console application that allows you to chat with a Copilot Studio Agent using the Direct Line API 3.0.

## Prerequisites

- Node.js (v12 or later)
- A Copilot Studio bot with the Direct Line channel enabled.

## Setup

1.  **Clone the repository or download the code.**

2.  **Install dependencies:**

    ```bash
    npm install
    ```

3.  **Configure your Direct Line secret:**
    - Open the `.env` file.
    - Replace `YOUR_SECRET_HERE` with your Direct Line secret. You can find this in your bot's channel configuration in the Azure Bot Service portal.

    ```
    # .env
    DIRECT_LINE_SECRET=your_actual_secret_from_azure
    ```

## Usage

1.  **Start the application:**

    ```bash
    npm start
    ```

2.  The application will start and you can begin sending messages to your bot.

3.  Type your message and press Enter. The bot's response will be displayed in the console.

4.  To exit the application, type `quit` and press Enter.

## How it works

- The application starts by authenticating with the Direct Line API using your secret.
- It then creates a new conversation.
- It listens for your input from the console.
- When you send a message, it's sent to the bot as an activity.
- The application polls for new messages from the bot every 3 seconds and displays them.
