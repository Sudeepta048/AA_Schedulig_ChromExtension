// WARNING: NEVER HARDCODE REAL CREDENTIALS IN PRODUCTION CODE.
// These are placeholders for the demonstration of the logic flow.
const USERNAME = "sudeepta.pradhan@accenture.com"; 
const API_KEY = "TvManJvE@Iz1I6lx^|Si3{wjTF^YAkyI<SPQo^<x"; 

const AUTH_URL = 'https://aaclouds-crp.my.automationanywhere.digital/v2/authentication';
const SCHEDULE_URL = 'https://aaclouds-crp.my.automationanywhere.digital/v2/schedule/automations';

// Listen for messages from popup.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'scheduleBot') {
        // Must return true to indicate you will send a response asynchronously
        scheduleBotWorkflow(request.data)
            .then(response => sendResponse(response))
            .catch(error => sendResponse({ success: false, status: `Error: ${error.message}` }));
        return true; 
    }
});

/**
 * Step 2 & 3: Get Authentication Token
 */
async function getAuthToken() {
    const authBody = {
        "username": USERNAME,
        "apiKey": API_KEY
    };

    try {
        const response = await fetch(AUTH_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(authBody)
        });

        const data = await response.json();
        
        // Check for specific token existence (as per prompt)
        if (response.ok && data.token) { 
            return data.token;
        } else {
            throw new Error(`Authentication failed. Status: ${response.status} - ${JSON.stringify(data)}`);
        }

    } catch (error) {
        console.error("Auth Token Error:", error);
        throw new Error(`Authentication failed: ${error.message}`);
    }
}

/**
 * Step 4 & 5: Call Schedule API
 */
async function scheduleBotWorkflow(inputData) {
    let token;
    try {
        // Step 2 & 3: Get token
        token = await getAuthToken();
    } catch (error) {
        // Return failure status from getAuthToken
        return { success: false, status: error.message };
    }

    // Step 4: Construct the dynamic JSON body for scheduling
    const scheduleBody = {
        "schedule": {
            "status": "ACTIVE",
            "description": `Scheduled deployment for ${inputData.botName}`,
            "scheduleType": "NONE",
            "dailyRecurrence": {},
            "timeZone": inputData.timeZone,
            "startDate": inputData.startDate,
            "startTime": inputData.startTime,
            "repeatEnabled": false,
            "misfireScheduleConfig": false,
            "scheduleResiliency": {
                "common": {
                    "detectAndNotify": { "enabled": false, "hideSensitiveInformation": false },
                    "recording": { "enabled": false, "botStatus": "FAILED" },
                    "handleUnexpectedPopups": false
                }
            }
        },
        "deployment": {
            "botId": inputData.botId,
            "automationName": inputData.botName,
            "description": "Deployment from Chrome Extension.",
            "botLabel": "",
            "runElevated": false,
            "hideBotAgentUi": false,
            "automationPriority": "PRIORITY_MEDIUM",
            "unattendedRequest": {
                "runAsUserIds": [inputData.machineId], // Using machineId for runAsUserIds
                "poolIds": [],
                "numOfRunAsUsersToUse": 1,
                "deviceUsageType": "RUN_ONLY_ON_DEFAULT_DEVICE"
            }
        }
    };

    // Step 4: Call the Schedule API
    try {
        const response = await fetch(SCHEDULE_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                // Pass the extracted token in the X-Authorization header
                'X-Authorization': token 
            },
            body: JSON.stringify(scheduleBody)
        });

        // Step 5: Show API response status
        if (response.ok) {
            return { success: true, status: `Bot scheduled successfully! Status Code: ${response.status}` };
        } else {
            const errorText = await response.text();
            return { success: false, status: `Schedule failed. Status Code: ${response.status}. Error: ${errorText.substring(0, 100)}...` };
        }
    } catch (error) {
        console.error("Schedule API Error:", error);
        return { success: false, status: `Schedule call failed: ${error.message}` };
    }
}