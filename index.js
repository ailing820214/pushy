const express = require('express');
const bodyParser = require('body-parser');
const Pushy = require('pushy');

const PUSHY_API_KEY = process.env.PUSHY_API_KEY;
if (!PUSHY_API_KEY) {
  console.error('ERROR: PUSHY_API_KEY not set. Set the env variable and restart.');
  process.exit(1);
}

const pushyAPI = new Pushy(PUSHY_API_KEY);

const app = express();
app.use(bodyParser.json());

// health
app.get('/', (req, res) => res.send('Pushy backend up'));

// expected request body: { "to": "<deviceToken>", "data": { ... } }
app.post('/pushy/notify', async (req, res) => {
  const { to, data } = req.body;
  if (!to || !data) return res.status(400).json({ error: 'Missing "to" or "data"' });

  try {
    // sendPushNotification might return a result object or id depending on SDK version
    const result = await pushyAPI.sendPushNotification(data, to, {});
    console.log('Pushy send result:', result);
    return res.json({ success: true, result });
  } catch (err) {
    console.error('Pushy send error:', err);
    return res.status(500).json({ error: 'Push failed', details: err.message || err });
  }
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => console.log(`Listening on port ${PORT}`));
