// API client for Health Diet System
(function(window){
  const API_BASE = window.API_BASE || 'http://localhost:3000/api';
  
  // Helper to make authenticated API calls
  async function apiCall(endpoint, options = {}) {
    const user = window.auth.getCurrentUser();
    if (!user) throw new Error('Not authenticated');
    
    const res = await fetch(API_BASE + endpoint, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      }
    });
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'API call failed');
    return data;
  }

  window.api = {
    // User profile
    getUserProfile: () => apiCall('/user/' + window.auth.getCurrentUser().email, { method: 'GET' }),
    updateUserProfile: (username) => apiCall('/user/' + window.auth.getCurrentUser().email, {
      method: 'PUT',
      body: JSON.stringify({ username })
    }),
    // Body tracking
    saveBody: (bodyData) => apiCall('/body', {
      method: 'POST',
      body: JSON.stringify({
        ...bodyData,
        email: window.auth.getCurrentUser().email
      })
    }),
    
    getBody: () => apiCall('/body/' + window.auth.getCurrentUser().email),
    
    // Diet tracking
    saveDiet: (dietData) => apiCall('/diet', {
      method: 'POST',
      body: JSON.stringify({
        ...dietData,
        email: window.auth.getCurrentUser().email
      })
    }),
    
    getDiet: () => apiCall('/diet/' + window.auth.getCurrentUser().email),
    
    getDietHistory: () => apiCall('/diet/' + window.auth.getCurrentUser().email + '/history'),
    
    // Workout tracking
    saveWorkout: (workoutData) => apiCall('/workout', {
      method: 'POST',
      body: JSON.stringify({
        ...workoutData,
        email: window.auth.getCurrentUser().email
      })
    }),
    
    getWorkout: () => apiCall('/workout/' + window.auth.getCurrentUser().email),
    
    getWorkoutHistory: () => apiCall('/workout/' + window.auth.getCurrentUser().email + '/history'),
    
    // Wellness tracking
    saveWellness: (wellnessData) => apiCall('/wellness', {
      method: 'POST',
      body: JSON.stringify({
        ...wellnessData,
        email: window.auth.getCurrentUser().email
      })
    }),
    
    getWellness: () => apiCall('/wellness/' + window.auth.getCurrentUser().email),
    
    getWellnessHistory: () => apiCall('/wellness/' + window.auth.getCurrentUser().email + '/history')
  };
})(window);

// Delete helpers (remove saved documents)
(function(window){
  const API_BASE = window.API_BASE || 'http://localhost:3000/api';
  async function apiDelete(endpoint){
    const user = window.auth.getCurrentUser();
    if(!user) throw new Error('Not authenticated');
    const res = await fetch(API_BASE + endpoint, { method: 'DELETE', headers: {'Content-Type':'application/json'} });
    const data = await res.json();
    if(!res.ok) throw new Error(data.error || 'Delete failed');
    return data;
  }

  window.api.deleteDiet = (id) => apiDelete('/diet/' + id);
  window.api.deleteWorkout = (id) => apiDelete('/workout/' + id);
  window.api.deleteWellness = (id) => apiDelete('/wellness/' + id);
})(window);