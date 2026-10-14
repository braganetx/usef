"""Dirty project Python fixture with intentional POGs."""

def connect_service():
    # POG-004: Segredo hardcoded
    password = "super_secret_key_12345"
    
    # POG-009: print() em vez de logging
    print("Connecting to service with password...")
    
    # POG-AST-001: except engolindo exceção com pass
    try:
        raise RuntimeError("Something failed")
    except Exception:
        pass

    return password
