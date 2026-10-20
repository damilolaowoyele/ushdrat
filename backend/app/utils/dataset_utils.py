import os
import pandas as pd
import json
from app.commons.encoders import CustomJSONEncoder
from datetime import datetime
import re
from app.models.dataset import Dataset, DatasetFiles, Columns
from app.modules.visualize.entities import ChartData
from config import Config
import duckdb
import polars as pl
from app.extensions import cache
import numpy as np

def convert_file_to_parquet(input_path, output_path=None, sheet_name=None):
    """
    Convert a file (CSV, JSON, Excel) to Parquet format.
    
    """
    # Detect extension of the input file
    ext = os.path.splitext(input_path)[1].lower()

    # Read the file based on extension
    if ext == '.csv':
        df = pd.read_csv(input_path, on_bad_lines='skip')
    elif ext == '.json':
        df = pd.read_json(input_path)
    elif ext in ['.xls', '.xlsx']:
        df = pd.read_excel(input_path, sheet_name=sheet_name)
    elif ext in ['.sas7bdat']:
        # read first 20 rows to infer schema
        df = pd.read_sas(input_path)
    # read Stata file
    elif ext in ['.dta']:
        df = pd.read_stata(input_path)
    elif ext == '.sav':
        df = pd.read_spss(input_path)
    elif ext == '.tsv':
        df = pd.read_csv(input_path, delimiter='\t', on_bad_lines='skip')
    else:
        raise ValueError(f"Unsupported file format: {ext}")
    
    # Attempt to convert object columns that look like dates to datetime
    for col in df.columns:
        if df[col].dtype == 'object':
            try:
                # Try to convert to datetime, if fails, keep as is
                converted = pd.to_datetime(df[col], errors='coerce')
                # If at least one value was successfully converted, use the converted column
                if not np.all(pd.isnull(converted)):
                    df[col] = converted
            except Exception:
                pass

    # Generate output path if not provided
    if output_path is None:
        output_path = os.path.splitext(input_path)[0] + '.parquet'

    # Save as Parquet
    df.to_parquet(output_path, index=False)
    
    return output_path

def query_data(query):
    conn = None
    try:
        conn = duckdb.connect()  # Create new connection
        result = conn.execute(query).pl()
        return result
    except Exception as e:
        print(f"Query failed: {e}")
        return None
    finally:
        if conn:
            conn.close()  # Always close connection


def convert_df(df):
    # Convert all datetime columns to string
    for col in df.columns:
        if str(df[col].dtype).startswith("Datetime"):
            df = df.with_columns(pl.col(col).cast(pl.Utf8))

    return df


def generate_json_stream(df, chunk_size=100):
    """
    Generates a stream of JSON objects from a Polars DataFrame.

    Args:
        df (pl.DataFrame): The Polars DataFrame to stream.
        chunk_size (int): The number of rows to include in each JSON array chunk.

    Yields:
        str: A JSON string representing a chunk of the DataFrame.
    """
    for i in range(0, df.height, chunk_size):
        chunk = df.slice(i, chunk_size).to_dicts()
        yield json.dumps(chunk, cls=CustomJSONEncoder) + '\n'



def get_file_schema(file_path, sheet_name=None):
    """
    Get the schema of a file (CSV, JSON, Excel) as a dictionary.

    Args:
        file_path (str): Path to the file.

    Returns:
        dict: Schema of the file.
    """

    ext = os.path.splitext(file_path)[1].lower()
    
    if ext == '.csv':
        # read first 20 rows to infer schema
        df = pd.read_csv(file_path, on_bad_lines='skip', nrows=20)
    elif ext == '.json':
        df = pd.read_json(file_path)
    elif ext in ['.xls', '.xlsx']:
        df = pd.read_excel(file_path, nrows=20, sheet_name=sheet_name)
    elif ext == '.parquet':
        df = pl.read_parquet(file_path).to_pandas()
    # read SAS file
    elif ext in ['.sas7bdat']:
        # read first 20 rows to infer schema
        df = pd.read_sas(file_path)
    # read Stata file
    elif ext in ['.dta']:
        df = pd.read_stata(file_path)
    elif ext == '.sav':
        df = pd.read_spss(file_path)
    # read tsv file
    elif ext == '.tsv':
        df = pd.read_csv(file_path, delimiter='\t', nrows=20, on_bad_lines='skip')
    else:
        raise ValueError(f"Unsupported file format: {ext}")
    
    # get the number of rows
    rows = df.shape[0]
    json_output = {}
    for col in df.columns:
        # We'll check the type of the first non-null value in the column
        # For a more thorough check, you might iterate through more values
        # or use pandas' own type inference methods if you want to coerce types.
        first_non_null_value = df[col].dropna().iloc[0] if not df[col].dropna().empty else None
        
        if first_non_null_value is not None:
            inferred_type = check_datatype(first_non_null_value)
            json_output[col] = inferred_type
        else:
            json_output[col] = 'string'

    # return {'schema':df.dtypes.to_dict(), 'rows': rows}
    return {'schema': json_output, 'rows': rows}



