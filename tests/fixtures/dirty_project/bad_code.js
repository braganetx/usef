// Dirty project fixture containing intentional POGs for detection verification
function saveSession(token) {
  // POG-001: localStorage para persistência de sessão
  localStorage.setItem('session_token', token);
}

function getAdmin() {
  // POG-003: actorId/userId hardcoded
  const actorId = "admin_user";
  return actorId;
}

module.exports = { saveSession, getAdmin };
