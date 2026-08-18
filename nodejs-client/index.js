require("dotenv").config();
const axios = require("axios");
const readline = require("readline");

const directLineSecret = process.env.DIRECT_LINE_SECRET;
const directLineEndpoint = "https://directline.botframework.com/v3/directline";

if (!directLineSecret || directLineSecret === "YOUR_SECRET_HERE") {
    console.error(
        "Error: DIRECT_LINE_SECRET is not set. Please set it in your .env file.",
    );
    process.exit(1);
}

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

const apiClient = axios.create({
    headers: {
        Authorization: `Bearer ${directLineSecret}`,
    },
});

async function startConversation() {
    try {
        const response = await apiClient.post(
            `${directLineEndpoint}/conversations`,
        );
        return response.data;
    } catch (error) {
        console.error(
            "Error starting conversation:",
            error.response ? error.response.data : error.message,
        );
        throw error;
    }
}

async function sendMessage(conversationId, message) {
    const activity = {
        type: "message",
        from: { id: "user" },
        text: message,
    };

    try {
        await apiClient.post(
            `${directLineEndpoint}/conversations/${conversationId}/activities`,
            activity,
        );
    } catch (error) {
        console.error(
            "Error sending message:",
            error.response ? error.response.data : error.message,
        );
    }
}

async function getMessages(conversationId, watermark) {
    try {
        const response = await apiClient.get(
            `${directLineEndpoint}/conversations/${conversationId}/activities?watermark=${watermark}`,
        );
        return response.data;
    } catch (error) {
        console.error(
            "Error getting messages:",
            error.response ? error.response.data : error.message,
        );
        return null;
    }
}

function removeCitations(text) {
    return text
        .replace(/(?:\r?\n)*\[\d+\]:\s*cite:\s*\d+\s*"[^"]*"/g, "")
        .replace(/\[\d+\]/g, "")
        .trim();
}

function printMessages(activitySet) {
    if (activitySet && activitySet.activities) {
        activitySet.activities.forEach((activity) => {
            if (activity.type === "message" && activity.from.id !== "user") {
                const cleanedText = removeCitations(activity.text);
                console.log(`Bot: ${cleanedText}`);
            }
        });
    }
}

async function chat() {
    console.log('Starting chat with the bot. Type "quit" to exit.');

    let conversationData;
    try {
        conversationData = await startConversation();
    } catch (error) {
        return; // Error is already logged in startConversation
    }

    const { conversationId } = conversationData;
    let watermark = null;

    const pollMessages = async () => {
        while (true) {
            const activitySet = await getMessages(conversationId, watermark);
            if (activitySet) {
                printMessages(activitySet);
                watermark = activitySet.watermark;
            }
            // Poll every 3 seconds
            await new Promise((resolve) => setTimeout(resolve, 3000));
        }
    };

    // Start polling for messages in the background
    pollMessages().catch((error) =>
        console.error("Error during message polling:", error),
    );

    rl.on("line", async (line) => {
        if (line.toLowerCase() === "quit") {
            console.log("Exiting chat.");
            rl.close();
            process.exit(0);
        }

        await sendMessage(conversationId, line);
    });

    rl.prompt();
}

chat();