def check_datatype(value):
    """
    Checks the data type of a given value, including special handling for
    strings that might represent other types like booleans, numbers, dates,
    times, or JSON.

    Args:
        value: The value to check.

    Returns:
        A string representing the identified data type (e.g., 'bool', 'int',
        'float', 'date', 'time', 'datetime', 'binary', 'json', 'string').
    """

    # 1. Check for native Python types first
    if isinstance(value, bool):
        return 'bool'
    if isinstance(value, int):
        return 'int'
    if isinstance(value, float):
        # Python's float type covers what might be called double or decimal
        return 'float'
    if isinstance(value, datetime):
        # Differentiate between date and time if possible, otherwise return datetime
        if value.hour == 0 and value.minute == 0 and value.second == 0 and value.microsecond == 0:
            return 'date'
        elif value.year == 1900 and value.month == 1 and value.day == 1: # Common default date for time only
            return 'time'
        else:
            return 'datetime'
    if isinstance(value, bytes):
        return 'binary' # True binary data type

    # 2. If it's a string, try to parse it into other types
    if isinstance(value, str):
        # Try to convert to lowercase for consistent boolean checking
        lower_value = value.lower().strip()

        # Check for boolean strings
        if lower_value == 'true' or lower_value == 'false':
            return 'bool'

        # Check for integer strings
        try:
            int_val = int(value)
            # If it can be an int, check if it's purely an int or a float without decimal
            if str(int_val) == value or (value.startswith('-') and str(int_val) == value[1:]):
                return 'int'
        except ValueError:
            pass # Not an integer string

        # Check for float/decimal strings
        try:
            float_val = float(value)
            # If it can be a float, and it wasn't already an int, it's a float
            if '.' in value or 'e' in lower_value: # Ensure it has a decimal or exponent
                return 'float'
        except ValueError:
            pass # Not a float string

        # Check for date/time strings
        # We'll try a few common formats. For more robust date parsing,
        # consider using an external library like 'python-dateutil' (pip install python-dateutil).
        date_formats = [
            "%Y-%m-%d",            # YYYY-MM-DD
            "%m/%d/%Y",            # MM/DD/YYYY
            "%d-%m-%Y",            # DD-MM-YYYY
            "%Y/%m/%d",            # YYYY/MM/DD
            "%Y-%m-%d %H:%M:%S",   # YYYY-MM-DD HH:MM:SS (datetime)
            "%Y-%m-%d %H:%M",      # YYYY-MM-DD HH:MM (datetime)
            "%H:%M:%S",            # HH:MM:SS (time)
            "%H:%M",               # HH:MM (time)
        ]
        for fmt in date_formats:
            try:
                dt_obj = datetime.strptime(value, fmt)
                # Differentiate between date, time, and datetime based on format
                if "H" in fmt or "M" in fmt or "S" in fmt:
                    if "Y" in fmt or "m" in fmt or "d" in fmt:
                        return 'datetime'
                    else:
                        return 'time'
                else:
                    return 'date'
            except ValueError:
                continue # Try next format
        
        # Check for JSON string
        try:
            json.loads(value)
            return 'json'
        except json.JSONDecodeError:
            pass # Not a valid JSON string

        # Check for binary string (e.g., "0b1010" or "101010")
        # This is a heuristic. A string like "0101" could also be a regular string.
        # We'll check for a '0b' prefix or if it consists only of '0' and '1'
        if lower_value.startswith('0b') and all(c in '01' for c in value[2:]):
            return 'binary'
        elif re.fullmatch(r'[01]+', value): # Check if string contains only 0s and 1s
            return 'binary' # This is a weak indicator, but a common representation.

        # If none of the above, it's a general string
        return 'string'

    # If the type is not a string and not caught by initial checks,
    # it's some other Python object.
    return str(type(value).__name__)


