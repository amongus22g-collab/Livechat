const express = require('express');
const cors = require('cors');
const app = express();
const port = process.env.PORT || 10000;

app.use(cors());

let waitingUser = null;
let onlineUsers = new Map();

// Helper to clean up offline users
setInterval(() => {
    const now = Date.now();
    for (let [id, lastSeen] of onlineUsers.entries()) {
        if (now - lastSeen > 15000) onlineUsers.delete(id);
    }
}, 10000);

app.get('/ping', (req, res) => {
    const userId = req.query.id;
    if (userId) onlineUsers.set(userId, Date.now());
    res.json({ online: onlineUsers.size });
});

app.get('/match', (req, res) => {
    const myId = req.query.id;
    if (!myId) return res.status(400).send('No ID');

    if (waitingUser && waitingUser !== myId) {
        const partner = waitingUser;
        waitingUser = null;
        res.json({ status: 'matched', partner });
    } else {
        waitingUser = myId;
        res.json({ status: 'waiting' });
    }
});

app.listen(port, () => console.log(`Server live on port ${port}`));