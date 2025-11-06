export default async function handler(req, res) {
  // Set CORS headers to allow requests from anywhere
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  
  // Handle preflight requests
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  
  const { action, device, status, battery, report, device_id } = req.query;
  
  try {
    let response;
    let result;
    
    if (action === 'get_devices') {
      // Forward to your get_devices.php
      response = await fetch('https://sentree.66ghz.com/backend/get_devices.php');
      result = await response.text();
      
    } else if (action === 'insert_data') {
      // Forward ESP32 data to insert_data.php
      const formData = new URLSearchParams();
      formData.append('device', device || '');
      formData.append('status', status || 'online');
      formData.append('battery', battery || '85%');
      formData.append('report', report || 'Normal Forest Sounds');
      formData.append('device_id', device_id || 'ESP32_0031');
      
      response = await fetch('https://sentree.66ghz.com/backend/insert_data.php', {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        }
      });
      result = await response.text();
      
    } else {
      return res.status(400).json({ error: 'Invalid action. Use get_devices or insert_data' });
    }
    
    // Try to parse as JSON, if fails return as text
    try {
      const jsonData = JSON.parse(result);
      res.status(200).json({ success: true, data: jsonData });
    } catch {
      res.status(200).json({ success: true, raw: result });
    }
    
  } catch (error) {
    console.error('Bridge error:', error);
    res.status(500).json({ 
      success: false, 
      error: error.message,
      message: 'Bridge service error' 
    });
  }
}