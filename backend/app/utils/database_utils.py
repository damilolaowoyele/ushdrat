from sqlalchemy import create_engine, inspect,  text
from sqlalchemy.engine.url import make_url
import pandas as pd

def quote_identifier(identifier):
    quoted = f'"{identifier.replace(chr(34), chr(34) * 2)}"'
    return quoted.strip()

def get_default(connection_string: str, db_type: int, schema: str = None) -> str:
    """Get default schema based on db_type."""
    if db_type == 3: # postgres
        schema = schema or 'public'
    elif db_type == 4: # mysql
        if not schema:
            url = make_url(connection_string)
            schema = url.database
    elif db_type in 6: # mssql
        schema = schema or 'dbo'
    else:
        raise ValueError(f"Unsupported database type: {db_type}")

    return schema


def get_tables(connection_string: str, db_type: str, schema: str = None) -> list[str]:
    """Connect to a database and retrieve all table names based on the db_type."""

    schema = get_default(connection_string, db_type, schema)
    
    try:
        engine = create_engine(connection_string)
        inspector = inspect(engine)
        tables = inspector.get_table_names(schema=schema)
        return tables
    except Exception as e:
        print(f"Error connecting to database: {e}")
        return []


def get_table_schema(connection_string: str, table_name: str, db_type: int, schema: str = None) -> list[dict]:
    """Connect to a database and retrieve the schema(columns, data types)  of a specific table based on the db_type."""
    
    schema = get_default(connection_string, db_type, schema)
    
    try:
        engine = create_engine(connection_string)
        inspector = inspect(engine)
        columns = inspector.get_columns(table_name, schema=schema)
        schema_info = [
            {"name": col["name"], "data_type": str(col["type"])}
            for col in columns
        ]
        return schema_info
    except Exception as e:
        print(f"Error retrieving table schema: {e}")
        return []


def test_connection(connection_string: str) -> bool:
    """Test database connection."""
    try:
        # print("Testing connection with string:", connection_string)  # Debugging line
        engine = create_engine(connection_string)
        with engine.connect() as conn:
             # This will raise if the connection string is invalid or the DB is unreachable
            result = conn.execute(text("SELECT 1"))
            # Try to fetch result to ensure query was executed
            data = result.scalar()
            print(f"Driver in use: {engine.dialect.driver}")
            print(f"Dialect: {engine.dialect.name}")
            print(data)
        return True
    except Exception as e:
        print(f"Connection test failed: {e}")
        return False
    

def convert_table_data_to_parquet(connection_string: str, table_name: str, output_file: str, db_type: int, schema: str = None) -> bool:
    """Convert table data to parquet file."""

    # db_type = db_type.lower()
    # if db_type == 'postgres':
    #     schema = schema or 'public'
    #     table_ref = f'"{schema}"."{table_name}"'
    # elif db_type == 'mysql':
    #     if not schema:
    #         url = make_url(connection_string)
    #         schema = url.database
    #     table_ref = f'`{schema}`.`{table_name}`'
    # elif db_type in {'mssql', 'sqlserver'}:
    #     schema = schema or 'dbo'
    #     table_ref = f'[{schema}].[{table_name}]'
    # else:
    #     raise ValueError(f"Unsupported database type: {db_type}")
    
    schema = get_default(connection_string, db_type, schema)

    if db_type == 3:  # postgres
        table_ref = f'"{schema}"."{table_name}"'
    elif db_type == 4:  # mysql
        table_ref = f'`{schema}`.`{table_name}`'
    elif db_type == 6:  # mssql
        table_ref = f'[{schema}].[{table_name}]'
    else:
        raise ValueError(f"Unsupported database type: {db_type}")

    try:
        engine = create_engine(connection_string)
        query = f'SELECT * FROM {table_ref}'
        df = pd.read_sql(query, engine)
        df.to_parquet(output_file, index=False)
        return True
    except Exception as e:
        print(f"Error converting table to parquet: {e}")
        return False