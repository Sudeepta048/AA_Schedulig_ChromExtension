document.getElementById('scheduleForm').addEventListener('submit', function(event) {
    event.preventDefault();
    const statusDiv = document.getElementById('status');
    statusDiv.textContent = 'API Status: Processing...';

    // 1. Get user inputs
    const botName = document.getElementById('botName').value;
    const startDate = document.getElementById('startDate').value;
    const machineId = document.getElementById('machineId').value;
    const botId = parseInt(document.getElementById('botId').value, 10);

    // 2. Prepare data to send to the Service Worker
    const payload = {
        action: 'scheduleBot',
        data: {
            botName,
            startDate,
            machineId,
            botId,
            startTime: "16:00", // Hardcoded as per your request
            timeZone: "Asia/Kolkata" // Hardcoded as per your request
        }
    };

    // 3. Send message to service worker
    chrome.runtime.sendMessage(payload, function(response) {
        if (response && response.status) {
            statusDiv.textContent = `API Status: ${response.status}`;
            if (response.success) {
                 statusDiv.style.backgroundColor = '#d4edda'; // Green background for success
            } else {
                 statusDiv.style.backgroundColor = '#f8d7da'; // Red background for failure
            }
        } else {
            statusDiv.textContent = 'API Status: An unknown error occurred.';
            statusDiv.style.backgroundColor = '#fff3cd'; // Yellow background
        }
    });
});