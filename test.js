import fetch from 'node-fetch';

async function testAPI() {
  try {
    // Register
    const regRes = await fetch('http://localhost:3000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'password123' })
    });
    console.log('Register:', regRes.status, await regRes.text());

    // Login
    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'test@example.com', password: 'password123' })
    });
    const loginData = await loginRes.json();
    console.log('Login:', loginRes.status, loginData);

    if (loginData.token) {
      const token = loginData.token;

      // Create agent
      const agentRes = await fetch('http://localhost:3000/api/agents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ name: 'Test Agent', description: 'A test agent', prompt: 'You are a helpful assistant.' })
      });
      console.log('Create agent:', agentRes.status, await agentRes.json());

      // Get agents
      const agentsRes = await fetch('http://localhost:3000/api/agents', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const agents = await agentsRes.json();
      console.log('Get agents:', agentsRes.status, agents);

      // Get tasks
      const tasksRes = await fetch('http://localhost:3000/api/tasks', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      console.log('Get tasks:', tasksRes.status, await tasksRes.json());

      // Create task
      const createRes = await fetch('http://localhost:3000/api/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ agentId: agents[0]?.id || null, title: 'Test Task', description: 'Description', priority: 'high', category: 'work', deadline: '2026-04-30', sortOrder: 0 })
      });
      console.log('Create task:', createRes.status, await createRes.json());

      // AI generate
      const aiRes = await fetch('http://localhost:3000/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ prompt: 'Hello world' })
      });
      console.log('AI generate:', aiRes.status, await aiRes.json());
    }
  } catch (err) {
    console.error('Error:', err);
  }
}

testAPI();