def get_unique_values_from_parquet(parquet_path: str, limit_per_column: int = 100):
    if not os.path.exists(parquet_path):
        raise FileNotFoundError(f"File not found: {parquet_path}")

    con = duckdb.connect()

    # Load the file
    con.execute(f"SELECT * FROM read_parquet('{parquet_path}') LIMIT 1")
    columns = [desc[0] for desc in con.description]

    unique_values = {}

    for col in columns:
        query = f"""
        SELECT DISTINCT {col}
        FROM read_parquet('{parquet_path}')
        """
        try:
            result = con.execute(query).fetchall()
            unique_values[col] = [r[0] for r in result]
        except Exception as e:
            # print(f"Could not fetch unique values for column '{col}': {e}")
            unique_values[col] = []

    con.close()
    return unique_values


def get_table_data(dataset_id, version=None, limit= None):
    '''
    Get the files for the dataset using the slug
    '''
    dataset = Dataset.query.filter_by(id=dataset_id).first()
    if not dataset:
        return "Dataset not found."

    # the latest file 
    if not version or version == None:
        file = DatasetFiles.query.filter_by(dataset_id=dataset.id).order_by(DatasetFiles.created_at.desc()).first()
        
        if not file:
            return "File not found for the dataset."
    else:
        file = DatasetFiles.query.filter_by(dataset_id=dataset.id, version_code=version).first()
    
        if not file:
            return "File not found for the dataset with the specified version."
    
    # filtering the data based on the filters provided by the user

    

    # read the file in duckdb
    query = f"SELECT * FROM read_parquet('{Config.PARQUET_PATH}{file.file_path}') "

    if limit:
        query += f"  LIMIT {limit}"
    
    
    # df = pl.from_arrow(duckdb.query(query).to_arrow_table())
    df = duckdb.query(query).to_df() 
    
    return df

def query_table_data(dataset_id, query, version=None, limit= None):
    '''
    Get the files for the dataset using the slug
    '''
    dataset = Dataset.query.filter_by(id=dataset_id).first()
    if not dataset:
        return "Dataset not found."

    # the latest file 
    if not version or version == None:
        file = DatasetFiles.query.filter_by(dataset_id=dataset.id).order_by(DatasetFiles.created_at.desc()).first()
        
        if not file:
            return "File not found for the dataset."
    else:
        file = DatasetFiles.query.filter_by(dataset_id=dataset.id, version_code=version).first()
    
        if not file:
            return "File not found for the dataset with the specified version."

    # replace the table name in the query with the actual file path
    query = query.replace(dataset.slug, f"read_parquet('{Config.PARQUET_PATH}{file.file_path}')")

    if limit:
        query += f"  LIMIT {limit}"
    
    
    # df = pl.from_arrow(duckdb.query(query).to_arrow_table())
    df = duckdb.query(query).to_df() 
    
    return df

@cache.cached(timeout=180, query_string=True)
def get_dataset_schema(dataset_id, version=None):
    """
    Get the file path of the dataset based on the dataset ID and version.
    
    Args:
        dataset_id (int): The ID of the dataset.
        version (str, optional): The version code of the dataset file. If None, the latest version is used.
    
    Returns:
        str: The file path of the dataset file.
    """
    dataset = Dataset.query.filter_by(id=dataset_id).first()
    if not dataset:
        return None

    if not version or version == None:
        # get the latest file
        file = DatasetFiles.query.filter_by(dataset_id=dataset.id).order_by(DatasetFiles.created_at.desc()).first()
    else:
        file = DatasetFiles.query.filter_by(dataset_id=dataset.id, version_code=version).first()

    if not file:
        return None

    columns = Columns.query.filter_by(dataset_file_id=file.id).all()

    return columns

def get_dataset_file_path(dataset_id, version=None):
    """
    Get the file path of the dataset based on the dataset ID and version.
    
    Args:
        dataset_id (int): The ID of the dataset.
        version (str, optional): The version code of the dataset file. If None, the latest version is used.
    
    Returns:
        str: The file path of the dataset file.
    """
    dataset = Dataset.query.filter_by(id=dataset_id).first()
    if not dataset:
        return None

    if not version or version == None:
        # get the latest file
        file = DatasetFiles.query.filter_by(dataset_id=dataset.id).order_by(DatasetFiles.created_at.desc()).first()
    else:
        file = DatasetFiles.query.filter_by(dataset_id=dataset.id, version_code=version).first()

    if not file:
        return None
    
    return os.path.join(Config.PARQUET_PATH, file.file_path)


