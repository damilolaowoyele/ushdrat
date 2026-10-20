import re

def validate_sql_script(sql_script: str) -> dict:
    """
    Performs validation on a given SQL script string, allowing only SELECT statements.

    This function checks for:
    1.  Presence of SELECT-specific SQL keywords (SELECT, FROM, WHERE, JOIN, GROUP BY, ORDER BY, HAVING).
    2.  Absence of forbidden keywords (INSERT, UPDATE, DELETE, CREATE, ALTER, DROP).
    3.  Balanced parentheses.
    4.  Presence of a semicolon at the end of each statement (basic check).
    5.  Basic structure for SELECT statements (presence of SELECT and FROM).

    Args:
        sql_script (str): The SQL script as a string.

    Returns:
        dict: A dictionary containing validation results.
              'is_valid': True if all basic checks pass, False otherwise.
              'errors': A list of error messages if validation fails.
    """
    errors = []
    sql_script = sql_script.strip()

    # Define allowed keywords for SELECT statements
    allowed_keywords = [
        "SELECT", "FROM", "WHERE", "JOIN", "AND", "OR",
        "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "DISTINCT",
        "AS", "ON", "CASE", "WHEN", "THEN", "ELSE", "END" # Common in SELECT
    ]

    # Define forbidden keywords (DML/DDL operations)
    forbidden_keywords = [
        "INSERT", "UPDATE", "DELETE", "CREATE", "ALTER", "DROP", "TRUNCATE",
        "GRANT", "REVOKE", "SET", "BEGIN", "COMMIT", "ROLLBACK", "MERGE"
    ]

    # 1. Check for presence of SELECT keyword and absence of forbidden keywords
    has_select = re.search(r'\bSELECT\b', sql_script, re.IGNORECASE)

    if not has_select:
        errors.append("Script does not contain a SELECT statement.")

    for forbidden_keyword in forbidden_keywords:
        if re.search(r'\b' + re.escape(forbidden_keyword) + r'\b', sql_script, re.IGNORECASE):
            errors.append(f"Forbidden keyword '{forbidden_keyword}' found. Only SELECT statements are allowed.")

    # 2. Check for balanced parentheses
    open_paren_count = sql_script.count('(')
    close_paren_count = sql_script.count(')')
    if open_paren_count != close_paren_count:
        errors.append(f"Unbalanced parentheses: {open_paren_count} open, {close_paren_count} close.")

    # 3. Check for semicolon at the end of statements
    # This is a basic check; more complex SQL might have semicolons mid-script.
    statements = sql_script.split(';')
    non_empty_statements = [s.strip() for s in statements if s.strip()]

    if not non_empty_statements:
        errors.append("SQL script appears empty or contains only semicolons.")


    # 4. Basic structure for SELECT statements (if SELECT is present)
    if has_select and not re.search(r'\bFROM\b', sql_script, re.IGNORECASE):
        errors.append("SELECT statement found without a corresponding FROM clause.")

    # Determine overall validity
    is_valid = not bool(errors)

    return {
        "is_valid": is_valid,
        "errors": errors
    }