# @cache.cached(timeout=180, query_string=True)
def get_chart_query_data(chart_data: ChartData, limit: int = None):
    """
    Generate a query to fetch chart data based on the provided ChartData object.
    Args:
        chart_data (ChartData): The ChartData object containing dataset ID, columns, metrics, filters, etc.
    Returns:
        dict: A dictionary containing the labels and data for the chart.
    """

    dataset_file_path = get_dataset_file_path(chart_data.dataset_id, chart_data.version)


    group_by_str = ""
    columns_str = ""
    # columns_str = ', '.join([f"{col}" for col in chart_data.columns])
    if chart_data.columns:
        # convert columns to a string
        columns_str = ', '.join([f"{col}" for col in chart_data.columns])
        group_by_str = f'group by {columns_str}'
        # add comma after columns
        columns_str = f"{columns_str}, "

    metrics_str = "count(*) as 'COUNT(*)'"
    if chart_data.metrics:
        metrics_str = ', '.join([f"{metric.aggregation}({metric.value}) as '{metric.name}'" for metric in chart_data.metrics])
        # columns_str = f"{columns_str}, {metrics_str}"

    if chart_data.filters:
        filters_str = ' AND '.join([f"{f.column} {f.operator} '{f.value}'" for f in chart_data.filters])
    
    filter_condition = f" WHERE {filters_str}" if chart_data.filters else ""

    query = f"SELECT {columns_str} {metrics_str} FROM read_parquet('{dataset_file_path}') {filter_condition} {group_by_str}"

    if limit:
        query += f" LIMIT {limit}"

    result = {}
    # read the first 10 rows of the file
    
    try:
        df = query_data(query)
    except Exception as e:
        # print(f"DuckDB query failed: {e}")
        return  None

    # df = pl.from_arrow(duckdb.query(query).to_arrow_table())
    is_empty = df.empty if hasattr(df, "empty") else df.is_empty()
    # get the data from each of the columns
    if is_empty:
        return  None
    
    # result['labels'] = {col: df[col].to_list() for col in columns} # Get the data from the specified columns
    result['labels'] = [ {"column_name": col, "values": df[col].to_list()} for col in chart_data.columns]

    col_data = [ {"column_name": col, "values": df[col].to_list()} for col in df.columns if col not in chart_data.columns]
    # for each of the columns in col_data, get chart_data.data with name corresponding to the column name and add all the other properties to col_data
    for col in col_data:
        if chart_data.data:
            # get series in chart_data.data with name corresponding to the column name
            series = next((s for s in chart_data.data if s['name'] == col['column_name']), None)
            if series:
                # add all propertires that are not already in col_data
                col.update({k: v for k, v in series.items() if k not in col})


    result['data'] = col_data

    return result



from sqlglot import exp

# Whitelist of supported filter operators -> sqlglot expression classes
FILTER_OPS = {
    "=": exp.EQ,
    "!=": exp.NEQ,
    "<>": exp.NEQ,
    ">": exp.GT,
    ">=": exp.GTE,
    "<": exp.LT,
    "<=": exp.LTE,
}

def build_chart_query(chart_data, parquet_file: str) -> str:
    # FROM read_parquet('...')
    source = exp.Table(
        this=exp.Anonymous(
            this="read_parquet",
            expressions=[exp.Literal.string(parquet_file)],
        )
    )
    query = exp.select().from_(source)

    # Dimension columns (SELECT + GROUP BY)
    if chart_data.columns:
        cols = [exp.column(col) for col in chart_data.columns]
        query = query.select(*cols).group_by(*cols)

    # Metrics
    if chart_data.metrics:
        for metric in chart_data.metrics:
            query = query.select(
                exp.func(metric["aggregation"], exp.column(metric["value"]))
                .as_(metric["name"], quoted=True)
            )
    else:
        query = query.select(exp.Count(this=exp.Star()).as_("COUNT(*)", quoted=True))

    # Filters (combined with AND)
    for f in chart_data.filters or []:
        op_cls = FILTER_OPS.get(f["operator"])
        if op_cls is None:
            raise ValueError(f"Unsupported operator: {f['operator']}")
        query = query.where(op_cls(this=exp.column(f["column"]), expression=exp.convert(f["value"])))

    return query.sql(dialect="duckdb")